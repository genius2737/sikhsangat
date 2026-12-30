#!/usr/bin/env node
// User journeys through the screens that were only smoke-tested before (brief 3 and 14; owner request C-1, 30 Nov 2026),
// in home-screen order, in the web build at phone size (360x740), each ending with a check that the screen does not
// scroll sideways. Every journey taps, types and reads what a person would, then checks the result, including what is
// kept after a reload.
//
//   npm run test:journeys-web
//
// It starts this branch's backend on a free port (never 4000) with a fresh data folder in the OS temp folder (the
// seeds), or with a COPY of real data: JOURNEY_DATA=<folder> (the folder is copied first, never written). Gurbani text
// comes from the live BaniDB API, so it needs the internet. Reuses the smoke test's Playwright, Chromium and web build
// (PLAYER_SKIP_BUILD=1 / LINKS_SKIP_BUILD=1 reuse <os temp>/sangat-saathi-smoke/web-player as it is).
import { execFileSync, spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WORK = resolve(process.env.SMOKE_DIR || join(tmpdir(), 'sangat-saathi-smoke'));
const WEB = join(WORK, 'web-player');
const API = 'http://api.test';
// The Sikh History row the journey opens (its address is a row of src/data/seed/history_links.json).
const HISTORY_PAGE = { url: 'https://www.sikh-history.com/sikhhist/gurus/nanak1.html', title: 'Sri Guru Nanak Dev ji', words: 'Journey test: a saved copy of this page, read in the app.' };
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
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.ttf': 'font/ttf', '.ico': 'image/x-icon', '.svg': 'image/svg+xml', '.wav': 'audio/wav', '.mp3': 'audio/mpeg' };
function serveWeb() {
  const server = createServer((req, res) => {
    const p = decodeURIComponent((req.url || '/').split('?')[0]);
    let f = join(WEB, p);
    if (!f.startsWith(WEB) || !existsSync(f) || statSync(f).isDirectory()) f = existsSync(join(WEB, p + '.html')) ? join(WEB, p + '.html') : join(WEB, 'index.html');
    res.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' });
    res.end(readFileSync(f));
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok(server)));
}
async function freePort() {
  const s = createServer();
  await new Promise((ok) => s.listen(0, '127.0.0.1', ok));
  const p = s.address().port;
  await new Promise((ok) => s.close(ok));
  return p;
}
async function startBackend(dataDir) {
  const port = await freePort();
  if (port === 4000) throw new Error('refusing port 4000');
  const password = 'journeys-' + Math.random().toString(36).slice(2);
  const child = spawn(process.execPath, ['server.js'], { cwd: join(ROOT, 'backend'), env: { ...process.env, DATA_DIR: dataDir, PORT: String(port), HUKAMNAMA_SCHEDULER: 'off', RADIO_CHECK: 'off', LIBRARY_CHECK: 'off', ADMIN_PASSWORD: password }, stdio: ['ignore', 'ignore', 'pipe'] });
  let err = '';
  child.stderr.on('data', (d) => { err += d; });
  const url = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 60; i++) {
    try { const r = await fetch(url + '/api/content'); if (r.ok) return { url, child, password }; } catch {}
    await new Promise((ok) => setTimeout(ok, 250));
  }
  child.kill();
  throw new Error('backend did not start: ' + err.slice(0, 300));
}

let failures = 0, passed = 0;
let onFail = async () => {};
const failed = [];
async function check(name, fn) {
  if (process.env.JOURNEY_ONLY && !name.includes(process.env.JOURNEY_ONLY)) return;
  try { await fn(); passed++; console.log(`ok  : ${name}`); }
  catch (e) {
    failures++; failed.push(name);
    await onFail(name).catch(() => {});
    const lines = String(e && e.message || e).split('\n');
    const where = lines.find((l) => /waiting for|locator\(/.test(l)) || '';
    console.log(`FAIL: ${name}\n        ${lines[0].slice(0, 400)}${where && where !== lines[0] ? `\n        ${where.trim().slice(0, 300)}` : ''}`);
  }
}
const assert = (c, m) => { if (!c) throw new Error(m); };

async function main() {
  build();
  const { chromium } = await playwright();
  const data = mkdtempSync(join(tmpdir(), 'ss-journeys-'));
  if (process.env.JOURNEY_DATA) {
    cpSync(process.env.JOURNEY_DATA, data, { recursive: true, filter: (f) => !/[\\/](\.secret|accounts\.json|account-sessions\.json)$/.test(f) });
    console.log(`Using a copy of ${process.env.JOURNEY_DATA}`);
  }
  if (!process.env.JOURNEY_DATA) {
    // Fresh data: every feature switch on, as in the owner's dashboard, so each screen is reachable from Home and More.
    const src = readFileSync(join(ROOT, 'src', 'content.tsx'), 'utf8');
    const flags = [...new Set([...src.matchAll(/\b(feat_[a-z0-9_]+)\b/g)].map((m) => m[1]))];
    // JOURNEY_OFF=feat_a,feat_b keeps those switches off (job 82: every journey with the search switch off).
    // feat_easy_mode is a different Home, not a screen: on, it swaps the whole Home page for Easy Home
    // (app/(tabs)/index.tsx), so none of the Home journeys below could reach their tiles. Easy Home has its own test
    // (src/easy/logic.test.mjs); here it stays off unless JOURNEY_EASY=1.
    const off = (process.env.JOURNEY_OFF || '').split(',').filter(Boolean).concat(process.env.JOURNEY_EASY === '1' ? [] : ['feat_easy_mode']);
    writeFileSync(join(data, 'config.json'), JSON.stringify(Object.fromEntries(flags.map((f) => [f, off.includes(f) ? 'off' : 'on'])), null, 2));
  }
  // On the website a Sikh History row is listed only when the app keeps a saved copy of its page (owner, 20 Dec 2026:
  // src/officiallinks/OfficialLinks.tsx), and then opens in the app's own reader (src/links/open.ts). A fresh data
  // folder has none, so one page is saved here, in the saver's own format (backend/savedpages.js), with test words only.
  if (!existsSync(join(data, 'saved_pages', 'index.json'))) {
    const sp = createRequire(import.meta.url)(join(ROOT, 'backend', 'savedpages.js'));
    const key = sp.savedKey(HISTORY_PAGE.url);
    const id = sp.pageId(key);
    const savedAt = new Date().toISOString();
    mkdirSync(join(data, 'saved_pages', 'pages'), { recursive: true });
    writeFileSync(join(data, 'saved_pages', 'pages', `${id}.json`), JSON.stringify({ v: 1, key, url: HISTORY_PAGE.url, finalUrl: HISTORY_PAGE.url, site: 'sikh-history.com', siteName: 'Sikh History (sikh-history.com)', title: HISTORY_PAGE.title, savedAt, blocks: [{ t: 'p', runs: [{ text: HISTORY_PAGE.words }] }] }));
    writeFileSync(join(data, 'saved_pages', 'index.json'), JSON.stringify({ v: 1, at: savedAt, pages: { [key]: { id, title: HISTORY_PAGE.title, site: 'sikh-history.com', url: HISTORY_PAGE.url, savedAt, chars: HISTORY_PAGE.words.length } } }));
  }
  if (process.env.JOURNEY_DATA) {
    // What the owner runs after this branch is merged (backend/calendar.js removes the first release's placeholders).
    console.log(execFileSync(process.execPath, [join(ROOT, 'backend', 'scripts', 'seed-calendar.js')], { env: { ...process.env, DATA_DIR: data }, encoding: 'utf8' }).trim());
  }
  const backend = await startBackend(data);
  // A switch changed on this run's own server, as the owner's dashboard does: PUT /api/admin/config saves the whole
  // settings (backend/server.js saveConfig), so the current ones are read first and only these are changed.
  const setConfig = async (body) => {
    const login = await (await fetch(`${backend.url}/api/admin/login`, { method: 'POST', body: JSON.stringify({ password: backend.password }) })).json();
    const auth = { Authorization: `Bearer ${login.token}` };
    const now = await (await fetch(`${backend.url}/api/admin/config`, { headers: auth })).json();
    const r = await fetch(`${backend.url}/api/admin/config`, { method: 'PUT', headers: auth, body: JSON.stringify({ ...now, ...body }) });
    if (!r.ok) throw new Error(`could not set ${Object.keys(body).join(', ')}: ${r.status}`);
  };
  const web = await serveWeb();
  const origin = `http://127.0.0.1:${web.address().port}`;
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 360, height: 740 }, serviceWorkers: 'block' });
  const errors = [];
  // feat_onboarding is on with the rest; the welcome tour has its own test, so these journeys start with it done.
  await context.addInitScript(() => { if (!localStorage.getItem('sangat-saathi:onboarding:v1')) localStorage.setItem('sangat-saathi:onboarding:v1', JSON.stringify({ done: true, lang: 'en', permissions: ['notifications', 'location', 'microphone'] })); });
  await context.route('**/*', async (r) => {
    const u = r.request().url();
    if (!u.startsWith(API)) return r.fallback();
    try {
      const m = r.request().method();
      const res = await fetch(backend.url + u.slice(API.length), { method: m, headers: { 'content-type': r.request().headers()['content-type'] || 'application/json' }, body: m === 'GET' || m === 'HEAD' ? undefined : r.request().postDataBuffer() });
      return r.fulfill({ status: res.status, body: Buffer.from(await res.arrayBuffer()), headers: { 'Content-Type': res.headers.get('content-type') || 'application/json', 'Access-Control-Allow-Origin': '*' } });
    } catch { return r.abort(); }
  });
  const page = await context.newPage();
  // SHOT_DIR=<folder>: a screenshot of the screen as it was when a journey failed.
  if (process.env.SHOT_DIR) onFail = (name) => page.screenshot({ path: join(process.env.SHOT_DIR, `journey-fail-${failures}.png`) });
  page.on('pageerror', (e) => errors.push(`${page.url()}: ${e.message.slice(0, 200)}`));
  const go = (p) => page.goto(origin + p, { waitUntil: 'networkidle', timeout: 45000 });
  const btn = (name) => page.getByRole('button', { name }).first();
  const text = (t) => page.getByText(t).first();
  // A filter is a row of chips when it has few choices and a drop-down (src/dropdown) when it has many: press the chip, or
  // open the drop-down by its label and press the choice. Either way the same choice is made.
  const choose = async (chip, dropLabel, option) => {
    if (await page.getByRole('button', { name: chip, exact: true }).count()) { await page.getByRole('button', { name: chip, exact: true }).first().click(); return; }
    await page.getByRole('button', { name: new RegExp('^' + dropLabel + ':') }).first().click();
    await page.getByRole('option', { name: option, exact: true }).first().click();
  };
  const body = async () => (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ');
  // Nothing reaches past the right edge of the screen. The page itself never scrolls sideways in RN web (each screen
  // clips), so this looks at every visible element: one that ends past 360 px counts unless it sits in a row made to
  // scroll sideways (overflow-x auto/scroll) or is the harmonium keyboard (wider than the screen by design).
  const fits = async (label) => {
    const out = await page.evaluate((vw) => [...document.querySelectorAll('body *')].filter((e) => {
      const r = e.getBoundingClientRect();
      if (r.width === 0 || r.height === 0 || r.right <= vw + 1 || r.left >= vw) return false;
      const cs = getComputedStyle(e);
      if (cs.visibility === 'hidden' || cs.opacity === '0') return false;
      for (let a = e; a && a !== document.body; a = a.parentElement) {
        // The harmonium keyboard (and its sideways box) is wider than the screen by design, moved by its strip.
        if (/^Harmonium keyboard/.test(a.getAttribute('aria-label') || '') || a.querySelector('[aria-label^="Harmonium keyboard"]')) return false;
        const s = getComputedStyle(a);
        if (a !== e && (s.overflowX === 'auto' || s.overflowX === 'scroll')) return false;
      }
      return true;
    }).slice(0, 3).map((e) => `${e.tagName}[${(e.getAttribute('aria-label') || e.innerText || '').replace(/\s+/g, ' ').slice(0, 40)}] ends at ${Math.round(e.getBoundingClientRect().right)}`), 360);
    assert(!out.length, `${label}: past the right edge at 360 px: ${out.join('; ')}`);
  };
  // The one-time "Respect while reading" note covers Gurbani screens until it is accepted.
  const dismissRespect = async () => { const b = page.getByRole('button', { name: 'I understand' }).first(); try { await b.waitFor({ state: 'visible', timeout: 6000 }); await b.click(); await page.waitForTimeout(300); } catch {} };

  try {
    await check('Home: today\'s Hukamnama card opens the Hukamnama; the Simran card opens Simran; every Explore tile is a button', async () => {
      await go('/');
      // The splash (public/index.html) stays until the app draws, which can be after the network is idle.
      await btn('Sikh History').waitFor({ timeout: 20000 });
      for (const tile of ['Guru Granth Sahib', 'Sikh History', 'Calendar', 'Gurdwaras', 'Learn Gurmukhi / Punjabi', 'Baby names', 'Learn Harmonium', 'Family tree']) assert(await btn(tile).count(), `no ${tile} tile`);
      // Sakhis and the Gurus are inside Sikh History (2f4bfad), so Explore has no second tile for them: Sakhis stands once, among
      // the quick places at the top (src/home/places.ts), and the Gurus not at all.
      const tiles = (name) => page.getByRole('button', { name, exact: true }).count();
      assert(await tiles('Sakhis') === 1 && await tiles('The Gurus') === 0, `Sakhis stands ${await tiles('Sakhis')} times on Home, The Gurus ${await tiles('The Gurus')} times`);
      await fits('home');
      // The edge check itself must catch a too-wide element inside a screen (C-1 review: the old one could not fail).
      await page.evaluate(() => { const host = [...document.querySelectorAll('[role="button"]')].find((b) => /Sikh History/.test(b.getAttribute('aria-label') || b.innerText)).parentElement; const d = document.createElement('div'); d.id = 'too-wide'; d.textContent = 'too wide'; d.style.width = '900px'; d.style.minWidth = '900px'; d.style.flexShrink = '0'; host.appendChild(d); });
      let caught = false;
      try { await fits('self-test'); } catch { caught = true; }
      await page.evaluate(() => document.getElementById('too-wide').remove());
      assert(caught, 'the edge check did not catch a 900 px element');
      // feat_design_polish (on by default, src/content.tsx) puts today's Hukamnama in the hero as "Today's Hukamnama"
      // (src/home/PolishHero.tsx) instead of the "Read now" card (src/display/home.ts: no hukamnama section with polish).
      await btn(/^(Read now|Today's Hukamnama)$/).click();
      await page.waitForURL(/hukamnama/, { timeout: 10000 });
      await go('/');
      await btn(/^Simran today/).click();
      await page.waitForURL(/\/simran/, { timeout: 10000 });
    });

    await check('Hukamnama: real Gurbani from BaniDB; A+ makes the text larger; English off hides the translation; Save puts it in Saved', async () => {
      await go('/hukamnama');
      await dismissRespect();
      await page.waitForFunction(() => /[\u0A00-\u0A7F]{3}/.test(document.body.innerText), null, { timeout: 20000 });
      await btn('Reading options').click(); // text size and scripts wait behind this button
      const larger = await btn(/^Larger text, now \d+/).boundingBox();
      // On a small phone the panel takes the bar's place and brings its own Close (src/reader/layout.ts); else it stands over the bar.
      const alone = await btn('Close').count() > 0;
      const foot = alone ? 740 : (await btn('Reading options').boundingBox()).y;
      const shown = await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest('[aria-label]')?.getAttribute('aria-label') || '', [larger.x + larger.width / 2, larger.y + larger.height / 2]);
      assert(larger.y + larger.height <= foot && /^Larger text/.test(shown), `the reading options are covered or off screen (${Math.round(larger.y)}, foot at ${Math.round(foot)}, "${shown}")`);
      const size = await btn(/^Larger text, now \d+/).getAttribute('aria-label');
      const n = Number(/now (\d+)/.exec(size)[1]);
      await btn(/^Larger text/).click();
      await btn(new RegExp(`^Larger text, now ${n + 2}`)).waitFor({ timeout: 3000 });
      await btn(/^Smaller text/).click();
      if (alone) { await btn('Close').click(); await btn('Reading options').waitFor({ timeout: 3000 }); } // the bar comes back
      // The meanings sit under the page's own Letters and meanings row (src/reading/LanguageChooser.tsx).
      await btn(/^Change the letters and meanings/).click();
      const before = await body();
      // BaniDB's English for this Hukamnama: lines of English words between the Gurmukhi lines.
      const english = (before.split(/ANG \d+/i)[1] || '').split(/[਀-੿]+/).filter((x) => /[a-z]{3,} [a-z]{3,} [a-z]{3,}/i.test(x)).length;
      assert(english >= 3, `no English translation shown (${english} English lines)`);
      await btn('Meaning under each line: English').click();
      await page.waitForTimeout(500);
      const after = await body();
      assert(after.length < before.length - 200, 'English off did not hide the translation');
      await btn('Meaning under each line: English').click();
      await fits('hukamnama');
      const save = page.getByRole('button', { name: /(^|\s)(Save|\u0A38\u0A70\u0A2D\u0A3E\u0A32\u0A4B|\u0938\u0939\u0947\u091C\u0947\u0902)$/ }).last();
      await save.click();
      await go('/favorites');
      const fav = await body();
      assert(/Hukamnama|Ang \d+|ANG \d+/.test(fav), `Saved does not list it: ${fav.slice(0, 200)}`);
    });

    await check('Simran: taps count, Undo takes one off, Add 10, the count is kept after a reload, Start over asks and clears', async () => {
      await go('/simran');
      const count = page.getByRole('button', { name: /^Count, \d+ of \d+/ }).first();
      const n0 = Number(/Count, (\d+)/.exec(await count.getAttribute('aria-label'))[1]);
      for (let i = 0; i < 3; i++) await count.click();
      await page.getByRole('button', { name: new RegExp(`^Count, ${n0 + 3} of`) }).waitFor({ timeout: 3000 });
      await btn('Undo last tap').click();
      await btn('Add 10').click();
      await page.getByRole('button', { name: new RegExp(`^Count, ${n0 + 12} of`) }).waitFor({ timeout: 3000 });
      await page.waitForTimeout(800);
      await page.reload({ waitUntil: 'networkidle' });
      await page.getByRole('button', { name: new RegExp(`^Count, ${n0 + 12} of`) }).waitFor({ timeout: 5000 });
      await btn(/^Usual goals:/).click(); // the drop-down of usual numbers beside the box for one's own
      await page.getByRole('option', { name: '11', exact: true }).first().click();
      await page.getByRole('button', { name: new RegExp(`^Count, ${n0 + 12} of 11`) }).waitFor({ timeout: 3000 });
      await btn('Start over').click();
      await btn('Yes, start over').click();
      await page.getByRole('button', { name: /^Count, 0 of/ }).waitFor({ timeout: 3000 });
      await fits('simran');
    });

    await check('Guru Granth Sahib: go to Ang 2, Next to Ang 3, Previous back to 2; the reader names the Ang', async () => {
      await go('/sggs');
      await dismissRespect();
      // Two layouts of the index (app/sggs.tsx): the "Go to an Ang" box (AngField, its Go is "Open this Ang"), or with
      // feat_search_firstletter on, the one "Find a shabad" box (src/sggs/ShabadSearch.tsx) whose Ang mode opens an Ang.
      // Exactly one is shown; either way an Ang number is typed and its own button opens it.
      await btn(/^(Begin at Ang 1|Continue from Ang \d+)$/).waitFor({ timeout: 20000 });
      const field = page.locator('input[aria-label^="Ang number"]');
      const finder = page.getByRole('button', { name: 'Search by: Ang', exact: true });
      const layouts = [await field.count(), await finder.count()];
      assert((layouts[0] > 0) !== (layouts[1] > 0), `the index should show one Ang box, not ${JSON.stringify(layouts)} (AngField, Find a shabad)`);
      if (layouts[0]) {
        await field.first().click();
        await field.first().fill('2');
        await btn('Open this Ang').click();
      } else {
        // In First letters mode digits are an Ang too; the Ang mode names the box for an Ang number.
        const shabad = page.getByRole('textbox', { name: 'Search by the first letter of each word' }).first();
        await shabad.fill('2');
        await btn('Open Ang 2').waitFor({ timeout: 5000 });
        await shabad.fill('');
        await finder.first().click();
        const box = page.getByRole('textbox', { name: 'Go to an Ang number' }).first();
        await box.click();
        await box.fill('2');
        await btn('Open Ang 2').click();
      }
      await dismissRespect();
      await text(/ANG 2 OF 1430/i).waitFor({ timeout: 20000 });
      await btn(/^Next Ang/).click();
      await text(/ANG 3 OF 1430/i).waitFor({ timeout: 20000 });
      await btn(/^Previous Ang/).click();
      await text(/ANG 2 OF 1430/i).waitFor({ timeout: 20000 });
      await page.waitForFunction(() => /[\u0A00-\u0A7F]{3}/.test(document.body.innerText), null, { timeout: 20000 });
      await fits('sggs ang');
      // The reader's own Ang box (header row with Previous, Next and search): Enter opens the Ang; a wrong number says why.
      const top = page.locator('input[aria-label^="Ang number"]').first();
      await top.click();
      await top.fill('5');
      await top.press('Enter');
      await text(/ANG 5 OF 1430/i).waitFor({ timeout: 20000 });
      for (const bad of ['0', '1431']) {
        await top.fill(bad);
        await top.press('Enter');
        await page.waitForTimeout(300);
        assert(/1430|1 to|between/i.test(await page.evaluate(() => [...document.querySelectorAll('[aria-live]')].map((e) => e.innerText).join(' '))), `no message for Ang ${bad}`);
      }
      // Previous, the box and Next do not cover one another at 360 px.
      const boxes = await page.evaluate(() => ['Previous Ang', 'Ang number', 'Next Ang'].map((n) => { const e = [...document.querySelectorAll('[aria-label]')].find((x) => x.getAttribute('aria-label').startsWith(n)); const r = e.getBoundingClientRect(); return [r.left, r.right]; }));
      assert(boxes[0][1] <= boxes[1][0] && boxes[1][1] <= boxes[2][0] && boxes[2][1] <= 360, `the Ang row overlaps: ${JSON.stringify(boxes)}`);
    });

    // Reader audit (docs/READER-AUDIT.md): Next swaps the Ang in the same reader, which used to drop the place in the Ang
    // being left (it was only kept on a scroll-end event or on leaving the screen).
    await check('Reader place: the place in an Ang is kept when Next opens the next Ang, and Previous comes back to it', async () => {
      await go('/sggs?ang=4');
      await dismissRespect();
      await text(/ANG 4 OF 1430/i).waitFor({ timeout: 20000 });
      await page.waitForFunction(() => /[਀-੿]{3}/.test(document.body.innerText), null, { timeout: 20000 });
      // The reader's scroll box: the tallest element that scrolls up and down.
      const scroller = () => page.evaluate(() => {
        const list = [...document.querySelectorAll('div')].filter((e) => /auto|scroll/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 200 && /[਀-੿]/.test(e.innerText));
        list.sort((a, b) => b.scrollHeight - a.scrollHeight);
        list.forEach((e, i) => e.toggleAttribute('data-reader-scroll', i === 0));
        return list.length ? { top: list[0].scrollTop, max: list[0].scrollHeight - list[0].clientHeight } : null;
      });
      await page.waitForTimeout(1500); // the opening scroll settles
      const s0 = await scroller();
      assert(s0 && s0.max > 1000, `Ang 4 is not a long scroll here: ${JSON.stringify(s0)}`);
      const mid = Math.round(s0.max / 2);
      await page.evaluate((y) => { document.querySelector('[data-reader-scroll]').scrollTop = y; }, mid);
      await page.waitForTimeout(800);
      await btn(/^Next Ang/).click();
      await text(/ANG 5 OF 1430/i).waitFor({ timeout: 20000 });
      await page.waitForFunction(() => /[਀-੿]{3}/.test(document.body.innerText), null, { timeout: 20000 });
      await page.waitForTimeout(1500);
      const s1 = await scroller();
      assert(s1 && s1.top < 50, `Ang 5 did not open at the top: ${JSON.stringify(s1)}`);
      await btn(/^Previous Ang/).click();
      await text(/ANG 4 OF 1430/i).waitFor({ timeout: 20000 });
      await page.waitForTimeout(2000);
      const s2 = await scroller();
      assert(s2 && Math.abs(s2.top - mid) < 150, `Ang 4 did not come back to its place: left at ${mid}, opened at ${JSON.stringify(s2)}`);
    });

    await check('Sikh History: the tile opens the list; a row opens the saved copy in the app\'s own reader, not a new tab', async () => {
      await go('/');
      await btn('Sikh History').click();
      await page.waitForURL(/\/history/, { timeout: 10000 });
      for (const inside of [/^The Ten Gurus\./, /^Sakhis\./]) await btn(inside).waitFor({ timeout: 15000 });
      // On the website only rows with a saved copy are listed (the one saved above); they open the app's own reader.
      const row = page.getByRole('link', { name: new RegExp(`^${HISTORY_PAGE.title}\\..*Read the page here$`) }).first();
      await row.waitFor({ timeout: 15000 }).catch(() => {});
      assert(await row.count() >= 1, 'no rows');
      const pages = context.pages().length;
      await row.click();
      await page.waitForURL(/\/saved-page\?/, { timeout: 10000 });
      assert(context.pages().length === pages, 'a new tab opened');
      await text(HISTORY_PAGE.words).waitFor({ timeout: 15000 });
      await fits('history saved page');
    });

    await check('Sakhis: a Guru filter narrows the list; a story opens with its text; search finds a story by a word', async () => {
      await go('/sakhis');
      const all = await page.getByRole('button', { name: /min read$/ }).count();
      await choose('Stories about Guru Nanak Dev Ji', 'Stories about', 'Guru Nanak Dev Ji');
      await page.waitForTimeout(300);
      const some = await page.getByRole('button', { name: /min read$/ }).count();
      assert(some > 0 && some < all, `filter: ${some} of ${all}`);
      await page.getByRole('button', { name: /^The True Bargain/ }).click();
      await page.waitForURL(/\/sakhi\//, { timeout: 10000 });
      const story = await body();
      assert(story.length > 600, 'the story has almost no text');
      await fits('sakhi');
      await go('/sakhis');
      const s = page.getByPlaceholder(/Search stories/).or(page.getByRole('textbox', { name: /Search stories/ })).first();
      await s.click();
      await s.fill('langar');
      await page.waitForTimeout(400);
      const hits = await page.getByRole('button', { name: /min read$/ }).count();
      assert(hits >= 1 && hits < all, `search "langar" shows ${hits} of ${all}`);
    });

    await check('The Gurus: a Guru opens a page with his life and dates', async () => {
      await go('/gurus');
      await page.getByRole('button', { name: /^1\. Guru Nanak Dev Ji/ }).click();
      await page.waitForURL(/\/guru\//, { timeout: 10000 });
      const t = await body();
      assert(/1469/.test(t) && /Guru Nanak Dev Ji/.test(t) && t.length > 500, 'the Guru page is thin');
      await fits('guru');
    });

    await check('Calendar: Next month shows December 2026 with its Shaheedi days; a category filter narrows the list; each day is listed once', async () => {
      await go('/calendar');
      // Written in November 2026: from December 2026 on, the calendar already opens on December (or later).
      if (!(await text('December 2026').isVisible().catch(() => false))) await btn('Next month').click();
      if (!(await text('December 2026').isVisible().catch(() => false))) await btn(/Previous month/).click();
      await text('December 2026').waitFor({ timeout: 5000 });
      assert(await page.getByRole('button', { name: /^Monday, December 21, .*Vade Sahibzade/ }).count(), 'no Vade Sahibzade on 21 December');
      await choose('Gurpurab events', 'Show events of type', 'Gurpurab');
      await page.waitForTimeout(300);
      const t = await body();
      const cats = await page.getByRole('button').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label') || '').map((l) => /, (Gurpurab|Shaheedi|Historical|Bhagat|Sangrand|Puranmashi|Masya|Panchami), \w{3}, /.exec(l)).filter(Boolean).map((m) => m[1]));
      assert(cats.length > 0 && cats.every((c) => c === 'Gurpurab'), `after the Gurpurab filter the list has: ${[...new Set(cats)].join(', ') || 'nothing'}`);
      assert(/Gurpurab/.test(t), 'the list does not say Gurpurab');
      await choose('All events', 'Show events of type', 'All');
      // No day twice under two names (the first release's placeholder rows; backend/calendar.js).
      const labels = await page.getByRole('button', { name: /Chhote Sahibzade|Guru Gobind Singh Ji|Vaisakhi/ }).evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
      // List rows only ("... \u00b7 in N days", "Tomorrow" or "Today"); the month grid's day cell names the same event once more.
      const chhote = labels.filter((l) => /Chhote Sahibzade/.test(l) && /December 26 \u00b7 (in |Today|Tomorrow)/.test(l) && !/^Remind/.test(l));
      // After 26 December 2026 the day has passed and is no longer in the coming list; it is never there twice.
      const passed = new Date() >= new Date(2026, 11, 27);
      assert(chhote.length === (passed ? 0 : 1), `the Chhote Sahibzade are listed ${chhote.length} times: ${chhote.join(' | ')}`);
      await fits('calendar');
    });

    await check('Gurdwaras: the city box is on the page; no map search is sent until the person searches', async () => {
      const asked = [];
      const watch = (r) => { if (/openstreetmap|overpass|nominatim/i.test(r.url())) asked.push(r.url()); };
      page.on('request', watch);
      await go('/gurdwaras');
      const box = page.getByRole('textbox', { name: 'City or town' }).first();
      await box.waitFor({ timeout: 5000 });
      assert(await btn(/^Gurdwaras near me/).count(), 'no Gurdwaras near me');
      await page.waitForTimeout(1500); // the page starts no search of its own, wherever the phone is
      page.off('request', watch);
      assert(!asked.length, `a map search was sent before the person searched: ${asked[0]}`);
      await fits('gurdwaras');
    });

    await check('Alphabet and sounds: the old address opens it; a letter opens large with its sound; Practice asks a question and marks an answer', async () => {
      await go('/gurmukhi');
      await page.waitForURL(/\/learn\/letters/, { timeout: 10000 });
      const grid = await body();
      await btn('kakka').click();
      await page.waitForTimeout(400);
      const t = await body();
      assert(t !== grid && /kakka/i.test(t), 'tapping kakka changed nothing on the screen');
      await page.keyboard.press('Escape').catch(() => {});
      await go('/learn/letters');
      await btn(/^Practice: 10 questions/).click();
      await page.waitForTimeout(500);
      const q = await body();
      assert(/1 of 10|Question 1|question 1/i.test(q), `no first question: ${q.slice(0, 200)}`);
      const options = page.getByRole('button').filter({ hasText: /^[a-z]{3,}$/ }).filter({ hasNotText: /^(Letters|Practice|Search)$/ });
      assert(await options.count() >= 2, 'no answer choices');
      await options.first().click();
      await page.waitForTimeout(400);
      assert(/Right|Correct|Not quite|answer is|Next/i.test(await body()), 'no feedback after an answer');
      await fits('gurmukhi practice');
    });

    await check('Baby names: search narrows the list; a name is saved and is still there after a reload', async () => {
      await go('/names');
      const s = page.getByPlaceholder(/Search names/).or(page.getByRole('textbox', { name: /Search names/ })).first();
      const allNames = await page.getByRole('button', { name: /^Save (?!story)[A-Z]/ }).count();
      await s.click();
      await s.fill('Amandeep');
      await page.waitForTimeout(500);
      const found = await page.getByRole('button', { name: /^Save (?!story)[A-Z]/ }).count();
      assert(found >= 1 && found < allNames, `search shows ${found} of ${allNames} names`);
      await btn('Save Amandeep').click();
      await page.reload({ waitUntil: 'networkidle' });
      await btn(/^Saved names/).click();
      await page.waitForTimeout(400);
      assert(/Amandeep/.test(await body()), 'Amandeep is not in Saved names after a reload');
      await fits('names');
    });

    await check('Learn Gurmukhi / Punjabi: choosing who is learning opens the next step; the levels and the search are one tap away; Level 1 starts a round', async () => {
      await go('/learn');
      await page.getByRole('radio', { name: /^Adults/ }).click();
      await page.waitForTimeout(500);
      // One next step first; the levels, games, search and settings wait behind one row (27 Dec 2026).
      await page.getByRole('button', { name: /^Start step 1/ }).waitFor({ timeout: 5000 });
      await page.getByRole('button', { name: /^More practice and settings/ }).click();
      await page.getByRole('textbox', { name: 'Search in Learn' }).waitFor({ timeout: 5000 });
      const lvl = page.getByRole('button', { name: /Level 1/ }).first();
      await lvl.waitFor({ timeout: 5000 });
      await lvl.click();
      await page.waitForURL(/\/learn\/level/, { timeout: 10000 });
      await page.waitForTimeout(500);
      assert(/Level 1/.test(await body()) && await page.getByRole('button').count() >= 3, 'Level 1 has nothing to do');
      await fits('learn level');
    });

    await check('Learn Harmonium: choosing who is learning opens the lessons; the instrument shows keys a person can press', async () => {
      await go('/harmonium');
      // The learner is shared with Learn Gurmukhi / Punjabi, so the question is asked only if it was not answered there.
      const adults = page.getByRole('radio', { name: /^Adults/ });
      if (await adults.count()) await adults.click();
      else assert(!/Who is learning\?/.test(await body()), 'asked again who is learning');
      await page.waitForTimeout(500);
      await go('/harmonium/instrument');
      await page.waitForTimeout(800);
      const upright = page.getByRole('button', { name: /^Play upright anyway/ });
      if (await upright.count()) await upright.first().click();
      // The keys are one multi-touch area (each key is its own button only with a screen reader on): press the middle
      // of it and check that a key shows pressed while held.
      const kb = page.getByLabel(/^Harmonium keyboard, three octaves/).first();
      await kb.waitFor({ timeout: 5000 });
      const box = await kb.boundingBox();
      assert(box && box.height >= 44, 'keyboard too small');
      // The keyboard is wider than the screen and scrolled to the middle octave: press inside the visible part.
      const clip = { x: 0, y: box.y, width: 360, height: box.height };
      const shot0 = await page.screenshot({ clip });
      await page.mouse.move(60, box.y + box.height * 0.85);
      await page.mouse.down();
      await page.waitForTimeout(250);
      const shot1 = await page.screenshot({ clip });
      await page.mouse.up();
      assert(!shot0.equals(shot1), 'pressing a key changed nothing on screen');
      await fits('harmonium instrument');
    });

    await check('Family tree: start a tree, add a person by name, the person is there after a reload', async () => {
      await go('/familytree');
      await btn('Start a new tree').click();
      await page.waitForTimeout(500);
      await page.getByLabel(/^Name of the tree/).fill('Journey Test Family');
      await page.getByLabel('Name', { exact: true }).first().fill('Journey Grandfather');
      await page.getByRole('radio', { name: 'Man', exact: true }).first().click();
      await btn('Create tree').click();
      await page.waitForTimeout(800);
      const t = await body();
      assert(/Journey Test Family/.test(t), `the new tree is not shown: ${t.slice(0, 200)}`);
      await page.reload({ waitUntil: 'networkidle' });
      await page.waitForTimeout(500);
      const kept = await body();
      assert(/Journey Test Family/.test(kept), 'the tree is gone after a reload');
      const open = page.getByRole('button', { name: /Journey Test Family/ }).first();
      if (await open.count()) { await open.click(); await page.waitForTimeout(800); }
      assert(/Journey Grandfather/.test(await body()), 'the first person is not in the tree');
      await fits('familytree');
    });

    await check('Nitnem: Morning shows the morning banis only; Japji Sahib opens with Gurbani; the Listen box does not deny the recordings below', async () => {
      await go('/nitnem');
      await page.getByRole('button', { name: /^Rehras Sahib(, |$)/ }).first().waitFor({ timeout: 10000 }); // listed under All
      await btn('Morning').click();
      await page.waitForTimeout(300);
      // A tile is "Japji Sahib, Morning"; a polished row (feat_design_polish, on by default: src/nitnem/PolishRows.tsx)
      // is "Japji Sahib" under the Morning heading. Either way, Morning lists Japji Sahib and not Rehras Sahib.
      await page.getByRole('button', { name: /^Japji Sahib(, |$)/ }).first().waitFor({ timeout: 10000 });
      assert(!(await page.getByRole('button', { name: /^Rehras Sahib(, |$)/ }).count()), 'Morning still lists Rehras Sahib');
      await page.getByRole('button', { name: /^Japji Sahib(, |$)/ }).first().click();
      await page.waitForURL(/\/bani\//, { timeout: 10000 });
      await dismissRespect();
      await page.waitForFunction(() => /[\u0A00-\u0A7F]{3}/.test(document.body.innerText), null, { timeout: 20000 });
      // The recordings wait in a fold above the text.
      const fold = btn(/^(\u0A2A\u0A3E\u0A20 \u0A38\u0A41\u0A23\u0A4B|Listen to the paath)/);
      if (await fold.count() && (await fold.getAttribute('aria-expanded')) !== 'true') await fold.click();
      const t = await body();
      // The box says the rows are recordings on their own page, opened inside the app (src/readaudio/text.ts `pages`), and
      // never the old "no recording for this bani" line.
      assert(!/No recording for this bani yet|\u0A07\u0A38 \u0A2C\u0A3E\u0A23\u0A40 \u0A32\u0A08 \u0A05\u0A1C\u0A47/.test(t), 'the old "no recording for this bani" line is shown');
      const listen = /\u0A2A\u0A3E\u0A20 \u0A38\u0A41\u0A23\u0A4B|Listen to the paath/.test(t);
      if (listen) assert(/Recordings on their own page \(open inside the app\)/.test(t), 'the Listen box does not say where its rows open');
      await fits('bani');
    });

    await check('More: every row opens a screen that is not blank', async () => {
      await go('/more');
      const names = await page.getByRole('button').evaluateAll((els) => els.map((e) => (e.getAttribute('aria-label') || e.innerText || '').trim()).filter(Boolean));
      // "How this works" opens its slides over the page and its X hides the line (src/howto): neither is a row that opens a page.
      const rows = names.filter((n) => !/^(Search|Send feedback|Home|Nitnem|Listen|Simran|More|How this works|Hide this line\..*)$/.test(n)).slice(0, 40);
      assert(rows.length >= 20, `only ${rows.length} rows`);
      const blank = [];
      for (const n of rows) {
        await go('/more');
        await page.getByRole('button', { name: n, exact: true }).first().click();
        await page.waitForTimeout(1200);
        const u = page.url();
        const t = await body();
        if (t.trim().length < 30 || u === origin + '/more') blank.push(`${n} (${u.replace(origin, '')}) "${t.trim().slice(0, 40)}"`);
      }
      assert(!blank.length, `blank or did not open: ${blank.join(', ')}`);
    });

    await check('Settings: dark mode is kept after a reload', async () => {
      await go('/settings?page=display');
      // The screen's own background (the largest element's colour), before and after.
      const bg = () => page.evaluate(() => { const all = [...document.querySelectorAll('body *')].filter((e) => { const c = getComputedStyle(e).backgroundColor; return c && c !== 'rgba(0, 0, 0, 0)'; }); const big = all.sort((a, b) => b.getBoundingClientRect().width * b.getBoundingClientRect().height - a.getBoundingClientRect().width * a.getBoundingClientRect().height)[0]; return big ? getComputedStyle(big).backgroundColor : ''; });
      const bg0 = await bg();
      // "Light or dark: Dark" / "Light or dark: Light" are the choices in Settings > Display (feat_display_settings).
      const dark = page.getByRole('button', { name: /^(Light or dark: )?Dark/ }).or(page.getByRole('radio', { name: /^Dark/ })).or(page.getByRole('switch', { name: /Dark/ })).first();
      await dark.click();
      await page.waitForTimeout(500);
      const bg1 = await bg();
      assert(bg1 !== bg0, `Dark changed nothing (${bg0})`);
      await page.reload({ waitUntil: 'networkidle' });
      await page.waitForTimeout(500);
      const bg2 = await bg();
      assert(bg1 === bg2, `theme changed after a reload: ${bg1} -> ${bg2}`);
      await fits('settings');
      // Back to how it was, for the checks after this one.
      const back = page.getByRole('radio', { name: /^(Light$|System|Automatic|Match)/ }).or(page.getByRole('button', { name: /^(Light or dark: )?(Light$|System|Automatic|Match)/ })).or(page.getByRole('switch', { name: /Dark/ })).first();
      await back.click();
      await page.waitForTimeout(300);
      assert(await bg() === bg0, 'could not switch Dark off again');
    });

    await check('Settings: Reset reading progress asks first, then says it is done (web: the browser\'s own boxes)', async () => {
      await go('/sggs?ang=9');
      await dismissRespect();
      await text(/ANG 9 OF 1430/i).waitFor({ timeout: 20000 });
      await go('/settings?page=reading');
      const seen = [];
      const onDialog = (d) => { seen.push(`${d.type()}: ${d.message().split('\n')[0]}`); d.accept(); };
      page.on('dialog', onDialog);
      await page.getByRole('button', { name: /Reset reading progress/ }).first().click();
      await page.waitForTimeout(1500);
      page.off('dialog', onDialog);
      assert(seen.length === 2 && /confirm: Reset reading progress\?/.test(seen[0]) && /alert: Reading progress reset/.test(seen[1]), `boxes shown: ${seen.join(' | ') || 'none'}`);
      await go('/sggs');
      assert(!/Continue from Ang 9/.test(await body()), 'still offers to continue from Ang 9');
    });

    // With feat_reminders_fix on (as here) the day-before switch is replaced by My reminders, which on the web says
    // honestly that a reminder comes only while the page is open (adding, deleting and the test reminder: test:reminders-web).
    await check('Calendar: reminders on the web say honestly what a web page can do (no phone settings steps)', async () => {
      await go('/calendar');
      await text('My reminders').waitFor({ timeout: 10000 });
      const t = await body();
      assert(!/tap Apps|tap Notifications/.test(t), 'shows phone settings steps on the web');
      assert(/only while it is open|even when this page is closed/.test(t), 'no honest note about reminders on the web');
    });

    // The day-before switch is the Calendar's reminder only with feat_reminders_fix off (src/calendar/EventDetail.tsx);
    // on (its default) the Remind me button and My reminders take its place, checked by scripts/reminders-web.test.mjs.
    // So this journey turns feat_reminders_fix off on its own server for the switch, and back on after.
    await check('Calendar (feat_reminders_fix off): Remind me on the web says reminders need the phone app (no phone settings steps)', async () => {
      try {
        await setConfig({ feat_reminders_fix: 'off' });
        await go('/calendar');
        const sw = page.getByRole('switch', { name: /^Remind me the day before/ }).first();
        await sw.waitFor({ timeout: 15000 });
        await sw.click();
        await page.waitForTimeout(1500);
        const t = await body();
        assert(!/tap Apps|tap Notifications/.test(t), 'shows phone settings steps on the web');
        assert(/phone/.test(t) && /web page cannot send reminders/.test(t), 'no message about the phone app');
      } finally {
        await setConfig({ feat_reminders_fix: 'on' });
      }
    });

    await check('Search: typing a bani name finds it and opens it', async () => {
      await go('/search');
      const s = page.getByRole('textbox').first();
      await s.click();
      await s.fill('Japji');
      await page.waitForTimeout(800);
      const hit = page.getByRole('button', { name: /Japji/ }).first();
      await hit.waitFor({ timeout: 10000 });
      await hit.click();
      await page.waitForTimeout(800);
      assert(!/\/search/.test(page.url()), 'the result did not open');
    });

    // Job 74: one interface language per screen, chosen in Settings.
    await check('App language: an English app is English on Home and in a reader; Punjabi in Settings changes both, and back', async () => {
      await go('/');
      await text('Light your diya today').or(text('Your diya')).first().waitFor({ timeout: 10000 });
      await go('/bani/2?title=Japji%20Sahib');
      for (const name of ['Auto-scroll', 'Reading options', 'Save']) assert(await page.getByRole('button', { name: new RegExp(name) }).count(), `reader bar has no ${name}`);
      assert(!/ਸਕ੍ਰੋਲ|ਲਿਖਤ|ਪਾਠ ਸੁਣੋ/.test(await body()), 'Punjabi interface words in an English reader');
      await go('/settings?page=language');
      await page.getByRole('button', { name: 'ਪੰਜਾਬੀ', exact: true }).first().click();
      await go('/');
      await text('ਸੇਵਾ').waitFor({ timeout: 10000 });
      await go('/bani/2?title=Japji%20Sahib');
      await text('ਸਕ੍ਰੋਲ').waitFor({ timeout: 20000 });
      assert(!/Auto-scroll|Vyakhya/.test(await body()), 'English interface words in a Punjabi reader');
      await go('/settings?page=language');
      await page.getByRole('button', { name: 'English', exact: true }).first().click();
    });

    // Job 74: no screen leaves a blank band or cuts its last row off.
    await check('375x812: Home, More, Nitnem, Listen, Settings and Seva scroll to their end with nothing cut off and no blank band', async () => {
      await page.setViewportSize({ width: 375, height: 812 });
      try {
        for (const path of ['/', '/more', '/nitnem', '/listen', '/settings', '/seva']) {
          await go(path);
          await page.waitForTimeout(500);
          const bad = await page.evaluate(() => {
            const shown = (e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden';
            const boxes = [...document.querySelectorAll('div')].filter((e) => e.clientHeight > 300 && e.scrollHeight > e.clientHeight + 2 && shown(e));
            const hidden = boxes.filter((e) => !/(auto|scroll)/.test(getComputedStyle(e).overflowY));
            if (hidden.length) return 'a box that cannot be scrolled by hand holds more than it shows';
            const s = boxes.pop();
            if (!s) return '';
            s.scrollTop = 1e7;
            const end = s.getBoundingClientRect().bottom;
            let last = 0;
            for (const e of s.querySelectorAll('*')) { const r = e.getBoundingClientRect(); if (r.height && r.width && !e.children.length) last = Math.max(last, r.bottom); }
            return end - last > 140 || last > end + 1 ? `the last thing ends ${Math.round(end - last)} px above the end of the screen` : '';
          });
          assert(!bad, `${path}: ${bad}`);
        }
      } finally { await page.setViewportSize({ width: 360, height: 740 }); }
    });

    // Sideways rows (job 80, src/ScrollRow.tsx): the listen-along recordings of Japji, given long names here.
    await check('Sideways rows: arrows only where there is more, they and the keyboard move the row, long chips are short', async () => {
      const names = ['Baba Baljeet Singh (Dadu Sahib Wale)', 'Giani Thakur Singh Ji', 'Bhai Tarlochan Singh Ji Ragi', 'Bhai Harjinder Singh Ji Srinagar Wale'];
      const tracks = names.map((artist, i) => ({ id: `row${i}`, title: 'Jap Ji Sahib', artist, album: `Album ${i}`, audioUrl: `https://example.com/${i}.mp3`, credit: 'SikhLive.com' }));
      await page.route(`${API}/api/library/bani/2/tracks`, (r) => r.fulfill({ status: 200, body: JSON.stringify(tracks), headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' } }));
      const chips = page.getByRole('button', { name: /^Recording:/ });
      const left = page.getByRole('button', { name: 'Scroll left' });
      const right = page.getByRole('button', { name: 'Scroll right' });
      const row = () => chips.first().evaluate((c) => { let e = c; while (e && !/(auto|scroll)/.test(getComputedStyle(e).overflowX)) e = e.parentElement; const r = e.getBoundingClientRect(); return { x: e.scrollLeft, view: e.clientWidth, all: e.scrollWidth, left: r.left, right: r.right }; });
      try {
        await go('/bani/2');
        await dismissRespect();
        // At phone size the listen-along bar starts folded to one line (src/library/ReaderAudio.tsx); the chips are in the
        // opened player.
        const unfold = page.getByRole('button', { name: 'Show the whole player' });
        await unfold.or(chips.first()).first().waitFor({ timeout: 20000 });
        if (await unfold.count()) await unfold.first().click();
        await chips.first().waitFor({ timeout: 20000 });
        await page.waitForTimeout(500);
        if (process.env.SHOT_DIR) for (const [w, h] of [[390, 844], [1280, 800]]) {
          await page.setViewportSize({ width: w, height: h });
          await page.waitForTimeout(700);
          await page.screenshot({ path: join(process.env.SHOT_DIR, `reader-${w}.png`) });
        }
        await page.setViewportSize({ width: 360, height: 740 });
        await page.waitForTimeout(500);
        assert((await right.count()) === 1 && (await left.count()) === 0, 'at the start there should be a right arrow only');
        const box = await right.boundingBox();
        assert(box.width >= 44 && box.height >= 44, `the arrow is ${box.width} x ${box.height}`);
        const chip = await chips.first().boundingBox();
        assert(chip.height >= 44, `a chip is only ${chip.height} high`);
        const words = await chips.first().innerText();
        assert(words.includes('…') && words.length <= 30, `the chip label is not shortened: ${words}`);
        assert((await chips.first().getAttribute('aria-label')).includes(names[0]), 'the full name is not in the accessible label');
        const start = await row();
        await right.click();
        await page.waitForTimeout(900);
        const moved = await row();
        assert(Math.abs(moved.x - Math.min(0.8 * start.view, start.all - start.view)) < 4, `the arrow moved ${moved.x} of ${start.view}`);
        assert((await left.count()) === 1, 'no left arrow after moving right');
        await left.click();
        await page.waitForTimeout(900);
        assert((await row()).x < 2 && (await left.count()) === 0, 'the left arrow did not go back');
        await page.keyboard.press('Shift'); // a keyboard user: focus is drawn from here on
        await chips.first().focus();
        await page.keyboard.press('ArrowRight');
        await page.waitForTimeout(300);
        assert(await chips.nth(1).evaluate((e) => e === document.activeElement), 'ArrowRight did not move to the next chip');
        await page.keyboard.press('End');
        await page.waitForTimeout(500);
        const end = await row();
        const last = await chips.last().boundingBox();
        assert(last.x >= end.left - 1 && last.x + last.width <= end.right + 1, 'the focused chip is not in view');
        assert((await right.count()) === 0 && (await left.count()) === 1, 'at the end there should be a left arrow only');
        // The chosen chip is brought clear of the arrows.
        await page.keyboard.press('Home');
        await page.waitForTimeout(500);
        await chips.nth(1).click({ position: { x: 5, y: 24 } });
        await page.waitForTimeout(700);
        const now = await row();
        const second = await chips.nth(1).boundingBox();
        assert(second.x >= now.left - 1 && (second.x + second.width <= now.right - 47 || second.x <= now.left + 49), `the chosen chip is under an arrow (${Math.round(second.x)}..${Math.round(second.x + second.width)} of ${now.left}..${now.right})`);
        await fits('reader with recordings');
        // A row that fits has no arrows.
        await page.setViewportSize({ width: 1280, height: 800 });
        await go('/nitnem');
        await btn('All').waitFor({ timeout: 10000 });
        await page.waitForTimeout(500);
        assert((await right.count()) === 0 && (await left.count()) === 0, 'arrows on a row that fits');
      } finally {
        await page.setViewportSize({ width: 360, height: 740 });
        await page.unroute(`${API}/api/library/bani/2/tracks`);
      }
    });

    // Two search modes (feat_search_scopes, job 82), at phone and desktop width.
    for (const [width, height] of (process.env.JOURNEY_OFF || '').includes('feat_search_scopes') ? [] : [[390, 800], [1280, 800]]) {
      await check(`Search in two modes at ${width} px: a section's own box, its chip, everywhere with See all, words kept on back`, async () => {
        await page.setViewportSize({ width, height });
        const consoleErrors = [];
        const note = (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) consoleErrors.push(m.text().slice(0, 200)); };
        page.on('console', note);
        const shot = async (n) => { if (process.env.SHOT_DIR) await page.screenshot({ path: join(process.env.SHOT_DIR, `${n}-${width}.png`) }); };
        const box = (name) => page.getByRole('textbox', { name }).first();
        const stories = () => page.getByRole('button', { name: /min read$/ }).count();
        try {
          await go('/sakhis');
          await box('Search in Sakhis').fill('ਲੰਗਰ');
          await text(/^\d+ results$/).waitFor({ timeout: 5000 });
          const n = await stories();
          assert(n >= 1, 'Gurmukhi finds an English story');
          await shot('sakhis-scoped');
          await page.getByRole('button', { name: /^The |^First |Langar|Kitchen/ }).first().click();
          await page.waitForURL(/\/sakhi\//, { timeout: 10000 });
          await page.goBack();
          await page.waitForTimeout(600);
          assert((await box('Search in Sakhis').inputValue()) === 'ਲੰਗਰ', 'the words are kept on back');
          await box('Search in Sakhis').fill('qqqqzzzz');
          await text('No results').waitFor({ timeout: 5000 });
          await btn('Clear search').click();
          await box('Search in Sakhis').fill('langar');
          await btn('Search everywhere').click();
          await page.waitForURL(/\/search/, { timeout: 10000 });
          await text(/^Sakhis \(\d+\)$/).waitFor({ timeout: 15000 });
          await shot('search-all');
          const found = Number((await text(/^Sakhis \(\d+\)$/).innerText()).match(/\d+/)[0]);
          // Five stories stand under the heading (FIRST in src/search/SectionResults.tsx). With no more than those, a count on the button would promise what is already here.
          const all = found > 5 ? `See all ${found} in Sakhis` : 'See all in Sakhis';
          assert((await btn(all).count()) >= 1, `the button reads "${all}" for ${found} stories`);
          await btn(all).click();
          await page.waitForURL(/\/sakhis\?q=langar/, { timeout: 10000 });
          // The screens below stay mounted in the stack: the newest match is the one on screen.
          await page.getByText(new RegExp(`^${found === 1 ? '1 result' : found + ' results'}$`)).last().waitFor({ timeout: 5000 });
          await go('/search?scope=names');
          await page.getByRole('textbox', { name: 'Search in Baby names' }).fill('अमनदीप');
          await text(/Amandeep/).waitFor({ timeout: 10000 });
          await go('/kirtan-library');
          await box('Search in Kirtan').fill('asa');
          await text(/^[\d,]+ results$|^1 result$|^No results$/).waitFor({ timeout: 10000 });
          await shot('kirtan-scoped');
          await go('/calendar');
          await box('Search in Calendar').fill('ਗੁਰਪੁਰਬ');
          await text(/results$|^1 result$|^No results$/).waitFor({ timeout: 5000 });
          await shot('calendar-scoped');
          // With feat_granths_regroup on (as here) Banis is a tree of folders. A Banis folder, even a long one (Other banis,
          // 27), has the Banis section's box, so Search's "See all in Banis" keeps its words there (app/granths/folder.tsx);
          // any other long folder (Amrit Keertan, its headings) keeps its own "Search this list" box. With the switch off the
          // old Banis list has the same Banis box, and the Amrit Keertan list has the Granths box.
          const regroupOff = (process.env.JOURNEY_OFF || '').includes('feat_granths_regroup');
          for (const [path, name] of [['/gurus', 'Search in Gurus'], ['/radio', 'Search in Radio'], ['/learn', 'Search in Learn'], ['/katha', 'Search in Katha'],
            ['/granths/banis?folder=other', 'Search in Banis'],
            regroupOff ? ['/granths/keertan', 'Search in Granths'] : ['/granths/folder?id=f:keertan', 'Search this list']]) {
            await go(path);
            // Learn shows the next step first; its search waits behind one row (27 Dec 2026). Run alone, it first asks who is learning.
            if (path === '/learn') {
              const more = page.getByRole('button', { name: /^More practice and settings/ }), adults = page.getByRole('radio', { name: /^Adults/ });
              await more.or(adults).first().waitFor({ timeout: 10000 });
              if (await adults.count()) await adults.click();
              await more.click({ timeout: 10000 });
            }
            await box(name).waitFor({ timeout: 10000 });
            await box(name).fill('a');
            await page.waitForTimeout(500);
            const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
            assert(wide <= 1, `${path} scrolls sideways by ${wide}`);
          }
          // Historical Gurdwaras has nothing published on a fresh server: it says so with a way on, and no search box over nothing.
          // Its box over real rows: scripts/gurdwaras-web.test.mjs.
          await go('/historic-gurdwaras');
          await text(/^Nothing has been published here yet/).waitFor({ timeout: 10000 });
          assert((await box('Search in Gurdwaras').count()) === 0, 'a search box over an empty list');
          await btn('Find a Gurdwara').click();
          await page.waitForURL(/\/gurdwaras/, { timeout: 10000 });
          assert(!consoleErrors.length, 'console errors: ' + consoleErrors.slice(0, 3).join(' | '));
        } finally {
          page.off('console', note);
          await page.setViewportSize({ width: 360, height: 740 });
        }
      });
    }

    // Search filter chips change the results (job 211), at phone and desktop width.
    for (const [width, height] of (process.env.JOURNEY_OFF || '').includes('feat_search_scopes') ? [] : [[390, 800], [1280, 800]]) {
      await check(`Search filter chips at ${width} px: results follow the chip, a second press clears it, kept on back`, async () => {
        await page.setViewportSize({ width, height });
        const chip = (name) => page.getByRole('button', { name, exact: true }).first();
        const pressed = async (name) => (await chip(name).getAttribute('aria-pressed')) === 'true';
        const heads = () => page.getByRole('heading').allInnerTexts().then((a) => a.filter((t) => /\(/.test(t)).join(' | '));
        // Since 11ba1e6 (21 Dec 2026) the "Gurbani from" chips carry the full source name (no "N · " code;
        // src/search/logic.test.mjs) and show only when there is Gurbani to filter, so this starts from a Gurbani search.
        const nand = 'Bhai Nand Lal Ji', gurdas = 'Bhai Gurdas Ji Vaaran';
        // Result sections that are not Gurbani (Gurus, Sakhis, Baby names...): "Gurbani from" leaves none of them.
        const others = async () => (await page.getByRole('heading').allInnerTexts()).filter((h) => /\(\d/.test(h) && !/^(Banis|Granths) \(/.test(h));
        const until = async (fn, what) => { for (let i = 0; i < 60; i++) { if (await fn()) return; await page.waitForTimeout(250); } throw new Error(what); };
        try {
          await go('/search');
          const box = page.getByRole('textbox', { name: 'Search the whole app' }).first();
          await box.fill('gobind');
          await text(/^Granths \(\d+\)$/).waitFor({ timeout: 20000 });
          await until(async () => (await others()).length > 0, 'gobind finds nothing but Gurbani');
          // The chips wait behind one row, so the results stand right under the box.
          assert((await chip(nand).count()) === 0, 'the source chips stand open over the results');
          await btn(/^More search options/).click();
          await chip(nand).click();
          assert(await pressed(nand), 'the chip shows pressed');
          await until(async () => (await others()).length === 0, 'results that are not from Bhai Nand Lal Ji stay');
          await chip(nand).click();
          await until(async () => (await others()).length > 0, 'the other results do not come back');
          assert(!(await pressed(nand)), 'a second press clears the chip');
          // Clear filter: offered when a chosen source leaves nothing.
          await chip(nand).click();
          await box.fill('qqqqzzzz');
          await btn('Clear filter').click({ timeout: 15000 });
          await box.fill('gobind');
          await text(/^Granths \(\d+\)$/).waitFor({ timeout: 20000 });
          await until(async () => (await others()).length > 0, 'after Clear filter the other results do not come back');
          assert(!(await pressed(nand)), 'Clear filter lets go of the source');
          await chip(nand).click();
          await text(/^Granths \(\d+\)$/).waitFor({ timeout: 20000 });
          await page.waitForTimeout(1500);
          const fromNand = await page.locator('body').innerText();
          await chip(gurdas).click();
          await page.waitForTimeout(2500);
          assert(await pressed(gurdas) && !(await pressed(nand)), 'one source at a time');
          assert((await page.locator('body').innerText()) !== fromNand, 'the lines change with the source');
          // The type chips are a drop-down when there are many (8862e9de, src/search/SectionResults.tsx ScopeChips): then
          // choosing a type opens "Where to search" and pressing it again is choosing "All".
          const typeBox = page.getByRole('button', { name: /^Where to search:/ }).first();
          const typeDrop = async () => (await typeBox.count()) > 0;
          const typeOn = async (name) => (await typeDrop()) ? ((await typeBox.getAttribute('aria-label')) || '').endsWith(': ' + name) : pressed(name);
          const typePick = async (name) => {
            if (!(await typeDrop())) return chip(name).click();
            await typeBox.click();
            await page.getByRole('option', { name: new RegExp('^' + name + '(,|$)') }).first().click();
          };
          const typeClear = async (name) => ((await typeDrop()) ? typePick('All') : chip(name).click());
          await typePick('Banis');
          assert(await typeOn('Banis') && await pressed(gurdas), 'Banis keeps the source');
          await typeClear('Banis');
          assert(!(await typeOn('Banis')), 'a second press on a type chip clears it');
          await typePick('Sakhis');
          assert((await chip(gurdas).count()) === 0, 'a type with no Gurbani hides "Gurbani from"');
          await typeClear('Sakhis');
          assert(!(await pressed(gurdas)), 'and lets go of the source');
          await chip(gurdas).click();
          await text(/^Granths \(\d+\)$/).waitFor({ timeout: 20000 });
          const before = await heads();
          await page.getByRole('button', { name: /^See all in Granths|^See all .* in Granths/ }).first().click();
          await page.waitForURL(/\/granths/, { timeout: 10000 });
          await page.goBack();
          await page.waitForTimeout(1500);
          assert(await pressed(gurdas), 'the chip stays on back');
          assert((await heads()).includes(before.split(' | ')[0]), 'the filtered results stay on back');
          await chip(gurdas).click();
          assert((await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)) <= 1, 'scrolls sideways');
        } finally {
          await page.setViewportSize({ width: 360, height: 740 });
        }
      });
    }

    await check('Controls that did nothing: greyed when they cannot work, and a plain answer when pressed', async () => {
      const off = async (name) => (await btn(name).getAttribute('aria-disabled')) === 'true';
      await go('/sggs?ang=1');
      await btn('Previous Ang (this is the first)').waitFor({ timeout: 15000 });
      assert(await off('Previous Ang (this is the first)'), 'Previous is greyed on the first Ang');
      await go('/pothi');
      await page.getByTestId('pad-key-Delete last letter').waitFor({ timeout: 15000 });
      assert((await page.getByTestId('pad-key-Delete last letter').getAttribute('aria-disabled')) === 'true', 'Delete is greyed with nothing typed');
      await page.locator('[data-testid^="pad-key-"]').first().click();
      assert((await page.getByTestId('pad-key-Delete last letter').getAttribute('aria-disabled')) !== 'true', 'Delete works after a letter');
      await go('/pothi/shabad');
      await btn('Kirtan Pothi').click();
      await page.waitForURL(/\/pothi$/, { timeout: 10000 });
      // 'Not here yet' needs both sources to have nothing (job 214): BaniDB unreachable and no copy of its Hukamnama.
      await page.route('https://api.banidb.com/**', (r) => r.abort());
      await page.evaluate(() => Object.keys(localStorage).filter((k) => k.endsWith('hukam:latest')).forEach((k) => localStorage.removeItem(k)));
      await go('/daily-hukamnama');
      await btn('Remind me every day at 06:00').click(); // the default reminder time (src/settings.ts)
      await text(/Reminders need the Sangat Saathi app/).waitFor({ timeout: 10000 });
      await page.unroute('https://api.banidb.com/**');
    });

    await check('No uncaught page errors during the journeys', async () => {
      assert(!errors.length, errors.slice(0, 5).join(' | '));
    });
  } finally {
    await browser.close();
    web.close();
    backend.child.kill();
    try { rmSync(data, { recursive: true, force: true }); } catch {}
  }
  console.log(`\n${passed} passed, ${failures} failed${failed.length ? `: ${failed.join('; ')}` : ''}`);
  if (failures) process.exit(1);
}
main().catch((e) => { console.error(e); process.exit(1); });
