#!/usr/bin/env node
// Browser test for the TV app, with the remote's keys only (no mouse): headless Chromium at 1920x1080 (and 4K once),
// against a real backend in a temp folder, so Send to TV, Refresh, offline use and deleting are all exercised.
// Checks: first-run warning, focus moves, list/mode/speed/timer, flashes over time, the 3-per-second cap (also with a
// speed forced far too fast), soft fades, pause, stop (Back, red, Stop key), Silent's confirmation and sound note,
// settings, exit, offline cache, and no console errors. Screenshots go to C:\SGGS_Work\audit\after\ (TV_SHOTS_DIR).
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
      let f = resolve(join(dir, p));
      if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
      if (!f.startsWith(dir) || !existsSync(f) || !statSync(f).isFile()) { r.writeHead(404); return r.end(); }
      r.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f));
    }).listen(0, () => ok({ s, base: `http://localhost:${s.address().port}` }));
  });
}

let fail = false, count = 0;
const ok = (c, msg) => { count++; if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };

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
  // Move the focus to a button with the arrow keys only, one press at a time, towards where it is on screen.
  async function focusTo(act) {
    for (let i = 0; i < 40; i++) {
      const s = await tv((a) => {
        const t = document.querySelector(`[data-act="${a}"]`), f = document.activeElement;
        if (!t || !f) return null;
        const tr = t.getBoundingClientRect(), fr = f.getBoundingClientRect();
        return { done: t === f, dx: (tr.left + tr.width / 2) - (fr.left + fr.width / 2), dy: (tr.top + tr.height / 2) - (fr.top + fr.height / 2) };
      }, act);
      if (!s) throw new Error(`no button ${act}`);
      if (s.done) return true;
      // Try the bigger way first; if the focus does not move (an edge, or a wide button), try the other way.
      const h = Math.abs(s.dx) > 30 ? (s.dx > 0 ? 'ArrowRight' : 'ArrowLeft') : null, v = Math.abs(s.dy) > 20 ? (s.dy > 0 ? 'ArrowDown' : 'ArrowUp') : null;
      const order = Math.abs(s.dx) > Math.abs(s.dy) ? [h, v] : [v, h];
      for (const key of order.filter(Boolean)) {
        const was = await focusedAct();
        await page.keyboard.press(key);
        if (await focusedAct() !== was) break;
      }
    }
    throw new Error(`could not reach ${act} with the arrows`);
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
    await page.keyboard.press('Enter');
    ok(await screen() === 'home', 'OK on the warning opens the home screen');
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

    // ---------- choose with the arrows and OK ----------
    await focusTo(`list:phone:${sent.id}`); await page.keyboard.press('Enter');
    await focusTo('speed:quick'); await page.keyboard.press('Enter');
    await focusTo('timer:5'); await page.keyboard.press('Enter');
    await focusTo('mode:whisper'); await page.keyboard.press('Enter');
    const st = await tv(() => window.__tv.settings());
    ok(st.listKey === `phone:${sent.id}` && st.speed === 'quick' && st.minutes === 5 && st.mode === 'whisper', 'list, speed, timer and mode chosen with keys only');
    ok((await page.$$('#home .btn.sel')).length === 4, 'the four choices are marked as selected');

    // ---------- a session: flashes over time ----------
    await focusTo('start'); await page.keyboard.press('Enter');
    ok(await screen() === 'session' && await focusedAct() === 'pause', 'Start opens the session with Pause focused');
    const ops = []; // [time, opacity] samples
    for (let i = 0; i < 70; i++) { ops.push(await tv(() => [performance.now(), Number(document.getElementById('word').style.opacity || 0)])); await wait(40); }
    await page.waitForFunction(() => Number(document.getElementById('word').style.opacity) > 0.9);
    await shot('04-session-word');
    await wait(3000);
    let f = await flashes();
    ok(f.length >= 4, `words keep coming over time (${f.length} in about 7 s at Quick)`);
    ok(f.every((x) => /^Edited phone line/.test(x.text)), 'the words shown are the edited text sent from the phone');
    ok(maxPerSecond(f.map((x) => x.t)) <= 3, `never more than 3 words a second (${maxPerSecond(f.map((x) => x.t))})`);
    // A hard cut would show only "off" and "on". A soft fade spends much of its time in between (in at 0.4 s, out at 0.4 s
    // of each 1.5 s word), so many samples land part-way. The exact curve is checked frame by frame in logic.test.mjs.
    const between = ops.filter((o) => o[1] > 0.05 && o[1] < 0.9).length / ops.length;
    ok(Math.max(...ops.map((o) => o[1])) > 0.5 && between >= 0.2, `words fade in and out softly (${Math.round(between * 100)}% of samples part-way)`);
    const size = await tv(() => parseFloat(getComputedStyle(document.getElementById('word')).fontSize));
    ok(size >= 72, `the word is large enough to read from 3 metres (${size}px at 1080p)`);
    ok(await tv(() => !!window.__tv.sound), 'Whisper checked what sound the browser can play');
    ok(/left/.test(await page.textContent('#bar')), 'the time left is shown');

    // ---------- pause and resume ----------
    await page.keyboard.press('Enter');
    ok(await tv(() => window.__tv.paused) === true && await page.isVisible('#paused'), 'OK on Pause pauses');
    const before = (await flashes()).length;
    await wait(2500);
    ok((await flashes()).length === before, 'no new words while paused');
    ok(Number(await tv(() => document.getElementById('word').style.opacity)) === 0, 'the word fades away while paused');
    await shot('05-paused');
    await page.keyboard.press('Enter');
    const resumed = [];
    for (let i = 0; i < 6; i++) { resumed.push(Number(await tv(() => document.getElementById('word').style.opacity || 0))); await wait(20); }
    ok(resumed.every((o) => o < 0.5), 'on resume the old word does not jump back at full brightness');
    await wait(2000);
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
    await tv(() => { window.TVLogic.SPEEDS.quick = 1500; });
    await remote(404); await wait(500); await remote(413); // the Stop media key
    ok(await screen() === 'home', 'the Stop key stops too');

    // ---------- Silent needs a deliberate OK ----------
    await focusTo('mode:silent'); await page.keyboard.press('Enter');
    ok(await screen() === 'silent' && await focusedAct() === 'silentNo', 'Silent asks first, with Cancel focused');
    await shot('06-silent-confirm');
    await page.keyboard.press('Escape');
    ok(await screen() === 'home' && (await tv(() => window.__tv.settings())).mode === 'whisper', 'Back on the question keeps the old mode');
    await focusTo('mode:silent'); await page.keyboard.press('Enter');
    await focusTo('silentYes'); await page.keyboard.press('Enter');
    ok((await tv(() => window.__tv.settings())).mode === 'silent', 'Use Silent chooses it');
    ok(/Experimental/.test(await page.textContent('[data-act="mode:silent"]')), 'Silent is labelled Experimental');
    await focusTo('start'); await page.keyboard.press('Enter');
    await page.waitForFunction(() => window.__tv.sound);
    const sound = await tv(() => window.__tv.sound);
    const note = await page.textContent('#soundNote');
    ok(sound.speech || /Spoken words are not available|cannot play sound/.test(note), `Silent: the TV says plainly what sound it cannot play ("${note || 'all sound available'}")`);
    await wait(1200);
    ok((await flashes()).length >= 1, 'the words keep showing whatever the sound');
    await shot('07-silent-session');
    await page.keyboard.press('Escape');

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
      p.on('response', (r) => { if (r.status() >= 400 && !(early && /^\/(style\.css|js\/|data\/)/.test(new URL(r.url()).pathname))) errors.push(`[${name}] ${r.status()} ${r.url()}`); });
      await p.goto(`${web.base}/tv`);
      await p.waitForFunction(() => window.__tv && window.__tv.screen === 'warn');
      return { c, p, scr: () => p.evaluate(() => window.__tv.screen), act: () => p.evaluate(() => (document.activeElement && document.activeElement.getAttribute('data-act')) || '') };
    }
    {
      const t = await freshTv('tab-enter');
      ok(await t.p.evaluate(() => { const b = document.querySelector('[data-act="warnOk"]'); return b.tabIndex === 0 && b.hasAttribute('autofocus') && document.activeElement === b; }),
        'the warning\'s OK button has tabindex 0 and autofocus, and holds the focus when the page opens');
      ok(/Before you start/.test(await t.p.textContent('#warn')) && /seizure/.test(await t.p.textContent('#warn')) && /red/.test(await t.p.textContent('#warn')), 'the safety warning text is all there');
      for (let i = 0; i < 3; i++) await t.p.keyboard.press('Tab');
      await t.p.keyboard.press('Shift+Tab');
      ok(await t.scr() === 'warn' && await t.act() === 'warnOk', 'Tab and Shift+Tab keep the focus on OK (it never leaves the page)');
      await wait(200);
      ok(/242, 177, 52/.test(await t.p.evaluate(() => getComputedStyle(document.activeElement).boxShadow)), 'the focus ring on OK is visible after Tab');
      await t.p.keyboard.press('Enter');
      ok(await t.scr() === 'home' && await t.act() === 'start', 'Tab then Enter closes the warning and opens the affirmation screen, with Start focused');
      // Then Tab round the home screen to Start and Enter: the affirmation session starts, still without a mouse.
      for (let i = 0; i < 60 && (await t.act()) !== 'start'; i++) await t.p.keyboard.press('Tab');
      await t.p.keyboard.press('Tab');
      ok(await t.act() !== 'start', 'Tab moves the focus on the home screen');
      for (let i = 0; i < 60 && (await t.act()) !== 'start'; i++) await t.p.keyboard.press('Tab');
      await t.p.keyboard.press('Enter');
      ok(await t.scr() === 'session' && await t.act() === 'pause', 'Tab to Start and Enter starts the affirmations');
      await t.p.keyboard.press('Tab');
      ok(await t.act() === 'stop', 'Tab reaches Stop during a session');
      await t.p.keyboard.press('Enter');
      ok(await t.scr() === 'home', 'Enter on Stop stops the session');
      await t.p.screenshot({ path: join(SHOTS, 'tv-11-tab-enter-home.png') });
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
      await send(t.p);
      await wait(100);
      const presses = await t.p.evaluate(() => window.__tv.presses.length);
      ok(await t.scr() === 'home' && presses === 1, `OK on the warning works with ${name} (pressed ${presses} time${presses === 1 ? '' : 's'})`);
      await t.c.close();
    }
    {
      // The key that opened /tv in the browser must not skip the warning: a lone keyup straight after loading is ignored.
      const t = await freshTv('early-keyup');
      await t.p.evaluate(() => document.activeElement.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', keyCode: 13, bubbles: true, cancelable: true })));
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
      await t.p.keyboard.press('Enter');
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
