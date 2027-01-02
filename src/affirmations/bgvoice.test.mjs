// Tests for the background voice (src/affirmations/bgvoice.ts): defaults off, safety caps untouched, no hidden sound, no claims.
// Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/affirmations/bgvoice.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CAPS, clampInterval, cleanPrefs, DEFAULT_PREFS, planFor, linesFor, clampOpacity, INTERVAL_RANGE } from './everywhere.ts';
import {
  LOUDS, isBehind, loudHere,
  DEFAULT_BGVOICE, VOLUME, allDayMayRun, batteryStops, capsFor, cleanBgVoice, clampVoiceVolume, effectiveVolume, inSchedule, lineForSlot, mayStart, nextPause,
  perHour, shownForMs, slotOf,
} from './bgvoice.ts';
import { createRequire } from 'node:module';
import { V, helpLines, statusText } from './bgvoiceText.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

test('on by default, in the app and in the dashboard list', () => {
  assert.match(fs.readFileSync('src/content.tsx', 'utf8'), /feat_bg_voice: 'on'/);
  const srv = fs.readFileSync('backend/server.js', 'utf8');
  assert.match(srv, /key: 'feat_bg_voice'/);
  assert.ok(/MVP_ON = \[[^\]]*feat_bg_voice/s.test(srv), 'on by default (it still needs Positive affirmations on)');
  assert.equal(DEFAULT_BGVOICE.voiceOn, false);
  assert.equal(DEFAULT_BGVOICE.allDay.on, false);
});
test('the on-screen caps are exactly as before', () => {
  assert.deepEqual({ ...CAPS }, { maxPerSecond: 2, minGapMs: 500, maxOpacity: 0.22, minFadeMs: 180 });
  for (const v of [5, 1, 0.5, NaN, '1', Infinity]) assert.ok(clampOpacity(v) <= 0.22);
  assert.ok(cleanPrefs({ opacity: 5 }).opacity <= 0.22);
});
test('the interval never goes below the floor and a line stays at least 500 ms', () => {
  for (const v of [0, 1, -3, NaN, 'x', null, 0.001]) { assert.ok(clampInterval(v) >= INTERVAL_RANGE.min); assert.ok(planFor('normal', v).gap >= 500); }
  for (const v of [0, 1, 10, 600, 99999]) { assert.ok(shownForMs(v) >= 500); assert.ok(planFor('normal', v).fade >= 180); }
  assert.equal(perHour(10), 360);
  assert.equal(perHour(0), Math.floor(3600 / INTERVAL_RANGE.min));
});
test('the voice is audible but low: never silent, never loud', () => {
  // Very soft and Silent (owner, 29 Dec 2026): 30 and 40 dB under, whatever the slider says, and anything odd is Heard.
  assert.deepEqual(['soft', 'softer', 'whisper', 'silent'].map((loud) => effectiveVolume({ ...DEFAULT_BGVOICE, volume: 0.6, loud })), [0.12, 0.03, 0.01, 1]);
  assert.deepEqual(LOUDS.map((loud) => isBehind({ loud })), [false, false, true, true, true], 'a voice that is well heard waits for kirtan');
  assert.equal(loudHere('silent', false), 'whisper'); assert.equal(loudHere('silent', true), 'silent'); assert.equal(loudHere('soft', false), 'soft');
  assert.equal(cleanBgVoice({ loud: 'x' }).loud, 'heard'); assert.equal(cleanBgVoice({ loud: 'silent' }).loud, 'silent');
  for (const v of [0, -1, NaN, undefined, 5]) { const c = clampVoiceVolume(v); assert.ok(c >= VOLUME.min && c <= VOLUME.max); }
  assert.ok(VOLUME.default >= 0.2 && VOLUME.default <= 0.4);
  assert.equal(effectiveVolume(DEFAULT_BGVOICE), VOLUME.default);
});
test('H16: other sound stops the voice, and only a press of Play starts it again', () => {
  const going = { paused: false, why: null };
  const stopped = nextPause(going, 'other-sound');
  assert.deepEqual(stopped, { paused: true, why: 'other' });
  assert.deepEqual(nextPause(stopped, 'focus-back'), stopped, 'it does not start by itself in the gap between two shabads');
  assert.deepEqual(nextPause(stopped, 'play'), going);
  // A phone call or a spoken direction: stopped for that moment, then on again.
  for (const e of ['focus-lost', 'focus-duck']) {
    const held = nextPause(going, e);
    assert.deepEqual(held, { paused: true, why: 'moment' }, e);
    assert.deepEqual(nextPause(held, 'focus-back'), going);
    assert.deepEqual(nextPause(held, 'other-sound'), stopped, 'kirtan started during the call: it stays stopped');
  }
  // The person's own Pause is never undone by the phone.
  const mine = nextPause(going, 'pause');
  assert.deepEqual(mine, { paused: true, why: 'user' });
  for (const e of ['focus-back', 'other-sound', 'focus-lost', 'tick', 'focus-held']) assert.deepEqual(nextPause(mine, e), mine, e);
});
test('kirtan takes the sound "for a moment", as a call does: the helper tells the two apart, and Turn off is in the notification (27 Dec 2026)', () => {
  const svc = fs.readFileSync('modules/sangat-bgvoice/android/src/main/java/expo/modules/sangatbgvoice/BgVoiceService.kt', 'utf8').replace(/\r\n/g, '\n');
  assert.match(svc, /lostAt = if \(change == AudioManager\.AUDIOFOCUS_LOSS_TRANSIENT\) SystemClock\.elapsedRealtime\(\) else 0L/, 'a spoken direction is not another player');
  assert.match(svc, /if \(!interrupted \|\| lostAt == 0L \|\| SystemClock\.elapsedRealtime\(\) - lostAt < TOOK_OVER_MS\) return false/);
  assert.match(svc, /return am\.mode == AudioManager\.MODE_NORMAL && am\.isMusicActive/);
  assert.match(svc, /if \(otherPlayerTookOver\(\)\) giveWay\(\)\n\s*onAction\?\.invoke\("tick"\)/);
  // Kirtan paused within a second or two (seen on Android 12, 14 and 16): the sound comes back with no call in between, so it stays stopped.
  assert.match(svc, /if \(interrupted && inCall\(\)\) callSeen = true/);
  assert.match(svc, /callSeen = inCall\(\); lostAt = /);
  assert.match(svc, /if \(interrupted && lostAt != 0L && !callSeen\) giveWay\(\)\n\s*else if \(interrupted\) \{ interrupted = false; setPlaying\(true\)/);
  // Android 13 and newer draw a media-style notification from the media session: Play / Pause only.
  assert.doesNotMatch(svc, /setStyle\(Notification\.MediaStyle/);
  assert.match(svc, /\.addAction\(toggle\)\.addAction\(stop\)/);
  // Pause and Play from the app carry no words: they may not write over Turn off, or over Punjabi and Hindi.
  assert.match(svc, /fun intent\(context: Context, action: String, title: String = "", text: String = "", pause: String = "", play: String = "", stop: String = ""\)/);
  assert.match(svc, /fun given\(key: String\) = intent\.getStringExtra\(key\)\?\.takeIf \{ it\.isNotEmpty\(\) \}/);
  assert.match(svc, /given\("stop"\)\?\.let \{ stopLabel = it \}/);
});
test('the keys of a headset: the kirtan keeps them under the words alone; only a voice that is heard takes them (2 Jan 2027)', () => {
  const kt = (f) => fs.readFileSync('modules/sangat-bgvoice/android/src/main/java/expo/modules/sangatbgvoice/' + f, 'utf8').replace(/\r\n/g, '\n');
  const svc = kt('BgVoiceService.kt'), tell = svc.slice(svc.indexOf('private fun tellPhone()'), svc.indexOf('private val keys'));
  // No session at all without sound: one that only says "paused" or "not active" can still be given the key.
  assert.match(tell, /^private fun tellPhone\(\) \{\n    if \(!running \|\| !sound\) \{ session\?\.release\(\); session = null; return \}/);
  assert.equal(svc.match(/MediaSession\(this/g).length, 1, 'made in one place only');
  assert.equal(svc.match(/setPlaybackState/g).length, 1, 'and the phone is told in that place only');
  assert.match(svc, /applyWake\(\)\n    tellPhone\(\)\n    show\(false\)/);
  assert.match(svc, /if \(!on && svc != null\) svc\.handler\.post \{ if \(!sound\) svc\.tellPhone\(\) \}/, 'the voice turned off while it runs');
  assert.match(kt('BgVoiceModule.kt'), /Function\("setSound"\) \{ on: Boolean -> BgVoiceService\.heard\(on\); true \}/);
  // A session with nothing behind it swallows the key: Pause and Play do what the notification's buttons do.
  assert.match(tell, /setCallback\(keys, handler\)/);
  const keys = svc.slice(svc.indexOf('private val keys'), svc.indexOf('fun applyWake'));
  assert.match(keys, /override fun onPlay\(\) \{ interrupted = false; onAction\?\.invoke\("play"\); setPlaying\(true\) \}/);
  assert.match(keys, /override fun onPause\(\) \{ interrupted = false; setPlaying\(false\); onAction\?\.invoke\("pause"\) \}/);
  assert.doesNotMatch(keys, /end\(/, 'no key turns it off');
  // The website has one place for these keys, and the players' sound mode is not changed under a recording: a call must stop it.
  const tsx = fs.readFileSync('src/affirmations/BackgroundVoice.tsx', 'utf8').replace(/\r\n/g, '\n');
  assert.match(tsx, /if \(!live \|\| !heard \|\| kirtan \|\| Platform\.OS !== 'web'/);
  // On Android the mixing mode never stays: the first kirtan under a voice is started in the same moment, and would not ask for the sound.
  assert.match(tsx, /const stays = Platform\.OS !== 'android' && live && \(vp\.voiceOn \|\| !!bgUrl\) && !kirtan;/);
  assert.match(tsx, /if \(!stays\) return;\n    setAudioModeAsync\(VOICE_AUDIO_MODE\)\.catch\(\(\) => \{\}\);\n    return \(\) => \{ setAudioModeAsync\(PLAYBACK\)/);
  assert.equal(tsx.match(/setAudioModeAsync\(VOICE_AUDIO_MODE\)/g).length, 2, 'there, and around the start of a sound of its own');
  // Put back also when the line is not played after all, and only after the last of two that start together.
  assert.match(tsx, /try \{ play\(\); \} finally \{\n\s+if \(!--mode\.current\.mixing && !mode\.current\.stays\) setAudioModeAsync\(PLAYBACK\)/);
});
test('H16: nothing speaks quieter under other sound any more, in the app or in the Android helper', () => {
  const kt = (f) => fs.readFileSync('modules/sangat-bgvoice/android/src/main/java/expo/modules/sangatbgvoice/' + f, 'utf8');
  const tsx = fs.readFileSync('src/affirmations/BackgroundVoice.tsx', 'utf8');
  assert.ok(!/DUCK_FACTOR|ducked/.test(tsx + fs.readFileSync('src/affirmations/bgvoice.ts', 'utf8')));
  assert.ok(!/voiceVolume \* 0\.5f/.test(kt('OverlayLayer.kt')));
  assert.match(kt('OverlayLayer.kt'), /isMusicActive && !t\.isSpeaking\) return/, 'after the app is closed the phone voice stays quiet too');
  const svc = kt('BgVoiceService.kt');
  const listener = svc.slice(svc.indexOf('setOnAudioFocusChangeListener'), svc.indexOf('focus = req'));
  assert.match(listener, /AUDIOFOCUS_LOSS -> \{ focus = null; giveWay\(\) \}/);
  assert.match(listener, /AUDIOFOCUS_LOSS_TRANSIENT, AudioManager\.AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK/);
  assert.ok(!/carry on quietly/.test(svc));
  assert.match(tsx, /'other-sound'/);
  assert.match(V.duckNote.en, /stops/);
  assert.match(V.pausedOther.en, /Play/);
});
test('the voice and the faint line pick the same line for the same moment, never twice in a row', () => {
  const pool = ['a', 'b', 'c', 'd'].map((id) => ({ id, text: id }));
  let last = '';
  for (let slot = 0; slot < 60; slot++) {
    const x = lineForSlot(pool, 7, slot);
    assert.deepEqual(x, lineForSlot(pool, 7, slot));
    assert.notEqual(x.id, last);
    last = x.id;
  }
  assert.equal(lineForSlot([], 1, 3), null);
  assert.equal(slotOf(1000, 0, 10000), 0);
  assert.equal(slotOf(10500, 0, 10000), 1);
  assert.equal(slotOf(-5, 0, 10000), 0);
});
test('long runs and two lines still never repeat, and unticked lines are left out', () => {
  for (const size of [2, 3]) {
    const pool = ['a', 'b', 'c'].slice(0, size).map((id) => ({ id, text: id }));
    for (let slot = 20000; slot < 20200; slot++) assert.notEqual(lineForSlot(pool, 3, slot).id, lineForSlot(pool, 3, slot - 1).id);
  }
  const rows = [{ id: '1', text: 'a', category: 'x' }, { id: '2', text: 'b', category: 'x' }];
  assert.deepEqual(linesFor(rows, 'all', ['1']).map((l) => l.id), ['2']);
  assert.deepEqual(cleanPrefs({ unticked: ['1', 5, null] }).unticked, ['1']);
});
test('cannot start without the switch, a line, or the accepted notice', () => {
  assert.deepEqual(mayStart(false, 3, true), { ok: false, why: 'feature' });
  assert.deepEqual(mayStart(true, 0, true), { ok: false, why: 'noLines' });
  assert.deepEqual(mayStart(true, 3, false), { ok: false, why: 'notice' });
  assert.deepEqual(mayStart(true, 3, true), { ok: true });
  assert.equal(DEFAULT_PREFS.noticeAccepted, false);
});
test('schedule, including overnight, and the battery stop', () => {
  const night = { on: true, start: 21 * 60, end: 6 * 60 };
  const at = (h) => new Date(2026, 0, 1, h, 0);
  assert.equal(inSchedule(night, at(23)), true);
  assert.equal(inSchedule(night, at(3)), true);
  assert.equal(inSchedule(night, at(12)), false);
  assert.equal(inSchedule({ ...night, on: false }, at(12)), true);
  assert.equal(batteryStops(0.15, false, 20), true);
  assert.equal(batteryStops(0.15, true, 20), false, 'charging');
  assert.equal(batteryStops(null, false, 20), false, 'unknown level never stops');
  assert.equal(batteryStops(0.05, false, 0), false, 'Never');
  assert.equal(allDayMayRun({ ...DEFAULT_BGVOICE.allDay, on: false }, at(23), 0.9, false), false, 'off by default');
  assert.equal(allDayMayRun({ on: true, schedule: night, stopBelow: 20, warningSeen: true }, at(12), 0.9, false), false);
  assert.equal(allDayMayRun({ on: true, schedule: night, stopBelow: 20, warningSeen: true }, at(23), 0.9, false), true);
});
test('saved choices are cleaned', () => {
  const c = cleanBgVoice({ volume: 9, source: 'x', speed: 'zzz', allDay: { on: true, stopBelow: 7, schedule: { on: true, start: -5, end: 99999 } } });
  assert.equal(c.volume, VOLUME.max); assert.equal(c.source, 'device'); assert.equal(c.speed, 'normal');
  assert.equal(c.allDay.stopBelow, 20); assert.equal(c.allDay.schedule.start, 0); assert.equal(c.allDay.schedule.end, 1439);
  assert.deepEqual(cleanBgVoice('not json'), DEFAULT_BGVOICE);
});
test('what each device can do is stated honestly', () => {
  assert.equal(capsFor('ios', false).runAllDay, false);
  assert.equal(capsFor('ios', false).overOtherApps, false);
  assert.equal(capsFor('web', false).runAllDay, false);
  assert.equal(capsFor('web', false).screenOff, 'none');
  assert.equal(capsFor('web', false, true).screenOff, 'installed-web');
  assert.equal(capsFor('android', false).runAllDay, false, 'no helper in this build');
  assert.equal(capsFor('android', true).runAllDay, true);
});
test('status card reads "Active: N lines, every N seconds, voice on"', () => {
  assert.equal(statusText(12, 10, true, 'en'), 'Active: 12 lines, every 10 seconds, voice on');
});
test('all text has English, Punjabi and Hindi, and makes no claim about the mind', () => {
  const all = [];
  const walk = (o) => { if (o && typeof o === 'object') { if ('en' in o && 'pa' in o && 'hi' in o) { for (const k of ['en', 'pa', 'hi']) { assert.ok(Array.isArray(o[k]) ? o[k].length : String(o[k]).trim(), 'empty ' + k); all.push(...[].concat(o[k])); } } else Object.values(o).forEach(walk); } };
  walk(V);
  assert.ok(all.length > 100);
  const bad = /subliminal|subconscious|reprogram|hypno|ultrasonic.*(play|use)|cure|heal|rewire/i;
  for (const s of helpLines('en')) assert.ok(!bad.test(s), s);
  for (const s of all.filter((x) => /[A-Za-z]{4}/.test(x))) assert.ok(!/subconscious|reprogram|hypno|rewire|cure/i.test(s), s);
});
test('L15: the buttons for size and faintness say so to a screen reader', () => {
  const page = fs.readFileSync('app/affirmations/voice.tsx', 'utf8');
  const stepper = (label) => page.slice(page.indexOf(`<Stepper label={L(V.${label})}`)).split('/>')[0];
  assert.match(stepper('size'), /minusLabel=\{L\(V\.smaller\)\} plusLabel=\{L\(V\.bigger\)\}/);
  assert.match(stepper('transparency'), /minusLabel=\{L\(V\.fainter\)\} plusLabel=\{L\(V\.clearer\)\}/);
  assert.match(stepper('mixVoice'), /V\.quieter/, 'a volume is still quieter and louder');
  assert.equal(V.fainter.en, 'Fainter'); assert.equal(V.smaller.en, 'Smaller');
});
test('the silent voice is made in one place only, and said plainly to the person', () => {
  const src = ['BackgroundVoice.tsx', 'bgvoice.ts', 'bgvoiceStore.ts'].map((f) => fs.readFileSync('src/affirmations/' + f, 'utf8')).join('\n') + fs.readFileSync('app/affirmations/voice.tsx', 'utf8');
  assert.ok(!/ultrasonic[^\n]*(frequency|hz)|19000|20000|encod/i.test(src), 'no other hidden-audio code');
  assert.match(V.silentWhat.en, /very high pitch that most adults do not hear.*Children, young people, dogs and cats may hear it, pets often clearly.*at least 1 metre from everyone, 2 metres at night, never under a pillow.*Stop if anyone hears it/); assert.match(V.behindNote.en, /not proven/);
});
test('Android helper: no boot receiver, foreground service of media type, wake lock bounded', () => {
  const plugin = fs.readFileSync('plugins/withBgVoice.js', 'utf8');
  assert.ok(!/RECEIVE_BOOT_COMPLETED|BOOT_COMPLETED/.test(plugin.replace(/No boot receiver[^\n]*/g, '')));
  assert.match(plugin, /foregroundServiceType': 'mediaPlayback'/);
  const svc = fs.readFileSync('modules/sangat-bgvoice/android/src/main/java/expo/modules/sangatbgvoice/BgVoiceService.kt', 'utf8');
  assert.match(svc, /WAKE_LOCK_MAX_MS/);
  assert.match(svc, /START_NOT_STICKY/);
  const { apply, PERMISSIONS } = createRequire(import.meta.url)('../../plugins/withBgVoice.js');
  const m = apply({ 'uses-permission': [], application: [{}] });
  const twice = apply(m);
  assert.equal(twice['uses-permission'].length, PERMISSIONS.length, 'safe to run twice');
  assert.equal(twice.application[0].service.length, 1);
});
test('no battery permission in the first store release; one setting in app.json brings it back (owner, 26 Dec 2026)', () => {
  const { apply, BATTERY, PERMISSIONS } = createRequire(import.meta.url)('../../plugins/withBgVoice.js');
  const app = JSON.parse(fs.readFileSync('app.json', 'utf8')).expo;
  assert.equal(app.extra.askBattery, false);
  const names = (o) => apply({ 'uses-permission': [], application: [{}] }, o)['uses-permission'].map((p) => p.$['android:name']);
  assert.ok(!names({ askBattery: app.extra.askBattery }).includes(BATTERY) && !names().includes(BATTERY) && !PERMISSIONS.includes(BATTERY));
  assert.deepEqual(names({ askBattery: true }), [...PERMISSIONS, BATTERY]);
  assert.ok(!app.android.permissions.some((p) => /BATTERY/.test(p)));
  assert.match(fs.readFileSync('plugins/withBgVoice.js', 'utf8'), /askBattery: !!cfg\.extra\?\.askBattery/);
  // Without it there is no button, and the words say where it is in the phone's settings and what to choose.
  const js = fs.readFileSync('src/affirmations/bgvoiceNative.ts', 'utf8');
  assert.match(js, /ASK_BATTERY = Constants\.expoConfig\?\.extra\?\.askBattery === true/);
  const page = fs.readFileSync('app/affirmations/voice.tsx', 'utf8');
  assert.match(page, /setting && !ok \? A\.batteryHow/); assert.match(page, /\{!ok && !setting \? <View/, 'no dead button');
});
console.log(`${n} tests passed`);
