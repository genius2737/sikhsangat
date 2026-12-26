// Tests for the dashboard's door (H28): which web pages may ask (backend/adminorigin.js), slowing down each device and
// never the owner (backend/signinlimit.js), and the visitor's address behind our own Worker (backend/clientip.js).
// Run: node admindoor.test.js (part of npm test).
const assert = require('assert/strict');
const { spawn } = require('child_process');
const fs = require('fs'); const http = require('http'); const os = require('os'); const path = require('path');
const O = require('./adminorigin'); const S = require('./signinlimit'); const { namedVisitor } = require('./clientip'); const { pickPort } = require('./testport.js');
const tests = []; const test = (n, f) => tests.push([n, f]);

test('ADMIN_ORIGINS takes whole addresses only', () => {
  const said = []; const l = O.parseOrigins('https://app.example.org, http://192.168.1.5:8082/ https://*.trycloudflare.com ftp://x nonsense https://a.b/path', (m) => said.push(m));
  assert.deepEqual([...l], ['https://app.example.org', 'http://192.168.1.5:8082']); assert.equal(said.length, 4); assert.equal(O.parseOrigins('').size, 0);
});
test('its own page may ask at any address: a tunnel, a Worker in front, a domain, localhost; another website may not', () => {
  const ok = (h, l) => O.judge(h, l).ok;
  assert.ok(ok({ origin: 'https://one-two.trycloudflare.com', host: 'one-two.trycloudflare.com', 'sec-fetch-site': 'same-origin' }));
  assert.ok(ok({ origin: 'https://app.workers.dev', host: 'one-two.trycloudflare.com', 'sec-fetch-site': 'same-origin' }), 'a Worker changes the host on the way');
  assert.ok(ok({ host: 'localhost:4000', 'sec-fetch-site': 'same-origin' })); assert.ok(ok({ host: 'x', 'sec-fetch-site': 'none' }));
  assert.ok(ok({ origin: 'http://localhost:4000', host: 'localhost:4000' }), 'an older browser'); assert.ok(ok({ host: 'x' }), 'the phone app or a script');
  for (const h of [{ origin: 'https://evil.example', host: 'x', 'sec-fetch-site': 'cross-site' }, { origin: 'https://other.workers.dev', host: 'x', 'sec-fetch-site': 'same-site' }, { host: 'x', 'sec-fetch-site': 'cross-site' }, { origin: 'https://evil.example', host: 'api.example.org' }, { origin: 'null', host: 'x' }]) assert.ok(!ok(h), JSON.stringify(h));
  const l = new Set(['https://app.example.org']); assert.deepEqual(O.judge({ origin: 'https://app.example.org', host: 'api.example.org', 'sec-fetch-site': 'same-site' }, l), { ok: true, cors: 'https://app.example.org' });
});
test('each device is slowed down by its own wrong tries; a stranger never keeps a known device out', async () => {
  let t = 0; const slept = []; const s = S.create({ secret: () => 'x'.repeat(40), now: () => t, sleep: async (ms) => { slept.push(ms); } });
  const note = s.remember(undefined); assert.equal(s.remember(note), note); assert.notEqual(s.remember(note.replace(/.$/, (c) => (c === '0' ? '1' : '0'))), note, 'a changed note is not believed');
  const owner = s.keyOf('9.9.9.9', note), stranger = s.keyOf('9.9.9.9', ''); assert.notEqual(owner, stranger);
  for (let i = 0; i < 10; i++) { assert.equal(s.blocked(stranger), 0); s.miss(stranger); } assert.equal(s.blocked(stranger), 15); assert.equal(s.blocked(owner), 0, 'the same address, another device');
  for (let i = 0; i < 200; i++) s.miss(s.keyOf(`10.0.${i}.1`, '')); assert.equal(s.blocked(owner), 0); assert.equal(s.blocked(s.keyOf('8.8.8.8', '')), 0, 'a new device is not shut out');
  assert.ok(await s.slow(owner)); assert.deepEqual(slept, []); assert.ok(await s.slow(s.keyOf('8.8.8.8', ''))); assert.deepEqual(slept, [3000], 'it only waits a little');
  t = 15 * 60000 + 1; assert.equal(s.blocked(stranger), 0); await s.slow(s.keyOf('8.8.8.8', '')); assert.equal(slept.length, 1);
  for (let i = 0; i < 10; i++) s.miss(owner); assert.ok(s.blocked(owner) > 0, 'a known device has a limit of its own too');
});
test('only so many strangers wait at once, so waiting cannot be used to fill the server', async () => {
  const s = S.create({ secret: () => 'x', busyAfter: 1, maxWaiting: 2, sleep: () => new Promise((r) => setTimeout(r, 20)) }); s.miss('address:1');
  assert.deepEqual(await Promise.all(['address:2', 'address:3', 'address:4'].map((k) => s.slow(k))), [true, true, false]); assert.equal(await s.slow('address:5'), true);
});
test('secrets are compared whatever their length, and only text is one', () => {
  assert.ok(S.sameSecret('ਪਾਸ word', 'ਪਾਸ word')); for (const [a, b] of [['a', 'b'], ['a', 'aa'], ['', 'a'], [['a'], 'a'], [undefined, undefined], [null, 'null']]) assert.ok(!S.sameSecret(a, b));
});
test('the visitor named by our Worker counts only with the shared key', () => {
  const k = 'k'.repeat(32), h = (key, ip) => ({ 'x-sangat-proxy-key': key, 'x-sangat-visitor': ip });
  assert.equal(namedVisitor(h(k, '203.0.113.7'), k), '203.0.113.7'); assert.equal(namedVisitor(h('no', '203.0.113.7'), k), ''); assert.equal(namedVisitor(h(k, 'x'), k), ''); assert.equal(namedVisitor(h('', '1.1.1.1'), ''), ''); assert.equal(namedVisitor(h('short', '1.1.1.1'), 'short'), ''); assert.equal(namedVisitor({}, k), '');
});
test('visitors nobody names are told apart by their browser, and the whole group has a limit of its own', () => {
  const C = require('./clientip');
  assert.ok(C.isShared('127.0.0.1', true) && C.isShared(C.limitKey('2a06:98c0:3600::103'), false)); assert.ok(!C.isShared('127.0.0.1', false), 'a person at this computer'); assert.ok(!C.isShared('203.0.113.7', true));
  const a = C.unnamed({ 'user-agent': 'A' }), b = C.unnamed({ 'user-agent': 'B' }); assert.notEqual(a, b); assert.equal(a, C.unnamed({ 'user-agent': 'A' })); assert.ok(C.inGroup(a) && !C.inGroup('shared/') && !C.inGroup(a + '|post'));
  let t = 0; const l = C.limiter(2, 1000, { group: 2, now: () => t });
  assert.deepEqual([l.take(a), l.take(a), l.take(a)], [true, true, false], 'one visitor'); assert.deepEqual([l.take(b), l.take(b)], [true, true], 'another is not held back');
  assert.equal(l.take(C.unnamed({ 'user-agent': 'C' })), false, 'a program that changes its name each time meets the limit of the group'); assert.equal(l.take('203.0.113.7'), true, 'a visitor with an address is not in it');
  t = 1001; assert.equal(l.take(a), true);
});
test('server: another website gets no answer it can read, the owner gets in while a stranger is locked out', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-door-')), port = pickPort(6500, 60), base = `http://localhost:${port}`, KEY = 'proxy-key-for-the-test-0123456789';
  const srv = spawn(process.execPath, ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'door-test-password', ADMIN_ORIGINS: 'https://app.example.org', PROXY_KEY: KEY }, stdio: ['ignore', 'pipe', 'pipe'] });
  let logs = ''; srv.stdout.on('data', (d) => logs += d); srv.stderr.on('data', (d) => logs += d);
  // http.request, since fetch does not let a program write Origin or Sec-Fetch-Site.
  const ask = (method, p, { headers = {}, body } = {}) => new Promise((done, no) => { const q = http.request(base + p, { method, headers }, (r) => { let t = ''; r.on('data', (c) => t += c); r.on('end', () => { let j = {}; try { j = JSON.parse(t); } catch {} done({ s: r.statusCode, h: r.headers, j }); }); }); q.on('error', no); q.end(body && JSON.stringify(body)); });
  const login = (password, headers, device) => ask('POST', '/api/admin/login', { headers, body: { password, device } });
  try {
    for (const end = Date.now() + 60000; ; await new Promise((r) => setTimeout(r, 100))) { try { await ask('GET', '/api/version'); break; } catch (e) { if (Date.now() > end) throw e; } }
    const own = { Origin: 'https://some.workers.dev', 'Sec-Fetch-Site': 'same-origin' }, evil = { Origin: 'https://evil.example', 'Sec-Fetch-Site': 'cross-site' }, listed = { Origin: 'https://app.example.org', 'Sec-Fetch-Site': 'cross-site' };
    let r = await login('door-test-password', own); assert.equal(r.s, 200); assert.equal(r.h['access-control-allow-origin'], undefined); const { token, device } = r.j; assert.ok(token && device);
    r = await login('door-test-password', evil); assert.equal(r.s, 403); assert.ok(!r.j.token); assert.equal(r.h['access-control-allow-origin'], undefined);
    const A = { Authorization: 'Bearer ' + token };
    for (const p of ['/api/admin/config', '/api//admin/config', '/api/admin/kirat', '/api/admin/library']) { r = await ask('GET', p, { headers: { ...A, ...evil } }); assert.ok([403, 404].includes(r.s), p); assert.equal(r.h['access-control-allow-origin'], undefined, p); }
    r = await ask('OPTIONS', '/api/admin/config', { headers: evil }); assert.equal(r.s, 403); assert.equal(r.h['access-control-allow-origin'], undefined);
    r = await ask('OPTIONS', '/api/admin/config', { headers: listed }); assert.equal(r.s, 204); assert.equal(r.h['access-control-allow-origin'], 'https://app.example.org');
    r = await ask('GET', '/api/admin/config', { headers: { ...A, ...listed } }); assert.equal(r.s, 200); assert.equal(r.h['access-control-allow-origin'], 'https://app.example.org');
    // The same address written another way: the server reads each of these as /api/admin/login.
    for (const p of ['//x/api/admin/login', '/api\\admin/login', '//x//api/admin/login']) { r = await ask('POST', p, { headers: evil, body: { password: 'door-test-password' } }); assert.equal(r.s, 403, p); assert.ok(!r.j.token, p); assert.equal(r.h['access-control-allow-origin'], undefined, p); }
    // My private library in an app website named above: its <audio> player sends no Origin, only the sign-in in the address.
    const song = '/api/admin/local-library/audio/0123456789abcdef', player = { 'Sec-Fetch-Site': 'cross-site', 'Sec-Fetch-Dest': 'audio' };
    r = await ask('GET', `${song}?t=${token}`, { headers: player }); assert.equal(r.s, 404, 'past the door (the library is switched off here)'); assert.equal((await ask('GET', `${song}?t=wrong`, { headers: player })).s, 401); assert.equal((await ask('GET', song, { headers: player })).s, 403); assert.equal((await ask('GET', `${song}?t=${token}`, { headers: evil })).s, 403); assert.equal((await ask('GET', `/api/admin/local-library?t=${token}`, { headers: player })).s, 403);
    // A dashboard page from before this version, on plain http (no Sec-Fetch-Site there), does not write every setting back.
    r = await ask('GET', '/api/admin/config', { headers: A }); const lan = { ...A, Host: '192.168.1.9:4000', Origin: 'http://192.168.1.9:4000' };
    assert.equal((await ask('PUT', '/api/admin/config', { headers: lan, body: r.j })).s, 409); assert.equal((await ask('PUT', '/api/admin/config', { headers: A, body: r.j })).s, 200, 'a script still can');
    r = await ask('GET', '/api/content', { headers: evil }); assert.equal(r.s, 200); assert.equal(r.h['access-control-allow-origin'], '*', 'what the app shows stays open to all');
    // A stranger at the same address as the owner locks only the stranger's own door.
    for (let i = 0; i < 10; i++) assert.equal((await login('wrong' + i, own)).s, 401);
    assert.equal((await login('door-test-password', own)).s, 429, 'an unknown device at this address waits');
    assert.equal((await login('door-test-password', own, device)).s, 200, 'the owner\'s device gets in');
    assert.equal((await login('door-test-password', own, 'a'.repeat(24) + '.' + 'b'.repeat(40))).s, 429, 'a made-up note does not help');
    const W = (ip) => ({ ...own, 'x-sangat-proxy-key': KEY, 'x-sangat-visitor': ip }); assert.equal((await login('door-test-password', W('203.0.113.8'))).s, 200, 'behind our Worker each visitor has an address');
    // Many wrong tries sent in the same moment are all counted.
    const burst = await Promise.all(Array.from({ length: 40 }, (_, i) => login('burst' + i, W('203.0.113.9')))); assert.equal(burst.filter((x) => x.s === 401).length, 10); assert.equal(burst.filter((x) => x.s === 429).length, 30);
    assert.ok(!/door-test-password|wrong1|burst/.test(logs + fs.readdirSync(dir).filter((f) => fs.statSync(path.join(dir, f)).isFile()).map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join()), 'no password in the log or a file');
  } finally { srv.kill(); await new Promise((r) => setTimeout(r, 200)); fs.rmSync(dir, { recursive: true, force: true }); }
});
(async () => { for (const [n, f] of tests) { try { await f(); console.log('ok  :', n); } catch (e) { console.error('FAIL:', n, '\n', e); process.exit(1); } } console.log(`\nadmindoor: all ${tests.length} tests passed`); process.exit(0); })();
