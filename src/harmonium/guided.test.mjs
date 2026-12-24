// Tests for src/harmonium/guided.ts. Run: npm run test:harmonium-guided (Node 22.18+)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  alankarFingers, handPlan, MAX_MOVE_SHARE, bothNames, clampSpeed, DEFAULT_GUIDED, DEMO_LEAD_MS, DEMO_TAIL_MS, demoPlan, fingerFor, fitAll, FIT_MIN_WHITE, heardBpm,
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

test('finger numbers: a zigzag drill moves the hand once to cover the coming notes, not on every note', () => {
  const zig = parseSargam('S G | R M | G P | M D | P N | D S\'');
  const f = alankarFingers('alankar', zig);
  // S G R M G P M under the first hand; at D the hand moves once to cover the rest, P to S' (thumb on Pa).
  assert.deepEqual(f, [1, 3, 2, 4, 3, 5, 4, 2, 1, 3, 2, 4]);
  assert.equal(handPlan([0, 2, 1, 3, 2, 4, 3, 5, 4, 6, 5, 7]).moves, 1);
  // Nowhere do two notes in a row both jump between thumb and little finger.
  for (let i = 2; i < f.length; i++) assert.ok(!(Math.abs(f[i] - f[i - 1]) === 4 && Math.abs(f[i - 1] - f[i - 2]) === 4), `step ${i}`);
});

test('finger numbers: leaps wider than one hand, again and again, get no numbers', () => {
  // Sa to Dha and Ni is a stretch past five notes: the hand would move on nearly every note.
  assert.equal(alankarFingers('alankar', parseSargam('S R S G S M S P S D S N S S\'')), null);
  assert.equal(alankarFingers('alankar', parseSargam('S\' N S\' D S\' P S\' M S\' G S\' R S\' S')), null);
  assert.equal(MAX_MOVE_SHARE, 4);
  assert.deepEqual(handPlan([]), { fingers: [], moves: 0 });
});

test('finger numbers: every seed drill that gets numbers moves the hand at most once every four notes', () => {
  const rows = toExercises(seed('harmonium_exercises')).filter((p) => p.type === 'alankar');
  for (const p of rows) {
    const f = alankarFingers(p.type, p.parsed);
    if (!f) continue;
    let jumps = 0;
    for (let i = 1; i < f.length; i++) if (Math.abs(f[i] - f[i - 1]) === 4) jumps++;
    assert.ok(jumps * MAX_MOVE_SHARE <= f.length, `${p.id}: thumb-to-little-finger jumps ${jumps} in ${f.length} notes`);
  }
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

// ---------- words in Punjabi and Hindi, and how the screens use them ----------
const { GUIDED_KEYS, GUIDED_TEXT, guidedText, NEEDS_REVIEW } = await import('./guidedStrings.ts');
const src = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const ui = src('./GuidedUi.tsx'), play = src('../../src/harmonium/pages/play.tsx');
const used = (s) => [...s.matchAll(/\btr\(\s*'((?:[^'\\]|\\.)*)'/g)].map((m) => m[1].replace(/\\'/g, "'"));

test('words: every Punjabi and Hindi draft is written, keeps its {placeholders} and is marked for a native reader', () => {
  assert.equal(NEEDS_REVIEW, true);
  for (const en of GUIDED_KEYS) {
    const e = GUIDED_TEXT[en], want = (en.match(/\{\w+\}/g) || []).sort().join();
    for (const lang of ['pa', 'hi']) {
      assert.ok(e[lang] && e[lang].trim(), `${lang} for "${en}"`);
      assert.equal((e[lang].match(/\{\w+\}/g) || []).sort().join(), want, `${lang} placeholders for "${en}"`);
    }
    assert.match(e.pa, /[਀-੿]/, `Punjabi in Gurmukhi for "${en}"`);
    assert.match(e.hi, /[ऀ-ॿ]/, `Hindi in Devanagari for "${en}"`);
  }
});

test('words: English while the language switch is off, the draft when it is on, values filled in', () => {
  assert.equal(guidedText('pa', 'Speed', undefined, false), 'Speed');
  assert.equal(guidedText('en', 'Speed'), 'Speed');
  assert.equal(guidedText('pa', 'Speed'), GUIDED_TEXT.Speed.pa);
  assert.equal(guidedText('hi', 'Ang {n}', { n: 600 }), 'अंग 600');
  assert.equal(guidedText('pa', 'Not in the table {x}', { x: 1 }), 'Not in the table 1');
});

test('words: every sentence the screens show is in the table, and every table entry is shown', () => {
  for (const s of [...used(ui), ...used(play)]) assert.ok(GUIDED_KEYS.includes(s), `"${s}" has Punjabi and Hindi drafts`);
  // Some words are picked through a ternary inside tr(...), so look for each entry as a quoted string in the screens.
  const both = ui + play;
  for (const k of GUIDED_KEYS) assert.ok(both.includes(`'${k.replace(/'/g, "\\'")}'`), `"${k}" is used on a screen`);
});

test('the native-reader sheet lists every draft', () => {
  const csv = src('../../docs/NATIVE-CHECK-GUIDED.csv');
  for (const k of GUIDED_KEYS) assert.ok(csv.includes(`"${k.replace(/"/g, '""')}"`), `"${k}" is in docs/NATIVE-CHECK-GUIDED.csv`);
});

test('the switch: registered everywhere, and every guided control checks it', () => {
  const root = (p) => src(`../../${p}`);
  assert.match(root('src/content.tsx'), /feat_harm_guided: 'on'/);
  assert.match(root('backend/server.js'), /key: 'feat_harm_guided'/);
  assert.match(root('backend/server.js'), /\n  'feat_harm_guided',/, 'on by default (MVP_ON)');
  assert.match(root('backend/admin.html'), /feat_harm_guided:/);
  assert.match(root('backend/adminpreview.js'), /flag: 'feat_harm_guided'/);
  assert.match(root('docs/FEATURE-SWITCHES.md'), /`feat_harm_guided`/);
  assert.match(src('./guidedStore.ts'), /feature\('harmonium'\) && feature\('harm_guided'\)/);
  for (const name of ['GuidedKeyOptions', 'SpeedControl', 'FingerToggle']) {
    const body = ui.slice(ui.indexOf(`export function ${name}`));
    assert.match(body.slice(0, body.indexOf('return (')), /if \(!g\.on\) return null;/, `${name} hides while the switch is off`);
  }
  // Off: the play screen keeps the three old modes and the fixed 75% slow tempo.
  assert.match(play, /label: 'Listen' \}, \{ id: 'wait', label: 'Waiting' \}/);
  assert.match(play, /gOn \? beatMs\(piece\.bpm\) \/ sp : beatMs\(slowBpm\)/);
  const screens = src('./screens.tsx');
  assert.match(screens, /const both = guided\.on && guided\.prefs\.both, fit = guided\.on && guided\.prefs\.fit;/);
});

test('free play and the play screen both offer the key options; finger numbers only on alankar drills', () => {
  assert.match(src('../../src/harmonium/pages/instrument.tsx'), /<GuidedKeyOptions \/>/);
  assert.match(play, /<GuidedKeyOptions \/>/);
  assert.match(play, /alankarFingers\(piece\.type, piece\.parsed\)/);
  assert.match(play, /piece\.type === 'alankar' \? <FingerToggle \/>/);
  // The finger shows on one lit key only, never on a chord.
  assert.match(play, /finger != null && lit\.length === 1 \? \{ \[lit\[0\]\]: finger \}/);
});

test('everything offline: no network call in the guided code', () => {
  for (const s of [src('./guided.ts'), src('./guidedStore.ts'), src('./guidedStrings.ts'), ui]) {
    assert.doesNotMatch(s, /\bfetch\(|XMLHttpRequest|WebSocket|@\/api/);
  }
});

console.log(`\n${n} guided tests passed`);
