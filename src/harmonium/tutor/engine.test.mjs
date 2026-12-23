// Tests for src/harmonium/tutor/engine.ts. Run: npm run test:harmonium-tutor-core (Node 22.18+)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  BELLOWS_HAND, COUNT_IN, fingerFromThumb, fingerName, handWords, IDLE_CAP_MS, judge, KEYS_HAND, keysToNotation, nextTarget, pressKey, REPEAT_MAX, results,
  sessionFromNotation, TUTOR_CORE_FLAG, tutorCoreOn, weakDrill, weakNotes,
} from './engine.ts';
import { beatMs } from '../logic.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const S = 12, R = 14, G = 16, M = 17, P = 19;
// Press keys one after another, `gap` ms apart, starting at `t0`.
const play = (s, keys, gap = 1000, t0 = 0) => keys.reduce((acc, k, i) => pressKey(acc, k, t0 + i * gap), s);

test('the switch: its own name, and it also needs Learn Harmonium', () => {
  assert.equal(TUTOR_CORE_FLAG, 'feat_harm_tutor_core');
  const cfg = (o) => (f) => o[f] !== 'off';
  assert.equal(tutorCoreOn(cfg({ harmonium: 'on', harm_tutor_core: 'on' })), true);
  assert.equal(tutorCoreOn(cfg({ harmonium: 'on', harm_tutor_core: 'off' })), false);
  assert.equal(tutorCoreOn(cfg({ harmonium: 'off', harm_tutor_core: 'on' })), false);
});

test('the switch is off by default and wired like the other features, with its admin switch', () => {
  const read = (p) => readFileSync(new URL('../../../' + p, import.meta.url), 'utf8');
  assert.match(read('src/content.tsx'), /feat_harm_tutor_core: 'off'/);
  const server = read('backend/server.js');
  assert.match(server, /key: 'feat_harm_tutor_core'/);
  assert.doesNotMatch(server.match(/const MVP_ON = \[[\s\S]*?\];/)[0], /'feat_harm_tutor_core'/, 'off by default (not in MVP_ON)');
  assert.match(read('backend/admin.html'), /feat_harm_tutor_core: '/);
  assert.match(read('backend/adminpreview.js'), /flag: 'feat_harm_tutor_core'/);
  assert.match(read('docs/FEATURE-SWITCHES.md'), /`feat_harm_tutor_core` \| off/);
  assert.match(read('package.json'), /"test:harmonium-tutor-core":/);
});

test('bad notation gives no session; a good one starts clean', () => {
  assert.equal(sessionFromNotation('x', 'S Q R'), null);
  const s = sessionFromNotation('x', 'S R G');
  assert.equal(s.steps.length, 3);
  assert.equal(s.done, false);
  assert.equal(s.startedAt, null);
  assert.deepEqual(results(s), { notes: 0, slips: 0, accuracy: null, speed: null, avgMs: null, onTime: null, weak: [], done: false });
});

test('the next key: name, octave, Western name, right hand and finger', () => {
  const s = sessionFromNotation('x', 'S R G M P');
  const t = nextTarget(s);
  assert.equal(t.key, S);
  assert.equal(t.name, 'Sa');
  assert.equal(t.octave, 'middle');
  assert.equal(t.western, 'C4');
  assert.equal(t.hand, 'right');
  assert.equal(t.finger, 1);
  assert.equal(t.index, 0);
  assert.equal(t.total, 5);
  assert.equal(t.words, 'Press Sa (middle octave). Right hand, finger 1 (thumb).');
  assert.deepEqual(s.steps.map((x) => x.finger), [1, 2, 3, 4, 5]);
  assert.equal(nextTarget({ ...s, shift: 2 }).western, 'D4', 'the Sa selector changes the Western name only');
  assert.equal(KEYS_HAND, 'right');
  assert.equal(BELLOWS_HAND, 'left');
});

test('finger names, and no made-up finger where the plan has none', () => {
  assert.equal(fingerName(3), 'middle finger');
  assert.equal(fingerName(null), '');
  assert.equal(fingerName(9), '');
  assert.equal(handWords(null), 'Right hand, any comfortable finger.');
  // A komal note is outside the finger plan: no numbers for the whole piece rather than a wrong one.
  const k = sessionFromNotation('x', 'S r G');
  assert.deepEqual(k.steps.map((x) => x.finger), [null, null, null]);
  assert.equal(nextTarget(k).words, 'Press Sa (middle octave). Right hand, any comfortable finger.');
});

test('a fixed hand position: fingers counted along the white keys from the thumb', () => {
  assert.equal(fingerFromThumb(S, S), 1);
  assert.equal(fingerFromThumb(P, S), 5);
  assert.equal(fingerFromThumb(24, M), 5, 'thumb on Ma: high Sa is the little finger');
  assert.equal(fingerFromThumb(21, S), null, 'Dha is out of reach with the thumb on Sa');
  assert.equal(fingerFromThumb(11, S), null, 'below the thumb');
  assert.equal(fingerFromThumb(13, S), null, 'a black key has no number here');
  const s = sessionFromNotation('x', 'G R G', { thumb: S });
  assert.deepEqual(s.steps.map((x) => x.finger), [3, 2, 3], 'the hand plan would have put the thumb on Re');
});

test('a right key moves on; a wrong key stays, is counted and gets plain help', () => {
  let s = sessionFromNotation('x', 'S R G');
  s = pressKey(s, S, 0);
  assert.equal(s.feedback.kind, 'right');
  assert.equal(nextTarget(s).key, R);
  s = pressKey(s, G, 500);
  assert.equal(s.feedback.kind, 'wrong');
  assert.equal(s.feedback.want, R);
  assert.equal(s.feedback.key, G);
  assert.match(s.feedback.words, /^You pressed Ga\. The next note is Re, the white key just left of Ga\.$/);
  assert.equal(s.feedback.highlight, false);
  assert.equal(nextTarget(s).key, R, 'a wrong key never moves on');
  assert.equal(s.wrong, 1);
  assert.equal(s.stats[R].wrong, 1, 'the miss belongs to the note that was wanted');
  assert.equal(s.misses.notes[R], 1);
  assert.equal(s.misses.steps.x, 1);
});

test('help grows with misses on the same note: brighter key and slow replay, then Show me', () => {
  let s = sessionFromNotation('x', 'S R');
  s = pressKey(s, S, 0);
  s = pressKey(s, G, 100);
  s = pressKey(s, G, 200);
  assert.equal(s.feedback.highlight, true);
  assert.equal(s.feedback.replaySlow, true);
  s = pressKey(s, M, 300);
  assert.equal(s.feedback.showMe, true);
  s = pressKey(s, R, 400);
  assert.equal(s.missesHere, 0, 'misses here start again on the next note');
});

test('a missed note is played once more straight after, with the same finger', () => {
  let s = sessionFromNotation('x', 'S R G');
  s = play(s, [S, G, R]);
  assert.equal(s.steps.length, 4);
  const t = nextTarget(s);
  assert.equal(t.key, R);
  assert.equal(t.again, true);
  assert.equal(t.finger, 2);
  assert.match(t.words, /^Once more: press Re/);
  s = play(s, [R, G], 1000, 5000);
  assert.equal(s.done, true);
  assert.equal(s.feedback.kind, 'done');
  assert.equal(s.feedback.words, 'Round finished, with 1 slip. The notes you missed come back in the practice round.');
  assert.equal(s.right, 4);
});

test('the repeat itself is not repeated again, and repeats stop at REPEAT_MAX', () => {
  let s = sessionFromNotation('x', 'S R');
  s = play(s, [S, G, R, G, R]); // miss on R, then a miss on the repeat of R
  assert.equal(s.steps.length, 3, 'only one extra note');
  assert.equal(s.done, true);
  let many = sessionFromNotation('x', Array(12).fill('S R').join(' '));
  for (let i = 0; i < 12; i++) many = play(many, [S, G, R, R], 100, i * 1000);
  assert.equal(many.repeats, REPEAT_MAX);
  assert.equal(many.steps.length, 24 + REPEAT_MAX);
});

test('a clean round says so; pressing after the end changes nothing', () => {
  let s = sessionFromNotation('x', 'S R G');
  s = play(s, [S, R, G]);
  assert.equal(s.done, true);
  assert.equal(s.feedback.words, 'Round finished. Every note right.');
  assert.equal(nextTarget(s), null);
  assert.equal(pressKey(s, S, 9999), s);
});

test('accuracy and speed, like a typing tutor; the clock starts at the first press', () => {
  let s = sessionFromNotation('x', 'S R G M P');
  s = play(s, [S, R, G, M, P], 2000, 50000);
  const r = results(s);
  assert.equal(r.accuracy, 100);
  assert.equal(r.avgMs, 2000);
  assert.equal(r.speed, 30, '4 gaps of 2 seconds: 30 notes a minute');
  assert.equal(s.startedAt, 50000);
  let w = sessionFromNotation('x', 'S R');
  w = play(w, [S, G, G, M, R]);
  assert.equal(results(w).accuracy, 40, '2 right out of 5 presses');
});

test('a long pause is cut short, so a break does not ruin the speed', () => {
  let s = sessionFromNotation('x', 'S R G');
  s = pressKey(s, S, 0);
  s = pressKey(s, R, 1000);
  s = pressKey(s, G, 1000 + 60000);
  assert.equal(s.activeMs, 1000 + IDLE_CAP_MS);
});

test('weak notes: missed ones first, then the slow ones; one slow look is not weak', () => {
  // Average of the round: 33000 ms over 16 notes, about 2 s. Re takes 4 s each time; Ma took 9 s once.
  const st = { [S]: { right: 10, wrong: 0, ms: 10000, timed: 10 }, [R]: { right: 3, wrong: 0, ms: 12000, timed: 3 }, [G]: { right: 2, wrong: 2, ms: 2000, timed: 2 }, [M]: { right: 1, wrong: 0, ms: 9000, timed: 1 } };
  const w = weakNotes(st);
  assert.deepEqual(w.map((x) => [x.key, x.why]), [[G, 'missed'], [R, 'slow']]);
  assert.equal(w[1].avgMs, 4000);
  assert.deepEqual(weakNotes({}), []);
  assert.equal(weakNotes(st, 1).length, 1);
});

test('results list the weak notes of the round', () => {
  let s = sessionFromNotation('x', 'S R G');
  s = play(s, [S, M, R, R, G]);
  assert.deepEqual(results(s).weak.map((x) => x.key), [R]);
  assert.equal(results(s).weak[0].name, 'Re');
});

test('the practice drill repeats each weak note with a steady neighbour, never three in a row', () => {
  assert.deepEqual(weakDrill([G], [S, R, G, M, P]), [G, M, G, M, G]);
  assert.deepEqual(weakDrill([S], [S]), [S, S]);
  assert.deepEqual(weakDrill([], [S, R]), []);
  const d = weakDrill([R, G, M, R], [S, R, G, M, P]);
  assert.equal(d.length, 15, 'duplicates dropped');
  for (let i = 2; i < d.length; i++) assert.ok(!(d[i] === d[i - 1] && d[i] === d[i - 2]), 'no key three times running');
  const six = weakDrill([R, G, M, P, 21, 23], [S]);
  assert.deepEqual([...new Set(six.filter((k) => k !== S))], [R, G, M, P, 21], 'at most five weak notes, the first five');
  assert.equal(six.length, 25);
  assert.equal(keysToNotation([S, R, 24, 11]), "S R S' N,");
});

test('pass or try again: accuracy, speed and the beat, in plain words', () => {
  const base = { notes: 10, slips: 0, accuracy: 95, speed: 30, avgMs: 2000, onTime: null, weak: [], done: true };
  assert.equal(judge({ accuracy: 90, speed: 20, beat: false }, base).passed, true);
  assert.equal(judge({ accuracy: 90, speed: 20, beat: false }, base).words[0], 'Passed: 95% right, 30 notes a minute.');
  const slow = judge({ accuracy: 90, speed: 40, beat: false }, base);
  assert.equal(slow.passed, false);
  assert.match(slow.words[0], /aim for 40 notes a minute; you played 30/);
  assert.match(judge({ accuracy: 98, speed: 0, beat: false }, base).words[0], /Aim for 98% right; you had 95%/);
  assert.equal(judge({ accuracy: 90, speed: 0, beat: true }, { ...base, onTime: 0.5 }).passed, false);
  assert.equal(judge({ accuracy: 90, speed: 0, beat: true }, { ...base, onTime: 0.6 }).passed, true);
  assert.deepEqual(judge({ accuracy: 0, speed: 0, beat: false }, { ...base, done: false }), { passed: false, words: ['Finish the round first.'] });
});

test('a steady-beat round: count-in, when each note is due, on-beat share, no repeats', () => {
  const bpm = 60, b = beatMs(bpm);
  let s = sessionFromNotation('x', 'S R G M', { bpm, nowMs: 1000 });
  assert.equal(s.beatZero, 1000 + COUNT_IN * b);
  assert.equal(s.repeatMissed, false);
  assert.equal(nextTarget(s).dueMs, s.beatZero);
  s = pressKey(s, S, s.beatZero + 50);
  assert.equal(nextTarget(s).dueMs, s.beatZero + b);
  s = pressKey(s, G, s.beatZero + b); // a slip
  s = pressKey(s, R, s.beatZero + b + 100);
  s = pressKey(s, G, s.beatZero + 2 * b + 3000); // far off the beat
  s = pressKey(s, M, s.beatZero + 3 * b + 3000 - 50); // late by three beats: off
  assert.equal(s.steps.length, 4, 'nothing repeated on a steady-beat round');
  assert.equal(s.done, true);
  assert.equal(results(s).onTime, 0.5);
});

test('a chord needs all its keys; pressing one of them again is neither right nor wrong', () => {
  let s = sessionFromNotation('x', 'S+G+P R');
  assert.equal(nextTarget(s).finger, null);
  s = pressKey(s, S, 0);
  assert.equal(s.feedback.words, 'Good. Now the next key of the chord.');
  assert.equal(nextTarget(s).key, G);
  const again = pressKey(s, S, 100);
  assert.equal(again.wrong, 0);
  assert.equal(again.right, 1);
  s = play(again, [G, P, R], 100, 200);
  assert.equal(s.done, true);
});

test('any octave, when chosen, accepts the same note higher or lower', () => {
  let s = sessionFromNotation('x', 'S R', { anyOctave: true });
  s = pressKey(s, 24, 0);
  assert.equal(s.feedback.kind, 'right');
  assert.equal(nextTarget(s).key, R);
});

console.log(`\n${n} tests passed`);
