// Tests for src/harmonium/guided.ts. Run: npm run test:harmonium-guided (Node 22.18+)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  alankarFingers, bothNames, clampSpeed, DEFAULT_GUIDED, DEMO_LEAD_MS, DEMO_TAIL_MS, demoPlan, fingerFor, fitAll, FIT_MIN_WHITE, heardBpm,
  keyWidth, parseGuided, speedLabel, SPEEDS,
} from './guided.ts';
import { parseSargam, press, START_MATCH, stepsOf, timingWindow, toExercises } from './logic.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const seed = (f) => JSON.parse(readFileSync(new URL(`../data/seed/${f}.json`, import.meta.url), 'utf8'));

test('speed is kept between 0.25 and 1; junk becomes full speed', () => {
  assert.equal(clampSpeed(0.25), 0.25);
  assert.equal(clampSpeed(0.1), 0.25);
  assert.equal(clampSpeed(7), 1);
  assert.equal(clampSpeed(0.5), 0.5);
  assert.equal(clampSpeed(0.333), 0.35);
  for (const bad of [NaN, Infinity, '0.5', null, undefined, {}]) assert.equal(clampSpeed(bad), 1);
  assert.deepEqual([...SPEEDS], [0.25, 0.5, 0.75, 1]);
  assert.equal(speedLabel(0.5), '0.5x');
  assert.equal(speedLabel(1), '1x');
  assert.equal(heardBpm(72, 0.25), 18);
});

test('saved choices: damaged data falls back to the defaults, never throws', () => {
  assert.deepEqual(parseGuided(null), DEFAULT_GUIDED);
  assert.deepEqual(parseGuided('{not json'), DEFAULT_GUIDED);
  assert.deepEqual(parseGuided('[1]'), DEFAULT_GUIDED);
  assert.deepEqual(parseGuided(JSON.stringify({ both: true, fit: true, speed: 0.5, fingers: false })), { both: true, fit: true, speed: 0.5, fingers: false });
  assert.deepEqual(parseGuided(JSON.stringify({ both: 'yes', speed: 'fast' })), DEFAULT_GUIDED);
});

test('demo plan: notes are lit in order, the learner takes over after the last one', () => {
  const p = parseSargam('S R G:2 _ M');
  const plan = demoPlan(p.events, 60, 1); // 1000 ms a beat
  assert.equal(plan.items.length, 4);
  assert.deepEqual(plan.items.map((x) => x.at), [300, 1300, 2300, 5300]); // the rest takes a beat, nothing sounds
  assert.equal(plan.items[2].end, 2300 + 1800); // a note sounds for nine tenths of its length
  assert.equal(plan.handoverAt, 5300 + 1000 + DEMO_TAIL_MS);
  assert.deepEqual(plan.items.map((x) => x.i), [0, 1, 2, 3]);
  assert.deepEqual(plan.items[0].keys, [12]);
});

test('demo plan: a quarter speed takes four times as long; the order does not change', () => {
  const p = parseSargam('S R G M P');
  const full = demoPlan(p.events, 72, 1), slow = demoPlan(p.events, 72, 0.25);
  assert.equal(slow.items.length, full.items.length);
  const gap = (plan) => plan.items[1].at - plan.items[0].at;
  assert.ok(Math.abs(gap(slow) - 4 * gap(full)) < 1);
  assert.ok(slow.handoverAt > full.handoverAt * 3);
  assert.deepEqual(slow.items.map((x) => x.keys), full.items.map((x) => x.keys));
  assert.ok(slow.items.every((x) => x.end > x.at));
  assert.ok(slow.items[0].at === DEMO_LEAD_MS);
});

test('demo plan: an empty piece hands over at once and a bad speed is full speed', () => {
  assert.equal(demoPlan([], 72, 1).items.length, 0);
  assert.equal(demoPlan([], 72, 1).handoverAt, DEMO_LEAD_MS + DEMO_TAIL_MS);
  const p = parseSargam('S R');
  assert.deepEqual(demoPlan(p.events, 72, NaN), demoPlan(p.events, 72, 1));
});

test('the play-along timing follows the speed: the beat moves later and the window grows', () => {
  const steps = stepsOf(parseSargam('S R G').events);
  const t0 = 10_000, bpm = 60; // 1000 ms a beat at full speed, 4000 ms at a quarter
  // At a quarter speed the second note is due 4000 ms after the start.
  let m = press(steps, START_MATCH, 12, t0, { timing: { bpm, startMs: t0, speed: 0.25 } });
  m = press(steps, m, 14, t0 + 4000, { timing: { bpm, startMs: t0, speed: 0.25 } });
  assert.equal(m.timed, 2);
  assert.equal(m.onTime, 2);
  // The same press at full speed would be 3000 ms late: not near the beat.
  let q = press(steps, START_MATCH, 12, t0, { timing: { bpm, startMs: t0 } });
  q = press(steps, q, 14, t0 + 4000, { timing: { bpm, startMs: t0 } });
  assert.equal(q.onTime, 1);
  assert.equal(timingWindow(60, 0.25), 2000);
  assert.equal(timingWindow(60), 500);
  assert.equal(timingWindow(200, 1), 400); // never under 400 ms
});

test('both names: sargam with the Western note that sounds, following Sa', () => {
  assert.deepEqual(bothNames(12, 0), { sargam: 'Sa', western: 'C4' });
  assert.deepEqual(bothNames(14, 0), { sargam: 'Re', western: 'D4' });
  assert.equal(bothNames(13, 0).western, 'C#4'); // komal Re
  assert.equal(bothNames(12, 2).western, 'D4'); // Sa moved up two semitones: the sound moves, the key does not
  assert.equal(bothNames(12, 2).sargam, 'Sa');
});

test('fit all keys: only when all 22 white keys stay wide enough, else scroll', () => {
  assert.equal(fitAll(360).possible, false); // an upright phone
  assert.equal(fitAll(22 * FIT_MIN_WHITE - 1).possible, false);
  assert.deepEqual(fitAll(22 * FIT_MIN_WHITE), { possible: true, whiteW: FIT_MIN_WHITE });
  assert.equal(fitAll(900).whiteW, 40);
  assert.equal(fitAll(5000).whiteW, 110); // the keys never grow past 110
  assert.equal(fitAll(NaN).possible, false);
  assert.deepEqual(keyWidth(64, 900, true), { whiteW: 40, fits: true });
  assert.deepEqual(keyWidth(64, 900, false), { whiteW: 64, fits: false });
  assert.deepEqual(keyWidth(64, 360, true), { whiteW: 64, fits: false }); // not possible: the learner's own size
});

test('finger numbers: a plain run gets 1 to 5 under one hand position, then the hand moves', () => {
  const run = parseSargam('S R G M P D N S\'');
  // S R G M P = 1 2 3 4 5, then D moves the thumb to D: 1 2 3
  assert.deepEqual(alankarFingers('alankar', run), [1, 2, 3, 4, 5, 1, 2, 3]);
  const three = parseSargam('S R G | R G M | G M P');
  assert.deepEqual(alankarFingers('alankar', three), [1, 2, 3, 2, 3, 4, 3, 4, 5]);
  const down = parseSargam('P M G R S');
  assert.deepEqual(alankarFingers('alankar', down), [5, 4, 3, 2, 1]); // starts going down: the first note is under finger 5
});

test('finger numbers: going down moves the hand so the new note falls under finger 5', () => {
  const p = parseSargam('S\' N D P M G R S');
  const f = alankarFingers('alankar', p);
  // S' N D P M = 5 4 3 2 1; G is below that hand: the hand moves down and G is finger 5
  assert.deepEqual(f, [5, 4, 3, 2, 1, 5, 4, 3]);
});

test('finger numbers: only alankar drills, only plain shuddh notes', () => {
  const p = parseSargam('S R G');
  assert.equal(alankarFingers('finger', p), null);
  assert.equal(alankarFingers('melody', p), null);
  assert.equal(alankarFingers('shabad', p), null);
  assert.equal(alankarFingers('alankar', parseSargam('S r G')), null); // komal Re
  assert.equal(alankarFingers('alankar', parseSargam('S M# P')), null); // tivra Ma
  assert.equal(alankarFingers('alankar', parseSargam('S+G+P')), null); // chord
  assert.equal(alankarFingers('alankar', parseSargam('_ _')), null);
  assert.deepEqual(alankarFingers('alankar', parseSargam('S _ R')), [1, 2]); // rests make no step
});

test('finger numbers line up with the steps the player lights, for every alankar in the seed', () => {
  const rows = toExercises(seed('harmonium_exercises')).filter((p) => p.type === 'alankar');
  assert.equal(rows.length, 15);
  for (const p of rows) {
    const f = alankarFingers(p.type, p.parsed);
    if (f === null) continue; // a drill with a komal note is simply left without numbers
    assert.equal(f.length, stepsOf(p.parsed.events).length, p.id);
    assert.ok(f.every((x) => Number.isInteger(x) && x >= 1 && x <= 5), `${p.id} fingers stay 1 to 5`);
  }
  assert.ok(rows.some((p) => alankarFingers(p.type, p.parsed)), 'at least some drills get numbers');
});

test('fingerFor: the number for the lit step, or none', () => {
  assert.equal(fingerFor([1, 2, 3], 1), 2);
  assert.equal(fingerFor([1, 2, 3], 3), null);
  assert.equal(fingerFor([1, 2, 3], -1), null);
  assert.equal(fingerFor(null, 0), null);
});

console.log(`\n${n} guided tests passed`);
