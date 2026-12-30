// Job 110 (feat_web_offline): in a real browser, at 390 and 1280 px, with our backend and BaniDB answered by this script.
// On: the app opens again with no network, an offline banner shows, a blocked BaniDB says so in about 5 s with Try again.
// Off: no worker is registered and nothing changes. Run: npm run test:offline-web (SMOKE_DIR picks the work folder; PLAYER_SKIP_BUILD=1 reuses the build)
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WORK = resolve(process.env.SMOKE_DIR || join(tmpdir(), 'sangat-saathi-smoke'));
const WEB = join(WORK, 'web-offline');
const SHOTS = join(WORK, 'offline-shots');
const API = 'http://api.test';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
mkdirSync(SHOTS, { recursive: true });

if (!(process.env.PLAYER_SKIP_BUILD === '1' && existsSync(join(WEB, 'index.html')))) {
  execFileSync(`npx expo export --platform web --output-dir "${WEB}" --clear`, { stdio: 'inherit', shell: true, cwd: ROOT, env: { ...process.env, EXPO_PUBLIC_API_URL: API } });
}
const req = createRequire(join(WORK, 'tools', 'package.json'));
process.env.PLAYWRIGHT_BROWSERS_PATH = join(WORK, 'browsers');
const pw = await import(pathToFileURL(req.resolve('playwright')).href);
const { chromium } = pw.chromium ? pw : pw.default;

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.ttf': 'font/ttf', '.svg': 'image/svg+xml' };
const server = createServer((q, res) => {
  const p = decodeURIComponent(q.url.split('?')[0]);
  let f = join(WEB, p);
  if (!f.startsWith(WEB) || !existsSync(f) || statSync(f).isDirectory()) f = join(WEB, 'index.html');
  res.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' });
  res.end(readFileSync(f));
});
await new Promise((ok) => server.listen(0, 'localhost', ok));
const origin = `http://localhost:${server.address().port}`;
const browser = await chromium.launch();

const LINE = (id, g, en) => ({ verseId: id, verse: { unicode: g }, translation: { en: { bdb: en } }, transliteration: { en: 'x' }, pageNo: 1 });
const HUKAM = { date: { gregorian: { year: 2099, month: 1, date: 1 } }, shabadIds: [1], shabads: [{ shabadInfo: { pageNo: 12 }, verses: [LINE(1, 'ਸਤਿ ਨਾਮੁ ਕਰਤਾ ਪੁਰਖੁ', 'True Name, Creator')] }] };
let failures = 0;

async function check(name, { on, width, banidb = 'ok' }, fn) {
  const context = await browser.newContext({ viewport: { width, height: 800 }, serviceWorkers: 'allow' });
  const errors = [];
  await context.route('**/*', async (r) => {
    const u = r.request().url();
    const send = (status, body) => r.fulfill({ status, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(body) });
    if (u.startsWith(origin)) return r.continue();
    if (u.startsWith('https://api.banidb.com/v2')) { if (banidb === 'hang') return; return send(200, HUKAM); }
    if (u.startsWith(API + '/api/content')) return send(200, { version: 1, config: { feat_web_offline: on ? 'on' : 'off', feat_onboarding: 'off' } });
    return u.startsWith(API) ? send(404, {}) : r.abort();
  });
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  const text = () => page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
  const see = (t, timeout = 20000) => page.waitForFunction((s) => document.body.innerText.includes(s), t, { timeout });
  try { await fn({ page, context, text, see }); assert.deepEqual(errors, [], 'no page errors'); console.log(`ok  : ${name} (${width}px)`); }
  catch (e) { failures++; console.log(`FAIL: ${name} (${width}px)\n        ${e.message.split('\n')[0]}\n        on screen: ${(await text().catch(() => '')).slice(0, 200)}`); }
  await context.close();
}

const BANNER = 'You are offline.';
for (const width of [390, 1280]) {
  await check('on: the app opens with no network, with an offline banner and the saved Hukamnama', { on: true, width }, async ({ page, context, text, see }) => {
    await page.goto(origin + '/hukamnama');
    await see('ਸਤਿ ਨਾਮੁ');
    await page.waitForFunction(async () => !!(await navigator.serviceWorker.getRegistration())?.active && !!(await (await caches.open('ss-shell-v1')).match('/')), null, { timeout: 15000 });
    assert.ok(!(await text()).includes(BANNER), 'no banner while online');
    await page.reload();
    await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 15000 });
    await see('ਸਤਿ ਨਾਮੁ');
    await page.waitForLoadState('networkidle'); // this visit's fonts and parts of the app have come in before the network goes
    await context.setOffline(true);
    await page.reload();
    await see(BANNER);
    await see('ਸਤਿ ਨਾਮੁ'); // the app's own saved copy
    await page.screenshot({ path: join(SHOTS, `offline-${width}.png`) });
    await context.setOffline(false);
    await page.waitForFunction((b) => !document.body.innerText.includes(b), BANNER, { timeout: 10000 });
  });
  await check('on: a blocked BaniDB says so in about 5 seconds, with Try again', { on: true, width, banidb: 'hang' }, async ({ page, see }) => {
    const t0 = Date.now();
    await page.goto(origin + '/hukamnama');
    await see('This is taking too long.', 9000);
    assert.ok(Date.now() - t0 < 9000);
    await page.getByRole('button', { name: 'Try again' }).waitFor({ timeout: 3000 });
    await page.screenshot({ path: join(SHOTS, `slow-${width}.png`) });
  });
  await check('off: no worker, no banner, as before', { on: false, width }, async ({ page, context, text, see }) => {
    await page.goto(origin + '/hukamnama');
    await see('ਸਤਿ ਨਾਮੁ');
    await wait(1500);
    assert.equal(await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length), 0);
    assert.equal(await page.evaluate(() => caches.has('ss-shell-v1')), false);
    await context.setOffline(true);
    await page.evaluate(() => window.dispatchEvent(new Event('offline')));
    await wait(500);
    assert.ok(!(await text()).includes(BANNER));
  });
}
await browser.close(); server.close();
if (failures) { console.log(`${failures} failed`); process.exit(1); }
console.log('offline web: all passed');
