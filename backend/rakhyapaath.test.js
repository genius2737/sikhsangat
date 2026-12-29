// Sankat Mochan Shabad: the paath recordings (server.js /api/rakhya/paath, docs/RAKHYA.md): only the listed names, with seeking.
const { spawn } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path');
const assert = require('node:assert/strict');
const { rows } = require('../src/data/sankat_mochan.json');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rakhyapaath-'));
const data = path.join(tmp, 'data'), dir = path.join(data, 'sankat-paath');
fs.mkdirSync(dir, { recursive: true });
const NAME = rows.find((r) => r.id === 'r4').a[0];
fs.writeFileSync(path.join(dir, NAME), '0123456789');
const LINE = rows.find((r) => r.id === 'p3').k[0];
fs.writeFileSync(path.join(dir, LINE), 'kirtan');
fs.writeFileSync(path.join(dir, 'secret.mp3'), 'not listed');
const PORT = 4900 + Math.floor(Math.random() * 90), base = `http://127.0.0.1:${PORT}`, url = (n) => `${base}/api/rakhya/paath/${n}`;
const server = spawn(process.execPath, [path.join(__dirname, 'server.js')], {
  env: { ...process.env, PORT: String(PORT), DATA_DIR: data, RAKHYA_PAATH_DIR: '', ADMIN_PASSWORD: 'test-password-1', HUKAMNAMA_SCHEDULER: 'off' }, stdio: 'ignore',
});
let failed = null;
(async () => {
  for (let i = 0; i < 100; i++) { try { await fetch(`${base}/api/content`); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
  const all = await fetch(url(NAME));
  assert.equal(all.status, 200); assert.equal(all.headers.get('content-type'), 'audio/mpeg'); assert.equal(await all.text(), '0123456789');
  assert.equal(await (await fetch(url(LINE))).text(), 'kirtan', 'the kirtan of one line');
  const part = await fetch(url(NAME), { headers: { Range: 'bytes=2-4' } });
  assert.equal(part.status, 206); assert.equal(await part.text(), '234');
  assert.equal((await fetch(url('secret.mp3'))).status, 404, 'a file that is not in the list');
  assert.equal((await fetch(url('..%2Fconfig.json'))).status, 404, 'nothing outside the folder');
  assert.equal((await fetch(url(rows.find((r) => r.id === 'j0').a[0]))).status, 404, 'listed, but not on this server');
  console.log('rakhya paath: all passed');
})().catch((e) => { failed = e; }).finally(() => {
  server.kill();
  server.on('exit', () => { fs.rmSync(tmp, { recursive: true, force: true }); if (failed) { console.error(failed); process.exit(1); } });
});
