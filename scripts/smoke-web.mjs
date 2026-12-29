#!/usr/bin/env node
// Web smoke test: builds the web app, opens every route in app/ in headless Chromium,
// and fails if a page throws, logs a console error, or renders nothing.
//
//   npm run test:smoke
//
// Playwright and Chromium are installed once into a folder outside the repo
// (<os temp>/sangat-saathi-smoke, or SMOKE_DIR), so they never touch package.json.
// Requests to other hosts (BaniDB and so on) are blocked, so the run is the same
// online or offline and the app's offline paths are what gets checked.
// SMOKE_SKIP_BUILD=1 reuses the last build.

import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, readdirSync, readFileSync, statSync, mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WORK = resolve(process.env.SMOKE_DIR || join(tmpdir(), 'sangat-saathi-smoke'));
const TOOLS = join(WORK, 'tools');
const BROWSERS = join(WORK, 'browsers');
const WEB = join(WORK, 'web');
const PLAYWRIGHT_VERSION = '1.65.0';
const SETTLE_MS = 1500;
const isWin = process.platform === 'win32';

if (WORK === ROOT || WORK.startsWith(ROOT + sep)) {
  console.error(`SMOKE_DIR must be outside the repo (got ${WORK}).`);
  process.exit(1);
}

// npm and npx are .cmd files on Windows, which need a shell; quote each argument once.
const quote = (a) => (/^[\w@./:=-]+$/.test(a) ? a : `"${a.replace(/"/g, '\\"')}"`);
const run = (cmd, args, opts = {}) => {
  const env = { ...process.env, PLAYWRIGHT_BROWSERS_PATH: BROWSERS };
  if (isWin) execFileSync([cmd, ...args].map(quote).join(' '), { stdio: 'inherit', shell: true, ...opts, env });
  else execFileSync(cmd, args, { stdio: 'inherit', ...opts, env });
};

// ---------- 1. Playwright + Chromium, outside the repo ----------
function loadPlaywright() {
  const req = createRequire(join(TOOLS, 'package.json'));
  const installed = (() => { try { return JSON.parse(readFileSync(req.resolve('playwright/package.json'), 'utf8')).version; } catch { return null; } })();
  if (installed !== PLAYWRIGHT_VERSION) {
    console.log(`Installing Playwright ${PLAYWRIGHT_VERSION} into ${TOOLS}`);
    mkdirSync(TOOLS, { recursive: true });
    if (!existsSync(join(TOOLS, 'package.json'))) writeFileSync(join(TOOLS, 'package.json'), '{ "private": true }\n');
    run('npm', ['install', '--no-audit', '--no-fund', '--prefix', TOOLS, `playwright@${PLAYWRIGHT_VERSION}`]);
  }
  // Headless runs only need the small headless shell, not the full browser.
  execFileSync(process.execPath, [join(dirname(req.resolve('playwright/package.json')), 'cli.js'), 'install', '--only-shell', 'chromium'],
    { stdio: 'inherit', env: { ...process.env, PLAYWRIGHT_BROWSERS_PATH: BROWSERS } });
  process.env.PLAYWRIGHT_BROWSERS_PATH = BROWSERS;
  return import(pathToFileURL(req.resolve('playwright')).href).then((m) => m.chromium ? m : m.default);
}

// ---------- 2. The web build ----------
function build() {
  if (process.env.SMOKE_SKIP_BUILD === '1' && existsSync(join(WEB, 'index.html'))) return;
  console.log(`Building the web app into ${WEB}`);
  run('npx', ['expo', 'export', '--platform', 'web', '--output-dir', WEB, '--clear'], { cwd: ROOT });
}

// ---------- 3. Every route in app/ ----------
// Sample values for dynamic segments, taken from the starter content.
function sampleIds() {
  const seed = (f) => JSON.parse(readFileSync(join(ROOT, 'src', 'data', 'seed', `${f}.json`), 'utf8'));
  const bani = /\{\s*id:\s*(\d+)/.exec(readFileSync(join(ROOT, 'src', 'data', 'nitnem.ts'), 'utf8'))?.[1];
  return { 'bani/[id]': bani, 'guru/[id]': seed('gurus')[0]?.id, 'sakhi/[id]': seed('sakhis')[0]?.id, 'topic/[id]': seed('topics')[0]?.id, 'sing/[id]': 'de2f62b5bd3d', 'kirat/[id]': 'smoke0000' };
}

function routes() {
  const ids = sampleIds();
  const out = new Set();
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const full = join(dir, name);
      if (statSync(full).isDirectory()) { walk(full); continue; }
      if (!/\.(tsx|ts|jsx|js)$/.test(name) || name.startsWith('_') || name.startsWith('+')) continue;
      const rel = relative(join(ROOT, 'app'), full).split(sep).join('/').replace(/\.(tsx|ts|jsx|js)$/, '');
      const key = rel.replace(/\([^)]+\)\//g, '');
      let path = key.replace(/(^|\/)index$/, '');
      const dyn = path.match(/\[[^\]]+\]/g);
      if (dyn) {
        const id = ids[key];
        if (!id) throw new Error(`No sample id for the dynamic route app/${rel}; add one to sampleIds() in scripts/smoke-web.mjs`);
        path = path.replace(/\[[^\]]+\]/, encodeURIComponent(String(id)));
      }
      out.add('/' + path);
    }
  };
  walk(join(ROOT, 'app'));
  return [...out].sort();
}

// ---------- 4. A static server for the build (single-page app fallback) ----------
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ttf': 'font/ttf', '.otf': 'font/otf', '.woff': 'font/woff', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.ico': 'image/x-icon' };
function serve() {
  const server = createServer((req, res) => {
    const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let file = resolve(WEB, '.' + url);
    if (!file.startsWith(WEB)) { res.writeHead(403).end(); return; }
    const pick = [file, file + '.html', join(file, 'index.html')].find((f) => existsSync(f) && statSync(f).isFile());
    const isAsset = extname(url) !== '';
    if (!pick && isAsset) { res.writeHead(404).end(); return; }
    file = pick || join(WEB, 'index.html');
    res.writeHead(200, { 'Content-Type': TYPES[extname(file).toLowerCase()] || 'application/octet-stream' });
    res.end(readFileSync(file));
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok(server)));
}

// ---------- 5. The in-app keyboard (feat_keyboard), switched on through the saved content ----------
// The switch is off in the build, so the check turns it on the way a server would (the content cache), then types into
// the Sakhis search with the panel: English, Punjabi keys, Phonetic, the Gurmukhi font, and Settings' own switch.
async function keyboardCheck(browser, origin) {
  const problems = [];
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  await context.route('**/*', (r) => (r.request().url().startsWith(origin) ? r.continue() : r.abort('internetdisconnected')));
  await context.addInitScript(() => {
    try { if (!localStorage.getItem('sangat-saathi:content:v1')) localStorage.setItem('sangat-saathi:content:v1', JSON.stringify({ config: { feat_keyboard: 'on' } })); } catch {}
  });
  const page = await context.newPage();
  page.on('pageerror', (e) => problems.push(`page error: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) problems.push(`console error: ${m.text()}`); });
  const step = async (name, fn) => { try { await fn(); } catch (e) { problems.push(`${name}: ${e.message.split('\n')[0]}`); } };
  const box = () => page.locator('[data-testid="kb-globe"]').first().locator('xpath=..').locator('input, textarea').first();
  const key = (k) => page.locator(`[data-testid="kb-key-${k}"]`).first().click();
  try {
    await page.goto(origin + '/sakhis', { waitUntil: 'load', timeout: 30000 });
    await page.waitForTimeout(SETTLE_MS);
    await step('the globe shows in the search box', () => page.locator('[data-testid="kb-globe"]').first().waitFor({ timeout: 10000 }));
    await step('the globe opens the panel', async () => {
      await page.locator('[data-testid="kb-globe"]').first().click();
      await page.locator('[data-testid="kb-panel"]').waitFor({ timeout: 5000 });
    });
    await step('English keys type', async () => {
      for (const k of ['g', 'u', 'r', 'u']) await key(k);
      const v = await box().inputValue();
      if (v !== 'guru') throw new Error(`the box has "${v}"`);
    });
    await step('the preview line shows the text', async () => {
      const p = await page.locator('[data-testid="kb-preview"]').innerText();
      if (!p.includes('guru')) throw new Error(`preview "${p}"`);
    });
    await step('Delete, language key, Punjabi keys and the Gurmukhi font', async () => {
      for (let i = 0; i < 4; i++) await page.locator('[data-testid="kb-backspace"]').click();
      await page.locator('[data-testid="kb-lang"]').click();
      await page.locator('[data-testid="kb-lang"]').click();
      for (const k of ['ਸ', 'ੱ', 'ਚ']) await key(k);
      const v = await box().inputValue();
      if (v !== 'ਸੱਚ') throw new Error(`the box has "${v}"`);
      const font = await box().evaluate((el) => getComputedStyle(el).fontFamily);
      if (!/Gurmukhi|Mahee/.test(font)) throw new Error(`font ${font}`);
    });
    await step('Phonetic', async () => {
      await page.locator('[data-testid="kb-space"]').click();
      await page.locator('[data-testid="kb-phonetic"]').click();
      for (const k of 'vaahiguroo') await key(k);
      const v = await box().inputValue();
      if (v !== 'ਸੱਚ ਵਾਹਿਗੁਰੂ') throw new Error(`the box has "${v}"`);
    });
    await step('Hide', async () => {
      await page.locator('[data-testid="kb-hide"]').click();
      await page.locator('[data-testid="kb-panel"]').waitFor({ state: 'detached', timeout: 5000 });
    });
    await step('Settings: use the in-app keyboard on every box', async () => {
      await page.goto(origin + '/settings?page=language', { waitUntil: 'load', timeout: 30000 });
      await page.waitForTimeout(SETTLE_MS);
      await page.getByText('Use the in-app keyboard on every text box').click();
      await page.waitForTimeout(800); // the store saves after a short pause
      await page.goto(origin + '/sakhis', { waitUntil: 'load', timeout: 30000 });
      await page.waitForTimeout(SETTLE_MS);
      await box().click();
      await page.locator('[data-testid="kb-panel"]').waitFor({ timeout: 5000 });
      if (await box().getAttribute('inputmode') !== 'none') throw new Error("the phone's own keyboard is not held down");
    });
  } catch (e) {
    problems.push(`could not open: ${e.message.split('\n')[0]}`);
  }
  await context.close();
  return problems;
}

// ---------- the bottom tabs at every width ----------
// From 768 px React Navigation puts a tab's label beside its icon unless the label is told to sit below it. Each tab keeps
// its label inside itself, under the icon, with a tap area of at least 48 px (job 71: the tab bar no longer has a highlight pill).
// From 1024 px (WIDE_MIN_WIDTH in src/layout.ts, feat_desktop_menu, on by default) the side menu stands in for the bar,
// which is hidden on purpose (app/(tabs)/_layout.tsx, 21 Dec 2026): there the menu is checked instead, with the same rules.
const SIDE_MENU_FROM = 1024;
async function tabBarCheck(browser, origin) {
  const problems = [];
  for (const width of [360, 768, 1366]) {
    const context = await browser.newContext({ viewport: { width, height: 800 }, serviceWorkers: 'block' });
    await context.route('**/*', (r) => (r.request().url().startsWith(origin) ? r.continue() : r.abort('internetdisconnected')));
    const page = await context.newPage();
    try {
      await page.goto(origin + '/', { waitUntil: 'load', timeout: 30000 });
      await page.waitForTimeout(SETTLE_MS);
      // From 1024 px the side menu stands in place of the bottom bar (feat_desktop_menu): the same places, 48 px tall, each
      // with its icon, and the bar not shown.
      if (width >= SIDE_MENU_FROM) {
        const menu = await page.$$eval('[role="navigation"] a, [role="navigation"] [role="link"]', (links) => links.map((l) => {
          const name = l.getAttribute('aria-label') || l.textContent;
          if (l.getBoundingClientRect().height < 48) return { name, fault: name + ' is ' + Math.round(l.getBoundingClientRect().height) + ' px tall' };
          return { name, fault: l.querySelectorAll('*').length > 1 ? '' : name + ' has no icon' };
        }));
        const missing = ['Home', 'Nitnem', 'Listen', 'Simran', 'More'].filter((n) => !menu.some((m) => m.name === n));
        const faults = [...menu.map((m) => m.fault).filter(Boolean), ...missing.map((n) => n + ' is not in the side menu')];
        if (await page.locator('[role="tablist"] [role="tab"]').first().isVisible().catch(() => false)) faults.push('the bottom bar shows beside the side menu');
        if (faults.length) problems.push(`${width} px: ${faults.join(', ')}`);
        await context.close();
        continue;
      }
      const faults = await page.$$eval('[role="tablist"] [role="tab"]', (tabs) => tabs.map((tab) => {
        const label = [...tab.querySelectorAll('*')].find((el) => !el.childElementCount && /^[A-Z][a-z]+$/.test(el.textContent));
        if (!label) return 'a tab without a label';
        const a = label.getBoundingClientRect(), b = tab.getBoundingClientRect();
        if (b.height < 48) return label.textContent + ' is ' + Math.round(b.height) + ' px tall';
        const icon = [...tab.querySelectorAll('*')].find((el) => el !== label && el.getBoundingClientRect().width > 0 && el.getBoundingClientRect().bottom <= a.top + 2 && el.getBoundingClientRect().left < a.right && el.getBoundingClientRect().right > a.left);
        if (!icon) return label.textContent + ' has no icon above its label';
        return a.left >= b.left - 1 && a.right <= b.right + 1 ? '' : label.textContent + ' spills out of its tab';
      }).filter(Boolean));
      const count = await page.locator('[role="tablist"] [role="tab"]').count();
      if (!count) problems.push(`${width} px: no tabs found`);
      if (faults.length) problems.push(`${width} px: ${faults.join(', ')}`);
    } catch (e) {
      problems.push(`${width} px: ${e.message.split('\n')[0]}`);
    }
    await context.close();
  }
  return problems;
}

// ---------- the three keypads (feat_keypads), phone and desktop widths ----------
async function keypadsCheck(browser, origin) {
  const problems = [];
  for (const width of [390, 1280]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, serviceWorkers: 'block' });
    await context.route('**/*', (r) => (r.request().url().startsWith(origin) ? r.continue() : r.abort('internetdisconnected')));
    await context.addInitScript(() => {
      try { localStorage.setItem('sangat-saathi:content:v1', JSON.stringify({ config: { feat_keypads: 'on', feat_keyboard: 'on', feat_pothi: 'on' } })); } catch {}
    });
    const page = await context.newPage();
    page.on('pageerror', (e) => problems.push(`${width} px: page error: ${e.message}`));
    page.on('console', (m) => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) problems.push(`${width} px: console error: ${m.text()}`); });
    const step = async (name, fn) => { try { await fn(); } catch (e) { problems.push(`${width} px: ${name}: ${e.message.split('\n')[0]}`); } };
    const at = (id) => page.locator(`[data-testid="${id}"]`).first();
    const box = at('pothi-letters');
    const holds = async (b, want) => { const v = await b.inputValue(); if (v !== want) throw new Error(`the box has "${v}", wanted "${want}"`); };
    const checked = async (l) => { if (await at(`kb-switch-${l}`).getAttribute('aria-checked') !== 'true') throw new Error(`${l} is not chosen`); };
    const open = async (path) => { await page.goto(origin + path, { waitUntil: 'load', timeout: 30000 }); await page.waitForTimeout(SETTLE_MS); };
    await open('/pothi');
    await step('Punjabi is the default', async () => { await checked('pa'); await at('pad-key-ੳ').waitFor({ timeout: 5000 }); });
    await step('Hindi and English keypads', async () => {
      await at('kb-switch-hi').click();
      await at('pad-key-क').click();
      await holds(box, 'क');
      await at('kb-switch-en').click();
      await at('pad-key-s').click();
      await at('pad-key-n').click();
      await holds(box, 'sn');
    });
    await step('a keypad key leaves the focus in the box', async () => {
      await box.click();
      await at('pad-key-k').click();
      if (!(await box.evaluate((el) => el === document.activeElement))) throw new Error('the box lost the focus');
    });
    await step('a real keyboard: Shift, space, Backspace, numbers, punctuation, Enter', async () => {
      await box.fill('');
      await box.click();
      await page.keyboard.press('Shift+A');
      await page.keyboard.type('b c1,.?x');
      await page.keyboard.press('Backspace');
      await page.keyboard.press('Enter');
      await holds(box, 'Ab c1,.?');
    });
    await step('a real keyboard in Gurmukhi and Hindi', async () => {
      await box.fill('');
      await box.click();
      await page.keyboard.insertText('ਸਨ क');
      await holds(box, 'ਸਨ क');
    });
    await step('the choice is remembered', async () => { await open('/pothi'); await checked('en'); });
    await step('the typing panel has the same switcher and choice', async () => {
      await open('/sakhis');
      await at('kb-globe').click();
      await checked('en');
      await at('kb-switch-hi').click();
      await at('kb-key-क').waitFor({ timeout: 5000 });
      await open('/pothi');
      await checked('hi');
    });
    if (process.env.KEYPAD_SHOTS) await step('screenshot', async () => { await page.screenshot({ path: join(process.env.KEYPAD_SHOTS, `pothi-${width}.png`) }); });
    await context.close();
  }
  return problems;
}

// ---------- 6. Open each route ----------
async function main() {
  const list = routes();
  build();
  const { chromium } = await loadPlaywright();
  const server = await serve();
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ headless: true });
  const failures = [];
  try {
    for (const route of list) {
      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
      await context.route('**/*', (r) => (r.request().url().startsWith(origin) ? r.continue() : r.abort('internetdisconnected')));
      const page = await context.newPage();
      const problems = [];
      page.on('pageerror', (e) => problems.push(`page error: ${e.message}`));
      page.on('console', (m) => {
        if (m.type() !== 'error') return;
        const at = m.location()?.url || '';
        // A request to another host that this test blocked on purpose, not an app error.
        if (/^Failed to load resource/.test(m.text()) && at && !at.startsWith(origin)) return;
        problems.push(`console error: ${m.text()}${at ? ` (${at})` : ''}`);
      });
      page.on('crash', () => problems.push('the page crashed'));
      try {
        const res = await page.goto(origin + route, { waitUntil: 'load', timeout: 30000 });
        if (!res || !res.ok()) problems.push(`HTTP ${res?.status()}`);
        await page.waitForTimeout(SETTLE_MS);
        const text = (await page.locator('body').innerText({ timeout: 5000 }).catch(() => '')).trim();
        if (!text) problems.push('the page rendered nothing');
        if (/Something went wrong|Unmatched Route|This screen doesn't exist/i.test(text)) problems.push(`error screen: ${text.slice(0, 120).replace(/\s+/g, ' ')}`);
        // A screen without a title of its own shows its file name in the top bar ("affirmations/list").
        const file = route.slice(1);
        if (file.includes('/') && text.split('\n').some((line) => line.trim() === file)) problems.push(`the top bar shows the file name "${file}"`);
      } catch (e) {
        problems.push(`could not open: ${e.message.split('\n')[0]}`);
      }
      await context.close();
      if (problems.length) { failures.push({ route, problems }); console.log(`FAIL: ${route}`); problems.forEach((p) => console.log(`        ${p}`)); }
      else console.log(`ok  : ${route}`);
    }
    const tabs = await tabBarCheck(browser, origin);
    if (tabs.length) { failures.push({ route: 'bottom tabs', problems: tabs }); console.log('FAIL: bottom tabs'); tabs.forEach((p) => console.log(`        ${p}`)); }
    else console.log('ok  : bottom tabs keep a label under each icon, 48 px tall, phone to tablet; the side menu stands in from 1024 px');
    const kb = await keyboardCheck(browser, origin);
    if (kb.length) { failures.push({ route: 'in-app keyboard', problems: kb }); console.log('FAIL: in-app keyboard (feat_keyboard on)'); kb.forEach((p) => console.log(`        ${p}`)); }
    else console.log('ok  : in-app keyboard (feat_keyboard on)');
    const pads = await keypadsCheck(browser, origin);
    if (pads.length) { failures.push({ route: 'three keypads', problems: pads }); console.log('FAIL: three keypads (feat_keypads on)'); pads.forEach((p) => console.log(`        ${p}`)); }
    else console.log('ok  : three keypads (feat_keypads on), phone and desktop');
  } finally {
    await browser.close();
    server.close();
  }
  if (failures.length) {
    console.log(`\n${failures.length} of ${list.length} routes failed the web smoke test`);
    process.exit(1);
  }
  console.log(`\n${list.length} routes passed the web smoke test`);
}

main().catch((e) => { console.error(e); process.exit(1); });
