#!/usr/bin/env node
// Browser test for the in-app keyboard in the admin dashboard (feat_keyboard): headless Chromium against a real backend
// in a temp folder, on a desktop window and on a phone-sized touch screen. Checks: no globe while the switch is off;
// with it on, the globe opens the panel, keys type at the cursor and fire the box's input event (so the list search
// reacts), the focus stays in the box, Delete, the language key (EN, HI, PA), Punjabi keys, Phonetic, Enter, Hide, and
// the phone's own keyboard staying down (inputmode none) while the panel is open. No console errors.
//
//   node backend/adminkeyboard.browser.test.mjs   (part of npm run test:keyboard; KEYBOARD_SKIP_BROWSER=1 skips it)
//
// Playwright and Chromium are installed once into a folder outside the repo (<os temp>/sangat-saathi-smoke, or
// SMOKE_DIR), shared with npm run test:smoke, so they never touch package.json.
import { createRequire as _cr } from 'node:module';
const { pickPort } = _cr(import.meta.url)('./testport.js');
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { openMenuOnUse } from './adminmenu.helper.mjs';

if (process.env.KEYBOARD_SKIP_BROWSER === '1') { console.log('Keyboard browser test skipped (KEYBOARD_SKIP_BROWSER=1)'); process.exit(0); }

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const WORK = resolve(process.env.SMOKE_DIR || join(tmpdir(), 'sangat-saathi-smoke'));
const TOOLS = join(WORK, 'tools');
const BROWSERS = join(WORK, 'browsers');
const PLAYWRIGHT_VERSION = '1.65.0';
const isWin = process.platform === 'win32';
if (WORK === ROOT || WORK.startsWith(ROOT + sep)) { console.error(`SMOKE_DIR must be outside the repo (got ${WORK}).`); process.exit(1); }

const quote = (a) => (/^[\w@./:=-]+$/.test(a) ? a : `"${a.replace(/"/g, '\\"')}"`);
function loadPlaywright() {
  const req = createRequire(join(TOOLS, 'package.json'));
  const installed = (() => { try { return JSON.parse(readFileSync(req.resolve('playwright/package.json'), 'utf8')).version; } catch { return null; } })();
  if (installed !== PLAYWRIGHT_VERSION) {
    console.log(`Installing Playwright ${PLAYWRIGHT_VERSION} into ${TOOLS}`);
    mkdirSync(TOOLS, { recursive: true });
    if (!existsSync(join(TOOLS, 'package.json'))) writeFileSync(join(TOOLS, 'package.json'), '{ "private": true }\n');
    const args = ['npm', 'install', '--no-audit', '--no-fund', '--prefix', TOOLS, `playwright@${PLAYWRIGHT_VERSION}`];
    if (isWin) execFileSync(args.map(quote).join(' '), { stdio: 'inherit', shell: true });
    else execFileSync(args[0], args.slice(1), { stdio: 'inherit' });
  }
  execFileSync(process.execPath, [join(dirname(req.resolve('playwright/package.json')), 'cli.js'), 'install', '--only-shell', 'chromium'],
    { stdio: 'inherit', env: { ...process.env, PLAYWRIGHT_BROWSERS_PATH: BROWSERS } });
  process.env.PLAYWRIGHT_BROWSERS_PATH = BROWSERS;
  return import(pathToFileURL(req.resolve('playwright')).href).then((m) => (m.chromium ? m : m.default));
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fail = false, count = 0;
const ok = (c, msg) => { count++; if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };

const PW = 'testpw-kb-browser';
const dir = mkdtempSync(join(tmpdir(), 'ss-kb-be-'));
const port = pickPort(6400, 90);
const base = `http://localhost:${port}`;
const srv = spawn(process.execPath, ['server.js'], { cwd: HERE, env: { ...process.env, PORT: String(port), DATA_DIR: dir, ADMIN_PASSWORD: PW }, stdio: 'ignore' });
const api = async (m, p, b, t) => {
  const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: b ? JSON.stringify(b) : undefined });
  return r.json().catch(() => ({}));
};
async function setSwitch(value, name = 'feat_keyboard') {
  const t = (await api('POST', '/api/admin/login', { password: PW })).token;
  const cfg = await api('GET', '/api/admin/config', null, t);
  await api('PUT', '/api/admin/config', { ...cfg, [name]: value }, t);
}

async function signIn(browser, opts) {
  const context = await browser.newContext(opts);
  // Google Fonts and anything else outside the test server are blocked, so the run is the same offline.
  await context.route('**/*', (r) => (r.request().url().startsWith(base) ? r.continue() : r.abort('internetdisconnected')));
  const page = openMenuOnUse(await context.newPage());
  const errors = [];
  page.on('pageerror', (e) => errors.push(`page error: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) errors.push(`console error: ${m.text()}`); });
  await page.goto(base + '/admin', { waitUntil: 'load' });
  await page.fill('#pw', PW);
  await page.click('#loginBtn');
  await page.waitForSelector('#libHealth', { timeout: 15000 }); // the Overview comes first (M58): open a list with a search box
  await page.evaluate(() => openPage(() => showList('sakhis'))); await page.waitForSelector('#q', { timeout: 15000 });
  await wait(300);
  return { context, page, errors };
}
const value = (page) => page.$eval('#q', (el) => el.value);
const key = (page, k) => page.click(`#kbPanel button[data-key="${k}"]`);
const fn = (page, a) => page.click(`#kbPanel button[data-kb="${a}"]`);

(async () => {
  for (let i = 0; i < 50; i++) { try { await fetch(base + '/api/version'); break; } catch { await wait(100); } }
  const { chromium } = await loadPlaywright();
  const browser = await chromium.launch({ headless: true });
  try {
    // ---------- the switch off: no globe ----------
    {
      const { context, page, errors } = await signIn(browser, { viewport: { width: 1280, height: 800 } });
      await page.click('#q');
      ok(!(await page.$('#kbGlobe')) || !(await page.isVisible('#kbGlobe')), 'off: no globe on the text boxes');
      ok(!(await page.$('#kbPanel')), 'off: no panel');
      ok(errors.length === 0, `off: no console errors ${errors.join(' | ')}`);
      await context.close();
    }
    await setSwitch('on');

    // ---------- desktop ----------
    {
      const { context, page, errors } = await signIn(browser, { viewport: { width: 1280, height: 800 } });
      await page.evaluate(() => {
        window.__inputs = 0; window.__enters = 0;
        document.addEventListener('input', () => { window.__inputs++; });
        document.addEventListener('keydown', (e) => { if (e.key === 'Enter') window.__enters++; });
      });
      await page.click('#q');
      await page.waitForSelector('#kbGlobe', { state: 'visible', timeout: 5000 });
      ok(true, 'desktop: the globe shows on the focused box');
      const room = await page.evaluate(() => { const q = document.querySelector('#q'), r = q.getBoundingClientRect(), g = document.querySelector('#kbGlobe').getBoundingClientRect(); return { end: r.right - parseFloat(getComputedStyle(q).paddingRight), globe: g.left }; });
      ok(room.end <= room.globe, `desktop: words and the clear sign of the box stop before the keyboard button (${JSON.stringify(room)})`);
      await page.focus('#mq').catch(() => {}); await page.hover('#main h1'); await page.focus('#gq').catch(() => {}); await wait(400);
      ok(await page.evaluate(() => !document.querySelector('#q').style.paddingRight), 'desktop: the box is as it was once the button is on another box'); await page.click('#q');
      await page.click('#kbGlobe');
      await page.waitForSelector('#kbPanel', { timeout: 5000 });
      ok(await page.isVisible('#kbPanel'), 'desktop: the globe opens the panel');
      for (const k of ['g', 'u', 'r', 'u']) await key(page, k);
      ok(await value(page) === 'guru', 'desktop: English keys type into the box');
      ok(await page.evaluate(() => window.__inputs) === 4, "desktop: each key fires the box's input event");
      ok(await page.evaluate(() => document.activeElement && document.activeElement.id === 'q'), 'desktop: the focus stays in the box');
      await fn(page, 'shift');
      await key(page, 'S');
      ok(await value(page) === 'guruS', 'desktop: Shift types one capital');
      ok(await page.$('#kbPanel button[data-key="s"]'), 'desktop: and goes back to small letters');
      await fn(page, 'back');
      await fn(page, 'back');
      ok(await value(page) === 'gur', 'desktop: Delete');
      await page.evaluate(() => { const q = document.getElementById('q'); q.setSelectionRange(1, 1); });
      await key(page, 'x');
      ok(await value(page) === 'gxur', 'desktop: keys type at the cursor');
      await page.fill('#q', '');
      await fn(page, 'lang');
      ok(/हिन्दी/.test(await page.textContent('#kbPanel .kb-head')), 'desktop: the language key goes to Hindi');
      await key(page, 'न'); await key(page, 'म'); await key(page, 'स'); await key(page, '्'); await key(page, 'त'); await key(page, 'े');
      ok(await value(page) === 'नमस्ते', 'desktop: Hindi keys with halant make a conjunct');
      await fn(page, 'lang');
      ok(/ਪੰਜਾਬੀ/.test(await page.textContent('#kbPanel .kb-head')), 'desktop: then Punjabi');
      await page.fill('#q', '');
      for (const k of ['ਸ', 'ੱ', 'ਚ']) await key(page, k);
      await fn(page, 'shift');
      ok(await page.$(`#kbPanel button[data-key="${'ਸ਼'.normalize('NFC')}"]`), 'desktop: the nukta letters are on Shift');
      await fn(page, 'shift');
      ok(await value(page) === 'ਸੱਚ', 'desktop: Punjabi keys with adhak');
      await fn(page, 'space');
      await fn(page, 'phonetic');
      ok(await page.getAttribute('#kbPanel button[data-kb="phonetic"]', 'aria-pressed') === 'true', 'desktop: Phonetic on');
      for (const k of 'vaahiguroo') await key(page, k);
      ok(await value(page) === 'ਸੱਚ ਵਾਹਿਗੁਰੂ', 'desktop: Phonetic turns English letters into Gurmukhi while typing');
      await fn(page, 'enter');
      ok(await page.evaluate(() => window.__enters) === 1, 'desktop: Enter reaches the box as an Enter key');
      await fn(page, 'lang');
      ok(/English/.test(await page.textContent('#kbPanel .kb-head')), 'desktop: and back to English');
      await fn(page, 'hide');
      ok(!(await page.$('#kbPanel')), 'desktop: Hide closes the panel');
      ok(errors.length === 0, `desktop: no console errors ${errors.join(' | ')}`);
      await context.close();
    }

    // ---------- phone ----------
    {
      const { context, page, errors } = await signIn(browser, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
      await page.tap('#q');
      await page.waitForSelector('#kbGlobe', { state: 'visible', timeout: 5000 });
      await page.tap('#kbGlobe');
      await page.waitForSelector('#kbPanel', { timeout: 5000 });
      ok(await page.getAttribute('#q', 'inputmode') === 'none', "phone: the phone's own keyboard stays down while the panel is open");
      const box = await page.$eval('#kbPanel', (el) => { const r = el.getBoundingClientRect(); return { w: r.width, bottom: r.bottom, h: innerHeight, sw: document.documentElement.scrollWidth }; });
      ok(box.w <= 390 && Math.abs(box.bottom - box.h) < 2 && box.sw <= 390, 'phone: the panel is docked at the bottom and fits the screen');
      const small = await page.$$eval('#kbPanel button', (bs) => bs.filter((b) => b.getBoundingClientRect().height < 44).length);
      ok(small === 0, 'phone: every key is at least 44 px tall');
      for (const k of ['s', 'a', 't']) await page.tap(`#kbPanel button[data-key="${k}"]`);
      ok(await value(page) === 'sat', 'phone: taps type into the box');
      await page.tap('#kbPanel button[data-kb="hide"]');
      ok(await page.getAttribute('#q', 'inputmode') === null, "phone: closing gives the phone's keyboard back");
      ok(errors.length === 0, `phone: no console errors ${errors.join(' | ')}`);
      await context.close();
    }

    // ---------- three keypads (feat_keypads): the switcher, phone and desktop ----------
    await setSwitch('on', 'feat_keypads');
    for (const width of [390, 1280]) {
      const { context, page, errors } = await signIn(browser, { viewport: { width, height: 844 } });
      const open = async () => { await page.click('#q'); await page.click('#kbGlobe'); await page.waitForSelector('#kbPanel [data-switcher]', { timeout: 5000 }); };
      const chosen = () => page.$eval('#kbPanel [data-switcher] [aria-pressed="true"]', (b) => b.getAttribute('data-key'));
      await open();
      ok((await page.$$('#kbPanel [data-switcher] button')).length === 3 && await chosen() === 'pa', `${width} px: three buttons, Punjabi first`);
      await page.click('#kbPanel [data-kb="setlang"][data-key="hi"]');
      await key(page, 'क');
      ok(await value(page) === 'क' && await page.getAttribute('#q', 'lang') === 'hi', `${width} px: Hindi keys type, and the box says it holds Hindi`);
      await page.fill('#q', '');
      await page.click('#q');
      await page.keyboard.type('Ab 1,.x');
      await page.keyboard.press('Backspace');
      ok(await value(page) === 'Ab 1,.', `${width} px: the real keyboard still types, with the panel open`);
      await page.reload({ waitUntil: 'load' });
      await page.waitForSelector('#libHealth', { timeout: 15000 }); // the Overview comes first (M58): open a list with a search box
  await page.evaluate(() => openPage(() => showList('sakhis'))); await page.waitForSelector('#q', { timeout: 15000 });
      await wait(300);
      await open();
      ok(await chosen() === 'hi', `${width} px: the choice is remembered in this browser`);
      ok(errors.length === 0, `${width} px: no console errors ${errors.join(' | ')}`);
      await context.close();
    }
  } catch (e) {
    ok(false, `the run threw: ${e.message}`);
  } finally {
    await browser.close();
    srv.kill();
    rmSync(dir, { recursive: true, force: true });
  }
  if (fail) { console.error('\nThe keyboard browser test failed'); process.exit(1); }
  console.log(`\n${count} keyboard browser checks passed`);
})();
