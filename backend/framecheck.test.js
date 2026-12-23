// The frame check (backend/framecheck.js) and GET /api/framecheck. Run: node backend/framecheck.test.js (in npm test).
// Uses stand-in sites on this machine; nothing outside is fetched.
const { pickPort } = require('./testport.js');
const http = require('http');
const { spawn } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path');
const F = require('./framecheck');

let fail = false;
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };

// ---------- header rules ----------
ok(F.framingFrom('DENY', '').framing === 'blocked' && F.framingFrom('sameorigin', '').framing === 'blocked', 'X-Frame-Options DENY / SAMEORIGIN: blocked');
ok(F.framingFrom('', "default-src 'self'; frame-ancestors 'self'").framing === 'blocked', "frame-ancestors 'self': blocked");
ok(F.framingFrom('', "frame-ancestors 'none'").framing === 'blocked', "frame-ancestors 'none': blocked");
ok(F.framingFrom('', 'frame-ancestors https://partner.example').framing === 'blocked', 'frame-ancestors naming other sites: blocked');
ok(F.framingFrom('', 'frame-ancestors *').framing === 'allowed' && F.framingFrom('', 'frame-ancestors https:').framing === 'allowed', 'frame-ancestors * / https: allowed');
ok(F.framingFrom('', '').framing === 'allowed', 'no block in the headers: allowed');
ok(F.privateAddress('127.0.0.1') && F.privateAddress('10.1.2.3') && F.privateAddress('192.168.1.5') && F.privateAddress('172.20.0.1') && F.privateAddress('169.254.1.1') && F.privateAddress('::1'), 'private and local addresses are recognised');
ok(!F.privateAddress('93.184.216.34'), 'a public address is not private');
ok(F.privateAddress('::ffff:169.254.169.254') && F.privateAddress('::ffff:172.16.0.1') && F.privateAddress('64:ff9b::a9fe:a9fe') && F.privateAddress('::ffff:7f00:1') && F.privateAddress('fec0::1'), 'IPv4-mapped, NAT64 and site-local IPv6 forms are private too');
ok(F.framingFrom('SAMEORIGIN', 'frame-ancestors *').framing === 'allowed', 'frame-ancestors decides when both headers are sent (as browsers do)');

// ---------- stand-in sites ----------
const site = http.createServer((req, res) => {
  if (req.url === '/open') { res.writeHead(200, { 'Content-Type': 'text/html' }); return res.end('<p>page</p>'); }
  if (req.url === '/deny') { res.writeHead(200, { 'X-Frame-Options': 'DENY' }); return res.end('x'); }
  if (req.url === '/csp') { res.writeHead(200, { 'Content-Security-Policy': "frame-ancestors 'self'" }); return res.end('x'); }
  if (req.url === '/gone') { res.writeHead(404); return res.end(); }
  if (req.url === '/hop') { res.writeHead(302, { Location: '/deny' }); return res.end(); }
  if (req.url === '/away') { res.writeHead(302, { Location: 'https://not-in-the-content.example/x' }); return res.end(); }
  if (req.url === '/loop') { res.writeHead(302, { Location: '/loop' }); return res.end(); }
  if (req.url === '/big') { res.writeHead(200); let n = 0; const t = setInterval(() => { if (res.destroyed || ++n > 2000) { clearInterval(t); return res.end(); } res.write('x'.repeat(65536)); }, 1); return; }
  res.writeHead(500); res.end();
});

(async () => {
  await new Promise((r) => site.listen(0, '127.0.0.1', r));
  const sp = site.address().port;
  const base = `http://127.0.0.1:${sp}`;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-frame-'));
  fs.writeFileSync(path.join(dir, 'history_links.json'), JSON.stringify({ items: [{ url: `${base}/open` }] }));

  const c = F.create({ dataDir: dir, allowPrivate: true });
  const get = async (p) => (await c.check(base + p)).body;
  ok((await get('/open')).framing === 'allowed', 'a page with no block: allowed');
  ok((await get('/deny')).framing === 'blocked', 'X-Frame-Options DENY: blocked');
  ok((await get('/csp')).framing === 'blocked', "CSP frame-ancestors 'self': blocked");
  ok((await get('/gone')).framing === 'unknown', 'an error answer: unknown (not shown)');
  ok((await get('/hop')).framing === 'blocked', 'a redirect is followed to the page that answers');
  ok((await get('/loop')).framing === 'unknown', 'endless redirects: unknown');
  const t0 = Date.now(); const big = await get('/big');
  ok(big.framing === 'allowed' && Date.now() - t0 < 3000, 'the body is not read (a huge page answers at once)');
  ok((await c.check('https://not-in-the-content.example/x')).status === 403, 'a site that is not in the app content is refused');
  ok((await c.check('file:///etc/passwd')).status === 400 && (await c.check('nope')).status === 400, 'only web addresses');
  ok((await get('/away')).framing === 'unknown', 'a redirect to a site that is not in the content is not followed');
  // Files anyone can write to (feedback) never add a site.
  fs.writeFileSync(path.join(dir, 'feedback.json'), JSON.stringify([{ text: 'see https://evil.example/x' }]));
  const fresh = F.create({ dataDir: dir, allowPrivate: true, seedDir: dir });
  ok((await fresh.check('https://evil.example/x')).status === 403, 'a site named only in feedback is refused');
  const strict = F.create({ dataDir: dir, seedDir: dir });
  ok((await strict.check(base + '/open')).status === 403, 'without the test switch, a port other than 80 / 443 is refused');
  fs.writeFileSync(path.join(dir, 'radio.json'), JSON.stringify([{ url: 'http://127.0.0.1/x' }, { url: 'http://localhost/x' }]));
  const strict2 = F.create({ dataDir: dir, seedDir: dir });
  ok((await strict2.check('http://127.0.0.1/x')).body.framing === 'unknown' && (await strict2.check('http://localhost/x')).body.framing === 'unknown', 'without the test switch, this machine is never fetched, even if a list names it');

  // ---------- the route ----------
  const port = pickPort(4990, 9);
  fs.writeFileSync(path.join(dir, 'config.json'), '{}');
  const srv = spawn(process.execPath, ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw', FRAMECHECK_ALLOW_PRIVATE: '1' }, stdio: ['ignore', 'pipe', 'pipe'] });
  let logs = ''; srv.stdout.on('data', (x) => logs += x); srv.stderr.on('data', (x) => logs += x);
  const api = `http://localhost:${port}`;
  for (let i = 0; i < 400; i++) { try { await fetch(api + '/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 150)); } }
  let r = await fetch(`${api}/api/framecheck?url=${encodeURIComponent(base + '/open')}`); let j = await r.json();
  ok(r.status === 200 && j.framing === 'allowed' && j.site === '127.0.0.1', 'route: allowed page');
  r = await fetch(`${api}/api/framecheck?url=${encodeURIComponent(base + '/deny')}`); j = await r.json();
  ok(r.status === 200 && j.framing === 'blocked' && /X-Frame-Options/.test(j.reason), 'route: blocked page, with the reason');
  r = await fetch(`${api}/api/framecheck?url=${encodeURIComponent('https://elsewhere.example/')}`);
  ok(r.status === 403, 'route: other sites refused');
  r = await fetch(`${api}/api/framecheck`);
  ok(r.status === 400, 'route: no address, 400');

  srv.kill(); site.close();
  fs.rmSync(dir, { recursive: true, force: true });
  if (fail) { console.error(logs); process.exit(1); }
  console.log('\nframecheck tests passed');
})().catch((e) => { console.error(e); process.exit(1); });
