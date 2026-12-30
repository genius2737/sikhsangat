#!/usr/bin/env node
// Browser check of the Sections pane (feat_path_side_pane): Sukhmani Sahib and Anand Sahib at 390 px and 1280 px.
//   npm run test:path-pane-web      (PATHPANE_SKIP_BUILD=1 reuses the web build; SHOT_DIR=<folder> saves screenshots)
// Starts this branch's backend on a free port (never 4000) with a fresh data folder, every switch on. Gurbani text comes
// from the live BaniDB API, so it needs the internet. Reuses Playwright from <os temp>/sangat-saathi-smoke (run npm run test:smoke once).
import { execFileSync, spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { joinClosingMarks, keepMark } from '../src/reader/closing.ts';
import { buildSections, searchLines } from '../src/reader/sections.ts';

// A line as the app's text puts it on the screen (GText in src/ui.tsx): the closing marks of a line stay together.
const onScreen = (line) => keepMark(joinClosingMarks(line));
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WORK = resolve(process.env.SMOKE_DIR || join(tmpdir(), 'sangat-saathi-smoke'));
const WEB = join(WORK, 'web-path-pane');
const API = 'http://api.test';
const isWin = process.platform === 'win32';
if (WORK === ROOT || WORK.startsWith(ROOT + sep)) { console.error('SMOKE_DIR must be outside the repo'); process.exit(1); }
const quote = (a) => (/^[\w@./:=-]+$/.test(a) ? a : `"${a.replace(/"/g, '\\"')}"`);
function build() {
  if (process.env.PATHPANE_SKIP_BUILD === '1' && existsSync(join(WEB, 'index.html'))) return;
  const env = { ...process.env, EXPO_PUBLIC_API_URL: API };
  const args = ['expo', 'export', '--platform', 'web', '--output-dir', WEB, '--clear'];
  if (isWin) execFileSync(['npx', ...args].map(quote).join(' '), { stdio: 'inherit', shell: true, cwd: ROOT, env });
  else execFileSync('npx', args, { stdio: 'inherit', cwd: ROOT, env });
}
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.ttf': 'font/ttf', '.ico': 'image/x-icon', '.svg': 'image/svg+xml' };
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
  const child = spawn(process.execPath, ['server.js'], { cwd: join(ROOT, 'backend'), env: { ...process.env, DATA_DIR: dataDir, PORT: String(port), HUKAMNAMA_SCHEDULER: 'off', RADIO_CHECK: 'off', LIBRARY_CHECK: 'off', ADMIN_PASSWORD: 'pathpane-test' }, stdio: ['ignore', 'ignore', 'pipe'] });
  const url = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 60; i++) {
    try { const r = await fetch(url + '/api/content'); if (r.ok) return { url, child }; } catch {}
    await new Promise((ok) => setTimeout(ok, 250));
  }
  child.kill();
  throw new Error('backend did not start');
}
let failures = 0, passed = 0;
async function check(name, fn) {
  try { await fn(); passed++; console.log(`ok  : ${name}`); } catch (e) { failures++; console.log(`FAIL: ${name}\n        ${String(e && e.message || e).split('\n')[0].slice(0, 400)}`); }
}
const assert = (c, m) => { if (!c) throw new Error(m); };

// BaniDB's own answer. Where api.banidb.com cannot be reached, BaniDB's text as src/reader/sections.fixture.json keeps it
// (scripts/sections/make-fixture.mjs) is given to this script and to the page, in BaniDB's own shape. A text is never written here.
const SAVED = JSON.parse(readFileSync(join(ROOT, 'src', 'reader', 'sections.fixture.json'), 'utf8'));
const savedBani = (id) => ({ baniInfo: { baniID: Number(id) }, verses: SAVED[id].rows.map(([header, paragraph, pageNo, unicode, en], i) => ({ header, paragraph, verse: { verseId: i + 1, pageNo, verse: { unicode }, transliteration: { en } } })) });
let live = true;
async function bani(id) {
  const j = live ? await (await fetch(`https://api.banidb.com/v2/banis/${id}?length=s`)).json() : savedBani(id);
  return j.verses.map((x) => ({ header: x.header, paragraph: x.paragraph, gurmukhi: x.verse.verse.unicode, translit: x.verse.transliteration?.en ?? '' }));
}

async function main() {
  build();
  const req = createRequire(join(WORK, 'tools', 'package.json'));
  process.env.PLAYWRIGHT_BROWSERS_PATH = join(WORK, 'browsers');
  const pw = await import(pathToFileURL(req.resolve('playwright')).href);
  const chromium = (pw.chromium ? pw : pw.default).chromium;
  const data = mkdtempSync(join(tmpdir(), 'ss-pathpane-'));
  const src = readFileSync(join(ROOT, 'src', 'content.tsx'), 'utf8');
  const flags = [...new Set([...src.matchAll(/\b(feat_[a-z0-9_]+)\b/g)].map((m) => m[1]))];
  const off = (process.env.PATHPANE_OFF || '').split(',').filter(Boolean);
  writeFileSync(join(data, 'config.json'), JSON.stringify(Object.fromEntries(flags.map((f) => [f, off.includes(f) ? 'off' : 'on']))));
  const backend = await startBackend(data);
  const web = await serveWeb();
  const origin = `http://127.0.0.1:${web.address().port}`;
  const shots = process.env.SHOT_DIR; if (shots) mkdirSync(shots, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const errors = [];
  const open = async (width, height, path) => {
    const context = await browser.newContext({ viewport: { width, height }, serviceWorkers: 'block' });
    await context.addInitScript(() => { if (!localStorage.getItem('sangat-saathi:onboarding:v1')) localStorage.setItem('sangat-saathi:onboarding:v1', JSON.stringify({ done: true, lang: 'en', permissions: {} })); });
    await context.route('**/*', async (r) => {
      const u = r.request().url();
      const asked = !live && /^https:\/\/api\.banidb\.com\/v2\/banis\/(\d+)/.exec(u);
      if (asked && SAVED[asked[1]]) return r.fulfill({ status: 200, body: JSON.stringify(savedBani(asked[1])), headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' } });
      if (!u.startsWith(API)) return r.fallback();
      try {
        const res = await fetch(backend.url + u.slice(API.length), { method: r.request().method(), headers: { 'content-type': 'application/json' } });
        return r.fulfill({ status: res.status, body: Buffer.from(await res.arrayBuffer()), headers: { 'Content-Type': res.headers.get('content-type') || 'application/json', 'Access-Control-Allow-Origin': '*' } });
      } catch { return r.abort(); }
    });
    const page = await context.newPage();
    page.on('pageerror', (e) => errors.push(`${width}px ${page.url()}: ${e.message.slice(0, 200)}`));
    page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|favicon|net::ERR/.test(m.text())) errors.push(`${width}px console: ${m.text().slice(0, 200)}`); });
    await page.goto(origin + path, { waitUntil: 'networkidle', timeout: 60000 });
    return { page, context };
  };
  const shot = (page, name) => (shots ? page.screenshot({ path: join(shots, name) }) : null);
  const inView = async (page, text, minX = 0) => {
    const boxes = await page.getByText(onScreen(text), { exact: true }).evaluateAll((els) => els.map((e) => { const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, h: b.height }; }));
    const vh = page.viewportSize().height;
    return boxes.some((b) => b.x >= minX && b.y >= -2 && b.y + b.h <= vh + 2);
  };

  live = await fetch('https://api.banidb.com/v2/banis/31?length=s', { signal: AbortSignal.timeout(20000) }).then((r) => r.ok, () => false);
  console.log(live ? 'Text: BaniDB, live' : 'Text: the saved copy of BaniDB (api.banidb.com cannot be reached)');
  const suk = await bani(31), sm = buildSections(suk);
  const ash = sm.list.filter((x) => suk[x.title].gurmukhi.includes('ਅਸਟਪਦੀ'));
  const anand = await bani(10), an = buildSections(anand, 10);

  // ---- phone, 390 px ----
  {
    const { page, context } = await open(390, 844, '/bani/31?title=Sukhmani%20Sahib');
    await page.getByText(onScreen(suk[sm.list[0].first].gurmukhi), { exact: true }).first().waitFor({ timeout: 45000 });
    await check('phone: a Sections button is in the reader bar, 48 px high', async () => {
      const b = page.getByRole('button', { name: 'Sections' }).first();
      await b.waitFor({ timeout: 10000 });
      assert((await b.boundingBox()).height >= 48, 'button under 48 px');
    });
    await page.getByRole('button', { name: 'Sections' }).first().click();
    await check('phone: the pane lists every section with its number and first line', async () => {
      await page.getByText('Sections · 24 ashtpadis').waitFor({ timeout: 10000 });
      await page.getByText(onScreen(suk[ash[0].first].gurmukhi), { exact: true }).first().waitFor({ timeout: 5000 });
      const t = await page.evaluate(() => document.body.innerText);
      assert(t.includes('Ashtpadi 1'), 'called by its own count');
      assert(await page.getByRole('button', { name: /^Salok 1\./ }).first().isVisible(), 'row for the first salok');
    });
    await shot(page, 'phone-sukhmani-pane.png');
    await check('phone: first-letters search finds the line and jump lands on its section', async () => {
      const line = suk[ash[6].first].gurmukhi;
      const initials = line.split(/\s+/).filter((w) => /[\u0A05-\u0A39\u0A72-\u0A74]/.test(w[0])).slice(0, 5).map((w) => w[0]).join('');
      const hits = searchLines(suk, initials);
      assert(hits.includes(ash[6].first), 'logic finds it');
      await page.getByRole('textbox').first().fill(initials);
      const row = page.getByRole('button', { name: /^Ashtpadi 7\./ }).first();
      await row.waitFor({ timeout: 8000 });
      await row.click();
      await page.waitForTimeout(1200);
      assert(await inView(page, line), 'the found line is on screen after the jump');
    });
    await check('phone: Go to ashtpadi N lands on that ashtpadi and closes the pane', async () => {
      await page.getByRole('button', { name: 'Sections' }).first().click();
      await page.getByRole('textbox', { name: 'Go to ashtpadi' }).fill('10');
      await page.getByRole('button', { name: 'Go' }).click();
      await page.waitForTimeout(1500);
      const target = suk[ash[9].first].gurmukhi;
      assert(await inView(page, target), `ashtpadi 10, "${target}", is on screen`);
      assert((await page.getByText('Sections · ').count()) === 0, 'pane closed');
    });
    await check('phone: the pane opens at the section now on screen, marked', async () => {
      await page.getByRole('button', { name: 'Sections' }).first().click();
      await page.getByRole('button', { name: /On screen now/ }).first().waitFor({ timeout: 8000 });
      const label = await page.getByRole('button', { name: /On screen now/ }).first().getAttribute('aria-label');
      assert(/(Salok 10|Ashtpadi 10|Salok 11)\./.test(label), 'marked section is near ashtpadi 10: ' + label);
      await page.keyboard.press('Escape');
    });
    await check('phone: Keep my place here is remembered', async () => {
      await page.getByRole('button', { name: 'Sections' }).first().click();
      await page.getByRole('button', { name: 'Keep my place here' }).click();
      await page.getByText('Your place is kept').waitFor({ timeout: 5000 });
      assert(await page.evaluate(() => Object.keys(localStorage).some((k) => k.includes('pathmark:src:bani:31:s'))), 'saved in the browser');
    });
    await check('phone: after a reload the kept place is offered and goes there', async () => {
      const kept = suk[ash[9].first].gurmukhi;
      await page.goto(page.url().split('/bani/')[0] + '/bani/31?title=Sukhmani%20Sahib');
      await page.getByRole('button', { name: 'Sections' }).first().click();
      const row = page.getByRole('button', { name: /^Ashtpadi 2\./ }).first();
      await row.waitFor({ timeout: 10000 });
      await row.click();
      await page.waitForTimeout(1200);
      assert(!(await inView(page, kept)), 'moved away first');
      await page.getByRole('button', { name: 'Sections' }).first().click();
      await page.getByRole('button', { name: /^Back to my place/ }).first().click();
      await page.waitForTimeout(1500);
      assert(await inView(page, kept), 'ashtpadi 10 is on screen again');
    });
    await context.close();
  }
  {
    const { page, context } = await open(390, 844, '/bani/10?title=Anand%20Sahib');
    await page.getByText(onScreen(anand[0].gurmukhi), { exact: true }).first().waitFor({ timeout: 45000 });
    await page.getByRole('button', { name: 'Sections' }).first().click();
    await check('phone: Anand Sahib counts its pauris', async () => {
      await page.getByText('Sections · 40 pauris').waitFor({ timeout: 10000 });
      assert(an.last === 40, 'forty pauris');
    });
    await check('phone: a number that is not there says so, and Close shuts the pane', async () => {
      await page.getByRole('textbox', { name: 'Go to pauri' }).fill('999');
      await page.getByRole('button', { name: 'Go', exact: true }).click();
      await page.getByText(/40/).last().waitFor({ timeout: 3000 });
      assert(await page.getByText('Sections · 40 pauris').isVisible(), 'the pane stays open to try again');
      await page.getByRole('button', { name: /^Close/ }).first().click();
      await page.waitForTimeout(600);
      assert((await page.getByText('Sections · ').count()) === 0, 'pane closed');
    });
    await shot(page, 'phone-anand-pane.png');
    await context.close();
  }
  // ---- desktop, 1280 px ----
  {
    const { page, context } = await open(1280, 900, '/bani/31?title=Sukhmani%20Sahib');
    await page.getByText(onScreen(suk[sm.list[0].first].gurmukhi), { exact: true }).first().waitFor({ timeout: 45000 });
    await check('desktop: the pane is a fixed column beside the text', async () => {
      await page.getByText('Sections · 24 ashtpadis').waitFor({ timeout: 10000 });
      const box = await page.getByText('Sections · 24 ashtpadis').boundingBox();
      assert(box.x < 380, 'column on the left');
    });
    await shot(page, 'desktop-sukhmani-pane.png');
    await check('desktop: a tap on a section jumps the text beside the column', async () => {
      await page.getByRole('button', { name: /^Ashtpadi 6\./ }).first().click();
      await page.waitForTimeout(1500);
      assert(await inView(page, suk[ash[5].first].gurmukhi, 380), 'ashtpadi 6 on screen in the text');
    });
    await context.close();
    const b = await open(1280, 900, '/bani/10?title=Anand%20Sahib');
    await b.page.getByText('Sections · 40 pauris').waitFor({ timeout: 60000 });
    await shot(b.page, 'desktop-anand-pane.png');
    await b.context.close();
  }
  {
    // switch off: the reader is as it was
    const { page, context } = await open(390, 844, '/bani/10?title=Anand%20Sahib');
    if (off.includes('feat_path_side_pane')) await check('switch off: no Sections button', async () => { await page.getByText(onScreen(anand[0].gurmukhi), { exact: true }).first().waitFor({ timeout: 45000 }); assert((await page.getByRole('button', { name: 'Sections' }).count()) === 0, 'button present'); });
    await context.close();
  }
  await check('no console errors', async () => { assert(!errors.length, errors.slice(0, 3).join(' | ')); });
  await browser.close(); web.close(); backend.child.kill();
  console.log(`\n${passed} passed, ${failures} failed`);
  process.exit(failures ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(1); });
