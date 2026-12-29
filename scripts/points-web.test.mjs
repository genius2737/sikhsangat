#!/usr/bin/env node
// Seva and streak (feat_points) in a browser: off, guest, a mala and a paath counted, signing in and moving them, the
// leaderboard, offline, and the dashboard page. Phone width (390) and desktop (1280).
//   npm run test:points-web      (after npm run test:smoke once, for Playwright)
// Starts this branch's backend on a free port (never 4000) with an empty data folder. The bani's text comes from the
// live BaniDB, so it needs the internet. SHOT_DIR=<folder> saves screenshots; PLAYER_SKIP_BUILD=1 reuses the web build.
import { execFileSync, spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WORK = resolve(process.env.SMOKE_DIR || join(tmpdir(), 'sangat-saathi-smoke'));
const WEB = join(WORK, 'web-player');
const SHOTS = process.env.SHOT_DIR;
const API = 'http://api.test';
const PASSWORD = 'points-' + Math.random().toString(36).slice(2);

function build() {
  if (process.env.PLAYER_SKIP_BUILD === '1' && existsSync(join(WEB, 'index.html'))) return;
  execFileSync(`npx expo export --platform web --output-dir "${WEB}" --clear`, { stdio: 'inherit', shell: true, cwd: ROOT, env: { ...process.env, EXPO_PUBLIC_API_URL: API } });
}
async function playwright() {
  const req = createRequire(join(WORK, 'tools', 'package.json'));
  process.env.PLAYWRIGHT_BROWSERS_PATH = join(WORK, 'browsers');
  const m = await import(pathToFileURL(req.resolve('playwright')).href);
  return m.chromium ? m : m.default;
}
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.ttf': 'font/ttf', '.ico': 'image/x-icon' };
const listen = (s) => new Promise((ok) => s.listen(0, '127.0.0.1', () => ok(s.address().port)));
function serveWeb() {
  return createServer((req, res) => {
    const p = decodeURIComponent((req.url || '/').split('?')[0]);
    let f = join(WEB, p);
    if (!f.startsWith(WEB) || !existsSync(f) || statSync(f).isDirectory()) f = existsSync(join(WEB, p + '.html')) ? join(WEB, p + '.html') : join(WEB, 'index.html');
    res.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' });
    res.end(readFileSync(f));
  });
}

let passed = 0, failed = 0, onFail = async () => {};
async function check(name, fn) {
  try { await fn(); passed++; console.log('ok  :', name); }
  catch (e) { failed++; await onFail().catch(() => {}); console.log(`FAIL: ${name}\n        ${String(e.message || e).split('\n').slice(0, 3).join(' | ').slice(0, 500)}`); }
}
const assert = (c, m) => { if (!c) throw new Error(m); };

build();
const { chromium } = await playwright();
const data = mkdtempSync(join(tmpdir(), 'ss-points-web-'));
const probe = createServer();
const port = await listen(probe);
await new Promise((ok) => probe.close(ok));
if (port === 4000) throw new Error('refusing port 4000');
const server = spawn(process.execPath, ['server.js'], { cwd: join(ROOT, 'backend'), env: { ...process.env, DATA_DIR: data, PORT: String(port), HUKAMNAMA_SCHEDULER: 'off', RADIO_CHECK: 'off', LIBRARY_CHECK: 'off', ADMIN_PASSWORD: PASSWORD }, stdio: 'ignore' });
const base = `http://127.0.0.1:${port}`;
for (let i = 0; i < 80; i++) { try { if ((await fetch(base + '/api/content')).ok) break; } catch {} await new Promise((r) => setTimeout(r, 250)); }
const j = async (method, path, body, token) => (await fetch(base + path, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: body ? JSON.stringify(body) : undefined })).json();
const admin = (await j('POST', '/api/admin/login', { password: PASSWORD })).token;
const setSwitches = async (patch) => j('PUT', '/api/admin/config', { ...(await j('GET', '/api/admin/config', null, admin)), ...patch }, admin);

const web = serveWeb();
const origin = `http://127.0.0.1:${await listen(web)}`;
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
let offline = false;
await context.route(`${API}/**`, async (r) => {
  const u = r.request().url(), m = r.request().method();
  if (offline && u.includes('/api/points')) return r.abort();
  const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' };
  if (m === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
  const headers = r.request().headers();
  const res = await fetch(base + u.slice(API.length), { method: m, headers: { 'content-type': 'application/json', ...(headers.authorization ? { authorization: headers.authorization } : {}) }, body: m === 'GET' || m === 'HEAD' ? undefined : r.request().postDataBuffer() });
  return r.fulfill({ status: res.status, body: Buffer.from(await res.arrayBuffer()), headers: { 'Content-Type': res.headers.get('content-type') || 'application/json', ...cors } });
});
// POINTS_SAMPLE_BANI=1, or BaniDB cannot be reached: so the stored BaniDB answer of scripts/samples stands in for the bani's text.
if (process.env.POINTS_SAMPLE_BANI === '1' || !(await fetch('https://api.banidb.com/v2/banis/9?length=s', { signal: AbortSignal.timeout(20000) }).then((r) => r.ok, () => false))) {
  console.log('Text: the saved BaniDB answer of scripts/samples');
  const sample = readFileSync(join(ROOT, 'scripts', 'samples', 'banis-27.json'));
  await context.route('https://api.banidb.com/**', (r) => (/\/banis\/9(\?|$)/.test(r.request().url()) ? r.fulfill({ status: 200, body: sample, headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' } }) : r.abort()));
}
const page = await context.newPage();
const errors = [];
const watch = (p) => {
  p.on('pageerror', (e) => errors.push(`${p.url()}: ${String(e.stack || e.message).replace(/\s+/g, ' ').slice(0, 400)}`));
  // Refused and cut-off requests are what some steps are about; anything else the console says is a fault.
  p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(`${p.url()}: ${m.text().slice(0, 200)}`); });
};
watch(page);
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const shot = async (p, name) => { if (SHOTS) await p.screenshot({ path: join(SHOTS, name + '.png'), fullPage: true }); };
onFail = () => shot(page, `fail-${failed}`);
const go = async (p) => { await page.goto(origin + p, { waitUntil: 'networkidle', timeout: 60000 }); await page.waitForTimeout(700); };
// Only what is on screen: earlier screens of the stack stay in the page, hidden.
const see = (t) => page.getByText(t, { exact: false }).filter({ visible: true }).first().waitFor({ timeout: 20000 });
const btn = (name) => page.getByRole('button', { name }).filter({ visible: true }).first();
// The page's own language is a drop-down (src/listen/PageLanguage.tsx); its caption is in the language chosen now.
const language = async (name) => { await btn(/: (English|ਪੰਜਾਬੀ|हिन्दी|हिंदी)$/).click(); await page.getByRole('option', { name: new RegExp(`^${name}(,|$)`) }).click(); };
// The bani's own lines are on the screen (the credit stands on the Credits page only, 2f4bfad).
const textIsHere = () => page.waitForFunction(() => (document.body.innerText.match(/[\u0A00-\u0A7F]{2,}[^\n]*॥/g) || []).length > 10, null, { timeout: 20000 });
const body = () => page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
const noSideways = async (label) => {
  const w = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert(w <= 1, `${label}: ${w} px past the right edge`);
};

try {
  await check('off: no way in from Home or More, and /seva says it is not switched on', async () => {
    await go('/');
    assert(!/Seva and streak|ਸੇਵਾ ਅਤੇ ਲੜੀ/.test(await body()), 'Home shows it while off');
    await go('/more');
    assert(!(await body()).includes('Seva and streak'), 'More shows it while off');
    await go('/seva'); await see('not switched on');
    await go('/seva/board'); await see('not switched on');
  });

  await setSwitches({ feat_points: 'on', feat_accounts: 'on' });
  // Short minimum times, so the run does not read Chaupai Sahib for its real minutes.
  await j('PUT', '/api/admin/points/config', { minSeconds: { 9: 5 }, minMalaSeconds: 2 }, admin);

  await check('the app language first (English); a chip tapped on Seva holds there and never changes Home', async () => {
    await go('/seva'); await see('Light your diya today');
    await language('ਪੰਜਾਬੀ'); await see('ਅੱਜ ਆਪਣਾ ਦੀਵਾ ਜਗਾਓ');
    await go('/seva'); await see('ਅੱਜ ਆਪਣਾ ਦੀਵਾ ਜਗਾਓ');
    await go('/'); assert(/Seva and streak/.test(await body()) && !/ਸੇਵਾ/.test(await body()), 'Home left the app language');
    await go('/seva'); await language('English'); await see('Light your diya today');
  });
  await check('guest: Home and More lead there; an unlit diya, an empty calendar and no scolding words', async () => {
    await go('/');
    await btn(/Seva and streak/).click(); await see('Light your diya today');
    await see('Devotion is not a contest'); await see('kept on this phone');
    assert(!/lost|broken|missed|score/i.test(await body()), 'shaming or score words');
    await noSideways('seva');
    await shot(page, 'app-390-seva-empty');
    await go('/more'); await btn(/Seva and streak/).click(); await see('Light your diya today');
  });
  await check('guest: every button on the screen (tabs, months, languages, Nitnem, Simran, board, account)', async () => {
    for (const tab of ['This month', 'All time', 'This week']) await btn(tab).click();
    assert(await btn('Earlier month').isDisabled() && await btn('Later month').isDisabled(), 'months with nothing in them can be opened');
    await language('ਪੰਜਾਬੀ'); await see('ਅੱਜ ਆਪਣਾ ਦੀਵਾ ਜਗਾਓ'); await shot(page, 'app-390-seva-punjabi');
    await language('हिन्दी'); await see('आज अपना दीया जलाएँ');
    await language('English'); await see('Light your diya today');
    await btn('Open Nitnem').click(); await page.waitForURL(/nitnem/);
    await go('/seva'); await btn('Open Simran').click(); await page.waitForURL(/simran/);
    await go('/seva'); await btn('Save them online').click(); await page.waitForURL(/account/);
    await go('/seva'); await btn(/Sangat leaderboard/).click(); await see('Reading the board needs no account'); await see('No one is on the board');
    await shot(page, 'app-390-board-guest');
    await btn('Sign in').click(); await page.waitForURL(/account/);
  });

  await check('a mala is counted at 108 and lights the diya; Simran links to it', async () => {
    await go('/simran');
    for (let i = 0; i < 11; i++) { await btn('Add 10').click(); await page.waitForTimeout(350); }
    await page.waitForTimeout(500);
    await btn(/Seva and streak/).click(); await see('Your diya is lit today'); await see('Malas: 1');
    assert(!/day streak/i.test(await body()), 'the old goal streak words still show');
  });
  await check('a paath counts when read to the end, not when opened', async () => {
    await go('/bani/9'); await textIsHere();
    await page.waitForTimeout(16500);
    await go('/seva'); await see('Paaths: 0');
    await go('/bani/9'); await textIsHere();
    // Read through, screen by screen: a jump to the last line is not a paath (H3: most of the lines must have been on screen).
    for (let left = 1, k = 0; left > 0 && k < 200; k++) {
      left = await page.evaluate(() => { let l = 0; for (const e of document.querySelectorAll('div')) if (e.scrollHeight > e.clientHeight + 100 && getComputedStyle(e).overflowY === 'auto') { e.scrollTop += e.clientHeight * 0.6; l = Math.max(l, e.scrollHeight - e.clientHeight - e.scrollTop - 2); } return l; });
      await page.waitForTimeout(350);
    }
    await page.waitForTimeout(16500);
    await go('/seva'); await see('Paaths: 1'); await see('Malas: 1');
    const all = await body();
    assert(/Total\s*\d+/.test(all) && !/Total\s*0\b/.test(all), 'no total');
    await shot(page, 'app-390-seva-lit');
  });

  await check('sign up, move the phone records to the account, and the figures come from the server', async () => {
    await go('/account'); await btn('Make an account').click();
    await page.getByLabel(/username/i).first().fill('tester68');
    await page.getByLabel(/^password$/i).first().fill('a long test pass 68');
    await page.getByLabel(/again/i).first().fill('a long test pass 68');
    await page.getByRole('checkbox').first().click();
    await btn('Make my account').click();
    await btn('I have saved my code').click();
    await btn(/Seva and streak/).click(); await see('not in your account yet');
    await shot(page, 'app-390-seva-offer');
    await btn('Move to my account').click();
    await page.getByText('not in your account yet').waitFor({ state: 'hidden', timeout: 20000 });
    await see('Paaths: 1');
    assert(!(await body()).includes('kept on this phone'), 'still says guest');
  });

  await check('board: a bad nickname is refused in words, a good one joins, the own place stays at the bottom, and leaving', async () => {
    await btn(/Sangat leaderboard/).click();
    await page.getByRole('switch', { name: 'Show me on the board' }).click();
    const nick = page.getByLabel('Nickname').filter({ visible: true }).first();
    await nick.fill('me@example.com'); await btn('Save').click(); await see('nickname is');
    await nick.fill('Chardi Kala'); await btn('Save').click(); await see('Your place: 1'); await see('Chardi Kala (you)');
    for (const tab of ['This month', 'All time', 'This week']) { await btn(tab).click(); await see('Your place: 1'); }
    await noSideways('board');
    await shot(page, 'app-390-board-joined');
    await page.getByRole('switch', { name: 'Show me on the board' }).click();
    await see('You are not on the board'); await see('No one is on the board');
    await page.getByRole('switch', { name: 'Show me on the board' }).click();
    await page.getByLabel('Nickname').filter({ visible: true }).first().fill('Chardi Kala'); await btn('Save').click(); await see('Your place: 1');
  });

  await check('offline: the screen says so, keeps its figures and retries', async () => {
    offline = true;
    await go('/seva'); await see('cannot be reached'); await see('Paaths: 1');
    await shot(page, 'app-390-seva-offline');
    await go('/seva/board'); await see('could not be loaded');
    offline = false;
    await btn('Try again').click(); await see('Chardi Kala');
  });

  await check('desktop width, dark: the screens hold together', async () => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await go('/seva'); await see('Your points'); await noSideways('seva 1280'); await shot(page, 'app-1280-seva');
    await go('/settings?page=display'); await page.getByRole('switch', { name: /dark/i }).first().click(); await page.waitForTimeout(600);
    await go('/seva'); await see('Your points'); await shot(page, 'app-1280-seva-dark');
    await go('/seva/board'); await see('Chardi Kala'); await shot(page, 'app-1280-board-dark');
    await page.setViewportSize({ width: 390, height: 844 });
    await go('/seva'); await see('Your points'); await shot(page, 'app-390-seva-dark');
  });

  // ---------- the dashboard ----------
  const dash = await context.newPage();
  watch(dash);
  onFail = () => shot(dash, `fail-admin-${failed}`);
  await dash.setViewportSize({ width: 1280, height: 900 });
  await dash.goto(base + '/admin', { waitUntil: 'networkidle' });
  await dash.fill('#pw', PASSWORD); await dash.click('#loginBtn');
  await dash.waitForSelector('#app', { state: 'visible' });
  await dash.waitForSelector('#mq'); // the dashboard opens on its Overview, with the grouped menu
  await dash.waitForLoadState('networkidle');
  const open = async () => { await dash.fill('#mq', 'Seva'); await dash.click('#navPoints'); await dash.waitForSelector('#ptForm'); };

  await check('dashboard: the calculator follows the form before it is saved; bani search; save; proposed numbers', async () => {
    await open();
    await dash.waitForFunction(() => /points/.test(document.querySelector('#ptcOut').textContent));
    const before = await dash.textContent('#ptcOut');
    await dash.fill('#ptZ', '9');
    await dash.waitForFunction((b) => document.querySelector('#ptcOut').textContent !== b, before);
    assert((await dash.textContent('#ptcOut')).includes('malas 9'), `Amritvela off, one mala at 9: ${await dash.textContent('#ptcOut')}`);
    await dash.fill('#ptFind', 'japu');
    const shown = await dash.$$eval('#ptForm [data-bani]', (rows) => rows.filter((r) => !r.hidden).length);
    assert(shown >= 0 && shown < 20, 'the bani search does not narrow');
    await dash.fill('#ptFind', 'zzzz'); await dash.waitForSelector('#ptNone', { state: 'visible' });
    await dash.fill('#ptFind', '');
    await shot(dash, 'admin-1280-formula');
    await dash.click('#ptForm button[type=submit]'); await dash.click('#askYes'); // it asks first: everybody's points change
    await dash.waitForFunction(() => /Formula saved/.test(document.querySelector('#toast').textContent));
    assert((await j('GET', '/api/admin/points/config', null, admin)).config.z === 9, 'not saved');
    await dash.fill('#ptX', ''); await dash.click('#ptForm button[type=submit]');
    assert(/Fill in/.test(await dash.textContent('#ptErr')), 'an empty box was accepted');
    await dash.click('#ptReset');
    assert(await dash.inputValue('#ptZ') === '2', 'proposed numbers not back');
    await dash.click('#ptForm button[type=submit]'); await dash.click('#askYes'); // it asks first: everybody's points change
    await dash.waitForFunction(() => /Formula saved/.test(document.querySelector('#toast').textContent));
  });

  await check('dashboard leaderboard: periods, search, hide, show, CSV, new season, remove', async () => {
    await dash.click('[data-pttab="board"]'); await dash.waitForSelector('#ptRows table');
    for (const p of ['month', 'all', 'season', 'week']) { await dash.selectOption('#ptPeriod', p); await dash.waitForSelector('#ptRows table'); }
    await dash.fill('#ptQ', 'nobody'); await dash.waitForFunction(() => /Nothing matches/.test(document.querySelector('#ptRows').textContent));
    await dash.fill('#ptQ', 'chardi'); await dash.waitForSelector('#ptRows table');
    await shot(dash, 'admin-1280-board');
    await dash.click('[data-pthide="1"]'); if (await dash.isVisible('#askYes')) await dash.click('#askYes'); await dash.waitForSelector('[data-pthide="0"]');
    assert((await j('GET', '/api/points/leaderboard?period=all')).entries.length === 0, 'hidden person still on the board');
    await dash.click('[data-pthide="0"]'); if (await dash.isVisible('#askYes')) await dash.click('#askYes'); await dash.waitForSelector('[data-pthide="1"]');
    const [file] = await Promise.all([dash.waitForEvent('download'), dash.click('#ptCsv')]);
    assert(/points-week-.*\.csv$/.test(file.suggestedFilename()), file.suggestedFilename());
    await dash.click('#ptSeason'); await dash.click('#askNo');
    await dash.click('#ptSeason'); await dash.click('#askYes');
    await dash.waitForFunction(() => /Season 2/.test(document.querySelector('#main').textContent));
    await dash.waitForSelector('#ptRows table');
    await dash.click('[data-ptremove]'); await dash.click('#askYes');
    await dash.waitForFunction(() => /Removed/.test(document.querySelector('#toast').textContent));
    assert((await j('GET', '/api/points/leaderboard?period=all')).entries.length === 0, 'removed person still on the board');
  });

  await check('dashboard at phone width, dark and light: no sideways scroll', async () => {
    await dash.setViewportSize({ width: 390, height: 844 });
    await dash.fill('#ptQ', ''); await dash.waitForSelector('#ptRows table');
    for (const tab of ['formula', 'board']) {
      await dash.click(`[data-pttab="${tab}"]`);
      await dash.waitForSelector(tab === 'formula' ? '#ptForm' : '#ptRows table');
      const w = await dash.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      assert(w <= 1, `${tab}: ${w} px past the edge`);
      await shot(dash, 'admin-390-' + tab);
    }
    await dash.emulateMedia({ colorScheme: 'dark' }); await shot(dash, 'admin-390-board-dark');
  });

  await check('no page errors and no console errors', async () => { assert(!errors.length, errors.slice(0, 4).join(' || ')); });
} finally {
  await browser.close().catch(() => {});
  web.close();
  server.kill(); // the one this script started
  rmSync(data, { recursive: true, force: true });
}
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
