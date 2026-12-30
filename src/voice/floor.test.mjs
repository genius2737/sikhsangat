// One sound at a time on the lesson pages (src/voice/floor.ts). Run: npm run test:floor (Node 22.18+)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { drop, hush, kirtanIs, ownerNow, subscribeOwner, take } from './floor.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const read = (f) => readFileSync(new URL('../../' + f, import.meta.url), 'utf8');

test('whoever starts takes the floor: the one before is stopped, once, and nobody stops itself', () => {
  const log = [];
  take('voice', () => log.push('voice')); take('voice', () => log.push('voice')); // the next sentence of the same voice
  assert.deepEqual(log, []);
  take('letter', () => log.push('letter'));
  assert.deepEqual(log, ['voice']); assert.equal(ownerNow(), 'letter');
  take('voice', () => log.push('voice')); assert.deepEqual(log, ['voice', 'letter']);
  hush(); assert.deepEqual(log, ['voice', 'letter', 'voice']);
  hush(); assert.equal(log.length, 3, 'nothing is left to stop');
});
test('the owner changes before the one before is stopped, so its own clean-up never silences the new sound', () => {
  let at = '';
  take('voice', () => { at = ownerNow(); }); take('letter', () => {});
  assert.equal(at, 'letter');
  let told = 0; const off = subscribeOwner(() => { told++; });
  take('letter', () => {}); assert.equal(told, 0); take('voice', () => {}); assert.equal(told, 1); off(); drop('voice');
});
test('kirtan pauses when a lesson sounds, and ends the lesson sound when it starts', () => {
  let paused = 0, ended = 0;
  kirtanIs(false, () => { paused++; }); take('letter', () => { ended++; }); assert.equal(paused, 0, 'nothing plays, nothing is paused');
  kirtanIs(true, () => { paused++; }); assert.equal(ended, 1, 'kirtan started while a letter sounded');
  take('letter', () => { ended++; }); assert.equal(paused, 1);
  kirtanIs(false, () => { paused++; }); assert.equal(ended, 1, 'pausing kirtan does not stop the letter');
});
test('a closed screen leaves the floor, but not for another', () => {
  let ended = 0;
  take('a', () => { ended++; }); take('b', () => { ended += 10; }); drop('a'); hush(); assert.equal(ended, 11);
  take('b', () => { ended++; }); drop('b'); hush(); assert.equal(ended, 11);
});
test('every sound of the lesson pages takes the floor', () => {
  assert.match(read('src/gurmukhi/useSound.ts'), /if \(s\.kind !== 'none'\) take\(id, stop\)/, 'a letter, sign or word');
  assert.match(read('src/learn/hooks.ts'), /take\(id, \(\) => \{ Speech\.stop\(\); \}\);\s*Speech\.stop\(\);\s*sayAloud/, 'Hear it');
  assert.match(read('src/voice/engine.ts'), /take\(id, \(\) => \{ setQ\(pauseQ\); Speech\.stop\(\)/, 'the voice that reads the lessons');
  assert.match(read('src/voice/components.tsx'), /take\(id, \(\) => \{ if \(player\.current\) freePlayer/, 'a bundled recording');
  for (const f of ['clipRecorder.ts', 'clipRecorder.web.ts']) assert.equal(read('src/gurmukhi/' + f).match(/\btake\(id,/g).length, 2, `${f}: the microphone, and hearing it back`);
  // The pages: Learn's own gate, the two pages without it, the recorder, and the bar of the reading voice (Learn Harmonium too).
  for (const [f, many] of [['src/learn/screens.tsx', 1], ['src/learn/pages/letters.tsx', 1], ['src/learn/pages/barakhadi.tsx', 2], ['src/learn/pages/record.tsx', 1], ['src/voice/components.tsx', 2]]) assert.equal(read(f).match(/<FloorLink \/>/g).length, many, f);
  assert.match(read('src/voice/FloorLink.tsx'), /useFocusEffect\(useCallback\(\(\) => hush, \[\]\)\)/, 'leaving the page ends its sound');
  assert.match(read('src/learn/games.tsx'), /const next = \(\) => \{\s*hush\(\)/); assert.match(read('src/learn/pages/talk.tsx'), /const top = useCallback\(\(\) => \{ hush\(\)/);
});
console.log(n + ' passed');
