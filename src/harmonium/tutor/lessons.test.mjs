// Tests for src/harmonium/tutor/lessons.ts. Run: npm run test:harmonium-tutor-core (Node 22.18+)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { nextTarget, pressKey, results, judge } from './engine.ts';
import {
  allPassed, currentLevel, drillKeys, EMPTY_PROGRESS, LEVELS, levelById, levelNotation, levelOpen, parseTutorProgress, practiceRound, recordPractice,
  recordTry, startLevel,
} from './lessons.ts';
import { isBlack, parseSargam } from '../logic.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const S = 12, R = 14, G = 16, M = 17, P = 19;
// Play a whole round right, one note every `gap` ms (on the beat for steady-beat rounds).
function playRight(s, gap = 1500) {
  let t = s.beatZero ?? 0, i = 0;
  while (!s.done) {
    const target = nextTarget(s);
    const at = s.bpm ? s.beatZero + s.steps[s.match.i].start * (60000 / s.bpm) : t + i * gap;
    for (const k of target.keys) s = pressKey(s, k, at);
    i++;
  }
  return s;
}

test('fifteen levels, numbered in order, each with a title, goal and tip', () => {
  assert.equal(LEVELS.length, 15);
  LEVELS.forEach((l, i) => {
    assert.equal(l.n, i + 1);
    assert.equal(l.id, `T${i + 1}`);
    assert.ok(l.title && l.goal && l.tip, l.id);
    assert.equal(levelById(l.id), l);
  });
  assert.equal(levelById('nope'), null);
});

test('from the first note to simple tunes: first, new notes, patterns, beat, tunes', () => {
  assert.deepEqual([...new Set(LEVELS.map((l) => l.kind))], ['first', 'new-note', 'pattern', 'beat', 'tune']);
  assert.deepEqual(LEVELS[0].keys, [S]);
  assert.equal(levelNotation(LEVELS[0], 1), 'S S S S S S S S');
  // One new note a level up to Pa, in scale order.
  assert.deepEqual(LEVELS.slice(1, 5).map((l) => l.newKeys), [[R], [G], [M], [P]]);
  // Steady-beat and tune levels ask for the beat; the others wait for each key.
  for (const l of LEVELS) assert.equal(l.pass.beat, l.bpm != null, l.id);
});

test('every level parses, uses only white keys of the shuddh scale, and gives a finger for every note', () => {
  for (const l of LEVELS) {
    for (const seed of [1, 2, 3, 99]) {
      const text = levelNotation(l, seed);
      assert.deepEqual(parseSargam(text).errors, [], `${l.id}: ${text}`);
      const s = startLevel(l, seed);
      assert.ok(s.steps.length >= 8, `${l.id} is long enough to learn from`);
      for (const st of s.steps) {
        assert.equal(st.keys.length, 1, `${l.id} has no chords`);
        assert.ok(!isBlack(st.keys[0]), `${l.id} uses white keys only`);
        assert.ok(st.finger >= 1 && st.finger <= 5, `${l.id} has a finger for every note`);
      }
    }
  }
});

test('new-note drills keep the hand where the tip puts it: the same finger for a key on every try', () => {
  const D = 21, N = 23, S2 = 24;
  const want = { T1: { [S]: 1 }, T2: { [S]: 1, [R]: 2 }, T3: { [S]: 1, [R]: 2, [G]: 3 }, T4: { [S]: 1, [R]: 2, [G]: 3, [M]: 4 }, T5: { [S]: 1, [R]: 2, [G]: 3, [M]: 4, [P]: 5 }, T8: { [M]: 1, [P]: 2, [D]: 3, [N]: 4, [S2]: 5 } };
  for (const [id, map] of Object.entries(want)) {
    for (let seed = 1; seed <= 30; seed++) {
      for (const st of startLevel(levelById(id), seed).steps) assert.equal(st.finger, map[st.keys[0]], `${id} seed ${seed} key ${st.keys[0]}`);
    }
  }
  assert.match(levelById('T8').tip, /^Thumb on Ma/);
});

test('no level uses a note before the level that brings it in', () => {
  const met = new Set();
  for (const l of LEVELS) {
    l.newKeys.forEach((k) => met.add(k));
    const used = new Set(startLevel(l, 7).steps.flatMap((s) => s.keys));
    for (const k of used) assert.ok(met.has(k), `${l.id} uses key ${k} before it is taught`);
  }
});

test('new-note drills: every other note is a new one, no key three times running, same seed same drill', () => {
  for (const l of LEVELS.filter((x) => x.kind === 'new-note')) {
    for (let seed = 1; seed <= 40; seed++) {
      const d = drillKeys(l.keys, l.newKeys, l.length, seed);
      assert.equal(d.length, l.length);
      d.forEach((k, i) => { if (i % 2 === 0) assert.ok(l.newKeys.includes(k)); assert.ok(l.keys.includes(k)); });
      for (let i = 2; i < d.length; i++) assert.ok(!(d[i] === d[i - 1] && d[i] === d[i - 2]), `${l.id} seed ${seed}`);
    }
    assert.deepEqual(drillKeys(l.keys, l.newKeys, 16, 5), drillKeys(l.keys, l.newKeys, 16, 5));
  }
  const many = new Set(Array.from({ length: 10 }, (_, i) => levelNotation(LEVELS[2], i + 1)));
  assert.ok(many.size > 1, 'tries differ');
  assert.deepEqual(drillKeys([], [S], 4, 1), []);
});

test('the pass marks rise gently: accuracy 80 to 90, speed only on untimed levels', () => {
  for (const l of LEVELS) {
    assert.ok(l.pass.accuracy >= 80 && l.pass.accuracy <= 90, l.id);
    if (l.bpm) assert.equal(l.pass.speed, 0, l.id);
  }
  const speeds = LEVELS.filter((l) => !l.bpm).map((l) => l.pass.speed);
  for (let i = 1; i < speeds.length; i++) assert.ok(speeds[i] >= speeds[i - 1], 'speed never asks for less later on');
  assert.ok(Math.max(...speeds) <= 30, 'kind to a beginner');
});

test('every level can be passed by playing it right at a calm pace', () => {
  for (const l of LEVELS) {
    const s = playRight(startLevel(l, 3, { nowMs: 0 }), 1500); // 40 notes a minute
    const v = judge(l.pass, results(s));
    assert.equal(v.passed, true, `${l.id}: ${v.words.join(' ')}`);
  }
});

test('the two tunes are labelled as written for this app, and no Gurbani is in the lesson file', () => {
  const tunes = LEVELS.filter((l) => l.kind === 'tune');
  assert.equal(tunes.length, 2);
  for (const t of tunes) assert.match(t.title, /written for this app/);
  const src = readFileSync(new URL('./lessons.ts', import.meta.url), 'utf8');
  assert.ok(!/[਀-੿]/.test(src), 'no Gurmukhi text');
});

test('progress: damaged data falls back to the start, never throws, values are kept in range', () => {
  for (const bad of [null, '', '{x', '[1]', '7', 'null']) assert.deepEqual(parseTutorProgress(bad), EMPTY_PROGRESS);
  const p = parseTutorProgress(JSON.stringify({ reached: 99, best: { T1: { passed: true, accuracy: 300, speed: -4, tries: 2 }, ZZ: { passed: true } }, weak: { v: 1, notes: { 16: 2, 99: 1 }, steps: {} } }));
  assert.equal(p.reached, 15);
  assert.deepEqual(p.best, { T1: { passed: true, accuracy: 100, speed: 0, tries: 2 } });
  assert.deepEqual(p.weak.notes, { 16: 2 });
  assert.equal(parseTutorProgress(JSON.stringify({ reached: -3 })).reached, 1);
});

test('levels open one at a time; a pass opens the next, a fail keeps the best marks', () => {
  let p = EMPTY_PROGRESS;
  assert.equal(levelOpen(p, 1), true);
  assert.equal(levelOpen(p, 2), false);
  assert.equal(currentLevel(p).id, 'T1');
  const l1 = LEVELS[0];
  let s = playRight(startLevel(l1, 1));
  p = recordTry(p, l1, s, judge(l1.pass, results(s)).passed);
  assert.equal(p.reached, 2);
  assert.equal(currentLevel(p).id, 'T2');
  assert.equal(p.best.T1.passed, true);
  assert.equal(p.best.T1.tries, 1);
  // A worse try later keeps the pass and the best marks.
  s = startLevel(l1, 1);
  s = pressKey(s, R, 0);
  s = playRight(s);
  p = recordTry(p, l1, s, judge(l1.pass, results(s)).passed);
  assert.equal(p.best.T1.passed, true);
  assert.equal(p.best.T1.accuracy, 100);
  assert.equal(p.best.T1.tries, 2);
  assert.equal(p.reached, 2);
  assert.equal(allPassed(p), false);
  // The last level never opens a sixteenth.
  const last = LEVELS[14];
  const q = recordTry({ ...p, reached: 15 }, last, playRight(startLevel(last, 1)), true);
  assert.equal(q.reached, 15);
});

test('weak notes are saved across tries and come back in a practice round until played right', () => {
  const l3 = LEVELS[2];
  let p = { ...EMPTY_PROGRESS, reached: 3 };
  assert.equal(practiceRound(p, l3), null, 'nothing weak: no practice round');
  let s = startLevel(l3, 4);
  // Miss Ga twice, wherever it comes.
  let missed = 0;
  while (!s.done) {
    const t = nextTarget(s);
    if (t.key === G && missed < 2) { s = pressKey(s, S, 0); missed++; }
    s = pressKey(s, t.key, 0);
  }
  p = recordTry(p, l3, s, false);
  assert.equal(p.weak.notes[G], 2);
  const pr = practiceRound(p, l3);
  assert.ok(pr);
  assert.equal(pr.id, 'T3-practice');
  assert.deepEqual(pr.steps.map((x) => x.keys[0]), [G, R, G, R, G], 'Ga with its nearest steady neighbour, Re');
  // Played right twice, Ga leaves the list.
  p = recordPractice(p, playRight(pr));
  assert.equal(p.weak.notes[G], 1);
  p = recordPractice(p, playRight(practiceRound(p, l3)));
  assert.equal(p.weak.notes[G], undefined);
  assert.equal(practiceRound(p, l3), null);
});

test('a weak note from a later level is not drilled on an earlier one', () => {
  const p = { ...EMPTY_PROGRESS, reached: 9, weak: { v: 1, notes: { 23: 3 }, steps: {} } };
  assert.equal(practiceRound(p, LEVELS[1]), null);
  assert.ok(practiceRound(p, LEVELS[8]));
});

console.log(`\n${n} tests passed`);
