#!/usr/bin/env node
// Browser check of job 209 (feat_inpage_play) on /amritvela at 390 and 1280 px, light and dark. Every request is answered
// here (the providers' players are stand-ins), so nothing reaches the internet and no audio is fetched.
//   npm run test:inpage-play-web   (INPAGE_SKIP_BUILD=1 reuses the last build; screenshots in <SMOKE_DIR>/shots-inpage)
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WORK = resolve(process.env.SMOKE_DIR || join(tmpdir(), 'sangat-saathi-smoke'));
const WEB = join(WORK, 'web-inpage');
const API = 'http://api.test';
const isWin = process.platform === 'win32';
if (WORK === ROOT || WORK.startsWith(ROOT + sep)) { console.error('SMOKE_DIR must be outside the repo'); process.exit(1); }

const quote = (a) => (/^[\w@./:=-]+$/.test(a) ? a : `"${a.replace(/"/g, '\\"')}"`);
function build() {
  if ((process.env.INPAGE_SKIP_BUILD === '1') && existsSync(join(WEB, 'index.html'))) return;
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
const SHOTS = process.env.SHOTS_DIR || join(WORK, 'shots-inpage');
const PROVIDERS = /^https:\/\/(www\.youtube-nocookie\.com|w\.soundcloud\.com|open\.spotify\.com|embed\.music\.apple\.com)\//;
const AUDIO = /\.(mp3|m4a|aac|ogg|opus|wav|flac|m3u8)(\?|$)/i;

let failures = 0, passed = 0;
async function check(name, fn) {
  try { await fn(); passed++; console.log(`ok  : ${name}`); }
  catch (e) { failures++; console.log(`FAIL: ${name}\n        ${String(e && e.message || e).split('\n')[0]}`); }
}
const assert = (c, m) => { if (!c) throw new Error(m); };

async function main() {
  build();
  mkdirSync(SHOTS, { recursive: true });
  const { chromium } = await playwright();
  const server = await serve();
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ headless: true });
  try {
    // 'off' is gone: the switch is always on since 19 Dec 2026 (src/content.tsx ALWAYS_ON).
    for (const flag of ['on']) for (const [w, h] of [[390, 844], [1280, 800]]) for (const scheme of flag === 'on' ? ['light', 'dark'] : ['light']) {
      const tag = `${w}px ${scheme}, switch ${flag}`;
      const context = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, serviceWorkers: 'block' });
      const asked = [];
      await context.route('**/*', async (r) => {
        const u = r.request().url();
        if (u.startsWith(origin)) return r.continue();
        asked.push(u);
        if (PROVIDERS.test(u)) return r.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>player</title><p>Official player (stand-in)</p>' });
        if (!u.startsWith(API)) return r.abort('internetdisconnected');
        const url = new URL(u);
        if (url.pathname === '/api/content') return r.fulfill({ status: 200, contentType: 'application/json', headers: cors, body: JSON.stringify({ version: 7, config: { feat_amritvela: 'on', feat_inapp_links: 'on', feat_inpage_play: flag } }) });
        return r.fulfill({ status: 503, contentType: 'application/json', headers: cors, body: '{}' });
      });
      // Dark is the app's own setting, not the system's.
      if (scheme === 'dark') await context.addInitScript(() => localStorage.setItem('sangat-saathi:v1', JSON.stringify({ settings: { dark: true } })));
      const page = await context.newPage();
      const errors = [];
      page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|net::ERR|api\.test|404|503/.test(m.text())) errors.push(m.text()); });
      page.on('pageerror', (e) => errors.push(String(e)));
      const players = () => asked.filter((u) => PROVIDERS.test(u));
      const sheet = page.getByTestId('inpage-sheet');
      const frame = () => sheet.locator('iframe').first().getAttribute('src');
      const tab = (name) => page.getByRole('button', { name: new RegExp(`^${name} section`) }).first().click();
      await page.goto(`${origin}/amritvela`, { waitUntil: 'networkidle' });

      if (flag === 'off') {
        await check(`${tag}: rows as before, no Play buttons, no panel`, async () => {
          await tab('Apple Music');
          assert(await page.getByTestId('inpage-play').count() === 0, 'a Play mark shows with the switch off');
          assert(await page.getByRole('button', { name: /^Play / }).count() === 0, 'a Play row shows with the switch off');
          assert(await sheet.count() === 0, 'panel');
        });
        await context.close();
        continue;
      }

      await check(`${tag}: SikhNet rows say they play in the app's player; groups open and close, and search still works`, async () => {
        const body = await page.locator('body').innerText();
        // Said in each row's own name (screen readers); it is no longer printed under every title (27 Dec 2026). 'Simran' alone is the side menu.
        // More than four groups stand as rows that open (owner, 29 Dec 2026: less space): a group's rows show after a press, all of them.
        const links = async () => (await page.getByRole('link').count());
        const before = await links();
        const fold = (name) => page.getByRole('button', { name: new RegExp(`^${name}, \\d+`) }).first();
        let opened = 0;
        for (const name of ['CHALIYA2020 album', 'Simran']) {
          const n = Number((await fold(name).getAttribute('aria-label')).match(/, (\d+)/)[1]);
          assert(await fold(name).getAttribute('aria-expanded') === 'false', `${name} stands open`);
          await fold(name).click(); opened += n;
          assert(await fold(name).getAttribute('aria-expanded') === 'true' && await links() === before + opened, `${name}: ${await links() - before} rows of ${opened}`);
        }
        const rows = await page.getByRole('link').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label') || '').filter((n) => /CHALIYA|SIMRAN/i.test(n) && n !== 'Simran'));
        assert(rows.length && rows.every((n) => /Plays in the app’s player/.test(n)), `no honest note on a SikhNet row: ${rows.find((n) => !/Plays in the app’s player/.test(n)) || 'no rows'}`);
        assert(!/website is linked|Open the website/.test(body), 'a way out is still offered');
        assert(!/Read the page here/.test(body), 'the old words remain');
        await fold('Simran').click(); await fold('CHALIYA2020 album').click();
        assert(await links() === before, 'a second press does not close the groups');
        const box = page.getByRole('textbox').first();
        await box.fill('simran');
        await page.waitForTimeout(400);
        assert(/simran/i.test(await page.locator('body').innerText()), 'search finds nothing');
        await box.fill('');
      });
      await check(`${tag}: nothing asks a provider or an audio file before Play`, async () => {
        await tab('Apple Music');
        await page.waitForTimeout(500);
        assert(players().length === 0, `a player loaded by itself: ${players()[0]}`);
        assert(!asked.some((u) => AUDIO.test(u)), 'an audio file was requested');
      });
      await check(`${tag}: Play is 48 px, named with the title, and opens the official player on the page`, async () => {
        const rows = page.getByRole('button', { name: /^Play / }).filter({ has: page.getByTestId('inpage-play') });
        const b = await rows.last().getByTestId('inpage-play').boundingBox();
        assert(b && b.width >= 48 && b.height >= 48, `mark ${JSON.stringify(b)}`);
        await rows.last().click();
        await sheet.waitFor({ timeout: 8000 });
        assert(page.url().startsWith(`${origin}/amritvela`), `left the page: ${page.url()}`);
        assert(String(await frame()).startsWith('https://embed.music.apple.com/'), 'not Apple Music’s own player');
        assert(/not affiliated with Apple Music/.test(await sheet.innerText()), 'no credit');
        const lum = await sheet.evaluate((el) => getComputedStyle(el).backgroundColor.match(/\d+/g).slice(0, 3).reduce((a, n) => a + Number(n), 0) / 3);
        assert(scheme === 'dark' ? lum < 100 : lum > 180, `panel is not ${scheme} (${lum})`);
        const close = await page.getByRole('button', { name: 'Close player' }).boundingBox();
        assert(close && close.width >= 44 && close.height >= 44, 'Close too small');
        await page.screenshot({ path: join(SHOTS, `amritvela-${w}-${scheme}.png`) });
      });
      await check(`${tag}: a second row replaces the first; Escape closes`, async () => {
        const first = await frame();
        await page.getByRole('button', { name: /^Play / }).filter({ has: page.getByTestId('inpage-play') }).nth(1).click();
        await page.waitForTimeout(500);
        assert(await sheet.count() === 1 && await sheet.locator('iframe').count() === 1, 'two players');
        assert(await frame() !== first, 'the first player stayed');
        await page.keyboard.press('Escape');
        await sheet.waitFor({ state: 'detached', timeout: 5000 });
      });
      await check(`${tag}: a row outside the list (More from the trust) plays here too; no sideways scroll`, async () => {
        await page.getByRole('button', { name: /^Play / }).first().click();
        await sheet.waitFor({ timeout: 8000 });
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'sideways scroll');
        await page.getByRole('button', { name: 'Close player' }).click();
        await sheet.waitFor({ state: 'detached', timeout: 5000 });
      });
      await check(`${tag}: no console errors`, async () => { assert(errors.length === 0, errors.slice(0, 3).join(' | ')); });
      await context.close();
    }
  } finally { await browser.close(); server.close(); }
  console.log(failures ? `\n${failures} failed, ${passed} passed` : `\n${passed} passed`);
  process.exit(failures ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(1); });
