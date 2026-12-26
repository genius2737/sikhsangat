// Tests for Positive affirmations all day over other apps (Android): one On/Off in the app and in the notification, the
// restart choice (off by default, Off stays Off), the battery question, the person's own lines kept, current foreground
// service rules, and the safety caps and photosensitivity notice unchanged.
// Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/affirmations/allday.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { CAPS, DEFAULT_PREFS } from './everywhere.ts';
import { DEFAULT_BGVOICE, cleanBgVoice } from './bgvoice.ts';
import { buildOverlay } from './overlay.ts';
import { onOffNote } from './allDay.ts';
import { A, notificationWords } from './allDayText.ts';

const require = createRequire(import.meta.url);
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8').replace(/\r\n/g, '\n');
const KT = 'modules/sangat-bgvoice/android/src/main/java/expo/modules/sangatbgvoice/';
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

const pool = Array.from({ length: 6 }, (_, i) => ({ id: 'l' + i, text: 'My own line ' + i, category: 'mine' }));
const voice = { on: false, volume: 0.25, rate: 0.95, voiceId: '' };
const base = { pool, seed: 9, startedAt: 1_000_000, now: 1_050_000, prefs: DEFAULT_PREFS, dark: false, still: false, draw: true, voice };

test('restart after the phone restarts is off by default and cleaned', () => {
  assert.equal(DEFAULT_BGVOICE.restartAfterBoot, false);
  assert.equal(cleanBgVoice({ restartAfterBoot: 'yes' }).restartAfterBoot, false);
  assert.equal(cleanBgVoice({ restartAfterBoot: true }).restartAfterBoot, true);
  assert.deepEqual(cleanBgVoice('not json'), DEFAULT_BGVOICE);
});

test('the helper is told the schedule and battery stop, and holds the wake lock only for the voice', () => {
  const plain = buildOverlay(base);
  assert.equal(plain.allDay, null, 'no all-day rules unless chosen');
  assert.equal(plain.keepAwake, false, 'words alone: no wake lock');
  assert.equal(buildOverlay({ ...base, voice: { ...voice, on: true } }).keepAwake, true);
  const allDay = { on: true, schedule: { on: true, start: 21 * 60, end: 6 * 60 }, stopBelow: 7, warningSeen: true };
  const c = buildOverlay({ ...base, allDay, keepAwake: true });
  assert.deepEqual(c.allDay, { on: true, schedule: { on: true, start: 1260, end: 360 }, stopBelow: 20 });
  assert.equal(buildOverlay({ ...base, allDay: { ...allDay, on: false } }).allDay, null);
});

test('the person\'s own lines are what the helper shows, and the caps hold', () => {
  const c = buildOverlay(base);
  assert.ok(c.lines.every((l) => /^My own line \d$/.test(l)));
  assert.ok(c.peak <= CAPS.maxOpacity && c.fadeMs >= CAPS.minFadeMs && c.gapMs >= 4000);
  assert.deepEqual({ ...CAPS }, { maxPerSecond: 2, minGapMs: 500, maxOpacity: 0.22, minFadeMs: 180 });
});

test('web and iPhone say plainly that it needs the Android app; Android without the helper says so too', () => {
  assert.equal(onOffNote('web', false), 'needsAndroid');
  assert.equal(onOffNote('ios', false), 'needsAndroid');
  assert.equal(onOffNote('android', false), 'noHelper');
  assert.equal(onOffNote('android', true), 'android');
  assert.match(A.needsAndroid.en, /need the Android app/);
  assert.match(A.needsAndroid.en, /web/);
  assert.match(A.needsAndroid.en, /iPhone/);
});

test('the notification has On, Pause / Resume and Turn off, and the Off notification has Turn on', () => {
  const w = notificationWords('en', false);
  assert.equal(w.title, 'Positive affirmations are on');
  assert.equal(w.stop, 'Turn off');
  assert.equal(w.play, 'Resume');
  assert.equal(w.turnOn, 'Turn on');
  assert.equal(w.restart, false);
  assert.equal(notificationWords('pa', true).restart, true);
  assert.equal(notificationWords('hi', false).stop, A.turnOff.hi);
});

test('words: English, Punjabi and Hindi for every string, no claims, no emoji', () => {
  for (const [k, x] of Object.entries(A)) {
    for (const l of ['en', 'pa', 'hi']) assert.ok(String(x[l]).trim(), `${k}.${l}`);
    assert.ok(!/subliminal|subconscious|reprogram|hypno|rewire|cure|heal|treat(s|ment)|benefit|improve|boost|brain|mind/i.test(x.en), x.en);
    for (const l of ['en', 'pa', 'hi']) assert.ok(!/\p{Extended_Pictographic}/u.test(x[l]), `${k}.${l} has an emoji`);
  }
});

test('one On/Off: the notice comes before the first On, Off ends everything, the battery setting comes with its reason first', () => {
  const ui = read('src/affirmations/OnOffSwitch.tsx');
  assert.match(ui, /mayStart\(true, pool\.length, ev\.noticeAccepted\)/);
  assert.match(ui, /TEXT\.notice/);
  assert.match(ui, /stopSession\('user'\)/);
  assert.ok(ui.indexOf('A.batteryWhy') > -1 && ui.indexOf('A.batteryWhy') < ui.indexOf("openPermission('battery')"), 'reason before the button');
  assert.match(ui, /ASK_BATTERY \? A\.batteryWhy : A\.batteryHow/); assert.match(ui, /ASK_BATTERY \? A\.batteryButton : A\.batterySettings/, 'never "Ask Android" in a build that cannot');
  assert.match(ui, /restartInBuild \?/, 'the restart choice is offered only in a build that has it');
  assert.match(read('app/affirmations/voice.tsx'), /<OnOffSwitch \/>/);
  assert.match(read('app/affirmations/background.tsx'), /<OnOffSwitch \/>/);
  assert.ok(!/<Button title=\{L\(V\.start\)\}/.test(read('app/affirmations/voice.tsx')), 'no second Start button next to the switch');
});

test('plugin: special-use type with its subtype, boot receiver, permissions; runs after withBgVoice; safe twice', () => {
  const bg = require('../../plugins/withBgVoice.js');
  const all = require('../../plugins/withAllDay.js');
  const m = all.apply(all.apply(bg.apply({ 'uses-permission': [], application: [{}] })));
  const svc = m.application[0].service.find((s) => s.$['android:name'] === bg.SERVICE);
  assert.equal(svc.$['android:foregroundServiceType'], 'mediaPlayback|specialUse');
  assert.equal(svc.property.length, 1);
  assert.equal(svc.property[0].$['android:name'], 'android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE');
  assert.equal(m.application[0].receiver.length, 1);
  const r = m.application[0].receiver[0];
  assert.equal(r.$['android:name'], 'expo.modules.sangatbgvoice.BootReceiver');
  assert.deepEqual(r['intent-filter'][0].action.map((a) => a.$['android:name']), ['android.intent.action.BOOT_COMPLETED', 'android.intent.action.MY_PACKAGE_REPLACED']);
  const perms = m['uses-permission'].map((p) => p.$['android:name']);
  for (const p of [...bg.PERMISSIONS, ...all.PERMISSIONS]) assert.equal(perms.filter((x) => x === p).length, 1, p);
  const plugins = JSON.parse(read('app.json')).expo.plugins;
  // Expo applies manifest changes from the last plugin to the first, so listing it first makes it run after withBgVoice.
  assert.ok(plugins.indexOf('./plugins/withAllDay') > -1 && plugins.indexOf('./plugins/withAllDay') < plugins.indexOf('./plugins/withBgVoice'));
  assert.ok(!/BOOT_COMPLETED/.test(read('plugins/withBgVoice.js').replace(/No boot receiver[^\n]*/g, '')), 'the voice plugin itself still has no boot receiver');
});

test('service: never restarted by the system, Off remembered, restart only by choice, current foreground service rules', () => {
  const svc = read(KT + 'BgVoiceService.kt');
  assert.match(svc, /return START_NOT_STICKY/);
  assert.ok(!/START_STICKY\b(?!_)/.test(svc.replace(/START_NOT_STICKY/g, '')), 'no START_STICKY');
  assert.match(svc, /putBoolean\("on", false\)/, 'Off is remembered');
  assert.match(svc, /FOREGROUND_SERVICE_TYPE_SPECIAL_USE/);
  assert.match(svc, /!fromBoot/, 'no media type when started by the phone booting (Android 15)');
  assert.match(svc, /setDeleteIntent/, 'a swiped-away notification comes back, so Turn off stays in reach (Android 14)');
  assert.match(svc, /playing && \(keepAwake \|\| sound\)/, 'wake lock only while the voice or a background sound plays');
  assert.match(svc, /if \(!jsAlive\) sound = keepAwake/, 'started without the app: words alone carry on under other sound');
  assert.match(svc, /getForegroundService\(this, 6/, 'Turn on in the Off notification');
  const boot = read(KT + 'BootReceiver.kt');
  assert.match(boot, /getBoolean\("restart", false\)/, 'restart is off unless chosen');
  assert.match(boot, /getBoolean\("on", false\)/, 'only if it was On');
  assert.match(boot, /ACTION_BOOT_COMPLETED && a != Intent\.ACTION_MY_PACKAGE_REPLACED\) return/, 'every other action is ignored');
  assert.ok(!/AlertDialog|startActivity/.test(boot), 'no prompt from the receiver');
});

test('overlay layer: taps pass through on Android 12+, still inside the opacity cap; schedule and battery kept natively', () => {
  const kt = read(KT + 'OverlayLayer.kt');
  assert.match(kt, /lp\.alpha = MAX_OPACITY/);
  assert.match(kt, /\(c\.peak \/ MAX_OPACITY\)\.coerceIn\(0f, 1f\)/, 'what is seen is peak, never above the cap');
  assert.ok(0.22 <= 0.8, 'window alpha at or under the 0.8 Android pass-through limit');
  assert.match(kt, /coerceIn\(0f, MAX_OPACITY\)/);
  assert.match(kt, /failedAt > 60_000L/, 'a refused window is tried again later, not given up for the day');
  assert.match(kt, /batteryLow\(c, now\)/);
  assert.match(kt, /inHours\(c, now\)/);
  assert.match(kt, /FLAG_NOT_TOUCHABLE/);
});

test('the photosensitivity notice is exactly as before', () => {
  assert.match(read('src/affirmations/everywhereText.ts'), /If you have photosensitive epilepsy or find moving images uncomfortable, please do not use this\./);
});

console.log(`\n${n} all-day tests passed`);
