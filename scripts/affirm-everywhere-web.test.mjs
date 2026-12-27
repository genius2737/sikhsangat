// Job 88: background affirmations on every screen, in the web build at phone (390) and desktop (1280) width.
// Backend answered by this script. Run: npm run test:affirm-everywhere-web   (PLAYER_SKIP_BUILD=1 reuses the build in SMOKE_DIR/web-player)
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WORK = resolve(process.env.SMOKE_DIR || join(tmpdir(), 'sangat-saathi-smoke'));
const WEB = join(WORK, 'web-player');
const API = 'http://api.test';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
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
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();

const LINES = ['I am calm and steady', 'I am thankful for today', 'I can take one small step'];
const KEY = 'sangat-saathi:affirm-everywhere:v1';
const ON = { on: true, noticeAccepted: true, speed: 'quick' };
let failures = 0;
async function check(name, { width = 390, flag = 'on', prefs = null }, fn) {
  const context = await browser.newContext({ viewport: { width, height: width > 600 ? 800 : 780 }, serviceWorkers: 'block' });
  const errors = [];
  await context.route('**/*', (r) => {
    const u = r.request().url();
    if (u.startsWith(origin)) return r.continue();
    if (u.startsWith(API + '/api/content')) {
      return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' },
        body: JSON.stringify({ version: 1, config: { feat_affirm_everywhere: flag, feat_onboarding: 'off' }, affirm_lines: LINES.map((text, i) => ({ id: 'a' + i, text, category: 'calm' })) }) });
    }
    return r.abort();
  });
  if (prefs) await context.addInitScript(([k, v]) => { try { localStorage.setItem(k, v); } catch {} }, [KEY, JSON.stringify(prefs)]);
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) errors.push(m.text()); });
  // Watches the page for `ms`: the highest opacity a line reached, and when each line first showed.
  const watch = (ms) => page.evaluate(([lines, ms]) => new Promise((done) => {
    const t0 = performance.now(); let max = 0; const seen = []; let cur = null; const info = { pe: '', ah: '', hit: null };
    const iv = setInterval(() => {
      const el = [...document.querySelectorAll('div,span')].find((e) => e.children.length === 0 && lines.includes(e.textContent.trim()));
      if (el) {
        const o = parseFloat(getComputedStyle(el).opacity); max = Math.max(max, o);
        if (cur !== el.textContent) { cur = el.textContent; seen.push(Math.round(performance.now() - t0)); }
        info.pe = getComputedStyle(el).pointerEvents; info.ah = el.getAttribute('aria-hidden');
        const r = el.getBoundingClientRect();
        info.hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === el;
      } else cur = null;
      if (performance.now() - t0 > ms) { clearInterval(iv); done({ max, seen, ...info }); }
    }, 50);
  }), [LINES, ms]);
  try { await fn({ page, watch, errors }); assert.deepEqual(errors, [], 'console errors: ' + errors.join(' | ')); console.log(`ok  : ${name}`); }
  catch (e) { failures++; console.log(`FAIL: ${name}\n        ${e.message.split('\n')[0]}`); }
  await context.close();
}

for (const width of [390, 1280]) {
  await check(`${width}px: off by default, nothing is drawn even with the feature switch on`, { width }, async ({ page, watch }) => {
    await page.goto(origin + '/more');
    const w = await watch(7000);
    assert.equal(w.seen.length, 0);
  });
  await check(`${width}px: switch on and notice accepted: faint line, soft, never takes a tap, hidden from screen readers`, { width, prefs: ON }, async ({ page, watch }) => {
    await page.goto(origin + '/more');
    const w = await watch(14000);
    assert.ok(w.seen.length >= 1, 'a line showed');
    assert.ok(w.max > 0 && w.max <= 0.22, 'opacity ' + w.max);
    assert.equal(w.pe, 'none');
    assert.equal(w.ah, 'true');
    assert.equal(w.hit, false, 'a tap on the word goes to what is underneath');
    for (let i = 1; i < w.seen.length; i++) assert.ok(w.seen[i] - w.seen[i - 1] >= 500);
  });
  await check(`${width}px: never over Gurbani reading`, { width, prefs: ON }, async ({ page, watch }) => {
    await page.goto(origin + '/sggs');
    const w = await watch(10000);
    assert.equal(w.seen.length, 0);
  });
  await check(`${width}px: feature switch off hides it even when the person had it on`, { width, flag: 'off', prefs: ON }, async ({ page, watch }) => {
    await page.goto(origin + '/more');
    assert.equal((await watch(7000)).seen.length, 0);
  });
}
await check('settings: turn on needs the notice, then shows pause and per-screen choices', { width: 390 }, async ({ page }) => {
  await page.goto(origin + '/affirmations/background');
  await page.getByText('Show positive affirmations').waitFor({ timeout: 20000 });
  await page.getByRole('switch', { name: /Show positive affirmations/ }).click();
  await page.getByText('Before you start: moving words').waitFor();
  assert.equal(await page.getByRole('switch', { name: /Show positive affirmations/ }).getAttribute('aria-checked'), 'false');
  await page.getByRole('button', { name: 'I understand, start' }).click();
  assert.equal(await page.getByRole('switch', { name: /Show positive affirmations/ }).getAttribute('aria-checked'), 'true');
  await page.getByText('Pause affirmations').waitFor();
  await page.getByRole('button', { name: 'Where the words show' }).click();
  await page.getByText('Do not show on these screens').waitFor();
  const sw = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.ok(sw <= 0, 'no sideways scroll');
});
await browser.close();
server.close();
console.log(failures ? `${failures} affirm-everywhere web checks failed` : 'affirm-everywhere-web: all passed');
process.exit(failures ? 1 : 0);
