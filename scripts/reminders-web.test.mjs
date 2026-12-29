#!/usr/bin/env node
// Web check for calendar reminders (feat_reminders_fix, job 119): builds the web app, opens /calendar at phone (390) and desktop
// (1280) width with the switch on, adds / lists / edits / switches off / deletes a reminder, checks it is kept after a reload,
// and runs "Send me a test reminder in 1 minute" on a fake clock with a fake Notification API.
//   SMOKE_DIR=<folder outside the repo, on L:> npm run test:reminders-web      (REMINDERS_SKIP_BUILD=1 reuses the last build)
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WORK = resolve(process.env.SMOKE_DIR || join(tmpdir(), 'sangat-saathi-smoke'));
const WEB = join(WORK, 'web-reminders');
const TOOLS = join(WORK, 'tools');
const API = 'http://api.test';
const isWin = process.platform === 'win32';
if (WORK === ROOT || WORK.startsWith(ROOT + sep)) { console.error('SMOKE_DIR must be outside the repo'); process.exit(1); }
const quote = (a) => (/^[\w@./:=-]+$/.test(a) ? a : `"${a.replace(/"/g, '\\"')}"`);
const run = (cmd, args, opts = {}) => {
  const env = { ...process.env, PLAYWRIGHT_BROWSERS_PATH: join(WORK, 'browsers'), ...(opts.env || {}) };
  if (isWin) execFileSync([cmd, ...args].map(quote).join(' '), { stdio: 'inherit', shell: true, ...opts, env });
  else execFileSync(cmd, args, { stdio: 'inherit', ...opts, env });
};
async function playwright() {
  process.env.PLAYWRIGHT_BROWSERS_PATH = join(WORK, 'browsers');
  const req = createRequire(join(TOOLS, 'package.json'));
  try { req.resolve('playwright'); } catch {
    mkdirSync(TOOLS, { recursive: true });
    if (!existsSync(join(TOOLS, 'package.json'))) writeFileSync(join(TOOLS, 'package.json'), '{ "private": true }\n');
    run('npm', ['install', '--no-audit', '--no-fund', '--prefix', TOOLS, 'playwright@1.65.0']);
    execFileSync(process.execPath, [join(dirname(req.resolve('playwright/package.json')), 'cli.js'), 'install', '--only-shell', 'chromium'], { stdio: 'inherit', env: process.env });
  }
  const m = await import(pathToFileURL(req.resolve('playwright')).href);
  return m.chromium ? m : m.default;
}
if (!(process.env.REMINDERS_SKIP_BUILD === '1' && existsSync(join(WEB, 'index.html')))) {
  console.log(`Building the web app into ${WEB}`);
  run('npx', ['expo', 'export', '--platform', 'web', '--output-dir', WEB, '--clear'], { cwd: ROOT, env: { EXPO_PUBLIC_API_URL: API } });
}
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.ttf': 'font/ttf', '.ico': 'image/x-icon', '.svg': 'image/svg+xml' };
const server = createServer((req, res) => {
  const p = decodeURIComponent((req.url || '/').split('?')[0]);
  let f = join(WEB, p);
  if (!f.startsWith(WEB) || !existsSync(f) || statSync(f).isDirectory()) f = existsSync(join(WEB, p + '.html')) ? join(WEB, p + '.html') : join(WEB, 'index.html');
  res.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' });
  res.end(readFileSync(f));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const origin = `http://127.0.0.1:${server.address().port}`;
const { chromium } = await playwright();
const browser = await chromium.launch({ headless: true });
let failures = 0, passed = 0;
const check = async (name, fn) => { try { await fn(); passed++; console.log(`ok  : ${name}`); } catch (e) { failures++; console.log(`FAIL: ${name}\n   ${String(e.message).split('\n')[0].slice(0, 300)}`); } };
const assert = (c, m) => { if (!c) throw new Error(m); };
const json = (o) => ({ status: 200, body: JSON.stringify(o), headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' } });

for (const [width, height] of [[390, 800], [1280, 800]]) {
  const context = await browser.newContext({ viewport: { width, height }, serviceWorkers: 'block' });
  await context.addInitScript(() => {
    if (!localStorage.getItem('sangat-saathi:onboarding:v1')) localStorage.setItem('sangat-saathi:onboarding:v1', JSON.stringify({ done: true, lang: 'en', permissions: {} }));
    window.__shown = [];
    window.Notification = class { constructor(t, o) { window.__shown.push([t, o && o.body]); } static permission = 'default'; static requestPermission = async () => { window.Notification.permission = 'granted'; return 'granted'; }; };
  });
  await context.route('**/*', (r) => {
    const u = r.request().url();
    if (!u.startsWith(API)) return r.continue();
    if (u.includes('/api/content')) return r.fulfill(json({ version: 1, config: { feat_calendar: 'on', feat_reminders_fix: 'on' } }));
    if (u.includes('/api/events')) return r.fulfill(json([]));
    return r.fulfill(json({}));
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
  page.on('console', (m) => { if (m.type() === 'error' && !/api\.test|Failed to load resource|ERR_/.test(m.text())) errors.push(m.text().slice(0, 200)); });
  await page.clock.install();
  const tag = `[${width}px]`;
  const tick = () => page.clock.runFor(1000); // the fake clock also freezes the sheet's slide animation
  const body = async () => (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ');
  const box = (label) => page.getByRole('button', { name: new RegExp(`^${label}: `) });
  const pick = async (label, choice) => {
    await box(label).click(); await tick();
    const row = page.getByRole('option', { name: new RegExp(`^${choice}(,|$)`) }).first();
    // The list draws its rows as it is scrolled, as a finger would.
    for (let i = 0; i < 12 && !(await row.count()); i++) { await page.getByRole('option').last().scrollIntoViewIfNeeded(); await tick(); }
    await row.click(); await tick();
  };
  await page.goto(origin + '/calendar', { waitUntil: 'networkidle', timeout: 60000 });
  await page.clock.runFor(500);
  await check(`${tag} My reminders panel and the honest web note show`, async () => {
    await page.getByText('My reminders').first().waitFor({ timeout: 15000 }).catch(() => {}); // the page is read in when it is opened
    await page.clock.runFor(500);
    const t = await body();
    assert(t.includes('My reminders'), 'no My reminders heading');
    assert(/only while it is open|even when this page is closed/.test(t), 'no honest web note');
    assert(/No reminders yet/.test(t), 'no empty state');
  });
  await check(`${tag} add a custom yearly reminder; it is listed with its next time`, async () => {
    await page.getByRole('button', { name: 'Add a reminder' }).first().click(); await tick();
    const d = new Date(Date.now() + 10 * 86400000);
    await page.getByLabel('Name', { exact: true }).first().fill('Family gurpurab');
    await pick('Day', String(d.getDate())); await pick('Month', d.toLocaleDateString('en', { month: 'long' }));
    assert(await box('Year').count() === 1, 'the year is not offered for a day that comes once');
    await page.getByRole('switch', { name: 'Repeat every year' }).click();
    assert(await box('Year').count() === 0, 'a day that comes every year needs no year');
    await page.getByRole('button', { name: 'Save' }).first().click(); await tick();
    await page.getByText('Reminder saved.').first().waitFor({ timeout: 8000 });
    const t = await body();
    assert(t.includes('Family gurpurab') && /1 day before, 08:00, Every year/.test(t) && /Next:/.test(t), 'row missing: ' + t.slice(0, 300));
  });
  await check(`${tag} too-late and bad dates give a clear message`, async () => {
    await page.getByRole('button', { name: 'Add a reminder' }).first().click(); await tick();
    await page.getByLabel('Name', { exact: true }).first().fill('Old');
    await page.getByRole('button', { name: 'Save' }).first().click(); await tick();
    await page.getByText('Please choose the day and the month.').first().waitFor({ timeout: 5000 });
    // Today, one day before: that moment has gone by.
    const now = new Date();
    await pick('Day', String(now.getDate())); await pick('Month', now.toLocaleDateString('en', { month: 'long' }));
    await page.getByRole('button', { name: 'Save' }).first().click(); await tick();
    await page.getByText(/already passed/).first().waitFor({ timeout: 5000 });
    // A day that is not there cannot be chosen: February has no 30.
    await pick('Month', 'February'); await box('Day').click(); await tick();
    // The list opens at the chosen day and draws the rows around it a moment later, by the real clock, not the test's.
    for (let i = 0; i < 25 && !(await page.getByRole('option', { name: /^28(,|$)/ }).count()); i++) { await page.waitForTimeout(200); await tick(); }
    assert(await page.getByRole('option', { name: /^28(,|$)/ }).count() === 1 && await page.getByRole('option', { name: /^30(,|$)/ }).count() === 0, 'February offers a 30th day');
    // Escape closes the list, not the form under it.
    await page.keyboard.press('Escape'); await tick(); await page.waitForTimeout(400); await tick();
    assert(await page.getByRole('option').count() === 0 && await page.getByLabel('Name', { exact: true }).first().inputValue({ timeout: 3000 }) === 'Old', 'Escape in the list closed the form too');
    await page.getByRole('button', { name: 'Cancel' }).first().click(); await tick();
  });
  await check(`${tag} kept after a reload; switch off; delete`, async () => {
    await page.reload({ waitUntil: 'networkidle' });
    await page.clock.runFor(500);
    assert((await body()).includes('Family gurpurab'), 'lost after reload');
    await page.getByRole('switch', { name: /Family gurpurab/ }).click(); await tick();
    assert(/Off/.test(await body()), 'not off');
    page.once('dialog', (d) => d.accept());
    await page.getByRole('button', { name: /Delete: Family gurpurab/ }).click(); await tick();
    await page.getByText('Reminder deleted.').first().waitFor({ timeout: 5000 }).catch(() => {});
    assert(!(await body()).includes('Family gurpurab'), 'still listed');
  });
  await check(`${tag} test reminder arrives after 1 minute (fake clock) and no sooner`, async () => {
    await page.getByRole('button', { name: 'Send me a test reminder in 1 minute' }).first().click();
    await page.getByText(/Keep this page open/).first().waitFor({ timeout: 5000 });
    await page.clock.runFor(30000);
    assert((await page.evaluate(() => window.__shown.length)) === 0, 'came early');
    await page.clock.runFor(31000);
    assert((await page.evaluate(() => window.__shown.length)) === 1, 'did not arrive');
  });
  await check(`${tag} no sideways scroll, no console errors`, async () => {
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'page wider than screen');
    assert(errors.length === 0, errors.join(' | '));
  });
  if (process.env.SHOT_DIR) await page.screenshot({ path: join(process.env.SHOT_DIR, `reminders-${width}.png`), fullPage: true });
  await context.close();
}
await browser.close(); server.close();
console.log(`${passed} passed, ${failures} failed`);
process.exit(failures ? 1 : 0);
