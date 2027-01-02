// Next and Previous on the phone's lock screen, notification and headsets (src/listen/trackButtons.ts, the native helper
// modules/sangat-track-buttons, docs/LOCK-SCREEN.md). Run: npm run test:lock-screen
// What these tests cannot say: whether the buttons show on a phone. That needs a build and the list in docs/LOCK-SCREEN.md.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import * as T from './trackButtons.ts';
import * as Q from './queue.ts';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const read = (p) => readFileSync(join(ROOT, p), 'utf8').replace(/\r\n/g, '\n');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log(`ok  : ${name}`); };
const it = (k, kind = 'library') => ({ key: `${kind}:${k}`, id: k, kind, title: `T ${k}`, artist: `R ${k}`, theme: '', note: '', url: `https://x/${k}.mp3`, license: '' });

// A stand-in for expo-audio's player and for the native helper; both write into one list, so the order is checked too.
function stand(helper = true) {
  const did = [];
  let fail = false;
  const player = {
    setActiveForLockScreen: (on, meta, options) => did.push(['show', meta.title, options]),
    clearLockScreenControls: () => did.push(['clear']),
  };
  const native = { before: () => did.push(['before']), set: (b) => { if (fail) throw new Error('no'); did.push(['set', b.next, b.previous]); } };
  return { lock: T.lockScreen(player, helper ? native : null, (x) => ({ title: x.title, artist: x.artist, album: 'A' })), did, take: () => did.splice(0), breakIt: () => { fail = true; } };
}
const SECONDS = { showSeekForward: true, showSeekBackward: true };
const TRACKS = { showSeekForward: false, showSeekBackward: false };
const b = (next, previous) => ({ next, previous });

// The rule of PlayerProvider: what the list has for this item now.
const has = (mode, queue, current, history = [], failed = new Set()) => {
  const p = { queue, current, history, failed, rand: () => 0 };
  return T.buttonsFor({ kind: current.kind, hasNext: !!Q.nextOf(mode, p), hasPrev: !!Q.prevOf(mode, p) });
};

test('a button is there only while there is a track for it', () => {
  const list = ['a', 'b', 'c'].map((k) => it(k));
  assert.deepEqual(has('next', list, list[0]), b(true, false), 'first: no Previous');
  assert.deepEqual(has('next', list, list[1]), b(true, true));
  assert.deepEqual(has('next', list, list[2]), b(false, true), 'last: no Next');
  assert.deepEqual(has('next', [], list[0]), b(false, false), 'one track on its own');
  assert.deepEqual(has('next', [list[0]], list[0]), b(false, false), 'a list of one');
});
test('it follows Repeat, Repeat all, Stop, Shuffle and tracks that would not play', () => {
  const list = ['a', 'b', 'c'].map((k) => it(k));
  assert.deepEqual(has('all', list, list[2]), b(true, true), 'Repeat all goes round');
  assert.deepEqual(has('repeat', list, list[1]), b(true, true), 'Repeat this: Next still moves, as in the player');
  assert.deepEqual(has('stop', list, list[1]), b(true, true));
  assert.deepEqual(has('shuffle', list, list[0], [list[0].key]), b(true, false), 'Shuffle: nothing played before it yet');
  assert.deepEqual(has('shuffle', list, list[0], [list[2].key, list[0].key]), b(true, true));
  assert.deepEqual(has('next', list, list[1], [], new Set([list[2].key])), b(false, true), 'the only next one is dead');
});
test('live radio has neither, whatever the list says', () => {
  assert.deepEqual(T.buttonsFor({ kind: 'radio', hasNext: true, hasPrev: true }), b(false, false));
  assert.deepEqual(T.lockOptions('radio', b(false, false), true), { isLiveStream: true });
  assert.deepEqual(T.lockOptions('radio', b(false, false), false), { isLiveStream: true });
});
test('tracks take the place of the seconds; without the helper nothing changes', () => {
  assert.deepEqual(T.lockOptions('library', b(true, false), true), TRACKS);
  assert.deepEqual(T.lockOptions('library', b(false, false), true), SECONDS, 'on its own: the seconds, as before');
  assert.deepEqual(T.lockOptions('library', b(true, true), false), SECONDS, 'Expo Go, an old build, the web');
  const s = stand(false);
  s.lock.show(it('a'), b(true, true)); s.lock.update(b(false, true)); s.lock.update(b(false, false)); s.lock.unavailable(); s.lock.clear();
  assert.deepEqual(s.did, [['show', 'T a', SECONDS], ['clear']]);
});
test('every track: old handlers off, the title with it, then its buttons', () => {
  const s = stand();
  s.lock.show(it('a'), b(true, false));
  assert.deepEqual(s.take(), [['before'], ['show', 'T a', TRACKS], ['set', true, false]]);
  s.lock.show(it('b'), b(true, true));
  assert.deepEqual(s.take(), [['before'], ['show', 'T b', TRACKS], ['set', true, true]]);
  s.lock.show(it('live', 'radio'), b(false, false));
  assert.deepEqual(s.take(), [['before'], ['show', 'T live', { isLiveStream: true }], ['set', false, false]], 'radio takes them away');
});
test('a change while it plays only switches the buttons, unless they change places with the seconds', () => {
  const s = stand();
  s.lock.show(it('a'), b(true, false)); s.take();
  s.lock.update(b(true, false));
  assert.deepEqual(s.take(), [], 'no change, no call');
  s.lock.update(b(true, true));
  assert.deepEqual(s.take(), [['set', true, true]], 'Shuffle turned on');
  s.lock.update(b(false, false));
  assert.deepEqual(s.take(), [['before'], ['show', 'T a', SECONDS], ['set', false, false]]);
  s.lock.update(b(true, false));
  assert.deepEqual(s.take(), [['before'], ['show', 'T a', TRACKS], ['set', true, false]]);
});
test('Stop, and another sound of the app, leave nothing behind; Play takes the lock screen back', () => {
  const s = stand();
  s.lock.update(b(true, true)); s.lock.lost();
  assert.deepEqual(s.take(), [['before']], 'nothing shown yet: only the old handlers go');
  s.lock.show(it('a'), b(true, true)); s.take();
  s.lock.back(it('a'), b(true, true));
  assert.deepEqual(s.take(), [], 'still ours');
  s.lock.lost();
  assert.deepEqual(s.take(), [['before'], ['set', false, false]]);
  s.lock.update(b(true, false));
  assert.deepEqual(s.take(), [], 'not while the affirmations sound has it');
  s.lock.back(it('a'), b(true, true));
  assert.deepEqual(s.take(), [['before'], ['show', 'T a', TRACKS], ['set', true, true]]);
  s.lock.clear();
  assert.deepEqual(s.take(), [['clear'], ['set', false, false]]);
});
test('a phone that cannot put them up shows the seconds, now and for the next tracks', () => {
  const s = stand();
  s.lock.show(it('a'), b(true, true)); s.take();
  s.lock.unavailable();
  assert.deepEqual(s.take(), [['show', 'T a', SECONDS]]);
  s.lock.show(it('b'), b(true, true));
  assert.deepEqual(s.take(), [['show', 'T b', SECONDS]]);
  const t = stand(); t.breakIt();
  t.lock.show(it('a'), b(true, true));
  assert.deepEqual(t.take(), [['before'], ['show', 'T a', TRACKS], ['show', 'T a', SECONDS]], 'the call itself failed');
});
test('one press is one jump', () => {
  let t = 1000;
  const g = T.pressGate(() => t);
  assert.equal(g.allow('next'), true);
  t += 50; assert.equal(g.allow('next'), false, 'the same press by a second way');
  t += T.SAME_PRESS_MS; assert.equal(g.allow('next'), true, 'a second press is a second jump');
  t += 50; assert.equal(g.allow('previous'), true, 'the other way at once');
  t += 1000; g.started(); t += 100;
  assert.equal(g.allow('next'), false, 'the track had just moved on by itself, or by the button in the app');
  t += T.SAME_PRESS_MS; assert.equal(g.allow('next'), true);
});
test('two presses that reach the app late and together are still two; one press sent twice is still one (27 Dec 2026)', () => {
  let t = 10000;
  const g = T.pressGate(() => t);
  // Pressed at 8000 and 9000, both heard at 10000, as on a phone that was just woken.
  assert.equal(g.allow('previous', 8000), true); g.done();
  assert.equal(g.allow('previous', 9000), true, 'the second press counts'); g.done();
  assert.equal(g.allow('previous', 9050), false, 'the same press by a second way');
  // Next twice, late: the track the first one starts does not swallow the second.
  t = 20000;
  assert.equal(g.allow('next', 18000), true); g.started(); g.done();
  assert.equal(g.allow('next', 19000), true); g.started(); g.done();
  // A press made just before a track moved on by itself still does not skip the new one.
  t = 30000; g.started();
  assert.equal(g.allow('next', 29900), false);
  assert.equal(g.allow('next', 30400), true);
  assert.match(read('modules/sangat-track-buttons/android/src/main/java/expo/modules/sangattrackbuttons/TrackButtonsModule.kt'), /"at" to System\.currentTimeMillis\(\)/, 'the phone says when');
});
test('the player uses it: same functions as its own buttons, no timer, the web untouched', () => {
  const src = read('src/listen/PlayerProvider.tsx');
  assert.match(src, /lockScreen\(player, nativeButtons\(player\), metaOf\)/);
  assert.match(src, /lock\.show\(it, lockButtons\(it\)\)/);
  assert.match(src, /lock\.update\(buttonsFor\(\{ kind: item\.kind, hasNext, hasPrev \}\)\)/);
  const press = src.slice(src.indexOf('Phone lock screen, notification and headsets'), src.indexOf('Web lock screen / notification controls'));
  assert.match(press, /if \(Platform\.OS === 'web'\) return;/);
  assert.match(press, /gate\.allow\(a, at\)\) \{ try \{ if \(a === 'next'\) ctl\.current\.next\(\); else ctl\.current\.prev\(\); \} finally \{ gate\.done\(\); \} \}/);
  assert.doesNotMatch(press, /setTimeout|setInterval/);
  assert.match(src, /ctl\.current = \{[^\n]*next, prev,/);
  assert.match(read('src/listen/trackButtonsNative.ts'), /Platform\.OS === 'web' \? null : requireOptionalNativeModule/);
  assert.match(read('src/affirmations/player.ts'), /lockScreenTaken\(\);[^\n]*\n\s*bg\.setActiveForLockScreen/);
});

const M = 'modules/sangat-track-buttons';
const K = `${M}/android/src/main/java/expo/modules/sangattrackbuttons`;
test('the native helper is one Expo module with both phones in it, and both sides use the same names', () => {
  const cfg = JSON.parse(read(`${M}/expo-module.config.json`));
  assert.deepEqual(cfg.platforms, ['apple', 'android']);
  const kt = read(`${K}/TrackButtonsModule.kt`), swift = read(`${M}/ios/TrackButtonsModule.swift`), ts = read('src/listen/trackButtonsNative.ts');
  assert.deepEqual(cfg.android.modules, [`${/^package (.*)$/m.exec(kt)[1]}.${/class (\w+) : Module/.exec(kt)[1]}`]);
  assert.deepEqual(cfg.apple.modules, [/public class (\w+): Module/.exec(swift)[1]]);
  for (const s of [kt, swift]) {
    assert.match(s, /Name\("SangatTrackButtons"\)/);
    assert.match(s, /Events\("onTrackButton"\)/);
    assert.match(s, /Function\("setTrackButtons"\)/);
  }
  assert.match(swift, /Function\("beforeLockScreen"\)/);
  for (const w of ['SangatTrackButtons', 'onTrackButton', 'setTrackButtons', 'beforeLockScreen']) assert.ok(ts.includes(w), w);
});
test('Android adds no permission, no service, no session and no notification channel of its own', () => {
  const manifest = read(`${M}/android/src/main/AndroidManifest.xml`);
  assert.doesNotMatch(manifest, /uses-permission|<service|<receiver|<activity/);
  const all = readdirSync(join(ROOT, K)).map((f) => read(`${K}/${f}`)).join('\n');
  assert.doesNotMatch(all, /MediaSession\.Builder|MediaSessionCompat|NotificationChannel|startForeground/);
});
// The helper stands on what expo-audio does inside. A new expo-audio must be looked at again before this test is changed:
// docs/LOCK-SCREEN.md, "When expo-audio is updated", says what to look for.
test('expo-audio and Media3 are the versions the helper was written against', () => {
  const pkg = 'node_modules/expo-audio';
  assert.equal(JSON.parse(read(`${pkg}/package.json`)).version, '57.0.5', 'expo-audio changed: see docs/LOCK-SCREEN.md, "When expo-audio is updated"');
  const theirs = /androidxMedia3Version = "([^"]+)"/.exec(read(`${pkg}/android/build.gradle`))[1];
  const ours = [...read(`${M}/android/build.gradle`).matchAll(/androidx\.media3:[\w-]+:([\d.]+)'/g)].map((m) => m[1]);
  assert.equal(ours.length, 2);
  for (const v of ours) assert.equal(v, theirs, 'the helper must be built with the Media3 version expo-audio brings');
});
test('what the helper relies on inside expo-audio is still there', () => {
  const a = 'node_modules/expo-audio/android/src/main/java/expo/modules/audio';
  const service = read(`${a}/service/AudioControlsService.kt`), callback = read(`${a}/service/AudioMediaSessionCallback.kt`);
  assert.match(read(`${a}/AudioPlayer.kt`), /\n  val serviceConnection = AudioPlaybackServiceConnection/);
  assert.match(read(`${a}/service/AudioPlaybackServiceConnection.kt`), /var playbackServiceBinder: AudioPlaybackServiceBinder\? = null\n    private set/);
  assert.match(service, /addSession\(session\)/);
  assert.match(service, /get\(\) = currentPlayer\?\.hashCode\(\)/, 'the id of its notification');
  assert.match(callback, /\.remove\(Player\.COMMAND_SEEK_TO_NEXT\)/, 'why the commands have to be allowed again');
  const ios = read('node_modules/expo-audio/ios/MediaController.swift');
  assert.doesNotMatch(ios, /nextTrackCommand|previousTrackCommand/, 'expo-audio leaves these two to us');
  // The six that beforeLockScreen() clears are exactly the ones expo-audio adds to.
  const added = new Set([...ios.matchAll(/remoteCommandCenter\.(\w+)\.addTarget/g)].map((m) => m[1]));
  const swift = read(`${M}/ios/TrackButtonsModule.swift`);
  const cleared = new Set([...swift.slice(swift.indexOf('let used'), swift.indexOf('used.forEach')).matchAll(/center\.(\w+Command)/g)].map((m) => m[1]));
  assert.deepEqual([...cleared].sort(), [...added].sort());
});
test('the background permissions it needs are the ones the app already has', () => {
  const app = JSON.parse(read('app.json')).expo;
  assert.ok(app.ios.infoPlist.UIBackgroundModes.includes('audio'));
  assert.ok(app.plugins.some((p) => (Array.isArray(p) ? p[0] : p) === 'expo-audio'), 'its plugin adds the Android playback service');
});
test('Play from the lock screen, the notification or a headset asks the phone for the sound, so a call stops it (27 Dec 2026)', () => {
  // expo-audio asks for audio focus in its own play and replace only, and gives it back at every pause.
  const theirs = read('node_modules/expo-audio/android/src/main/java/expo/modules/audio/AudioModule.kt');
  assert.match(theirs, /Function\("play"\)[\s\S]{0,400}requestAudioFocus\(\)\n\s*\}\n\s*player\.ref\.play\(\)/);
  const K2 = `${M}/android/src/main/java/expo/modules/sangattrackbuttons`;
  const buttons = read(`${K2}/TrackButtonsPlayer.kt`), link = read(`${K2}/TrackButtonsLink.kt`);
  assert.match(buttons, /override fun play\(\) \{ pressed\("play"\); super\.play\(\) \}/);
  assert.match(buttons, /override fun setPlayWhenReady\(playWhenReady: Boolean\) \{ if \(playWhenReady\) pressed\("play"\); super\.setPlayWhenReady\(playWhenReady\) \}/);
  assert.ok(link.indexOf('session.player = buttons') < link.indexOf('if (!w.next && !w.previous)'), 'radio and a recording on its own too');
  assert.match(read('src/listen/PlayerProvider.tsx'), /else if \(a === 'play'\) \{ if \(itemRef\.current\) hold\.ask\(\); \}/);
});
test('after a jump or a slow moment the phone is asked for the sound again, so a call still stops it (27 Dec 2026)', () => {
  // expo-audio gives the sound back whenever its player is not playing, loading included, and goes on by itself without it.
  const theirs = read('node_modules/expo-audio/android/src/main/java/expo/modules/audio/AudioModule.kt');
  assert.match(theirs, /onPlaybackStateChange = \{ isPlaying ->\n\s*if \(!isPlaying && shouldReleaseFocus\(\)\) \{\n\s*releaseAudioFocus\(\)/);
  const phone = { playing: false, focus: false, asked: 0, play() { if (!this.focus) this.asked++; this.focus = true; this.playing = true; }, pause() { this.playing = false; } };
  const now = (playing, isBuffering) => ({ playing, isBuffering, isLoaded: !isBuffering });
  const hold = T.soundHold(phone, true);
  phone.play(); hold.heard(now(true, false));
  assert.ok(phone.focus); assert.equal(phone.asked, 1, 'asked once at the start');
  hold.heard(now(true, false)); hold.heard(now(true, false));
  // A jump: it loads (the sound is given back), then goes on by itself.
  phone.playing = false; phone.focus = false; hold.heard(now(true, true));
  assert.ok(!phone.focus, 'not while it loads');
  phone.playing = true; hold.heard(now(true, false));
  assert.ok(phone.focus, 'it holds the sound again'); assert.equal(phone.asked, 2);
  // Pause pressed just before that status arrives: it stays paused.
  phone.playing = false; phone.focus = false; hold.heard(now(true, true)); hold.heard(now(true, false));
  assert.ok(!phone.playing && !phone.focus);
  // Not on the web or on an iPhone.
  const web = { playing: true, play() { throw new Error('not here'); }, pause() { throw new Error('not here'); } };
  T.soundHold(web, false).heard(now(true, false));
  assert.match(read('src/listen/PlayerProvider.tsx'), /lastStatus\.current = s;\n\s*if \(itemRef\.current\) hold\.heard\(s\);/);
  assert.match(read('src/listen/PlayerProvider.tsx'), /soundHold\(player, Platform\.OS === 'android'\)/);
});
// Android 16, 29 December 2026: Pause pressed the moment a track had started did nothing. The question "still playing?" and
// the play that asks for the sound are two calls to the phone, and the Pause came in between.
test('a Pause that falls inside the asking stays a Pause', () => {
  const now = (playing, isBuffering = false, isLoaded = true) => ({ playing, isBuffering, isLoaded });
  const make = () => {
    const p = { on: true, slip: false, plays: 0, pauses: 0,
      get playing() { const was = this.on; if (this.slip) { this.slip = false; this.on = false; } return was; },
      play() { this.on = true; this.plays++; }, pause() { this.on = false; this.pauses++; } };
    return { p, hold: T.soundHold(p, true) };
  };
  // At the start of a track: the phone's reports arrive in the order they happened.
  let { p, hold } = make();
  p.slip = true; hold.heard(now(true)); assert.ok(p.on, 'the asking undid the Pause');
  hold.heard(now(false)); hold.heard(now(true)); assert.ok(!p.on, 'and the reports of the Pause and of the asking put it right');
  hold.heard(now(false)); assert.ok(!p.on); assert.equal(p.plays, 1); assert.equal(p.pauses, 1);
  // Play and then Pause at once on the lock screen: the app hears of the Play after the Pause.
  ({ p, hold } = make());
  p.on = false; hold.ask(); assert.ok(!p.on, 'already paused: the asking starts nothing'); assert.equal(p.plays, 0);
  p.on = true; p.slip = true; hold.ask(); hold.heard(now(false)); hold.heard(now(true)); assert.ok(!p.on);
  // Pause and then Play at once on the lock screen: it goes on.
  ({ p, hold } = make());
  hold.heard(now(true)); hold.heard(now(false)); hold.heard(now(true)); hold.ask(); assert.ok(p.on);
  // The same, and the app hears of the Play before the report of that Pause (Android 16, 31 December 2026: Play did nothing).
  ({ p, hold } = make());
  hold.heard(now(true)); p.on = false; p.on = true; hold.ask(); hold.heard(now(false)); assert.ok(p.on, 'the late report is of the older Pause'); assert.equal(p.pauses, 0);
  p.on = false; hold.heard(now(true)); hold.heard(now(false)); assert.ok(!p.on, 'and a Pause after it stays a Pause');
  // Pause and then Play in the app itself: the late report of that Pause stops nothing.
  ({ p, hold } = make());
  hold.heard(now(true)); p.pause(); hold.chosen(); p.play(); p.pauses = 0;
  hold.heard(now(false)); assert.ok(p.on); assert.equal(p.pauses, 0);
  // A new track (not loaded yet) and a jump (loading) are not a Pause.
  ({ p, hold } = make());
  hold.heard(now(true)); hold.heard(now(false, false, false)); hold.heard(now(true, true)); assert.ok(p.on); assert.equal(p.pauses, 0);
  // An ordinary Pause: nothing is pressed a second time.
  ({ p, hold } = make());
  hold.heard(now(true)); p.on = false; hold.heard(now(false)); assert.equal(p.pauses, 0);
  // Every play of the app itself says so first; the only other ones are the asking.
  const src = read('src/listen/PlayerProvider.tsx');
  assert.equal((src.match(/playSafely\(player\)/g) || []).length, 1, 'only inside playNow');
  assert.match(src, /hold\.chosen\(\);\s*playSafely\(player\)/);
  assert.match(src, /a === 'play'\) \{ if \(itemRef\.current\) hold\.ask\(\); \}/);
});
// A headset's Pause and then Play, a tenth of a second later, on a phone that is busy: the recording stayed paused (Android 14 and 16, 31 December
// 2026 to 3 January 2027; taken for a phone that was not asked for the sound). The phone tells of every change in the order it happened, those
// that the asking itself made too; the app hears of each of them some moments late.
test('Pause and then Play of a headset, however late the app hears of them, goes on; Play and then Pause stays paused', () => {
  const run = (presses, heardBefore, slipAt = 0) => {
    let looks = 0;
    const line = []; // what the app has not heard yet
    const p = { on: false, set(v) { if (v !== this.on) { this.on = v; line.push({ playing: v, isBuffering: false, isLoaded: true }); } }, get playing() { const was = this.on; if (was && ++looks === slipAt) { this.set(false); slipped = true; } return was; }, play() { this.set(true); }, pause() { this.set(false); } };
    let slipped = false;
    const hold = T.soundHold(p, true), hear = () => { const e = line.shift(); if (e === 'play') hold.ask(); else hold.heard(e); };
    hold.chosen(); p.play();
    for (let i = 0; line.length && i < 50; i++) hear();
    presses.forEach((a, i) => { if (a === 'play') line.push('play'); p.set(a === 'play'); for (let n = heardBefore[i] ?? 0; n > 0 && line.length; n--) hear(); });
    let i = 0; for (; line.length && i < 50; i++) hear();
    assert.ok(i < 50, 'it comes to rest');
    return slipAt && !slipped ? null : p.on;
  };
  assert.equal(run([], [], 1), false, 'a Pause inside the very first asking'); assert.equal(run([], [], 2), null, 'and it asks once');
  for (const presses of [['pause', 'play'], ['pause', 'play', 'pause'], ['pause', 'play', 'pause', 'play'], ['pause', 'play', 'pause', 'play', 'pause'], ['pause']]) {
    for (let k = 0; k < 4 ** presses.length; k++) {
      const before = presses.map((_, i) => Math.floor(k / 4 ** i) % 4);
      assert.equal(run(presses, before), presses.at(-1) === 'play', `${presses}, heard of after each: ${before}`);
    }
  }
});
// The app files of 1.0.19 tell of the press after the player plays, and take their pages from here.
test('the same on an app file of 1.0.19', () => {
  const run = (presses, before) => {
    const line = [], p = { on: false, set(v) { if (v !== this.on) { this.on = v; line.push({ playing: v, isBuffering: false, isLoaded: true }); } }, get playing() { return this.on; }, play() { this.set(true); }, pause() { this.set(false); } };
    const hold = T.soundHold(p, true), hear = () => { const e = line.shift(); if (e === 'play') hold.ask(); else hold.heard(e); };
    hold.chosen(); p.play(); for (let i = 0; line.length && i < 50; i++) hear();
    presses.forEach((a, i) => { p.set(a === 'play'); if (a === 'play') line.push('play'); for (let n = before[i]; n > 0 && line.length; n--) hear(); });
    let i = 0; for (; line.length && i < 50; i++) hear(); assert.ok(i < 50, 'it comes to rest'); return p.on;
  };
  for (const presses of [['pause'], ['pause', 'play'], ['pause', 'play', 'pause', 'play']]) for (let k = 0; k < 4 ** presses.length; k++) { const before = presses.map((_, i) => Math.floor(k / 4 ** i) % 4); assert.equal(run(presses, before), presses.at(-1) === 'play', `${presses}, heard of after each: ${before}`); }
});
// Android 16, 2 January 2027: Next, and the track stayed paused. A phone that is busy tells of the track before for some seconds after Next: that one
// went back to its start for its loudness and played on, and was then paused by the app itself, for the next one.
test('what a busy phone still tells of the track before does not pause the next one, and a Pause of the listener still does', () => {
  const sound = (playing, isBuffering = false) => ({ playing, isBuffering, isLoaded: !isBuffering });
  for (const late of [[], [sound(true)], [sound(true, true), sound(true)], [sound(true), sound(true, true), sound(true), sound(true)], [sound(true, true), sound(true), sound(true, true), sound(true)]]) for (const quick of [true, false]) {
    const line = [], p = { on: false, plays: 0, get playing() { return this.on; }, play() { this.plays++; if (!this.on) { this.on = true; line.push(sound(true)); } }, pause() { if (this.on) { this.on = false; line.push(sound(false)); } } };
    const hold = T.soundHold(p, true), hear = () => { while (line.length) hold.heard(line.shift()); };
    hold.chosen(); p.play(); hear();
    line.push(...late); // not heard of yet when Next is pressed: as begin() in PlayerProvider does it
    hold.change(); p.pause(); line.push(sound(false, true)); hold.chosen();
    if (quick) p.play(); else { hear(); p.play(); }
    p.plays = 0; hear();
    assert.ok(p.on, `the next one plays, after ${late.length} late reports`); assert.equal(p.plays, 1, 'and the phone is asked for the sound, once');
    p.pause(); hear(); assert.ok(!p.on, 'Pause pauses it'); hold.ask(); assert.ok(!p.on); p.on = true; line.push(sound(true)); hear(); assert.ok(p.on, 'and Play plays it');
  }
  assert.match(read('src/listen/PlayerProvider.tsx'), /hold\.change\(\);[\s\S]{0,420}player\.pause\(\);[\s\S]{0,20}\n\s*if \(!alive\) setLive\(false\);\n\s*player\.replace\(/);
});
// Android 14, 29 December 2026: Pause pressed just after Next went to an empty session of another player of the app.
test('the empty media sessions of the other players are closed while a recording has the lock screen', () => {
  const K2 = 'modules/sangat-track-buttons/android/src/main/java/expo/modules/sangattrackbuttons';
  const idle = read(`${K2}/IdleSessions.kt`), theirs = read('node_modules/expo-audio/android/src/main/java/expo/modules/audio/AudioUtils.kt');
  const name = theirs.match(/\.setId\("(\w+_)\$\{player\.hashCode\(\)\}"\)/)?.[1];
  assert.ok(name && idle.includes(`"${name}"`), "expo-audio's own name for them");
  const link = read(`${K2}/TrackButtonsLink.kt`);
  assert.match(link, /session == null\) \{ later\(\); return \}\n\s*IdleSessions\.close\(\)/, 'only once the real session is up');
  assert.match(read(`${K2}/TrackButtonsPlayer.kt`), /onIsPlayingChanged\(isPlaying\)\n\s*IdleSessions\.close\(\)/, 'and one made later');
});
test('the owner has a list to tick on a phone', () => {
  assert.ok(existsSync(join(ROOT, 'docs/LOCK-SCREEN.md')));
  assert.match(read('docs/PHONE-TEST.md'), /LOCK-SCREEN\.md/);
});
console.log(`${n} lock screen tests passed`);
