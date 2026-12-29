#!/usr/bin/env node
// Browser test: Play is on screen in every dashboard list that plays, without scrolling sideways.
// Headless Chromium against a real backend in a temp folder, at a 1365 x 768 laptop window and at phone width (390 x 844).
// For each list (Radio stations, Kirtan library, Paath audio, Vyakhya, Harmonium, TV lists, Library tracks, Kirtan
// library by raga, Kirtan Pothi tracks, Amritvela) it opens the list and checks the first row's Play button:
//   - it is inside the window left to right, and not covered or clipped (the point at its centre is the button itself);
//   - at 1365 x 768 it is in the first screen, before any scrolling; at phone width, in the first screen of the list
//     once the list's own heading is at the top (the menu sits above it on a phone);
//   - the page itself never scrolls sideways.
// Also at 1365 x 768 with the Preview panel open beside the list, and after pressing Play (the player bar does not
// cover the row's Play).
//
//   node backend/adminplayvisible.browser.test.mjs   (part of npm run test:admin-play; ADMIN_PLAY_SKIP_BROWSER=1 skips it)
//
// Playwright and Chromium are installed once into a folder outside the repo (<os temp>/sangat-saathi-smoke, or
// SMOKE_DIR), shared with npm run test:smoke, so they never touch package.json. Nothing touches backend/data/.
import { createRequire as _cr } from 'node:module';
const { pickPort } = _cr(import.meta.url)('./testport.js');
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { openMenuOnUse } from './adminmenu.helper.mjs';

if (process.env.ADMIN_PLAY_SKIP_BROWSER === '1') { console.log('Admin Play-visible browser test skipped (ADMIN_PLAY_SKIP_BROWSER=1)'); process.exit(0); }

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const WORK = resolve(process.env.SMOKE_DIR || join(tmpdir(), 'sangat-saathi-smoke'));
const TOOLS = join(WORK, 'tools');
const BROWSERS = join(WORK, 'browsers');
const PLAYWRIGHT_VERSION = '1.65.0';
const isWin = process.platform === 'win32';
if (WORK === ROOT || WORK.startsWith(ROOT + sep)) { console.error(`SMOKE_DIR must be outside the repo (got ${WORK}).`); process.exit(1); }

const quote = (a) => (/^[\w@./:=-]+$/.test(a) ? a : `"${a.replace(/"/g, '\\"')}"`);
function loadPlaywright() {
  const req = createRequire(join(TOOLS, 'package.json'));
  const installed = (() => { try { return JSON.parse(readFileSync(req.resolve('playwright/package.json'), 'utf8')).version; } catch { return null; } })();
  if (installed !== PLAYWRIGHT_VERSION) {
    console.log(`Installing Playwright ${PLAYWRIGHT_VERSION} into ${TOOLS}`);
    mkdirSync(TOOLS, { recursive: true });
    if (!existsSync(join(TOOLS, 'package.json'))) writeFileSync(join(TOOLS, 'package.json'), '{ "private": true }\n');
    const args = ['npm', 'install', '--no-audit', '--no-fund', '--prefix', TOOLS, `playwright@${PLAYWRIGHT_VERSION}`];
    if (isWin) execFileSync(args.map(quote).join(' '), { stdio: 'inherit', shell: true });
    else execFileSync(args[0], args.slice(1), { stdio: 'inherit' });
  }
  execFileSync(process.execPath, [join(dirname(req.resolve('playwright/package.json')), 'cli.js'), 'install', '--only-shell', 'chromium'],
    { stdio: 'inherit', env: { ...process.env, PLAYWRIGHT_BROWSERS_PATH: BROWSERS } });
  process.env.PLAYWRIGHT_BROWSERS_PATH = BROWSERS;
  return import(pathToFileURL(req.resolve('playwright')).href).then((m) => (m.chromium ? m : m.default));
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fail = false, count = 0;
const ok = (c, msg) => { count++; if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };

// A small Library (two kirtan tracks, one attached to a Pothi Shabad) in the temp data folder. Long names on purpose:
// the columns must give way, not push Play off the screen.
const L = createRequire(import.meta.url)('./library.js');
const PW = 'testpw-play-visible';
const dir = mkdtempSync(join(tmpdir(), 'ss-playvis-be-'));
const LONG = 'a very long title that goes on and on so that the text columns would push the buttons off the right edge';
const track = (n) => L.cleanTrack({ id: L.trackId(`https://sikhlive.com/test/vis-${n}.mp3`), heading: 'Kirtan and Shabads', artist: 'Test Singh Ji Delhi Wale', album: 'A long album name, volume one', title: `Library test ${n} ${LONG}`, url: `https://sikhlive.com/test/vis-${n}.mp3`, page: '', credit: 'Source: test', license: '', approved: true });
const tracks = [track(1), track(2)];
writeFileSync(join(dir, 'library.json'), JSON.stringify(L.makeLibrary(tracks)));

const port = pickPort(6600, 90);
const base = `http://localhost:${port}`;
const srv = spawn(process.execPath, ['server.js'], { cwd: HERE, env: { ...process.env, PORT: String(port), DATA_DIR: dir, ADMIN_PASSWORD: PW }, stdio: 'ignore' });
const api = async (m, p, b, t) => {
  const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: b ? JSON.stringify(b) : undefined });
  return { s: r.status, j: await r.json().catch(() => ({})) };
};

// Where the list's first Play button is, and whether it can be seen and pressed there.
//   scope: the list's own element; head: scrolled to the top first when given (phone).
async function playSpot(page, scope, head) {
  return page.evaluate(({ scope, head }) => {
    if (head) { const h = document.querySelector(head); if (h) h.scrollIntoView({ block: 'start' }); } else window.scrollTo(0, 0);
    const b = document.querySelector(`${scope} button.play`);
    if (!b) return { found: false };
    const r = b.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight;
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const at = x >= 0 && x < W && y >= 0 && y < H ? document.elementFromPoint(x, y) : null;
    return { found: true, left: Math.round(r.left), right: Math.round(r.right), top: Math.round(r.top), bottom: Math.round(r.bottom), W, H,
      onTop: !!at && (at === b || b.contains(at)), pageWide: document.documentElement.scrollWidth, label: b.textContent.trim() };
  }, { scope, head });
}
const where = (s) => (s.found ? `x ${s.left}-${s.right} of ${s.W}, y ${s.top}-${s.bottom} of ${s.H}${s.onTop ? '' : ', covered'}; page ${s.pageWide} wide` : 'no Play button found');
const seen = (s) => s.found && s.left >= 0 && s.right <= s.W && s.top >= 0 && s.bottom <= s.H && s.onTop;

// The lists, how to open each, and the element that holds its rows.
const LISTS = [
  { name: 'Radio stations', k: 'radio' },
  // The Portals list has no sidebar item of its own: it opens from the Kirtan library page (Edit the Portals).
  { name: 'Kirtan library: Portals (list)', k: 'kirtan', via: ['#navKirtanLib', '#klEditPortals'] },
  { name: 'Paath audio', k: 'bani_audio' },
  { name: 'Vyakhya', k: 'vyakhya' },
  { name: 'Harmonium: melodies', k: 'harmonium_melodies' },
  { name: 'Harmonium: exercises', k: 'harmonium_exercises' },
  { name: 'TV: affirmation lists', k: 'tv_lists' },
  // Official links (backend/officiallinks.js), one list per folder: Play opens the official page in a new tab; Check
  // link beside it.
  { name: 'Kirtan library: official links', k: 'kirtan_links' },
  { name: 'Katha: official links', k: 'katha_links' },
  { name: 'Videos: official links', k: 'videos_links' },
  { name: 'Meditative Gurbani: recordings', k: 'meditative_links' },
  { name: 'Speeches: official links', k: 'speeches_links' },
  { name: 'Dhadi Vaar and SikhSong: official links', k: 'dhadi_links' },
  { name: 'Paath: official links', k: 'paath_links' },
  { name: 'History: official links', k: 'history_links' },
  { name: 'Library tracks', nav: '#navLibrary', ready: '#tracksCard table', scope: '#tracksCard', head: '#tracksCard' },
  { name: 'Kirtan library', nav: '#navKirtanLib', ready: '#klList table', scope: '#klList', head: '#klList' },
  { name: 'Kirtan Pothi tracks', nav: '#navPothi', ready: '#pothiList table', scope: '#pothiList', head: '#pothiList' },
  { name: 'Amritvela', nav: '#navAmritvela', ready: '#main .row-acts', scope: '#main', head: '#main .bar' },
];
async function open(page, l) {
  // A marker inside the page on screen: it goes when the next page is drawn.
  await page.evaluate(() => { const m = document.querySelector('#main'); if (m) m.insertAdjacentHTML('beforeend', '<i id="oldPage" hidden></i>'); });
  if (l.via) {
    await page.click(l.via[0]);
    await page.waitForSelector('#oldPage', { state: 'detached', timeout: 15000 });
    await page.waitForSelector(l.via[1], { timeout: 15000 });
    await page.evaluate(() => document.querySelector('#main').insertAdjacentHTML('beforeend', '<i id="oldPage" hidden></i>'));
    await page.click(l.via[1]);
  } else await page.click(l.k ? `nav [data-k="${l.k}"]` : l.nav);
  await page.waitForSelector('#oldPage', { state: 'detached', timeout: 15000 });
  await page.waitForSelector(l.k ? '#tbl table' : l.ready, { timeout: 15000 });
  await wait(250);
}
const scopeOf = (l) => l.scope || '#tbl';
// On a phone the menu sits above the page: the list's first screen starts at its heading bar.
const headOf = (l) => l.head || '#main .bar';

(async () => {
  for (let i = 0; i < 50; i++) { try { await fetch(base + '/api/version'); break; } catch { await wait(100); } }
  const t = (await api('POST', '/api/admin/login', { password: PW })).j.token;
  ok(!!t, 'setup: signed in');
  const radio = (await api('POST', '/api/admin/radio', { name: `Test stream ${LONG}`, kind: 'Official Gurbani radio', url: 'https://audio.test/a.wav', opens: 'in-app player', license: 'test', note: LONG, credit: LONG }, t));
  ok(radio.s === 201, 'setup: a radio row with long text');
  const pothi = await api('PUT', '/api/admin/pothi', { shabadId: '1233', label: 'mera man lochai gur darshan taaee', source: '', tracks: [tracks[0].id] }, t);
  ok(pothi.s === 200, `setup: a Pothi Shabad with a track (${pothi.s})`);

  const { chromium } = await loadPlaywright();
  const browser = await chromium.launch({ headless: true });
  try {
    for (const vp of [{ label: '1365 x 768', width: 1365, height: 768, phone: false }, { label: 'phone 390 x 844', width: 390, height: 844, phone: true }]) {
      const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: vp.phone, hasTouch: vp.phone });
      await context.route('**/*', (r) => (r.request().url().startsWith(base) ? r.continue() : r.abort('internetdisconnected')));
      const page = openMenuOnUse(await context.newPage());
      const errors = [];
      page.on('pageerror', (e) => errors.push(`page error: ${e.message}`));
      page.on('console', (m) => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) errors.push(`console error: ${m.text()}`); });
      await page.goto(base + '/admin', { waitUntil: 'load' });
      await page.fill('#pw', PW);
      await page.click('#loginBtn');
      await page.waitForSelector('#mq', { state: 'attached', timeout: 15000 }); // the dashboard opens on Overview, not on a list
      await wait(300);

      for (const l of LISTS) {
        await open(page, l);
        // Phone: the menu is about two screens tall and sits above the page, so choosing a page must bring it up.
        if (vp.phone && !l.via) {
          const top = await page.evaluate(() => Math.round(document.querySelector('#main').getBoundingClientRect().top));
          ok(top >= -2 && top < 120, `${vp.label}: ${l.name}: choosing it in the menu shows the page (its top is at y ${top})`);
        }
        const s = await playSpot(page, scopeOf(l), vp.phone ? headOf(l) : null);
        // ADMIN_PLAY_SHOTS=<folder outside the repo>: a screenshot of each list's first screen, to look at by eye.
        if (process.env.ADMIN_PLAY_SHOTS) await page.screenshot({ path: join(process.env.ADMIN_PLAY_SHOTS, `${vp.width}-${l.k || l.nav.slice(4)}.png`) });
        ok(seen(s), `${vp.label}: ${l.name}: Play is on the first screen (${where(s)})`);
        ok(s.found && s.pageWide <= vp.width, `${vp.label}: ${l.name}: the page does not scroll sideways (${s.pageWide} <= ${vp.width})`);
      }

      if (vp.phone) {
        // 360 px, the narrowest common phone: the Library page's two cards (Headings, Licence notes) were 11 px too wide.
        await page.setViewportSize({ width: 360, height: 740 });
        await open(page, LISTS.find((l) => l.name === 'Library tracks'));
        const wide = await page.evaluate(() => document.documentElement.scrollWidth);
        ok(wide <= 360, `phone 360 x 740: the Library page does not scroll sideways (${wide} <= 360)`);
        await page.setViewportSize({ width: vp.width, height: vp.height });
      }
      if (!vp.phone) {
        // The long radio row: Play, Preview and Edit all on screen, and still there with the Preview panel open.
        await open(page, LISTS[0]);
        await page.fill('#q', 'Test stream'); await wait(200);
        const acts = await page.$$eval('#tbl tbody tr:first-child td.act button', (bs) => bs.map((b) => { const r = b.getBoundingClientRect(); return { t: b.textContent.trim(), in: r.left >= 0 && r.right <= window.innerWidth }; }));
        ok(acts.length && acts.every((a) => a.in), `1365 x 768: every button of a long radio row is on screen (${acts.map((a) => `${a.t}${a.in ? '' : ' OFF'}`).join(', ')})`);
        await page.click('#tbl tbody tr:first-child [data-pv]');
        await wait(300);
        const s = await playSpot(page, '#tbl', null);
        ok(seen(s), `1365 x 768: with the Preview panel open, Play is still on screen (${where(s)})`);
        await page.keyboard.press('Escape'); await wait(150);
        const close = await page.$('#pvClose'); if (close && await close.isVisible()) await close.click();
        await page.click('#tbl tbody tr:first-child button.play');
        await page.waitForSelector('#player', { state: 'visible', timeout: 5000 });
        const s2 = await playSpot(page, '#tbl', null);
        ok(seen(s2), `1365 x 768: with the player bar open, the row's Play is still on screen (${where(s2)})`);
        await page.click('#plStop');
      }
      ok(errors.length === 0, `${vp.label}: no console errors ${errors.join(' | ')}`);
      await context.close();
    }
  } catch (e) {
    ok(false, `the run threw: ${e.message}`);
  } finally {
    await browser.close();
    srv.kill();
    rmSync(dir, { recursive: true, force: true });
  }
  if (fail) { console.error('\nThe admin Play-visible browser test failed'); process.exit(1); }
  console.log(`\n${count} admin Play-visible browser checks passed`);
})();
