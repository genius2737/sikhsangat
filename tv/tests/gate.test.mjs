#!/usr/bin/env node
// The "Before you start" notice at /tv in a real browser, against the real backend (backend/tvgate.js):
//  - with JavaScript fully disabled: the notice shows with OK focused; Enter, Space and a mouse click on OK each send
//    the form, the server sets tv_ack and the notice is gone; with the cookie it stays gone; without it, it is back;
//  - with the app's script broken (a syntax error in app.js): the debug box shows the error, and OK still works;
//  - with JavaScript on: OK opens home, the debug box says js:ok with the build id (and stays off the session
//    screen), a TV whose localStorage says "warned" still gets the notice when the cookie is gone, Settings >
//    "Show the flashing warning again" brings it back and clears the cookie, and Back still leaves from the notice.
//
//   node tv/tests/gate.test.mjs        (part of npm run test:tv; TV_SKIP_BROWSER=1 skips it)
//
// Playwright and Chromium come from the same folder outside the repo as tv/tests/browser.test.mjs and test:smoke.
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

if (process.env.TV_SKIP_BROWSER === '1') { console.log('TV gate browser test skipped (TV_SKIP_BROWSER=1)'); process.exit(0); }

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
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
const WARNING = [
  'This app shows small, faint words that fade in and out on the screen, one at a time, at no more than 3 a second.',
  'If you, or anyone watching, has had a seizure or is sensitive to flashing or moving images, please do not use it, and ask a doctor first.',
  'Stop at once if you feel unwell. Press Back or the red button at any time to stop.',
];

const tmp = mkdtempSync(join(tmpdir(), 'ss-tv-gate-'));
const web = join(tmp, 'tv');
const data = join(tmp, 'data'); mkdirSync(data);
const port = 6600 + Math.floor(Math.random() * 300);
const base = `http://localhost:${port}`;
execFileSync(process.execPath, [join(ROOT, 'tv', 'scripts', 'copy-app.js'), web, '--api', base], { stdio: 'ignore' });
const srv = spawn(process.execPath, ['server.js'], {
  cwd: join(ROOT, 'backend'), stdio: 'ignore',
  env: { ...process.env, PORT: String(port), DATA_DIR: data, ADMIN_PASSWORD: 'testpw', TV_WEB_DIR: web, HUKAMNAMA_SCHEDULER: 'off' },
});

(async () => {
  const pw = await loadPlaywright();
  for (let i = 0; i < 50; i++) { try { if ((await fetch(`${base}/api/version`)).ok) break; } catch { /* starting */ } await wait(100); }
  const browser = await pw.chromium.launch();
  try {
    // ---------- JavaScript fully disabled ----------
    const noJs = async () => {
      const c = await browser.newContext({ viewport: { width: 1920, height: 1080 }, javaScriptEnabled: false });
      const p = await c.newPage();
      return { c, p };
    };
    const shown = (p) => p.locator('#warn').isVisible();
    const ackCookie = async (c) => (await c.cookies()).find((k) => k.name === 'tv_ack');
    for (const [name, press] of [
      ['Enter', (p) => p.keyboard.press('Enter')],
      ['Space', (p) => p.keyboard.press('Space')],
      // A real press of the mouse in the middle of the button: Playwright's own click() first waits for the button to stop growing
      // (it has the focus), and in a page with no script that wait never ends.
      ['a mouse click', async (p) => { const b = await p.locator('#warnOk').boundingBox(); await p.mouse.click(b.x + b.width / 2, b.y + b.height / 2); }],
    ]) {
      const { c, p } = await noJs();
      await p.goto(`${base}/tv`);
      // autofocus is applied a moment after the page loads
      const focused = await p.waitForSelector('#warnOk:focus', { timeout: 3000 }).then(() => true, () => false);
      if (name === 'Enter') {
        ok(await shown(p), 'JavaScript off: the notice shows at /tv');
        ok(focused, 'JavaScript off: OK, I understand has the focus (autofocus), so the remote\'s OK presses it');
        const text = (await p.locator('#warn').innerText()).replace(/\s+/g, ' ');
        ok(WARNING.every((w) => text.includes(w)) && /Before you start/.test(text), 'JavaScript off: the warning text is all there, word for word');
        ok(/Press OK on your remote\./.test(text), 'JavaScript off: the hint shows under the button');
        ok(await p.locator('#home').isHidden() && await p.locator('#tvdebug').count() === 0, 'JavaScript off: nothing else is on screen');
      }
      await Promise.all([p.waitForURL(/\/tv\?ack=1$/), press(p)]);
      ok(!(await shown(p)), `JavaScript off: ${name} on OK sends the form and the notice is gone`);
      const k = await ackCookie(c);
      ok(k && k.value === '1' && k.sameSite === 'Lax' && k.expires > Date.now() / 1000 + 360 * 24 * 3600, `JavaScript off: ${name}: the server set tv_ack=1 for a year, SameSite=Lax`);
      await p.goto(`${base}/tv`);
      ok(!(await shown(p)), `JavaScript off: ${name}: opened again with the cookie, the notice does not reappear`);
      await c.clearCookies();
      await p.goto(`${base}/tv`);
      ok(await shown(p), `JavaScript off: ${name}: without the cookie the notice reappears`);
      await c.close();
    }

    // ---------- the app's script broken: the debug box shows why, and OK still works ----------
    {
      const c = await browser.newContext({ viewport: { width: 1280, height: 720 } });
      const p = await c.newPage();
      await p.route(/\/js\/app\.[0-9a-f]{10}\.js$/, (r) => r.fulfill({ status: 200, contentType: 'text/javascript', body: 'var broken = ;' }));
      await p.goto(`${base}/tv?debug=1`);
      await p.waitForSelector('#tvdebug', { state: 'visible', timeout: 5000 });
      const dbg = await p.textContent('#tvdebug');
      ok(/error: .*SyntaxError|error: .*Unexpected token/.test(dbg) && /app\.[0-9a-f]{10}\.js:1/.test(dbg), `a broken app.js shows its error, file and line in the debug box ("${dbg.split('\n')[0]}")`);
      ok(!/js:ok/.test(dbg), 'no js:ok when app.js did not run');
      ok(await shown(p) && await p.waitForSelector('#warnOk:focus', { timeout: 3000 }).then(() => true, () => false), 'with app.js broken the notice still shows with OK focused');
      await Promise.all([p.waitForURL(/\/tv\?ack=1$/), p.keyboard.press('Enter')]);
      ok(!(await shown(p)), 'with app.js broken, OK still sends the form and the notice is gone');
      await c.close();
    }
    {
      // A file that fails to load is shown too.
      const c = await browser.newContext({ viewport: { width: 1280, height: 720 } });
      const p = await c.newPage();
      await p.route(/\/js\/logic\.[0-9a-f]{10}\.js$/, (r) => r.fulfill({ status: 404, body: '' }));
      await p.goto(`${base}/tv/?debug=1`);
      await p.waitForSelector('#tvdebug', { state: 'visible', timeout: 5000 });
      ok(/failed to load: logic\.[0-9a-f]{10}\.js/.test(await p.textContent('#tvdebug')), 'a script that fails to load is named in the debug box');
      await c.close();
    }

    // ---------- JavaScript on ----------
    {
      const c = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
      const p = await c.newPage();
      const errors = [];
      p.on('pageerror', (e) => errors.push(e.message));
      await p.goto(`${base}/tv`);
      await p.waitForFunction(() => window.__tv && window.__tv.screen === 'warn');
      const build = /"build":"([0-9a-f]{10})"/.exec(readFileSync(join(web, 'js', readdirSync(join(web, 'js')).find((f) => /^config\./.test(f))), 'utf8'))[1];
      ok(await p.locator('#tvdebug').count() === 0 && !!build, 'JavaScript on: the debug box is off by default (owner v5, 2.10; ?debug=1 shows it)');
      ok(await p.evaluate(() => document.activeElement && document.activeElement.id) === 'warnOk', 'JavaScript on: OK has the focus');
      await p.keyboard.press('Escape');
      ok(await p.evaluate(() => window.__tv.exitRequested) === true && await p.evaluate(() => window.__tv.screen) === 'warn', 'JavaScript on: Back on the notice asks to leave and never skips it');
      await Promise.all([p.waitForURL(/\/tv\/\?ack=1$/), p.keyboard.press('Enter')]);
      await p.waitForFunction(() => window.__tv && window.__tv.screen === 'home');
      ok(await p.evaluate(() => location.search) === '', 'JavaScript on: OK opens home, and ?ack=1 is taken out of the address');
      ok(!!(await ackCookie(c)), 'JavaScript on: the tv_ack cookie is set');
      await p.reload();
      await p.waitForFunction(() => window.__tv && window.__tv.screen === 'home');
      ok(await p.locator('#warn').isHidden(), 'JavaScript on: opened again with the cookie, home opens straight away');
      // The cookie is gone but localStorage still says warned: the server decides, so the notice is back.
      await c.clearCookies();
      await p.reload();
      await p.waitForFunction(() => window.__tv && window.__tv.screen);
      ok(await p.evaluate(() => window.__tv.screen) === 'warn' && await shown(p), 'JavaScript on: without the cookie the notice reappears, even though this TV saw it before');
      await Promise.all([p.waitForURL(/\?ack=1$/), p.click('#warnOk')]);
      await p.waitForFunction(() => window.__tv && window.__tv.screen === 'home');
      ok(true, 'JavaScript on: a click on OK sends the form too');
      // Settings > Show the flashing warning again: the notice is back and the cookie is cleared.
      await p.evaluate(() => document.querySelector('[data-act="settings"]').click());
      await p.evaluate(() => document.querySelector('[data-act="showWarning"]').click());
      ok(await p.evaluate(() => window.__tv.screen) === 'warn' && await shown(p), 'Settings > Show the flashing warning again shows the notice');
      ok(!(await ackCookie(c)), '... and clears the tv_ack cookie, so it stays until OK');
      await p.reload();
      await p.waitForFunction(() => window.__tv && window.__tv.screen);
      ok(await p.evaluate(() => window.__tv.screen) === 'warn', '... and reloading does not skip it');
      await Promise.all([p.waitForURL(/\?ack=1$/), p.keyboard.press('Enter')]);
      await p.waitForFunction(() => window.__tv && window.__tv.screen === 'home');
      // A session: the debug box keeps off the black screen; red stops at once.
      await p.keyboard.press('Enter'); // Start has the focus
      await p.waitForFunction(() => window.__tv.screen === 'session');
      ok(await p.locator('#tvdebug').isHidden(), 'the debug box is not shown during a session (screen care)');
      await p.evaluate(() => { const e = new KeyboardEvent('keydown', { bubbles: true, cancelable: true }); Object.defineProperty(e, 'keyCode', { get: () => 403 }); document.dispatchEvent(e); });
      ok(await p.evaluate(() => window.__tv.screen) === 'home', 'the red button stops the session at once');
      ok(await p.locator('#tvdebug').isHidden(), 'the debug box stays off after the session too');
      ok(errors.length === 0, `no page errors${errors.length ? ': ' + errors.join(' | ') : ''}`);
      await c.close();
    }
    {
      // ?debug=1 shows the box (js:ok with the build id); ?debug=0 and no setting keep it off.
      const c = await browser.newContext();
      const p = await c.newPage();
      await p.goto(`${base}/tv/?debug=1`);
      await p.waitForFunction(() => window.__tv && window.__tv.screen === 'warn');
      ok(/^js:ok build:[0-9a-f]{10}$/.test((await p.textContent('#tvdebug')).trim()), '?debug=1: the debug box says js:ok with the build id');
      await p.goto(`${base}/tv/?debug=0`);
      await p.waitForFunction(() => window.__tv && window.__tv.screen === 'warn');
      ok(await p.locator('#tvdebug').count() === 0, '?debug=0 turns the debug box off');
      await c.close();
    }
  } catch (e) {
    console.error('FAIL:', e && e.stack || e); fail = true;
  } finally {
    await browser.close();
    srv.kill();
    try { rmSync(tmp, { recursive: true, force: true }); } catch { /* Windows may hold a file for a moment */ }
  }
  console.log(fail ? '\nTV gate browser test FAILED' : `\nTV gate browser test: ${count} checks passed`);
  process.exit(fail ? 1 : 0);
})();
