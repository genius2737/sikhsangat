// The daily copy of the owner's own work (backend/dailycopy.js): what is in it and what never is, one a day at most, the
// oldest gone after 14, a damaged file left out, the way back, and the dashboard's address for the owner only.
// Run: node dailycopy.test.js (part of npm test; starts the server in a temp folder)
const assert = require('assert/strict'); const fs = require('fs'); const os = require('os'); const path = require('path');
const { spawn } = require('child_process');
const C = require('./dailycopy'), { pickPort } = require('./testport');
const ok = (m) => console.log('ok  :', m), tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'ss-copy-'));
// The files in a stored .zip: { name: Buffer }.
function unzip(b) { const out = {}; for (let at = 0; b.readUInt32LE(at) === 0x04034b50;) { const size = b.readUInt32LE(at + 18), n = b.readUInt16LE(at + 26), x = b.readUInt16LE(at + 28), from = at + 30 + n + x; out[b.toString('utf8', at + 30, at + 30 + n)] = b.subarray(from, from + size); at = from + size; } return out; }

{
  const dir = tmp(), put = (n, v) => fs.writeFileSync(path.join(dir, n), typeof v === 'string' ? v : JSON.stringify(v)); let t = new Date(2026, 11, 27, 9).getTime();
  const K = C.create(dir, { lists: ['sakhis', 'events'], now: () => t });
  assert.deepEqual([K.make().made, K.view().copies], [false, []], 'nothing saved yet: no copy, no folder'); assert.equal(fs.existsSync(path.join(dir, 'daily-copies')), false);
  put('sakhis.json', [{ id: 's1', title: 'ਸਾਖੀ' }]); put('config.json', { appName: 'X' }); put('admin-helpers.json', { helpers: [{ id: 'h' }] }); put('admin-log.jsonl', '{"id":"1"}\n{"id":"2"}\n');
  const others = ['accounts.json', 'account-sessions.json', 'kirat.json', 'professionals.json', 'feedback.json', 'alerts.json', 'news-push.json', 'remind-push.json', 'remind-vapid.json', 'tv-codes.json', 'login-keys.json', '.secret', 'AuthKey_X.p8'];
  for (const n of others) put(n, { phone: 'a person' });
  assert.equal(K.make().made, true);
  const file = K.file('2026-12-27'), got = unzip(fs.readFileSync(file));
  assert.deepEqual(Object.keys(got), ['admin-helpers.json', 'admin-log.jsonl', 'config.json', 'sakhis.json']); assert.ok(!fs.readFileSync(file).includes('a person'));
  assert.deepEqual(JSON.parse(got['sakhis.json']), [{ id: 's1', title: 'ਸਾਖੀ' }]);
  if (process.platform !== 'win32') assert.deepEqual([fs.statSync(file).mode & 0o777, fs.statSync(path.dirname(file)).mode & 0o777], [0o600, 0o700]);
  ok('the lists, settings, helpers and the change log are in it; other people\'s words and the keys never are');
  t += 864e5; assert.equal(K.make().made, false); assert.equal(K.view().copies.length, 1, 'a day with no change makes no new file');
  put('sakhis.json', '[{"id": "s1", "ti'); put('config.json', { appName: 'Y' });
  assert.equal(K.make().made, true); assert.deepEqual(K.view().left, ['sakhis.json']); assert.deepEqual(K.view().copies.map((x) => x.day), ['2026-12-28', '2026-12-27']); assert.ok(!('sakhis.json' in unzip(fs.readFileSync(K.file('2026-12-28')))));
  fs.writeFileSync(path.join(dir, 'daily-copies', 'my own note.txt'), 'keep');
  for (let i = 0; i < 20; i++) { t += 864e5; put('config.json', { appName: `Y${i}` }); K.make(); }
  const left = K.view().copies; assert.equal(left.length, C.KEEP); assert.equal(left[0].day, '2027-01-17'); assert.equal(left.at(-1).day, '2027-01-04'); assert.ok(fs.existsSync(path.join(dir, 'daily-copies', 'my own note.txt')));
  for (const bad of ['../config', '2026-12-27', '2027-01-17/..', '', 'x']) assert.equal(K.file(bad), '', bad);
  // the way back: the file out of the .zip, over the damaged one
  fs.writeFileSync(path.join(dir, 'config.json'), unzip(fs.readFileSync(K.file('2027-01-17')))['config.json']); assert.equal(JSON.parse(fs.readFileSync(path.join(dir, 'config.json'))).appName, 'Y19');
  fs.rmSync(dir, { recursive: true, force: true });
}
ok('no new file when nothing changed, a damaged list left out and named, 14 kept, and nothing else in the folder touched');

(async () => {
  const dir = tmp(), port = pickPort(5400, 500), base = `http://127.0.0.1:${port}`;
  const srv = spawn(process.execPath, ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: String(port), DATA_DIR: dir, ADMIN_PASSWORD: 'testpw-copies' }, stdio: 'ignore' });
  const call = (m, p, tok, b) => fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(tok ? { Authorization: 'Bearer ' + tok } : {}) }, body: b ? JSON.stringify(b) : undefined }), json = async (...a) => { const r = await call(...a); return { s: r.status, j: await r.json() }; };
  try {
    for (let i = 0; i < 80; i++) { try { if ((await fetch(base + '/api/version')).ok) break; } catch { /* starting */ } await new Promise((r) => setTimeout(r, 100)); }
    const owner = (await json('POST', '/api/admin/login', '', { password: 'testpw-copies' })).j.token;
    await json('POST', '/api/admin/helpers', owner, { name: 'Test helper', password: 'a long password 1' });
    const helper = (await json('POST', '/api/admin/login', '', { name: 'Test helper', password: 'a long password 1' })).j.token;
    assert.equal((await json('GET', '/api/admin/daily-copy')).s, 401); for (const [m, p] of [['GET', ''], ['POST', ''], ['GET', '/2026-12-27']]) assert.equal((await json(m, '/api/admin/daily-copy' + p, helper)).s, 403);
    const first = (await json('GET', '/api/admin/daily-copy', owner)).j; assert.deepEqual([first.copies, first.timer], [[], true]);
    const before = (await json('GET', '/api/admin/changes', owner)).j.total, made = (await json('POST', '/api/admin/daily-copy', owner)).j;
    assert.equal(made.made, true); assert.equal(made.copies.length, 1); assert.equal((await json('GET', '/api/admin/changes', owner)).j.total, before, 'a copy is no change of the content'); assert.equal((await json('POST', '/api/admin/daily-copy', owner)).j.made, false);
    const r = await call('GET', '/api/admin/daily-copy/' + made.copies[0].day, owner), got = unzip(Buffer.from(await r.arrayBuffer()));
    assert.equal(r.headers.get('content-type'), 'application/zip'); assert.match(got['admin-helpers.json'].toString(), /Test helper/); assert.ok(!got['admin-helpers.json'].includes('a long password 1'));
    for (const bad of ['2020-01-01', '..%2fconfig', 'x']) assert.equal((await json('GET', '/api/admin/daily-copy/' + bad, owner)).s, 404); assert.equal((await json('DELETE', '/api/admin/daily-copy', owner)).s, 404);
    ok('the owner makes and downloads a copy in the dashboard; a helper cannot');
    console.log('\ndaily copy: all tests passed');
  } finally { srv.kill(); await new Promise((r) => { if (srv.exitCode !== null || srv.signalCode) r(); else srv.on('exit', r); }); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); }
})().catch((e) => { console.error(e); process.exit(1); });
