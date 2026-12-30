#!/usr/bin/env node
// Browser test of the dashboard on a phone: with the text at 150% every page, window and the keyboard button stay inside
// the screen, long names in the preview are shown whole, and dates are readable in a browser set to Punjabi (Chrome
// has no Punjabi dates and writes "M12 30"). Headless Chromium against a real backend in a temp folder.
//
//   node backend/adminphone.browser.test.mjs   (part of npm run test:admin-phone; ADMINPHONE_SKIP_BROWSER=1 skips it)
//
// Playwright and Chromium are installed once into a folder outside the repo (<os temp>/sangat-saathi-smoke, or
// SMOKE_DIR), shared with npm run test:smoke, so they never touch package.json.
import { createRequire } from 'node:module';
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { openMenuOnUse } from './adminmenu.helper.mjs';
const { pickPort } = createRequire(import.meta.url)('./testport.js');

if (process.env.ADMINPHONE_SKIP_BROWSER === '1') { console.log('Dashboard phone test skipped (ADMINPHONE_SKIP_BROWSER=1)'); process.exit(0); }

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
let fail = false;
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };

const PW = 'testpw-phone-browser', dir = mkdtempSync(join(tmpdir(), 'ss-phone-be-')), port = pickPort(6500, 90), base = `http://localhost:${port}`;
const srv = spawn(process.execPath, ['server.js'], { cwd: HERE, env: { ...process.env, PORT: String(port), DATA_DIR: dir, ADMIN_PASSWORD: PW }, stdio: 'ignore' });

(async () => {
  for (let i = 0; i < 100; i++) { try { await fetch(base + '/api/version'); break; } catch { await wait(100); } }
  const api = async (m, p, b, t) => (await fetch(base + '/api/admin/' + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: b ? JSON.stringify(b) : undefined })).json();
  const t = (await api('POST', 'login', { password: PW })).token; await api('PUT', 'config', { ...(await api('GET', 'config', null, t)), feat_keyboard: 'on' }, t);
  const { chromium } = await loadPlaywright();
  const browser = await chromium.launch({ headless: true });
  const open = async (locale, size) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, locale });
    await context.route('**/*', (r) => (r.request().url().startsWith(base) ? r.continue() : r.abort('internetdisconnected')));
    await context.addInitScript((z) => { localStorage.setItem('ss_admin_size', z); }, size);
    const page = openMenuOnUse(await context.newPage());
    await page.goto(base + '/admin', { waitUntil: 'load' });
    await page.fill('#pw', PW); await page.click('#loginBtn'); await page.waitForSelector('#libHealth', { timeout: 15000 });
    return page;
  };
  const go = async (page, item) => { await page.evaluate((s) => document.querySelector(s).click(), item); await page.waitForFunction(() => document.querySelector('#main h1') && !document.querySelector('#main').hasAttribute('aria-busy')); await wait(200); };
  try {
    const page = await open('en-IN', '150');
    ok(await page.evaluate(() => getComputedStyle(document.body).zoom) === '1.5', 'the text is at 150%');
    for (const [item, name] of [['#navGSound', 'Gurmukhi sounds'], ['nav [data-k="history_links"]', 'Sikh History: official links'], ['nav [data-k="sakhis"]', 'Sakhis']]) {
      await go(page, item); const w = await page.evaluate(() => document.documentElement.scrollWidth);
      ok(w <= 390, `${name}: the page is as wide as the phone (${w} of 390)`);
    }
    await page.click('#main [data-pv], #main .pv'); await page.waitForSelector('.pv-panel:not([hidden]) #pvTitle'); await wait(200);
    const head = await page.$eval('#pvTitle', (e) => ({ need: e.scrollWidth, has: e.clientWidth, text: e.textContent }));
    ok(head.need <= head.has + 1, `the whole name stands over the preview: "${head.text}" (${head.need} in ${head.has})`);
    await page.click('#pvClose');
    await page.click('#main .bar button.primary, #addBtn'); await page.waitForSelector('dialog[open] input[type=text], dialog[open] input:not([type])');
    await page.focus('dialog[open] input:not([type=checkbox]):not([type=radio])'); await wait(200);
    const at = await page.evaluate(() => { const r = (e) => { const b = e.getBoundingClientRect(); return { l: b.left, r: b.right, t: b.top, b: b.bottom }; }; return { globe: r(document.querySelector('#kbGlobe')), box: r(document.activeElement) }; });
    ok(at.globe.r > 0 && at.globe.l >= at.box.l && at.globe.r <= at.box.r + 2 && at.globe.b > at.box.t && at.globe.t < at.box.b, `the keyboard button is in the box being typed in (${JSON.stringify(at)})`);
    await page.context().close();

    const pa = await open('pa-IN', '100');
    const d = await pa.evaluate(() => { const x = new Date(2026, 11, 30, 9, 5); return [x.toLocaleString(), x.toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' }), x.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), x.toLocaleDateString('en-GB')]; });
    ok(d[0].startsWith('30/12/2026') && d[1] === '30 Dec 2026' && !/M\d/.test(d.join()) && d[3] === '30/12/2026', `dates are readable in a browser set to Punjabi: ${d.join(' | ')}`);
    await pa.context().close();
  } catch (e) { ok(false, e.message); } finally {
    await browser.close(); srv.kill(); await wait(200); rmSync(dir, { recursive: true, force: true });
  }
  console.log(fail ? 'DASHBOARD PHONE TESTS FAILED' : 'dashboard on a phone: all pass'); process.exit(fail ? 1 : 0);
})();
