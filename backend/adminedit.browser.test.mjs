#!/usr/bin/env node
// Browser test for the dashboard's add, edit, save and delete (Sakhis): headless Chromium against a real backend in a temp
// folder, at 1280 and 360 px. Checks the empty-form message, Add, Edit, Save, Cancel with changes (asks), a request over the
// size limit (says so), a reload, Delete (Cancel keeps it, Delete removes it) and no console errors. Nothing touches backend/data/.
//
//   node backend/adminedit.browser.test.mjs   (part of npm run test:admin-edit; ADMIN_EDIT_SKIP_BROWSER=1 skips it)
//
// Playwright and Chromium come from the same outside-the-repo folder as npm run test:smoke.
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { openMenuOnUse } from './adminmenu.helper.mjs';

if (process.env.ADMIN_EDIT_SKIP_BROWSER === '1') { console.log('Admin edit browser test skipped (ADMIN_EDIT_SKIP_BROWSER=1)'); process.exit(0); }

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

const PW = 'testpw-edit-browser';
const dir = mkdtempSync(join(tmpdir(), 'ss-edit-be-'));
const port = 7200 + Math.floor(Math.random() * 90); // not the 6665-6669 range: fetch refuses those ports
const base = `http://localhost:${port}`;
const srv = spawn(process.execPath, ['server.js'], { cwd: HERE, env: { ...process.env, PORT: String(port), DATA_DIR: dir, ADMIN_PASSWORD: PW }, stdio: 'ignore' });
const api = async (m, p, b, t) => {
  const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: b ? JSON.stringify(b) : undefined });
  return { s: r.status, j: await r.json().catch(() => ({})) };
};

(async () => {
  for (let i = 0; i < 100; i++) { try { await fetch(base + '/api/version'); break; } catch { await wait(100); } }
  const t = (await api('POST', '/api/admin/login', { password: PW })).j.token;
  const sakhis = async () => (await api('GET', '/api/admin/sakhis', null, t)).j;
  const { chromium } = await loadPlaywright();
  const browser = await chromium.launch({ headless: true });
  try {
    for (const vp of [{ width: 1280, height: 860 }, { width: 360, height: 740 }]) {
      const w = vp.width, tag = 'Zzedit' + w;
      const ctx = await browser.newContext({ viewport: vp });
      await ctx.route('**/*', (r) => (r.request().url().startsWith(base) ? r.continue() : r.abort('internetdisconnected')));
      const page = openMenuOnUse(await ctx.newPage());
      const errors = [];
      page.on('pageerror', (e) => errors.push('page error: ' + e.message));
      page.on('console', (m) => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) errors.push('console error: ' + m.text()); });
      await page.goto(base + '/admin', { waitUntil: 'load' });
      await page.fill('#pw', PW); await page.click('#loginBtn');
      await page.waitForSelector('#mq', { state: 'attached', timeout: 15000 }); // the dashboard opens on Overview, not on a list
      const openList = async (k) => {
        await page.evaluate(() => { const x = document.querySelector('#tbl'); if (x) x.dataset.old = '1'; });
        await page.click(`nav [data-k="${k}"]`);
        await page.waitForSelector('#tbl:not([data-old])', { timeout: 10000 }); await wait(150);
      };
      const row = `#tbl tr[data-id]:has-text("${tag}")`;
      await openList('sakhis');
      const n0 = (await sakhis()).length;

      await page.click('#add'); await page.waitForSelector('#dlg[open]');
      await page.click('#save'); await wait(200);
      ok((await page.textContent('#f0-err')).includes('required') && (await sakhis()).length === n0, `${w}px: an empty Add says what is missing and saves nothing`);
      await page.fill('#f0', tag + ' Title'); await page.fill('#f3', 'A story for the test.');
      await page.click('#save'); await wait(500);
      ok(!(await page.isVisible('#dlg[open]')) && (await sakhis()).length === n0 + 1 && await page.isVisible(row), `${w}px: Add saves, closes and lists the row`);

      await page.click(`${row} button[data-e]`); await page.waitForSelector('#dlg[open]');
      ok((await page.inputValue('#f0')) === tag + ' Title', `${w}px: Edit opens with the saved title`);
      await page.fill('#f0', tag + ' Edited'); await page.click('#save'); await wait(500);
      let rows = await sakhis();
      ok(rows.filter((x) => x.title === tag + ' Edited').length === 1 && !rows.some((x) => x.title === tag + ' Title'), `${w}px: Save changes keeps one row with the new title`);

      await page.click(`${row} button[data-e]`); await page.waitForSelector('#dlg[open]');
      await page.fill('#f0', 'Not saved'); await page.click('#cancel'); await wait(250);
      ok(await page.isVisible('dialog[open]:has-text("Discard")'), `${w}px: Cancel with changes asks first`);
      await page.click('dialog[open] #askYes'); await wait(250);
      ok(!(await sakhis()).some((x) => x.title === 'Not saved'), `${w}px: a discarded change is not saved`);

      // too large: the dialog says so (it used to fail with a dropped connection)
      await page.click(`${row} button[data-e]`); await page.waitForSelector('#dlg[open]');
      await page.fill('#f3', 'b'.repeat(2_000_000));
      await page.click('#save'); await wait(1500);
      ok(/too large/i.test(await page.textContent('#formErr')), `${w}px: a request over the limit says "Request too large"`);
      await page.click('#cancel'); await wait(250);
      const yes = await page.$('dialog[open] #askYes'); if (yes) { await yes.click(); await wait(250); }

      await page.reload({ waitUntil: 'load' }); await page.waitForSelector('#mq', { state: 'attached' });
      await openList('sakhis'); await page.fill('#q', tag); await wait(200);
      ok(await page.isVisible(row), `${w}px: after a reload the row is still there`);
      await page.click(`${row} button[data-d]`); await wait(250);
      await page.click('dialog[open] button:has-text("Cancel")'); await wait(250);
      ok((await sakhis()).length === n0 + 1, `${w}px: Cancel on Delete keeps the row`);
      await page.click(`${row} button[data-d]`); await wait(250);
      await page.click('dialog[open] button.danger'); await wait(500);
      ok((await sakhis()).length === n0 && (await page.$$('#tbl tr[data-id]')).length === 0, `${w}px: Delete removes it from the server and the table`);

      if (w < 700) {
        await page.fill('#q', ''); await page.click('#add'); await page.waitForSelector('#dlg[open]');
        const box = await page.$eval('#dlg', (d) => { const b = d.getBoundingClientRect(); return { l: b.left, r: b.right, w: innerWidth }; });
        const sb = await page.$eval('#save', (b) => b.getBoundingClientRect().height);
        ok(box.l >= 0 && box.r <= box.w + 1 && sb >= 40, `${w}px: the form fits the screen and Save is at least 40 px tall`);
        await page.keyboard.press('Escape'); await wait(200);
      }
      ok(errors.length === 0, `${w}px: no console errors` + (errors.length ? ': ' + errors.join(' / ') : ''));

      // A slow answer for the page you left must not draw over, or break, the page you are on now.
      if (w >= 700) {
        for (const [slow, from, to, heading] of [['**/api/admin/sakhis', 'nav [data-k="sakhis"]', '#navPothi', 'Kirtan Pothi'], ['**/api/admin/pothi', '#navPothi', 'nav [data-k="sakhis"]', 'Sakhis']]) {
          await ctx.route(slow, async (r) => { await wait(1200); await r.continue(); });
          await page.click(from); await wait(100); await page.click(to); await wait(2500);
          const h1 = await page.textContent('#main h1').catch(() => '');
          ok(h1.includes(heading) && !(await page.textContent('#main')).includes('This page did not load') && !(await page.getAttribute('#main', 'aria-busy')),
            `a late answer for ${from} leaves ${heading} on screen (shows "${h1}")`);
          await ctx.unroute(slow);
        }
      }
      await ctx.close();
    }
  } finally { await browser.close(); }
})().catch((e) => { console.error('FAIL: exception', e); fail = true; }).finally(async () => {
  srv.kill(); await wait(300);
  try { rmSync(dir, { recursive: true, force: true, maxRetries: 3 }); } catch {}
  console.log(fail ? 'dashboard add/edit/delete browser test FAILED' : 'dashboard add/edit/delete browser test passed');
  process.exit(fail ? 1 : 0);
});
