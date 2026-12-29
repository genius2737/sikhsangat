#!/usr/bin/env node
// Dead-control sweep (job 211): opens every screen of the web build, presses every button, chip, tab, switch and link,
// and reports the ones where nothing happened (no change on screen, no route, no request, no sound, nothing stored).
//
//   SMOKE_DIR=<folder with tools/, browsers/ and web-player/> node scripts/dead-controls-sweep.mjs
//
// It reads the web build that test:journeys-web leaves in <SMOKE_DIR>/web-player and starts this branch's backend on a
// free port with a fresh data folder and every switch on. Results are appended to <SMOKE_DIR>/sweep.jsonl, one line per
// screen and width; a second run skips what is there, so it can be stopped at any time (delete the file to start over).
// SWEEP_ONLY=/search,/settings keeps to those screens; SWEEP_WIDTH=390 to one width; SWEEP_PER_KIND=2 presses fewer alike.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { appendFileSync, existsSync, mkdtempSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WORK = resolve(process.env.SMOKE_DIR || join(tmpdir(), 'sangat-saathi-smoke'));
const WEB = join(WORK, 'web-player');
const OUT = join(WORK, 'sweep.jsonl');
const API = 'http://api.test';
const PER_KIND = Number(process.env.SWEEP_PER_KIND) || 4; // of a long list's identical rows, this many are pressed
const MAX_CONTROLS = 70;
const WIDTHS = [[390, 800], [1280, 800]].filter(([w]) => !process.env.SWEEP_WIDTH || w === Number(process.env.SWEEP_WIDTH));
const PASSWORD = 'sweep-' + Math.random().toString(36).slice(2);

const json = (f) => JSON.parse(readFileSync(join(ROOT, f), 'utf8'));
const first = (f) => { const v = json(`src/data/seed/${f}.json`); return (Array.isArray(v) ? v : v[f])[0]?.id; };
const ROUTES = [
  '/', '/listen', '/more', '/nitnem', '/simran', '/search', '/search?q=amritvela', '/settings', ...['display', 'reading', 'language', 'reminders', 'about'].map((p) => `/settings?page=${p}`), '/onboarding', ...[2, 3, 4, 5, 6, 7, 8, 9].map((n) => `/onboarding#step${n}`), '/welcome',
  '/about-sikhism', '/account', '/affirmations', '/affirmations/background', '/affirmations/list', '/affirmations/lists',
  '/affirmations/play', '/affirmations/settings', '/amritvela', '/ask', '/bani/2', '/calendar', '/credits', '/daily-hukamnama',
  '/dhadi', '/familytree', '/familytree/edit', '/familytree/person', '/familytree/tree', '/favorites', '/feedback',
  '/granths', '/granths/banis', '/granths/keertan', '/granths/read?src=N', '/granths/rehat', '/granths/source?src=B',
  '/gurdwaras', '/gurmukhi', `/guru/${first('gurus')}`, '/gurus', '/gutkas', '/harmonium', '/harmonium/glossary',
  '/harmonium/instrument', '/harmonium/instrument#upright', '/harmonium/missed#upright', '/harmonium/key', '/harmonium/lesson', '/harmonium/missed', '/harmonium/play',
  '/harmonium/practice', '/harmonium/step', '/historic-gurdwaras', '/history', '/hukamnama', '/katha', '/kirtan-karaoke',
  '/kirtan-library', '/learn', '/learn/course', '/learn/letters', '/learn/level', '/learn/missed', '/learn/placement',
  '/learn/play', '/learn/progress', '/learn/speak', '/learn/step', '/learn/talk', '/library', '/library/album', '/library/artist', '/library/artists',
  '/library/karaoke', '/library/saved', '/names', '/news', '/news-gallery', '/news-item', '/paath', '/paath/bani',
  '/paath/mynitnem', '/personalities', '/topics', '/questions', '/journeys', '/pictures', '/pothi', '/privacy', '/pothi/gutka', '/pothi/list', '/pothi/shabad', '/radio',
  `/sakhi/${first('sakhis')}`, '/sakhis', '/sangrand', '/sehaj-paath', '/seva', '/seva/board', '/sggs?ang=1',
  '/sikhnet-play', '/speeches', '/terms', '/videos', '/meditative', '/view', '/voice', '/vyakhya', '/vyakhya/topic', '/no-such-page',
  '/professionals', '/professionals/register', '/professionals/mine', '/kirat', '/kirat/post', '/kirat/mine', '/granths/sidhgosht',
  '/alarm', '/amritvela-routine', '/amritvela-routine/read', '/daily-quote', '/harmonium/days', '/harmonium/day', '/harmonium/drone', '/harmonium/game',
  '/harmonium/game-play', '/harmonium/shabads', '/harmonium/shabad', '/harmonium/tutor', '/harmonium/tutor-play', '/learn/barakhadi', '/learn/record',
  '/affirmations/voice', '/my-gurdwaras', '/my-library', '/player', '/saved-page', '/status-cards',
  'admin:preview',
];
const fresh = (route) => route.startsWith('/onboarding') || route === '/welcome';

// ---------- servers ----------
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
async function startBackend() {
  const data = mkdtempSync(join(tmpdir(), 'ss-sweep-'));
  const src = readFileSync(join(ROOT, 'src', 'content.tsx'), 'utf8');
  const flags = [...new Set([...src.matchAll(/\b(feat_[a-z0-9_]+)\b/g)].map((m) => m[1]))];
  writeFileSync(join(data, 'config.json'), JSON.stringify(Object.fromEntries(flags.map((f) => [f, 'on']))));
  const s = createServer();
  await new Promise((ok) => s.listen(0, '127.0.0.1', ok));
  const port = s.address().port;
  await new Promise((ok) => s.close(ok));
  if (port === 4000) throw new Error('refusing port 4000');
  const child = spawn(process.execPath, ['server.js'], { cwd: join(ROOT, 'backend'), env: { ...process.env, DATA_DIR: data, PORT: String(port), HUKAMNAMA_SCHEDULER: 'off', RADIO_CHECK: 'off', LIBRARY_CHECK: 'off', ADMIN_PASSWORD: PASSWORD }, stdio: 'ignore' });
  const url = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 80; i++) {
    try { if ((await fetch(url + '/api/content')).ok) return { url, child }; } catch {}
    await new Promise((ok) => setTimeout(ok, 250));
  }
  child.kill();
  throw new Error('backend did not start');
}

// ---------- what counts as "something happened" ----------
// Runs in the page before the app: every screen starts from empty storage, and the things a press can do without
// changing the screen (sound, share, copy, a new window, a permission question) are counted instead of done.
function instrument(tourDone) {
  localStorage.clear();
  if (tourDone) localStorage.setItem('sangat-saathi:onboarding:v1', JSON.stringify({ done: true, lang: 'en', permissions: ['notifications', 'location', 'microphone'] }));
  window.__acts = [];
  const note = (what) => window.__acts.push(what);
  window.open = () => { note('window.open'); return null; };
  window.print = () => note('print');
  const wrap = (obj, name, result) => { if (obj && name in obj) try { Object.defineProperty(obj, name, { configurable: true, value: (...a) => { note(name); return result ? result(...a) : undefined; } }); } catch {} };
  wrap(navigator, 'share', () => Promise.resolve());
  wrap(navigator, 'vibrate', () => true);
  wrap(navigator.clipboard, 'writeText', () => Promise.resolve());
  wrap(HTMLMediaElement.prototype, 'play', () => Promise.resolve());
  wrap(HTMLMediaElement.prototype, 'pause');
  wrap(window.speechSynthesis, 'speak');
  wrap(window.speechSynthesis, 'cancel');
  wrap(window.Notification, 'requestPermission', () => Promise.resolve('denied'));
  wrap(navigator.geolocation, 'getCurrentPosition');
  wrap(navigator.mediaDevices, 'getUserMedia', () => Promise.reject(new Error('no microphone')));
  for (const C of [window.OscillatorNode, window.AudioBufferSourceNode]) if (C) { const start = C.prototype.start; C.prototype.start = function (...a) { note('sound'); return start.apply(this, a); }; }
}
const snapshot = () => {
  const scrolled = [...document.querySelectorAll('*')].filter((e) => e.scrollTop || e.scrollLeft).map((e) => `${Math.round(e.scrollTop)},${Math.round(e.scrollLeft)}`).join(';');
  const values = [...document.querySelectorAll('input,textarea,select')].map((e) => `${e.value}:${e.checked}`).join('|');
  const focus = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) ? document.activeElement.outerHTML.slice(0, 80) : '';
  return JSON.stringify([location.href, document.body.innerHTML.replace(/ (tabindex|data-sweep)="[^"]*"/g, ''), values, focus, scrolled, { ...localStorage }, window.__acts.length]);
};
// Numbers the controls on screen and says what each one is.
const collect = () => {
  const SEL = '[role=button],[role=link],[role=tab],[role=switch],[role=checkbox],[role=radio],[role=menuitem],a[href],button,input[type=checkbox],input[type=radio],input[type=button],input[type=submit],summary,[tabindex="0"]';
  return [...document.querySelectorAll(SEL)].flatMap((e, i) => {
    if (/^(TEXTAREA|SELECT)$/.test(e.tagName) || (e.tagName === 'INPUT' && !/checkbox|radio|button|submit/.test(e.type))) return [];
    const box = e.tagName === 'INPUT' ? e.parentElement : e;
    const r = box.getBoundingClientRect();
    if (!r.width || !r.height || getComputedStyle(box).visibility === 'hidden' || e.closest('[aria-hidden="true"]')) return [];
    // A wrapper that only holds other controls is not a control itself.
    if (!e.getAttribute('role') && e.tagName === 'DIV' && e.querySelector(SEL)) return [];
    e.setAttribute('data-sweep', String(i));
    const role = e.getAttribute('role') || e.tagName.toLowerCase();
    const label = (e.getAttribute('aria-label') || e.innerText || e.title || e.value || e.parentElement?.parentElement?.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 90);
    const off = e.disabled || e.getAttribute('aria-disabled') === 'true' || !!e.closest('[aria-disabled="true"]');
    const chosen = ['aria-selected', 'aria-pressed', 'aria-checked', 'aria-current'].some((a) => /true|page/.test(e.getAttribute(a) || ''));
    let why = '';
    if (off) for (let a = e.parentElement, n = 0; a && n < 3 && !why; a = a.parentElement, n++) { const t = (a.innerText || '').replace(/\s+/g, ' ').trim(); if (t.length > label.length + 8) why = t.slice(0, 220); }
    return [{ i, role, label, off, chosen, why, kind: `${role}|${Math.round(r.height)}|${Math.round(r.width / 8)}|${Math.round(r.x / 8)}` }];
  });
};

// ---------- the sweep ----------
async function main() {
  if (!existsSync(join(WEB, 'index.html'))) { console.error(`No web build in ${WEB}: run test:journeys-web first.`); process.exit(1); }
  const req = createRequire(join(WORK, 'tools', 'package.json'));
  process.env.PLAYWRIGHT_BROWSERS_PATH = join(WORK, 'browsers');
  const pw = await import(pathToFileURL(req.resolve('playwright')).href);
  const { chromium } = pw.chromium ? pw : pw.default;
  const backend = await startBackend();
  const web = await serveWeb();
  const origin = `http://127.0.0.1:${web.address().port}`;
  const browser = await chromium.launch({ headless: true });
  const done = new Set(existsSync(OUT) ? readFileSync(OUT, 'utf8').split('\n').filter(Boolean).map((l) => { const r = JSON.parse(l); return `${r.width} ${r.route}`; }) : []);
  const only = (process.env.SWEEP_ONLY || '').split(',').filter(Boolean);
  const jobs = WIDTHS.flatMap(([width, height]) => ROUTES.filter((r) => !only.length || only.includes(r)).map((route) => ({ route, width, height }))).filter((j) => !done.has(`${j.width} ${j.route}`));

  async function sweep({ route, width, height }) {
    const context = await browser.newContext({ viewport: { width, height }, serviceWorkers: 'block' });
    await context.addInitScript(instrument, !fresh(route));
    let requests = 0;
    const errors = [];
    await context.route('**/*', async (r) => {
      const u = r.request().url();
      if (!u.startsWith(API)) return r.fallback(); // to the internet, or to a stand-in set up before
      try {
        const m = r.request().method();
        const res = await fetch(backend.url + u.slice(API.length), { method: m, headers: { 'content-type': r.request().headers()['content-type'] || 'application/json' }, body: m === 'GET' || m === 'HEAD' ? undefined : r.request().postDataBuffer() });
        return r.fulfill({ status: res.status, body: Buffer.from(await res.arrayBuffer()), headers: { 'Content-Type': res.headers.get('content-type') || 'application/json', 'Access-Control-Allow-Origin': '*' } });
      } catch { return r.abort(); }
    });
    const page = await context.newPage();
    page.on('request', () => requests++);
    page.on('pageerror', (e) => errors.push(e.message.slice(0, 160)));
    page.on('dialog', (d) => { requests++; d.dismiss().catch(() => {}); });
    page.on('filechooser', () => requests++);
    page.on('download', () => requests++);

    const admin = route === 'admin:preview';
    const open = async () => {
      await page.goto(admin ? backend.url + '/admin' : origin + route, { waitUntil: 'networkidle', timeout: 45000 }).catch(() => {});
      if (admin) {
        // Signed in once per width: the tab keeps the session, so a reload opens the dashboard.
        if (await page.locator('#pw').isVisible()) {
          await page.locator('#pw').fill(PASSWORD);
          await page.locator('#loginBtn').click();
        }
        await page.waitForTimeout(1200);
        await page.getByText(/preview/i).first().click({ timeout: 4000 }).catch(() => {});
      }
      await page.waitForTimeout(900);
      // "#stepN": that step of the welcome tour, reached by its own Next button.
      for (let n = 1; n < Number(route.split('#step')[1] || 1); n++) { await page.getByRole('button', { name: 'Next', exact: true }).first().click({ timeout: 4000 }).catch(() => {}); await page.waitForTimeout(300); }
      // Upright phones get a "turn sideways" cover over the harmonium; "#upright" sweeps what is under it.
      if (route.endsWith('#upright')) await page.getByRole('button', { name: 'Play upright anyway' }).click({ timeout: 4000 }).catch(() => {});
      const respect = page.getByRole('button', { name: 'I understand' }).first();
      if (await respect.isVisible().catch(() => false)) { await respect.click(); await page.waitForTimeout(300); }
    };

    const result = { route, width, pressed: 0, dead: [], off: [], unreachable: [], errors, skipped: 0 };
    await open();
    let controls = await page.evaluate(collect);
    const seen = {}, plan = [];
    for (const c of controls) {
      seen[c.kind] = (seen[c.kind] || 0) + 1;
      if (seen[c.kind] <= PER_KIND && plan.length < MAX_CONTROLS) plan.push({ ...c, nth: controls.filter((x) => x.i < c.i && x.role === c.role && x.label === c.label).length });
      else result.skipped++;
    }
    let dirty = false;
    for (const want of plan) {
      if (want.off) { result.off.push({ role: want.role, label: want.label, why: want.why }); continue; }
      if (dirty) { await open(); dirty = false; }
      controls = await page.evaluate(collect);
      const now = controls.filter((x) => x.role === want.role && x.label === want.label)[want.nth];
      if (!now) continue;
      const before = await page.evaluate(snapshot);
      const sent = requests;
      try {
        const el = page.locator(`[data-sweep="${now.i}"]`);
        await el.scrollIntoViewIfNeeded({ timeout: 1500 });
        const scrolled = await page.evaluate(snapshot);
        await el.click({ timeout: 2500, force: now.role === 'switch' || now.role === 'checkbox' });
        result.pressed++;
        await page.waitForTimeout(600);
        let after = await page.evaluate(snapshot);
        if (after === scrolled && requests === sent) { await page.waitForTimeout(900); after = await page.evaluate(snapshot); }
        if (after === scrolled && requests === sent) {
          if (!now.chosen) result.dead.push({ role: now.role, label: now.label });
          if (after !== before) dirty = true;
        } else dirty = true;
      } catch (e) {
        result.unreachable.push({ role: want.role, label: want.label, error: String(e.message).split('\n')[0].slice(0, 140) });
        dirty = true;
      }
    }
    await context.close();
    appendFileSync(OUT, JSON.stringify(result) + '\n');
    console.log(`${width} ${route}: ${result.pressed} pressed, ${result.dead.length} dead, ${result.off.length} switched off, ${result.unreachable.length} unreachable`);
  }

  try {
    // Two screens at a time.
    await Promise.all([0, 1].map(async () => { for (let j = jobs.shift(); j; j = jobs.shift()) await sweep(j).catch((e) => console.log(`FAILED ${j.width} ${j.route}: ${String(e.message).split('\n')[0]}`)); }));
  } finally {
    await browser.close();
    web.close();
    backend.child.kill();
  }
}
main().catch((e) => { console.error(e); process.exit(1); });
