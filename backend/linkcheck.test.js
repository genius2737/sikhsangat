// Check link (backend/linkcheck.js) and POST /api/admin/check-links: the HTTP result from the headers alone, redirects
// followed, private addresses refused, admin only. A local test server stands in for the sources (a page, a 404, a
// redirect and a stream that never ends), so no outside site is contacted. Run: node backend/linkcheck.test.js.
const { pickPort } = require('./testport.js');
const http = require('http');
const { spawn } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path');
const C = require('./linkcheck');

let fail = false;
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };

ok(C.refuse('ftp://x.example/a') && C.refuse('nonsense') && C.refuse('https://user:pw@x.example/'), 'only plain http(s) links are checked');
ok(['http://localhost/', 'http://127.0.0.1/', 'http://10.1.2.3/', 'http://192.168.1.1/', 'http://172.20.0.1/', 'http://169.254.169.254/', 'http://[::1]/', 'http://printer.local/']
  .every((u) => /private network/.test(C.refuse(u))), 'links to this machine or a private network are refused');
ok(C.refuse('https://play.sikhnet.com/radio/mixed') === '' && C.refuse('https://live.sgpc.net:8443/;') === '', 'public links may be checked');
ok(C.isPrivateIp('::ffff:127.0.0.1') && !C.isPrivateIp('8.8.8.8'), 'mapped IPv6 loopback is private, a public address is not');
// The same rule as framecheck: NAT64 and site-local addresses, and the benchmark range, used to pass here.
ok(C.isPrivateIp('64:ff9b::7f00:1') && C.isPrivateIp('64:ff9b::10.0.0.1') && C.isPrivateIp('fec0::1') && C.isPrivateIp('198.18.0.1') && C.isPrivateIp('::ffff:7f00:1'),
  'NAT64, site-local, benchmark and hex-mapped private addresses are private');
ok(!C.isPrivateIp('2606:4700:4700::1111') && !C.isPrivateIp('1.1.1.1'), 'public IPv4 and IPv6 addresses are not private');
ok(C.parseBody({ urls: [] }).error && C.parseBody({ urls: Array(11).fill('https://a/') }).error && C.parseBody({ urls: [5] }).error && C.parseBody({ urls: ['https://a/'] }).urls, 'the request body: 1 to 10 links');
ok(C.describe({ status: 200, type: 'audio/mpeg; charset=x' }) === 'HTTP 200 · audio/mpeg' && C.describe({ status: 0, error: 'timed out' }) === 'no answer (timed out)', 'short words for the dashboard');

let streamBytes = 0;
const src = http.createServer((req, res) => {
  if (req.url === '/page') { res.writeHead(200, { 'Content-Type': 'text/html' }); return res.end('<p>page</p>'); }
  if (req.url === '/gone') { res.writeHead(404, { 'Content-Type': 'text/html' }); return res.end('gone'); }
  if (req.url === '/moved') { res.writeHead(302, { Location: '/page' }); return res.end(); }
  if (req.url === '/inside') { res.writeHead(302, { Location: 'http://127.0.0.1:1/x' }); return res.end(); }
  if (req.url === '/stream') { // a live stream: it never ends; the check must not wait for it or read it
    res.writeHead(200, { 'Content-Type': 'audio/mpeg' });
    const t = setInterval(() => { streamBytes += 1024; res.write(Buffer.alloc(1024)); }, 20);
    res.on('close', () => clearInterval(t));
    return;
  }
  res.writeHead(500); res.end();
});

(async () => {
  await new Promise((r) => src.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${src.address().port}`;
  const opt = { allowPrivate: true, timeout: 3000 };
  let r = await C.checkLink(`${base}/page`, opt);
  ok(r.ok && r.status === 200 && /text\/html/.test(r.type) && !r.final, 'a live page: HTTP 200');
  r = await C.checkLink(`${base}/gone`, opt);
  ok(!r.ok && r.status === 404, 'a dead page: HTTP 404, not ok');
  r = await C.checkLink(`${base}/moved`, opt);
  ok(r.ok && r.status === 200 && r.final === `${base}/page`, 'a redirect is followed and reported');
  const t0 = Date.now();
  r = await C.checkLink(`${base}/stream`, opt);
  await new Promise((x) => setTimeout(x, 200));
  ok(r.ok && /audio\/mpeg/.test(r.type) && Date.now() - t0 < 2500 && streamBytes < 64 * 1024, 'a never-ending stream: answered from its headers, the connection dropped');
  r = await C.checkLink(`${base}/page`);
  ok(!r.ok && /private network/.test(r.error), 'without the test switch, this machine is refused');
  r = await C.checkLink(`${base}/inside`, { timeout: 3000, request: async () => ({ status: 302, location: 'http://127.0.0.1:1/x' }) });
  ok(!r.ok, 'a redirect into a private address is refused');
  r = await C.checkLink('https://example.invalid/', { request: async () => ({ status: 302, location: 'https://example.invalid/' }) });
  ok(!r.ok && r.error === 'too many redirects', 'a redirect loop stops');

  // ---------- the endpoint: admin only ----------
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-linkcheck-'));
  const port = pickPort(18000, 1000);
  const srv = spawn(process.execPath, ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: String(port), DATA_DIR: dir, ADMIN_PASSWORD: 'test-pass-123' }, stdio: 'ignore' });
  const j = async (method, p, b, tok) => {
    const res = await fetch(`http://127.0.0.1:${port}/api${p}`, { method, headers: { 'Content-Type': 'application/json', ...(tok ? { Authorization: `Bearer ${tok}` } : {}) }, body: b ? JSON.stringify(b) : undefined });
    return { s: res.status, j: await res.json().catch(() => ({})) };
  };
  try {
    let up = false;
    for (let k = 0; k < 50 && !up; k++) { try { await fetch(`http://127.0.0.1:${port}/api/version`); up = true; } catch { await new Promise((x) => setTimeout(x, 100)); } }
    ok(up, 'server started');
    const res = await j('POST', '/admin/check-links', { urls: ['https://a.example/'] });
    ok(res.s === 401, 'check-links needs the admin sign-in');
    const tok = (await j('POST', '/admin/login', { password: 'test-pass-123' })).j.token;
    const bad = await j('POST', '/admin/check-links', { urls: [] }, tok);
    ok(bad.s === 400, 'an empty list is refused');
    const inside = await j('POST', '/admin/check-links', { urls: [`${base}/page`, 'ftp://x/'] }, tok);
    ok(inside.s === 200 && inside.j.results.length === 2 && inside.j.results.every((x) => !x.ok && x.text.startsWith('no answer')), 'the endpoint refuses this machine and other schemes, with words for the dashboard');
  } finally {
    srv.kill(); src.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
  if (fail) process.exit(1);
  console.log('linkcheck: all passed');
})().catch((e) => { console.error(e); process.exit(1); });
