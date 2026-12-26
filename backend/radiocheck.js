// The hourly station check (critique M18; docs/RADIO.md, "The hourly check"). Once an hour this server asks every radio
// station the app lists for its first bytes of sound, a few at a time, and closes the connection. A station that gives a
// clear "no" FAILS_TO_HIDE times in a row, over more than an hour, is left out of the app until it answers again.
//
// Three answers, and only the second can ever hide a station:
//   good     sound came (or a playlist, or the older "ICY 200" greeting of Shoutcast).
//   dead     the station itself, or the name system, said no: HTTP 404, 410, 500, 502, 504 and Cloudflare's 52x, nobody
//            listening at the address, a name that does not exist, an expired certificate or one for another name, a web
//            page or text instead of sound, or "200" and then nothing.
//   unknown  everything a server cannot be sure of: 401, 403, 429, 451 and 503 (refused, busy, or not from this country),
//            a time limit, a dropped connection, a certificate whose chain this server cannot follow, and a YouTube
//            channel (only YouTube's own player can say whether it is live). It adds nothing and takes nothing away.
//
// When no station answers, or more than half of those listed do not, the trouble is most likely this server's own
// internet, so nothing is counted in that round. Good answers still count: the sound did come.
//
// Hiding is worked out on the way to the app (GET /api/listen/unavailable, backend/listenfail.js). The owner's list, its
// status, approval and review are never written. A station the owner hid is not checked; one the owner showed by hand, or
// kept with "Show anyway", is checked but never hidden. An edited station starts again from zero. If the check has not
// run for STALE_MS, nothing is hidden any more.
//
// Kept in DATA_DIR/radio-check.json (never committed): the last result per station, and what the owner kept. No sound,
// person or address of a listener. RADIO_CHECK=off stops the timer; "Check now" in the dashboard still works.
// Zero dependencies; tested by radiocheck.test.js.
const fs = require('fs');
const http = require('http');
const https = require('https');
const path = require('path');
const linkcheck = require('./linkcheck');
const media = require('./mediaresolve');
const { writeAtomic } = require('./atomicjson');

const FILE = 'radio-check.json';
const HOUR = 3600 * 1000;
const EVERY_MS = HOUR;
// Three: one bad answer is a hiccup and two can be one restart of the station; three an hour apart are more than two hours of silence.
const FAILS_TO_HIDE = 3;
const MIN_SPAN_MS = HOUR; // from the first of them to the last, so "Check now" pressed three times hides nothing
const ROW_GAP_MS = 24 * HOUR; // failures further apart than this are not "in a row" (the server was off in between)
const STALE_MS = 6 * HOUR;
const FIRST_MS = 5 * 60 * 1000; // after a start: the server settles first, and no test runs this long
const TICK_MS = 60 * 1000;
const AT_ONCE = 3;
const LIMIT_MS = 15000; // for one try, all of it
const SOUND_BYTES = 2048; // this much and it is closed: a tenth of a second or two of sound
// A web browser first; when that gets a "no", the station is asked once more as a plain player, because some answer a
// browser with their web page and a player with the sound.
const AS = ['Mozilla/5.0 (compatible; SangatSaathi-RadioCheck/1.0)', 'SangatSaathi-RadioCheck/1.0'];
const OEMBED = 'https://www.youtube.com/oembed';

const s = (v) => (v == null ? '' : String(v)).trim();

// ---------- what to ask for one row: the address the app itself would play ----------
// { kind: 'stream' | 'video', url } or { kind: '', why } when there is nothing the server could ask.
function target(row) {
  if (s(row && row.kind) === 'Amritvela') return { kind: '', why: 'Opens the Amritvela screen of the app, so there is no stream to check.' };
  const address = s(row && row.opens) === 'official page' ? s(row.stream) : s(row && row.url);
  const st = media.resolveMedia(address, { stream: 'any' });
  if (st.kind === 'native-audio' && (st.https || s(row.opens) !== 'official page')) return { kind: 'stream', url: st.url };
  const own = s(row && row.embed), emb = media.isAllowedEmbed(own) ? own : (media.resolveMedia(s(row && row.url), { live: true }).kind === 'official-embed' ? media.resolveMedia(s(row.url), { live: true }).url : '');
  if (!emb) return { kind: '', why: 'It has no address that plays inside the app, so the app does not list it.' };
  const video = /^https:\/\/www\.youtube-nocookie\.com\/embed\/([A-Za-z0-9_-]{11})(?:\?|$)/.exec(emb);
  if (video && !['videoseries', 'live_stream'].includes(video[1])) return { kind: 'video', url: `https://www.youtube.com/watch?v=${video[1]}` };
  return { kind: '', why: 'Plays in an official player of another site. Only that player can say whether it is live, so listeners’ players report it instead.' };
}

// ---------- one request: the headers and the first bytes, then the connection is closed ----------
// Made for linkcheck.checkLink, which follows the redirects and refuses private addresses at every step.
function firstBytes(agent) {
  return (url, limit, { allowPrivate = false } = {}) => new Promise((resolve) => {
    const u = new URL(url);
    let res = null, size = 0, head = Buffer.alloc(0), done = false;
    const finish = (v) => { if (done) return; done = true; clearTimeout(timer); resolve(v); if (res) res.destroy(); req.destroy(); };
    const answer = (extra) => ({ status: res.statusCode, type: s(res.headers['content-type']).toLowerCase(), location: s(res.headers.location), size, head: head.toString('latin1'), ...extra });
    const req = (u.protocol === 'https:' ? https : http).request(u, { method: 'GET', agent: false, ...(allowPrivate ? {} : { lookup: linkcheck.safeLookup }),
      headers: { 'User-Agent': agent, Accept: '*/*', 'Icy-MetaData': '0' } }, (r) => {
      res = r;
      if (r.statusCode < 200 || r.statusCode >= 300) return finish(answer({}));
      r.on('data', (c) => { size += c.length; if (head.length < 512) head = Buffer.concat([head, c]).subarray(0, 512); if (size >= SOUND_BYTES) finish(answer({})); });
      r.on('end', () => finish(answer({ ended: true })));
      r.on('error', () => finish(answer({ ended: true })));
      r.on('close', () => finish(answer({ ended: true })));
    });
    const timer = setTimeout(() => finish(res ? answer({ late: true }) : { error: 'timed out', code: 'TIMEOUT' }), limit);
    req.on('error', (e) => {
      if (res) return finish(answer({ ended: true }));
      // Shoutcast's old greeting is not HTTP, so Node refuses it; a player does not.
      if (/^HPE_/.test(s(e.code)) && /^ICY 200/.test(e.rawPacket ? e.rawPacket.subarray(0, 8).toString('latin1') : '')) return finish({ status: 200, type: 'audio/mpeg', location: '', icy: true });
      const code = s(e.code) || (e.errors && e.errors[0] && s(e.errors[0].code)) || '';
      finish({ error: code === 'EPRIVATE' ? 'links to this machine or a private network are not checked' : code || e.message || 'error', code });
    });
    req.end();
  });
}

const DEAD_CODES = { ECONNREFUSED: 'nobody is listening at its address', ENOTFOUND: 'its web name does not exist', CERT_HAS_EXPIRED: 'its security certificate has run out', ERR_TLS_CERT_ALTNAME_INVALID: 'its security certificate is for another name' };
const NO_WORD = new Set(['TIMEOUT', 'EAI_AGAIN', 'ENETUNREACH', 'EHOSTUNREACH', 'ENETDOWN', 'ETIMEDOUT', 'ECONNRESET', 'EPIPE']);
const DEAD_STATUS = new Set([404, 410, 500, 502, 504, 520, 521, 522, 523, 525, 526, 530]);
const dead = (why) => ({ result: 'dead', why });
const unknown = (why, quiet = false) => ({ result: 'unknown', why, ...(quiet ? { quiet: true } : {}) });

// What one answer means. r: the last step of the way; end: linkcheck's summary of the whole way.
function verdict(r, end, asked = '') {
  if (!r || (end && end.error && !(r && r.error))) return unknown(`not checked (${(end && end.error) || 'no address'})`);
  if (r.error) {
    if (DEAD_CODES[r.code]) return dead(DEAD_CODES[r.code]);
    if (r.code === 'TIMEOUT' || r.code === 'ETIMEDOUT') return unknown('no answer in time', true);
    return unknown(r.code === 'EPRIVATE' ? `not checked (${r.error})` : `the connection did not work (${r.error})`, NO_WORD.has(r.code));
  }
  if (r.status < 200 || r.status >= 300) return DEAD_STATUS.has(r.status) ? dead(`HTTP ${r.status}`) : unknown(`HTTP ${r.status}: refused or busy for this server, it may still play for listeners`);
  if (/^https:/i.test(asked) && end && /^http:/i.test(s(end.final))) return unknown('it sends the player on to a plain http address');
  if (r.icy) return { result: 'good', why: 'sound' };
  const head = s(r.head);
  if (head.startsWith('#EXTM3U') || /^\[playlist\]/i.test(head)) return { result: 'good', why: 'a playlist' };
  if (/^(text\/|application\/(json|xhtml|xml))/.test(r.type) || /^(<!doctype|<html|<\?xml|<head)/i.test(head)) return dead(r.size ? 'a web page or text instead of sound' : 'no sound');
  if (r.size >= SOUND_BYTES || (r.late && r.size > 0)) return { result: 'good', why: 'sound' };
  if (r.late) return unknown('it answered, but no sound came in time', true);
  return dead(r.size ? 'it closed at once, with almost no sound' : 'it answered, then closed with no sound');
}

// One station. Resolves { result, why }.
async function askStation(t, { limit = LIMIT_MS, allowPrivate = false, oembed = OEMBED } = {}) {
  if (t.kind === 'video') {
    // YouTube's own public address for "is there such a video?". Whether it is live at this moment it does not say.
    let last = null; const req = firstBytes(AS[0]);
    const end = await linkcheck.checkLink(`${oembed}?format=json&url=${encodeURIComponent(t.url)}`, { timeout: limit, allowPrivate, request: async (...a) => { last = await req(...a); return last; } });
    if (last && !last.error && last.status === 404) return dead('YouTube says this video is gone');
    if (last && !last.error && last.status === 200) return { result: 'good', why: 'YouTube has this video' };
    return unknown('YouTube gave no clear word', !!(last && NO_WORD.has(last.code)) || !end);
  }
  let out = null;
  for (const agent of AS) {
    let last = null; const req = firstBytes(agent);
    const end = await linkcheck.checkLink(t.url, { timeout: limit, allowPrivate, request: async (...a) => { last = await req(...a); return last; } });
    const v = verdict(last, end, t.url);
    if (v.result === 'good') return v;
    if (!out) out = v; else if (v.result === 'unknown') out = v; // dead only when both ways say so
    if (v.quiet) break; // no answer at all: asking again at once only waits twice
  }
  return out;
}

// ---------- the count (pure: tested with a clock of its own) ----------
const blank = (url) => ({ url, at: 0, result: '', why: '', fails: 0, firstFail: 0, lastFail: 0, lastGood: 0, hidden: 0 });
const addressOf = (row) => { const t = target(row); return t.kind ? t.url : ''; };

// stations: { id: record }; results: [{ id, url, result, why, quiet? }]. Returns { stations, round } and changes nothing given.
function applyRound(stations, results, now) {
  const was = (r) => (stations[r.id] && stations[r.id].url === r.url ? stations[r.id] : blank(r.url));
  const listed = results.filter((r) => !was(r).hidden); // a station silent for weeks says nothing about our own internet
  const n = (list, k) => list.filter((r) => r.result === k).length;
  const quiet = listed.filter((r) => r.result === 'dead' || r.quiet).length;
  const counted = n(results, 'good') > 0 && quiet * 2 <= listed.length;
  const out = { ...stations };
  for (const r of results) {
    const p = was(r);
    if (r.result === 'good') { out[r.id] = { ...blank(r.url), at: now, result: 'good', why: r.why, lastGood: now }; continue; }
    if (r.result !== 'dead' || !counted) { out[r.id] = { ...p, at: now, result: r.result === 'dead' ? 'uncounted' : 'unknown', why: r.why }; continue; }
    const again = p.fails > 0 && (p.hidden || now - p.lastFail <= ROW_GAP_MS);
    const fails = again ? p.fails + 1 : 1, firstFail = again ? p.firstFail : now;
    out[r.id] = { ...p, at: now, result: 'dead', why: r.why, fails, firstFail, lastFail: now, hidden: p.hidden || (fails >= FAILS_TO_HIDE && now - firstFail >= MIN_SPAN_MS ? now : 0) };
  }
  return { stations: out, round: { at: now, checked: results.length, good: n(results, 'good'), failed: n(results, 'dead'), unclear: n(results, 'unknown'), counted: counted || !n(results, 'dead') } };
}

// The stored file, checked: a damaged one, or damaged parts of it, count as "nothing known yet".
function cleanState(j) {
  const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}), num = (v) => (Number.isFinite(v) && v > 0 ? v : 0), ID = /^[A-Za-z0-9_-]{1,60}$/;
  const out = { stations: {}, keep: {}, round: null }, o = obj(j);
  for (const [id, r] of Object.entries(obj(o.stations))) {
    if (!ID.test(id) || !r || typeof r.url !== 'string' || !['good', 'dead', 'unknown', 'uncounted'].includes(r.result)) continue;
    out.stations[id] = { url: r.url, at: num(r.at), result: r.result, why: s(r.why).slice(0, 200), fails: Math.floor(num(r.fails)), firstFail: num(r.firstFail), lastFail: num(r.lastFail), lastGood: num(r.lastGood), hidden: num(r.fails) >= FAILS_TO_HIDE ? num(r.hidden) : 0 };
  }
  for (const [id, at] of Object.entries(obj(o.keep))) if (ID.test(id) && num(at)) out.keep[id] = at;
  const r = obj(o.round);
  if (num(r.at)) out.round = { at: num(r.at), checked: num(r.checked), good: num(r.good), failed: num(r.failed), unclear: num(r.unclear), counted: r.counted !== false };
  return out;
}

// rows(): the owner's Radio stations; isShown(row): the owner's own status says it is in the app.
function create({ dataDir, rows, isShown, isOn = () => true, send, body, now = Date.now, log = console.error, ask = askStation, askOptions = {} }) {
  const file = path.join(dataDir, FILE);
  let state = cleanState(null);
  if (fs.existsSync(file)) { try { state = cleanState(JSON.parse(fs.readFileSync(file, 'utf8'))); } catch (e) { log(`${FILE} not readable (${e.message}): the station check starts again from nothing`); } }
  const store = () => { try { writeAtomic(file, JSON.stringify(state, null, 1), { mode: 0o600 }); } catch (e) { log(`${FILE} could not be written: ${e.message}`); } };
  const shown = () => rows().filter((r) => r && r.id && isShown(r));
  let running = null, progress = { done: 0, of: 0 }, timer = null;
  const born = now();
  // A time still to come: the computer's clock was put back since. It says nothing about when the last round was.
  const past = (t) => t <= now() + TICK_MS;
  const nextAt = () => Math.max(past(born) ? born + FIRST_MS : 0, state.round && past(state.round.at) ? state.round.at + EVERY_MS : 0);

  async function round() {
    const jobs = shown().map((r) => ({ id: String(r.id), t: target(r) })).filter((j) => j.t.kind), results = [];
    progress = { done: 0, of: jobs.length };
    let next = 0;
    const worker = async () => {
      while (next < jobs.length) {
        const j = jobs[next++];
        let v; try { v = await ask(j.t, askOptions); } catch (e) { v = unknown(`not checked (${e.message})`); }
        results.push({ id: j.id, url: j.t.url, ...v }); progress.done++;
      }
    };
    await Promise.all(Array.from({ length: AT_ONCE }, worker));
    // Judged against the list as it is now: a station edited, hidden or removed meanwhile is left out.
    const live = new Map(shown().map((r) => [String(r.id), addressOf(r)]));
    const known = Object.fromEntries(Object.entries(state.stations).filter(([id, r]) => live.get(id) === r.url));
    const done = applyRound(known, results.filter((r) => live.get(r.id) === r.url), now());
    state = { stations: done.stations, round: done.round, keep: Object.fromEntries(Object.entries(state.keep).filter(([id]) => live.has(id))) };
    store();
    return state.round;
  }
  // One round at a time: a press while one runs waits for that one.
  const run = () => { if (!running) running = round().finally(() => { running = null; }); return running; };
  const tick = () => { if (running || !isOn() || now() < nextAt()) return null; return run().catch((e) => { log('station check failed: ' + e.message); }); };

  const isHidden = (row) => {
    const r = state.stations[row.id];
    return !!r && !!r.hidden && !state.keep[row.id] && r.url === addressOf(row) && past(r.at) && now() - r.at < STALE_MS;
  };
  const hiddenIds = () => { try { return Object.values(state.stations).some((r) => r.hidden) ? shown().filter(isHidden).map((r) => String(r.id)) : []; } catch (e) { log('station check: the list could not be read: ' + e.message); return []; } };

  // For the dashboard: one plain state per station.
  function view() {
    const stations = {};
    for (const row of rows()) {
      if (!row || !row.id) continue;
      const t = target(row), r = state.stations[row.id], keep = !!state.keep[row.id];
      if (!isShown(row)) { stations[row.id] = { state: 'off' }; continue; }
      if (!t.kind) { stations[row.id] = { state: 'none', why: t.why }; continue; }
      if (!r || r.url !== t.url || !r.at) { stations[row.id] = { state: 'new', keep }; continue; }
      const kind = isHidden(row) ? 'hidden' : r.result === 'good' ? 'answering' : r.fails ? 'failed' : 'unclear';
      stations[row.id] = { state: kind, last: r.result, why: r.why, at: r.at, fails: r.fails, firstFail: r.firstFail, lastFail: r.lastFail, keep };
    }
    return { on: !!timer && isOn(), timer: !!timer, need: FAILS_TO_HIDE, running: !!running, ...progress, round: state.round, next: timer && isOn() ? Math.max(nextAt(), now()) : 0, stations };
  }

  // The owner's word wins: keep(id, true) and the check never hides this station; false gives it back to the check.
  function keep(id, on) {
    const row = shown().find((r) => String(r.id) === String(id));
    if (!row) return null;
    const next = { ...state.keep }; if (on) next[row.id] = now(); else delete next[row.id];
    state = { ...state, keep: next }; store();
    return row;
  }
  // A row saved in the dashboard: one that was out of the app and is now shown was shown by hand.
  function ownerSaved(before, after) { if (before && after && !isShown(before) && isShown(after)) keep(after.id, true); }

  // GET /api/admin/radio-check             the state of every station
  // POST /api/admin/radio-check            starts a round now and answers at once (running: true); GET says how far it is
  // PUT /api/admin/radio-check/:id { keep } the owner keeps a station in the app, or gives it back to the check
  async function adminRoute(req, res, parts) {
    const head = { 'Cache-Control': 'no-store' };
    if (req.method === 'GET' && !parts[3]) return send(res, 200, view(), head);
    if (req.method === 'POST' && !parts[3]) { run().catch((e) => { log('station check failed: ' + e.message); }); return send(res, 200, view(), head); }
    if (req.method === 'PUT' && parts[3] && !parts[4]) {
      const b = await body(req, 1000);
      if (typeof b.keep !== 'boolean') return send(res, 400, { error: 'keep must be true or false', field: 'keep' });
      const row = keep(parts[3], b.keep);
      if (!row) return send(res, 404, { error: 'That station is not shown in the app' });
      res.logAs = `Radio stations: "${s(row.name).slice(0, 60)}" ${b.keep ? 'stays in the app whatever the hourly check finds' : 'may be hidden by the hourly check again'}`;
      return send(res, 200, view(), head);
    }
    return send(res, 404, { error: 'not found' });
  }

  function start() { stop(); timer = setInterval(tick, TICK_MS); if (timer.unref) timer.unref(); }
  function stop() { clearInterval(timer); timer = null; }
  return { start, stop, tick, run, view, hiddenIds, keep, ownerSaved, adminRoute };
}

module.exports = { FILE, EVERY_MS, FAILS_TO_HIDE, MIN_SPAN_MS, STALE_MS, FIRST_MS, SOUND_BYTES, target, verdict, askStation, applyRound, cleanState, create };
