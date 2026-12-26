// The Gurdwara finder's fast search (backend/gurdwarafind.js) with a stand-in OpenStreetMap: what is asked, kept, limited
// and refused; then the whole server: the public addresses, the switch, and the dashboard's count and Clear.
// Run: node gurdwarafind.test.js (from backend/). No outside address is asked. Part of npm test.
const assert = require('assert/strict');
const fs = require('fs'); const os = require('os'); const path = require('path'); const http = require('http'); const vm = require('vm');
const { spawn } = require('child_process');
const { pickPort } = require('./testport.js');
const F = require('./gurdwarafind.js');
const { CITIES } = require('./gurdwaracities.js');

let n = 0;
const test = async (name, fn) => { await fn(); n++; console.log('ok  :', name); };
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'ss-gurdwarafind-'));
const DAY = 24 * 3600 * 1000;
const el = (id, lat, lon, tags = {}) => ({ type: 'node', id, lat, lon, tags: { name: `Test ${id}`, amenity: 'place_of_worship', religion: 'sikh', ...tags } });
const MAP = { elements: [el(1, 17.39, 78.49), el(2, 17.44, 78.49), el(3, 17.52, 78.49, { wikidata: 'Q1', phone: '1'.repeat(900) }), { type: 'way', id: 4, center: { lat: 17.4, lon: 78.5 }, tags: { 'name:pa': 'ਟੈਸਟ' } }, { type: 'node', id: 5, lat: 17.4, lon: 78.5, tags: {} }, { type: 'evil', id: 6, lat: 1, lon: 1, tags: { name: 'x' } }] };
const reply = (body, status = 200) => new Response(typeof body === 'string' ? body : JSON.stringify(body), { status });
const Q = { lat: '17.3871', lon: '78.4917', km: '15' };
// A finder with a clock and a map of its own. `on` answers each ask in turn: (url, init) => Response | Promise.
function setup(on, more = {}) {
  const dir = more.dataDir || tmp(), calls = []; let clock = 1_800_000_000_000;
  const f = F.create({ dataDir: dir, now: () => clock, hedgeMs: 30, timeoutMs: 400, placeGapMs: 0, ...more, fetchImpl: (url, init) => { calls.push({ url, init, body: decodeURIComponent(String(init.body || '')) }); return Promise.resolve().then(() => on(url, init, calls.length)); } });
  return { f, dir, calls, tick: (ms) => { clock += ms; }, files: () => { try { return fs.readdirSync(path.join(dir, 'gurdwara-areas')); } catch { return []; } } };
}
const hang = (_u, init) => new Promise((_, no) => init.signal.addEventListener('abort', () => no(new Error('aborted'))));
const [MAIN, MIRROR] = F.SOURCES.overpass;

setInterval(() => {}, 1000); // the finder's own timers never keep a program running; this one waits for them
(async () => {
  await test('an area is asked once: rounded, a little wider, with our name; kept on the disk with nobody in it', async () => {
    const { f, dir, calls, files } = setup(() => reply(MAP));
    const [a, b] = await Promise.all([f.near(Q, 'visitor-1'), f.near({ ...Q, lat: '17.3899' }, 'visitor-2')]);
    assert.equal(calls.length, 1, 'two people at the same time: one question');
    assert.equal(calls[0].url, MAIN); assert.equal(calls[0].init.method, 'POST'); assert.equal(calls[0].init.redirect, 'error');
    assert.match(calls[0].init.headers['User-Agent'], /^SangatSaathi\/1\.0 \(Gurdwara finder; https:/);
    assert.ok(calls[0].body.includes('(around:16000,17.39,78.49)') && !calls[0].body.includes('17.387'), calls[0].body);
    assert.equal(a.status, 200); assert.deepEqual(a.body, b.body); assert.deepEqual([a.body.lat, a.body.lon, a.body.km, a.body.stale], [17.39, 78.49, 15, false]);
    assert.deepEqual(a.body.elements.map((e) => e.id), [1, 2, 3, 4], 'nothing without a name, nothing of an unknown kind');
    assert.ok(!('wikidata' in a.body.elements[2].tags) && a.body.elements[2].tags.phone.length === 300, 'only the tags the app reads, cut to a sane length');
    assert.deepEqual(files(), ['17.39_78.49_15.json']);
    const kept = fs.readFileSync(path.join(dir, 'gurdwara-areas', files()[0]), 'utf8');
    assert.ok(!/visitor|17\.387|17\.3899/.test(kept)); assert.deepEqual(Object.keys(JSON.parse(kept)).sort(), ['at', 'elements']);
    await f.near(Q, 'v'); assert.equal(calls.length, 1, 'the next search is answered from here');
    const later = setup(() => { throw new Error('asked'); }, { dataDir: dir });
    assert.equal((await later.f.near(Q, 'v')).status, 200, 'and after a restart');
    assert.equal((await later.f.near({ ...Q, km: '5' }, 'v')).body.elements.length, 3, 'the 5 km of an area whose 15 km is kept: cut from it');
  });
  await test('the clock put back: a kept area from "the future" is read again, and a place is still looked up at once', async () => {
    const s = setup((u) => reply(u.startsWith(F.SOURCES.nominatim) ? [{ lat: '1', lon: '2', name: 'Testpur', display_name: 'Testpur, India', category: 'place', type: 'town' }] : MAP), { placeGapMs: 50 });
    await s.f.near(Q, 'v'); assert.equal((await s.f.place('Testpur', 'v')).status, 200); s.tick(-30 * DAY);
    assert.ok((await s.f.near(Q, 'v')).body.stale); await new Promise((r) => setTimeout(r, 20)); assert.ok(!(await s.f.near(Q, 'v')).body.stale);
    const slow = Symbol('slow'); assert.notEqual(await Promise.race([s.f.place('Otherpur', 'v'), new Promise((r) => setTimeout(r, 1500, slow))]), slow);
  });
  await test('an answer older than a week is given at once and read again behind it', async () => {
    let which = MAP;
    const s = setup(() => reply(which));
    await s.f.near(Q, 'v'); s.tick(8 * DAY); which = { elements: [el(9, 17.39, 78.49)] };
    const old = await s.f.near(Q, 'v');
    assert.ok(old.body.stale && old.body.elements.length === 4);
    await new Promise((r) => setTimeout(r, 20));
    const fresh = await s.f.near(Q, 'v');
    assert.ok(!fresh.body.stale && fresh.body.elements[0].id === 9 && s.calls.length === 2);
    s.tick(8 * DAY); which = { elements: [el(1, 17.39, 78.49), el(2, 17.39, 78.5), el(3, 17.4, 78.5)] };
    await s.f.near(Q, 'v'); await new Promise((r) => setTimeout(r, 20)); s.tick(8 * DAY); which = { elements: [] };
    await s.f.near(Q, 'v'); await new Promise((r) => setTimeout(r, 20));
    assert.equal((await s.f.near(Q, 'v')).body.elements.length, 3, 'a map that suddenly knows nothing does not wipe what was there');
  });
  await test('the mirror: after a failure at once, after silence soon; the first good answer wins and the other is ended', async () => {
    let s = setup((u) => (u === MAIN ? reply('busy', 504) : reply(MAP)));
    assert.equal((await s.f.near(Q, 'v')).body.elements.length, 4); assert.deepEqual(s.calls.map((c) => c.url), [MAIN, MIRROR]);
    s = setup((u, init) => (u === MAIN ? hang(u, init) : reply(MAP)));
    assert.equal((await s.f.near(Q, 'v')).status, 200); assert.ok(s.calls[0].init.signal.aborted);
    for (const bad of [() => reply({ elements: [], remark: 'runtime error: Query timed out' }), () => reply('<html>'), () => reply({ odd: 1 }), () => reply('x'.repeat(5000))]) {
      s = setup((u) => (u === MAIN ? bad() : reply(MAP)), { maxBytes: 4000 });
      assert.equal((await s.f.near(Q, 'v')).status, 200, 'an answer that is no answer goes to the mirror too');
    }
  });
  await test('the map is down: a plain no in time, a short rest, then asked again; an old answer is better than none', async () => {
    const s = setup(hang);
    const from = Date.now(), r = await s.f.near(Q, 'v');
    assert.deepEqual([r.status, r.body.reason], [503, 'busy']); assert.ok(Date.now() - from < 2000);
    await s.f.near(Q, 'v'); assert.equal(s.calls.length, 2, 'not hammered');
    s.tick(11000); await s.f.near(Q, 'v'); assert.equal(s.calls.length, 4, 'Try again asks again');
    assert.equal(s.f.status().lastError.why, 'no answer in time');
    let up = true; const t = setup((u, i) => (up ? reply(MAP) : reply('', 500)));
    await t.f.near(Q, 'v'); t.tick(200 * DAY); up = false;
    const old = await t.f.near(Q, 'v'); assert.ok(old.status === 200 && old.body.stale);
  });
  await test('limits: a visitor, everyone, a day; what is already kept is never limited', async () => {
    const s = setup(() => reply(MAP), { limits: { visitor: 2, window: 3, day: 4 } });
    const at = (i, who) => s.f.near({ lat: String(10 + i), lon: '70', km: '5' }, who);
    assert.deepEqual([(await at(0, 'a')).status, (await at(1, 'a')).status, (await at(2, 'a')).status], [200, 200, 429]);
    assert.equal((await at(0, 'a')).status, 200, 'kept: always answered');
    assert.equal((await at(3, 'b')).status, 200); assert.equal((await at(4, 'c')).status, 429, 'everyone together');
    s.tick(11 * 60 * 1000); assert.equal((await at(5, 'c')).status, 200); assert.equal((await at(6, 'd')).status, 429, 'the day');
    s.tick(DAY); assert.equal((await at(6, 'd')).status, 200);
  });
  await test('odd questions are refused before anything is asked', async () => {
    const s = setup(() => reply(MAP));
    for (const q of [{}, { ...Q, km: '16' }, { ...Q, lat: '91' }, { ...Q, lat: '1);out;' }, { ...Q, lon: '' }, { ...Q, lat: 'NaN' }, { ...Q, lat: '1e3' }, { ...Q, lon: '../../x' }]) assert.equal((await s.f.near(q, 'v')).status, 400, JSON.stringify(q));
    assert.equal(s.calls.length, 0); assert.deepEqual(s.files(), []);
  });
  await test('the oldest areas make room, and a damaged file counts as none', async () => {
    const s = setup(() => reply(MAP), { limits: { areas: 3 } });
    for (let i = 0; i < 5; i++) { await s.f.near({ lat: String(10 + i), lon: '70', km: '5' }, `v${i}`); s.tick(1000); }
    assert.deepEqual(s.files().sort(), ['12.00_70.00_5.json', '13.00_70.00_5.json', '14.00_70.00_5.json']);
    fs.writeFileSync(path.join(s.dir, 'gurdwara-areas', '14.00_70.00_5.json'), '{"at":');
    fs.writeFileSync(path.join(s.dir, 'gurdwara-areas', 'notes.txt'), 'x');
    const again = setup(() => reply(MAP), { dataDir: s.dir });
    assert.equal((await again.f.near({ lat: '14', lon: '70', km: '5' }, 'v')).status, 200); assert.equal(again.calls.length, 1);
    assert.equal(again.f.status().areas, 3);
  });
  await test('Clear empties it, and an answer on its way when it is pressed is not kept', async () => {
    let go; const s = setup(() => new Promise((r) => { go = () => r(reply(MAP)); }));
    const p = s.f.near(Q, 'v'); await new Promise((r) => setTimeout(r, 5)); s.f.clear(); go();
    assert.equal((await p).status, 200, 'the person still gets it'); assert.deepEqual(s.files(), []); assert.equal(s.f.status().areas, 0);
  });

  await test('towns: known cities ask nobody; others once, spaced, by name only; a town is kept, an address is not', async () => {
    const TOWN = [{ lat: '51.8064', lon: '0.7467', name: 'Tiptree', display_name: 'Tiptree, Essex, England, United Kingdom', category: 'place', type: 'village' }];
    const HOUSE = [{ lat: '51.8', lon: '0.7', name: '', display_name: '7, Test Lane, Test Town, United Kingdom', category: 'place', type: 'house' }];
    const s = setup((u) => reply(/Tiptree/.test(u) ? TOWN : /Lane/.test(u) ? HOUSE : []));
    assert.deepEqual((await s.f.place('hydrabad', 'v')).body, { lat: 17.39, lon: 78.49, label: 'Hyderabad, India' }); assert.equal(s.calls.length, 0);
    const [a] = await Promise.all([s.f.place('Tiptree', 'v'), s.f.place('  tiptree ', 'w')]);
    assert.deepEqual(a.body, { lat: 51.81, lon: 0.75, label: 'Tiptree, United Kingdom' }); assert.equal(s.calls.length, 1);
    assert.equal(s.calls[0].url, 'https://nominatim.openstreetmap.org/search?q=Tiptree&format=jsonv2&limit=1&accept-language=en'); assert.equal(s.calls[0].init.redirect, 'error');
    assert.equal((await s.f.place('7 Test Lane', 'v')).status, 200);
    assert.deepEqual([(await s.f.place('Nowhereville', 'v')).body.reason, (await s.f.place('Nowhereville', 'v')).status, s.calls.length], ['notfound', 404, 3]);
    const kept = fs.readFileSync(path.join(s.dir, 'gurdwara-places.json'), 'utf8');
    assert.ok(/tiptree/.test(kept) && !/lane|nowhere/i.test(kept), kept);
    for (const q of ['', 'x', '?', 'y'.repeat(101), undefined]) assert.equal((await s.f.place(q, 'v')).status, 404);
    await s.f.place('A&limit=50#x/../y', 'v'); assert.equal(new URL(s.calls.at(-1).url).origin, 'https://nominatim.openstreetmap.org'); assert.equal(new URL(s.calls.at(-1).url).searchParams.get('limit'), '1');
    const slow = setup(() => reply([]), { placeGapMs: 60, now: undefined }); const from = Date.now();
    await Promise.all(['aa1', 'bb2', 'cc3'].map((q) => slow.f.place(q, q))); assert.ok(Date.now() - from >= 115, 'spaced as Nominatim asks');
  });
  await test('the common cities are read ahead, one at a time, with the owner\'s own cities, only while the finder is on', async () => {
    for (const c of F.WARM) assert.ok(CITIES.some((x) => x.name === c), c);
    let on = false; const s = setup(() => reply(MAP), { isOn: () => on, moreCities: () => ['Moga', 'Hydrabad', 'Test Nagar'] });
    assert.equal(await s.f.warmOne(), false); on = true;
    const of = s.f.status().cities.of; assert.equal(of, F.WARM.length + 1, 'Moga is added, Hyderabad is there already, an unknown town is left alone');
    assert.equal(await s.f.warmOne(), true); assert.deepEqual([s.f.status().cities.ready, s.calls.length], [1, 1]);
    for (let i = 0; i < 100 && await s.f.warmOne(); i++) s.tick(60000);
    assert.equal(s.f.status().cities.ready, of); assert.equal(s.calls.length, of);
  });
  await test('only the fixed addresses: a test address is taken only when it is this computer', () => {
    assert.equal(F.sourcesFrom({}), F.SOURCES); assert.equal(F.sourcesFrom({ GURDWARA_TEST_SOURCES: 'http://127.0.0.1.evil.org:80' }), F.SOURCES); assert.equal(F.sourcesFrom({ GURDWARA_TEST_SOURCES: 'https://a.b' }), F.SOURCES);
    assert.equal(F.sourcesFrom({ GURDWARA_TEST_SOURCES: 'http://127.0.0.1:4555' }).nominatim, 'http://127.0.0.1:4555/place');
  });
  await test('the same question as the app itself asks, 1 km wider', async () => {
    const app = await import('../src/gurdwaras/logic.ts');
    assert.equal(F.overpassQuery(17.39, 78.49, 5), app.overpassQuery({ lat: 17.39, lon: 78.49 }, 6));
    assert.deepEqual(app.parseOverpass({ elements: F.slim(MAP) }, { lat: 17.39, lon: 78.49 }).map((p) => p.id), app.parseOverpass(MAP, { lat: 17.39, lon: 78.49 }).filter((p) => !p.id.startsWith('evil')).map((p) => p.id), 'what is kept reads the same as the map\'s own answer');
  });
  await test('the dashboard: numbers out of a pasted map link', () => {
    const env = { document: {}, window: {}, setTimeout, clearTimeout }; vm.createContext(env);
    vm.runInContext(fs.readFileSync(path.join(__dirname, 'admingurdwaras.js'), 'utf8'), env);
    const at = (t) => { const p = env.placeIn(t); return p && `${p.lat},${p.lon}`; };
    assert.equal(at('17.385, 78.4867'), '17.385,78.4867'); assert.equal(at('-33.87 151.21'), '-33.87,151.21');
    assert.equal(at('https://www.openstreetmap.org/#map=18/17.385/78.4867'), '17.385,78.4867'); assert.equal(at('https://www.openstreetmap.org/?mlat=17.385&mlon=78.4867#map=15/1.0/2.0'), '17.385,78.4867');
    assert.equal(at('https://www.google.com/maps/place/Test/@17.1,78.1,17z/data=!3m1!4b1!4m6!3m5!1s0x0:0x0!8m2!3d17.385!4d78.4867'), '17.385,78.4867', 'the pin, not the middle of the screen');
    assert.equal(at('https://www.google.com/maps/@17.385,78.4867,15z'), '17.385,78.4867'); assert.equal(at('https://www.google.com/maps?q=17.385%2C78.4867'), '17.385,78.4867');
    for (const no of ['', 'Test Gurdwara', '99.1, 200.2', 'https://maps.app.goo.gl/abc']) assert.equal(at(no), null, no);
  });

  // ---------- the whole server, with a stand-in map on this computer ----------
  const asked = [];
  const map = http.createServer((req, res) => { let b = ''; req.on('data', (c) => { b += c; }); req.on('end', () => { asked.push(req.url); res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(req.url.startsWith('/place') ? [] : MAP)); }); });
  await new Promise((r) => map.listen(0, '127.0.0.1', r));
  const dir = tmp(), port = pickPort(7300, 90), base = `http://127.0.0.1:${port}`;
  const srv = spawn(process.execPath, ['server.js'], { cwd: __dirname, stdio: 'ignore', env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw-find', HUKAMNAMA_SCHEDULER: 'off', GURDWARA_WARM: 'off', GURDWARA_TEST_SOURCES: `http://127.0.0.1:${map.address().port}` } });
  const j = async (m, p, t, b) => { const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: b ? JSON.stringify(b) : undefined }); return { s: r.status, h: r.headers, j: await r.json().catch(() => ({})) }; };
  try {
    for (let i = 0; i < 600; i++) { try { await fetch(base + '/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
    const t = (await j('POST', '/api/admin/login', null, { password: 'testpw-find' })).j.token;
    await test('the server answers the app, from one question to the map', async () => {
      const a = await j('GET', '/api/gurdwaras/near?lat=17.39&lon=78.49&km=15'), b = await j('GET', '/api/gurdwaras/near?lat=17.39&lon=78.49&km=15');
      assert.equal(a.s, 200); assert.equal(a.j.elements.length, 4); assert.deepEqual(a.j, b.j); assert.deepEqual(asked, ['/main']); assert.equal(a.h.get('access-control-allow-origin'), '*');
      assert.equal((await j('GET', '/api/gurdwaras/place?q=Amritser')).j.label, 'Amritsar, India'); assert.equal((await j('GET', '/api/gurdwaras/place?q=Nowhereville')).s, 404);
      for (const [m, p] of [['GET', '/api/gurdwaras'], ['GET', '/api/gurdwaras/near/x'], ['GET', '/api/gurdwaras/else'], ['POST', '/api/gurdwaras/near']]) assert.equal((await j(m, p)).s, 404, p);
      assert.equal((await j('GET', '/api/gurdwaras/near?lat=x&lon=2&km=5')).s, 400);
    });
    await test('the dashboard: the count, Clear, the switch and the first map; signed in only', async () => {
      assert.equal((await j('GET', '/api/admin/gurdwara-search')).s, 401); assert.equal((await j('DELETE', '/api/admin/gurdwara-search')).s, 401);
      const st = (await j('GET', '/api/admin/gurdwara-search', t)).j; assert.equal(st.areas, 1); assert.ok(st.bytes > 100 && st.oldest > 0);
      assert.equal((await j('DELETE', '/api/admin/gurdwara-search', t)).j.areas, 0); assert.deepEqual(fs.readdirSync(path.join(dir, 'gurdwara-areas')), []);
      const cfg = (await j('GET', '/api/content')).j.config; assert.deepEqual([cfg.feat_gurdwara_google_map, cfg.gurdwara_map_first], ['on', 'google']);
      const put = (changes, was) => j('PUT', '/api/admin/config', t, { changes, was });
      assert.equal((await put({ gurdwara_map_first: 'bing' }, { gurdwara_map_first: 'google' })).s, 400);
      assert.equal((await put({ gurdwara_map_first: 'openstreetmap', feat_gurdwara_google_map: 'off' }, { gurdwara_map_first: 'google', feat_gurdwara_google_map: 'on' })).s, 200);
      const now = (await j('GET', '/api/content')).j.config; assert.deepEqual([now.feat_gurdwara_google_map, now.gurdwara_map_first], ['off', 'openstreetmap']);
      assert.equal((await put({ feat_gurdwaras: 'off' }, { feat_gurdwaras: 'on' })).s, 200);
      assert.deepEqual([(await j('GET', '/api/gurdwaras/near?lat=17.39&lon=78.49&km=15')).j.reason], ['off']);
    });
  } finally { srv.kill(); map.close(); }
  await new Promise((r) => setTimeout(r, 200));
  try { fs.rmSync(dir, { recursive: true, force: true }); } catch { /* Windows may still hold it */ }
  console.log(`\n${n} passed`); process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
