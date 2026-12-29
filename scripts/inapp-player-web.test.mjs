#!/usr/bin/env node
// Browser test of job 99 (feat_inapp_external_player): outside audio plays inside our own player screen on the web build.
//  - A SoundCloud row plays on its own page (feat_inpage_play, always on); a SoundCloud address opens our player (title, credit, Back, Previous, Play/Pause, Next, 48 px targets) around SoundCloud's
//    widget; Play shows "Playing"; Next changes the title. No popup, no tab, no move to another origin.
//  - A track the widget refuses says "This track cannot play inside the app" with Try again; nothing leaves the app
//    (owner, 19 Dec 2026). A SikhNet Play page is our Recordings screen (src/pageaudio), never framed.
//  - Switch off: the ordinary embed viewer. Checked at 390x844 and 1280x800, with no console errors.
//   npm run test:inapp-player-web   (INAPP_SKIP_BUILD=1 reuses the last build in <SMOKE_DIR>/web-inapp)
// Every request is answered here (SoundCloud's widget is a stand-in); nothing reaches the internet.
// Browser test of request D (29 Nov 2026): outside links open inside the app on the web build.
//  - A link row (as the owner adds it in the dashboard, served by /api/links/history_links) opens the in-app viewer
//    (/view) with our header, Back and the source's name; no new browser tab or window opens.
//  - A site whose headers allow framing is shown in a frame; a site that forbids it gets our own card, with no button
//    that leaves the app (owner, 30 Nov 2026: NOTHING may send the person out of the app).
//  - A YouTube link plays in YouTube's official embed player inside the app; a row whose site is known to forbid
//    framing (sikh-history.com) is not listed on the web; the Amritvela screen has no YouTube, SoundCloud or store button.
//  - Back returns to the list. Checked in a phone layout (360x740) and a desktop layout (1280x800), signed out.
//  - Owner request v5, part 1 (2 Dec 2026): the website frames only the four allowed players (youtube-nocookie,
//    SoundCloud, Spotify, Apple Music) and the map, never another site's page, so every page gets our card. Every play
//    and open control on Radio, Sikh History and Amritvela is clicked; none may open a popup or a new tab, or move the
//    page to another origin.
//
//   npm run test:links-web          (LINKS_SKIP_BUILD=1 reuses the last web build in <os temp>/sangat-saathi-smoke/web-inapp)
//
// Uses the smoke test's Playwright and Chromium. Every request to api.test and the stand-in sites is answered here;
// nothing reaches the internet.
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WORK = resolve(process.env.SMOKE_DIR || join(tmpdir(), 'sangat-saathi-smoke'));
const WEB = join(WORK, 'web-inapp');
const API = 'http://api.test';
const isWin = process.platform === 'win32';
if (WORK === ROOT || WORK.startsWith(ROOT + sep)) { console.error('SMOKE_DIR must be outside the repo'); process.exit(1); }

const quote = (a) => (/^[\w@./:=-]+$/.test(a) ? a : `"${a.replace(/"/g, '\\"')}"`);
function build() {
  if ((process.env.INAPP_SKIP_BUILD === '1') && existsSync(join(WEB, 'index.html'))) return;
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
function serve() {
  const server = createServer((req, res) => {
    const p = decodeURIComponent((req.url || '/').split('?')[0]);
    let f = join(WEB, p);
    if (!f.startsWith(WEB) || !existsSync(f) || statSync(f).isDirectory()) f = existsSync(join(WEB, p + '.html')) ? join(WEB, p + '.html') : join(WEB, 'index.html');
    res.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' });
    res.end(readFileSync(f));
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok(server)));
}


const cors = { 'Access-Control-Allow-Origin': '*' };
const GOOD = 'https://soundcloud.com/amritvelatrustofficial/sets/test';
const BAD = 'https://soundcloud.com/bad/track';
const SIKHNET = 'https://play.sikhnet.com/track/abc';
// The stand-in widget: answers the documented postMessage protocol. "bad" in the address makes it report an error.
const WIDGET = `<!doctype html><title>widget</title><script>
var bad = location.search.indexOf('bad') >= 0, n = 1;
function say(o) { parent.postMessage(JSON.stringify(o), '*'); }
addEventListener('message', function (e) {
  var m = JSON.parse(e.data);
  if (m.method === 'addEventListener' && m.value === 'ready') say(bad ? { method: 'error' } : { method: 'ready' });
  if (bad) return;
  if (m.method === 'play') say({ method: 'play' });
  if (m.method === 'pause') say({ method: 'pause' });
  if (m.method === 'next') n++;
  if (m.method === 'prev') n = Math.max(1, n - 1);
  if (m.method === 'getCurrentSound') say({ method: 'getCurrentSound', value: { title: 'Stand-in track ' + n } });
});
</script>`;

let failures = 0, passed = 0;
async function check(name, fn) {
  try { await fn(); passed++; console.log(`ok  : ${name}`); }
  catch (e) { failures++; console.log(`FAIL: ${name}\n        ${String(e && e.message || e).split('\n')[0]}`); }
}
const assert = (c, m) => { if (!c) throw new Error(m); };

async function main() {
  build();
  const { chromium } = await playwright();
  const server = await serve();
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ headless: true });
  try {
    // 'off' is gone: the switch is always on since 19 Dec 2026 (src/content.tsx ALWAYS_ON).
    for (const flag of ['on']) for (const [label, viewport] of [['phone 390x844', { width: 390, height: 844 }], ['desktop 1280x800', { width: 1280, height: 800 }]]) {
      const tag = `${label}, switch ${flag}`;
      const context = await browser.newContext({ viewport, serviceWorkers: 'block' });
      const opened = [];
      let main = null;
      context.on('page', (p) => { if (main) opened.push(p); });
      await context.route('**/*', async (r) => {
        const u = r.request().url();
        if (u.startsWith(origin)) return r.continue();
        if (u.startsWith('https://w.soundcloud.com/player/')) return r.fulfill({ status: 200, contentType: 'text/html', body: WIDGET });
        if (u.startsWith('https://soundcloud.com/')) return r.fulfill({ status: 200, contentType: 'text/html', body: '<h1>SoundCloud page (stand-in)</h1>' });
        if (!u.startsWith(API)) return r.abort('internetdisconnected');
        const url = new URL(u);
        if (url.pathname === '/api/content') return r.fulfill({ status: 200, contentType: 'application/json', headers: cors, body: JSON.stringify({ version: 7, config: { feat_amritvela: 'on', feat_inapp_external_player: flag } }) });
        return r.fulfill({ status: 404, contentType: 'application/json', headers: cors, body: '{}' });
      });
      const page = await context.newPage();
      main = page;
      const errors = [];
      page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|net::ERR|api\.test|404/.test(m.text())) errors.push(m.text()); });
      page.on('pageerror', (e) => errors.push(String(e)));
      const offOrigin = [];
      page.on('framenavigated', (f) => { if (f === page.mainFrame() && !f.url().startsWith(origin) && f.url() !== 'about:blank') offOrigin.push(f.url()); });
      const stayed = (what) => {
        assert(opened.length === 0, `${what}: a new window or tab opened: ${opened.map((p) => p.url()).join(', ')}`);
        assert(offOrigin.length === 0, `${what}: the page moved to another origin: ${offOrigin.join(', ')}`);
      };
      const view = (u, title) => page.goto(`${origin}/view?url=${encodeURIComponent(u)}&title=${encodeURIComponent(title)}`, { waitUntil: 'networkidle' });

      if (flag === 'off') {
        await check(`${tag}: ordinary embed viewer, no player screen`, async () => {
          await view(GOOD, 'Test');
          await page.getByTestId('link-viewer-embed').waitFor({ timeout: 10000 });
          assert(await page.getByTestId('inapp-player').count() === 0, 'the new player screen shows with the switch off');
          stayed('switch off');
        });
        await context.close();
        continue;
      }

      // feat_inpage_play is always on since 19 Dec 2026, so a row plays on its own page; our player screen is what a
      // SoundCloud address opens by itself (a notification, a shared link).
      await check(`${tag}: the Amritvela SoundCloud row plays on the same page`, async () => {
        await page.goto(`${origin}/amritvela`, { waitUntil: 'networkidle' });
        await page.getByText('SoundCloud: Amritvela Trust').first().click();
        const sheet = page.getByTestId('inpage-sheet');
        await sheet.waitFor({ timeout: 10000 });
        assert(String(await sheet.locator('iframe').first().getAttribute('src')).startsWith('https://w.soundcloud.com/player/'), 'not SoundCloud\'s widget');
        assert(page.url().startsWith(`${origin}/amritvela`), `left the page: ${page.url()}`);
        stayed('row');
      });
      await check(`${tag}: a SoundCloud address opens our player with Back, Previous, Play and Next`, async () => {
        await view(GOOD, 'SoundCloud: Amritvela Trust');
        await page.getByTestId('inapp-player').waitFor({ timeout: 10000 });
        for (const n of ['Back', 'Previous recording', 'Play', 'Next recording']) assert(await page.getByRole('button', { name: n }).first().isVisible(), `no ${n} button`);
        const f = page.locator('[data-testid="inapp-player"] iframe').first();
        assert(String(await f.getAttribute('src')).startsWith('https://w.soundcloud.com/player/?url='), 'the frame is not SoundCloud\'s widget');
        assert(!/allow-popups|allow-top-navigation/.test((await f.getAttribute('sandbox')) || ''), 'the frame may open popups');
        for (const n of ['Previous recording', 'Play', 'Next recording']) {
          const b = await page.getByRole('button', { name: n }).first().boundingBox();
          assert(b && b.width >= 44 && b.height >= 44, `${n} is smaller than 44 px: ${JSON.stringify(b)}`);
        }
        assert(!/Not made by Sangat Saathi/.test(await page.locator('body').innerText()), 'a credit line: they stand on the Credits page only (owner, 29 Dec 2026)');
        assert(await page.locator('[data-testid="inapp-player"]').evaluate((e) => e.scrollWidth <= e.clientWidth + 1), 'sideways scroll');
        stayed('player opened');
      });
      await check(`${tag}: Play shows Playing, Next changes the title, nothing leaves`, async () => {
        await page.getByRole('button', { name: 'Play' }).first().click();
        await page.getByText('Playing', { exact: true }).waitFor({ timeout: 8000 });
        await page.getByRole('button', { name: 'Next recording' }).first().click();
        await page.getByText('Stand-in track 2').first().waitFor({ timeout: 8000 });
        await page.getByRole('button', { name: 'Pause' }).first().click();
        await page.getByText('Paused', { exact: true }).waitFor({ timeout: 8000 });
        stayed('controls');
      });
      // Opened by its address (a fresh page load), the player has nothing before it in the app: Back goes Home
      // (app/view.tsx: router.canGoBack() ? router.back() : router.replace('/')), still inside the app.
      await check(`${tag}: Back with nothing before it in the app goes Home`, async () => {
        await page.getByRole('button', { name: 'Back' }).first().click();
        await page.waitForURL((u) => u.origin === origin && !/\/view/.test(u.pathname), { timeout: 10000 });
        assert(new URL(page.url()).pathname === '/', `Back went to ${page.url()}`);
        stayed('back');
      });
      await check(`${tag}: keyboard reaches the controls`, async () => {
        await view(GOOD, 'Keyboard');
        await page.getByTestId('inapp-player').waitFor({ timeout: 10000 });
        await page.getByRole('button', { name: 'Play' }).first().focus();
        await page.keyboard.press('Enter');
        await page.getByText('Playing', { exact: true }).waitFor({ timeout: 8000 });
        stayed('keyboard');
      });
      await check(`${tag}: a track the widget refuses says so, with Try again and no way out (19 Dec 2026)`, async () => {
        await view(BAD, 'Refused track');
        await page.getByTestId('inapp-cannot').waitFor({ timeout: 15000 });
        assert(await page.getByText('This track cannot play inside the app').first().isVisible(), 'no honest message');
        assert(await page.locator('iframe').count() === 0, 'the widget stays on screen');
        assert(await page.getByRole('button', { name: /Open on SoundCloud|Open on SikhNet/ }).count() === 0, 'a button still leaves the app');
        assert(await page.getByRole('button', { name: 'Try again' }).first().isVisible(), 'no Try again');
        stayed('cannot');
        assert(opened.length === 0, 'a window opened');
      });
      await check(`${tag}: a SikhNet Play page is our Recordings screen, never SikhNet in a frame`, async () => {
        await view(SIKHNET, 'SikhNet track');
        await page.getByText(/Finding the recordings on this page|could not be read just now|Recordings ·/).first().waitFor({ timeout: 15000 });
        assert(await page.locator('iframe').count() === 0, 'SikhNet was framed on the website');
        stayed('sikhnet');
      });
      await check(`${tag}: no console errors`, async () => { assert(errors.length === 0, errors.slice(0, 3).join(' | ')); });
      await context.close();
    }
  } finally { await browser.close(); server.close(); }
  console.log(failures ? `\n${failures} failed, ${passed} passed` : `\n${passed} passed`);
  process.exit(failures ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(1); });
