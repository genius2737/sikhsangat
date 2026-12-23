// Tests for positive affirmations over other apps (Android): the rules in overlay.ts, the safety limits (unchanged, and checked
// again in the Kotlin helper), the wiring, the words, and the build settings (app.json, eas.json).
// Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/affirmations/overlay.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { CAPS, DEFAULT_PREFS, cleanPrefs } from './everywhere.ts';
import { lineForSlot } from './bgvoice.ts';
import { WINDOW_SLOTS, REFRESH_AFTER, buildOverlay, mayDrawOver, needsRefresh, overlayState, slotNow } from './overlay.ts';
import { O } from './overlayText.ts';

const require = createRequire(import.meta.url);
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8').replace(/\r\n/g, '\n');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

const pool = Array.from({ length: 12 }, (_, i) => ({ id: 'l' + i, text: 'Line number ' + i, category: 'general' }));
const voice = { on: false, volume: 0.25, rate: 0.95, voiceId: '' };
const base = { pool, seed: 42, startedAt: 1_000_000, now: 1_000_000 + 25_000, prefs: DEFAULT_PREFS, dark: false, still: false, draw: true, voice };

test('the lines are the ones the voice reads, in the same order, slot by slot', () => {
  const c = buildOverlay(base);
  assert.equal(c.first, slotNow(base.now, base.startedAt, c.gapMs));
  assert.equal(c.lines.length, WINDOW_SLOTS);
  for (const i of [0, 1, 7, 100, 599]) assert.equal(c.lines[i], lineForSlot(pool, 42, c.first + i).text);
  assert.ok(c.first >= 1, 'the first line comes after Start, never at the very start');
});

test('safety limits: whatever the settings say, the timing and look stay inside the caps', () => {
  const wild = cleanPrefs({ ...DEFAULT_PREFS, on: true, opacity: 9, intervalSec: 0.001, speed: 'quick', size: 500 });
  const c = buildOverlay({ ...base, prefs: wild });
  assert.ok(c.peak <= CAPS.maxOpacity && c.peak >= 0);
  assert.ok(c.fadeMs >= CAPS.minFadeMs);
  assert.ok(c.gapMs >= 4000, 'one line every 4 seconds at the very most');
  assert.ok(c.gapMs >= c.fadeMs * 2 + c.holdMs, 'a line is gone before the next begins');
  assert.ok(c.gapMs >= CAPS.minGapMs);
  assert.ok(c.sizeSp >= 16 && c.sizeSp <= 40);
  assert.ok(c.lines.every((l) => l.length <= 60));
  assert.ok(!/^#(f|e)[0-9a-f]{1}0{4}$/i.test(c.colour), 'no saturated red');
});

test('Gurbani and empty lines never reach the helper', () => {
  const gurbani = { id: 'g', text: 'ੴ ਸਤਿ ਨਾਮੁ ਕਰਤਾ ਪੁਰਖੁ', category: 'x' };
  const c = buildOverlay({ ...base, pool: [gurbani, { id: 'e', text: '   ', category: 'x' }, ...pool.slice(0, 3)] });
  assert.ok(c.lines.every((l) => /^Line number/.test(l)));
  assert.equal(buildOverlay({ ...base, pool: [gurbani] }), null);
  assert.equal(buildOverlay({ ...base, pool: [] }), null);
});

test('a fresh window is sent in good time; drawing and the voice are separate switches', () => {
  const c = buildOverlay(base);
  assert.equal(needsRefresh(c, base.now), false);
  assert.equal(needsRefresh(c, base.startedAt + (c.first + REFRESH_AFTER) * c.gapMs), true);
  const quiet = buildOverlay({ ...base, draw: false, voice: { ...voice, on: true } });
  assert.equal(quiet.draw, false);
  assert.equal(quiet.voice.on, true);
});

test('what shows where: Android with the helper, the build, the notice and the permission, in that order', () => {
  const ok = { os: 'android', hasNative: true, inBuild: true, wanted: true, noticeAccepted: true, granted: true };
  assert.equal(overlayState(ok), 'ok');
  assert.equal(overlayState({ ...ok, os: 'web' }), 'notAndroid');
  assert.equal(overlayState({ ...ok, os: 'ios' }), 'notAndroid');
  assert.equal(overlayState({ ...ok, hasNative: false }), 'noModule');
  assert.equal(overlayState({ ...ok, inBuild: false }), 'notInBuild');
  assert.equal(overlayState({ ...ok, wanted: false }), 'off');
  assert.equal(overlayState({ ...ok, noticeAccepted: false }), 'noNotice');
  assert.equal(overlayState({ ...ok, granted: false }), 'needPermission');
  assert.equal(mayDrawOver({ overReader: false }, true), false, 'not while the app plays audio, unless the person allowed it');
  assert.equal(mayDrawOver({ overReader: true }, true), true);
  assert.equal(mayDrawOver({ overReader: false }, false), true);
});

test('the safety limits in everywhere.ts are untouched, and the Kotlin helper holds the same ones', () => {
  assert.deepEqual({ ...CAPS }, { maxPerSecond: 2, minGapMs: 500, maxOpacity: 0.22, minFadeMs: 180 });
  const kt = read('modules/sangat-bgvoice/android/src/main/java/expo/modules/sangatbgvoice/OverlayLayer.kt');
  assert.match(kt, /MAX_OPACITY = 0\.22f/);
  assert.match(kt, /MIN_FADE_MS = 180L/);
  assert.match(kt, /MIN_GAP_MS = 500L/);
  assert.match(kt, /MAX_PER_SECOND = 2/);
  assert.match(kt, /MIN_SLOT_MS = 4000L/);
  assert.match(kt, /coerceIn\(0f, MAX_OPACITY\)/, 'the opacity from the app is clamped again');
  assert.match(kt, /FLAG_NOT_TOUCHABLE/);
  assert.match(kt, /FLAG_NOT_FOCUSABLE/);
  assert.match(kt, /IMPORTANT_FOR_ACCESSIBILITY_NO_HIDE_DESCENDANTS/);
  assert.match(kt, /canDrawOverlays/, 'draws only while the permission is held');
  assert.match(kt, /appForeground/, 'stays out of the way while the app is on screen');
  assert.ok(!/Accessibility(Service|Event)/.test(kt), 'no accessibility service');
});

test('the foreground service owns the layer; its notification keeps a Stop button; the voice keeps its controls', () => {
  const svc = read('modules/sangat-bgvoice/android/src/main/java/expo/modules/sangatbgvoice/BgVoiceService.kt');
  assert.match(svc, /OverlayLayer\(this\)/);
  assert.match(svc, /layer\?\.release\(\)/);
  assert.match(svc, /ACTION_STOP, 3/);
  assert.match(svc, /setOngoing\(true\)/);
  assert.match(svc, /START_NOT_STICKY/);
  assert.match(svc, /layer\?\.setPlaying\(on\)/, 'Pause hides the words too');
  const mod = read('modules/sangat-bgvoice/android/src/main/java/expo/modules/sangatbgvoice/BgVoiceModule.kt');
  for (const f of ['overlayConfigure', 'overlayClear', 'overlaySession', 'setAppForeground']) assert.match(mod, new RegExp(`"${f}"`));
  const bv = read('src/affirmations/BackgroundVoice.tsx');
  assert.match(bv, /getSession\(\)\.running/, 'closing the app must not stop a running service');
});

test('the plugin adds the draw-over-other-apps permission once; app.json and eas.json are set', () => {
  const plugin = require('../../plugins/withOverlay.js');
  const m = plugin.apply({ 'uses-permission': [], application: [{}] });
  const twice = plugin.apply(m);
  assert.deepEqual(twice['uses-permission'].map((p) => p.$['android:name']), ['android.permission.SYSTEM_ALERT_WINDOW']);
  const app = JSON.parse(read('app.json')).expo;
  assert.ok(app.plugins.includes('./plugins/withOverlay') && app.plugins.includes('./plugins/withBgVoice'));
  assert.equal(app.android.package, 'com.sangatsaathi.app');
  const eas = JSON.parse(read('eas.json'));
  assert.equal(eas.build.preview.env.EXPO_PUBLIC_API_URL, 'https://sangat-saathi.genius2737.workers.dev');
  assert.equal(eas.build.preview.android.buildType, 'apk');
  const cfg = JSON.parse(read('modules/sangat-bgvoice/expo-module.config.json'));
  assert.deepEqual(cfg.platforms, ['android']);
});

test('it is wired end to end: the driver is mounted, the screens offer it, permission comes after the explanation', () => {
  const layout = read('app/_layout.tsx');
  assert.match(layout, /<OverlayDriver \/>/);
  assert.match(read('app/affirmations/voice.tsx'), /<OverOtherApps \/>/);
  assert.match(read('app/affirmations/background.tsx'), /<OverOtherApps /);
  const ui = read('src/affirmations/OverOtherApps.tsx');
  assert.ok(ui.indexOf('O.why') > -1 && ui.indexOf('O.why') < ui.indexOf("openPermission('overlay')"), 'the reason is shown before the settings button');
  assert.match(ui, /O\.androidOnly/);
  assert.match(ui, /setBgVoice\(\{ overOtherApps: false \}\)/, '"Not now" really switches it off');
  const drv = read('src/affirmations/OverlayDriver.tsx');
  assert.match(drv, /overlayConfigure/);
  assert.match(drv, /adoptSession/, 'a reopened app picks the running session up');
  assert.match(drv, /setAppForeground/);
  assert.ok(!/stop\(\)[\s\S]{0,40}return \(\) =>/.test(drv.split('overlayConfigure')[1] ?? ''), 'no clean-up clears the helper when the app closes');
});

test('web and iPhone say plainly that it works only in the Android app', () => {
  assert.match(O.androidOnly.en, /only in the Android app/);
  assert.match(O.androidOnly.en, /web/i);
  assert.match(O.androidOnly.en, /iPhone/);
  assert.equal(overlayState({ os: 'web', hasNative: false, inBuild: false, wanted: true, noticeAccepted: true, granted: false }), 'notAndroid');
});

test('words: English, Punjabi and Hindi for every string, and no claim about the mind or health', () => {
  let count = 0;
  for (const [k, x] of Object.entries(O)) {
    count++;
    for (const l of ['en', 'pa', 'hi']) assert.ok(String(x[l]).trim(), `${k}.${l}`);
    assert.ok(!/subliminal|subconscious|reprogram|hypno|rewire|cure|heal|treat(s|ment)|benefit|improve|boost|brain|mind/i.test(x.en), x.en);
  }
  assert.ok(count >= 15);
  assert.match(O.why.en, /Display over other apps/);
  assert.match(O.why.en, /Stop button/);
  assert.match(O.why.en, /does not read anything on your screen/);
});

test('the same Positive affirmations name is used, and the photosensitivity notice is exactly as before', () => {
  const t = read('src/affirmations/everywhereText.ts');
  assert.match(t, /title: \{ en: 'Positive affirmations'/);
  assert.match(t, /Faint words will fade in and out on your screen\. They are slow and soft, never flashing, and never more than one line at a time\. If you have photosensitive epilepsy or find moving images uncomfortable, please do not use this\. You can pause or switch it off at any time\./);
});

console.log(`\n${n} overlay tests passed`);
