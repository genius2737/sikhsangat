// Test for /api/content/start, the short answer a first opening draws with (src/content.tsx). Run: node contentstart.test.js
const assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path'), { spawn } = require('child_process');
const port = require('./testport').pickPort(6400, 200), base = `http://127.0.0.1:${port}`, dir = fs.mkdtempSync(path.join(os.tmpdir(), 'start-')), PW = 'test-password-1';
const kid = spawn(process.execPath, ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: String(port), DATA_DIR: dir, ADMIN_PASSWORD: PW, HUKAMNAMA_SCHEDULER: 'off' }, stdio: 'ignore' });
const get = async (p, h = {}) => { const r = await fetch(base + p, { headers: h }); return { s: r.status, h: r.headers, t: await r.text() }; };
(async () => {
  for (let i = 0; i < 150; i++) { try { if ((await fetch(base + '/api/version')).ok) break; } catch { /* not up yet */ } await new Promise((r) => setTimeout(r, 100)); }
  const whole = JSON.parse((await get('/api/content')).t), a = await get('/api/content/start'), start = JSON.parse(a.t);
  assert.equal(a.s, 200); assert.equal(a.h.get('cache-control'), 'no-cache'); assert.ok(a.h.get('etag'));
  for (const k of Object.keys(start)) assert.deepEqual(start[k], whole[k], `${k} is the same in both answers`);
  assert.deepEqual(Object.keys(whole).filter((k) => !Array.isArray(whole[k])).filter((k) => !(k in start)), [], 'all but the lists');
  assert.ok(start.config && Array.isArray(start.announcements) && !('sakhis' in start) && 'sakhis' in whole);
  assert.ok(a.t.length < 12_000, `it stays short: ${a.t.length}`);
  console.log('ok  : the settings and the notes on Home, the same as in the whole answer, without the long lists');
  assert.equal((await get('/api/content/start', { 'if-none-match': a.h.get('etag') })).s, 304);
  // A change in the dashboard is in it at once.
  const { token } = await (await fetch(base + '/api/admin/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: PW }) })).json();
  const auth = { 'content-type': 'application/json', authorization: 'Bearer ' + token }, config = JSON.parse((await get('/api/admin/config', auth)).t);
  const r = await fetch(base + '/api/admin/config', { method: 'PUT', headers: auth, body: JSON.stringify({ ...config, feat_calendar: start.config.feat_calendar === 'on' ? 'off' : 'on' }) });
  if (r.ok) { assert.notEqual(JSON.parse((await get('/api/content/start')).t).config.feat_calendar, start.config.feat_calendar); console.log('ok  : a switch changed in the dashboard is in the next answer'); }
  else { console.error('config:', r.status, await r.text()); process.exitCode = 1; }
})().catch((e) => { console.error(e); process.exitCode = 1; }).finally(() => { kid.kill(); setTimeout(() => fs.rmSync(dir, { recursive: true, force: true }), 200); });
