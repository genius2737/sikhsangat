// Load test (H36): starts the server on a free port with a temporary data folder, sends 50 visitors at once and prints
// the numbers, then sends the kinds of request that used to stop the server. Nothing touches backend/data/, no other
// website is asked, and the library and its line timings are made up (placeholder words, not Gurbani).
//   node loadtest.test.js                       50 visitors, 3,000 library tracks, 200 timing files (part of npm test)
//   VISITORS=200 TRACKS=8000 TIMINGS=2000 node loadtest.test.js     a heavier run
//   SERVER_DIR=<another backend folder> node loadtest.test.js       the same test on another copy of the server
const { spawn } = require('child_process');
const fs = require('fs'); const http = require('http'); const net = require('net'); const os = require('os'); const path = require('path');

const VISITORS = Number(process.env.VISITORS) || 50;
const TRACK_COUNT = Number(process.env.TRACKS) || 3000, TIMING_COUNT = Number(process.env.TIMINGS) || 200;
const SERVER_DIR = path.resolve(process.env.SERVER_DIR || __dirname);
const L = require(path.join(SERVER_DIR, 'library'));
const PASSWORD = 'load-test-password';
let fail = false;
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };

// What one phone or browser asks when the app opens and the person looks round a little.
const PAGES = ['/api/version', '/api/content', '/api/events', '/api/radio', '/api/kirtan-library?limit=50', '/api/kirtan-library?karaoke=1&limit=50',
  '/api/library/headings', '/api/library/tracks?limit=50', '/api/library/banis', '/api/links/kirtan_links', '/api/names?limit=50', '/api/kirtan-removed',
  '/api/sehaj/tracks', '/api/hukamnama/today', '/api/onboarding', '/tv', '/admin', '/no-such-page'];

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-load-'));
{
  const enc = (p) => 'https://sikhlive.com/' + p.split('/').map(encodeURIComponent).join('/');
  const tracks = Array.from({ length: TRACK_COUNT }, (_, i) => { const url = enc(`Kirtan/Test ${i % 60}/${i}.mp3`); return L.cleanTrack({ id: L.trackId(url), heading: 'Kirtan and Shabads', artist: `Bhai Test ${i % 60}`, album: `Album ${i % 20}`, title: `Track ${i}`, url, page: '', credit: 'Source: SikhLive.com', license: 'Load test', approved: true }); });
  fs.writeFileSync(path.join(dir, 'library.json'), JSON.stringify(L.makeLibrary(tracks)));
  fs.mkdirSync(path.join(dir, 'wordsync'));
  for (const t of tracks.slice(0, TIMING_COUNT)) fs.writeFileSync(path.join(dir, 'wordsync', t.id + '.json'), JSON.stringify({ id: t.id, kind: 'kirtan', bani_or_shabad: 'Test', method: 'load test', avg_conf: -0.4, grade: 'A', deployable: 'yes', lines: [{ id: 1, gur: 'ਕ ਖ ਗ' }], sequence: Array.from({ length: 60 }, (_, i) => ({ line_id: 1, start: i * 5, end: i * 5 + 4, conf: -0.4 })) }));
}
const freePort = () => new Promise((done) => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => done(p)); }); });

let port = 0, logs = '', exited = null;
// One request, never throws: { s: status (0 = the connection was dropped), ms, bytes, type, text }.
const ask = (p, { agent, method = 'GET', headers = {}, body } = {}) => new Promise((done) => {
  const t0 = process.hrtime.bigint(), ms = () => Number(process.hrtime.bigint() - t0) / 1e6;
  const req = http.request({ host: '127.0.0.1', port, path: p, method, agent, headers: { 'Accept-Encoding': 'gzip', ...headers } }, (res) => {
    let bytes = 0; const chunks = [];
    res.on('data', (c) => { bytes += c.length; if (bytes < 100000) chunks.push(c); });
    res.on('end', () => done({ s: res.statusCode, ms: ms(), bytes, type: String(res.headers['content-type'] || ''), text: Buffer.concat(chunks).toString() }));
    res.on('error', () => done({ s: 0, ms: ms(), bytes }));
  });
  req.on('error', (e) => done({ s: 0, ms: ms(), bytes: 0, error: e.code || e.message }));
  req.end(body);
});
const at = (list, q) => { const a = [...list].sort((x, y) => x - y); return a.length ? a[Math.min(a.length - 1, Math.floor(a.length * q))] : 0; };
const pad = (v, n) => String(v).padStart(n);

(async () => {
  port = await freePort();
  const srv = spawn(process.execPath, ['server.js'], { cwd: SERVER_DIR, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: PASSWORD, HUKAMNAMA_SCHEDULER: 'off', REMIND_PUSH_NO_TICK: '1' }, stdio: ['ignore', 'pipe', 'pipe'] });
  srv.stdout.on('data', (d) => logs += d); srv.stderr.on('data', (d) => logs += d);
  srv.on('exit', (code, sig) => { exited = `${code ?? sig}`; });
  try {
    const t0 = Date.now();
    while (!(await ask('/api/version')).s) { if (exited || Date.now() - t0 > 60000) throw new Error('the server did not start: ' + logs); await new Promise((r) => setTimeout(r, 50)); }

    // ---------- 1. visitors at once ----------
    const rows = new Map(PAGES.map((p) => [p, []])); const tiny = []; let going = true;
    const watch = (async () => { while (going) { tiny.push(await ask('/api/version')); await new Promise((r) => setTimeout(r, 10)); } })();
    const began = Date.now();
    await Promise.all(Array.from({ length: VISITORS }, async () => {
      const agent = new http.Agent({ keepAlive: true, maxSockets: 6 }); // as many at a time as a browser opens
      await Promise.all(PAGES.map(async (p) => rows.get(p).push(await ask(p, { agent }))));
      agent.destroy();
    }));
    const took = Date.now() - began; going = false; await watch;
    const all = [...rows.values()].flat();
    console.log(`\n${VISITORS} visitors at once, ${PAGES.length} addresses each, ${TRACK_COUNT} library tracks, ${TIMING_COUNT} timing files, Node ${process.version}`);
    console.log(`${pad('half in ms', 11)} ${pad('95% in ms', 10)} ${pad('slowest', 8)} ${pad('KB sent', 8)}  answers      address`);
    for (const [p, r] of rows) {
      const codes = {}; for (const x of r) codes[x.s || 'dropped'] = (codes[x.s || 'dropped'] || 0) + 1;
      console.log(`${pad(at(r.map((x) => x.ms), 0.5).toFixed(0), 11)} ${pad(at(r.map((x) => x.ms), 0.95).toFixed(0), 10)} ${pad(Math.max(...r.map((x) => x.ms)).toFixed(0), 8)} ${pad((r[0].bytes / 1024).toFixed(1), 8)}  ${Object.entries(codes).map(([k, v]) => `${v} x ${k}`).join(', ').padEnd(12)} ${p}`);
    }
    const dropped = all.filter((x) => !x.s).length, broken = all.filter((x) => x.s >= 500).length;
    console.log(`${all.length} requests in ${(took / 1000).toFixed(2)} s (${Math.round(all.length / (took / 1000))} a second); dropped ${dropped}; server errors ${broken}; longest wait of a tiny request meanwhile ${Math.max(...tiny.map((x) => x.ms)).toFixed(0)} ms\n`);
    ok(!dropped && !broken, `every one of the ${all.length} requests got an answer that is not a server error`);
    ok(tiny.every((x) => x.s === 200), 'the smallest request was answered all the way through');
    ok(all.every((x) => /json|html/.test(x.type)), 'every answer is JSON or a page');

    // ---------- 2. requests that used to stop the server ----------
    const token = JSON.parse((await ask('/api/admin/login', { method: 'POST', body: JSON.stringify({ password: PASSWORD }) })).text).token;
    const H = { Authorization: 'Bearer ' + token };
    const POSTS = ['kirtan-removed/delete', 'kirtan-removed/hide', 'kirtan-ragis/move', 'config', 'library', 'review-queue', 'sakhis', 'import', 'points/config', 'pothi', 'harmonium-shabads/x/approve', 'tv-codes', 'hukamnama/refetch', 'news/settings', 'structure', 'titles', 'onboarding', 'gurmukhi-sound'].map((p) => '/api/admin/' + p);
    let bad = 0;
    for (const p of [...POSTS, '/api/feedback', '/api/kirat/posts', '/api/account/signin', '/api/ask', '/api/points/x', '/api/tv/ABCD/x', '/api/listen/failed', '/api/reminders/push']) for (const method of ['POST', 'PUT']) for (const body of ['{bad', 'null', '[]', '{"ids":{"a":1},"id":[]}']) {
      const r = await ask(p, { method, headers: H, body });
      if (!r.s || r.s >= 500 && r.s !== 503) { bad++; if (bad < 6) console.error(`  ${method} ${p} ${body} -> ${r.s || 'dropped ' + r.error}`); }
      if (exited) break;
    }
    ok(!bad && !exited, 'unreadable and odd bodies on every kind of address get a plain answer, and the server stays up' + (exited ? ` (it stopped: ${exited})` : ''));
    if (exited) throw new Error('the server stopped:\n' + logs.slice(-1500));
    // Uploads cut off in the middle, and a connection that says nothing.
    await Promise.all(POSTS.map((p) => new Promise((done) => { const s = net.connect(port, '127.0.0.1', () => { s.write(`POST ${p} HTTP/1.1\r\nHost: x\r\nAuthorization: Bearer ${token}\r\nContent-Length: 5000\r\n\r\n{"half":`); setTimeout(() => { s.destroy(); done(); }, 50); }); s.on('error', done); })));
    const garbage = await new Promise((done) => { let t = ''; const s = net.connect(port, '127.0.0.1', () => s.write('NOT HTTP AT ALL\r\n\r\n')); s.on('data', (d) => t += d); s.on('close', () => done(t)); s.on('error', () => done(t)); });
    ok(/^HTTP\/1\.1 400/.test(garbage), 'a line that is not HTTP is answered with 400');
    await new Promise((r) => setTimeout(r, 200));
    const after = await ask('/api/version');
    ok(after.s === 200 && !exited, 'after all that the server still answers');
  } catch (e) { fail = true; console.error('FAIL:', e.message); } finally { srv.kill(); await new Promise((r) => setTimeout(r, 200)); fs.rmSync(dir, { recursive: true, force: true }); }
  console.log(fail ? '\nloadtest FAILED' : '\nloadtest: all checks passed');
  process.exit(fail ? 1 : 0);
})();
