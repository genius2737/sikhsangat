// Security and robustness of the whole backend (docs/BACKEND-SECURITY.md): atomic JSON writes, internal errors that must not
// leak, names like "constructor" that are not collections, response headers, password handling, odd requests.
// Run: node backendsecurity.test.js (from backend/). Part of npm test. (The public-input review is in security.test.js.)
const { pickPort } = require('./testport.js');
const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs'); const os = require('os'); const path = require('path');

let fail = false;
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };

// ---------- atomic writes (backend/atomicjson.js), no server ----------
{
  const A = require('./atomicjson');
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-atomic-'));
  const f = path.join(d, 'x.json');
  A.writeAtomic(f, JSON.stringify({ a: 1 }));
  ok(JSON.parse(fs.readFileSync(f, 'utf8')).a === 1 && fs.readdirSync(d).join() === 'x.json', 'writeAtomic: writes the file and leaves no temporary file behind');
  A.writeAtomic(f, JSON.stringify({ a: 2 }), { mode: 0o600 });
  ok(JSON.parse(fs.readFileSync(f, 'utf8')).a === 2, 'writeAtomic: replaces an existing file');
  const real = fs.renameSync;
  fs.renameSync = () => { throw Object.assign(new Error('disk gone'), { code: 'EIO' }); };
  let threw = false; try { A.writeAtomic(f, JSON.stringify({ a: 3 })); } catch { threw = true; } finally { fs.renameSync = real; }
  ok(threw && JSON.parse(fs.readFileSync(f, 'utf8')).a === 2, 'writeAtomic: a failed write leaves the old file whole');
  ok(fs.readdirSync(d).join() === 'x.json', 'writeAtomic: a failed write removes its temporary file');
  // Windows: the target is held open for a moment by another program (EPERM), as seen in an npm test run on Windows.
  let tries = 0;
  fs.renameSync = (...a) => { if (++tries <= 2) throw Object.assign(new Error('held open'), { code: 'EPERM' }); return real(...a); };
  let busyErr = null; try { A.writeAtomic(f, JSON.stringify({ a: 4 })); } catch (e) { busyErr = e; } finally { fs.renameSync = real; }
  ok(!busyErr && tries === 3 && JSON.parse(fs.readFileSync(f, 'utf8')).a === 4 && fs.readdirSync(d).join() === 'x.json', `writeAtomic: a rename refused for a moment (EPERM) is tried again and the save goes through (${tries} tries${busyErr ? ', ' + busyErr.code : ''})`);
  fs.renameSync = () => { throw Object.assign(new Error('held open'), { code: 'EBUSY' }); };
  busyErr = null; try { A.writeAtomic(f, JSON.stringify({ a: 5 })); } catch (e) { busyErr = e; } finally { fs.renameSync = real; }
  ok(busyErr && busyErr.code === 'EBUSY' && JSON.parse(fs.readFileSync(f, 'utf8')).a === 4 && fs.readdirSync(d).join() === 'x.json', 'writeAtomic: a rename that stays refused gives up, keeps the old file whole and removes its temporary file');
  A.writeVersion(d);
  ok(typeof JSON.parse(fs.readFileSync(path.join(d, 'version.json'), 'utf8')).version === 'number', 'writeVersion: version.json holds a number');
  // A store that cannot be read counts as empty; the next save must never write over what is in it.
  const err = console.error; const said = []; console.error = (...a) => said.push(a.join(' '));
  try {
    const p = path.join(d, 'people.json'), half = '{"people":[{"name":"Harpreet Kaur","phone":"+9198';
    fs.writeFileSync(p, half);
    let v = null; try { v = A.readStore(p); } catch { v = 'none'; }
    A.writeAtomic(p, JSON.stringify({ people: ['new'] })); A.writeAtomic(p, JSON.stringify({ people: ['new', 'two'] }));
    const copies = A.damagedIn(d);
    ok(v === 'none' && copies.length === 1 && fs.readFileSync(path.join(d, copies[0]), 'utf8') === half && JSON.parse(fs.readFileSync(p, 'utf8')).people.length === 2, 'writeAtomic: what was in a damaged file is kept beside it, once, and the new file is saved');
    ok(said.length === 1 && /people\.json was damaged/.test(said[0]) && !/Harpreet|9198/.test(said[0]), 'the log says so, without a word of what was in it');
    fs.writeFileSync(p, half + 'again'); fs.utimesSync(p, new Date(), new Date(Date.now() + 5000));
    const at = new Date().toISOString().replace(/\D/g, '').slice(0, 14); while (new Date().toISOString().replace(/\D/g, '').slice(0, 14) === at) { /* the next second: a name of its own */ }
    A.writeAtomic(p, '{}');
    ok(A.damagedIn(d).length === 2, 'a file damaged while the server runs is kept too');
    A.removeStore(p);
    ok(!fs.existsSync(p) && A.damagedIn(d).length === 0, 'removeStore: a person\'s own file goes with its damaged copies');
    // Locked for good while it was read (Windows): the file may be whole, so nothing is saved over it.
    const whole = path.join(d, 'whole.json'); fs.writeFileSync(whole, '{"a":"kept"}');
    const read = fs.readFileSync; fs.readFileSync = (f, ...a) => { if (f === whole) throw Object.assign(new Error('locked'), { code: 'EBUSY' }); return read(f, ...a); };
    let refused = null; try { A.readStore(whole); } catch { /* counts as empty */ } finally { fs.readFileSync = read; }
    try { A.writeAtomic(whole, '{"a":"empty"}'); } catch (e) { refused = e; }
    ok(refused && refused.status === 500 && JSON.parse(fs.readFileSync(whole, 'utf8')).a === 'kept', 'a file that could not be opened is never written over');
    A.readStore(whole); A.writeAtomic(whole, '{"a":"new"}');
    ok(JSON.parse(fs.readFileSync(whole, 'utf8')).a === 'new', 'once it can be read, saving works again');
    // A crash in the middle of a save: its temporary file (whole of the store) does not stay for ever.
    const s = path.join(d, 'stray.json'); for (const n of ['.4242.7.tmp', '.tmp']) { fs.writeFileSync(s + n, '{"phone":"+91 98765"}'); fs.utimesSync(s + n, new Date(0), new Date(0)); }
    A.writeAtomic(s, '{}');
    ok(fs.readdirSync(d).filter((n) => n.startsWith('stray')).join() === 'stray.json', 'temporary files of a crashed save are deleted with the next save');
  } finally { console.error = err; }
  // Every module saves its JSON files through writeAtomic. The lines that may write directly: pictures and the Amritvela CSV.
  const bad = [];
  for (const name of fs.readdirSync(__dirname).filter((n) => n.endsWith('.js') && !/\.test\.js$|^test\.js$|^atomicjson\.js$|^run-tests\.js$/.test(n))) {
    fs.readFileSync(path.join(__dirname, name), 'utf8').split('\n').forEach((line, i) => {
      if (/writeFileSync\(/.test(line) && !/photoFile\(|toCsv\(/.test(line)) bad.push(`${name}:${i + 1}`);
    });
  }
  ok(bad.length === 0, 'no plain writeFileSync of a data file is left in the server code' + (bad.length ? ' (' + bad.join(', ') + ')' : ''));
}

// ---------- error answers (backend/httperror.js), no server ----------
{
  const H = require('./httperror');
  const typeErr = (() => { try { null.x; } catch (e) { return e; } })();
  const a = H.describe(typeErr);
  ok(a.status === 500 && !/null|reading|undefined/.test(a.body.error), 'a TypeError answers 500 with a plain message, not the engine text');
  const b = H.describe(Object.assign(new Error("ENOENT: no such file or directory, open 'C:\\secret\\data\\x.json'"), { code: 'ENOENT', path: 'C:\\secret' }));
  ok(b.status === 500 && !/secret|ENOENT/.test(JSON.stringify(b.body)), 'a file error answers 500 and never shows the path');
  const c = H.describe(Object.assign(new Error('Title is required'), { field: 'title' }));
  ok(c.status === 400 && c.body.error === 'Title is required' && c.body.field === 'title', 'a validation error keeps its message and field (400)');
  ok(H.describe(Object.assign(new Error('Request too large'), { status: 413 })).status === 413, 'a 413 stays 413');
  ok(H.describe(new Error('Invalid JSON')).status === 400, 'a plain Error stays a 400 with its message');
  ok(H.describe(undefined).status === 500 && H.describe('boom').status === 500, 'a non-error thrown value answers 500');
  ok(H.describe(Object.assign(new Error('Too many'), { status: 429 })).status === 429, 'a 429 stays 429');
}

// ---------- the server ----------
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-security-'));
const port = pickPort(6100, 80), base = `http://localhost:${port}`;
const env = { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'short' };
// An empty signing key, as a crash in the middle of an old plain write could leave it. With it, anyone could sign tokens.
fs.writeFileSync(path.join(dir, '.secret'), '');
const crypto = require('crypto');
delete env.TRUST_PROXY;
const srv = spawn('node', ['server.js'], { cwd: __dirname, env, stdio: ['ignore', 'pipe', 'pipe'] });
let logs = ''; srv.stdout.on('data', (d) => logs += d); srv.stderr.on('data', (d) => logs += d);
const j = async (m, p, b, t, raw) => {
  const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: raw != null ? raw : b ? JSON.stringify(b) : undefined });
  const text = await r.text(); let json = {}; try { json = JSON.parse(text); } catch {}
  return { s: r.status, j: json, text, h: r.headers };
};
// A request line sent as written (fetch would tidy the address).
const rawGet = (p) => new Promise((resolve) => {
  const req = http.request({ host: 'localhost', port, path: p, method: 'GET' }, (res) => { let t = ''; res.on('data', (c) => t += c); res.on('end', () => resolve({ s: res.statusCode, text: t })); });
  req.on('error', (e) => resolve({ s: 0, text: String(e) })); req.end();
});

(async () => {
  // Waits until the server answers, however slow the PC is (up to 60 seconds).
  for (const end = Date.now() + 60000; ; await new Promise((r) => setTimeout(r, 100))) {
    try { await fetch(base + '/api/version'); break; } catch (e) { if (Date.now() > end) throw e; }
  }

  ok(/ADMIN_PASSWORD is short|ADMIN_PASSWORD is too short/i.test(logs), 'a short ADMIN_PASSWORD is warned about when the server starts');
  {
    const exp = String(Date.now() + 3600 * 1000);
    const forged = `${exp}.${crypto.createHmac('sha256', '').update(exp).digest('hex')}`;
    const x = await j('GET', '/api/admin/stats', null, forged);
    ok(x.s === 401, `a token signed with an empty key is refused (got ${x.s})`);
    ok(fs.readFileSync(path.join(dir, '.secret'), 'utf8').trim().length >= 32, 'an empty .secret is replaced with a new random key');
  }

  let r = await j('GET', '/api/version');
  ok(r.h.get('x-content-type-options') === 'nosniff', 'API answers carry X-Content-Type-Options: nosniff');

  // Names that exist on every object are not collections.
  for (const name of ['constructor', '__proto__', 'toString', 'hasOwnProperty', 'valueOf']) {
    r = await j('GET', '/api/' + name);
    ok(r.s === 404 && r.j.error === 'not found', `GET /api/${name} is a plain 404 (got ${r.s} ${r.text.slice(0, 80)})`);
    r = await j('GET', '/api/links/' + name);
    ok(r.s === 404, `GET /api/links/${name} is a 404 (got ${r.s})`);
  }

  // Sign in. The default-password rule does not apply: the password here is set (short, but set).
  r = await j('POST', '/api/admin/login', { password: 'short' });
  ok(r.s === 200 && r.j.token, 'sign-in works with the set password');
  const t = r.j.token;
  for (const name of ['constructor', '__proto__', 'toString']) {
    r = await j('GET', '/api/admin/' + name, null, t);
    ok(r.s === 404, `GET /api/admin/${name} is a 404 (got ${r.s})`);
    r = await j('POST', '/api/admin/' + name, { title: 'x' }, t);
    ok(r.s === 404, `POST /api/admin/${name} is a 404 (got ${r.s})`);
  }
  ok(!fs.existsSync(path.join(dir, '__proto__.json')) && !fs.existsSync(path.join(dir, 'constructor.json')) && !fs.existsSync(path.join(dir, 'toString.json')), 'no file named after such a name is created in the data folder');
  r = await j('POST', '/api/admin/import', { format: 'sangat-saathi-content', collections: { constructor: [{ title: 'x' }] } }, t);
  ok(r.s === 400 && /Unknown collection/.test(r.j.error), `import refuses "constructor" as a collection (got ${r.s})`);

  // Sign-in input that is not text, a wrong password, and no leaks in the answer.
  r = await j('POST', '/api/admin/login', { password: { a: 1 } }); ok(r.s === 401 && r.j.error === 'Wrong password', 'a password that is an object is just wrong');
  r = await j('POST', '/api/admin/login', { password: ['short'] }); ok(r.s === 401, 'a password that is a list is just wrong (an array of the right text must not match)');
  r = await j('POST', '/api/admin/login', null, null, '{"password": '); ok(r.s === 400 && r.j.error === 'Invalid JSON' && !/Unexpected|position/.test(r.text), 'bad JSON on sign-in answers a plain 400');
  r = await j('POST', '/api/admin/login', null, null, 'null'); ok(r.s === 400, 'null on sign-in is a 400, not a crash');
  r = await j('GET', '/api/admin/stats', null, 'not-a-token'); ok(r.s === 401, 'a made-up token is refused');
  r = await j('GET', '/api/admin/stats', null, '9999999999999.' + 'a'.repeat(64)); ok(r.s === 401, 'a token with a made-up signature is refused');
  r = await j('GET', '/api/admin/stats', null, '1.' + 'a'); ok(r.s === 401, 'a short token is refused');

  // A token from before "sign out everywhere" stops working.
  r = await j('POST', '/api/admin/logout-all', {}, t); ok(r.s === 200, 'sign out everywhere');
  r = await j('GET', '/api/admin/stats', null, t); ok(r.s === 401, 'the old token no longer works');
  const t2 = (await j('POST', '/api/admin/login', { password: 'short' })).j.token;
  ok((await j('GET', '/api/admin/stats', null, t2)).s === 200, 'a new sign-in works');

  // A row that is not an object, wrong shapes, huge bodies.
  r = await j('POST', '/api/admin/sakhis', null, t2, '[1,2]'); ok(r.s === 400, 'a list where a row is expected is a 400');
  r = await j('POST', '/api/admin/sakhis', null, t2, '"text"'); ok(r.s === 400, 'bare text where a row is expected is a 400');
  r = await j('PUT', '/api/admin/config', null, t2, '{"accent":"red"}'); ok(r.s === 400 && /Accent/.test(r.j.error), 'a bad accent colour is refused with a plain message');
  r = await j('PUT', '/api/admin/sakhis/order', null, t2, '{"ids": "x"}'); ok(r.s >= 400 && r.s < 500, `an order with a bad list is a 4xx, not a crash (got ${r.s})`);
  r = await j('PUT', '/api/admin/sakhis/order', null, t2, '{}'); ok(r.s >= 400 && r.s < 500, `an order with no list is a 4xx, not a crash (got ${r.s})`);
  r = await j('POST', '/api/admin/import', null, t2, '{"collections": "x"}'); ok(r.s >= 400 && r.s < 500, `an import with a bad shape is a 4xx (got ${r.s})`);
  r = await j('POST', '/api/admin/import', null, t2, '{"collections": null, "config": 5}'); ok(r.s >= 400 && r.s < 500, `an import with odd parts is a 4xx (got ${r.s})`);
  r = await j('POST', '/api/admin/probe', null, t2, '{"url": 5}'); ok(r.s === 400, 'a probe with a number is a 400');

  // Odd request lines do not take the server down and do not show internals.
  for (const p of ['/api/%', '/api/%zz', '/%E0%A4%A', '/api/library/track/%00', '/api/admin/%2e%2e/%2e%2e', '/api/fonts/..%2f..%2fserver.js', '/api/fonts/%2e%2e%2fserver.js', '/api/library/track/..%2f..%2f..%2fserver.js/backing', '/api/amritvela/audio/..%2f..%2fserver.js', '/api/kirtan-local/..%2fserver.js', '/api/sehaj/audio/..%2fserver.js', '//', '/api//', '/api/' + 'a'.repeat(9000)]) {
    const x = await rawGet(p);
    ok(x.s !== 0 && x.s < 500 && !/node_modules|server\.js:|at \w+ \(|C:\\|\/home\//.test(x.text) && !/require\(|http\.createServer/.test(x.text), `odd address ${p.slice(0, 50)} answers ${x.s} with nothing internal`);
  }
  r = await j('GET', '/api/version'); ok(r.s === 200, 'the server is still up after all of it');

  // A damaged data file is a fault inside the server: a plain 500, nothing of the file or its path in the answer.
  fs.writeFileSync(path.join(dir, 'sakhis.json'), '{"secret-looking text": ');
  r = await j('GET', '/api/sakhis');
  ok(r.s === 500 && !/secret-looking|Unexpected|JSON|position|sakhis\.json|ss-security/i.test(r.text), `a damaged data file answers a plain 500 (got ${r.s} ${r.text.slice(0, 100)})`);
  ok(/GET \/api\/sakhis failed/.test(logs), 'the details of the fault go to the server log');
  r = await j('GET', '/api/version'); ok(r.s === 200, 'the server is still up after the fault');

  // A fault inside the accounts module (here: a file named "progress" where its folder should be) is a plain 500 too.
  // accounts.js caught its own errors and showed e.message, which named the data folder.
  {
    const cfg = (await j('GET', '/api/admin/config', null, t2)).j;
    await j('PUT', '/api/admin/config', { ...cfg, feat_accounts: 'on', feat_points: 'on' }, t2);
    fs.writeFileSync(path.join(dir, 'progress'), 'not a folder');
    const su = await j('POST', '/api/account/signup', { username: 'fault-test', password: 'fault-test-password' });
    const sy = await j('POST', '/api/account/sync', { progress: {}, base: {} }, su.j.token);
    ok(su.s === 201 && sy.s === 500 && !/progress|ss-security|EEXIST|ENOTDIR|mkdir/i.test(sy.text), `a file error in Save my progress online answers a plain 500 (got ${sy.s} ${sy.text.slice(0, 100)})`);
    ok(/\/api\/account\/sync failed/.test(logs), 'its details go to the server log');
  }

  srv.kill();
  if (fail) { console.error('SECURITY TESTS FAILED'); process.exit(1); }
  console.log('security tests passed');
})().catch((e) => { console.error(e); srv.kill(); process.exit(1); });
