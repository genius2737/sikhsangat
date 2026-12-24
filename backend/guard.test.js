// Tests for backend/guard.js and backend/keepalive.js (H36): every request gets an answer, an uncaught error does not
// end the server, a stopped server is started again, and one damaged list file does not take the whole app's content
// away. Run: node guard.test.js (part of npm test). The load itself is in loadtest.test.js.
const assert = require('assert/strict');
const { spawn } = require('child_process');
const fs = require('fs'); const http = require('http'); const os = require('os'); const path = require('path'); const zlib = require('zlib');
const G = require('./guard');
const { keep } = require('./keepalive');
const { pickPort } = require('./testport.js');

const tests = []; const test = (name, fn) => tests.push([name, fn]);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const HTML = { headers: { Accept: 'text/html,*/*' } };
async function serving(handler, opts, fn) {
  const log = []; const s = http.createServer(G.listener(handler, { log: (...a) => log.push(a.join(' ')), ...opts }));
  await new Promise((r) => s.listen(0, '127.0.0.1', r));
  try { await fn(`http://127.0.0.1:${s.address().port}`, log); } finally { s.closeAllConnections(); s.close(); }
}

test('a request nobody answers gets "back soon" in time: JSON for the app, a page in three languages for a browser', async () => {
  await serving(async (req, res) => { await sleep(150); res.writeHead(200); res.end('late'); }, { getMs: 40, workMs: 40 }, async (u, log) => {
    const a = await fetch(u + '/api/x'); const j = await a.json();
    assert.equal(a.status, 503); assert.equal(j.backSoon, true); assert.match(j.error, /back soon/); assert.equal(a.headers.get('retry-after'), '30');
    const b = await fetch(u + '/', HTML); const t = await b.text();
    assert.equal(b.status, 503); assert.match(b.headers.get('content-type'), /text\/html/); assert.equal(b.headers.get('cache-control'), 'no-store');
    for (const l of ['en', 'pa', 'hi']) assert.ok(t.includes(G.WORDS[l][0]), l);
    const c = await fetch(u + '/api/x', { method: 'POST', body: '{"a":1}' }); assert.equal(c.status, 503);
    await sleep(200); // the late answers go nowhere and break nothing
    assert.equal((await fetch(u + '/api/x')).status, 503); assert.ok(log.length >= 3);
  });
});
test('a handler that throws, at once or later, gives a 500 answer and the next request works', async () => {
  let n = 0;
  await serving((req, res) => { n++; if (n === 1) throw new Error('boom'); if (n === 2) return Promise.reject(new Error('later')); res.end('fine'); }, {}, async (u) => {
    assert.equal((await fetch(u + '/api/a')).status, 500); assert.equal((await fetch(u + '/api/a')).status, 500);
    assert.equal(await (await fetch(u + '/api/a')).text(), 'fine');
  });
});
test('too many waiting at once: the newest get "back soon", and there is room again afterwards', async () => {
  await serving(async (req, res) => { await sleep(80); res.end('ok'); }, { maxWaiting: 3 }, async (u) => {
    const s = (await Promise.all(Array.from({ length: 8 }, () => fetch(u + '/api/a')))).map((r) => r.status);
    assert.equal(s.filter((x) => x === 200).length, 3); assert.equal(s.filter((x) => x === 503).length, 5);
    assert.equal((await fetch(u + '/api/a')).status, 200);
  });
});
test('a long answer that has begun is never cut by the time limit', async () => {
  await serving(async (req, res) => { res.writeHead(200); res.write('a'); await sleep(120); res.end('b'); }, { getMs: 40 }, async (u) => assert.equal(await (await fetch(u + '/api/a')).text(), 'ab'));
});
test('the back-soon page stands alone: no script, picture, font or address of ours', () => {
  assert.ok(!/<script|<img|<link|url\(|https?:/.test(G.PAGE));
});
test('an uncaught error is logged and the server goes on; a storm starts afresh only when something will start it again', () => {
  const run = (kept) => { const on = {}; let exited = 0; const log = []; G.stayUp({ proc: { on: (k, f) => { on[k] = f; }, exit: () => { exited++; } }, log: (...a) => log.push(a.join(' ')), kept, max: 3, now: () => 1 }); for (let i = 0; i < 3; i++) on[i % 2 ? 'uncaughtException' : 'unhandledRejection'](new Error('x' + i)); return { exited, log }; };
  assert.equal(run(false).exited, 0); assert.equal(run(false).log.length, 3); assert.equal(run(true).exited, 1);
});
test('a built answer is used again until the files or its age change, and the store stays small', () => {
  let t = 0, built = 0; const a = G.answers({ maxAgeMs: 100, maxEntries: 3, now: () => t }); const b = () => ({ n: ++built, pad: 'x'.repeat(2000) });
  const first = a.get('k', 's1', b); assert.equal(a.get('k', 's1', b), first); assert.equal(built, 1);
  assert.deepEqual(JSON.parse(zlib.gunzipSync(first.gz)), JSON.parse(first.body));
  assert.notEqual(a.get('k', 's2', b).etag, first.etag); t = 101; a.get('k', 's2', b); assert.equal(built, 3);
  for (let i = 0; i < 9; i++) a.get('k' + i, 's', b); assert.equal(a.size(), 3);
});
test('keepalive starts the server again after it stops, and ends one that no longer answers', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-keep-')), f = path.join(dir, 'fake.js'), count = path.join(dir, 'n'), port = pickPort(6300, 90);
  // First start: stops by itself. Second: answers once, then hangs. Third: answers.
  fs.writeFileSync(f, `const fs=require('fs');let n=0;try{n=+fs.readFileSync(${JSON.stringify(count)})}catch{}fs.writeFileSync(${JSON.stringify(count)},String(++n));if(n===1)process.exit(3);require('http').createServer((q,r)=>{if(n>2||!global.done){global.done=1;r.end(n>2?process.env.SANGAT_KEPT:'first')}}).listen(${port},'127.0.0.1')`);
  const log = []; const k = keep(f, { port, log: (m) => log.push(m), firstMs: 20, maxMs: 50, checkMs: 200, answerMs: 1500, misses: 2 });
  try {
    let text = ''; for (const end = Date.now() + 45000; Date.now() < end && text !== '1'; await sleep(300)) text = await fetch(`http://127.0.0.1:${port}/`, { signal: AbortSignal.timeout(1000) }).then((r) => r.text(), () => '');
    assert.equal(text, '1'); assert.equal(k.starts(), 3); assert.ok(log.some((m) => /code 3/.test(m)) && log.some((m) => /does not answer/.test(m)));
  } finally { k.stop(); await sleep(100); fs.rmSync(dir, { recursive: true, force: true }); }
});
test('server: a damaged list file leaves the rest of the content whole, and an edit shows at once', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-guard-')), port = pickPort(6400, 90), base = `http://127.0.0.1:${port}`;
  fs.writeFileSync(path.join(dir, 'gurus.json'), '[{"id":"g1","na');
  const srv = spawn(process.execPath, ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'guard-test-password' }, stdio: ['ignore', 'pipe', 'pipe'] });
  let logs = ''; srv.stdout.on('data', (d) => logs += d); srv.stderr.on('data', (d) => logs += d);
  try {
    for (const end = Date.now() + 60000; ; await sleep(100)) { try { await fetch(base + '/api/version'); break; } catch (e) { if (Date.now() > end) throw e; } }
    let r = await fetch(base + '/api/content'); let c = await r.json();
    assert.equal(r.status, 200); assert.deepEqual(c.gurus, []); assert.ok(c.sakhis.length > 0); assert.match(logs, /gurus could not be read/);
    assert.equal(r.headers.get('cache-control'), 'no-cache');
    assert.equal((await fetch(base + '/api/content', { headers: { 'If-None-Match': r.headers.get('etag') } })).status, 304);
    assert.equal((await fetch(base + '/api/content', { headers: { 'If-None-Match': 'W/' + r.headers.get('etag') } })).status, 304, 'as a tunnel sends it back'); assert.equal((await fetch(base + '/api/content', { headers: { 'If-None-Match': 'W/"other"' } })).status, 200);
    const token = (await (await fetch(base + '/api/admin/login', { method: 'POST', body: '{"password":"guard-test-password"}' })).json()).token;
    const H = { Authorization: 'Bearer ' + token };
    assert.equal((await fetch(base + '/api/admin/announcements', { method: 'POST', headers: H, body: JSON.stringify({ title: 'Test', message: 'Test', body: 'Test', active: 'yes' }) })).status, 201);
    c = await (await fetch(base + '/api/content')).json(); assert.equal(c.announcements.length, 1, 'an edit shows in the very next answer');
    // Its last good copy is served while a file is damaged, but not once the section is switched off.
    const admin = async (method, p, b) => { const x = await fetch(base + '/api/admin/' + p, { method, headers: H, body: JSON.stringify(b) }); assert.equal(x.status, 200, p); };
    const terms = async () => (await (await fetch(base + '/api/content')).json()).sikh_terms.length;
    await admin('POST', 'review-queue', { collection: 'sikh_terms', ids: 'all', action: 'approve' }); await admin('POST', 'review-queue', { flag: 'feat_sikh_terms', value: 'on' });
    const all = await terms(); assert.ok(all > 5); fs.writeFileSync(path.join(dir, 'sikh_terms.json'), '[{"id":'); assert.equal(await terms(), all);
    await admin('PUT', 'config', { changes: { feat_sikh_terms: 'off' }, was: { feat_sikh_terms: 'on' } }); assert.equal(await terms(), 0, 'switched off is switched off');
    r = await fetch(base + '/admin', { headers: { Accept: 'text/html' } }); const t = await r.text(); const nonce = /script-src 'nonce-([^']+)'/.exec(r.headers.get('content-security-policy'))[1];
    assert.ok(t.includes(`<script nonce="${nonce}">`) && !t.includes('<script>')); assert.notEqual(nonce, /<script nonce="([^"]+)"/.exec(await (await fetch(base + '/admin')).text())[1], 'a new nonce each time');
  } finally { srv.kill(); await sleep(200); fs.rmSync(dir, { recursive: true, force: true }); }
});

(async () => {
  for (const [name, fn] of tests) { await fn(); console.log('ok  :', name); }
  console.log(`\nguard: all ${tests.length} tests passed`); process.exit(0);
})().catch((e) => { console.error('FAIL:', e); process.exit(1); });
