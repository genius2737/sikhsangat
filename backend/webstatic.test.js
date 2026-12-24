// Tests for backend/webstatic.js, public/_headers (H1) and the example Worker docs/examples/worker-proxy.mjs (H36).
// Run: node webstatic.test.js (part of npm test). Uses a made-up build folder; nothing outside is asked.
const assert = require('assert/strict');
const fs = require('fs'); const http = require('http'); const os = require('os'); const path = require('path'); const { pathToFileURL } = require('url');
const W = require('./webstatic'); const guard = require('./guard');
const tests = []; const test = (n, f) => tests.push([n, f]);
const JS = '/_expo/static/js/web/entry-0123456789abcdef0123456789abcdef.js', FONT = '/assets/assets/fonts/Mukta_400Regular.4564aeedf9164abfbefc2bea4c0fec00.ttf';
const YEAR = 'public, max-age=31536000, immutable';
const HTML = { headers: { Accept: 'text/html' } };
const listen = async (h) => { const s = http.createServer(h); await new Promise((r) => s.listen(0, '127.0.0.1', r)); return { u: `http://127.0.0.1:${s.address().port}`, close: () => { s.closeAllConnections(); s.close(); } }; };

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-web-')), web = path.join(dir, 'web');
const put = (p, t) => { const f = path.join(web, p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, t); };
put('index.html', '<!doctype html><title>App</title>' + ' '.repeat(2000)); put(JS, 'console.log(1);'.repeat(5000)); put(FONT, 'f'.repeat(3000)); put('app-sw.js', '// sw'); put('assets/plain.mp3', '0123456789');
fs.writeFileSync(path.join(dir, 'secret.txt'), 'secret');

test('kept for a year only when the name carries the content number', () => {
  for (const p of [JS, FONT, '/_expo/static/css/web-a1b2c3d4e5f60718293a4b5c6d7e8f90.css']) assert.equal(W.cacheFor(p), YEAR, p);
  for (const p of ['/', '/index.html', '/app-sw.js', '/news-sw.js', '/favicon.ico', '/_expo/static/js/web/entry.js', '/assets/plain.mp3', '/reader/2', '/x/_expo/static/js/a-0123456789ab.js']) assert.equal(W.cacheFor(p), 'no-cache', p);
});
test('the web build is served: script for a year and pressed small, index.html asked for each time, app addresses open the app', async () => {
  const s = await listen(guard.listener(W.create(web)));
  try {
    let r = await fetch(s.u + JS); assert.equal(r.status, 200); assert.equal(r.headers.get('cache-control'), YEAR); assert.ok(r.headers.get('content-encoding')); assert.ok(Number(r.headers.get('content-length')) < 2000); assert.equal((await r.text()).length, 75000);
    for (const p of ['/', '/index.html', '/reader/2', '/hukamnama?x=1']) { r = await fetch(s.u + p); assert.equal(r.status, 200, p); assert.equal(r.headers.get('cache-control'), 'no-cache', p); assert.match(await r.text(), /<title>App/); }
    const etag = r.headers.get('etag'); assert.equal((await fetch(s.u + '/', { headers: { 'If-None-Match': etag } })).status, 304);
    for (const p of ['/_expo/static/js/web/old-0123456789abcdef.js', '/assets/none.png', '/api/content', '/%2e%2e/secret.txt', '/..%2fsecret.txt', '/.env', '/%00']) { r = await fetch(s.u + p); assert.equal(r.status, 404, p); assert.equal(r.headers.get('cache-control'), 'no-store', p); assert.ok(!/secret|<title>/.test(await r.text())); }
    r = await fetch(s.u + '/assets/plain.mp3', { headers: { Range: 'bytes=2-4' } }); assert.equal(r.status, 206); assert.equal(await r.text(), '234');
    assert.equal((await fetch(s.u + '/', { method: 'POST' })).status, 405);
  } finally { s.close(); }
});
test('with no build in the folder yet, a visitor gets the back-soon page', async () => {
  const empty = path.join(dir, 'empty'); fs.mkdirSync(empty); const s = await listen(guard.listener(W.create(empty)));
  try { const r = await fetch(s.u + '/', HTML); assert.equal(r.status, 503); assert.match(await r.text(), /back soon/); } finally { s.close(); }
});
test('public/_headers says the same', () => {
  const t = fs.readFileSync(path.join(__dirname, '..', 'public', '_headers'), 'utf8').split('\n').filter((l) => l && !l.startsWith('#'));
  const rules = {}; for (let i = 0; i < t.length; i += 2) rules[t[i]] = t[i + 1].trim();
  assert.deepEqual(rules, { '/_expo/static/*': 'Cache-Control: ' + YEAR, '/assets/*': 'Cache-Control: ' + YEAR, '/index.html': 'Cache-Control: no-cache', '/app-sw.js': 'Cache-Control: no-cache', '/news-sw.js': 'Cache-Control: no-cache' });
});
test('the example Worker: passes answers through, and shows back soon for a backend that is down, slow to connect or unset', async () => {
  const E = await import(pathToFileURL(path.join(__dirname, '..', 'docs', 'examples', 'worker-proxy.mjs')).href); const worker = E.default;
  for (const p of [JS, FONT, '/', '/index.html', '/app-sw.js', '/reader/2', '/assets/plain.mp3']) assert.equal(E.cacheFor(p), W.cacheFor(p), p);
  const seen = []; let mode = 'ok';
  const api = await listen((q, r) => { seen.push(q.headers); if (mode === 'cut') return q.socket.destroy(); if (mode === 'tunnel') { r.writeHead(530, { 'Content-Type': 'text/html' }); return r.end('<h1>Error 1033</h1>'); } if (mode === 'busy') { r.writeHead(503, { 'Content-Type': 'application/json' }); return r.end('{"error":"ours"}'); } let b = ''; q.on('data', (c) => b += c); q.on('end', () => r.end(`${q.method} ${q.url} ${b}`)); });
  const files = await listen(guard.listener(W.create(web)));
  const env = { API_ORIGIN: api.u, WEB_ORIGIN: files.u, PROXY_KEY: 'k'.repeat(32) }; const quiet = console.error; console.error = () => {};
  const go = (p, init) => worker.fetch(new Request('https://app.example' + p, init), env);
  try {
    let r = await go('/api/content?x=1', { headers: { 'cf-connecting-ip': '203.0.113.7', 'x-sangat-visitor': '1.1.1.1' } }); assert.equal(await r.text(), 'GET /api/content?x=1 '); assert.equal(seen[0]['x-sangat-visitor'], '203.0.113.7'); assert.equal(seen[0]['x-sangat-proxy-key'], env.PROXY_KEY);
    r = await go('/api/feedback', { method: 'POST', body: 'hello', duplex: 'half' }); assert.equal(await r.text(), 'POST /api/feedback hello');
    r = await go(JS); assert.equal(r.headers.get('cache-control'), YEAR); assert.equal((await go('/')).headers.get('cache-control'), 'no-cache'); assert.equal((await go('/assets/none.png')).headers.get('cache-control'), 'no-store');
    mode = 'busy'; r = await go('/api/content'); assert.equal(r.status, 503); assert.equal((await r.json()).error, 'ours');
    for (mode of ['cut', 'tunnel']) { r = await go('/api/content'); assert.equal(r.status, 503); assert.equal((await r.json()).backSoon, true); r = await go('/admin', HTML); assert.equal(r.status, 503); assert.match(await r.text(), /back soon/); }
    r = await worker.fetch(new Request('https://app.example/', HTML), {}); assert.equal(r.status, 503); assert.match(await r.text(), /back soon/);
  } finally { console.error = quiet; api.close(); files.close(); }
});
test('the example Worker: its time limit is for the first answer, never for a long recording or a slow upload', async () => {
  const worker = (await import(pathToFileURL(path.join(__dirname, '..', 'docs', 'examples', 'worker-proxy.mjs')).href)).default;
  const api = await listen((q, r) => { if (q.url === '/api/hang') return; if (q.method === 'POST') { let b = ''; q.on('data', (c) => b += c); return q.on('end', () => r.end(b)); } r.writeHead(200, { 'Content-Type': 'audio/mpeg' }); let n = 0; const t = setInterval(() => { r.write('x'); if (++n === 6) { clearInterval(t); r.end(); } }, 100); });
  const env = { API_ORIGIN: api.u, LIMIT_MS: 250 }, quiet = console.error; console.error = () => {};
  try {
    let r = await worker.fetch(new Request('https://app.example/api/sehaj/audio/1.mp3'), env); assert.equal(r.status, 200); assert.equal((await r.text()).length, 6, 'the whole recording, though it took longer than the limit');
    assert.equal((await worker.fetch(new Request('https://app.example/api/hang'), env)).status, 503);
    const slow = new ReadableStream({ async start(c) { for (const x of ['a', 'b', 'c', 'd']) { c.enqueue(new TextEncoder().encode(x)); await new Promise((t) => setTimeout(t, 120)); } c.close(); } });
    r = await worker.fetch(new Request('https://app.example/api/feedback', { method: 'POST', body: slow, duplex: 'half' }), env); assert.equal(await r.text(), 'abcd');
  } finally { console.error = quiet; api.close(); }
});
(async () => { let bad = 0; for (const [n, f] of tests) { try { await f(); console.log('ok  :', n); } catch (e) { bad++; console.error('FAIL:', n, '\n', e); } } fs.rmSync(dir, { recursive: true, force: true }); if (!bad) console.log(`\nwebstatic: all ${tests.length} tests passed`); process.exit(bad ? 1 : 0); })();
