#!/usr/bin/env node
// Test for the Android TV wrapper's side of the page, without Android: the TV web app (tv/app) is staged the way
// tv-android/sync-web.ps1 stages it (web/android.js loaded before config.js) and driven in headless Chromium with a
// stand-in for the Java bridge (window.SSAndroid). Keys are sent exactly as MainActivity sends them: a keydown with
// the DOM key name and no keyCode. Checks:
//   - every key name MainActivity.keyName() can send is one the web app understands (TVLogic.keyAction)
//   - OK, arrows, green (start), Back (stop) and Back on home (exit -> SSAndroid.exit) work from those events
//   - a session asks to keep the screen on, and stopping lets it go (SSAndroid.keepScreenOn true / false)
//   - the experimental Over other apps mode: off by default, its buttons call the bridge (status, ask, start with capped
//     values, stop; red stops it), and when the TV does not allow it the page says so and calls nothing else
//   - Overlay.java keeps the safety caps (3 a second, faint, small, no focus or touch, ends at the timer)
//   - the manifest keeps the TV launcher, banner, no touchscreen, and only INTERNET and SYSTEM_ALERT_WINDOW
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
const overlayJava = readFileSync(join(HERE, 'app/src/main/java/org/sangatsaathi/tv/Overlay.java'), 'utf8');

// 1. Key names: what Java sends must be what the page knows.
const ctx = { window: {} }; ctx.self = ctx.window; vm.createContext(ctx);
for (const f of ['gurbani.js', 'logic.js']) vm.runInContext(readFileSync(join(ROOT, 'tv/app/js', f), 'utf8'), ctx);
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
assert.deepEqual([...manifest.matchAll(/uses-permission[^>]*android:name="([^"]+)"/g)].map((m) => m[1]),
  ['android.permission.INTERNET', 'android.permission.RECEIVE_BOOT_COMPLETED', 'android.permission.SYSTEM_ALERT_WINDOW']);
assert.ok(existsSync(join(HERE, 'app/src/main/res/drawable-xhdpi/banner.png')), 'banner.png');
const png = readFileSync(join(HERE, 'app/src/main/res/drawable-xhdpi/banner.png'));
assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [320, 180], 'banner is 320x180');
console.log('ok  : manifest (TV launcher, banner 320x180, no touchscreen, INTERNET, boot start and the overlay permission only)');

// 2b. Start when the TV turns on: a boot receiver, on by default, no prompt anywhere, and honest status.
const receiver = /<receiver[\s\S]*?android:name="\.BootReceiver"[\s\S]*?<\/receiver>/.exec(manifest);
assert.ok(receiver, 'the boot receiver is declared');
assert.match(receiver[0], /android\.intent\.action\.BOOT_COMPLETED/);
const auto = readFileSync(join(HERE, 'app/src/main/java/org/sangatsaathi/tv/AutoStart.java'), 'utf8');
const boot = readFileSync(join(HERE, 'app/src/main/java/org/sangatsaathi/tv/BootReceiver.java'), 'utf8');
assert.match(boot, /getBoolean\(AutoStart\.ON, true\)/, 'on by default');
assert.match(auto, /getBoolean\(ON, true\)/, 'on by default (what the page is told)');
for (const src of [boot, auto, java]) assert.ok(!/requestPermissions|AlertDialog|ACTION_MANAGE_OVERLAY_PERMISSION.*startActivity/.test(src), 'no permission prompt or dialog for starting with the TV');
assert.match(java, /putExtra|getBooleanExtra\(AutoStart\.EXTRA_BOOT/, 'the boot start is passed to the page');
assert.match(java, /"boot=1"/);
assert.match(java, /onRenderProcessGone[\s\S]*recreate/, 'a crashed page is built again');
// AutoStart.status, the same rules re-run here as a table (Java is not run in this test).
function status(firstOpen, bootSeen, bootStarted, bootTime) {
  if (firstOpen === 0 || firstOpen >= bootTime) return 'none';
  if (bootSeen < bootTime) return 'noBroadcast';
  if (bootStarted < bootSeen) return 'blocked';
  return 'started';
}
const jstatus = /static String status\(long firstOpen, long bootSeen, long bootStarted, long bootTime\) \{([\s\S]*?)\n    \}/.exec(auto)[1].replace(/\s+/g, ' ').trim();
assert.equal(jstatus, 'if (firstOpen == 0 || firstOpen >= bootTime) return "none"; if (bootSeen < bootTime) return "noBroadcast"; if (bootStarted < bootSeen) return "blocked"; return "started";', 'AutoStart.status is the rule tested below');
assert.equal(status(0, 0, 0, 1000), 'none', 'never opened');
assert.equal(status(2000, 0, 0, 1000), 'none', 'opened after this power-on: not tried yet');
assert.equal(status(500, 0, 0, 1000), 'noBroadcast', 'the box never told the app it had turned on');
assert.equal(status(500, 1100, 0, 1000), 'blocked', 'told, but the screen was not allowed to open');
assert.equal(status(500, 1100, 1150, 1000), 'started');
for (const s of ['started', 'blocked', 'noBroadcast', 'none']) assert.equal(L.cleanAutoStart({ last: s }).last, s, `the page knows "${s}"`);
console.log('ok  : start when the TV turns on: boot receiver, on by default, no prompt, status started / blocked / noBroadcast / none');

// 2c. The overlay's own safety caps, in Java.
assert.match(overlayJava, /MIN_INTERVAL_MS = 334;/);
assert.match(overlayJava, /MAX_OPACITY = 0\.9f;/);
assert.match(overlayJava, /MAX_SIZE_PCT = 8f;/);
assert.match(overlayJava, /MAX_MINUTES = 60;/);
assert.match(overlayJava, /starts\.size\(\) >= 3/, 'a guard refuses a 4th word within a second');
assert.match(overlayJava, /FLAG_NOT_FOCUSABLE \| WindowManager\.LayoutParams\.FLAG_NOT_TOUCHABLE/, 'never takes the remote or touches');
assert.match(overlayJava, /Settings\.canDrawOverlays/, 'checks whether the TV allows it');
assert.match(overlayJava, /now >= endsAt \|\| !Settings\.canDrawOverlays\(app\)\) \{ stop\(\); return; \}/, 'ends at the timer or when the permission goes');
assert.ok(!/MediaPlayer|AudioTrack|TextToSpeech|SoundPool/.test(overlayJava), 'the overlay never plays sound');
for (const m of ['overlayStatus', 'overlayAsk', 'overlayStart', 'overlayStop']) assert.match(java, new RegExp(`@JavascriptInterface\\s+public \\w+ ${m}\\(`), `MainActivity exposes ${m}`);
console.log('ok  : Overlay.java keeps the caps (334 ms, 90% visible, 8% high, 60 minutes, 3 a second, no focus or touch, no sound)');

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
const anchor = '<script src="js/config.'; // js/config.<hash>.js (copy-app.js hashes every script's name)
assert.ok(syncWeb.includes(anchor) && syncWeb.includes('js/android.js'), 'sync-web.ps1 inserts android.js before config.js');
const dir = mkdtempSync(join(tmpdir(), 'ss-tv-android-'));
const app = join(dir, 'tv');
execFileSync(process.execPath, [join(ROOT, 'tv/scripts/copy-app.js'), app], { stdio: 'ignore' });
copyFileSync(join(HERE, 'web/android.js'), join(app, 'js/android.js'));
const index = readFileSync(join(app, 'index.html'), 'utf8');
assert.ok(index.includes(anchor), 'the built index.html still has the config.js script tag');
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
    // The overlay state the stand-in reports: set by the test with window.__overlay.
    window.__overlay = 'ask';
    const auto = JSON.parse(localStorage.getItem('__auto') || '{"on":true,"overlay":"ask","last":"noBroadcast"}');
    window.SSAndroid = {
      keepScreenOn: (on) => window.__calls.push('screen:' + on), exit: () => window.__calls.push('exit'),
      overlayStatus: () => window.__overlay,
      overlayAsk: () => { window.__calls.push('ask'); return window.__overlay === 'ask'; },
      overlayStart: (json) => { window.__calls.push('start:' + json); if (window.__overlay !== 'allowed') return false; window.__overlay = 'running'; return true; },
      overlayStop: () => { window.__calls.push('stop'); if (window.__overlay === 'running') window.__overlay = 'allowed'; },
      autoStart: () => JSON.stringify(auto),
      setAutoStart: (on) => { auto.on = on; localStorage.setItem('__auto', JSON.stringify(auto)); window.__calls.push('auto:' + on); }
    };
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

  // OK on the notice is a native form submit: the page loads again (index.html?ack=1) and opens home.
  await Promise.all([page.waitForRequest((r) => r.isNavigationRequest() && /[?&]ack=1(&|$)/.test(r.url())), press('Enter')]);
  await page.waitForLoadState('load');
  await page.waitForFunction(() => window.__tv && window.__tv.screen === 'home');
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

  // Start when the TV turns on: shown in Settings, on by default, a plain note, never a prompt.
  await press('ColorF3Blue');
  assert.equal(await screen(), 'settings');
  assert.equal(await page.isVisible('#autoBtn'), true);
  assert.match(await page.textContent('#autoBtn'), /Start when the TV turns on: on/);
  const about = await page.textContent('#autoAbout');
  assert.match(about, /opened once/); assert.match(about, /Jio/); assert.match(about, /blocks automatic start/);
  assert.match(about, /Special app access, Display over other apps, Sangat Saathi TV, Allow/);
  step('Settings: Start when the TV turns on is on, with the once-opened note, the overlay steps and the blocked report');
  const click = (act) => page.evaluate((a) => document.querySelector(`[data-act="${a}"]`).dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })), act);
  await click('autoStart');
  assert.match(await page.textContent('#autoBtn'), /: off/);
  assert.ok((await calls()).includes('auto:false')); step('it can be turned off (and stays a setting, not a prompt)');
  await click('autoStart');
  assert.ok((await calls()).includes('auto:true'));
  await press('GoBack');
  assert.equal(await screen(), 'home');

  // Run continuously, then the TV turns on (MainActivity adds ?boot=1): the words start by themselves.
  await click('continuous');
  assert.equal((await page.evaluate(() => window.__tv.settings())).continuous, true);
  const base = page.url().split('?')[0];
  await page.goto(base + '?boot=1');
  await page.waitForFunction(() => window.__tv && window.__tv.screen === 'session');
  assert.equal(await page.evaluate(() => window.__tv.startup), 'boot'); step('power-on with Run continuously: the words start by themselves (?boot=1)');
  await page.waitForFunction(() => window.__calls.indexOf('screen:true') >= 0, null, { timeout: 3000 });
  step('and the screen is kept on');
  // A crash or reload carries on.
  await page.goto(base + '?open=1');
  await page.waitForFunction(() => window.__tv && window.__tv.screen === 'session');
  assert.equal(await page.evaluate(() => window.__tv.startup), 'resume'); step('after a reload (or a crash) the continuous session carries on');
  await press('ColorF0Red');
  assert.equal(await screen(), 'home');
  assert.equal((await page.evaluate(() => window.__tv.settings())).running, null);
  await page.goto(base + '?open=1');
  await page.waitForFunction(() => window.__tv && window.__tv.screen);
  assert.equal(await screen(), 'home'); step('red stops it for good: opening again does not start it');
  assert.ok(!(await calls()).includes('exit'));
  // ---------- the experimental Over other apps mode ----------
  const text = (id) => page.evaluate((i) => document.getElementById(i).textContent, id);
  const hidden = (id) => page.evaluate((i) => document.getElementById(i).hidden, id);
  await click('look');
  assert.equal(await screen(), 'look');
  assert.equal(await hidden('overlayBox'), false); assert.equal(await text('overlayNote'), '');
  assert.match(await text('overlayStatus'), /Off\. This TV first needs "Display over other apps" allowed/);
  assert.ok(!(await calls()).some((c) => c.startsWith('start:')), 'off by default: nothing started');
  step('Android: Over other apps shows, off by default, and says the TV needs the permission');
  await click('overlayStart');
  assert.ok((await calls()).includes('ask')); assert.match(await text('overlayStatus'), /Allow "Display over other apps"/);
  assert.ok(!(await calls()).some((c) => c.startsWith('start:')));
  step('Android: Show over other apps first opens the TV setting (SSAndroid.overlayAsk), starts nothing');
  await page.evaluate(() => { window.__overlay = 'allowed'; });
  await click('overlayStart');
  const started = (await calls()).find((c) => c.startsWith('start:'));
  const payload = JSON.parse(started.slice(6));
  assert.ok(payload.lines.length >= 1 && payload.size === 3.5 && payload.opacity === 0.25 && payload.interval >= 334 && payload.minutes === 10, started);
  assert.match(await text('overlayStatus'), /^On\./);
  assert.equal(await hidden('overlayStopBtn'), false); assert.equal(await hidden('overlayStartBtn'), true);
  step(`Android: allowed, it starts with the same capped values (${payload.size}% high, ${payload.opacity * 100}% visible, every ${payload.interval / 1000} s)`);
  await press('ColorF0Red');
  assert.ok((await calls()).includes('stop')); assert.match(await text('overlayStatus'), /Stopped/);
  step('Android: the red button stops it (SSAndroid.overlayStop)');
  await click('overlayStart'); await click('closeLook');
  assert.equal(await screen(), 'home'); assert.equal(await hidden('overlayStopHome'), false);
  const stops = (await calls()).filter((c) => c === 'stop').length;
  await click('overlayStop');
  assert.equal((await calls()).filter((c) => c === 'stop').length, stops + 1); assert.equal(await hidden('overlayStopHome'), true);
  step('Android: while it runs, the home screen has a Stop button for it');
  await page.evaluate(() => { window.__overlay = 'unsupported'; });
  const callsBefore = (await calls()).length;
  await click('look');
  assert.match(await text('overlayStatus'), /does not let apps show anything over other apps/);
  assert.equal(await hidden('overlayStartBtn'), true);
  assert.equal((await calls()).length, callsBefore, 'nothing is asked or started');
  step('Android: a TV that does not allow it is told so plainly, and nothing is done');
  await press('GoBack');
  assert.equal(await screen(), 'home');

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
