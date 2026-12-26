// The Gurdwara finder's fast search (owner, 25 Dec 2026: "we are just being the connector to fetch from the net and give it
// in our app"). The app asks here first; this server asks OpenStreetMap once for an area and keeps the map's answer, so the
// next person who looks in the same area gets it at once.
//
//   GET /api/gurdwaras/near?lat=17.39&lon=78.49&km=15   200 { lat, lon, km, at, stale, elements }  (Overpass elements)
//   GET /api/gurdwaras/place?q=Leeds                    200 { lat, lon, label }   404 { reason: 'notfound' }
//     429 too many new searches, 503 the map did not answer: the app then asks OpenStreetMap itself, as it always could.
//   GET /api/admin/gurdwara-search      what is kept; DELETE clears it; POST reads the common cities now.
//
// What is kept, and what never is: an area is a point rounded to 2 decimals (about 1 km) and a distance of 5, 15 or 30 km,
// with what the map says is there. Who asked, when, or from where is never written. A looked-up town is kept only when the
// map says it is a town or district; anything else somebody types is answered and forgotten.
//
// The sources' rules: Overpass and Nominatim ask apps to name themselves, to keep answers and to go easy. So: one request
// at a time per area, two areas at once at most, 1.1 s between Nominatim lookups, a daily limit, an area read again only
// after a week. Only the addresses in SOURCES are ever asked, nothing from a request becomes part of a host or path,
// redirects are refused and an answer over MAX_BYTES is dropped. Zero dependencies. Tests: backend/gurdwarafind.test.js.
const fs = require('fs');
const path = require('path');
const { readStore, writeAtomic } = require('./atomicjson');
const { CITIES, cityOf, fold } = require('./gurdwaracities');

const SOURCES = {
  overpass: ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter'],
  nominatim: 'https://nominatim.openstreetmap.org/search',
};
const USER_AGENT = 'SangatSaathi/1.0 (Gurdwara finder; https://github.com/punjabiworld2737/sangat-saathi)';
const RADII = [5, 15, 30];
const DAY = 24 * 3600 * 1000;
const FRESH_MS = 7 * DAY; // older: still answered at once, and read again behind it
const EMPTY_FRESH_MS = DAY; // "nothing there" is asked again sooner
const KEEP_MS = 120 * DAY; // older: only used when the map does not answer
const PLACE_MS = 180 * DAY;
const HEDGE_MS = 4000; // no answer from the main map server by then: its mirror is asked too, the first good answer wins
const TIMEOUT_MS = 28000;
const SERVER_TIMEOUT_S = 25;
const MAX_BYTES = 6 * 1024 * 1024;
const MAX_AREAS = 600, MAX_PLACES = 2000, MAX_BUSY = 2, MAX_WAITING = 20;
const WINDOW_MS = 10 * 60 * 1000, PER_VISITOR = 40, PER_WINDOW = 200, PER_DAY = 3000; // new questions to the map only
const RETRY_MS = 10000; // after a failure the same area is not asked again for this long
const PLACE_GAP_MS = 1100;
// Read ahead, one at a time, so the first search of the day in these cities is instant too.
const WARM = ['Amritsar', 'Delhi', 'Hyderabad', 'Ludhiana', 'Jalandhar', 'Patiala', 'Chandigarh', 'Mohali', 'Bathinda', 'Anandpur Sahib', 'Tarn Taran',
  'Patna', 'Nanded', 'Mumbai', 'Pune', 'Bengaluru', 'Kolkata', 'Jaipur', 'Lucknow', 'Kanpur', 'Dehradun', 'Jammu', 'Ambala', 'Gurugram',
  'Southall', 'London', 'Birmingham', 'Wolverhampton', 'Leicester', 'Slough', 'Gravesend', 'Brampton', 'Toronto', 'Surrey', 'Vancouver', 'Calgary',
  'Yuba City', 'Fremont', 'New York', 'Melbourne', 'Sydney', 'Lahore', 'Nankana Sahib', 'Singapore', 'Dubai'];
const WARM_KM = 15, WARM_FIRST_MS = 3 * 60 * 1000, WARM_EVERY_MS = 60 * 1000, WARM_REST_MS = 60 * 60 * 1000;

const grid = (n) => { const v = Math.round(n * 100) / 100; return Object.is(v, -0) ? 0 : v; };
const areaKey = (lat, lon, km) => `${lat.toFixed(2)}_${lon.toFixed(2)}_${km}`;
const AREA_FILE = /^-?\d{1,2}\.\d{2}_-?\d{1,3}\.\d{2}_(5|15|30)\.json$/;

// The same question the app asks (src/gurdwaras/logic.ts overpassQuery), 1 km wider: the point is rounded, and the app
// works out the true distances itself.
const NAME_RE = 'gur[ud]*a?wara|gurduara|ਗੁਰਦੁਆਰਾ|ਗੁਰੂਦੁਆਰਾ|ਗੁਰਦਵਾਰਾ|गुरुद्वारा|गुरद्वारा';
function overpassQuery(lat, lon, km) {
  const around = `(around:${Math.round((km + 1) * 1000)},${lat},${lon})`, pow = 'nwr["amenity"="place_of_worship"]';
  return `[out:json][timeout:${SERVER_TIMEOUT_S}];(${pow}["religion"="sikh"]${around};${pow}["name"~"${NAME_RE}",i]${around};);out center tags 600;`;
}
// Only the tags the app reads are kept and sent.
const TAG = /^(name|name:en|name:pa|amenity|religion|denomination|building|phone|mobile|website|opening_hours|service_times|langar|contact:(phone|mobile|website)|addr:(full|housenumber|street|place|city|town|village|suburb|hamlet|district|state|postcode))$/;
function slim(json) {
  const out = [];
  for (const e of json.elements) {
    const lat = Number(e && (e.lat ?? (e.center && e.center.lat))), lon = Number(e && (e.lon ?? (e.center && e.center.lon)));
    if (!Number.isFinite(lat) || !Number.isFinite(lon) || !/^(node|way|relation)$/.test(e.type) || !Number.isSafeInteger(e.id)) continue;
    const tags = {};
    for (const [k, v] of Object.entries(e.tags || {})) if (TAG.test(k) && typeof v === 'string') tags[k] = v.slice(0, 300);
    if (tags.name || tags['name:en'] || tags['name:pa']) out.push({ type: e.type, id: e.id, lat, lon, tags });
    if (out.length >= 600) break;
  }
  return out;
}
const kmBetween = (a, b) => {
  const r = Math.PI / 180, x = (b.lat - a.lat) * r, y = (b.lon - a.lon) * r;
  const h = Math.sin(x / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(y / 2) ** 2;
  return 12742 * Math.asin(Math.min(1, Math.sqrt(h)));
};

const fail = (why) => Object.assign(new Error(why), { why });
async function readJson(res, max) {
  const chunks = []; let n = 0;
  for await (const c of res.body) { n += c.length; if (n > max) throw fail('too large'); chunks.push(c); }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { throw fail('not readable'); }
}

function create({ dataDir, sources = SOURCES, fetchImpl = (...a) => fetch(...a), now = () => Date.now(), hedgeMs = HEDGE_MS, timeoutMs = TIMEOUT_MS,
  placeGapMs = PLACE_GAP_MS, maxBytes = MAX_BYTES, limits = {}, isOn = () => true, moreCities = () => [], log = () => {} }) {
  const dir = path.join(dataDir, 'gurdwara-areas'), placesFile = path.join(dataDir, 'gurdwara-places.json');
  const max = { visitor: PER_VISITOR, window: PER_WINDOW, day: PER_DAY, areas: MAX_AREAS, ...limits };
  let index = null, places = null, epoch = 0; // epoch: an answer on its way when the owner presses Clear is not kept
  const recent = new Map(); // the areas read last, whole, in memory
  const pending = new Map(), resting = new Map(), notFound = new Map();
  const waiting = []; let busy = 0;
  const stats = { asked: 0, served: 0, lastError: null, lastAnswer: 0 };

  // Less than `ms` ago. A time still to come was written before this computer's clock was put back: it counts for nothing.
  const within = (at, ms) => { const age = now() - at; return age >= 0 && age < ms; };

  // ---------- what is kept ----------
  function areas() {
    if (index) return index;
    index = new Map();
    let names = []; try { names = fs.readdirSync(dir); } catch { /* nothing kept yet */ }
    for (const f of names) {
      if (!AREA_FILE.test(f)) continue;
      try { const s = fs.statSync(path.join(dir, f)); index.set(f.slice(0, -5), { at: Math.round(s.mtimeMs), used: s.mtimeMs, bytes: s.size }); } catch { /* gone meanwhile */ }
    }
    return index;
  }
  function getArea(key) {
    if (!areas().has(key)) return null;
    let a = recent.get(key);
    if (!a) {
      try { a = JSON.parse(fs.readFileSync(path.join(dir, key + '.json'), 'utf8')); } catch { a = null; }
      if (!a || !Array.isArray(a.elements) || !Number.isFinite(a.at)) { index.delete(key); return null; } // a damaged file counts as none
    }
    recent.delete(key); recent.set(key, a);
    while (recent.size > 40) recent.delete(recent.keys().next().value);
    index.get(key).used = now(); index.get(key).at = a.at;
    return a;
  }
  function putArea(key, a) {
    const text = JSON.stringify(a);
    recent.delete(key); recent.set(key, a);
    try { fs.mkdirSync(dir, { recursive: true }); writeAtomic(path.join(dir, key + '.json'), text); areas().set(key, { at: a.at, used: now(), bytes: Buffer.byteLength(text) }); }
    catch (e) { log(`Gurdwara areas: could not be saved (${e.code || e.message})`); return; }
    if (areas().size <= max.areas) return;
    for (const [k] of [...areas()].sort((x, y) => x[1].used - y[1].used).slice(0, areas().size - max.areas)) drop(k);
  }
  function drop(key) { areas().delete(key); recent.delete(key); try { fs.unlinkSync(path.join(dir, key + '.json')); } catch { /* already gone */ } }
  function placeList() {
    if (places) return places;
    places = new Map();
    try { for (const [k, v] of Object.entries(readStore(placesFile))) if (v && Number.isFinite(v.lat) && Number.isFinite(v.lon) && v.label) places.set(k, v); } catch { /* none yet */ }
    return places;
  }
  function savePlaces() {
    while (placeList().size > MAX_PLACES) places.delete(places.keys().next().value);
    try { writeAtomic(placesFile, JSON.stringify(Object.fromEntries(places))); } catch (e) { log(`Gurdwara places: could not be saved (${e.code || e.message})`); }
  }

  // ---------- how often the map may be asked ----------
  let asks = [], day = { of: '', n: 0 };
  function mayAsk(client) {
    const t = now(), today = new Date(t).toISOString().slice(0, 10);
    if (day.of !== today) day = { of: today, n: 0 };
    asks = asks.filter((a) => within(a.t, WINDOW_MS));
    if (day.n >= max.day || asks.length >= max.window || (client && asks.filter((a) => a.client === client).length >= max.visitor)) return false;
    asks.push({ t, client }); day.n++;
    return true;
  }

  // ---------- asking OpenStreetMap ----------
  async function ask(url, init, ctl) {
    stats.asked++;
    const timer = setTimeout(() => ctl.abort(), timeoutMs); if (timer.unref) timer.unref();
    try {
      const res = await fetchImpl(url, { ...init, redirect: 'error', signal: ctl.signal, headers: { Accept: 'application/json', 'User-Agent': USER_AGENT, ...init.headers } });
      if (!res.ok) { try { await res.body?.cancel(); } catch { /* already closed */ } throw fail(res.status === 429 || res.status >= 500 ? `busy (${res.status})` : `answered ${res.status}`); }
      return await readJson(res, maxBytes);
    } catch (e) { throw e.why ? e : fail(ctl.signal.aborted ? 'no answer in time' : 'could not be reached'); } finally { clearTimeout(timer); }
  }
  // The main server, and its mirror as soon as the main one fails or after hedgeMs without a word. The first good answer
  // wins and the other request is ended.
  function askMap(lat, lon, km) {
    const init = { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'data=' + encodeURIComponent(overpassQuery(lat, lon, km)) };
    return new Promise((resolve, reject) => {
      const ctls = []; let next = 0, open = 0, done = false, why = '', hedge = null;
      const start = () => {
        if (done || next >= sources.overpass.length) return;
        const ctl = new AbortController(); ctls.push(ctl); open++;
        ask(sources.overpass[next++], init, ctl).then((json) => {
          if (typeof json?.remark === 'string' && /error/i.test(json.remark)) throw fail('ran out of time on the map server'); // says 200 and no elements
          if (!Array.isArray(json?.elements)) throw fail('not readable');
          if (done) return;
          done = true; clearTimeout(hedge); for (const c of ctls) if (c !== ctl) c.abort();
          resolve(slim(json));
        }).catch((e) => {
          if (done) return;
          open--; why = why || e.why || 'failed';
          if (next < sources.overpass.length) start(); else if (!open) { done = true; clearTimeout(hedge); reject(fail(why)); }
        });
      };
      start();
      hedge = setTimeout(start, hedgeMs); if (hedge.unref) hedge.unref();
    });
  }
  async function inTurn(fn) {
    if (busy >= MAX_BUSY) {
      if (waiting.length >= MAX_WAITING) throw fail('too many searches at once');
      await new Promise((r) => waiting.push(r));
    }
    busy++;
    try { return await fn(); } finally { busy--; waiting.shift()?.(); }
  }
  // One request per area, however many people ask for it.
  function refresh(lat, lon, km) {
    const key = areaKey(lat, lon, km);
    if (!pending.has(key)) {
      const born = epoch;
      pending.set(key, inTurn(() => askMap(lat, lon, km)).then((elements) => {
        const old = getArea(key);
        // A map that suddenly knows none of the several it had is more likely a fault than the truth: the old answer stays a day more.
        const a = !elements.length && old && old.elements.length > 2 ? { at: now() - FRESH_MS + DAY, elements: old.elements } : { at: now(), elements };
        if (born === epoch) putArea(key, a);
        resting.delete(key); stats.lastAnswer = now();
        return a;
      }).catch((e) => {
        resting.set(key, now()); while (resting.size > 500) resting.delete(resting.keys().next().value);
        stats.lastError = { at: now(), why: e.why || 'failed' };
        throw e;
      }).finally(() => pending.delete(key)));
    }
    return pending.get(key);
  }
  const isFresh = (a) => within(a.at, a.elements.length ? FRESH_MS : EMPTY_FRESH_MS);
  const rests = (key) => within(resting.get(key) ?? -Infinity, RETRY_MS);

  async function near(q, client) {
    const num = (v) => (/^-?\d{1,3}(\.\d{1,10})?$/.test(String(v ?? '')) ? Number(v) : NaN);
    const la = num(q.lat), lo = num(q.lon), km = Number(q.km);
    if (!(Math.abs(la) <= 90) || !(Math.abs(lo) <= 180) || !RADII.includes(km)) return { status: 400, body: { error: 'lat, lon and km (5, 15 or 30) are needed' } };
    const lat = grid(la), lon = grid(lo), key = areaKey(lat, lon, km);
    const reply = (a, stale) => { stats.served++; return { status: 200, body: { lat, lon, km, at: new Date(a.at).toISOString(), stale, elements: a.elements } }; };
    const kept = getArea(key);
    if (kept && now() - kept.at < KEEP_MS) {
      const fresh = isFresh(kept);
      if (!fresh && !rests(key) && !pending.has(key) && mayAsk('')) refresh(lat, lon, km).catch(() => {});
      return reply(kept, !fresh);
    }
    // A wider search of the same area holds the smaller one.
    for (const wider of RADII) {
      const w = wider > km ? getArea(areaKey(lat, lon, wider)) : null;
      if (w && isFresh(w)) return reply({ at: w.at, elements: w.elements.filter((e) => kmBetween({ lat, lon }, e) <= km + 1) }, false);
    }
    if (!pending.has(key)) {
      if (rests(key)) return kept ? reply(kept, true) : { status: 503, body: { error: 'The map is not answering just now', reason: 'busy' } };
      if (!mayAsk(client)) return kept ? reply(kept, true) : { status: 429, body: { error: 'Too many new searches just now', reason: 'limit' } };
    }
    try { return reply(await refresh(lat, lon, km), false); }
    catch { return kept ? reply(kept, true) : { status: 503, body: { error: 'The map is not answering just now', reason: 'busy' } }; }
  }

  // ---------- where is this town? ----------
  let lastPlace = -Infinity, placeQueue = Promise.resolve(), placesWaiting = 0;
  const askingPlace = new Map();
  function lookUp(words) {
    if (placesWaiting >= 8) return Promise.reject(fail('too many searches at once'));
    placesWaiting++;
    const run = placeQueue.then(async () => {
      const gap = lastPlace + placeGapMs - now();
      if (gap > 0 && gap <= placeGapMs) await new Promise((r) => setTimeout(r, gap));
      lastPlace = now();
      return ask(`${sources.nominatim}?q=${encodeURIComponent(words)}&format=jsonv2&limit=1&accept-language=en`, {}, new AbortController());
    }).finally(() => { placesWaiting--; });
    placeQueue = run.catch(() => {});
    return run;
  }
  async function place(q, client) {
    const words = String(q ?? '').replace(/\s+/g, ' ').trim(), key = fold(words);
    const none = { status: 404, body: { error: 'No such place was found', reason: 'notfound' } };
    if (key.length < 2 || words.length > 100) return none;
    const city = cityOf(words);
    if (city) return { status: 200, body: { lat: city.lat, lon: city.lon, label: city.label } };
    const known = placeList().get(key);
    if (known && now() - known.at < PLACE_MS) return { status: 200, body: { lat: known.lat, lon: known.lon, label: known.label } };
    if (within(notFound.get(key) ?? -Infinity, WINDOW_MS)) return none;
    if (!askingPlace.has(key)) {
      if (!mayAsk(client)) return { status: 429, body: { error: 'Too many new searches just now', reason: 'limit' } };
      askingPlace.set(key, lookUp(words).finally(() => askingPlace.delete(key)));
    }
    let rows; const born = epoch;
    try { rows = await askingPlace.get(key); } catch (e) { stats.lastError = { at: now(), why: e.why || 'failed' }; return { status: 503, body: { error: 'The map is not answering just now', reason: 'busy' } }; }
    const top = Array.isArray(rows) ? rows[0] : null, lat = Number(top?.lat), lon = Number(top?.lon);
    if (!top || top.lat == null || !(Math.abs(lat) <= 90) || !(Math.abs(lon) <= 180)) { notFound.set(key, now()); while (notFound.size > 500) notFound.delete(notFound.keys().next().value); return none; }
    const parts = String(top.display_name || '').split(',').map((x) => x.trim()).filter(Boolean);
    const name = String(top.name || parts[0] || words).slice(0, 80), country = parts.length > 1 ? parts[parts.length - 1].slice(0, 60) : '';
    const found = { lat: grid(lat), lon: grid(lon), label: country && country !== name ? `${name}, ${country}` : name };
    // Kept only when it is a town or a district. An address or a person's place somebody typed is answered and forgotten.
    if (/^(place|boundary)$/.test(String(top.category || top.class || '')) && !/^(house|houses|farm|isolated_dwelling)$/.test(String(top.type || '')) && born === epoch && key.length <= 60) { placeList().set(key, { ...found, at: now() }); savePlaces(); }
    return { status: 200, body: found };
  }

  // ---------- the common cities, read ahead ----------
  let warmTimer = null, warmFails = 0;
  const warmList = () => {
    const names = new Set(WARM), out = CITIES.filter((c) => names.has(c.name));
    let own = []; try { own = moreCities(); } catch { /* the list could not be read */ }
    for (const n of own) { const c = cityOf(n); if (c && !out.includes(c)) out.push(c); }
    return out;
  };
  const isWarm = (c) => { const a = areas().has(areaKey(c.lat, c.lon, WARM_KM)) ? getArea(areaKey(c.lat, c.lon, WARM_KM)) : null; return !!a && isFresh(a); };
  async function warmOne() {
    const c = isOn() ? warmList().find((x) => !isWarm(x) && !rests(areaKey(x.lat, x.lon, WARM_KM))) : null;
    if (!c || !mayAsk('')) return false;
    try { await refresh(c.lat, c.lon, WARM_KM); warmFails = 0; } catch { warmFails++; }
    return true;
  }
  // After three failures in a row it rests for an hour, so a server with no internet does not keep trying.
  function warm(delay) {
    clearTimeout(warmTimer);
    warmTimer = setTimeout(async () => {
      let did = false; try { did = await warmOne(); } catch (e) { log(`Gurdwara areas: ${e.message}`); }
      const rest = !did || warmFails >= 3; if (rest) warmFails = 0;
      warm(rest ? WARM_REST_MS : WARM_EVERY_MS);
    }, delay);
    if (warmTimer.unref) warmTimer.unref();
  }

  function status() {
    const list = [...areas().values()], at = list.map((a) => a.at), cities = warmList();
    return { areas: list.length, places: placeList().size, bytes: list.reduce((n, a) => n + a.bytes, 0), oldest: at.length ? Math.min(...at) : 0, newest: at.length ? Math.max(...at) : 0,
      reading: pending.size, cities: { of: cities.length, ready: cities.filter(isWarm).length, timer: !!warmTimer }, lastError: stats.lastError, lastAnswer: stats.lastAnswer, asked: stats.asked, served: stats.served,
      freshDays: FRESH_MS / DAY, max: max.areas };
  }
  function clear() {
    epoch++;
    for (const k of [...areas().keys()]) drop(k);
    recent.clear(); resting.clear(); notFound.clear(); places = new Map();
    try { fs.unlinkSync(placesFile); } catch { /* none kept */ }
    return status();
  }
  return { near, place, status, clear, warm, warmOne, stop: () => clearTimeout(warmTimer) };
}

// The two public addresses and the dashboard's one. `client` names the visitor for the limits only (in memory).
function routes({ send, sendCached, clientIp, config, ...opts }) {
  const on = () => config().feat_gurdwaras !== 'off';
  const finder = create({ ...opts, isOn: on });
  const NO_STORE = { 'Cache-Control': 'no-store' };
  return {
    finder,
    async publicRoute(req, res, parts, url) {
      if (!on()) return send(res, 404, { error: 'The Gurdwara finder is turned off', reason: 'off' }, NO_STORE);
      if (req.method !== 'GET' || parts.length !== 3) return send(res, 404, { error: 'Not found' });
      const q = Object.fromEntries(url.searchParams), who = clientIp(req);
      const r = parts[2] === 'near' ? await finder.near(q, who) : parts[2] === 'place' ? await finder.place(q.q, who) : { status: 404, body: { error: 'Not found' } };
      return r.status === 200 ? sendCached(req, res, r.body) : send(res, r.status, r.body, NO_STORE);
    },
    adminRoute(req, res, parts) {
      if (parts.length !== 3) return send(res, 404, { error: 'Not found' });
      if (req.method === 'DELETE') { finder.clear(); return send(res, 200, finder.status()); }
      if (req.method === 'POST' && !on()) return send(res, 409, { error: 'The Gurdwara finder is switched off in App settings, so no city is read.' });
      if (req.method === 'POST') { finder.warm(0); return send(res, 200, finder.status()); }
      return req.method === 'GET' ? send(res, 200, finder.status()) : send(res, 405, { error: 'GET, POST or DELETE' });
    },
  };
}

// GURDWARA_TEST_SOURCES: the tests' stand-in map on this computer. Any other address is ignored.
function sourcesFrom(env) {
  const t = String(env.GURDWARA_TEST_SOURCES || '');
  return /^http:\/\/127\.0\.0\.1:\d{2,5}$/.test(t) ? { overpass: [`${t}/main`, `${t}/mirror`], nominatim: `${t}/place` } : SOURCES;
}

module.exports = { create, routes, sourcesFrom, overpassQuery, slim, SOURCES, WARM, WARM_FIRST_MS };
