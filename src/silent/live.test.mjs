// Run: node src/silent/live.test.mjs. Silent while it plays, for recordings over 20 minutes (Android): the wiring that a build of the
// app depends on. The sound itself: scripts/phone/shift-check.mjs (Kotlin on a computer) and scripts/phone/silent-long.mjs (emulator).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { longest, offered } from './choice.ts';
import { barsAt, barsNow } from './shift.ts';
const read = (f) => readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const plugin = createRequire(import.meta.url)('../../plugins/withSilentProcessor.js');
const KT = 'modules/sangat-bgvoice/android/src/main/java/expo/modules/sangatbgvoice';

test('no limit where the phone does it while it plays; the website and an older build keep 20 minutes', () => {
  const a = { on: true, can: true, recording: true, rounds: false, silentNow: false, seconds: 5400, readable: true };
  assert.equal(offered({ ...a, most: longest(1200, true) }), true);
  assert.equal(offered({ ...a, most: longest(1200, false) }), false);
  assert.match(read('src/silent/trackEnv.web.ts'), /export const live: Live \| null = null;/);
});
test('expo-audio as it is installed takes the change, once, and it can be made twice', () => {
  for (const [name, from, to] of plugin.CHANGES) {
    const now = read(`node_modules/expo-audio/android/${name}`), was = now.replace(to, () => from), done = plugin.change(was, from, to, name);
    assert.ok(done.includes(to) && !done.includes(from) === !to.includes(from), name);
    assert.equal(plugin.change(done, from, to, name), done);
  }
  assert.throws(() => plugin.change('something else', 'a line', 'b', 'x.kt'), /the expected line is not/);
});
test('expo-audio is compiled from source, the plugin is on, and Media3 is the same version', () => {
  assert.ok(JSON.parse(read('package.json')).expo.autolinking.android.buildFromSource.includes('expo-audio'));
  assert.ok(JSON.parse(read('app.json')).expo.plugins.includes('./plugins/withSilentProcessor'));
  const theirs = read('node_modules/expo-audio/android/build.gradle').match(/androidxMedia3Version = "([\d.]+)"/)[1];
  assert.equal(read('modules/sangat-bgvoice/android/build.gradle').match(/media3-exoplayer:([\d.]+)'/)[1], theirs);
});
test('never loud: the phone says yes before the recording is loaded, and the step goes before a normal one is', () => {
  const p = read('src/listen/PlayerProvider.tsx');
  assert.match(p, /if \(why === 'long' && live\) \{\n\s+if \(setLive\(true\)\) \{ sounds\(/);
  assert.match(p, /if \(!alive\) setLive\(false\);\n\s+player\.replace\(/);
  assert.match(read(`${KT}/SilentProcessor.kt`), /p\.on = on; \(player as ExoPlayer\)\.stop\(\)/, 'what was loaded is let go of, so its sound is set up anew');
  assert.match(read(`${KT}/SilentProcessor.kt`), /if \(!on\) return AudioProcessor\.AudioFormat\.NOT_SET/, 'normal sound: the step is left out');
});
test('the bars of a moment, both ways', () => {
  assert.deepEqual(barsNow('0129', 4), [0, 1, 2, 9]);
  assert.deepEqual(barsNow('', 3), [0, 0, 0]);
  assert.deepEqual(barsAt('0129', 3.5 / 12, 4), [0, 1, 2, 9]);
});
