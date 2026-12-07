// Tests for the app's Volume and the even-volume gain (src/listen/volume.ts). Run: npm run test:volume
import assert from 'node:assert/strict';
import * as V from './volume.ts';
import { embedVolume, widgetSetVolume, playerHtml, soundcloudHtml } from '../amritvela/logic.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log(`ok  : ${name}`); };

test('saved setting: defaults, bad input, clamped, Even volume on unless turned off', () => {
  assert.deepEqual(V.parseVolume(null), { level: 1, muted: false, even: true, boost: false });
  assert.deepEqual(V.parseVolume('not json'), { level: 1, muted: false, even: true, boost: false });
  assert.deepEqual(V.parseVolume('null'), { level: 1, muted: false, even: true, boost: false });
  assert.deepEqual(V.parseVolume('{"level":0.4,"muted":true,"even":false}'), { level: 0.4, muted: true, even: false, boost: false });
  assert.equal(V.parseVolume('{"level":7}').level, 1);
  assert.equal(V.parseVolume('{"level":-2}').level, 0);
  assert.equal(V.parseVolume('{"level":"x"}').level, 1);
  assert.equal(V.parseVolume('{"muted":"yes"}').muted, false, 'only true mutes');
  assert.equal(V.parseVolume('{}').even, true);
});

test('Quieter / Louder: 10% steps, whole percent, stop at 0 and 100', () => {
  assert.equal(V.stepLevel(1, 1), 1);
  assert.equal(V.stepLevel(1, -1), 0.9);
  assert.equal(V.stepLevel(0, -1), 0);
  let v = 0;
  for (let i = 0; i < 10; i++) v = V.stepLevel(v, 1);
  assert.equal(v, 1, 'ten steps up from 0 land on exactly 100%');
  assert.equal(V.percent(V.stepLevel(0.3, 1)), '40%');
  assert.equal(V.stepLevel(0.33, 1), 0.4, 'a dragged level snaps to the next step');
  assert.equal(V.setLevel(0.456), 0.46);
});

test('what is heard: muted is silent; level, karaoke mix and even-volume gain multiply', () => {
  assert.equal(V.effectiveGain({ level: 0.8, muted: true, mix: 1, track: 1 }), 0);
  assert.equal(V.effectiveGain({ level: 0.5, muted: false }), 0.5);
  assert.equal(V.effectiveGain({ level: 0.5, muted: false, mix: 0.5 }), 0.25);
  assert.equal(V.effectiveGain({ level: 1, muted: false, mix: 1, track: 0.5 }), 0.5);
  assert.equal(V.effectiveGain({ level: 2, muted: false, mix: 3, track: 9 }), 1, 'never above 1');
  assert.equal(V.volumeLabel({ level: 0.7, muted: false }), '70%');
  assert.equal(V.volumeLabel({ level: 0.7, muted: true }), 'Muted');
});

test('where a page cannot set volume: iPhone, iPod, iPad (also as a touch Mac); not Android, desktop or the phone app', () => {
  const iphone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1';
  const ipad = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15';
  const android = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36';
  assert.equal(V.volumeSupportOf({ os: 'web', userAgent: iphone }), 'mute-only');
  assert.equal(V.volumeSupportOf({ os: 'web', userAgent: 'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)' }), 'mute-only');
  assert.equal(V.volumeSupportOf({ os: 'web', userAgent: ipad, maxTouchPoints: 5 }), 'mute-only');
  assert.equal(V.volumeSupportOf({ os: 'web', userAgent: ipad, maxTouchPoints: 0 }), 'full', 'a real Mac sets volume');
  assert.equal(V.volumeSupportOf({ os: 'web', userAgent: android }), 'full');
  assert.equal(V.volumeSupportOf({ os: 'ios', userAgent: iphone }), 'full', 'the installed app sets its own volume on iPhone');
  assert.equal(V.volumeSupportOf({ os: 'android' }), 'full');
});

test('even-volume gain: only ever turns down, 1 when not measured, silence left alone', () => {
  assert.equal(V.trackGain(null, -18), 1);
  assert.equal(V.trackGain({ lufs: -18 }, null), 1);
  assert.equal(V.trackGain({ lufs: -12 }, -18), 0.501, '6 dB louder: about half');
  assert.equal(V.trackGain({ lufs: -18 }, -18), 1);
  assert.equal(V.trackGain({ lufs: -25 }, -18), 1, 'a quiet one cannot be boosted');
  assert.equal(V.trackGain({ lufs: -70 }, -18), 1, 'silence / broken measure');
  assert.equal(V.trackGain({ lufs: 5 }, -40), 0.05, 'floor, so a bad number never silences a track');
  assert.equal(V.trackGain({ lufs: Number.NaN }, -18), 1);
});

test('embedded players: 0-100 for YouTube / SoundCloud, Mute is 0, mute-only browsers get full or 0', () => {
  assert.equal(embedVolume({ level: 0.7, muted: false, support: 'full' }), 70);
  assert.equal(embedVolume({ level: 0.7, muted: true, support: 'full' }), 0);
  assert.equal(embedVolume({ level: 0.3, muted: false, support: 'mute-only' }), 100);
  assert.equal(embedVolume({ level: 0.3, muted: true, support: 'mute-only' }), 0);
  assert.deepEqual(JSON.parse(widgetSetVolume(40)), { method: 'setVolume', value: 40 });
});

test('our player pages call the providers\' own volume API and take ssSetVolume / { ssVolume }', () => {
  const yt = playerHtml();
  assert.match(yt, /player\.setVolume\(vol\)/);
  assert.match(yt, /if \(!player\.isMuted\(\)\) \{ player\.mute\(\); byApp = true; \}/, "Mute uses YouTube's own mute");
  assert.match(yt, /if \(byApp\) \{ byApp = false;/, 'and takes back only its own mute');
  assert.match(yt, /window\.ssSetVolume = function/);
  assert.match(yt, /e\.source === window\.parent && e\.data && typeof e\.data\.ssVolume === 'number'/);
  const sc = soundcloudHtml();
  assert.match(sc, /w\.setVolume\(vol\)/);
  assert.match(sc, /window\.ssSetVolume = function/);
});

test('embedded players on iPhone / iPad (browser or app WebView): YouTube mute only, SoundCloud nothing; elsewhere full', () => {
  assert.equal(V.embedSupportOf('YouTube', 'ios', 'full'), 'mute-only', "the iPhone app's WebView is Safari's engine");
  assert.equal(V.embedSupportOf('SoundCloud', 'ios', 'full'), 'none');
  assert.equal(V.embedSupportOf('YouTube', 'web', 'mute-only'), 'mute-only');
  assert.equal(V.embedSupportOf('SoundCloud', 'web', 'mute-only'), 'none');
  assert.equal(V.embedSupportOf('YouTube', 'android', 'full'), 'full');
  assert.equal(V.embedSupportOf('SoundCloud', 'web', 'full'), 'full');
});

console.log(`\n${n} volume tests passed`);
