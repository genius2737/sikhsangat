#!/usr/bin/env node
// Browser test of feat_sikhnet_links on the web build: browse, search, open a track page inside the app, Back; and the
// switch off hides it. Every request to api.test and play.sikhnet.com is answered here: nothing reaches the internet.
//   node scripts/sikhnet-play-web.test.mjs     (SMOKE_DIR = the smoke test's folder, for Playwright and Chromium)
// SIKHNET_SKIP_BUILD=1 reuses the last build in <SMOKE_DIR>/web-sikhnet. Screenshots go there too.
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const { isMenuLeftover } = await import('../src/sikhnetplay/logic.ts');
const WORK = resolve(process.env.SMOKE_DIR || join(tmpdir(), 'sangat-saathi-smoke'));
const WEB = join(WORK, 'web-sikhnet');
const API = 'http://api.test';
const data = JSON.parse(readFileSync(join(ROOT, 'src/data/seed/sikhnet_play_links.json'), 'utf8'));

if (!(process.env.SIKHNET_SKIP_BUILD === '1' && existsSync(join(WEB, 'index.html')))) {
  const env = { ...process.env, EXPO_PUBLIC_API_URL: API };
  execFileSync(`npx expo export --platform web --output-dir "${WEB}" --clear`, { stdio: 'inherit', shell: true, cwd: ROOT, env });
}
process.env.PLAYWRIGHT_BROWSERS_PATH = join(WORK, 'browsers');
const req = createRequire(join(WORK, 'tools', 'package.json'));
const pw = await import(pathToFileURL(req.resolve('playwright')).href);
const { chromium } = pw.chromium ? pw : pw.default;

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.ttf': 'font/ttf', '.ico': 'image/x-icon' };
const server = createServer((q, res) => {
  const p = decodeURIComponent((q.url || '/').split('?')[0]);
  let f = join(WEB, p);
  if (!f.startsWith(WEB) || !existsSync(f) || statSync(f).isDirectory()) f = existsSync(join(WEB, p + '.html')) ? join(WEB, p + '.html') : join(WEB, 'index.html');
  res.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' });
  res.end(readFileSync(f));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const origin = `http://127.0.0.1:${server.address().port}`;

let failures = 0, passed = 0;
const check = async (name, fn) => {
  try { await fn(); passed++; console.log(`ok  : ${name}`); }
  catch (e) { failures++; console.log(`FAIL: ${name}\n        ${String(e?.message || e).split('\n')[0]}`); }
};
const assert = (c, m) => { if (!c) throw new Error(m); };

const browser = await chromium.launch({ headless: true });
for (const [label, viewport] of [['390', { width: 390, height: 844 }], ['1280', { width: 1280, height: 800 }]]) {
  // 'off' is gone: the switch is always on since 19 Dec 2026 (src/content.tsx ALWAYS_ON).
  for (const sw of ['on']) {
    const context = await browser.newContext({ viewport, serviceWorkers: 'block' });
    const popups = [], errors = [], audio = [];
    await context.route('**/*', (r) => {
      const u = r.request().url();
      if (/\/gurbani\/audio\//.test(u)) audio.push(u);
      if (u.startsWith(origin)) return r.continue();
      if (u.startsWith('https://play.sikhnet.com/track/')) return r.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>Stand-in</title><h1>Stand-in track page</h1>' });
      if (u.startsWith(`${API}/api/content`)) return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ version: 7, config: { feat_sikhnet_links: sw } }) });
      if (u.startsWith(API)) return r.fulfill({ status: 404, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: '{}' });
      return r.abort('internetdisconnected');
    });
    const page = await context.newPage();
    context.on('page', (p) => popups.push(p));
    // Only our own mistakes: the stand-in server answers 404 for everything this screen does not need.
    page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(e.message));
    const go = async (path) => {
      await page.goto(origin + path, { waitUntil: 'networkidle' });
    };
    // The first open of the app shows onboarding; mark it done by skipping it as a person would.
    await go('/');
    const skip = page.getByRole('button', { name: /skip/i }).first();
    if (await skip.isVisible().catch(() => false)) await skip.click();
    const name = `${label} switch ${sw}`;

    if (sw === 'off') {
      await check(`${name}: no entry in Listen, and the screen says it is off`, async () => {
        await go('/listen');
        assert(!(await page.getByText('SikhNet Play', { exact: true }).count()), 'the Listen row is shown');
        await go('/sikhnet-play');
        await page.getByText('SikhNet Play links are not switched on.').waitFor({ timeout: 15000 });
      });
      await check(`${name}: a track page is not framed`, async () => {
        await go(`/view?url=${encodeURIComponent('https://play.sikhnet.com/track/' + data.tracks[0][3])}`);
        await page.getByTestId('link-viewer-card').waitFor({ timeout: 15000 });
        assert(!(await page.locator('iframe').count()), 'there is a frame');
      });
    } else {
      await check(`${name}: Listen has the entry; categories, a category, search, a track page inside the app, Back`, async () => {
        await go('/listen');
        await page.getByText('SikhNet Play', { exact: true }).first().click();
        await page.waitForURL(/sikhnet-play/);
        await page.getByText('Thousands of kirtan, katha and paath recordings from SikhNet.', { exact: false }).waitFor({ timeout: 20000 });
        assert(!(await page.getByText('Audio belongs to its owners', { exact: false }).count()), 'a credit line: they stand on the Credits page only (2f4bfad)');
        await page.screenshot({ path: join(WEB, `home-${label}.png`), fullPage: false });
        // The first category the screen shows: SikhNet's own menu rows are left out (critique M20).
        const cat = data.categories.findIndex((name, i) => !isMenuLeftover(name) && data.tracks.some((t) => t[4].includes(i)));
        assert(cat >= 0, 'no category has a track');
        await page.getByRole('button', { name: new RegExp(`^${data.categories[cat].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}, `) }).click();
        await page.waitForURL(/cat=/);
        const first = data.tracks.find((t) => t[4].includes(cat));
        const row = page.getByRole('button', { name: /Plays in the app’s player$/ });
        await row.first().waitFor();
        assert((await row.count()) <= 50, 'more than 50 rows at once');
        await page.getByRole('textbox', { name: 'Search recordings or artists' }).fill(first[0]);
        await row.first().waitFor();
        await page.screenshot({ path: join(WEB, `tracks-${label}.png`) });
        await row.first().click();
        await page.waitForURL(/\/view\?/);
        // 19 Dec 2026: the track is our Recordings screen (src/pageaudio), never SikhNet's page in a frame.
        await page.getByText(/Finding the recordings on this page|could not be read just now|Recordings ·/).first().waitFor({ timeout: 20000 });
        assert(await page.locator('iframe').count() === 0, 'SikhNet was framed');
        await page.screenshot({ path: join(WEB, `view-${label}.png`) });
        await page.getByRole('button', { name: 'Back' }).first().click();
        await page.waitForURL(/sikhnet-play\?cat=/);
      });
      await check(`${name}: artists, with search; Punjabi and Hindi`, async () => {
        await go('/sikhnet-play');
        await page.getByRole('button', { name: 'Artists' }).click();
        const who = data.artists[data.tracks.find((t) => data.artists[t[1]])[1]];
        await page.getByRole('textbox', { name: 'Search artists' }).fill(who);
        await page.getByRole('button', { name: new RegExp(`^${who.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\. `) }).first().click();
        await page.waitForURL(/artist=/);
        await page.getByRole('button', { name: /Plays in the app’s player$/ }).first().waitFor();
        // The page's own language is a drop-down at its end (src/listen/PageLanguage.tsx).
        const language = async (to) => { await page.getByRole('button', { name: /: (English|ਪੰਜਾਬੀ|हिन्दी)$/ }).last().click(); await page.getByRole('option', { name: new RegExp(`^${to}(,|$)`) }).click(); };
        await language('ਪੰਜਾਬੀ');
        await page.getByRole('button', { name: /ਚੱਲਦਾ ਹੈ$/ }).first().waitFor();
        await language('हिन्दी');
        await page.getByRole('button', { name: /चलता है$/ }).first().waitFor();
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'the page is wider than the screen');
      });
    }
    await check(`${name}: no popup, no audio request, no console error`, async () => {
      assert(!popups.length, 'a new window opened');
      assert(!audio.length, `audio asked for: ${audio[0]}`);
      assert(!errors.length, errors[0]);
    });
    await context.close();
  }
}
await browser.close();
server.close();
console.log(`${passed} passed, ${failures} failed`);
process.exit(failures ? 1 : 0);
