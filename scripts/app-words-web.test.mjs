#!/usr/bin/env node
// App words from end to end: a word is changed in the dashboard (a real backend in a temp folder) and seen in the built web
// app: a tab, a bani, a Granth, a Punjabi word, live while the app is open, and from the saved copy with the server away.
// Run: npm run test:app-words-web   (SMOKE_SKIP_BUILD=1 reuses the build in SMOKE_DIR/web-app-words)
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { createServer, request } from 'node:http';
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { openMenuOnUse } from '../backend/adminmenu.helper.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WORK = resolve(process.env.SMOKE_DIR || join(tmpdir(), 'sangat-saathi-smoke'));
const WEB = join(WORK, 'web-app-words'), SHOTS = process.env.SHOTS_DIR || '';
if (!(process.env.SMOKE_SKIP_BUILD === '1' && existsSync(join(WEB, 'index.html')))) {
  execFileSync(`npx expo export --platform web --output-dir "${WEB}"`, { stdio: 'inherit', shell: true, cwd: ROOT, env: { ...process.env, EXPO_PUBLIC_API_URL: 'page-origin' } });
}
const req = createRequire(join(WORK, 'tools', 'package.json'));
process.env.PLAYWRIGHT_BROWSERS_PATH = join(WORK, 'browsers');
const pw = await import(pathToFileURL(req.resolve('playwright')).href), { chromium } = pw.chromium ? pw : pw.default;
const { pickPort } = createRequire(import.meta.url)('../backend/testport.js');

const dir = mkdtempSync(join(tmpdir(), 'ss-words-web-')), port = pickPort(5900, 90), PW = 'testpw-words-web';
const srv = spawn(process.execPath, ['server.js'], { cwd: join(ROOT, 'backend'), env: { ...process.env, PORT: String(port), DATA_DIR: dir, ADMIN_PASSWORD: PW }, stdio: 'ignore' });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.ttf': 'font/ttf', '.svg': 'image/svg+xml' };
let away = false; // the server cannot be reached
const web = createServer((q, res) => {
  const p = decodeURIComponent(q.url.split('?')[0]);
  if (/^\/(api|admin)(\/|$)/.test(p)) {
    if (away) { q.socket.destroy(); return; }
    const r = request({ host: '127.0.0.1', port, path: q.url, method: q.method, headers: q.headers }, (a) => { res.writeHead(a.statusCode, a.headers); a.pipe(res); });
    r.on('error', () => { res.writeHead(502); res.end(); }); q.pipe(r); return;
  }
  let f = join(WEB, p);
  if (!f.startsWith(WEB) || !existsSync(f) || statSync(f).isDirectory()) f = join(WEB, 'index.html');
  res.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' }); res.end(readFileSync(f));
});
await new Promise((ok) => web.listen(0, '127.0.0.1', ok));
const origin = `http://127.0.0.1:${web.address().port}`;
for (let i = 0; i < 100; i++) { try { if ((await fetch(`http://127.0.0.1:${port}/api/version`)).ok) break; } catch { /* starting */ } await new Promise((r) => setTimeout(r, 100)); }

const browser = await chromium.launch(), errors = [];
const open = async (o, saved) => {
  const c = await browser.newContext({ serviceWorkers: 'block', ...o });
  await c.route('**/*', (r) => (r.request().url().startsWith(origin) ? r.continue() : r.abort())); // nothing outside is asked
  if (saved) await c.addInitScript((s) => { if (!localStorage.getItem('sangat-saathi:onboarding:v1')) localStorage.setItem('sangat-saathi:onboarding:v1', s); }, JSON.stringify(saved));
  const p = await c.newPage();
  p.on('pageerror', (e) => errors.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|net::ERR|409|400/.test(m.text())) errors.push(m.text()); });
  return p;
};
const shot = (p, name) => (SHOTS ? p.screenshot({ path: join(SHOTS, `${name}.png`) }) : null);
const shows = (p, text, exact = true) => p.getByText(text, { exact }).filter({ visible: true }).first().waitFor({ timeout: 15000 });
const never = async (p, text) => assert.equal(await p.getByText(text, { exact: true }).filter({ visible: true }).count(), 0, `"${text}" is still shown`);
const ok = (m) => console.log('ok  :', m);
let failed = false;
try {
  // Search is a switch of its own: on for this check.
  const post = async (m, path, body, t) => (await fetch(`http://127.0.0.1:${port}/api/admin/${path}`, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: `Bearer ${t}` } : {}) }, body: body && JSON.stringify(body) })).json();
  const tok = (await post('POST', 'login', { password: PW })).token, was = (await post('GET', 'config', null, tok)).feat_search;
  if (was !== 'on') await post('PUT', 'config', { changes: { feat_search: 'on' }, was: { feat_search: was } }, tok);
  // ---------- the app before ----------
  const app = await open({ viewport: { width: 390, height: 800 } });
  await app.clock.install();
  await app.goto(origin + '/nitnem'); await shows(app, 'Japji Sahib'); await shows(app, 'Simran');

  // ---------- the dashboard ----------
  const admin = openMenuOnUse(await open({ viewport: { width: 1280, height: 900 } }));
  await admin.goto(origin + '/admin'); await admin.fill('#pw', PW); await admin.click('#loginBtn'); await admin.waitForSelector('#main h1');
  await admin.click('#navWords'); await admin.waitForSelector('#wdList .fb-item'); await shot(admin, 'words-1280');
  const item = (key) => admin.locator('#wdList .fb-item').filter({ has: admin.getByRole('button', { name: `Edit: ${key}`, exact: true }) }).first();
  async function change(find, words, shown = find) {
    await admin.fill('#wdQ', find); await admin.waitForFunction((q) => WD.q === q && document.querySelector('#wdList .fb-item, #wdList .empty'), find); await admin.waitForLoadState('networkidle');
    const row = item(shown); await row.getByRole('button', { name: `Edit: ${shown}`, exact: true }).click();
    for (const [l, w] of Object.entries(words)) await row.locator(`[data-l="${l}"]`).fill(w);
    return row;
  }
  const save = async (row) => { await row.locator('[data-save]').click(); };
  const until = (fn) => admin.waitForFunction(fn);
  await save(await change('Simran', { en: 'Naam Simran', pa: 'ਨਾਮ ਸਿਮਰਨ' }));
  await until(() => document.querySelector('#wdList .fb-tag.new')); assert.match(await admin.locator('#wdList .fb-item').first().innerText(), /Naam Simran[\s\S]*Original:\s*Simran/); await shot(admin, 'words-changed');
  assert.equal(await admin.evaluate(() => document.activeElement.dataset.wd), 'edit', 'the focus is back on Edit');
  await save(await change('Japji Sahib', { en: 'Japji Sahib (morning)' })); await until(() => /2 changed/.test(document.querySelector('#wdChanged').textContent));
  await save(await change('Sri Guru Granth Sahib Ji', { en: 'Dhan Sri Guru Granth Sahib Ji' })); await until(() => /3 changed/.test(document.querySelector('#wdChanged').textContent));
  ok('dashboard: a tab, a bani and a Granth found, changed and saved, the original beside each');

  // ---------- the app, open all the while ----------
  await app.clock.fastForward('06:00'); await shows(app, 'Naam Simran'); await shows(app, 'Japji Sahib (morning)'); await never(app, 'Simran'); await shot(app, 'app-nitnem');
  ok('the open app takes the new words at its next refresh, with no reload');
  await app.goto(origin + '/granths'); await shows(app, 'Dhan Sri Guru Granth Sahib Ji'); await shot(app, 'app-granths');
  await app.goto(origin + '/bani/2?title=Japji%20Sahib'); await app.waitForFunction(() => document.body.innerText.includes('Japji Sahib (morning)'));
  await app.goto(origin + '/search'); await shot(app, 'app-search'); const box = app.getByRole('searchbox').or(app.locator('input')).first();
  for (const q of ['japji', 'morning']) { await box.fill(q); await shows(app, 'Japji Sahib (morning)'); }
  ok('Granths, an old link to the bani, and Search by the old and the new name');
  const pa = await open({ viewport: { width: 390, height: 800 } }, { done: true, lang: 'pa', permissions: [] });
  await pa.goto(origin + '/nitnem'); await shows(pa, 'ਨਾਮ ਸਿਮਰਨ'); ok('the app in Punjabi has the Punjabi word');

  away = true; await app.goto(origin + '/nitnem'); await shows(app, 'Naam Simran'); await shows(app, 'Japji Sahib (morning)'); away = false;
  ok('the saved copy keeps the words with the server away');

  // ---------- what is refused, and a clash ----------
  await admin.setViewportSize({ width: 390, height: 800 });
  let row = await change('Ang {n}', { en: 'Page' }); await save(row); await row.locator('.ferr', { hasText: '{n} is missing' }).waitFor(); await shot(admin, 'words-390-error');
  assert.equal(await row.locator('[data-l="en"]').getAttribute('aria-invalid'), 'true');
  assert.ok(await admin.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'nothing runs off the side at 390 px');
  await row.locator('[data-l="en"]').press('Escape'); assert.equal(await row.locator('.wd-form').isHidden(), true);
  row = await change('Home', { en: 'Main page' });
  await admin.evaluate(() => fetch('/api/admin/words', { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: JSON.stringify({ key: 'Home', en: 'Start page' }) }));
  await save(row); await row.locator('.ferr', { hasText: 'Somebody else changed this word' }).waitFor(); assert.match(await row.innerText(), /Start page/); await shot(admin, 'words-390-clash');
  await save(row); await until(() => /4 changed/.test(document.querySelector('#wdChanged').textContent));
  ok('a missing {n} and somebody else\'s change are said, at 390 px');

  // ---------- back, Undo, Punjabi ----------
  await admin.fill('#wdQ', ''); await admin.check('#wdOnly'); await until(() => document.querySelectorAll('#wdList .fb-item').length === 4); await shot(admin, 'words-390');
  await admin.getByRole('button', { name: 'Back to the original: Naam Simran' }).click(); await shot(admin, 'words-390-back'); await admin.click('#askYes'); await until(() => document.querySelectorAll('#wdList .fb-item').length === 3);
  await app.goto(origin + '/nitnem'); await shows(app, 'Simran'); await never(app, 'Naam Simran');
  await admin.click('#undoBtn'); await until(() => document.querySelectorAll('#wdList .fb-item').length === 4);
  await app.goto(origin + '/nitnem'); await shows(app, 'Naam Simran');
  ok('Back to the original, and Undo');
  await admin.evaluate(() => document.querySelector('#navLang').click()); await until(() => document.querySelector('#main h1').textContent === 'ਐਪ ਦੇ ਸ਼ਬਦ');
  assert.ok((await admin.locator('#wdList').innerText()).includes('Main page'), 'the owner\'s words are not turned into Punjabi'); await shot(admin, 'words-390-pa');
  ok('the page in Punjabi');
  assert.deepEqual(errors, [], 'no error on any page');
} catch (e) { failed = true; console.error('FAIL:', e.message); } finally {
  await browser.close(); web.close(); srv.kill(); await new Promise((r) => setTimeout(r, 300)); try { rmSync(dir, { recursive: true, force: true }); } catch { /* Windows may still hold it */ }
}
console.log(failed ? '\napp words in the browser: FAILED' : '\napp words in the browser: all tests passed');
process.exit(failed ? 1 : 0);
