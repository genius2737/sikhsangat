// The dashboard's lists show every stored row (job 64). The app's own addresses leave out hidden and in-review rows and
// the sakhis' unapproved Punjabi and Hindi text, so the dashboard must never read its lists from them: rows could not
// be seen or shown again, reordering failed, and saving a sakhi could drop its Punjabi and Hindi.
// Run: node adminlists.test.js (part of npm test).
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const { pickPort } = require('./testport');

const admin = fs.readFileSync(path.join(__dirname, 'admin.html'), 'utf8');
const PORT = pickPort(46000, 900);
const base = `http://127.0.0.1:${PORT}`;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-adminlists-'));
let n = 0;
const test = async (name, fn) => { await fn(); n++; console.log('ok  :', name); };

(async () => {
  const server = spawn(process.execPath, [path.join(__dirname, 'server.js')], { env: { ...process.env, PORT: String(PORT), DATA_DIR: dir, ADMIN_PASSWORD: 'test-only', HUKAMNAMA_SCHEDULER: 'off' }, stdio: 'ignore' });
  try {
    for (let i = 0; ; i++) { try { await fetch(`${base}/api/version`); break; } catch (e) { if (i > 100) throw e; await new Promise((r) => setTimeout(r, 100)); } }
    const login = await (await fetch(`${base}/api/admin/login`, { method: 'POST', body: JSON.stringify({ password: 'test-only' }) })).json();
    const get = async (p) => (await fetch(base + p, { headers: { authorization: `Bearer ${login.token}` } })).json();
    const stored = (await get('/api/admin/export')).collections;

    await test('the dashboard reads every list from its own address', () => {
      assert.match(admin, /const listUrl = \(k\) => '\/admin\/' \+ k;/);
    });
    await test('that address has every stored row of every list', async () => {
      for (const [c, rows] of Object.entries(stored)) assert.strictEqual((await get(`/api/admin/${c}`)).length, rows.length, c);
    });
    await test('the sakhis keep their Punjabi and Hindi text there, though the app gets less', async () => {
      const mine = await get('/api/admin/sakhis');
      const app = await get('/api/sakhis');
      assert.ok(mine.some((s) => s.titlePa && s.titleHi));
      assert.ok(app.length < mine.length && !app.some((s) => s.titlePa));
    });
    await test('App settings and Feature check have a search box behind Admin search; review switches have their own card', () => {
      assert.match(admin, /const findBox = \(id, label\) => \(searchOn\(\) \?/);
      for (const id of ['cfgFind', 'fcFind']) { assert.ok(admin.includes(`findBox('${id}'`)); assert.ok(admin.includes(`wireFind('${id}'`)); }
      assert.match(admin, /<h2>Waiting for review<\/h2>/);
    });
    console.log(`${n} dashboard list tests passed`);
  } finally { server.kill(); }
})().catch((e) => { console.error(e); process.exit(1); });
