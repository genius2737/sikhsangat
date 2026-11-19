#!/usr/bin/env node
// Test for the Android TV wrapper's side of the page, without Android: the TV web app (tv/app) is staged the way
// tv-android/sync-web.ps1 stages it (web/android.js loaded before config.js) and driven in headless Chromium with a
// stand-in for the Java bridge (window.SSAndroid). Keys are sent exactly as MainActivity sends them: a keydown with
// the DOM key name and no keyCode. Checks:
//   - every key name MainActivity.keyName() can send is one the web app understands (TVLogic.keyAction)
//   - OK, arrows, green (start), Back (stop) and Back on home (exit -> SSAndroid.exit) work from those events
//   - a session asks to keep the screen on, and stopping lets it go (SSAndroid.keepScreenOn true / false)
//   - the manifest keeps the TV launcher, banner, no touchscreen and INTERNET as its only permission
// Run: node tv-android/tests/bridge.test.mjs   (npm run test:tv-android; TV_SKIP_BROWSER=1 skips the browser part)
// Playwright and Chromium come from the folder shared with npm run test:smoke (outside the repo).
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';

const HERE = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ROOT = resolve(HERE, '..');
const java = readFileSync(join(HERE, 'app/src/main/java/org/sangatsaathi/tv/MainActivity.java'), 'utf8');
const manifest = readFileSync(join(HERE, 'app/src/main/AndroidManifest.xml'), 'utf8');
const syncWeb = readFileSync(join(HERE, 'sync-web.ps1'), 'utf8');

// 1. Key names: what Java sends must be what the page knows.
const ctx = { window: {} }; ctx.self = ctx.window; vm.createContext(ctx);
vm.runInContext(readFileSync(join(ROOT, 'tv/app/js/logic.js'), 'utf8'), ctx);
const L = ctx.window.TVLogic || ctx.TVLogic;
assert.ok(L && L.keyAction, 'TVLogic loads');
const body = java.slice(java.indexOf('static String keyName'), java.indexOf('private static boolean isArrow'));
const sent = [...body.matchAll(/return "(\w+)";/g)].map((m) => m[1]);
assert.ok(sent.length >= 12, 'MainActivity maps the remote keys');
const want = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', Enter: 'enter', GoBack: 'back',
  ColorF0Red: 'red', ColorF1Green: 'green', ColorF2Yellow: 'yellow', ColorF3Blue: 'blue',
  MediaPlay: 'play', MediaPause: 'pause', MediaPlayPause: 'playpause', MediaStop: 'stop' };
for (const k of sent) assert.equal(L.keyAction(0, k), want[k], `key ${k} reaches the page as ${want[k]}`);
for (const k of Object.keys(want)) assert.ok(sent.includes(k), `MainActivity sends ${k}`);
console.log(`ok  : ${sent.length} Android key names all map to the web app's actions`);

// 2. The manifest.
assert.match(manifest, /android\.intent\.category\.LEANBACK_LAUNCHER/);
assert.match(manifest, /android:banner="@drawable\/banner"/);
assert.match(manifest, /android\.software\.leanback" android:required="true"/);
assert.match(manifest, /android\.hardware\.touchscreen" android:required="false"/);
assert.deepEqual([...manifest.matchAll(/uses-permission[^>]*android:name="([^"]+)"/g)].map((m) => m[1]), ['android.permission.INTERNET']);
assert.ok(existsSync(join(HERE, 'app/src/main/res/drawable-xhdpi/banner.png')), 'banner.png');
const png = readFileSync(join(HERE, 'app/src/main/res/drawable-xhdpi/banner.png'));
assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [320, 180], 'banner is 320x180');
console.log('ok  : manifest (TV launcher, banner 320x180, no touchscreen, INTERNET only)');

if (process.env.TV_SKIP_BROWSER === '1') { console.log('Browser part skipped (TV_SKIP_BROWSER=1)'); process.exit(0); }

// 3. The page with the bridge, in Chromium.
const WORK = resolve(process.env.SMOKE_DIR || join(tmpdir(), 'sangat-saathi-smoke'));
if (WORK === ROOT || WORK.startsWith(ROOT + sep)) { console.error(`SMOKE_DIR must be outside the repo (got ${WORK}).`); process.exit(1); }
const TOOLS = join(WORK, 'tools'), BROWSERS = join(WORK, 'browsers');
async function playwright() {
  const req = createRequire(join(TOOLS, 'package.json'));
  try { req.resolve('playwright'); } catch {
    mkdirSync(TOOLS, { recursive: true });
    if (!existsSync(join(TOOLS, 'package.json'))) writeFileSync(join(TOOLS, 'package.json'), '{ "private": true }\n');
    execFileSync('npm', ['install', '--no-audit', '--no-fund', '--prefix', TOOLS, 'playwright@1.65.0'], { stdio: 'inherit', shell: process.platform === 'win32' });
  }
  execFileSync(process.execPath, [join(dirname(req.resolve('playwright/package.json')), 'cli.js'), 'install', '--only-shell', 'chromium'],
    { stdio: 'inherit', env: { ...process.env, PLAYWRIGHT_BROWSERS_PATH: BROWSERS } });
  process.env.PLAYWRIGHT_BROWSERS_PATH = BROWSERS;
  const m = await import(pathToFileURL(req.resolve('playwright')).href);
  return m.chromium ? m : m.default;
}

// Stage like sync-web.ps1: copy-app.js, then android.js before config.js (the same anchor the script uses).
const anchor = '<script src="js/config.js"></script>';
assert.ok(syncWeb.includes(anchor) && syncWeb.includes('js/android.js'), 'sync-web.ps1 inserts android.js before config.js');
const dir = mkdtempSync(join(tmpdir(), 'ss-tv-android-'));
const app = join(dir, 'tv');
execFileSync(process.execPath, [join(ROOT, 'tv/scripts/copy-app.js'), app], { stdio: 'ignore' });
copyFileSync(join(HERE, 'web/android.js'), join(app, 'js/android.js'));
const index = readFileSync(join(app, 'index.html'), 'utf8');
assert.ok(index.includes(anchor), 'tv/app/index.html still has the config.js script tag');
writeFileSync(join(app, 'index.html'), index.replace(anchor, '<script src="js/android.js"></script>\n' + anchor));

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.ttf': 'font/ttf', '.png': 'image/png' };
const server = await new Promise((ok) => {
  const s = createServer((q, r) => {
    const f = resolve(join(dir, decodeURIComponent(q.url.split('?')[0])));
    if (!f.startsWith(dir) || !existsSync(f) || !statSync(f).isFile()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f));
  }).listen(0, () => ok(s));
});

const { chromium } = await playwright();
const browser = await chromium.launch();
let failed = false;
try {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  // The Java bridge, recorded.
  await page.addInitScript(() => {
    window.__calls = [];
    window.SSAndroid = { keepScreenOn: (on) => window.__calls.push('screen:' + on), exit: () => window.__calls.push('exit') };
  });
  await page.goto(`http://localhost:${server.address().port}/tv/index.html`);
  await page.waitForFunction(() => window.__tv && window.__tv.screen === 'warn');
  // Exactly the script MainActivity.dispatchKeyEvent evaluates.
  const press = (name) => page.evaluate((k) => {
    let e; try { e = new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }); } catch (x) { return; }
    (document.activeElement || document).dispatchEvent(e);
  }, name);
  const screen = () => page.evaluate(() => window.__tv.screen);
  const calls = () => page.evaluate(() => window.__calls.slice());
  const step = (msg) => console.log('ok  :', msg);

  await press('Enter');
  assert.equal(await screen(), 'home'); step('OK on the warning goes home');
  const before = await page.evaluate(() => document.activeElement && document.activeElement.getAttribute('data-act'));
  await press('ArrowDown');
  const after = await page.evaluate(() => document.activeElement && document.activeElement.getAttribute('data-act'));
  assert.notEqual(after, before); step(`arrow down moves the focus (${before} -> ${after})`);
  await press('ColorF1Green');
  assert.equal(await screen(), 'session'); step('green starts a session');
  await page.waitForFunction(() => window.__calls.indexOf('screen:true') >= 0, null, { timeout: 3000 });
  step('the session keeps the screen on (keepScreenOn true)');
  await press('MediaPlayPause');
  assert.equal(await page.evaluate(() => window.__tv.paused), true); step('play/pause pauses');
  await press('GoBack');
  assert.equal(await screen(), 'home'); step('Back stops the session');
  await page.waitForFunction(() => window.__calls.indexOf('screen:false') >= 0, null, { timeout: 3000 });
  step('stopping lets the screen sleep again (keepScreenOn false)');
  assert.ok(!(await calls()).includes('exit'));
  await press('GoBack');
  assert.ok((await calls()).includes('exit')); step('Back on home leaves the app (SSAndroid.exit)');
  assert.deepEqual(errors, [], 'no page errors');
  step('no page errors');
} catch (e) {
  failed = true; console.error('FAIL:', e.message);
} finally {
  await browser.close(); server.close(); rmSync(dir, { recursive: true, force: true });
}
if (failed) process.exit(1);
console.log('Android TV bridge test passed');
