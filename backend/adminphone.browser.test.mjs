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
  const t = (await api('POST', 'login', { password: PW })).token; await api('PUT', 'config', { ...(await api('GET', 'config', null, t)), feat_keyboard: 'on', feat_admin_search: 'on', feat_granths_regroup: 'on', feat_admin_tree_more: 'on' }, t);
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
    // "History" on a button is what was changed; in a Gurdwara's own form it is its history.
    await pa.evaluate(() => localStorage.setItem('ss_admin_lang', 'pa')); await pa.reload(); await pa.waitForSelector('#libHealth', { timeout: 15000 }); await wait(1500);
    await go(pa, '#navKirat'); const btn = await pa.$eval('#main [data-history]', (e) => e.textContent.trim());
    await go(pa, 'nav [data-k="historic_gurdwaras"]');
    await pa.click('#main tbody tr button[data-edit], #main tbody tr .act button.primary, #main tbody tr button:has-text("ਬਦਲੋ")'); await pa.waitForSelector('#dlg[open]'); await wait(300);
    const words = await pa.$$eval('#dlg label', (l) => l.map((e) => e.textContent.trim()));
    ok(btn === 'ਪਿਛਲੀਆਂ ਤਬਦੀਲੀਆਂ' && words.some((x) => x.startsWith('ਇਤਿਹਾਸ')) && !words.some((x) => x.startsWith('ਪਿਛਲੀਆਂ ਤਬਦੀਲੀਆਂ')), `History has its right word on a button and in a form (${btn}; ${words.slice(0, 12).join(' | ')})`);
    await pa.context().close();

    // The menu foot: the theme goes round again and again, and another person can sign in on the same page.
    const two = await open('en-IN', '100');
    const themes = []; for (let i = 0; i < 7; i++) { await two.evaluate(() => document.querySelector('#navTheme').click()); themes.push(await two.$eval('#themeLbl', (e) => e.textContent.replace('Theme: ', ''))); }
    ok(themes.join() === 'light,dark,auto,light,dark,auto,light', `the theme goes round: ${themes}`);
    await api('POST', 'helpers', { name: 'Test Helper', password: 'a helper word' }, t);
    const signIn = async (name, pw) => { await two.fill('#who', name); await two.fill('#pw', pw); await two.click('#loginBtn'); await two.waitForFunction(() => document.querySelector('#app').style.display === 'grid' || document.querySelector('#loginErr').textContent); await wait(1200); return two.evaluate(() => ({ err: document.querySelector('#loginErr').textContent, who: document.querySelector('#whoami').textContent, helpers: !!document.querySelector('#navHelpers').offsetParent || !document.querySelector('#navHelpers').hidden, lists: document.querySelectorAll('nav [data-k="sakhis"]').length, page: document.querySelector('#main h1')?.textContent })); };
    await go(two, 'nav [data-k="sakhis"]'); await two.evaluate(() => document.querySelector('#navOut').click());
    const as = await signIn('Test Helper', 'a helper word');
    ok(!as.err && /Test Helper/.test(as.who) && !as.helpers && as.lists === 1 && as.page === 'Overview', `a helper signs in after the owner signed out: ${JSON.stringify(as)}`);
    await two.evaluate(() => document.querySelector('#navOut').click());
    const own = await signIn('', PW);
    ok(!own.err && /owner/.test(own.who) && own.helpers && own.lists === 1 && own.page === 'Overview', `and the owner again: ${JSON.stringify(own)}`);
    await go(two, '#navSettings');
    const low = await two.evaluate(() => { const lum = (c) => { const [r, g, b] = c.match(/[\d.]+/g).map((x) => { const v = x / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
      return [...document.querySelectorAll('#phone .ptile small')].map((e) => { const a = lum(getComputedStyle(e).color), b = lum(getComputedStyle(e.parentElement).backgroundColor); return [e.textContent, +((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)).toFixed(2)]; }).filter((x) => x[1] < 4.5); });
    const reach = await two.evaluate(() => { document.querySelector('#saveCfg').focus(); return document.activeElement.id; });
    ok(reach !== 'saveCfg', 'Save is not reached with the keyboard while nothing is changed and it is not shown');
    const found = []; for (const q of ['radio', 'ਰੇਡੀਓ', 'ਹੁਕਮਨਾਮਾ', 'zzzz']) { await two.evaluate((v) => { const e = document.querySelector('#mq'); e.value = v; e.dispatchEvent(new Event('input')); }, q); found.push(await two.evaluate(() => [...document.querySelectorAll('nav .gitems .item')].filter((a) => !a.classList.contains('mhide')).length)); }
    await two.evaluate(() => { const e = document.querySelector('#mq'); e.value = ''; e.dispatchEvent(new Event('input')); });
    ok(found[0] > 0 && found[1] > 0 && found[2] > 0 && found[3] === 0, `a page of the menu is found by its English or its Punjabi name (${found})`);
    // A whole screen (Gurus) can be neither moved, renamed nor hidden in the Structure editor: a found one offers none of them.
    await go(two, '#navTree'); await two.fill('#stq', 'gurus'); await two.waitForSelector('#stFound .st-hit'); await wait(500);
    const acts = (sel, what) => two.$$eval(sel, (l, w) => { const e = l.find((x) => x.querySelector(w).textContent.trim() === 'Gurus'); return e ? [...e.querySelectorAll('button')].map((b) => b.textContent.trim()) : null; }, what);
    const inTree = await acts('#stFound .st-hit', 'b'), hidden = await two.evaluate(() => /whole screen/.test([...document.querySelectorAll('#stFound .st-hit')].map((e) => e.textContent).join()));
    await two.fill('#gq', 'gurus'); await two.waitForSelector('#gs-tree .gs-hit'); await wait(300); const inAll = await acts('#gs-tree .gs-hit', '.open');
    ok(inTree && !inTree.some((x) => /Move|Rename|Hide/.test(x)) && hidden && inAll && !inAll.some((x) => /Move|Rename|Hide/.test(x)), `a whole screen that is found offers nothing it would refuse (${JSON.stringify([inTree, inAll, hidden])})`);
    ok(!low.length, `the small names in the picture of the app can be read (too pale: ${JSON.stringify(low)})`);
    await two.context().close();
  } catch (e) { ok(false, e.message); } finally {
    await browser.close(); srv.kill(); await wait(200); rmSync(dir, { recursive: true, force: true });
  }
  console.log(fail ? 'DASHBOARD PHONE TESTS FAILED' : 'dashboard on a phone: all pass'); process.exit(fail ? 1 : 0);
})();
