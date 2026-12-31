#!/usr/bin/env node
// Browser test of request D (29 Nov 2026): outside links open inside the app on the web build.
//  - Link rows the owner adds in the dashboard (served by /api/links/history_links) that the website can neither play
//    nor show are left out of History there and counted (20 Dec 2026). A page address (as a notification or a shared
//    link carries it) opens the in-app viewer (/view) with our header, Back and the source's name; no new tab opens.
//  - A site whose headers allow framing is shown in a frame; a site that forbids it gets our own card, with no button
//    that leaves the app (owner, 30 Nov 2026: NOTHING may send the person out of the app).
//  - A YouTube link plays in YouTube's official embed player inside the app; a row whose site is known to forbid
//    framing (sikh-history.com) is not listed on the web; the Amritvela screen has no YouTube, SoundCloud or store button.
//  - Back with nothing before it goes Home. Checked in a phone layout (360x740) and a desktop layout (1280x800), signed out.
//  - Owner request v5, part 1 (2 Dec 2026): the website frames only the four allowed players (youtube-nocookie,
//    SoundCloud, Spotify, Apple Music) and the map, never another site's page, so every page gets our card. Every play
//    and open control on Radio, Sikh History and Amritvela is clicked; none may open a popup or a new tab, or move the
//    page to another origin.
//
//   npm run test:links-web          (LINKS_SKIP_BUILD=1 reuses the last web build in <os temp>/sangat-saathi-smoke/web-player)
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

const OPEN = 'https://open.test/page';
const BLOCKED = 'https://blocked.test/page';
const ROWS = { items: [
  { id: 'adm1', title: 'Added in the dashboard: open page', section: 'Test section', group: '', site: 'open.test', url: OPEN, credit: 'Open Test Site' },
  { id: 'adm2', title: 'Added in the dashboard: blocked page', section: 'Test section', group: '', site: 'blocked.test', url: BLOCKED, credit: 'Blocked Test Site' },
  { id: 'adm3', title: 'Added in the dashboard: a YouTube video', section: 'Test section', group: '', site: 'youtube.com', url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', credit: 'YouTube' },
  { id: 'adm4', title: 'Added in the dashboard: a Sikh History page', section: 'Test section', group: '', site: 'sikh-history.com', url: 'https://www.sikh-history.com/sikhhist/gurus/nanak1.html', credit: 'Sikh History' },
] };
const cors = { 'Access-Control-Allow-Origin': '*' };
// Radio stand-ins: an https stream (plays in our player), a YouTube channel (the nocookie embed) and a station with only
// a website (never listed: it cannot play inside).
const RADIO = [
  { id: 'r1', name: 'Stand-in stream station', kind: 'Official Gurbani radio', opens: 'official page', status: 'shown', stream: 'https://stream.test/live.mp3', url: 'https://stream.test/', credit: 'Stand-in' },
  { id: 'r2', name: 'Stand-in YouTube station', kind: 'Official Gurbani radio', opens: 'official page', status: 'shown', url: 'https://www.youtube.com/c/SGPCAmritsar-official', embed: 'https://www.youtube-nocookie.com/embed/live_stream?channel=UCYn6UEtQ771a_OWSiNBoG8w&autoplay=0', credit: 'Stand-in' },
  { id: 'r3', name: 'Stand-in website-only station', kind: 'Official Gurbani radio', opens: 'official page', status: 'shown', url: 'https://website-only.test/listen', credit: 'Stand-in' },
];
const offYoutube = [];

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
  const asked = [];
  try {
    for (const [label, viewport] of [['phone 360x740', { width: 360, height: 740 }], ['desktop 1280x800', { width: 1280, height: 800 }]]) {
      const context = await browser.newContext({ viewport, serviceWorkers: 'block' });
      const popups = [];
      let main = null;
      context.on('page', (p) => { if (main) popups.push(p); });
      await context.route('**/*', async (r) => {
        const u = r.request().url();
        if (u.startsWith(origin)) return r.continue();
        if (u.startsWith('https://open.test/')) return r.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>Stand-in</title><h1>Stand-in open page</h1>' });
        if (u.startsWith('https://blocked.test/')) return r.fulfill({ status: 200, contentType: 'text/html', headers: { 'X-Frame-Options': 'DENY' }, body: '<h1>blocked</h1>' });
        if (u.startsWith('https://www.youtube-nocookie.com/embed/')) return r.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>YT</title><h1>Stand-in YouTube player</h1>' });
        // youtube.com may serve only the IFrame API script (the Amritvela player loads it); a youtube.com page or frame
        // (a document) is never loaded: every YouTube player is youtube-nocookie.
        if (u.startsWith('https://www.youtube.com/')) {
          if (r.request().resourceType() === 'document') { offYoutube.push(u); return r.abort('blockedbyclient'); }
          return r.fulfill({ status: 200, contentType: 'text/javascript', body: '' });
        }
        if (u.startsWith('https://stream.test/')) return r.fulfill({ status: 404, body: '' });
        if (!u.startsWith(API)) return r.abort('internetdisconnected');
        const url = new URL(u);
        if (url.pathname === '/api/content') return r.fulfill({ status: 200, contentType: 'application/json', headers: cors, body: JSON.stringify({ version: 7, config: { feat_history: 'on', feat_amritvela: 'on', feat_radio: 'on' }, radio: RADIO }) });
        if (url.pathname === '/api/radio') return r.fulfill({ status: 200, contentType: 'application/json', headers: cors, body: JSON.stringify(RADIO) });
        if (url.pathname === '/api/links/history_links') return r.fulfill({ status: 200, contentType: 'application/json', headers: cors, body: JSON.stringify(ROWS) });
        if (url.pathname === '/api/framecheck') {
          const target = url.searchParams.get('url') || '';
          asked.push(target);
          const framing = target.startsWith('https://open.test/') ? 'allowed' : 'blocked';
          return r.fulfill({ status: 200, contentType: 'application/json', headers: cors, body: JSON.stringify({ url: target, framing, reason: framing === 'blocked' ? 'X-Frame-Options DENY' : 'no framing block in the headers' }) });
        }
        return r.fulfill({ status: 404, contentType: 'application/json', headers: cors, body: '{}' });
      });
      const page = await context.newPage();
      main = page;
      const offOrigin = [];
      page.on('framenavigated', (f) => { if (f === page.mainFrame() && !f.url().startsWith(origin) && f.url() !== 'about:blank') offOrigin.push(f.url()); });
      const stayedInside = (what) => {
        assert(popups.length === 0, `${what}: a new window or tab opened: ${popups.map((p) => p.url()).join(', ')}`);
        assert(offOrigin.length === 0, `${what}: the page moved to another origin: ${offOrigin.join(', ')}`);
      };

      // Since 19-20 Dec 2026 a dashboard-added row cannot reach the viewer from a list on the website: History there lists
      // only pages the app keeps a saved copy of (src/officiallinks/OfficialLinks.tsx, owner 20 Dec 2026), every list
      // leaves out a row the website can neither play nor show (feat_web_hide_pages, always on: src/content.tsx
      // ALWAYS_ON, src/officiallinks/webPages.ts), and a row with an official player plays on its own page
      // (feat_inpage_play, always on: src/links/open.ts). The viewer is still what a page address opens on the website
      // (a notification or a shared link: viewerPath in src/links/open.ts), so it is opened by its address here.
      const openView = async (url, source) => {
        await page.goto(`${origin}/view?url=${encodeURIComponent(url)}&title=${encodeURIComponent('Test page')}&source=${encodeURIComponent(source)}`, { waitUntil: 'networkidle' });
      };

      await check(`${label}: History on the website leaves out the dashboard-added rows it cannot show, and counts them`, async () => {
        await page.goto(`${origin}/history`, { waitUntil: 'networkidle' });
        await page.getByText(/more pages? opens? inside the Sangat Saathi phone app/).first().waitFor({ timeout: 15000 });
        for (const r of ROWS.items) assert(await page.getByText(r.title).count() === 0, `listed on the web: ${r.title}`);
        stayedInside('history list');
      });
      await check(`${label}: a page address opens the in-app viewer, not a new tab`, async () => {
        await openView(OPEN, 'Open Test Site');
        assert(popups.length === 0, `a new window opened: ${popups.map((p) => p.url()).join(', ')}`);
        await page.getByTestId('link-viewer-source').waitFor({ timeout: 10000 });
        const src = await page.getByTestId('link-viewer-source').innerText();
        assert(/From open\.test \(Open Test Site\)\. Not made by Sangat Saathi\./.test(src), `source line: ${src}`);
        assert(await page.getByRole('button', { name: 'Back' }).first().isVisible(), 'no Back button');
      });
      await check(`${label}: even a page that allows framing is not framed on the website: our card instead (v5)`, async () => {
        await page.getByTestId('link-viewer-card').waitFor({ timeout: 10000 });
        assert(await page.locator('iframe').count() === 0, 'another site\'s page was framed');
        const card = await page.getByTestId('link-viewer-card').innerText();
        assert(/never another site/.test(card), `card text: ${card.slice(0, 120)}`);
        stayedInside('open page');
      });
      await check(`${label}: Back with nothing before it in the app goes Home (app/view.tsx), still inside the app`, async () => {
        await page.getByRole('button', { name: 'Back' }).first().click();
        await page.waitForURL((u) => u.origin === origin && !/\/view/.test(u.pathname), { timeout: 10000 });
        assert(new URL(page.url()).pathname === '/', `Back went to ${page.url()}`);
        stayedInside('Back');
      });
      await check(`${label}: a page that forbids framing gets our card, never the page`, async () => {
        await openView(BLOCKED, 'Blocked Test Site');
        await page.getByTestId('link-viewer-card').waitFor({ timeout: 10000 });
        assert(await page.locator('iframe').count() === 0, 'a frame was shown for a blocked page');
        const card = await page.getByTestId('link-viewer-card').innerText();
        assert(/never another site/.test(card), `card text: ${card.slice(0, 120)}`);
        assert(popups.length === 0, 'a new window opened by itself');
      });
      await check(`${label}: no button or link in the card leaves the app`, async () => {
        const card = page.getByTestId('link-viewer-card');
        // Its only button, when Search is on, searches the app (19 Dec 2026); none leaves.
        assert(await card.getByRole('button').filter({ hasNotText: /Search the app for/ }).count() === 0, 'the card has a button that is not the in-app search');
        assert(await card.locator('a[href]').count() === 0, 'the card has a link');
        assert(!/leaves the app/.test(await page.locator('body').innerText()), 'a "leaves the app" label is shown');
        assert(popups.length === 0, 'a new window opened');
      });
      await check(`${label}: a YouTube link plays in YouTube's official embed player inside the app`, async () => {
        await openView(ROWS.items[2].url, 'YouTube');
        await page.getByTestId('link-viewer-embed').waitFor({ timeout: 10000 });
        const f = page.locator('[data-testid="link-viewer-embed"] iframe').first();
        const src = String(await f.getAttribute('src'));
        assert(src.startsWith('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?') && /autoplay=0/.test(src), `frame address: ${src}`);
        assert(await page.getByTestId('link-viewer-source').count() === 0, 'an address or a site is named above a video');
        const sb = (await f.getAttribute('sandbox')) || '';
        assert(sb === 'allow-scripts allow-same-origin allow-presentation', `the player frame's sandbox: ${sb}`);
        assert(await f.getAttribute('referrerpolicy'), 'the player frame has no referrer policy');
        await page.frameLocator('[data-testid="link-viewer-embed"] iframe').getByText('Stand-in YouTube player').waitFor({ timeout: 10000 });
        assert(popups.length === 0, 'a new window opened');
      });
      await check(`${label}: a row whose site forbids framing (sikh-history.com) is not listed on the web`, async () => {
        // This run keeps no saved copy of the sikh-history.com page (that row is listed only with one: journeys-web).
        await page.goto(`${origin}/history`, { waitUntil: 'networkidle' });
        await page.getByText(/more pages? opens? inside the Sangat Saathi phone app/).first().waitFor({ timeout: 15000 });
        assert(await page.getByText(ROWS.items[3].title).count() === 0, 'the Sikh History row is listed on the web');
      });
      await check(`${label}: the Amritvela screen has no YouTube, SoundCloud or app-store button; an Apple Music row plays on the page`, async () => {
        await page.goto(`${origin}/amritvela`, { waitUntil: 'networkidle' });
        await page.getByText('More from the trust').first().waitFor({ timeout: 10000 });
        const text = await page.locator('body').innerText();
        assert(!/Open on YouTube|Open on SoundCloud|Open the Amritvela app|leaves the app/.test(text), 'an outside button is shown');
        // A row plays on its own page (feat_inpage_play, always on since 19 Dec 2026).
        await page.getByText('Apple Music: Bhai Gurpreet Singh Rinku Veerji Amritvela Trust').first().click();
        // feat_inpage_play (always on): the official player opens under the list (src/inpage/Sheet.tsx), not on /view.
        await page.getByTestId('inpage-sheet').waitFor({ timeout: 10000 });
        assert(/\/amritvela/.test(page.url()), `the row left the Amritvela screen: ${page.url()}`);
        await page.locator('[data-testid="inpage-sheet"] [data-testid="link-viewer-embed"]').waitFor({ timeout: 10000 });
        const src = String(await page.locator('[data-testid="inpage-sheet"] [data-testid="link-viewer-embed"] iframe').first().getAttribute('src'));
        assert(src.startsWith('https://embed.music.apple.com/'), `Apple Music frame: ${src}`);
        stayedInside('Apple Music row');
      });
      await check(`${label}: Radio: every play control is clicked; nothing leaves the page (v5)`, async () => {
        await page.goto(`${origin}/radio`, { waitUntil: 'networkidle' });
        await page.getByText(RADIO[0].name).first().waitFor({ timeout: 15000 });
        assert(await page.getByText(RADIO[2].name).count() === 0, 'a station with only a website is listed');
        for (const r of RADIO.slice(0, 2)) {
          await page.goto(`${origin}/radio`, { waitUntil: 'networkidle' });
          await page.getByText(r.name).first().click();
          await page.waitForTimeout(1500);
          stayedInside(r.name);
        }
        const frames = page.locator('iframe');
        for (let i = 0; i < await frames.count(); i++) {
          const src = String(await frames.nth(i).getAttribute('src'));
          // Radio plays in our own small player page, set into a sandboxed frame as srcdoc (src/amritvela/Player.web.tsx):
          // it has no src, so its content is checked instead: every address in it must be on the allowlist.
          const doc = await frames.nth(i).getAttribute('srcdoc');
          if (src === 'null' && doc) {
            const urls = doc.match(/https?:\/\/[^'"`\s)<>]+/g) || [];
            const bad = urls.filter((u) => !/^https:\/\/(www\.youtube-nocookie\.com|www\.youtube\.com\/iframe_api|w\.soundcloud\.com|api\.soundcloud\.com)/.test(u));
            assert(!bad.length, `our player page reaches outside the allowlist: ${bad[0]}`);
          } else assert(/^https:\/\/(www\.youtube-nocookie\.com\/embed\/|w\.soundcloud\.com\/player|open\.spotify\.com\/embed\/|embed\.music\.apple\.com\/)/.test(src) || src.startsWith(origin) || src === 'about:blank', `a frame outside the allowlist: ${src}`);
          assert((await frames.nth(i).getAttribute('sandbox')) !== null, `frame without a sandbox: ${src}`);
        }
        assert(offYoutube.length === 0, `youtube.com was asked for: ${offYoutube[0]}`);
      });
      await check(`${label}: every play or open control on Sikh History and Amritvela stays inside (v5)`, async () => {
        for (const path of ['/history', '/amritvela']) {
          await page.goto(`${origin}${path}`, { waitUntil: 'networkidle' });
          const opener = page.getByText('Test section').first();
          if (path === '/history' && await opener.isVisible().catch(() => false)) await opener.click();
          const n = await page.getByRole('button', { name: /Plays here|Read the page here|Play|Listen|Watch/ }).count();
          for (let i = 0; i < Math.min(n, 12); i++) {
            await page.goto(`${origin}${path}`, { waitUntil: 'networkidle' });
            if (path === '/history' && await page.getByText('Test section').first().isVisible().catch(() => false)) await page.getByText('Test section').first().click().catch(() => {});
            const b = page.getByRole('button', { name: /Plays here|Read the page here|Play|Listen|Watch/ }).nth(i);
            if (!(await b.isVisible().catch(() => false))) continue;
            await b.click().catch(() => {});
            await page.waitForTimeout(800);
            stayedInside(`${path} control ${i + 1}`);
          }
        }
        assert(await page.locator('a[target="_blank"]').count() === 0, 'a link opens a new tab');
      });
      await check(`${label}: the viewer fits the screen (no sideways scrolling)`, async () => {
        const w = await page.evaluate(() => document.documentElement.scrollWidth);
        const wide = await page.evaluate((vw) => [...document.querySelectorAll("body *")].filter((e) => e.getBoundingClientRect().right > vw + 0.5).slice(-3).map((e) => `${e.tagName}.${(e.getAttribute("data-testid") || "")} ${Math.round(e.getBoundingClientRect().right)} ${(e.innerText || "").slice(0, 40)}`).join(" | "), viewport.width);
        assert(w <= viewport.width + 1, `page is ${w}px wide: ${wide}`);
      });
      await check(`${label}: a long made-up source name never hides the real site or widens the screen`, async () => {
        const long = 'SGPC Official ' + 'Sri Harmandir Sahib '.repeat(10) + 'X'.repeat(200);
        await page.goto(`${origin}/view?url=${encodeURIComponent(BLOCKED + '/' + 'p'.repeat(300))}&source=${encodeURIComponent(long)}`, { waitUntil: 'networkidle' });
        const line = page.locator('[data-testid="link-viewer-source"]:visible').filter({ hasText: 'blocked.test' }).first();
        await line.waitFor({ timeout: 10000 });
        // textContent: innerText of this row reads empty in Chromium here (the icon glyph comes first).
        const src = String(await line.textContent()).replace(/\s+/g, ' ').trim();
        assert(/From blocked\.test \(/.test(src) && src.length < 120, `source line: ${src.slice(0, 120)}`);
        const w = await page.evaluate(() => document.documentElement.scrollWidth);
        assert(w <= viewport.width + 1, `page is ${w}px wide`);
        await page.getByTestId('link-viewer-card').waitFor({ timeout: 10000 });
        assert(await page.getByTestId('link-viewer-card').getByRole('button').filter({ hasNotText: /Search the app for/ }).count() === 0, 'the card has a button that is not the in-app search');
      });
      await context.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
  console.log(`\n${passed} passed, ${failures} failed`);
  if (failures) process.exit(1);
}
main().catch((e) => { console.error(e); process.exit(1); });
