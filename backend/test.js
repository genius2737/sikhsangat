// Smoke test: starts the server on a temp dir and exercises the main endpoints. Run: npm test
const { spawn } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-'));
const port = 4500 + Math.floor(Math.random() * 400);
const base = `http://localhost:${port}`;
const srv = spawn('node', ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw' }, stdio: 'ignore' });
const j = async (m, p, b, t) => { const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: b ? JSON.stringify(b) : undefined }); return { s: r.status, j: await r.json().catch(() => ({})) }; };
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); }; let fail = false;
(async () => {
  await new Promise((r) => setTimeout(r, 1200));
  let r = await j('GET', '/api/content'); ok(r.s === 200 && r.j.config.feat_listen === 'off' && r.j.config.feat_hukamnama === 'on', 'content served with MVP flags');
  r = await j('POST', '/api/admin/sakhis', { title: 'x', body: 'y' }); ok(r.s === 401, 'admin write needs auth');
  r = await j('POST', '/api/admin/login', { password: 'bad' }); ok(r.s === 401, 'wrong password rejected');
  r = await j('POST', '/api/admin/login', { password: 'testpw' }); const t = r.j.token; ok(!!t, 'login works');
  r = await j('POST', '/api/admin/sakhis', { title: 'T', body: 'B' }, t); ok(r.s === 201, 'create'); const id = r.j.id;
  r = await j('POST', '/api/admin/sakhis', { title: '' }, t); ok(r.s === 400, 'validation rejects empty title');
  r = await j('PUT', '/api/admin/sakhis/' + id, { title: 'T2', body: 'B' }, t); ok(r.s === 200 && r.j.title === 'T2', 'update');
  r = await j('PUT', '/api/admin/config', { feat_listen: 'on' }, t); ok(r.s === 200 && r.j.feat_listen === 'on', 'toggle feature');
  r = await j('GET', '/api/content'); ok(r.j.config.feat_listen === 'on' && r.j.sakhis.some((s) => s.id === id), 'changes visible to app');
  r = await j('DELETE', '/api/admin/sakhis/' + id, null, t); ok(r.s === 200, 'delete');
  srv.kill(); fs.rmSync(dir, { recursive: true, force: true }); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); srv.kill(); process.exit(1); });
