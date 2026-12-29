// Job 120: background voice settings in the web build at phone (390) and desktop (1280) width (no sound is played here).
// Backend answered by this script. Run: npm run test:bg-voice-web   (PLAYER_SKIP_BUILD=1 reuses the build in SMOKE_DIR/web-player)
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
async function check(name, { width = 390, flag = 'on', edit = 'off', prefs = null }, fn) {
  const context = await browser.newContext({ viewport: { width, height: width > 600 ? 800 : 780 }, serviceWorkers: 'block', colorScheme: process.env.SCHEME || 'light' });
  const errors = [];
  await context.route('**/*', (r) => {
    const u = r.request().url();
    if (u.startsWith(origin)) return r.continue();
    if (u.startsWith(API + '/api/content')) {
      return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' },
        body: JSON.stringify({ version: 1, config: { feat_affirm_everywhere: 'on', feat_bg_voice: flag, feat_affirm_edit: edit, feat_onboarding: 'off' }, affirm_lines: LINES.map((text, i) => ({ id: 'a' + i, text, category: 'calm' })) }) });
    }
    return r.abort();
  });
  // SCHEME=dark turns on the app's own dark theme (a saved setting, not the browser's).
  if (process.env.SCHEME === 'dark') await context.addInitScript(() => { try { localStorage.setItem('sangat-saathi:v1', JSON.stringify({ settings: { dark: true } })); } catch {} });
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
  try { await fn({ page, watch, errors }); if (process.env.SHOTS) await page.screenshot({ path: join(process.env.SHOTS, `${process.env.SCHEME || 'light'}-${width}-${name.replace(/[^a-z]+/gi, '-').slice(0, 30)}.png`) }); assert.deepEqual(errors, [], 'console errors: ' + errors.join(' | ')); console.log(`ok  : ${name}`); }
  catch (e) { failures++; console.log(`FAIL: ${name}\n        ${e.message.split('\n')[0]}`); }
  await context.close();
}

const SECTIONS = ['Start', 'Affirmations', 'Position', 'Font and colour', 'How often', 'Voice', 'How loud', 'Help', 'Run all day'];
await check('feature switch off: the screen says it is switched off', { width: 390, flag: 'off' }, async ({ page }) => {
  await page.goto(origin + '/affirmations/voice');
  await page.getByText('Background voice is switched off.').waitFor({ timeout: 20000 });
});
await check('390px: list of sections, Start asks for the notice, status card, Stop ends it', { width: 390 }, async ({ page }) => {
  await page.goto(origin + '/affirmations/voice');
  await page.getByRole('button', { name: 'How often' }).waitFor({ timeout: 20000 });
  for (const n of SECTIONS) await page.getByRole('button', { name: n, exact: true }).waitFor();
  await page.getByRole('button', { name: 'How often', exact: true }).click();
  await page.getByText('360 per hour').waitFor();
  await page.getByRole('button', { name: 'Back to sections' }).click();
  await page.getByRole('button', { name: 'Start', exact: true }).click();
  // One On/Off switch took the place of the Start and Stop buttons (it is the same Off as in the Android notification).
  const sw1 = page.getByRole('switch', { name: /^Positive affirmations/ });
  await sw1.click();
  await page.getByText('Before you start: moving words').waitFor();
  assert.equal(await sw1.getAttribute('aria-checked'), 'false', 'on before the notice was accepted');
  await page.getByRole('button', { name: 'I understand, start' }).click();
  await page.getByText('Active: 3 lines, every 10 seconds, voice off').first().waitFor();
  assert.equal(await sw1.getAttribute('aria-checked'), 'true');
  await sw1.click();
  await page.getByText('Off: nothing shows and nothing runs.').waitFor();
  assert.equal(await page.getByText(/^Active:/).count(), 0);
  const sw = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.ok(sw <= 0, 'no sideways scroll');
});
await check('390px: a line can be unticked and the count follows', { width: 390 }, async ({ page }) => {
  await page.goto(origin + '/affirmations/voice');
  await page.getByRole('button', { name: 'Affirmations', exact: true }).click();
  await page.getByText('Selected: 3').waitFor({ timeout: 20000 });
  await page.getByRole('switch', { name: LINES[0] }).click();
  await page.getByText('Selected: 2').waitFor();
});
await check("390px: job 117's ready lists can be chosen, and the lines and count follow", { width: 390, edit: 'on' }, async ({ page }) => {
  await page.goto(origin + '/affirmations/voice');
  await page.getByRole('button', { name: 'Affirmations', exact: true }).click();
  await page.getByText('Selected: 3').waitFor({ timeout: 20000 });
  await page.getByRole('button', { name: /^Which words: / }).click();
  await page.getByRole('option', { name: /: Calm$/ }).click();
  await page.getByText(LINES[0]).waitFor({ state: 'detached' });
  assert.equal(await page.getByText('Selected: 3').count(), 0);
});
await check('390px: Run all day says honestly that a browser cannot run with the tab closed', { width: 390 }, async ({ page }) => {
  await page.goto(origin + '/affirmations/voice');
  await page.getByRole('button', { name: 'Run all day', exact: true }).click();
  await page.getByText(/cannot run in the background once the tab/).waitFor({ timeout: 20000 });
});
await check('1280px: side menu with every section; How loud: volumes never reach silence', { width: 1280 }, async ({ page }) => {
  await page.goto(origin + '/affirmations/voice');
  for (const n of SECTIONS) await page.getByRole('tab', { name: n, exact: true }).waitFor({ timeout: 20000 });
  await page.getByRole('tab', { name: 'How loud', exact: true }).click();
  await page.getByText('25%').first().waitFor();
  for (let i = 0; i < 8; i++) await page.getByRole('button', { name: /^Quieter: Voice volume/ }).click({ trial: false }).catch(() => {});
  await page.getByText('5%').first().waitFor();
  assert.equal(await page.getByRole('button', { name: /^Quieter: Voice volume/ }).isDisabled(), true);
});
for (const width of [390, 1280]) await check(width + 'px: everywhere settings with job 117 lists: size and faintness choices save inside the caps', { width, edit: 'on', prefs: ON }, async ({ page }) => {
  await page.goto(origin + '/affirmations/background');
  // More than two choices are a drop-down (src/affirmations/components.tsx Choice).
  const choose = async (label, option) => {
    await page.getByRole('button', { name: new RegExp(`^${label}: `) }).click({ timeout: 20000 });
    await page.getByRole('option', { name: option, exact: true }).click();
    await page.getByRole('button', { name: `${label}: ${option}`, exact: true }).waitFor();
  };
  await choose('Text size', 'Large');
  await choose('How faint', 'Clearer');
  await page.getByRole('button', { name: /^Where on the screen: / }).click();
  await page.getByRole('option').last().click();
  const saved = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY);
  assert.deepEqual([saved.size, saved.opacity, saved.place], [28, 0.22, 'low']);
});
await browser.close();
server.close();
console.log(failures ? `${failures} bg-voice web checks failed` : 'bg-voice-web: all passed');
process.exit(failures ? 1 : 0);
