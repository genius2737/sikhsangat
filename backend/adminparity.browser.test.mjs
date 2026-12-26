#!/usr/bin/env node
// Browser test for Admin parity (feat_admin_parity): headless Chromium against a real backend in a temp folder, at 1280
// and 360 px. Kirtan library: the search box filters as you type and keeps the text, grade, sort, Clear, No results,
// Hide / Show of one track; table search on the Library page; Hide / Show on Gurus; switched off, none of it shows.
//
//   node backend/adminparity.browser.test.mjs        (ADMIN_PARITY_DATA=<folder> copies library.json, wordsync,
//   pothi.json and kirtan.json from a real data folder; ADMIN_PARITY_SHOT=<file.png> saves the 1280 px page)
//
// Playwright and Chromium come from the same outside-the-repo folder as npm run test:smoke.
import { execFileSync, spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { openMenuOnUse } from './adminmenu.helper.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const WORK = resolve(process.env.SMOKE_DIR || join(tmpdir(), 'sangat-saathi-smoke'));
const TOOLS = join(WORK, 'tools');
const PLAYWRIGHT_VERSION = '1.65.0';

function loadPlaywright() {
  const req = createRequire(join(TOOLS, 'package.json'));
  const installed = (() => { try { return JSON.parse(readFileSync(req.resolve('playwright/package.json'), 'utf8')).version; } catch { return null; } })();
  if (installed !== PLAYWRIGHT_VERSION) {
    mkdirSync(TOOLS, { recursive: true });
    if (!existsSync(join(TOOLS, 'package.json'))) writeFileSync(join(TOOLS, 'package.json'), '{ "private": true }\n');
    execFileSync(`npm install --no-audit --no-fund --prefix "${TOOLS}" playwright@${PLAYWRIGHT_VERSION}`, { stdio: 'inherit', shell: true });
  }
  process.env.PLAYWRIGHT_BROWSERS_PATH = join(WORK, 'browsers');
  execFileSync(process.execPath, [join(dirname(req.resolve('playwright/package.json')), 'cli.js'), 'install', '--only-shell', 'chromium'], { stdio: 'inherit', env: process.env });
  return import(pathToFileURL(req.resolve('playwright')).href).then((m) => (m.chromium ? m : m.default));
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fail = false;
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };

const PW = randomUUID();
const dir = mkdtempSync(join(tmpdir(), 'ss-parity-be-'));
const real = process.env.ADMIN_PARITY_DATA;
if (real) {
  for (const f of ['library.json', 'wordsync', 'pothi.json', 'kirtan.json']) if (existsSync(join(real, f))) cpSync(join(real, f), join(dir, f), { recursive: true });
} else {
  const track = (n, title) => ({ id: `aaaaaaaaaaa${n}`, heading: 'Kirtan and Shabads', artist: 'Bhai Alpha', album: 'Morning', title, url: `https://sikhlive.com/a/${n}.mp3`, page: '', credit: 'Source: SikhLive.com', license: 'Permission given to owner', approved: true });
  writeFileSync(join(dir, 'library.json'), JSON.stringify({ format: 'sangat-saathi-library', importedAt: '2026-12-08T00:00:00Z', source: 'test', count: 3, tracks: [track(1, 'Charlie'), track(2, 'Alpha'), track(3, 'Bravo')] }));
}
const port = 7300 + Math.floor(Math.random() * 90);
const base = `http://localhost:${port}`;
const srv = spawn(process.execPath, ['server.js'], { cwd: HERE, env: { ...process.env, PORT: String(port), DATA_DIR: dir, ADMIN_PASSWORD: PW }, stdio: 'ignore' });
const api = async (m, p, b, t) => {
  const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: b ? JSON.stringify(b) : undefined });
  return { s: r.status, j: await r.json().catch(() => ({})) };
};

(async () => {
  for (let i = 0; i < 100; i++) { try { await fetch(base + '/api/version'); break; } catch { await wait(100); } }
  const t = (await api('POST', '/api/admin/login', { password: PW })).j.token;
  const cfg = (await api('GET', '/api/admin/config', null, t)).j;
  const setSwitch = (v) => api('PUT', '/api/admin/config', { ...cfg, feat_admin_parity: v }, t);
  const kl = async (q) => (await api('GET', `/api/admin/kirtan-library?${q}`, null, t)).j;
  const { chromium } = await loadPlaywright();
  const browser = await chromium.launch({ headless: true });
  try {
    for (const vp of [{ width: 1280, height: 860 }, { width: 360, height: 740 }]) {
      const w = vp.width;
      const ctx = await browser.newContext({ viewport: vp });
      await ctx.route('**/*', (r) => (r.request().url().startsWith(base) ? r.continue() : r.abort('internetdisconnected')));
      const page = openMenuOnUse(await ctx.newPage());
      const errors = [];
      page.on('pageerror', (e) => errors.push('page error: ' + e.message));
      page.on('console', (m) => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) errors.push('console error: ' + m.text()); });
      const openKirtan = async () => { await page.reload({ waitUntil: 'load' }); await page.waitForSelector('#libHealth'); await page.evaluate(() => showKirtanLib()); await page.waitForSelector('#klQ'); };

      await api('POST', '/api/feedback', { category: 'idea', text: 'Test message', screen: 'test', appVersion: '1', language: 'en' });
      await setSwitch('off');
      await page.goto(base + '/admin', { waitUntil: 'load' });
      await page.fill('#pw', PW); await page.click('#loginBtn'); await page.waitForSelector('#libHealth');
      await openKirtan();
      ok(!(await page.$('#klGrade')) && !(await page.$('[data-klhide]')) && !!(await page.$('#klQ')), `${w}px: switched off, the page is as before`);

      await setSwitch('on');
      await openKirtan();
      const total = (await kl('limit=1')).total;
      ok(!!(await page.$('#klGrade')) && !!(await page.$('#klSort')) && await page.isDisabled('#klClear'), `${w}px: search, grade, sort and Clear are there (${total} entries)`);

      const first = (await kl('from=library&sort=title&limit=1')).items[0];
      const t0 = Date.now();
      await page.locator('#klQ').pressSequentially(first.title.slice(0, 12), { delay: 30 });
      await wait(600);
      ok((await page.inputValue('#klQ')) === first.title.slice(0, 12) && await page.evaluate(() => document.activeElement.id === 'klQ'), `${w}px: typing keeps its text and focus (${Date.now() - t0} ms)`);
      ok((await page.textContent('#klResults')).includes(first.title), `${w}px: the results show the match`);
      await page.fill('#klQ', 'zzzz no such track'); await wait(500);
      ok((await page.textContent('#klResults')).includes('No results'), `${w}px: "No results"`);
      await page.click('#klClear'); await wait(600);
      ok((await page.inputValue('#klQ')) === '' && (await page.textContent('#klResults')).includes(total.toLocaleString('en-US')), `${w}px: Clear shows everything again`);
      await page.selectOption('#klSort', 'title'); await wait(600);
      await page.selectOption('#klGrade', 'A'); await wait(600);
      const a = (await kl('grade=A&limit=1')).total;
      ok((await page.textContent('#klResults')).includes(`${a.toLocaleString('en-US')} result`), `${w}px: grade A shows ${a}`);
      await page.click('#klClear'); await wait(600);

      const btn = page.locator('#klResults [data-klhide]').first();
      const id = await btn.getAttribute('data-klhide');
      await btn.click(); await wait(900);
      ok((await kl('hidden=1')).total === 1 && !!(await page.$('#klHidden')), `${w}px: Hide removes one track and offers Hidden tracks`);
      await page.click('#klHidden'); await wait(700);
      await page.click(`#klResults [data-klhide="${id}"]`); await wait(900);
      ok((await kl('hidden=1')).total === 0, `${w}px: Show brings it back`);
      if (await page.$('#klHidden')) { await page.click('#klHidden'); await wait(600); }
      const over = await page.evaluate(() => document.querySelector('#klQ').getBoundingClientRect().right - innerWidth);
      ok(over <= 1, `${w}px: the search box fits the screen`);
      if (w === 1280 && process.env.ADMIN_PARITY_SHOT) await page.screenshot({ path: process.env.ADMIN_PARITY_SHOT });

      await page.evaluate(() => showLibrary()); await page.waitForSelector('[data-tsearch="libHeadings"]');
      await page.fill('[data-tsearch="libHeadings"]', 'zzzz');
      ok(await page.evaluate(() => [...document.querySelector('#libHeadings').tBodies[0].rows].every((r) => r.hidden)), `${w}px: Library headings has a search`);

      await page.evaluate(() => showList('gurus')); await page.waitForSelector('#tbl [data-hide]');
      await page.locator('#tbl [data-hide]').first().click(); await wait(600);
      const hidden = (await api('GET', '/api/admin/hidden', null, t)).j.gurus || [];
      ok(hidden.length === 1 && (await page.textContent('#tbl')).includes('Hidden in the app'), `${w}px: Hide on Gurus marks the row`);
      await page.locator(`#tbl [data-hide="${hidden[0]}"]`).click(); await wait(600);
      ok(!((await api('GET', '/api/admin/hidden', null, t)).j.gurus || []).length, `${w}px: Show on Gurus brings it back`);

      for (const fn of ['showCannotPlay', 'showReviewQueue', 'showNews', 'showFeedback']) { await page.evaluate((f) => window[f](), fn); await wait(500); }
      ok(errors.length === 0, `${w}px: no console errors` + (errors.length ? ': ' + errors.join(' / ') : ''));
      await ctx.close();
    }
  } finally { await browser.close(); }
})().catch((e) => { console.error('FAIL: exception', e); fail = true; }).finally(async () => {
  srv.kill(); await wait(300); // only the test server this script started
  try { rmSync(dir, { recursive: true, force: true, maxRetries: 3 }); } catch {}
  console.log(fail ? 'admin parity browser test FAILED' : 'admin parity browser test passed');
  process.exit(fail ? 1 : 0);
});
