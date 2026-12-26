// The hourly station check (backend/radiocheck.js): what counts as dead, the count over hours with a clock of its own,
// the state on the disk, the server's answers to the app and the dashboard, and the dashboard's own words (adminhealth.js).
// A server on this machine stands in for the stations; no outside address is asked. Run: node backend/radiocheck.test.js.
const { pickPort } = require('./testport.js');
const assert = require('assert/strict');
const fs = require('fs'); const http = require('http'); const net = require('net'); const os = require('os'); const path = require('path'); const vm = require('vm');
const { spawn, spawnSync } = require('child_process');
const R = require('./radiocheck');

const HOUR = 3600 * 1000, T0 = Date.UTC(2026, 11, 24, 6);
const ok = (m) => console.log('ok  :', m);
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'ss-radiocheck-'));
const isShown = (r) => !['hidden', 'needs review'].includes(String(r.status || ''));

// ---------- the stand-in stations ----------
const how = {}, asked = [], open = new Set(); let sentBytes = 0;
const sound = (res, type = 'audio/mpeg') => {
  res.writeHead(200, { 'Content-Type': type }); open.add(res);
  const t = setInterval(() => { sentBytes += 1024; res.write(Buffer.alloc(1024, 0xff)); }, 5); res.on('close', () => { clearInterval(t); open.delete(res); });
};
const web = http.createServer((req, res) => {
  const name = req.url.slice(1).split('?')[0], what = how[name] || name; asked.push(name);
  if (what === 'sound') return sound(res);
  if (/^\d{3}$/.test(what)) { res.writeHead(Number(what), { 'Content-Type': 'text/html' }); return res.end('<p>no</p>'); }
  if (what === 'hang') return undefined;
  if (what === 'silent') { res.writeHead(200, { 'Content-Type': 'audio/mpeg' }); return res.flushHeaders(); }
  if (what === 'cut') return req.socket.destroy();
  if (what === 'nothing') { res.writeHead(200, { 'Content-Type': 'audio/mpeg' }); return res.end(); }
  if (what === 'breaks') { res.writeHead(200, { 'Content-Type': 'audio/mpeg', 'Content-Length': 9000 }); res.write('abc'); return setTimeout(() => req.socket.destroy(), 20); }
  if (what === 'page') { res.writeHead(200, { 'Content-Type': 'text/html' }); return res.end('<!doctype html><p>welcome</p>'); }
  if (what === 'liar') { res.writeHead(200, { 'Content-Type': 'audio/mpeg' }); return res.end('<html>parked</html>'.padEnd(4000)); }
  if (what === 'playlist') { res.writeHead(200, { 'Content-Type': 'application/vnd.apple.mpegurl' }); return res.end('#EXTM3U\n#EXTINF:6,\na.ts\n'); }
  if (what === 'moved') { res.writeHead(302, { Location: '/sound' }); return res.end(); }
  if (what === 'round') { res.writeHead(302, { Location: '/round' }); return res.end(); }
  if (what === 'forphones') return /^Mozilla/.test(req.headers['user-agent']) ? (res.writeHead(200, { 'Content-Type': 'text/html' }), res.end('<html>our player</html>')) : sound(res);
  res.writeHead(500); return res.end();
});
const old = net.createServer((sock) => { sock.on('error', () => {}); sock.once('data', () => sock.write('ICY 200 OK\r\nicy-name:x\r\n\r\n' + 'x'.repeat(4000))); });

(async () => {
  await new Promise((r) => web.listen(0, '127.0.0.1', r)); await new Promise((r) => old.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${web.address().port}/`, opt = { allowPrivate: true, limit: 1500 };
  const ask = (p, o = opt) => R.askStation({ kind: 'stream', url: /^http/.test(p) ? p : base + p }, o);

  // ---------- one station, one answer ----------
  for (const p of ['sound', 'moved', 'playlist', 'forphones']) assert.equal((await ask(p)).result, 'good', p);
  assert.equal((await ask(`http://127.0.0.1:${old.address().port}/;`)).result, 'good', 'Shoutcast\'s old "ICY 200" greeting');
  await new Promise((r) => setTimeout(r, 100)); assert.equal(open.size, 0, 'every stream was closed again'); assert.ok(sentBytes < 200 * 1024, `only the first moment was read (${sentBytes})`);
  for (const p of ['404', '410', '500', '502', '504', '521', 'nothing', 'breaks', 'page', 'liar']) assert.equal((await ask(p)).result, 'dead', p);
  assert.equal((await ask('http://127.0.0.1:1/')).result, 'dead', 'nobody is listening there');
  for (const p of ['401', '403', '429', '451', '503', 'hang', 'silent', 'cut', 'round']) assert.equal((await ask(p)).result, 'unknown', `${p}: unclear, never dead`);
  for (const p of ['hang', 'silent', 'cut']) assert.equal((await ask(p)).quiet, true, `${p}: no answer at all`);
  assert.match((await ask('404')).why, /HTTP 404/);
  // Without the test's own permission, this machine and any private network are refused, on the way too.
  const n = asked.length, refused = await ask('sound', { limit: 1500 }); assert.equal(refused.result, 'unknown'); assert.match(refused.why, /private network/); assert.equal(asked.length, n, 'and nothing was sent');
  ok('sound, a redirect, a playlist and the old greeting are good; a clear no is dead; a refusal, a time limit or a dropped line is unknown; private addresses are never asked');

  // A YouTube video has an address that says whether it exists; a channel's live stream has none.
  for (const [p, want] of [['sound', 'good'], ['404', 'dead'], ['401', 'unknown'], ['hang', 'unknown']]) assert.equal((await R.askStation({ kind: 'video', url: 'https://www.youtube.com/watch?v=abcdefghijk' }, { ...opt, oembed: base + p })).result, want, `YouTube ${p}`);
  const page = { opens: 'official page' };
  assert.deepEqual(R.target({ ...page, stream: 'https://a.example/live', url: 'https://a.example/' }), { kind: 'stream', url: 'https://a.example/live' });
  assert.deepEqual(R.target({ url: 'https://a.example/live.mp3' }), { kind: 'stream', url: 'https://a.example/live.mp3' }, 'a licensed stream is its own address');
  assert.equal(R.target({ ...page, stream: 'http://a.example/live', url: 'https://a.example/' }).kind, '', 'a plain http stream is not listed in the app');
  assert.deepEqual(R.target({ ...page, url: 'https://www.youtube.com/watch?v=abcdefghijk' }), { kind: 'video', url: 'https://www.youtube.com/watch?v=abcdefghijk' });
  for (const url of ['https://www.youtube.com/c/SGPCAmritsar-official', 'https://www.youtube.com/channel/UCYn6UEtQ771a_OWSiNBoG8w/']) { const t = R.target({ ...page, url }); assert.equal(t.kind, '', url); assert.match(t.why, /Only that player can say/); }
  assert.match(R.target({ ...page, kind: 'Amritvela', url: 'https://www.youtube.com/@amritvelatrustlive' }).why, /Amritvela screen/);
  const seed = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'data', 'seed', 'radio.json'), 'utf8')).filter(isShown);
  assert.equal(seed.filter((r) => R.target(r).kind === 'stream').length, 15, 'the 15 shown starter stations with a stream are checked');
  ok('what is asked for each kind of row; a YouTube channel is left to YouTube\'s own player, never called dead');

  // ---------- hours, with a clock of its own ----------
  let time = T0, rows, id = 0; const dirs = [];
  const st = (name, extra) => ({ id: name, name, kind: 'Other', status: 'shown', url: base + name, ...extra });
  const make = (list, dir = tmp(), extra = {}) => { rows = list; dirs.push(dir); return { dir, c: R.create({ dataDir: dir, rows: () => rows, isShown, now: () => time, log: (m) => logs.push(m), askOptions: opt, ...extra }) }; };
  const logs = [], hour = async (c) => { time += HOUR; await c.run(); };
  const many = () => ['a', 'b', 'c', 'd', 'e'].map((x) => st(x)); void id;
  Object.assign(how, { a: 'sound', b: 'sound', c: 'sound', d: 'sound', e: 'sound' });

  let { dir, c } = make(many());
  c.start(); assert.equal(c.tick(), null, 'nothing is asked in the first minutes'); time += R.FIRST_MS; await c.tick(); assert.equal(c.view().round.good, 5);
  assert.equal(c.tick(), null); time += HOUR - 1; assert.equal(c.tick(), null, 'not before the hour is over'); time += 1; assert.ok(c.tick()); await c.run(); c.stop();
  how.b = '404'; const before = JSON.stringify(rows);
  await hour(c); assert.deepEqual([c.view().stations.b.state, c.view().stations.b.fails, c.hiddenIds()], ['failed', 1, []]);
  await hour(c); assert.deepEqual([c.view().stations.b.fails, c.hiddenIds()], [2, []], 'two are not enough');
  await hour(c); assert.deepEqual([c.view().stations.b.state, c.view().stations.b.fails, c.hiddenIds()], ['hidden', 3, ['b']], 'the third hides it');
  assert.equal(c.view().stations.b.firstFail, time - 2 * HOUR); assert.equal(JSON.stringify(rows), before, 'the owner\'s list is not touched');
  const again = R.create({ dataDir: dir, rows: () => rows, isShown, now: () => time, askOptions: opt }); assert.deepEqual(again.hiddenIds(), ['b'], 'after a restart it is still known');
  how.b = 'hang'; await hour(c); assert.deepEqual(c.hiddenIds(), ['b'], 'an unclear answer does not bring it back'); how.b = 'sound'; await hour(c);
  assert.deepEqual([c.hiddenIds(), c.view().stations.b.state, c.view().stations.b.fails], [[], 'answering', 0], 'one good answer does, and the count is zero');
  how.b = '404'; await hour(c); await hour(c); how.b = 'sound'; await hour(c); how.b = '404'; await hour(c); await hour(c); assert.deepEqual([c.view().stations.b.fails, c.hiddenIds()], [2, []], 'a good answer in between starts the count again');
  how.b = '403'; await hour(c); assert.deepEqual([c.view().stations.b.fails, c.view().stations.b.last], [2, 'unknown'], 'an unclear one adds nothing'); how.b = '404'; await hour(c); assert.deepEqual(c.hiddenIds(), ['b']);
  ok('three clear failures hide a station, one good answer brings it back, unclear answers change nothing, the state survives a restart');

  time += R.STALE_MS; assert.deepEqual(c.hiddenIds(), [], 'no check for six hours: nothing stays hidden'); await c.run(); assert.deepEqual(c.hiddenIds(), ['b']);
  // The computer's clock was put back a month: nothing stays hidden for a month, and the next round is due now, not in a month.
  time -= 30 * 24 * 3600e3; assert.deepEqual(c.hiddenIds(), []); c.start(); assert.equal(c.view().next, time); c.stop(); time += 30 * 24 * 3600e3; assert.deepEqual(c.hiddenIds(), ['b']);
  rows = rows.map((r) => (r.id === 'b' ? { ...r, url: base + 'b?new' } : r)); assert.deepEqual([c.hiddenIds(), c.view().stations.b.state], [[], 'new'], 'an edited address starts again');
  await c.run(); assert.equal(c.view().stations.b.fails, 1); rows = rows.filter((r) => r.id !== 'b'); await c.run(); assert.ok(!JSON.parse(fs.readFileSync(path.join(dir, R.FILE), 'utf8')).stations.b, 'a removed station is forgotten');
  ok('an old state hides nothing, an edited station starts from zero, a removed one is forgotten');

  // Check now pressed again and again, and long gaps.
  ({ dir, c } = make(many())); how.b = '404'; for (let i = 0; i < 6; i++) { time += 60000; await c.run(); } assert.deepEqual([c.view().stations.b.fails, c.hiddenIds()], [6, []], 'six failures within minutes hide nothing');
  time += HOUR; await c.run(); assert.deepEqual(c.hiddenIds(), ['b'], 'an hour later it does');
  ({ dir, c } = make(many())); await hour(c); await hour(c); time += 3 * 24 * HOUR; await c.run(); assert.deepEqual([c.view().stations.b.fails, c.hiddenIds()], [1, []], 'three days apart is not in a row');
  const [x, y] = [c.run(), c.run()]; assert.equal(x, y, 'one round at a time'); await x;
  ok('Check now cannot hide a station within the hour, and failures days apart are not in a row');

  // The server's own internet is down.
  ({ dir, c } = make(many())); how.b = 'sound'; await c.run(); await hour(c); how.b = '404'; await hour(c); await hour(c); assert.equal(c.view().stations.b.fails, 2);
  for (const down of ['hang', 'cut', '404', 'page']) {
    for (const s of 'abcde') how[s] = down; await hour(c); await hour(c); await hour(c);
    assert.deepEqual(c.hiddenIds(), [], `${down} everywhere hides nothing`); assert.equal(c.view().stations.b.fails, 2, `${down} everywhere is not counted`); assert.equal(c.view().stations.a.fails, 0); assert.equal(c.view().round.good, 0);
  }
  assert.equal(c.view().round.counted, false); assert.equal(c.view().stations.a.last, 'uncounted');
  for (const s of 'abcde') how[s] = 'abc'.includes(s) ? '404' : 'sound'; for (let i = 0; i < 4; i++) await hour(c); assert.deepEqual([c.hiddenIds(), c.view().round.counted], [[], false], 'most of them (3 of 5): not counted either'); assert.equal(c.view().stations.d.state, 'answering', 'a good answer still counts');
  how.c = 'sound'; time += HOUR; await c.run(); await hour(c); await hour(c); assert.deepEqual(c.hiddenIds().sort(), ['a', 'b'], '2 of 5: these stations, not our internet');
  how.c = '404'; await hour(c); await hour(c); await hour(c); assert.deepEqual(c.hiddenIds().sort(), ['a', 'b', 'c'], 'the ones hidden long ago do not count as "most"');
  ok('when all or most stations fail at once nothing is counted; when the others answer it is');

  // The owner's hand.
  ({ dir, c } = make([...many(), st('z', { status: 'hidden' }), st('y', { status: 'needs review' })])); for (const s of 'acde') how[s] = 'sound'; how.b = '404'; asked.length = 0;
  for (let i = 0; i < 3; i++) await hour(c); assert.deepEqual(c.hiddenIds(), ['b']); assert.ok(!asked.includes('z') && !asked.includes('y'), 'what the owner hid, or has not approved, is not asked'); assert.equal(c.view().stations.z.state, 'off');
  c.keep('b', true); assert.deepEqual(c.hiddenIds(), []); await hour(c); await hour(c); assert.deepEqual([c.hiddenIds(), c.view().stations.b.keep, c.view().stations.b.fails], [[], true, 5], 'kept by the owner: checked, never hidden');
  assert.deepEqual(R.create({ dataDir: dir, rows: () => rows, isShown, now: () => time }).hiddenIds(), [], 'also after a restart'); c.keep('b', false); assert.deepEqual(c.hiddenIds(), ['b']);
  assert.equal(c.keep('z', true), null); const was = rows.find((r) => r.id === 'z'), now1 = { ...was, status: 'shown' }; rows = rows.map((r) => (r.id === 'z' ? now1 : r)); c.ownerSaved(was, now1); how.z = '404'; for (let i = 0; i < 4; i++) await hour(c); assert.ok(!c.hiddenIds().includes('z') && c.view().stations.z.fails === 4, 'shown by hand: never hidden');
  const b = rows.find((r) => r.id === 'b'); c.ownerSaved(b, { ...b, note: 'x' }); assert.deepEqual(c.hiddenIds(), ['b'], 'an ordinary edit keeps nothing');
  ok('a station the owner hid stays hidden and is not asked; one shown or kept by hand is never hidden');

  // Damaged files.
  for (const text of ['{"stations":', '[]', 'null', '{"stations":{"b":5,"../x":{"url":"x","result":"dead"},"a":{"url":7}},"keep":[1],"round":"no"}']) { const d = tmp(); fs.writeFileSync(path.join(d, R.FILE), text); const m = make(many(), d); assert.deepEqual(m.c.hiddenIds(), [], text); await m.c.run(); assert.equal(m.c.view().round.checked, 5); assert.doesNotThrow(() => JSON.parse(fs.readFileSync(path.join(d, R.FILE), 'utf8'))); }
  assert.ok(logs.some((m) => /not readable/.test(m))); assert.deepEqual(R.cleanState({ stations: { a: { url: 'u', result: 'dead', fails: 1, hidden: 5 } } }).stations.a.hidden, 0, 'hidden needs its failures');
  ({ dir, c } = make(many())); for (const s of 'acde') how[s] = 'sound'; how.b = '404'; for (let i = 0; i < 3; i++) await hour(c); const list = rows; rows = null; assert.deepEqual(c.hiddenIds(), [], 'a list that cannot be read hides nothing'); rows = list;
  ok('a damaged state file starts again from nothing');

  // The timer never keeps the server alive, and RADIO_CHECK=off leaves it out.
  const t = spawnSync(process.execPath, ['-e', `const R=require('./radiocheck');R.create({dataDir:${JSON.stringify(dir)},rows:()=>[],isShown:()=>true}).start();const L=require('./libraryhealth');L.create({dataDir:${JSON.stringify(dir)},tracks:()=>[]}).start();`], { cwd: __dirname, timeout: 15000 }); assert.equal(t.status, 0, 'the process ends by itself');
  const src = fs.readFileSync(path.join(__dirname, 'server.js'), 'utf8'); assert.match(src, /process\.env\.RADIO_CHECK !== 'off'\) radioCheckApi\.start\(\)/); assert.match(src, /process\.env\.LIBRARY_CHECK !== 'off'\) libraryHealthApi\.start\(\)/);
  ok('the timers do not keep the process alive');

  await serverTests(); dirs.forEach((d) => fs.rmSync(d, { recursive: true, force: true }));
  web.closeAllConnections(); web.close(); old.close();
  console.log('\nradiocheck: all tests passed'); process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });

// ---------- the real server, and the dashboard's own words ----------
async function serverTests() {
  const dir = tmp(), now = Date.now(), port = pickPort(5900, 90), base = `http://localhost:${port}`;
  // Addresses on this machine: the server refuses them, so Check now asks nobody.
  const row = (id, extra) => ({ id, name: `Station ${id}`, url: `https://example.org/${id}`, kind: 'Other', opens: 'official page', credit: 'Test', status: 'shown', stream: `https://127.0.0.1:1/${id}`, twentyFourSeven: true, twentyFourSevenNote: 'n', ...extra });
  const rows = [row('good'), row('dead'), row('shaky'), row('fresh'), row('off', { status: 'hidden' }), row('yt', { stream: '', url: 'https://www.youtube.com/c/SGPCAmritsar-official' })];
  fs.writeFileSync(path.join(dir, 'radio.json'), JSON.stringify(rows));
  const rec = (id, x) => ({ url: `https://127.0.0.1:1/${id}`, at: now - 60000, result: 'dead', why: 'HTTP 404', fails: 0, firstFail: 0, lastFail: 0, lastGood: 0, hidden: 0, ...x });
  fs.writeFileSync(path.join(dir, R.FILE), JSON.stringify({ stations: { good: rec('good', { result: 'good', why: 'sound', lastGood: now - 60000 }), dead: rec('dead', { fails: 4, firstFail: now - 4 * HOUR, lastFail: now - 60000, hidden: now - HOUR }), shaky: rec('shaky', { fails: 2, firstFail: now - HOUR, lastFail: now - 60000 }) }, keep: {}, round: { at: now - 60000, checked: 4, good: 1, failed: 2, unclear: 0, counted: true } }));
  const srv = spawn(process.execPath, ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw-radiocheck', HUKAMNAMA_SCHEDULER: 'off' }, stdio: ['ignore', 'pipe', 'pipe'] });
  const j = async (m, p, b, t) => { const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: b ? JSON.stringify(b) : undefined }); return { s: r.status, j: await r.json().catch(() => ({})), change: r.headers.get('x-change') }; };
  try {
    for (const end = Date.now() + 60000; ; await new Promise((r) => setTimeout(r, 100))) { try { await fetch(base + '/api/version'); break; } catch (e) { if (Date.now() > end) throw e; } }
    const tok = (await j('POST', '/api/admin/login', { password: 'testpw-radiocheck' })).j.token, off = async () => (await j('GET', '/api/listen/unavailable')).j.radio;
    assert.deepEqual(await off(), { dead: 'offair' }, 'the app is told to leave it out');
    assert.equal((await j('GET', '/api/radio')).j.length, 5, 'the owner\'s list goes out whole'); assert.equal(fs.readFileSync(path.join(dir, 'radio.json'), 'utf8'), JSON.stringify(rows), 'and is not written');
    for (const [m, p] of [['GET', ''], ['POST', ''], ['PUT', '/dead']]) assert.equal((await j(m, '/api/admin/radio-check' + p, m === 'GET' ? undefined : { keep: true })).s, 401);
    let v = (await j('GET', '/api/admin/radio-check', null, tok)).j;
    assert.deepEqual(Object.fromEntries(Object.entries(v.stations).map(([k, x]) => [k, x.state])), { good: 'answering', dead: 'hidden', shaky: 'failed', fresh: 'new', off: 'off', yt: 'none' }); assert.equal(v.on, true); assert.ok(v.next > Date.now());
    const page = dashboard(rows, v); // the words in the dashboard
    assert.match(page.line('good'), /Answering<\/span>, checked/); assert.match(page.line('shaky'), /Failed 2 times, last at/); assert.match(page.line('dead'), /Hidden: no answer since .*HTTP 404.*Show anyway/); assert.match(page.line('fresh'), /Not checked yet/); assert.match(page.line('off'), /not shown in the app/); assert.match(page.line('yt'), /Only that player can say/);
    page.run('paintStationCheck()'); assert.match(page.html('#stationCheck'), /1 answering, 1 failed, 1 hidden, 0 with no clear answer/); assert.match(page.html('#stationCheck'), /id="stationNow" >Check now/);
    // Keep: said in the list of changes; the check itself is no change.
    let r = await j('PUT', '/api/admin/radio-check/dead', { keep: true }, tok); assert.equal(r.s, 200); assert.ok(r.change); assert.deepEqual(await off(), {}); assert.match(dashboard(rows, r.j).line('dead'), /You keep it in the app.*Let the check hide it/);
    assert.match((await j('GET', '/api/admin/changes', null, tok)).j.items[0].what, /"Station dead" stays in the app/); assert.equal((await j('PUT', '/api/admin/radio-check/dead', { keep: 'yes' }, tok)).s, 400); assert.equal((await j('PUT', '/api/admin/radio-check/nope', { keep: true }, tok)).s, 404);
    await j('PUT', '/api/admin/radio-check/dead', { keep: false }, tok); assert.deepEqual(await off(), { dead: 'offair' });
    // Two listeners' own word still counts beside it.
    r = await j('PUT', '/api/admin/radio/off', { ...rows[4], status: 'shown' }, tok); assert.equal(r.s, 200); v = (await j('GET', '/api/admin/radio-check', null, tok)).j; assert.equal(v.stations.off.keep, true, 'shown by hand, so kept');
    // Check now: a real round on the server; it refuses this machine's addresses, so nothing is dead and nothing changes.
    r = await j('POST', '/api/admin/radio-check', null, tok); assert.equal(r.s, 200); assert.equal(r.change, null); for (let i = 0; i < 200 && v.round.at < now; i++) { await new Promise((x) => setTimeout(x, 25)); v = (await j('GET', '/api/admin/radio-check', null, tok)).j; }
    assert.ok(v.round.at >= now); assert.equal(v.round.checked, 5); assert.equal(v.stations.shaky.fails, 2); assert.match(dashboard(rows, v).line('fresh'), /No clear answer \(not checked \(links to this machine or a private network/); assert.deepEqual(await off(), { dead: 'offair' });
    // The button on the page asks the server, then follows the round to its end.
    const calls = [], live = dashboard(rows, v, async (m, p) => { calls.push(m); return m === 'POST' ? { ...v, running: true, done: 1, of: 5 } : { ...v, running: false }; }); live.run('paintStationCheck()'); await live.el('#stationNow').onclick(); assert.match(live.html('#stationCheck'), /Checking… 1 of 5 stations/); assert.match(live.html('#stationCheck'), /id="stationNow" disabled/); await live.timer(); assert.deepEqual(calls, ['POST', 'GET']); assert.ok(live.drawn > 0); assert.match(live.html('#stationCheck'), /Last check:/);
    assert.match(dashboardCard(rows, { ...v, round: { ...v.round, good: 0, counted: false } }), /own internet was probably down/); assert.match(dashboardCard(rows, { ...v, next: 0, timer: false }), /RADIO_CHECK=off/); assert.match(dashboardCard(rows, { ...v, round: null }), /No check has run yet/);
    ok('the app leaves the hidden station out, the dashboard says each state, Check now runs a round, and the owner\'s word wins');
  } finally { srv.kill(); await new Promise((r) => setTimeout(r, 200)); fs.rmSync(dir, { recursive: true, force: true }); }
}
const dashboardCard = (rows, v) => { const p = dashboard(rows, v); p.run('paintStationCheck()'); return p.html('#stationCheck'); };
// backend/adminhealth.js with a small stand-in for the page around it.
function dashboard(rows, v, api = async () => v) {
  const els = new Map(), el = (s) => { if (!els.has(s)) els.set(s, { innerHTML: '', disabled: false }); return els.get(s); }, out = { drawn: 0, el, html: (s) => el(s).innerHTML }; let later = null;
  const env = vm.createContext({ $: el, $$: () => [], api, esc: (x) => String(x ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`), toast() {}, toastErr(e) { throw e; }, renderTable() { out.drawn++; }, current: 'radio', URLSearchParams, Date, clearTimeout() {}, setTimeout: (f) => { later = f; return 1; }, v });
  vm.runInContext(fs.readFileSync(path.join(__dirname, 'adminhealth.js'), 'utf8') + '\nstationCheck = v;', env);
  return Object.assign(out, { run: (code) => vm.runInContext(code, env), timer: () => later(), line: (id) => { env.row = rows.find((r) => r.id === id); return vm.runInContext('stationLine(row)', env); } });
}
