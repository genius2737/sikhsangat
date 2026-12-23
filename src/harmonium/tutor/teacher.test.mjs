// Tests for the harmonium teacher guide (feat_harm_teacher). Run: npm run test:harmonium-teacher (Node 22.18+)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { judge, nextTarget, pressKey, results } from './engine.ts';
import { EMPTY_PROGRESS, LEVELS, levelOpen, practiceRound, recordPractice, recordTry, startLevel } from './lessons.ts';
import {
  EMPTY_MEMORY, greet, nextPlan, parseTeacherMemory, PRACTICE_FIRST_AT, rememberRound, roundFeedback, STUCK_TRIES, teacherOn, timeOfDay, weakFor,
} from './teacher.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const root = '../../../';

// One try as the screen plays it: every note right, with `slips` wrong presses on the first note(s).
function play(session, { slips = 0, gap = 1200 } = {}) {
  let s = session, i = 0, left = slips;
  while (!s.done) {
    const t = nextTarget(s);
    const at = s.bpm ? s.beatZero + s.steps[s.match.i].start * (60000 / s.bpm) : i * gap;
    while (left > 0) { s = pressKey(s, t.key === 12 ? 14 : 12, at); left--; }
    for (const k of t.keys) s = pressKey(s, k, at);
    i++;
  }
  return s;
}
function tryLevel(level, p, m, opts) {
  const before = p.best[level.id];
  const s = play(startLevel(level, 5, { nowMs: 0 }), opts);
  const r = results(s);
  const verdict = judge(level.pass, r);
  return { s, r, verdict, before, p: recordTry(p, level, s, verdict.passed), m: rememberRound(m, level, false) };
}
function passUpTo(count) {
  let p = EMPTY_PROGRESS, m = EMPTY_MEMORY;
  for (const level of LEVELS.slice(0, count)) ({ p, m } = tryLevel(level, p, m));
  return { p, m };
}
const words = (plan) => [plan.title, plan.what, plan.why, ...plan.how].join(' ');
const ALL_TEXT = read('./teacher.ts');

test('the switch is wired: server list, app default, admin text, docs, preview, test script', () => {
  assert.match(read(root + 'backend/server.js'), /key: 'feat_harm_teacher',/);
  assert.match(read(root + 'src/content.tsx'), /feat_harm_teacher: '(on|off)'/);
  assert.match(read(root + 'backend/admin.html'), /feat_harm_teacher: '/);
  assert.match(read(root + 'backend/adminpreview.js'), /flag: 'feat_harm_teacher',/);
  assert.match(read(root + 'docs/FEATURE-SWITCHES.md'), /\| `feat_harm_teacher` \|/);
  assert.match(read(root + 'package.json'), /"test:harmonium-teacher":/);
});

test('the guide needs Learn Harmonium, the tutor and its own switch', () => {
  const on = (set) => (f) => set.includes(f);
  assert.equal(teacherOn(on(['harmonium', 'harm_tutor', 'harm_teacher'])), true);
  assert.equal(teacherOn(on(['harmonium', 'harm_tutor'])), false);
  assert.equal(teacherOn(on(['harm_tutor', 'harm_teacher'])), false);
  assert.equal(teacherOn(on(['harmonium', 'harm_teacher'])), false);
});

test('it is offline rules only: no network, no outside service, and it is never called AI', () => {
  assert.doesNotMatch(ALL_TEXT, /fetch\(|XMLHttpRequest|https?:\/\/|apiKey|api_key/);
  const screens = read('./screens.tsx');
  for (const text of [ALL_TEXT, screens]) assert.doesNotMatch(text.replace(/no AI service|not AI|never called AI/gi, ''), /\bAI\b|artificial intelligence/i);
});

test('the guide screens are wired: the list card, the ready brief and the after-round feedback, each behind the switch', () => {
  const screens = read('./screens.tsx');
  assert.match(screens, /teacherOn\(on\)/);
  assert.match(screens, /nextPlan\(/);
  assert.match(screens, /roundFeedback\(/);
  assert.match(screens, /rememberRound\(/);
  assert.match(screens, /greet\(/);
  // The guide's button goes where the plan says: a level or a practice round.
  assert.match(screens, /playRoute\(plan\.level\.id, plan\.practice\)/);
});

test('greetings: time of day, a new learner, a returning learner, everyone passed', () => {
  assert.equal(timeOfDay(6), 'Good morning');
  assert.equal(timeOfDay(13), 'Good afternoon');
  assert.equal(timeOfDay(20), 'Good evening');
  assert.equal(timeOfDay(2), 'Good evening');
  assert.match(greet(EMPTY_PROGRESS, EMPTY_MEMORY, 8), /^Good morning\. I am your harmonium teacher guide\. We start with one note, Sa/);
  const { p, m } = passUpTo(3);
  const back = greet(p, m, 18);
  assert.match(back, /Welcome back\. You have passed 3 of 15 levels\. Last time you played level 3\./);
  const all = passUpTo(LEVELS.length);
  assert.match(greet(all.p, all.m, 9), /passed all 15 levels/);
});

test('a new learner is sent to level 1, with what, why and how', () => {
  const plan = nextPlan(EMPTY_PROGRESS, EMPTY_MEMORY);
  assert.equal(plan.kind, 'start');
  assert.equal(plan.level.n, 1);
  assert.equal(plan.practice, false);
  assert.match(plan.title, /^Start level 1: Your first note: Sa$/);
  assert.match(plan.why, /Sa comes first/);
  assert.ok(plan.how.length >= 2);
  assert.ok(plan.how.some((h) => /bellows/.test(h)));
});

test('after a pass the guide moves on to the next level and says what it brings in', () => {
  const { p, m } = passUpTo(1);
  const plan = nextPlan(p, m);
  assert.equal(plan.kind, 'start');
  assert.equal(plan.level.n, 2);
  assert.match(plan.why, /brings in Re/);
  assert.ok(levelOpen(p, plan.level.n), 'the level the guide picks is open');
});

test('a failed try with missed notes sends the learner to practise those notes first, then back to the level', () => {
  let { p, m } = passUpTo(1);
  const level = LEVELS[1];
  const t = tryLevel(level, p, m, { slips: 6 });
  assert.equal(t.verdict.passed, false);
  ({ p, m } = t);
  const plan = nextPlan(p, m);
  assert.equal(plan.kind, 'practice');
  assert.equal(plan.practice, true);
  assert.equal(plan.level.id, level.id);
  assert.match(plan.why, /missed/);
  assert.ok(practiceRound(p, plan.level), 'the practice round the guide offers exists');
  // Play the practice round; the guide then sends the learner back to the level, not round the practice again.
  const round = play(practiceRound(p, level));
  p = recordPractice(p, round);
  m = rememberRound(m, level, true);
  const after = nextPlan(p, m);
  assert.equal(after.practice, false);
  assert.equal(after.level.id, level.id);
  assert.equal(after.kind, 'continue');
  assert.match(after.title, /^Try level 2/);
  assert.match(after.why, /best so far is \d+% right, and it needs 85%/);
});

test('enough saved misses bring practice first even on a fresh level; a clear weak list never offers practice', () => {
  let { p, m } = passUpTo(2);
  for (let i = 0; i < PRACTICE_FIRST_AT; i++) p = { ...p, weak: { ...p.weak, notes: { ...p.weak.notes, 14: (p.weak.notes[14] ?? 0) + 1 } } };
  assert.ok(weakFor(p, LEVELS[2]).length >= 1);
  assert.equal(nextPlan(p, m).kind, 'practice');
  assert.match(nextPlan(p, m).what, /Re/);
  const clear = { ...p, weak: { v: 1, notes: {}, steps: {} } };
  assert.notEqual(nextPlan(clear, m).kind, 'practice');
});

test('stuck on a level: a warm-up on the level before, once, then the level again', () => {
  let { p, m } = passUpTo(2);
  const level = LEVELS[2];
  for (let i = 0; i < STUCK_TRIES; i++) ({ p, m } = tryLevel(level, p, m, { slips: 8 }));
  p = { ...p, weak: { v: 1, notes: {}, steps: {} } }; // only the tries count here
  const warm = nextPlan(p, m);
  assert.equal(warm.kind, 'easier');
  assert.equal(warm.level.n, 2);
  assert.ok(levelOpen(p, warm.level.n));
  m = rememberRound(m, warm.level, false); // the learner played the warm-up
  const back = nextPlan(p, m);
  assert.equal(back.level.n, 3);
  assert.equal(back.kind, 'continue');
});

test('every level passed: the guide picks the level with the lowest best mark to play again', () => {
  let { p, m } = passUpTo(LEVELS.length);
  p = { ...p, weak: { v: 1, notes: {}, steps: {} }, best: { ...p.best, T7: { ...p.best.T7, accuracy: 91 } } };
  const plan = nextPlan(p, m);
  assert.equal(plan.kind, 'review');
  assert.equal(plan.level.id, 'T7');
  assert.match(plan.why, /lowest best mark \(91% right\)/);
});

test('following the guide from nothing passes every level and never picks a locked one', () => {
  let p = EMPTY_PROGRESS, m = EMPTY_MEMORY, guard = 0;
  while (!LEVELS.every((l) => p.best[l.id]?.passed) && guard++ < 200) {
    const plan = nextPlan(p, m);
    assert.ok(levelOpen(p, plan.level.n), `plan level ${plan.level.n} is open`);
    if (plan.practice) {
      const round = practiceRound(p, plan.level);
      assert.ok(round);
      p = recordPractice(p, play(round));
      m = rememberRound(m, plan.level, true);
    } else {
      // The first try at each level has two slips, the next is clean.
      const slips = p.best[plan.level.id] ? 0 : 2;
      ({ p, m } = tryLevel(plan.level, p, m, { slips }));
    }
  }
  assert.ok(guard < 200, 'the guide reaches the end');
});

test('feedback after a clean pass: what went well, nothing to fix', () => {
  const t = tryLevel(LEVELS[0], EMPTY_PROGRESS, EMPTY_MEMORY);
  const f = roundFeedback({ level: LEVELS[0], practice: false, r: t.r, verdict: t.verdict, before: t.before, weakBefore: 0 });
  assert.equal(f.headline, 'Well done: level 1 passed.');
  assert.ok(f.good.includes('Every note right, first time.'));
  assert.deepEqual(f.work, ['Nothing to fix. Keep the same calm pace.']);
});

test('feedback after a failed try names the missed notes and the one thing to change', () => {
  const { p, m } = passUpTo(1);
  const level = LEVELS[1];
  const t = tryLevel(level, p, m, { slips: 6 });
  const f = roundFeedback({ level, practice: false, r: t.r, verdict: t.verdict, before: t.before, weakBefore: 0 });
  assert.match(f.headline, /^Not passed yet/);
  assert.ok(f.work.some((w) => /missed (once|twice|\d+ times)\): look at the glowing key/.test(w)), f.work.join(' | '));
  assert.ok(f.work.some((w) => /Go slower to get more notes right: 85% is needed/.test(w)));
  assert.ok(f.good.length >= 1);
});

test('feedback notices an improvement over the best mark', () => {
  let { p, m } = passUpTo(1);
  const level = LEVELS[1];
  ({ p, m } = tryLevel(level, p, m, { slips: 6 }));
  const t = tryLevel(level, p, m, { slips: 1 });
  const f = roundFeedback({ level, practice: false, r: t.r, verdict: t.verdict, before: t.before, weakBefore: 0 });
  assert.ok(f.good.some((g) => /better than your best of \d+% right/.test(g)), f.good.join(' | '));
});

test('feedback after a practice round', () => {
  let { p } = passUpTo(1);
  p = { ...p, weak: { v: 1, notes: { 14: 2 }, steps: {} } };
  const round = play(practiceRound(p, LEVELS[1]));
  const f = roundFeedback({ level: LEVELS[1], practice: true, r: results(round), verdict: null, before: p.best.T2, weakBefore: 1 });
  assert.match(f.headline, /^Well practised/);
  assert.ok(f.good.length >= 1);
});

test('the guide remembers only its last round, and a bad saved copy is ignored', () => {
  const m = rememberRound(EMPTY_MEMORY, LEVELS[3], true);
  assert.deepEqual(parseTeacherMemory(JSON.stringify(m)), { v: 1, last: 'practice', lastLevel: 'T4', rounds: 1 });
  assert.deepEqual(parseTeacherMemory('not json'), EMPTY_MEMORY);
  assert.deepEqual(parseTeacherMemory(JSON.stringify({ last: 'x', lastLevel: 'T99', rounds: -3 })), EMPTY_MEMORY);
  assert.deepEqual(parseTeacherMemory(null), EMPTY_MEMORY);
});

test('no emoji and no Gurmukhi text in the guide', () => {
  assert.doesNotMatch(ALL_TEXT, /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u);
  assert.doesNotMatch(ALL_TEXT, /[਀-੿]/);
});

console.log(`\n${n} tests passed`);
