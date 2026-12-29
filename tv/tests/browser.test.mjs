#!/usr/bin/env node
// Browser test for the TV app, with the remote's keys only (no mouse): headless Chromium at 1920x1080 and 1280x720
// (and 4K once), against a real backend in a temp folder, so Send to TV, Refresh, offline use and deleting are all exercised.
// Checks: first-run warning, focus moves, list and timer, Size / Visibility / Speed / Sound, small faint words in
// changing places over time, the 3-per-second cap (also with a speed forced far too fast), soft fades, Silent making no
// sound, Quiet voice levels, My affirmations typed on the on-screen keyboard (add, edit, reorder, delete, Gurbani
// refused, kept after a reload), a phone list copied into My affirmations, pause, stop (Back, red, Stop key), settings,
// exit, offline cache, Tab and Enter only at 1280x720 and 1920x1080, and no console errors.
// Screenshots go to C:\SGGS_Work\audit\after\ (TV_SHOTS_DIR).
//
//   node tv/tests/browser.test.mjs        (part of npm run test:tv; TV_SKIP_BROWSER=1 skips it)
//
// Playwright and Chromium are installed once into a folder outside the repo (<os temp>/sangat-saathi-smoke, or
// SMOKE_DIR), shared with npm run test:smoke, so they never touch package.json.
import { execFileSync, spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

if (process.env.TV_SKIP_BROWSER === '1') { console.log('TV browser test skipped (TV_SKIP_BROWSER=1)'); process.exit(0); }

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const WORK = resolve(process.env.SMOKE_DIR || join(tmpdir(), 'sangat-saathi-smoke'));
const TOOLS = join(WORK, 'tools');
const BROWSERS = join(WORK, 'browsers');
const PLAYWRIGHT_VERSION = '1.65.0';
const SHOTS = resolve(process.env.TV_SHOTS_DIR || (process.platform === 'win32' ? 'C:\\SGGS_Work\\audit\\after' : join(tmpdir(), 'sangat-saathi-tv-shots')));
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

// ---------- a backend and the app, both in temp folders ----------
const tmp = [];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
function startBackend() {
  const dir = mkdtempSync(join(tmpdir(), 'ss-tv-be-')); tmp.push(dir);
  const port = 5900 + Math.floor(Math.random() * 90);
  const srv = spawn(process.execPath, ['server.js'], { cwd: join(ROOT, 'backend'), env: { ...process.env, PORT: String(port), DATA_DIR: dir, ADMIN_PASSWORD: 'testpw' }, stdio: 'ignore' });
  return { srv, base: `http://localhost:${port}` };
}
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf', '.txt': 'text/plain' };
function serveDir(dir) {
  return new Promise((ok) => {
    const s = createServer((q, r) => {
      // Like the website's serve.js: a folder answers with its index.html.
      const p = decodeURIComponent(q.url.split('?')[0]);
      if (p === '/favicon.ico') { r.writeHead(204); return r.end(); } // the browser's own question; the website has this file at its root
      let f = resolve(join(dir, p));
      if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
      if (!f.startsWith(dir) || !existsSync(f) || !statSync(f).isFile()) { r.writeHead(404); return r.end(); }
      r.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f));
    }).listen(0, () => ok({ s, base: `http://localhost:${s.address().port}` }));
  });
}

let fail = false, count = 0;
const ok = (c, msg) => { count++; if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };
// OK on the "Before you start" notice is a native form submit: the page loads again with ?ack=1 and opens home.
// Runs action, waits for that load, and returns how many ?ack=1 loads it caused (one press should be exactly one).
async function afterOk(p, action) {
  let acks = 0;
  const seen = (r) => { if (r.isNavigationRequest() && /[?&]ack=1(&|$)/.test(r.url())) acks++; };
  p.on('request', seen);
  const first = p.waitForRequest((r) => r.isNavigationRequest() && /[?&]ack=1(&|$)/.test(r.url()), { timeout: 5000 });
  await action();
  await first;
  await p.waitForLoadState('load');
  await p.waitForFunction(() => window.__tv && window.__tv.screen === 'home', null, { timeout: 5000 });
  await wait(600); // a second submit, if one press ever made two, would have started by now
  p.off('request', seen);
  return acks;
}

(async () => {
  const pw = await loadPlaywright();
  mkdirSync(SHOTS, { recursive: true });
  const be = startBackend();
  const appDir = mkdtempSync(join(tmpdir(), 'ss-tv-app-')); tmp.push(appDir);
  execFileSync(process.execPath, [join(ROOT, 'tv', 'scripts', 'copy-app.js'), join(appDir, 'tv'), '--api', be.base], { stdio: 'inherit' });
  const web = await serveDir(appDir);
  await wait(1200);

  const browser = await pw.chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  const page = await ctx.newPage();
  const errors = []; let phase = 'online';
  page.on('pageerror', (e) => errors.push(`[${phase}] ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`[${phase}] ${m.text()}`); });
  const shot = (name) => page.screenshot({ path: join(SHOTS, `tv-${name}.png`) });
  const tv = (expr, arg) => page.evaluate(expr, arg);
  const screen = () => tv(() => window.__tv.screen);
  const focusedAct = () => tv(() => (document.activeElement && document.activeElement.getAttribute('data-act')) || '');
  // A remote key the PC keyboard does not have (colour and media keys), sent the way the TV sends it.
  const remote = (keyCode) => tv((k) => {
    const e = new KeyboardEvent('keydown', { bubbles: true, cancelable: true });
    Object.defineProperty(e, 'keyCode', { get: () => k }); Object.defineProperty(e, 'which', { get: () => k });
    document.dispatchEvent(e);
  }, keyCode);
  // Move the focus to a button with the arrow keys only. The shortest way there is worked out with the page's own
  // arrow rule (TVLogic.pickNext on the screen's buttons), then the keys are pressed one at a time, checking each move.
  async function focusTo(act) {
    for (let attempt = 0; attempt < 3; attempt++) {
      const path = await tv((a) => {
        const scr = document.getElementById(window.__tv.screen);
        const all = [...scr.querySelectorAll('.f')].filter((el) => !el.disabled && el.offsetParent !== null);
        const from = all.indexOf(document.activeElement), to = all.findIndex((el) => el.getAttribute('data-act') === a);
        if (to < 0) return null;
        if (from === to) return [];
        const rects = all.map((el) => { const r = el.getBoundingClientRect(); return { left: r.left, top: r.top, width: r.width, height: r.height }; });
        const keys = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' };
        const prev = new Map([[from, null]]), queue = [from];
        while (queue.length) {
          const i = queue.shift();
          if (i === to) break;
          for (const d of Object.keys(keys)) {
            const j = window.TVLogic.pickNext(rects, i, d);
            if (j >= 0 && !prev.has(j)) { prev.set(j, [i, keys[d]]); queue.push(j); }
          }
        }
        if (!prev.has(to)) return 'unreachable';
        const out = []; for (let k = to; prev.get(k); k = prev.get(k)[0]) out.unshift(prev.get(k)[1]);
        return out;
      }, act);
      if (path === null) throw new Error(`no button ${act}`);
      if (path === 'unreachable') throw new Error(`${act} cannot be reached with the arrows`);
      for (const key of path) await page.keyboard.press(key); // a scrolling list may move things: checked below
      if (await focusedAct() === act) return true;
    }
    throw new Error(`could not reach ${act} with the arrows (stuck on "${await focusedAct()}")`);
  }
  const flashes = () => tv(() => window.__tv.flashes.map((f) => ({ t: f.t, text: f.text })));
  const maxPerSecond = (ts) => { let best = 0, j = 0; ts = ts.slice().sort((a, b) => a - b); for (let i = 0; i < ts.length; i++) { while (ts[i] - ts[j] >= 1000) j++; best = Math.max(best, i - j + 1); } return best; };

  try {
    // ---------- first run ----------
    await page.goto(`${web.base}/tv/`);
    await page.waitForFunction(() => window.__tv && window.__tv.screen);
    ok(await screen() === 'warn' && await focusedAct() === 'warnOk', 'first run: the flashing warning shows, with OK focused');
    await wait(300); // the ring grows in over 120 ms
    const focusRing = await tv(() => getComputedStyle(document.activeElement).boxShadow);
    ok(/242, 177, 52/.test(focusRing), 'the focused button has a visible marigold focus ring');
    await shot('01-warning');
    await afterOk(page, () => page.keyboard.press('Enter'));
    ok(await screen() === 'home', 'OK on the warning opens the home screen');
    ok(await page.evaluate(() => location.search === '' && /(^|; )tv_ack=1(;|$)/.test(document.cookie)), 'after OK the address has no ?ack=1 and the tv_ack cookie is set');
    const code = await tv(() => window.__tv.code);
    ok(/^[A-Z2-9]{6}$/.test(code) && (await page.textContent('#code')).replace(' ', '') === code, `the TV code shows on screen (${code})`);
    await page.waitForFunction(() => /updated|Offline|Built-in/.test(document.getElementById('status').textContent));
    ok(/Lists updated/.test(await page.textContent('#status')), 'the TV fetched its lists from the backend');
    const tvLists = await tv(() => [...document.querySelectorAll('#listBox [data-act^="list:tv:"]')].length);
    ok(tvLists >= 5, `the TV's own lists are listed (${tvLists})`);
    await shot('02-home');

    // ---------- Send to TV from "the phone", then Refresh (yellow) ----------
    const send = (lines) => fetch(`${be.base}/api/tv/${code}/lists`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'From my phone', lines }) }).then((r) => r.json());
    const sent = await send(['First phone line', 'Second phone line', 'Third phone line']);
    await remote(405);
    await page.waitForFunction(() => document.querySelector('[data-act^="list:phone:"]'));
    ok(true, 'yellow (Refresh) picks up the list sent from the phone');
    await send(['Edited phone line one', 'Edited phone line two', 'Edited phone line three']); // edited copy, same name
    await focusTo('refresh'); await page.keyboard.press('Enter');
    await page.waitForFunction(() => /\(3\)/.test((document.querySelector('[data-act^="list:phone:"]') || {}).textContent || '') && /Lists updated/.test(document.getElementById('status').textContent));
    await shot('03-home-phone-list');

    // ---------- My affirmations: a list typed on the TV with the on-screen keyboard (arrows and OK only) ----------
    // The on-screen key that types ch on the keyboard page now showing (marks are drawn on a dotted circle).
    const findKey = (ch) => tv((c) => { for (const b of document.querySelectorAll('#kbRows [data-act^="k:"]')) if (b.textContent.replace('◌', '') === c) return b.getAttribute('data-act'); return null; }, ch);
    async function typeOn(text) {
      for (const ch of [...text]) {
        if (ch === ' ') { await focusTo('kbSpace'); await page.keyboard.press('Enter'); continue; }
        let k = await findKey(ch);
        if (!k) { await focusTo('kbShift'); await page.keyboard.press('Enter'); k = await findKey(ch); }
        if (!k) throw new Error(`no key for ${ch}`);
        await focusTo(k); await page.keyboard.press('Enter');
      }
    }
    const typed = () => page.textContent('#typeText');
    const own = async () => (await tv(() => window.__tv.settings())).ownLists;
    await focusTo('mine'); await page.keyboard.press('Enter');
    ok(await screen() === 'mine' && /No lists yet/.test(await page.textContent('#mineBox')), 'My affirmations opens, with no lists yet');
    ok((await page.textContent('#mineCode')).replace(' ', '') === code, 'it shows the TV code for Send to TV from the phone');
    await focusTo('newList'); await page.keyboard.press('Enter');
    ok(await screen() === 'type' && await focusedAct() === 'k:0.0', 'New list opens the on-screen keyboard, focus on the first key');
    await typeOn('Calm');
    ok(await typed() === 'Calm', `the name is typed with the arrows and OK (Shift for one capital): "${await typed()}"`);
    await shot('12-keyboard-en');
    await focusTo('kbSave'); await page.keyboard.press('Enter');
    ok(await screen() === 'edit' && await page.textContent('#editTitle') === 'Calm' && await focusedAct() === 'addLine', 'Save makes the list and opens it, ready to add');
    await page.keyboard.press('Enter');
    await typeOn('i am calm');
    await focusTo('kbSave'); await page.keyboard.press('Enter');
    // Punjabi on the same keyboard: EN -> हि -> ਪੰ
    await page.keyboard.press('Enter'); // focus is back on Add an affirmation
    await focusTo('kbLang'); await page.keyboard.press('Enter'); await page.keyboard.press('Enter');
    ok(/Punjabi/.test(await page.textContent('#typeLang')), 'the language button changes the keyboard to Punjabi');
    await typeOn('ਮਨ');
    ok(await typed() === 'ਮਨ', 'Punjabi letters type from the keyboard');
    await shot('13-keyboard-pa');
    await focusTo('kbSave'); await page.keyboard.press('Enter');
    // A USB keyboard on the TV types straight in.
    await focusTo('addLine'); await page.keyboard.press('Enter');
    await page.keyboard.type('I breathe slowly');
    ok(await typed() === 'I breathe slowly', 'a USB keyboard types straight into the text (Space too)');
    await focusTo('kbSave'); await page.keyboard.press('Enter');
    let mine = (await own())[0];
    ok(mine && mine.name === 'Calm' && JSON.stringify(mine.lines) === JSON.stringify(['i am calm', 'ਮਨ', 'I breathe slowly']), 'three affirmations added and kept on the TV');
    // Edit
    await focusTo('line:0'); await page.keyboard.press('Enter');
    ok(await typed() === 'i am calm', 'choosing an affirmation opens it for editing');
    await focusTo('kbClear'); await page.keyboard.press('Enter');
    await page.keyboard.type('I am calm');
    await focusTo('kbSave'); await page.keyboard.press('Enter');
    // Reorder: first down, then the last up
    await focusTo('down:0'); await page.keyboard.press('Enter');
    await focusTo('up:2'); await page.keyboard.press('Enter');
    mine = (await own())[0];
    ok(JSON.stringify(mine.lines) === JSON.stringify(['ਮਨ', 'I breathe slowly', 'I am calm']), `edit and reorder with Up and Down (${mine.lines.join(' / ')})`);
    // Delete needs a second OK
    await focusTo('del:0'); await page.keyboard.press('Enter');
    ok((await own())[0].lines.length === 3 && /again/.test(await page.textContent('[data-act="del:0"]')), 'Delete asks for a second OK');
    await page.keyboard.press('Enter');
    ok(JSON.stringify((await own())[0].lines) === JSON.stringify(['I breathe slowly', 'I am calm']), 'the second OK deletes it');
    // Gurbani is refused with a plain message
    await focusTo('addLine'); await page.keyboard.press('Enter');
    await page.keyboard.type('Waheguru');
    await focusTo('kbSave'); await page.keyboard.press('Enter');
    ok(await screen() === 'type' && /Gurbani/.test(await page.textContent('#typeStatus')) && (await own())[0].lines.length === 2, 'a line that looks like Gurbani is refused, with a plain message');
    await page.keyboard.press('Escape');
    ok(await screen() === 'edit', 'Back on the keyboard cancels');
    await shot('14-edit-list');
    await page.keyboard.press('Escape');
    ok(await screen() === 'mine', 'Back on the list goes to My affirmations');
    await page.keyboard.press('Escape');
    const mineId = mine.id;
    ok(await screen() === 'home' && !!(await page.$(`[data-act="list:mine:${mineId}"]`)) && /My affirmations/.test(await page.textContent('#listBox .group')), 'the list shows first on the home screen, under My affirmations');

    // ---------- Send to TV from the phone, then copied into My affirmations to change it on the TV ----------
    await focusTo(`list:phone:${sent.id}`); await page.keyboard.press('Enter');
    await focusTo('mine'); await page.keyboard.press('Enter');
    ok(/From my phone/.test(await page.textContent('#copyBtn')), 'My affirmations offers to copy the list sent from the phone');
    await focusTo('copyList'); await page.keyboard.press('Enter');
    const copied = (await own())[1];
    ok(await screen() === 'edit' && copied && copied.name === 'From my phone' && copied.lines.length === 3 && /^Edited phone line/.test(copied.lines[0]), 'the phone list is copied into My affirmations, to change on the TV');
    await page.keyboard.press('Escape'); await page.keyboard.press('Escape');

    // ---------- choose with the arrows and OK: the list and the timer, then Size, Visibility, Speed and Sound ----------
    await focusTo(`list:phone:${sent.id}`); await page.keyboard.press('Enter');
    await focusTo('timer:5'); await page.keyboard.press('Enter');
    ok((await page.$$('#home .btn.sel')).length === 2, 'the list and the timer are marked as selected');
    let st = await tv(() => window.__tv.settings());
    ok(st.mode === 'silent' && st.size === 3.5 && st.vis === 0.25 && st.speed === 'normal', 'the defaults: Silent, 3.5% high, 25% visible, Normal speed');
    ok(/3\.5% high, 25% visible, Normal/.test(await page.textContent('#lookSummary')) && /Sound: Silent/.test(await page.textContent('#lookSummary')), 'the home screen sums up how the words look and sound');
    await focusTo('look'); await page.keyboard.press('Enter');
    ok(await screen() === 'look' && await focusedAct() === 'closeLook', 'Size, visibility, speed and sound opens, with Done focused');
    ok(/only while this page is open/.test(await page.textContent('#soundLimit')) && /cannot be mixed into another app/.test(await page.textContent('#soundLimit')), 'the settings screen says sound plays only while the page is open and cannot be mixed into another app');
    ok(/cannot show anything over another app/.test(await page.textContent('#overlayNote')) && await page.isHidden('#overlayBox'), 'it says a web page cannot show anything over another app (no overlay controls on the web)');
    ok(await page.isHidden('#voiceBox'), 'Silent: no voice settings shown');
    await focusTo('size:1'); await page.keyboard.press('Enter');
    ok((await tv(() => window.__tv.settings())).size === 4 && /4% of the screen height/.test(await page.textContent('#sizeVal')), 'Larger: 4%');
    await focusTo('size:-1'); await page.keyboard.press('Enter'); await page.keyboard.press('Enter');
    ok((await tv(() => window.__tv.settings())).size === 3, 'Smaller twice: 3%');
    await focusTo('size:1'); await page.keyboard.press('Enter');
    await focusTo('vis:-1'); await page.keyboard.press('Enter');
    ok((await tv(() => window.__tv.settings())).vis === 0.2 && /20% visible/.test(await page.textContent('#visVal')), 'Fainter: 20%');
    await focusTo('vis:1'); await page.keyboard.press('Enter');
    const pv = await tv(() => { const w = document.getElementById('previewWord'); return { px: parseFloat(w.style.fontSize), o: Number(w.style.opacity) }; });
    ok(pv.px === Math.round(3.5 * 10.8) && pv.o === 0.25, `the preview shows the chosen size and visibility (${pv.px}px, ${pv.o})`);
    await focusTo('speed:quick'); await page.keyboard.press('Enter');
    await shot('15-look-settings');
    await focusTo('closeLook'); await page.keyboard.press('Enter');
    st = await tv(() => window.__tv.settings());
    ok(await screen() === 'home' && st.listKey === `phone:${sent.id}` && st.speed === 'quick' && st.minutes === 5 && st.size === 3.5 && st.vis === 0.25, 'list, timer, size, visibility and speed chosen with keys only');

    // ---------- a session: small, faint words, one at a time, in changing places, silent ----------
    await tv(() => {
      window.__spoken = 0; window.__audio = 0;
      if (window.speechSynthesis) window.speechSynthesis.speak = function () { window.__spoken++; };
      const AC = window.AudioContext; window.AudioContext = function () { window.__audio++; return new AC(); };
      window.TVLogic.SPEEDS.quick = 2500; // the real Quick is 4.5 s; quicker here so the test sees enough words
    });
    await focusTo('start'); await page.keyboard.press('Enter');
    ok(await screen() === 'session' && await focusedAct() === 'pause', 'Start opens the session with Pause focused');
    const ops = []; // [time, opacity] samples
    for (let i = 0; i < 80; i++) { ops.push(await tv(() => [performance.now(), Number(document.getElementById('word').style.opacity || 0)])); await wait(40); }
    await page.waitForFunction(() => Number(document.getElementById('word').style.opacity) > 0.2);
    await shot('04-session-word');
    await wait(6000);
    let f = await flashes();
    const places = await tv(() => window.__tv.flashes.map((x) => x.cell));
    ok(f.length >= 4, `words keep coming over time (${f.length} in about 9 s)`);
    ok(f.every((x) => /^Edited phone line/.test(x.text)), 'the words shown are the edited text sent from the phone');
    ok(maxPerSecond(f.map((x) => x.t)) <= 3, `never more than 3 words a second (${maxPerSecond(f.map((x) => x.t))})`);
    ok(places.every((c, i) => i === 0 || c !== places[i - 1]) && new Set(places).size >= Math.min(4, places.length), `a new place for every word (${places.join(', ')})`);
    // A hard cut would show only "off" and "on". A soft fade spends much of its time in between.
    const top = Math.max(...ops.map((o) => o[1]));
    const between = ops.filter((o) => o[1] > 0.01 && o[1] < 0.24).length / ops.filter((o) => o[1] > 0.01).length;
    ok(top > 0.2 && top <= 0.2501, `faint: the words reach the chosen 25% and never more (${top})`);
    ok(between >= 0.25, `words fade in and out softly (${Math.round(between * 100)}% of the visible samples part-way)`);
    const wb = await tv(() => { const w = document.getElementById('word'), r = w.getBoundingClientRect(); return { px: parseFloat(getComputedStyle(w).fontSize), l: r.left, r: r.right, t: r.top, b: r.bottom, iw: innerWidth, ih: innerHeight }; });
    ok(wb.px === 38, `small: 3.5% of the screen height (${wb.px}px at 1080p)`);
    ok(wb.l >= 0 && wb.r <= wb.iw && wb.t >= 0 && wb.b <= wb.ih, 'the word is fully on screen');
    ok(await tv(() => getComputedStyle(document.getElementById('session')).backgroundColor) === 'rgb(0, 0, 0)', 'the words sit on black (OLED safe)');
    const snd = await tv(() => ({ s: window.__tv.sound, spoken: window.__spoken, audio: window.__audio }));
    ok(snd.s && snd.s.silent === true && snd.spoken === 0 && snd.audio === 0, 'Silent stays silent: no speech and no audio started');
    ok(/left/.test(await page.textContent('#bar')), 'the time left is shown');

    // ---------- pause and resume ----------
    await page.keyboard.press('Enter');
    ok(await tv(() => window.__tv.paused) === true && await page.isVisible('#paused'), 'OK on Pause pauses');
    const before = (await flashes()).length;
    await wait(3000);
    ok((await flashes()).length === before, 'no new words while paused');
    ok(Number(await tv(() => document.getElementById('word').style.opacity)) === 0, 'the word fades away while paused');
    await shot('05-paused');
    await page.keyboard.press('Enter');
    const resumed = [];
    for (let i = 0; i < 6; i++) { resumed.push(Number(await tv(() => document.getElementById('word').style.opacity || 0))); await wait(20); }
    ok(resumed.every((o) => o < 0.2), 'on resume the old word does not jump back');
    await wait(3000);
    ok(await tv(() => window.__tv.paused) === false && (await flashes()).length > before, 'OK again resumes');
    // ---------- stop: Back ----------
    await page.keyboard.press('Escape');
    ok(await screen() === 'home', 'Back stops at once and goes home');

    // ---------- the 3-per-second cap with a speed forced far too fast ----------
    await tv(() => { window.TVLogic.SPEEDS.quick = 20; });
    await remote(404); // green = Start
    ok(await screen() === 'session', 'green starts a session');
    await wait(4000);
    f = await flashes();
    ok(f.length >= 6 && maxPerSecond(f.map((x) => x.t)) <= 3, `even forced to a word every 20 ms, at most 3 a second (${maxPerSecond(f.map((x) => x.t))}, ${f.length} in 4 s)`);
    await remote(403); // red = Stop
    ok(await screen() === 'home', 'red stops at once');
    await tv(() => { window.TVLogic.SPEEDS.quick = 2500; });
    await remote(404); await wait(500); await remote(413); // the Stop media key
    ok(await screen() === 'home', 'the Stop key stops too');

    // ---------- my own list plays ----------
    await focusTo(`list:mine:${mineId}`); await page.keyboard.press('Enter');
    await focusTo('start'); await page.keyboard.press('Enter');
    await page.waitForFunction(() => window.__tv.flashes.length >= 1);
    ok((await flashes()).every((x) => ['I breathe slowly', 'I am calm'].includes(x.text)), 'a list made on the TV plays');
    await page.keyboard.press('Escape');

    // ---------- Quiet voice: optional, starts very low ----------
    await focusTo('look'); await page.keyboard.press('Enter');
    await focusTo('mode:voice'); await page.keyboard.press('Enter');
    ok((await tv(() => window.__tv.settings())).mode === 'voice' && await page.isVisible('#voiceBox'), 'Quiet voice chosen; its volume shows');
    ok(await page.textContent('#voiceVal') === '5%' && (await page.textContent('#toneBtn')) === 'Soft tone: off', 'the voice volume starts very low (5%) and the soft tone is off');
    await focusTo('voice:-1'); await page.keyboard.press('Enter'); await page.keyboard.press('Enter');
    ok(await page.textContent('#voiceVal') === '2%', 'Quieter stops at 2%');
    for (let i = 0; i < 12; i++) { await focusTo('voice:1'); await page.keyboard.press('Enter'); }
    ok(await page.textContent('#voiceVal') === '35%', 'Louder stops at 35%');
    await focusTo('voice:-1'); for (let i = 0; i < 12; i++) await page.keyboard.press('Enter');
    await focusTo('voice:1'); await page.keyboard.press('Enter');
    ok(await page.textContent('#voiceVal') === '5%', 'back to 5%');
    await shot('07-quiet-voice');
    await focusTo('closeLook'); await page.keyboard.press('Enter');
    await focusTo('start'); await page.keyboard.press('Enter');
    await page.waitForFunction(() => window.__tv.sound && !window.__tv.sound.silent); // this session's answer, not the silent one's before it: without a voice the TV needs 1.5 seconds to say so
    const sound = await tv(() => window.__tv.sound);
    const note = await page.textContent('#soundNote');
    ok((sound.speech && sound.voice === 0.05 && sound.bed === 0) || /cannot read the words aloud/.test(note), `Quiet voice: low, no tone, or the TV says plainly it cannot read aloud ("${note || 'voice at ' + sound.voice}")`);
    await wait(1200);
    ok((await flashes()).length >= 1, 'the words keep showing whatever the sound');
    await page.keyboard.press('Escape');
    await focusTo('look'); await page.keyboard.press('Enter');
    await focusTo('mode:silent'); await page.keyboard.press('Enter');
    await focusTo('closeLook'); await page.keyboard.press('Enter');
    ok((await tv(() => window.__tv.settings())).mode === 'silent', 'back to Silent');

    // ---------- reload: my lists and settings are kept on the TV ----------
    await page.reload();
    await page.waitForFunction(() => window.__tv && window.__tv.screen === 'home');
    ok((await own()).length === 2 && (await own())[0].lines.length === 2, 'after a reload, My affirmations are still on the TV');

    // ---------- running all day ----------
    await focusTo('continuous'); await page.keyboard.press('Enter');
    ok((await tv(() => window.__tv.settings())).continuous === true && /Runs until you press Stop/.test(await page.textContent('#contNote')), 'Run continuously is chosen, with a note that Back or red stops it');
    await remote(406);
    await focusTo('sleep:1'); await page.keyboard.press('Enter');
    await focusTo('nightDim'); await page.keyboard.press('Enter');
    const allDay = await tv(() => window.__tv.settings());
    ok(allDay.sleepHours === 1 && allDay.nightDim === true, 'Settings: sleep timer 1 hour and the night dim, with keys only');
    ok(await page.isHidden('#autoBtn') && /cannot open by itself/.test(await page.textContent('#autoAbout')), 'a web TV says plainly it cannot start by itself');
    await shot('12-settings-all-day');
    await page.keyboard.press('Escape');
    await focusTo('start'); await page.keyboard.press('Enter');
    ok(/Runs continuously, sleep timer ends at \d+:\d\d/.test(await page.textContent('#left')), 'a continuous session shows when its sleep timer ends');
    ok((await tv(() => window.__tv.settings())).running !== null, 'it is saved, so it can carry on');
    const asksAtStart = await tv(() => window.__tv.wakeAsks);
    await wait(10600);
    ok(await tv(() => document.getElementById('bar').className) === 'gone', 'the bar is gone after 10 seconds (nothing stays lit in one place)');
    await page.keyboard.press('ArrowLeft');
    ok(await tv(() => document.getElementById('bar').className) === '', 'any key brings the bar back');
    // Headless Chromium refuses the lock (the page is never "visible"); a TV browser grants it. Asked for, once.
    const wl = await tv(() => [window.__tv.wakeAsks, window.__tv.wakeLocks]);
    ok(asksAtStart >= 1 && wl[0] === asksAtStart, `the screen wake lock is asked for, and a refusal is not asked again and again (${wl[0]} asks in this page, ${wl[1]} granted here)`);
    // A reload (or a crash) carries on.
    await page.reload();
    await page.waitForFunction(() => window.__tv && window.__tv.screen === 'session');
    ok(await tv(() => window.__tv.startup) === 'resume', 'after a reload the continuous session carries on by itself');
    // The words are not tied to the network: they keep coming with the backend unreachable.
    await ctx.setOffline(true);
    await wait(5000);
    ok((await flashes()).length >= 1, 'with the network gone, the words keep coming');
    await ctx.setOffline(false);
    // The sleep timer: end it 5 s from now and reload.
    // (Written as the page unloads, so a save from the page, such as a list refresh started when the network came back,
    // cannot write over it in between.)
    await Promise.all([page.waitForNavigation(), tv(() => { const end = Date.now() + 5000; window.addEventListener('pagehide', () => { const k = 'sangat-saathi-tv:v1'; const s = JSON.parse(localStorage.getItem(k)); s.running.sleepUntil = end; localStorage.setItem(k, JSON.stringify(s)); }); location.reload(); })]);
    await page.waitForFunction(() => window.__tv && /session|slept/.test(window.__tv.screen));
    ok(await tv(() => window.__tv.screen) === 'session', 'it carries on until the sleep timer ends');
    await page.waitForFunction(() => window.__tv.screen === 'slept', null, { timeout: 15000 });
    ok(await tv(() => getComputedStyle(document.getElementById('slept')).backgroundColor) === 'rgb(0, 0, 0)' && (await tv(() => window.__tv.settings())).running === null,
      'when the sleep timer ends the words stop, a faint note shows on black, and nothing starts again by itself');
    await shot('13-slept');
    await page.keyboard.press('Enter');
    ok(await screen() === 'home', 'OK on the note goes home');
    await focusTo('start'); await page.keyboard.press('Enter');
    await remote(403);
    ok(await screen() === 'home' && (await tv(() => window.__tv.settings())).running === null, 'red stops a continuous session, for good');
    await focusTo('timer:5'); await page.keyboard.press('Enter');

    // ---------- settings (blue), and deleting this TV's lists ----------
    await remote(406);
    ok(await screen() === 'settings', 'blue opens Settings');
    ok((await page.textContent('#apiShown')) === be.base && (await page.textContent('#codeShown')).replace(' ', '') === code, 'Settings shows the server address and the TV code');
    await shot('08-settings');
    await focusTo('deleteMine'); await page.keyboard.press('Enter');
    ok(/again/.test(await page.textContent('#deleteBtn')), 'deleting asks for a second OK');
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => /Deleted|could not/.test(document.getElementById('setStatus').textContent));
    const left = await fetch(`${be.base}/api/tv/${code}/lists`).then((r) => r.json());
    ok(left.lists.length === 0, "the TV's lists are deleted from the server");
    await page.keyboard.press('Escape');
    ok(await screen() === 'home' && !(await page.$('[data-act^="list:phone:"]')), 'Back closes Settings; the phone list is gone from the TV too');

    // ---------- Back on home exits ----------
    await page.keyboard.press('Escape');
    ok(await tv(() => window.__tv.exitRequested) === true, 'Back on the home screen asks to exit the app');

    // ---------- the warning's OK button, with every input a TV browser sends (each on a fresh TV) ----------
    // Tab and Enter only, no mouse, on /tv exactly as typed into the TV's browser.
    async function freshTv(name, opts = {}) {
      const c = await browser.newContext({ viewport: { width: 1920, height: 1080 }, ...opts });
      const p = await c.newPage();
      p.on('pageerror', (e) => errors.push(`[${name}] ${e.message}`));
      p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(`[${name}] ${m.text()}`); });
      // Opened as /tv (no ending slash), the browser asks for style.css and js/ at the site root once before the page
      // moves itself to /tv/; those 404s are expected. Any other failed request is an error.
      let early = true; p.on('framenavigated', (f) => { if (f === p.mainFrame() && /\/tv\/$/.test(new URL(f.url()).pathname)) early = false; });
      p.on('response', (r) => { if (r.status() >= 400 && !(early && /^\/(style\.|js\/|data\/)/.test(new URL(r.url()).pathname))) errors.push(`[${name}] ${r.status()} ${r.url()}`); });
      await p.goto(`${web.base}/tv`);
      await p.waitForFunction(() => window.__tv && window.__tv.screen === 'warn');
      return { c, p, scr: () => p.evaluate(() => window.__tv.screen), act: () => p.evaluate(() => (document.activeElement && document.activeElement.getAttribute('data-act')) || '') };
    }
    for (const [w, h] of [[1280, 720], [1920, 1080]]) {
      const t = await freshTv(`tab-enter-${w}`, { viewport: { width: w, height: h } });
      const at = `${w}x${h}`;
      const tabTo = async (want) => {
        for (let i = 0; i < 160; i++) { const a = await t.act(); if (typeof want === 'function' ? want(a) : a === want) return a; await t.p.keyboard.press('Tab'); }
        throw new Error(`${at}: Tab never reached ${want}`);
      };
      const press = async (want) => { const a = await tabTo(want); await t.p.keyboard.press('Enter'); return a; };
      // Everything on a screen fits: no page scroll sideways, and the screen's card is inside the TV's picture.
      const fits = (id) => t.p.evaluate((s) => {
        const c = document.querySelector(`#${s} .card`) || document.getElementById(s), r = c.getBoundingClientRect();
        return document.documentElement.scrollWidth <= innerWidth && r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight + 1;
      }, id);
      ok(await t.p.evaluate(() => { const b = document.querySelector('[data-act="warnOk"]'); return b.tabIndex === 0 && b.hasAttribute('autofocus') && document.activeElement === b; }),
        `${at}: the warning's OK button has tabindex 0 and autofocus, and holds the focus when the page opens`);
      ok(/Before you start/.test(await t.p.textContent('#warn')) && /seizure/.test(await t.p.textContent('#warn')) && /red/.test(await t.p.textContent('#warn')) && /small, faint words/.test(await t.p.textContent('#warn')), `${at}: the safety warning text is all there`);
      for (let i = 0; i < 3; i++) await t.p.keyboard.press('Tab');
      await t.p.keyboard.press('Shift+Tab');
      ok(await t.scr() === 'warn' && await t.act() === 'warnOk', `${at}: Tab and Shift+Tab keep the focus on OK (it never leaves the page)`);
      await wait(200);
      ok(/242, 177, 52/.test(await t.p.evaluate(() => getComputedStyle(document.activeElement).boxShadow)), `${at}: the focus ring on OK is visible after Tab`);
      await afterOk(t.p, () => t.p.keyboard.press('Enter'));
      ok(await t.scr() === 'home' && await t.act() === 'start', `${at}: Tab then Enter closes the warning and opens the affirmation screen, with Start focused`);
      ok(await fits('home'), `${at}: the home screen fits`);
      await t.p.screenshot({ path: join(SHOTS, `tv-20-home-${at}.png`) });
      // My affirmations: a new list, typed with Tab and Enter on the on-screen keyboard.
      await press('mine');
      ok(await t.scr() === 'mine' && await fits('mine'), `${at}: My affirmations opens and fits`);
      await press('newList');
      ok(await t.scr() === 'type' && await fits('type'), `${at}: the on-screen keyboard opens and fits`);
      await t.p.screenshot({ path: join(SHOTS, `tv-21-keyboard-${at}.png`) });
      await press('k:0.1'); await press('k:0.2'); // w, e
      ok(await t.p.textContent('#typeText') === 'we', `${at}: keys typed with Tab and Enter`);
      await press('kbSave');
      ok(await t.scr() === 'edit' && await fits('edit'), `${at}: the list is made and its editor fits`);
      await press('addLine');
      for (const k of ['k:1.0', 'k:1.1', 'k:1.2']) await press(k); // a, s, d
      await press('kbSave');
      ok(JSON.stringify((await t.p.evaluate(() => window.__tv.settings())).ownLists.map((l) => [l.name, l.lines])) === JSON.stringify([['we', ['asd']]]), `${at}: the list and its affirmation are saved on the TV`);
      await t.p.screenshot({ path: join(SHOTS, `tv-22-edit-${at}.png`) });
      await press('closeEdit'); await press('closeMine');
      // Size and Visibility, one step up each.
      await press('look');
      ok(await t.scr() === 'look' && await fits('look'), `${at}: Size, visibility, speed and sound opens and fits`);
      await press('size:1'); await press('vis:1');
      await t.p.screenshot({ path: join(SHOTS, `tv-23-look-${at}.png`) });
      await press('closeLook');
      await press((a) => a.indexOf('list:mine:') === 0);
      await press('start');
      ok(await t.scr() === 'session' && await t.act() === 'pause', `${at}: Tab to Start and Enter starts the affirmations`);
      await t.p.waitForFunction(() => Number(document.getElementById('word').style.opacity) > 0.3, null, { timeout: 5000 });
      const wd = await t.p.evaluate(() => { const e = document.getElementById('word'), r = e.getBoundingClientRect(); return { px: parseFloat(getComputedStyle(e).fontSize), o: Number(e.style.opacity), text: e.textContent, in: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight }; });
      ok(wd.text === 'asd' && wd.px === Math.round(4 * h / 100) && wd.o <= 0.3501 && wd.in, `${at}: the word typed on the TV shows at 4% of the height (${wd.px}px), at most 35% visible (${wd.o}), fully on screen`);
      await t.p.screenshot({ path: join(SHOTS, `tv-24-session-${at}.png`) });
      await t.p.keyboard.press('Tab');
      ok(await t.act() === 'stop', `${at}: Tab reaches Stop during a session`);
      await t.p.keyboard.press('Enter');
      ok(await t.scr() === 'home', `${at}: Enter on Stop stops the session`);
      await t.c.close();
    }
    // Every other way OK can arrive. send: what the TV sends, run in the page after it opened.
    const sends = [
      ['Space', (p) => p.keyboard.press('Space')],
      ['the webOS OK key as keyCode 13 only (no key name)', (p) => p.evaluate(() => { const e = new KeyboardEvent('keydown', { bubbles: true, cancelable: true }); Object.defineProperty(e, 'keyCode', { get: () => 13 }); document.activeElement.dispatchEvent(e); })],
      ['keyCode 0 with the key named Accept', (p) => p.evaluate(() => document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Accept', bubbles: true, cancelable: true })))],
      ['only a keyup for Enter (no keydown)', async (p) => { await wait(1100); await p.evaluate(() => document.activeElement.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', keyCode: 13, bubbles: true, cancelable: true }))); }],
      ['only a keypress for Enter (no keydown)', async (p) => { await wait(1100); await p.evaluate(() => document.activeElement.dispatchEvent(new KeyboardEvent('keypress', { key: 'Enter', keyCode: 13, charCode: 13, bubbles: true, cancelable: true }))); }],
      ['a click only (the Magic Remote pointer)', (p) => p.evaluate(() => document.querySelector('[data-act="warnOk"]').dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })))],
      ['a real mouse click', (p) => p.click('[data-act="warnOk"]')],
      ['pointerdown then pointerup only', (p) => p.evaluate(() => { const b = document.querySelector('[data-act="warnOk"]'); for (const t of ['pointerdown', 'pointerup']) b.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true })); })],
      ['touchstart then touchend only', (p) => p.evaluate(() => { const b = document.querySelector('[data-act="warnOk"]'); for (const t of ['touchstart', 'touchend']) b.dispatchEvent(new Event(t, { bubbles: true, cancelable: true })); })],
      ['a tap on a touch screen', (p) => p.tap('[data-act="warnOk"]'), { hasTouch: true }]
    ];
    for (const [name, send, opts] of sends) {
      const t = await freshTv(name, opts);
      const presses = await afterOk(t.p, () => send(t.p));
      ok(await t.scr() === 'home' && presses === 1, `OK on the warning works with ${name} (sent the form ${presses} time${presses === 1 ? '' : 's'})`);
      await t.c.close();
    }
    {
      // The key that opened /tv in the browser must not skip the warning: a lone keyup straight after loading is ignored.
      const t = await freshTv('early-keyup');
      await t.p.evaluate(() => document.activeElement.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', keyCode: 13, bubbles: true, cancelable: true })));
      await wait(700);
      ok(await t.scr() === 'warn', 'a lone Enter keyup in the first second (the key that opened the page) does not skip the warning');
      // Focus that drifts to the page body comes back to OK.
      await t.p.evaluate(() => document.activeElement.blur());
      await wait(100);
      ok(await t.act() === 'warnOk', 'if the focus is lost, it comes back to OK');
      // Back on the warning still leaves (no way round the warning), and the red button stops a session later on.
      await t.p.keyboard.press('Escape');
      ok(await t.p.evaluate(() => window.__tv.exitRequested) === true && await t.scr() === 'warn', 'Back on the warning asks to leave, never skips it');
      await t.c.close();
    }
    {
      // Every button on every screen reacts to a click as well as Enter, and Enter + its echo click is one press.
      const t = await freshTv('all-screens');
      await afterOk(t.p, () => t.p.keyboard.press('Enter'));
      await t.p.evaluate(() => document.querySelector('[data-act="settings"]').dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })));
      ok(await t.scr() === 'settings', 'a click on Settings opens Settings');
      await t.p.evaluate(() => { const e = new KeyboardEvent('keydown', { key: 'Enter', keyCode: 13, bubbles: true, cancelable: true }); const b = document.querySelector('[data-act="deleteMine"]'); b.focus(); b.dispatchEvent(e); b.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); });
      ok(/again/.test(await t.p.textContent('#deleteBtn')), 'Enter followed by the browser\'s own click on the same button counts once (Delete still asks for a second OK)');
      await t.p.keyboard.press('Escape');
      await t.p.evaluate(() => document.querySelector('[data-act="start"]').dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })));
      ok(await t.scr() === 'session', 'a click on Start starts a session');
      await t.p.evaluate(() => { const e = new KeyboardEvent('keydown', { bubbles: true, cancelable: true }); Object.defineProperty(e, 'keyCode', { get: () => 403 }); document.dispatchEvent(e); });
      ok(await t.scr() === 'home', 'the red button still stops a session at once');
      const listOk = await t.p.evaluate(() => { const b = document.querySelectorAll('#listBox .f')[1]; if (!b) return false; b.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); return document.querySelectorAll('#listBox .f')[1].classList.contains('sel'); });
      ok(listOk, 'a click on a list item chooses it');
      await t.c.close();
    }

    // ---------- offline: the backend is gone, the TV keeps working ----------
    await send(['Offline line one', 'Offline line two']).catch(() => null);
    await remote(405);
    await page.waitForFunction(() => document.querySelector('[data-act^="list:phone:"]'));
    be.srv.kill(); await wait(500);
    phase = 'offline';
    await page.reload();
    await page.waitForFunction(() => /Offline/.test(document.getElementById('status').textContent));
    ok(await screen() === 'home' && !!(await page.$('[data-act^="list:phone:"]')) && (await page.$$('[data-act^="list:tv:"]')).length >= 5, 'offline: the lists saved on the TV are still there');
    await shot('09-offline');
    await focusTo('start'); await page.keyboard.press('Enter'); await wait(1500);
    ok((await flashes()).length >= 1, 'offline: a session still plays');
    await page.keyboard.press('Escape');

    // ---------- the shared link without the ending slash still loads everything ----------
    const p2 = await ctx.browser().newPage({ viewport: { width: 1920, height: 1080 } });
    p2.on('pageerror', (e) => errors.push(`[noslash] ${e.message}`));
    await p2.goto(`${web.base}/tv`);
    await p2.waitForFunction(() => window.__tv && window.__tv.screen);
    ok(/\/tv\/$/.test(new URL(p2.url()).pathname) && await p2.evaluate(() => getComputedStyle(document.body).backgroundColor) === 'rgb(18, 48, 63)', '/tv (no ending slash) opens the app with its styles');
    await p2.close();

    // ---------- 4K ----------
    const p4 = await ctx.browser().newPage({ viewport: { width: 3840, height: 2160 } });
    p4.on('pageerror', (e) => errors.push(`[4k] ${e.message}`));
    await p4.goto(`${web.base}/tv/`);
    await p4.waitForFunction(() => window.__tv && window.__tv.screen);
    const rem = await p4.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));
    ok(Math.abs(rem - 48) < 1, `at 4K everything scales up (1rem = ${rem}px)`);
    await p4.screenshot({ path: join(SHOTS, 'tv-10-warning-4k.png') });
    await p4.close();

    const real = errors.filter((e) => !(e.startsWith('[offline]') && /Failed to load resource|ERR_CONNECTION_REFUSED/.test(e)));
    ok(real.length === 0, `no console errors${real.length ? ': ' + real.join(' | ') : ''}`);
  } catch (e) {
    console.error(e); fail = true;
    await shot('99-failure').catch(() => {});
  } finally {
    await browser.close();
    web.s.close(); be.srv.kill();
    for (const d of tmp) rmSync(d, { recursive: true, force: true });
  }
  console.log(`\n${count} TV browser checks, screenshots in ${SHOTS}`);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
