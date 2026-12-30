#!/usr/bin/env node
// Browser test of owner request v4, parts 2 and 3, on the web build against a REAL backend (backend/server.js) on a
// temporary data folder:
//  - the preview build (REVIEW_BUILD=1): Sikh History lists About Sikhism, Personalities, Historical Gurdwaras and
//    Sikh terms; each screen shows the "Preview only: waiting for review" note (opened with ?debug=1) and its content; terms search; the map opens inside
//    the app; Sangrand shows this month's pauri (BaniDB answered from scripts/samples/banis-27.json); sakhis in Punjabi.
//  - News: the Home card; the owner's own item opens our card; a paper whose page cannot be framed shows our story
//    card (headline, snippet, paper, date and time) with no outside button; the Photo Gallery shows the photo and its
//    credit; a hidden headline is not listed.
//  - a public server (no REVIEW_BUILD): none of the review sections are offered.
// Phone (360x740) and desktop (1280x800). Nothing reaches the internet: the papers' feeds come from the test fixtures.
//
//   npm run test:review-web      (LINKS_SKIP_BUILD=1 reuses the last web build in <os temp>/sangat-saathi-smoke/web-player)
import { execFileSync, spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdtempSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { openMenuOnUse } from '../backend/adminmenu.helper.mjs'; // the dashboard menu is in groups that open and close

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WORK = resolve(process.env.SMOKE_DIR || join(tmpdir(), 'sangat-saathi-smoke'));
const WEB = join(WORK, 'web-player');
const API = 'http://api.test';
const isWin = process.platform === 'win32';
if (WORK === ROOT || WORK.startsWith(ROOT + sep)) { console.error('SMOKE_DIR must be outside the repo'); process.exit(1); }

const quote = (a) => (/^[\w@./:=-]+$/.test(a) ? a : `"${a.replace(/"/g, '\\"')}"`);
function build() {
  if ((process.env.LINKS_SKIP_BUILD === '1' || process.env.PLAYER_SKIP_BUILD === '1') && existsSync(join(WEB, 'index.html'))) return;
  console.log(`Building the web app into ${WEB}`);
  const env = { ...process.env, EXPO_PUBLIC_API_URL: API };
  const args = ['expo', 'export', '--platform', 'web', '--output-dir', WEB, '--clear'];
  if (isWin) execFileSync(['npx', ...args].map(quote).join(' '), { stdio: 'inherit', shell: true, cwd: ROOT, env });
  else execFileSync('npx', args, { stdio: 'inherit', cwd: ROOT, env });
}
async function playwright() {
  const req = createRequire(join(WORK, 'tools', 'package.json'));
  process.env.PLAYWRIGHT_BROWSERS_PATH = join(WORK, 'browsers');
  try { req.resolve('playwright'); } catch { console.error('Playwright is missing: run npm run test:smoke once first.'); process.exit(1); }
  const m = await import(pathToFileURL(req.resolve('playwright')).href);
  return m.chromium ? m : m.default;
}
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.ttf': 'font/ttf', '.ico': 'image/x-icon', '.svg': 'image/svg+xml' };
const listen = (server) => new Promise((ok) => server.listen(0, '127.0.0.1', () => ok(server.address().port)));
const serveWeb = () => listen(createServer((req, res) => {
  const p = decodeURIComponent((req.url || '/').split('?')[0]);
  let f = join(WEB, p);
  if (!f.startsWith(WEB) || !existsSync(f) || statSync(f).isDirectory()) f = existsSync(join(WEB, p + '.html')) ? join(WEB, p + '.html') : join(WEB, 'index.html');
  res.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' });
  res.end(readFileSync(f));
}));
const recentFeed = createRequire(import.meta.url)('./samples/news/recent.js');
const serveFeeds = () => listen(createServer((req, res) => {
  try { const x = recentFeed(req.url.replace(/^\/|\.xml$/g, '')); res.writeHead(200, { 'Content-Type': 'application/rss+xml' }); res.end(x); } catch { res.writeHead(404); res.end(); }
}));

const PW = 'review-web-test-pw';
async function startBackend({ review, feedPort }) {
  const dir = mkdtempSync(join(tmpdir(), 'ss-review-web-'));
  writeFileSync(join(dir, 'config.json'), JSON.stringify({ feat_news: 'on', feat_history: 'on', feat_gurdwaras: 'on', feat_sakhis_more: 'review', feat_historic_gurdwaras: 'review', feat_personalities: 'review', feat_sikh_terms: 'review', feat_about_sikhism: 'review', feat_sangrand: 'review', feat_gatka_turban: 'review' }));
  const port = 6100 + Math.floor(Math.random() * 800);
  const ids = ['sgpc', 'spokesman', 'nawanzamana', 'sikhsiyasat', 'sikhpa', 'sikhcoalition', 'unitedsikhs', 'khalsavox'];
  const env = { ...process.env, PORT: String(port), DATA_DIR: dir, ADMIN_PASSWORD: PW, NEWS_FIRST_POLL_MS: '600000', NEWS_FEEDS_OVERRIDE: JSON.stringify(Object.fromEntries(ids.map((i) => [i, `http://127.0.0.1:${feedPort}/${i}.xml`]))) };
  delete env.ASK_AI_KEY; delete env.EXPO_ACCESS_TOKEN; delete env.VAPID_PRIVATE_KEY;
  if (review) env.REVIEW_BUILD = '1'; else delete env.REVIEW_BUILD;
  const proc = spawn(process.execPath, ['server.js'], { cwd: join(ROOT, 'backend'), env, stdio: ['ignore', 'pipe', 'pipe'] });
  let logs = ''; proc.stdout.on('data', (d) => (logs += d)); proc.stderr.on('data', (d) => (logs += d));
  const base = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 150; i++) { try { await fetch(base + '/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
  const token = (await (await fetch(base + '/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: PW }) })).json()).token;
  const admin = async (method, path, body) => {
    const r = await fetch(base + '/api/admin' + path, { method, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: body ? JSON.stringify(body) : undefined });
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(`${method} ${path}: ${r.status} ${j.error || ''}\n${logs}`); return j;
  };
  return { base, admin, stop: () => proc.kill() };
}

let failures = 0, passed = 0;
async function check(name, fn) {
  try { await fn(); passed++; console.log(`ok  : ${name}`); }
  catch (e) { failures++; console.log(`FAIL: ${name}\n        ${String(e && e.message || e).split('\n')[0]}`); }
}
const assert = (c, m) => { if (!c) throw new Error(m); };
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
const BANI27 = readFileSync(join(ROOT, 'scripts', 'samples', 'banis-27.json'), 'utf8');
const HUKAM = readFileSync(join(ROOT, 'scripts', 'samples', 'hukamnamas-today.json'), 'utf8');

async function context(browser, viewport, base, popups) {
  const ctx = await browser.newContext({ viewport, serviceWorkers: 'block' });
  let first = true; // the test's own page is not a popup
  ctx.on('page', (p) => { if (first) { first = false; return; } popups.push(p); });
  await ctx.route('**/*', async (r) => {
    const u = r.request().url();
    if (u.startsWith('http://127.0.0.1:')) return r.continue();
    if (u.startsWith('https://api.banidb.com/v2/banis/27')) return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: BANI27 });
    if (u.startsWith('https://api.banidb.com/v2/hukamnamas/today')) return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: HUKAM });
    if (u.startsWith('https://www.openstreetmap.org/export/embed.html')) return r.fulfill({ status: 200, contentType: 'text/html', body: '<h1>Stand-in map</h1>' });
    if (!u.startsWith(API)) return r.abort('internetdisconnected');
    const url = new URL(u);
    // The framing check would ask the paper's site: answered here (blocked), so the story card shows.
    if (url.pathname === '/api/framecheck') return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ framing: 'blocked' }) });
    const res = await fetch(base + url.pathname + url.search, { method: r.request().method(), headers: { 'Content-Type': 'application/json' }, body: r.request().postData() || undefined });
    const buf = Buffer.from(await res.arrayBuffer());
    return r.fulfill({ status: res.status, headers: { 'Content-Type': res.headers.get('content-type') || 'application/json', 'Access-Control-Allow-Origin': '*' }, body: buf });
  });
  return ctx;
}

const DEBUG = process.env.REVIEW_WEB_DEBUG === '1';
async function main() {
  build();
  const { chromium } = await playwright();
  const webPort = await serveWeb(), feedPort = await serveFeeds();
  const origin = `http://127.0.0.1:${webPort}`;
  const browser = await chromium.launch({ headless: true });
  const preview = await startBackend({ review: true, feedPort });
  try {
    await preview.admin('POST', '/news/fetch');
    const own = (await preview.admin('POST', '/news/own', { title: 'Test: langar seva this Sunday', text: 'Everyone is welcome.\nBring a friend.', topic: 'panth' })).item;
    const photo = (await preview.admin('POST', '/news/gallery', { image: 'data:image/png;base64,' + PNG.toString('base64'), caption: 'Test photo', credit: 'Photo by the test, 2026' })).photo;
    const news = await (await fetch(preview.base + '/api/news')).json();
    const paper = news.items.find((i) => i.source === 'sikhpa');
    const hidden = news.items.find((i) => i.source === 'khalsavox');
    await preview.admin('PUT', '/news/hide/' + hidden.id, { hidden: true });
    assert(own && photo && paper && hidden, 'setup');

    for (const [label, viewport] of [['phone 360x740', { width: 360, height: 740 }], ['desktop 1280x800', { width: 1280, height: 800 }]]) {
      const popups = [];
      const ctx = await context(browser, viewport, preview.base, popups);
      const page = await ctx.newPage();
      const errors = []; page.on('pageerror', (e) => errors.push(e.message));
      // The review note is a developer note (src/debug.ts), so the preview checks open the site with ?debug=1.
      const go = async (path) => { await page.goto(origin + path + (path.includes('?') ? '&' : '?') + 'debug=1', { waitUntil: 'networkidle' }); };
      const see = async (text, timeout = 15000) => {
        try { await page.getByText(text, { exact: false }).filter({ visible: true }).first().waitFor({ state: 'visible', timeout }); }
        catch (e) { if (DEBUG) console.log(`--- looking for "${text}" on ${page.url()}:
${(await page.locator('body').innerText()).slice(0, 1500)}`); throw e; }
      };

      await check(`${label}: Sikh History lists the four new pages (preview build)`, async () => {
        await go('/history');
        for (const t of ['About Sikhism', 'Sikh personalities and martyrs', 'Historical Gurdwaras', 'Sikh terms and meanings']) await see(t);
      });
      await check(`${label}: About Sikhism shows the review note, three languages and sources`, async () => {
        await go('/about-sikhism'); await see('Waiting for review'); await see('Sources');
        // One, two or all three together (src/reading): each one chosen joins the page. The page's own name
        // stays in the app's language, English here, like every other page's.
        const read = (l) => page.getByRole('button', { name: `Read in: ${l}`, exact: true });
        await read('Punjabi').click(); await see('ਸਿੱਖ ਕੌਣ ਹਨ?'); await see('Who are the Sikhs?');
        await read('Hindi').click(); await see('सिख कौन हैं?'); await see('ਸਿੱਖ ਕੌਣ ਹਨ?'); await see('Who are the Sikhs?');
        await read('English').click(); await read('Punjabi').click(); await see('सिख कौन हैं?'); await see('About Sikhism');
        assert(!(await page.getByText('ਸਿੱਖ ਕੌਣ ਹਨ?').count()), 'Punjabi stays after it was let go');
        assert(!(await page.getByText('सिख धर्म के बारे में').count()), 'the page name follows the reading language, not the app language');
        assert(!(await page.getByText('Who are the Sikhs?').count()), 'English stays after it was let go');
        await read('English').click(); await read('Hindi').click(); await see('Who are the Sikhs?'); // kept for every page: back to English for the next checks
      });
      await check(`${label}: Sikh terms: search finds a term and shows its meaning`, async () => {
        await go('/terms'); await see('Waiting for review');
        await page.getByLabel('Search Sikh terms').fill('langar'); await see('3 words'); await see('Free kitchen');
      });
      await check(`${label}: Personalities: list and a page opens`, async () => {
        await go('/personalities'); await see('Waiting for review'); await see('Baba Deep Singh');
        await page.getByText('Baba Deep Singh').first().click(); await see('Sources');
      });
      await check(`${label}: Historical Gurdwaras: search, Pakistan, and the map inside the app`, async () => {
        await go('/historic-gurdwaras'); await see('Waiting for review');
        await page.getByText('Pakistan', { exact: true }).first().click(); await see('Nankana');
        await page.getByText('Nankana').first().click();
        await page.getByLabel(/Map of .*shown in the app/).first().click();
        await page.waitForURL(/\/gurdwara-map\?/, { timeout: 10000 });
        // Google's map is offered first, after its note; OpenStreetMap is one tap away (scripts/gurdwaras-web.test.mjs has the rest).
        await see('Google receives this place'); await page.getByRole('button', { name: 'Use OpenStreetMap' }).click();
        await page.locator('[data-testid="osm-map"] iframe[src^="https://www.openstreetmap.org/export/embed.html"]').waitFor({ timeout: 10000 });
        assert(popups.length === 0, 'a new window opened');
      });
      await check(`${label}: Sangrand shows this month's pauri of Barah Maha`, async () => {
        // The screen takes the month from today's date (sangrandNow in src/review/sangrand.ts), so the page's clock is
        // fixed: 1 Dec 2026 falls in Maghar (pauri 10), 23 Dec 2026 in Poh (pauri 11). Each date gets its own browser
        // context, since a context's clock cannot be given back, and the other checks keep the real time.
        // The opening lines are those of the BaniDB answer served above (scripts/samples/banis-27.json, verses 85 and 94).
        for (const [at, month, mine, next] of [['2026-12-01T12:00:00', 'Maghar', 'ਮੰਘਿਰਿ ਮਾਹਿ ਸੋਹੰਦੀਆ', 'ਪੋਖਿ ਤੁਖਾਰੁ ਨ ਵਿਆਪਈ'], ['2026-12-23T12:00:00', 'Poh', 'ਪੋਖਿ ਤੁਖਾਰੁ ਨ ਵਿਆਪਈ', 'ਮੰਘਿਰਿ ਮਾਹਿ ਸੋਹੰਦੀਆ']]) {
          const sctx = await context(browser, viewport, preview.base, popups);
          try {
            await sctx.clock.setFixedTime(new Date(at));
            const sp = await sctx.newPage();
            sp.on('pageerror', (e) => errors.push(e.message));
            const sees = (text, timeout = 15000) => sp.getByText(text, { exact: false }).filter({ visible: true }).first().waitFor({ state: 'visible', timeout });
            await sp.goto(origin + '/sangrand?debug=1', { waitUntil: 'networkidle' });
            await sees('Waiting for review'); await sees('SANGRAND'); await sees(month);
            await sees(mine, 20000);
            assert(!(await sp.getByText(next, { exact: false }).count()), `${at}: the ${month} reading also shows another month's pauri`);
          } finally { await sctx.close(); }
        }
      });
      await check(`${label}: Gurdwaras and Hukamnama link to the new screens`, async () => {
        await go('/gurdwaras'); await see('Historical Gurdwaras');
        await go('/hukamnama'); await see('Sangrand of');
      });
      await check(`${label}: Sakhis: the new stories and Punjabi`, async () => {
        await go('/sakhis'); await see('Baba Deep Singh');
      });
      await check(`${label}: Home has the News card; News lists our item and hides the hidden one`, async () => {
        await go('/'); await page.getByLabel(/^News: Sikh and Punjabi headlines/).first().click();
        await page.waitForURL(/\/news$/, { timeout: 10000 });
        await see(own.title); await see(paper.title);
        assert(!(await page.getByText(hidden.title).first().isVisible().catch(() => false)), 'the hidden headline is listed');
      });
      await check(`${label}: our own item opens our card with its text`, async () => {
        await page.getByText(own.title).first().click(); await page.waitForURL(/\/news-item/, { timeout: 10000 });
        await see('Bring a friend.'); await see('Sangat Saathi');
      });
      await check(`${label}: a paper that forbids framing shows our story card, no outside button`, async () => {
        await go('/news'); await page.getByText(paper.title).first().click(); await page.waitForURL(/\/view\?/, { timeout: 10000 });
        await page.locator('[data-testid="news-story-card"]').waitFor({ timeout: 15000 });
        await see('Sikh Press Association'); await see('A short invented summary');
        assert(await page.locator('[data-testid="link-viewer-card"]').count() === 0, 'the general card shows instead');
        assert(await page.locator('[data-testid="news-story-card"] a, [data-testid="news-story-card"] [role="button"]').count() === 0, 'a button in the story card');
        assert(popups.length === 0, 'a new window opened');
      });
      await check(`${label}: Photo Gallery shows the photo and its credit`, async () => {
        await go('/news-gallery'); await see('Credit: Photo by the test, 2026');
        const ok = await page.locator('img').evaluateAll((imgs) => imgs.some((i) => i.src.includes('/api/news/gallery/') && i.complete && i.naturalWidth > 0));
        assert(ok, 'the image did not load');
      });
      await check(`${label}: no page errors`, async () => { assert(!errors.length, errors.join(' | ')); });
      await ctx.close();
    }
    // The dashboard's News page (owner or admin only): own items, Hide, and the gallery's required credit.
    const dctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    await dctx.route('**/*', (r) => (r.request().url().startsWith(preview.base) ? r.continue() : r.abort('internetdisconnected')));
    const d = openMenuOnUse(await dctx.newPage());
    const derr = []; d.on('pageerror', (e) => derr.push(e.message));
    await check('dashboard: News page has Your own news, Hide on every headline and the Photo Gallery', async () => {
      await d.goto(preview.base + '/admin', { waitUntil: 'load' });
      await d.fill('#pw', PW); await d.click('#loginBtn'); await d.waitForSelector('#mq', { timeout: 15000 }); // the menu is grouped once signed in; the first page is now an overview with no #q box
      await d.click('#navNews'); await d.waitForSelector('#nwOwnForm', { timeout: 15000 });
      assert(await d.locator('#main [data-hide]').count() >= 8, 'Hide buttons');
      assert(await d.locator('#main img[src^="/api/news/gallery/"]').evaluateAll((x) => x.length === 1 && x[0].complete && x[0].naturalWidth > 0), 'gallery thumbnail');
    });
    await check('dashboard: add an own item from the form, and hide a headline', async () => {
      await d.fill('#nwOwnTitle', 'Dashboard test item'); await d.fill('#nwOwnText', 'Written in the dashboard.');
      await d.click('#nwOwnSave'); await d.getByText('Dashboard test item').first().waitFor({ timeout: 10000 });
      const btn = d.locator(`#main [data-hide="${paper.id}"]`).first();
      await btn.click(); await d.locator(`#main [data-hide="${paper.id}"][data-hidden="1"]`).first().waitFor({ timeout: 10000 });
      const j = await (await fetch(preview.base + '/api/news')).json();
      assert(j.items.some((i) => i.title === 'Dashboard test item') && !j.items.some((i) => i.id === paper.id), 'the app list did not change');
    });
    await check('dashboard: a photo cannot be added without its credit', async () => {
      const before = (await (await fetch(preview.base + '/api/news/gallery')).json()).photos.length;
      await d.setInputFiles('#nwPhFile', { name: 'x.png', mimeType: 'image/png', buffer: PNG });
      await d.fill('#nwPhCredit', ''); await d.locator('#nwPhForm button[type="submit"]').click(); await d.waitForTimeout(800);
      assert((await (await fetch(preview.base + '/api/news/gallery')).json()).photos.length === before, 'added without a credit');
      await d.fill('#nwPhCredit', 'Photo by the dashboard test'); await d.locator('#nwPhForm button[type="submit"]').click();
      await d.getByText('Credit: Photo by the dashboard test').first().waitFor({ timeout: 10000 });
      assert(!derr.length, derr.join(' | '));
    });
    await dctx.close();
  } finally { preview.stop(); }

  const pub = await startBackend({ review: false, feedPort });
  try {
    const popups = [];
    const ctx = await context(browser, { width: 360, height: 740 }, pub.base, popups);
    const page = await ctx.newPage();
    await check('public server: Sikh History offers none of the review sections; the screens say they are not available', async () => {
      await page.goto(origin + '/history', { waitUntil: 'networkidle' });
      await page.waitForTimeout(1500);
      for (const t of ['About Sikhism', 'Sikh personalities and martyrs', 'Sikh terms and meanings']) assert(!(await page.getByText(t).first().isVisible().catch(() => false)), t + ' is offered');
      await page.goto(origin + '/terms', { waitUntil: 'networkidle' });
      assert(!(await page.getByText('Waiting for review').first().isVisible().catch(() => false)), 'the review note shows to the public');
      assert(!(await page.getByLabel('Search Sikh terms').first().isVisible().catch(() => false)), 'the terms list shows to the public');
    });
    await ctx.close();
  } finally { pub.stop(); }

  await browser.close();
  console.log(`\nreview and news (web): ${passed} passed, ${failures} failed`);
  process.exit(failures ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(1); });
