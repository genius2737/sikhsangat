// Broken and missing Library recordings (backend/libraryhealth.js): what counts as broken, the gentle order of the check
// with a clock of its own, the state on the disk, the counts and lists of the real server, and the dashboard's own words
// (adminhealth.js). No outside address is asked. Run: node backend/libraryhealth.test.js.
const { pickPort } = require('./testport.js');
const assert = require('assert/strict');
const fs = require('fs'); const http = require('http'); const os = require('os'); const path = require('path'); const vm = require('vm');
const { spawn } = require('child_process');
const H = require('./libraryhealth');
const linkcheck = require('./linkcheck');
const { trackId, FORMAT } = require('./library');

const HOUR = 3600 * 1000, DAY = 24 * HOUR;
const ok = (m) => console.log('ok  :', m);
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'ss-libhealth-'));
const rep = (n, at, reason = 'notfound') => ({ count: n, last: new Date(at).toISOString(), reasons: { [reason]: n } });

(async () => {
  // ---------- one link, through the dashboard's own Check link ----------
  const web = http.createServer((req, res) => {
    const p = req.url.slice(1);
    if (p === 'hang') return undefined;
    if (/^\d+$/.test(p)) { res.writeHead(Number(p)); return res.end('no'); }
    res.writeHead(p === 'part' ? 206 : 200, { 'Content-Type': p === 'page' ? 'text/html; charset=utf-8' : 'audio/mpeg' }); return res.end('x');
  });
  await new Promise((r) => web.listen(0, '127.0.0.1', r)); const base = `http://127.0.0.1:${web.address().port}/`;
  const one = async (p, siteOk = true) => H.judge(await linkcheck.checkLink(/^http/.test(p) ? p : base + p, { allowPrivate: true, timeout: 1500 }), siteOk);
  for (const p of ['file', 'part']) assert.equal((await one(p)).r, 'ok'); for (const p of ['404', '410', 'page']) assert.equal((await one(p)).r, 'broken', p);
  for (const p of ['403', '429', '500', '503', 'hang', 'http://127.0.0.1:1/x']) assert.equal((await one(p)).r, 'unclear', p); assert.equal((await one('hang')).quiet, true);
  assert.equal((await one('page', false)).r, 'unclear', 'while the site gives no recording at all, a page says nothing about this one');
  web.closeAllConnections(); web.close();
  assert.deepEqual([H.reportOf(rep(4, 5000)).n, H.reportOf(rep(4, 5000, 'network')).n, H.reportOf({ reasons: { offair: 2, format: 1 } }).n, H.reportOf(undefined).n], [4, 0, 1, 0], 'a listener\'s own bad connection is not counted');
  ok('404, 410 and a page in place of a recording are broken; a refusal, a fault of the site or a time limit is unclear');

  // ---------- the order, and what is known when ----------
  let time = Date.UTC(2026, 11, 24), said = {}, reports = {}; const asked = [], logs = [], dir = tmp();
  const T = (id, x) => ({ id, url: `https://sikhlive.com/${id}.mp3`, title: `Title ${id}`, artist: 'A', shown: true, ...x });
  let list = [T('a', { shown: false }), T('b'), T('c'), T('d')];
  const answer = { ok: { ok: true, status: 206, type: 'audio/mpeg' }, gone: { ok: false, status: 404, type: '' }, no: { ok: false, status: 0, error: 'timed out' }, busy: { ok: false, status: 503, type: '' } };
  const make = (d = dir) => H.create({ dataDir: d, tracks: () => list, reports: () => reports, now: () => time, log: (m) => logs.push(m), check: async (url) => { const id = /(\w+)\.mp3/.exec(url)[1]; asked.push(id); return { url, final: '', ...answer[said[id] || 'ok'] }; } });
  let h = make(); const lib = async () => (await h.view(true)).library, step = async (x = h) => { time += H.STEP_MS; return x.tick(); };
  assert.equal(await h.tick(), null, 'nothing in the first minutes'); assert.deepEqual([(await lib()).broken, (await lib()).checked, (await lib()).waiting], [null, 0, 4], 'not known is not 0');
  time += H.FIRST_MS; said = { c: 'gone' }; for (let i = 0; i < 5; i++) await step(); assert.deepEqual(asked, ['b', 'c', 'd', 'a'], 'each once, the ones in the app first');
  let v = await lib(); assert.deepEqual([v.of, v.checked, v.broken, v.byCheck, v.waiting, v.unclear], [4, 4, 1, 1, 0, 0]); assert.equal(v.at, time - H.STEP_MS); assert.equal(v.perDay, 4320);
  // A listener's report sends it to the front; three make it broken unless a later check found it working.
  asked.length = 0; reports = { d: rep(1, time) }; v = await lib(); assert.deepEqual([v.reportedLess, v.broken], [1, 1]); await step(); assert.deepEqual(asked, ['d']); await step(); assert.deepEqual(asked, ['d'], 'and then no more');
  reports = { d: rep(3, time) }; v = await lib(); assert.deepEqual([v.broken, v.byCheck, v.byListeners], [2, 1, 1]); await step(); assert.equal((await lib()).broken, 1, 'its link was asked again and answers'); reports = { d: rep(4, time) }; assert.equal((await lib()).broken, 2, 'it failed for a listener once more after that'); reports = {};
  // Broken ones are looked at again after a day, working ones after a month; an unclear answer takes nothing back.
  asked.length = 0; time += DAY; said.c = 'busy'; await step(); assert.deepEqual(asked, ['c']); assert.equal((await lib()).broken, 1); await step(); assert.deepEqual(asked, ['c'], 'not at once again'); time += 6 * HOUR; said.c = 'ok'; await step(); assert.equal((await lib()).broken, 0, 'mended'); time += 30 * DAY; for (let i = 0; i < 6; i++) await step(); assert.equal(asked.length, 6, 'all four again after a month');
  ok('unknown is never 0; the order is gentle; reports go first; a mended recording leaves the count by itself');

  // The site is silent: three in a row, then an hour of rest.
  list = [...list, ...'efghij'.split('').map((x) => T(x))]; for (const t of list) said[t.id] = 'no'; asked.length = 0; for (let i = 0; i < 20; i++) await step(); assert.equal(asked.length, H.QUIET); v = await lib(); assert.ok(v.resting > time); assert.equal(v.broken, 0); assert.equal(v.unclear, 3);
  time += H.REST_MS; said = {}; for (let i = 0; i < 4; i++) await step(); assert.equal((await lib()).resting, 0); assert.ok((await lib()).checked >= 7);
  // The state is kept: stop() writes what is not written yet; a changed link is unknown again; a damaged file is nothing known.
  h.start(); h.stop(); h = make(); const known = (await lib()).checked; assert.ok(known >= 7); list[1] = { ...list[1], url: 'https://sikhlive.com/b2.mp3' }; assert.equal((await lib()).checked, known - 1);
  for (const text of ['{"tracks":', '[]', '{"tracks":{"b":[1],"c":["x","ok","",""],"d":[5,"wrong","","t"]}}']) { const d = tmp(); fs.writeFileSync(path.join(d, H.FILE), text); assert.equal((await make(d).view(true)).library.checked, 0, text); fs.rmSync(d, { recursive: true }); } assert.ok(logs.some((m) => /not readable/.test(m)));
  list = null; assert.equal(await h.tick(), null); assert.equal((await h.view(true)).library, null);
  ok('a silent site is left alone for an hour; the state survives a restart, an edited link and a damaged file'); fs.rmSync(dir, { recursive: true });

  await serverTests(); await phoneAppCard(); console.log('\nlibraryhealth: all tests passed'); process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });

async function serverTests() {
  const dir = tmp(), music = path.join(dir, 'music'), mine = path.join(dir, 'mine'), now = Date.now(), port = pickPort(6100, 90), base = `http://localhost:${port}`;
  const track = (n) => { const url = `https://www.sikhlive.com/test/${n}.mp3`; return { id: trackId(url), heading: 'Kirtan and Shabads', artist: 'Bhai Test Singh', album: 'Album', title: `Test track ${n}`, url, page: 'https://www.sikhlive.com/', credit: 'Source: SikhLive.com', license: 'Written permission, test', approved: true }; };
  const tracks = Array.from({ length: 60 }, (_, i) => track(i + 1)), tag = (u) => require('crypto').createHash('sha1').update(u).digest('hex').slice(0, 8);
  fs.writeFileSync(path.join(dir, 'library.json'), JSON.stringify({ format: FORMAT, importedAt: new Date(now).toISOString(), source: 'SikhLive.com', count: 60, tracks }));
  // 55 looked at: 53 of them gone (more than one page), 1 working, 1 unclear; and one more reported by listeners.
  fs.writeFileSync(path.join(dir, H.FILE), JSON.stringify({ siteOk: now, tracks: Object.fromEntries(tracks.slice(0, 55).map((t, i) => [t.id, [now - 1000 * i, i < 53 ? 'broken' : i < 54 ? 'ok' : 'unclear', i < 53 ? 'HTTP 404' : '', tag(t.url), now - 1000 * i]])) }));
  fs.writeFileSync(path.join(dir, 'listen-failures.json'), JSON.stringify({ library: { [tracks[59].id]: rep(3, now), [tracks[58].id]: rep(1, now) } }));
  for (const [root, file, format] of [[music, 'kirtan-local.json', 'sangat-saathi/kirtan-local@1'], [mine, 'local-library.json', 'sangat-saathi/local-library@1']]) {
    fs.mkdirSync(path.join(root, 'Bhai Test Singh'), { recursive: true }); fs.writeFileSync(path.join(root, 'Bhai Test Singh', '1.mp3'), 'x');
    fs.writeFileSync(path.join(dir, file), JSON.stringify({ format, root, items: [1, 2, 3].map((i) => ({ id: String(i).repeat(16), file: `Bhai Test Singh/${i}.mp3`, ragi: 'Bhai Test Singh', title: `Copy ${i}` })) }));
  }
  const srv = spawn(process.execPath, ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw-libhealth', HUKAMNAMA_SCHEDULER: 'off' }, stdio: ['ignore', 'pipe', 'pipe'] });
  const j = async (m, p, b, t) => { const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: b ? JSON.stringify(b) : undefined }); return { s: r.status, j: await r.json().catch(() => ({})), change: r.headers.get('x-change') }; };
  try {
    for (const end = Date.now() + 60000; ; await new Promise((r) => setTimeout(r, 100))) { try { await fetch(base + '/api/version'); break; } catch (e) { if (Date.now() > end) throw e; } }
    const tok = (await j('POST', '/api/admin/login', { password: 'testpw-libhealth' })).j.token, get = async (p = '', t = tok) => j('GET', '/api/admin/library-health' + p, null, t);
    assert.equal((await get('', '')).s, 401); const cfg = (await j('GET', '/api/admin/config', null, tok)).j;
    await j('PUT', '/api/admin/config', { ...cfg, feat_kirtan_local: 'off', feat_local_library: 'off' }, tok); let d = (await get()).j; assert.deepEqual([d.copies.state, d.copies.missing, d.own.state], ['off', null, 'off'], 'switched off: not counted, and no 0');
    await j('PUT', '/api/admin/config', { ...cfg, feat_kirtan_local: 'on', feat_kirtan_library: 'on', feat_local_library: 'on' }, tok); d = (await get()).j;
    assert.deepEqual([d.library.of, d.library.checked, d.library.unclear, d.library.waiting, d.library.broken, d.library.byCheck, d.library.byListeners, d.library.reportedLess], [60, 54, 1, 5, 54, 53, 1, 1]); assert.equal(d.library.running, true);
    assert.deepEqual([d.copies.of, d.copies.missing, d.own.of, d.own.missing], [3, 2, 3, 2]);
    // The lists behind the counts.
    let l = (await get('/list?of=broken')).j; assert.deepEqual([l.total, l.items.length, l.items[0].title, l.items[0].why], [54, 50, 'Test track 1', 'HTTP 404']); l = (await get('/list?of=broken&offset=50')).j; assert.equal(l.items.length, 4); assert.deepEqual([l.items[3].byListeners, l.items[3].reports], [true, 3]);
    l = (await get('/list?of=copies')).j; assert.deepEqual(l.items.map((x) => x.file), ['Bhai Test Singh/2.mp3', 'Bhai Test Singh/3.mp3']); l = (await get('/list?of=own')).j; assert.equal(l.total, 2); assert.ok(!JSON.stringify(l).includes('.mp3'), 'no file name of the private library'); assert.equal((await get('/list?of=else')).s, 404);
    fs.writeFileSync(path.join(music, 'Bhai Test Singh', '2.mp3'), 'x'); assert.equal((await get()).j.copies.missing, 2, 'kept for ten minutes'); assert.equal((await get('?fresh=1')).j.copies.missing, 1, 'Look again looks at the disk');
    // A helper never hears of the private library.
    await j('POST', '/api/admin/helpers', { name: 'Bibi Kaur', password: 'long enough words' }, tok); const ht = (await j('POST', '/api/admin/login', { name: 'Bibi Kaur', password: 'long enough words' })).j.token; assert.ok(ht); assert.equal('own' in (await get('', ht)).j, false); assert.equal((await get('/list?of=own', ht)).s, 404); assert.equal((await get('/list?of=copies', ht)).s, 200);
    assert.equal((await j('POST', '/api/admin/library-health/check', { id: 'nope' }, tok)).s, 404);
    // The dashboard's own words.
    d = (await get()).j; const p = dashboard(d); await p.run('paintLibHealth()'); let t = p.text('#libHealth');
    assert.match(t, /60 links 54 See the list/); assert.match(t, /53 found by the link check, 1 reported by listeners \(3 failures or more\)\. Checked 54 of 60 links; 1 more gave no clear answer/); assert.match(t, /about 1 more day\./); assert.match(t, /Our own kirtan copies 3 files listed not checked: only whether the file is there 1 See the list/); assert.match(t, /Your private library/);
    const none = dashboard({ library: { of: 60, checked: 0, unclear: 0, waiting: 60, broken: null, byCheck: 0, byListeners: 0, reportedLess: 0, at: 0, running: false, resting: 0, perDay: 4320 }, copies: { state: 'none', of: 0, missing: null, at: 0 } }); await none.run('paintLibHealth()'); t = none.text('#libHealth'); assert.match(t, /60 links not checked yet/); assert.match(t, /The check is not running now/); assert.match(t, /no list of them on this server/); assert.ok(!/private/.test(t)); assert.ok(!/<b class="bad">0/.test(none.html('#libHealth')));
    const L = dashboard((await get('/list?of=broken&offset=50')).j); await L.run("showHealthList('broken', 50)"); t = L.text('#main'); assert.match(t, /Broken Library recordings/); assert.match(t, /51 to 54 of 54/); assert.match(t, /Failed 3 times for listeners/); assert.match(L.html('#main'), /data-again="[0-9a-f]{12}"/); assert.match(L.html('#main'), /id="healthNext" disabled/);
    ok('the server counts broken and missing, lists them 50 at a time, keeps the private library to the owner, and the dashboard says where each number comes from');
  } finally { srv.kill(); await new Promise((r) => setTimeout(r, 200)); fs.rmSync(dir, { recursive: true, force: true }); }
}
// The phone app on the first page (paintPhoneApp): which app file and which updates are given out.
async function phoneAppCard() {
  const say = async (d) => { const x = dashboard(d); await x.run('paintPhoneApp()'); return x.text('#phoneApp'); };
  let t = await say({ file: null, updates: [] }); assert.match(t, /none on this server/); assert.match(t, /none is made yet/);
  t = await say({ file: { version: '1.0.20', bytes: 52428800, at: '2027-01-03T10:00:00Z' }, updates: [{ runtime: 'n2', ok: true, id: 'abcdef01', made: '2027-01-03T10:00:00Z', version: '1.0.20' }, { runtime: 'n1', ok: false, id: '', made: '', version: '' }] });
  assert.match(t, /version 1\.0\.20, 50\.0 MB/); assert.match(t, /version 1\.0\.20 \(n2\): made .*abcdef01/); assert.match(t, /For n1: a file of it is broken/);
  t = await say({ file: { version: '', bytes: 1048576, at: '2027-01-03T10:00:00Z' }, updates: [] }); assert.match(t, /cannot be told/);
  ok('the first page says which app file and which updates the phones are given, and what is wrong with them');
}
// backend/adminhealth.js with a small stand-in for the page around it.
function dashboard(answer) {
  const els = new Map(), el = (s) => { if (!els.has(s)) els.set(s, { innerHTML: '', disabled: false }); return els.get(s); };
  const env = vm.createContext({ $: el, $$: () => [], api: async () => answer, esc: (x) => String(x ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`), toast() {}, toastErr(e) { throw e; }, mark() {}, go() {}, openPage() {}, showOverview() {}, emptyState: (a, b) => b, current: '', URLSearchParams, Date, setTimeout, clearTimeout });
  vm.runInContext(fs.readFileSync(path.join(__dirname, 'adminhealth.js'), 'utf8'), env);
  return { run: (code) => vm.runInContext(code, env), html: (s) => el(s).innerHTML, text: (s) => el(s).innerHTML.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ') };
}
