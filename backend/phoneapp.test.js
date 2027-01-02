// The Android app from our own address (backend/phoneapp.js). Run: node backend/phoneapp.test.js
const assert = require('node:assert/strict');
const fs = require('fs'), os = require('os'), path = require('path');
const { spawn } = require('child_process');
const data = fs.mkdtempSync(path.join(os.tmpdir(), 'phoneapp-')), dir = path.join(data, 'phone-app');
const port = require('./testport').pickPort(5700, 200), base = `http://127.0.0.1:${port}/api/app`;
const server = spawn(process.execPath, [path.join(__dirname, 'server.js')], { env: { ...process.env, PORT: String(port), DATA_DIR: data, ADMIN_PASSWORD: 'test-password-1', HUKAMNAMA_SCHEDULER: 'off' }, stdio: 'ignore' });
let failed = null;
(async () => {
  for (let i = 0; i < 100; i++) { try { await fetch(`http://127.0.0.1:${port}/api/version`); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
  assert.equal((await fetch(base)).status, 404, 'no page without the file'); assert.equal((await fetch(`${base}/version`)).status, 404, 'and no version');
  fs.mkdirSync(dir); fs.writeFileSync(path.join(dir, 'Sangat-Saathi.apk'), '0123456789'); fs.writeFileSync(path.join(dir, 'version.txt'), '\uFEFF1.0.18\r\n'); fs.writeFileSync(path.join(dir, 'other.txt'), 'x');
  const page = await fetch(base), html = await page.text();
  assert.equal(page.status, 200); assert.match(page.headers.get('content-type'), /text\/html/); assert.match(html, /version 1\.0\.18/); assert.match(html, /href="\/api\/app\/Sangat-Saathi\.apk"/); assert.match(html, /lang="pa"/); assert.match(html, /lang="hi"/);
  // The app asks which one is given out, and tells the person when theirs is older (src/updates/appFile.ts).
  const which = await fetch(`${base}/version`); assert.equal(which.headers.get('cache-control'), 'no-store'); assert.deepEqual(await which.json(), { version: '1.0.18', bytes: 10 });
  const get = await fetch(`${base}/Sangat-Saathi.apk`);
  assert.equal(get.headers.get('content-type'), 'application/vnd.android.package-archive', 'the phone is told that this is an app');
  assert.equal(get.headers.get('content-disposition'), 'attachment; filename="Sangat-Saathi.apk"'); assert.equal(get.headers.get('content-length'), '10'); assert.equal(await get.text(), '0123456789');
  const part = await fetch(`${base}/Sangat-Saathi.apk`, { headers: { Range: 'bytes=7-' } });
  assert.equal(part.status, 206); assert.equal(await part.text(), '789');
  assert.equal((await fetch(`${base}/Sangat-Saathi.apk`, { method: 'HEAD' })).status, 200);
  for (const bad of ['other.txt', 'version.txt', '..%2Fconfig.json']) assert.equal((await fetch(`${base}/${bad}`)).status, 404, bad);
  const admin = `http://127.0.0.1:${port}/api/admin`, door = await fetch(`${admin}/phone-app`); assert.equal(door.status, 401, 'the dashboard\'s own page of it needs the sign-in');
  const token = (await (await fetch(`${admin}/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: 'test-password-1' }) })).json()).token;
  const seen = await (await fetch(`${admin}/phone-app`, { headers: { Authorization: `Bearer ${token}` } })).json(); assert.equal(seen.file.version, '1.0.18'); assert.equal(seen.file.bytes, 10); assert.deepEqual(seen.updates, []);
  fs.writeFileSync(path.join(dir, 'version.txt'), '<b>x</b>'); assert.equal((await fetch(`${base}/version`)).status, 404, 'a version nobody can read is not told'); assert.doesNotMatch(await (await fetch(base)).text(), /<b>x/);
  assert.match(fs.readFileSync(path.join(__dirname, '../public/app-sw.js'), 'utf8'), /req\.mode === 'navigate' && url\.pathname\.startsWith\('\/api\/'\)\) return;/, 'the website never keeps the page or the file as its own start page');
  console.log('phone app: all passed');
})().catch((e) => { failed = e; }).finally(() => { server.kill(); server.on('exit', () => { fs.rmSync(data, { recursive: true, force: true }); if (failed) { console.error(failed); process.exit(1); } }); });
