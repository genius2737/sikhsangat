#!/usr/bin/env node
// Browser test for Play in the dashboard's list rows: headless Chromium against a real backend in a temp folder.
// Checks, on Radio stations, Harmonium: melodies, TV: affirmation lists, Library tracks, Amritvela, Search and the
// Feature check: Play sits right beside Preview in the row (Preview, Edit and Delete unchanged); pressing it plays at
// once in the player bar at the bottom with the name and a Stop button, without leaving the page; Play on another row
// switches to it; a row that opens the official page says "new tab" and opens it there; Tab and Enter work; and the
// audio is fetched by the browser straight from its own link, never through our server. No console errors.
//
//   node backend/adminplay.browser.test.mjs   (part of npm run test:admin-play; ADMIN_PLAY_SKIP_BROWSER=1 skips it)
//
// Playwright and Chromium are installed once into a folder outside the repo (<os temp>/sangat-saathi-smoke, or
// SMOKE_DIR), shared with npm run test:smoke, so they never touch package.json. Nothing touches backend/data/.
// The "audio" is a second of silence made by this test and answered inside the browser for https://audio.test/.
import { createRequire as _cr } from 'node:module';
const { pickPort } = _cr(import.meta.url)('./testport.js');
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { openMenuOnUse } from './adminmenu.helper.mjs';

if (process.env.ADMIN_PLAY_SKIP_BROWSER === '1') { console.log('Admin play browser test skipped (ADMIN_PLAY_SKIP_BROWSER=1)'); process.exit(0); }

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
const PLAY = 'Play'; // the row button's label (its icon is drawn, not text)
let fail = false, count = 0;
const ok = (c, msg) => { count++; if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };

// One second of silence, 8 kHz 8-bit mono WAV.
function silentWav() {
  const n = 8000, b = Buffer.alloc(44 + n, 0x80);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n, 4); b.write('WAVE', 8); b.write('fmt ', 12); b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(8000, 24); b.writeUInt32LE(8000, 28); b.writeUInt16LE(1, 32); b.writeUInt16LE(8, 34);
  b.write('data', 36); b.writeUInt32LE(n, 40);
  return b;
}
const WAV = silentWav();

// A small Library (two kirtan tracks) in the temp data folder, as backend/adminplay.test.js makes it.
const L = createRequire(import.meta.url)('./library.js');
const PW = 'testpw-play-browser';
const dir = mkdtempSync(join(tmpdir(), 'ss-play-be-'));
const track = (n) => L.cleanTrack({ id: L.trackId(`https://sikhlive.com/test/lib-${n}.mp3`), heading: 'Kirtan and Shabads', artist: 'Test Singh', album: 'A', title: `Library test ${n}`, url: `https://sikhlive.com/test/lib-${n}.mp3`, page: '', credit: 'Source: test', license: '', approved: true });
writeFileSync(join(dir, 'library.json'), JSON.stringify(L.makeLibrary([track(1), track(2)])));

const port = pickPort(6500, 90);
const base = `http://localhost:${port}`;
const srv = spawn(process.execPath, ['server.js'], { cwd: HERE, env: { ...process.env, PORT: String(port), DATA_DIR: dir, ADMIN_PASSWORD: PW }, stdio: 'ignore' });
const api = async (m, p, b, t) => {
  const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: b ? JSON.stringify(b) : undefined });
  return { s: r.status, j: await r.json().catch(() => ({})) };
};

async function signIn(browser) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 860 } });
  const asked = [];
  // The audio "source" is answered here; everything else outside the test server is blocked (offline-safe).
  await context.route('**/*', (r) => {
    const u = r.request().url();
    if (u.startsWith(base)) { asked.push(u); return r.continue(); }
    if (u.startsWith('https://audio.test/') || u.startsWith('https://sikhlive.com/test/')) { asked.push(u); return r.fulfill({ status: 200, contentType: 'audio/wav', body: WAV }); }
    if (u.startsWith('https://official.test/')) return r.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>Official page</title>' });
    return r.abort('internetdisconnected');
  });
  const page = openMenuOnUse(await context.newPage());
  const errors = [];
  page.on('pageerror', (e) => errors.push(`page error: ${e.message} ${String(e.stack || '').split('\n').slice(1, 3).join(' ')}`));
  page.on('console', (m) => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) errors.push(`console error: ${m.text()}`); });
  await page.goto(base + '/admin', { waitUntil: 'load' });
  await page.fill('#pw', PW);
  await page.click('#loginBtn');
  await page.waitForSelector('#mq', { state: 'attached', timeout: 15000 }); // the dashboard opens on Overview, not on a list
  await wait(300);
  return { context, page, errors, asked };
}
// The buttons of a row, in order, as their labels.
const rowButtons = (page, rowSel) => page.$eval(rowSel, (tr) => [...tr.querySelectorAll('td.act button, .row-acts button')].map((b) => b.textContent.trim()));
const rowOf = (text) => `#tbl tr:has-text("${text}")`;
const title = (page) => page.textContent('#plTitle');
const visible = (page, sel) => page.isVisible(sel);
async function openList(page, k, filter) {
  // Wait for the new list's table, not the one still on screen from the last list.
  await page.evaluate(() => { const t = document.querySelector('#tbl'); if (t) t.dataset.old = '1'; });
  await page.click(`nav [data-k="${k}"]`);
  await page.waitForSelector('#tbl:not([data-old]) table', { timeout: 10000 });
  if (filter) { await page.fill('#q', filter); await wait(150); }
}

(async () => {
  for (let i = 0; i < 50; i++) { try { await fetch(base + '/api/version'); break; } catch { await wait(100); } }
  const t = (await api('POST', '/api/admin/login', { password: PW })).j.token;
  const add = async (c, row) => { const r = await api('POST', `/api/admin/${c}`, row, t); if (r.s !== 201) console.error(c, r.s, JSON.stringify(r.j)); return r; };
  ok((await add('radio', { name: 'Test stream A', kind: 'Official Gurbani radio', url: 'https://audio.test/a.wav', opens: 'in-app player', license: 'test' })).s === 201, 'setup: stream A');
  ok((await add('radio', { name: 'Test stream B', kind: 'Official Gurbani radio', url: 'https://audio.test/b.wav', opens: 'in-app player', license: 'test' })).s === 201, 'setup: stream B');
  ok((await add('radio', { name: 'Test official page', kind: 'Official Gurbani radio', url: 'https://official.test/live', opens: 'official page' })).s === 201, 'setup: a row that opens the official page');
  const cfg = (await api('GET', '/api/admin/config', null, t)).j;
  await api('PUT', '/api/admin/config', { ...cfg, feat_admin_search: 'on' }, t);

  const { chromium } = await loadPlaywright();
  const browser = await chromium.launch({ headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
  try {
    const { context, page, errors, asked } = await signIn(browser);

    // ---------- Radio stations: Play beside Preview, plays at once in the bar, switches ----------
    await openList(page, 'radio', 'Test stream');
    const btnsA = await rowButtons(page, rowOf('Test stream A'));
    ok(JSON.stringify(btnsA) === JSON.stringify([PLAY, 'Preview', 'Check link', 'Edit', 'Delete']), `radio: the row's buttons are Play, Preview, Check link, Edit, Delete (${btnsA.join(', ')})`);
    const pills = await page.textContent('#playPills');
    ok(/playable in the bar/.test(pills) && /opens? official player/.test(pills) && /no link/.test(pills) && !/not playable here/.test(pills), `radio: the count reads playable in the bar, opens official player, no link (${pills.replace(/\s+/g, ' ').trim()})`);
    ok(await page.isVisible('#checkAll'), 'radio: Check all links sits beside the count');
    ok(!(await page.$('#tbl thead th:has-text("Play")')), 'radio: no separate Play column');
    const url0 = page.url();
    await page.click(`${rowOf('Test stream A')} button.play`);
    await page.waitForSelector('#player', { state: 'visible', timeout: 5000 });
    ok(await title(page) === 'Test stream A', 'radio: the bar shows the name');
    ok(await visible(page, '#plStop') && /Stop/.test(await page.textContent('#plStop')), 'radio: the bar has a Stop button');
    await page.waitForFunction(() => /Pause/.test(document.querySelector('#plToggle').textContent), null, { timeout: 8000 }).catch(() => {});
    ok(/Pause/.test(await page.textContent('#plToggle')), 'radio: it plays at once');
    ok(page.url() === url0 && await page.isVisible('#tbl table'), 'radio: the page did not change');
    ok(asked.some((u) => u === 'https://audio.test/a.wav') && !asked.some((u) => u.startsWith(base) && /audio\.test|a\.wav/.test(u)), 'radio: the browser fetched the audio from its own link, not through our server');
    await page.click(`${rowOf('Test stream B')} button.play`);
    await wait(200);
    ok(await title(page) === 'Test stream B', 'radio: Play on another row switches to it');
    ok(await page.getAttribute(`${rowOf('Test stream B')} button.play`, 'aria-pressed') === 'true' && await page.getAttribute(`${rowOf('Test stream A')} button.play`, 'aria-pressed') === 'false', 'radio: only the playing row is marked');

    // keyboard: Tab reaches Play and then Preview; Enter plays
    await page.focus(`${rowOf('Test stream A')} button.play`);
    await page.keyboard.press('Enter');
    await wait(200);
    ok(await title(page) === 'Test stream A', 'keyboard: Enter on Play plays the row');
    await page.keyboard.press('Tab');
    ok(await page.evaluate(() => document.activeElement && document.activeElement.textContent.trim()) === 'Preview', 'keyboard: Tab goes from Play to Preview');
    await page.focus('#plStop'); await page.keyboard.press('Enter');
    await wait(150);
    ok(!(await visible(page, '#player')), 'keyboard: Enter on Stop stops and closes the bar');

    // A recording that does not come: the bar says so and offers Try again, which plays it once it comes.
    let gone = true; await page.route('https://audio.test/b.wav', (r) => (gone ? r.abort('failed') : r.fallback()));
    await page.click(`${rowOf('Test stream B')} button.play`);
    await page.waitForFunction(() => /could not be played/.test(document.querySelector('#plNote').textContent), null, { timeout: 8000 }).catch(() => {}); await wait(200);
    ok(/Try again/.test(await page.textContent('#plToggle')) && await page.isEnabled('#plToggle') && /Try again/.test(await page.textContent(`${rowOf('Test stream B')} button.play`)), `a recording that does not come: Try again in the bar and in the row (${(await page.textContent('#plToggle')).trim()})`);
    gone = false; await page.click('#plToggle', { timeout: 2000 }).catch(() => {});
    await page.waitForFunction(() => /Pause/.test(document.querySelector('#plToggle').textContent) && !/could not/.test(document.querySelector('#plNote').textContent), null, { timeout: 5000 }).catch(() => {});
    ok(/Pause/.test(await page.textContent('#plToggle')) && !/could not/.test(await page.textContent('#plNote')), 'Try again plays it when it comes');
    await page.click('#plStop');

    // a row that only opens the official page
    await page.fill('#q', 'Test official'); await wait(150);
    const off = `${rowOf('Test official page')} button.play`;
    ok(/shown here/.test(await page.textContent(off)), 'official page: the button says it is shown here');
    const [popup] = await Promise.all([context.waitForEvent('page', { timeout: 3000 }).catch(() => null), page.click(off)]);
    ok(!popup, 'official page: no new tab opens (owner, 30 Nov 2026)');
    if (popup) await popup.close();
    ok(await visible(page, '#viewDlg') && (await page.textContent('#viewAddr')).includes('official.test'), 'official page: it shows in the in-dashboard viewer');
    ok(await title(page) === 'Test official page' && /inside the dashboard/i.test(await page.textContent('#plNote')), 'official page: the bar names it and says it is shown inside the dashboard');
    ok(/official player/.test(await page.textContent(off)), 'official page: the button says it opens the official player');
    await page.click('#viewClose');
    await page.click('#plStop');

    // Check link: the server checks the row's link (offline here, so it cannot answer) and the result shows in the row.
    await page.click(`${rowOf('Test official page')} [data-lckey]`);
    await page.waitForFunction(() => { const el = document.querySelector('[data-lcline]'); return el && /Link: /.test(el.textContent) && !/Checking/.test(el.textContent); }, null, { timeout: 15000 }).catch(() => {});
    const lc = await page.textContent(`${rowOf('Test official page')} [data-lcline]`);
    ok(/Link: (no answer|HTTP \d+)/.test(lc), `check link: the HTTP result shows in the row (${lc.trim()})`);
    await page.fill('#q', 'Test stream'); await wait(150);
    await page.click('#checkAll');
    await page.waitForFunction(() => /^Checked 2 rows/.test(document.querySelector('#checkAllNote').textContent), null, { timeout: 20000 }).catch(() => {});
    ok(/^Checked 2 rows/.test(await page.textContent('#checkAllNote')), `check all: every row in the list is checked (${await page.textContent('#checkAllNote')})`);
    ok(/Link: /.test(await page.textContent(`${rowOf('Test stream A')} [data-lcline]`)) && /Link: /.test(await page.textContent(`${rowOf('Test stream B')} [data-lcline]`)), 'check all: the results show in each row');

    // ---------- Harmonium: melodies: the app's sound, made in the browser ----------
    await openList(page, 'harmonium_melodies', 'Little Bell');
    const hb = await rowButtons(page, rowOf('Little Bell'));
    ok(hb.slice(0, 2).join() === `${PLAY},Preview` && hb.includes('Edit') && hb.includes('Delete'), `harmonium: Play beside Preview, Edit and Delete kept (${hb.join(', ')})`);
    await page.click(`${rowOf('Little Bell')} button.play`);
    await page.waitForSelector('#player', { state: 'visible', timeout: 5000 });
    ok(await title(page) === 'Little Bell' && /Playing \d+ notes/.test(await page.textContent('#plNote')), 'harmonium: plays at once in the bar');
    ok(/Stop/.test(await page.textContent(`${rowOf('Little Bell')} button.play`)), 'harmonium: the row button becomes Stop');
    await page.click('#plStop');
    ok(!(await visible(page, '#player')), 'harmonium: Stop');

    // ---------- TV: affirmation lists: the warning, then flashes in the bar ----------
    await openList(page, 'tv_lists', 'Calm');
    await page.click(`${rowOf('Calm')} button.play`);
    await page.waitForSelector('dialog[open]', { timeout: 5000 });
    ok(/Flashing words/.test(await page.textContent('dialog[open]')), 'tv: the warning comes first');
    await page.click('#askYes');
    await page.waitForSelector('#plStage', { state: 'visible', timeout: 5000 });
    await page.waitForFunction(() => document.querySelector('#plWord').textContent.trim().length > 0, null, { timeout: 8000 }).catch(() => {});
    ok(await title(page) === 'Calm' && (await page.textContent('#plWord')).trim().length > 0, 'tv: the lines flash in the bar');
    await page.keyboard.press('Escape');
    await wait(150);
    ok(!(await visible(page, '#player')), 'tv: Esc stops it');

    // ---------- Library tracks ----------
    await page.click('#navLibrary');
    await page.waitForSelector('#tracksCard table', { timeout: 10000 });
    const lr = '#tracksCard tr:has-text("Library test 1")';
    ok((await rowButtons(page, lr)).join() === `${PLAY},Preview,Check link`, 'library: Play beside Preview, then Check link');
    await page.click(`${lr} button.play`);
    await page.waitForSelector('#player', { state: 'visible', timeout: 5000 });
    ok(await title(page) === 'Library test 1', 'library: plays in the bar');

    // ---------- Amritvela: YouTube's embed in the bar ----------
    await page.click('#navAmritvela');
    await page.waitForSelector('#main .row-acts', { timeout: 5000 });
    ok((await rowButtons(page, '#main tr:has-text("Live stream")')).join() === `${PLAY},Preview,Check link`, 'amritvela: Play beside Preview, then Check link');
    await page.click('#main tr:has-text("Live stream") button.play');
    await wait(200);
    ok(/youtube-nocookie\.com\/embed.*[?&]autoplay=1(&|$)/.test(await page.getAttribute('#plEmbed iframe', 'src') || '') && /Amritvela/.test(await title(page)), 'amritvela: the official embed shows in the bar (switched from the Library track)');
    await page.click('#plStop');

    // ---------- Search results ----------
    await page.fill('#gq', 'Test stream');
    await page.waitForSelector('#gsBody [data-pkey]', { timeout: 10000 });
    const sb = await page.$eval('#gsBody .gs-hit:has(.play)', (h) => [...h.querySelectorAll('.act button')].map((b) => b.textContent.trim()));
    ok(sb[0] === PLAY &&sb[1] === 'Preview', `search: Play beside Preview (${sb.join(', ')})`);
    await page.click('#gsBody .gs-hit:has(.play) button.play');
    await page.waitForSelector('#player', { state: 'visible', timeout: 5000 });
    ok(/Test stream/.test(await title(page)), 'search: plays in the bar from the results');
    await page.click('#plStop');

    // ---------- Feature check: every list, and whether its rows have Play ----------
    await page.click('#navFeatures');
    await page.waitForSelector('#fcPlay table', { timeout: 20000 });
    const fc = await page.$$eval('#fcPlay [data-playcheck]', (rs) => Object.fromEntries(rs.map((r) => [r.dataset.playcheck, r.dataset.hasplay])));
    for (const id of ['radio', 'kirtan', 'vyakhya', 'bani_audio', 'harmonium_melodies', 'tv_lists', '_library', '_kirtanlib', '_pothi', '_amritvela', '_search']) ok(fc[id] === 'yes', `feature check: ${id} has Play`);
    ok(fc.sakhis === 'no' && fc.gurus === 'no', 'feature check: lists with nothing to play say No');
    ok(/of \d+/.test(await page.textContent('#fcPlay tr[data-playcheck="radio"]')), 'feature check: counts the radio rows with Play');

    ok(errors.length === 0, `no console errors ${errors.join(' | ')}`);
    await context.close();
  } catch (e) {
    ok(false, `the run threw: ${e.message}`);
  } finally {
    await browser.close();
    srv.kill();
    rmSync(dir, { recursive: true, force: true });
  }
  if (fail) { console.error('\nThe admin play browser test failed'); process.exit(1); }
  console.log(`\n${count} admin play browser checks passed`);
})();
