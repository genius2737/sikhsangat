// Tests for one path in Learn Gurmukhi / Punjabi (feat_learn_gurmukhi_v2): the step-by-step course leads, and passing
// a unit opens the game level that practises it. Run: npm run test:learn-path
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { COURSE } from '../data/course.ts';
import { courseFinished, courseOpensLevel, EMPTY_COURSE, LAST_UNIT_LEVEL, LEVELS, syncReached, unitLevel, UNIT_LEVEL } from './logic.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const root = new URL('../../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');
const upTo = (pred) => { const last = COURSE.map((s, i) => (pred(s) ? i : -1)).filter((i) => i >= 0).pop(); return COURSE.slice(0, last + 1).map((s) => s.id); };

test('every unit names real step kinds and a real level, in course order', () => {
  for (const u of UNIT_LEVEL) {
    assert.ok(u.kinds.every((k) => COURSE.some((s) => s.kind === k)), u.kinds.join());
    assert.ok(LEVELS.some((l) => l.n === u.level));
  }
  assert.deepEqual(UNIT_LEVEL.map((u) => u.level), [2, 3, 4, 5]);
  assert.equal(LEVELS[2 - 1].title, 'Letters');
  assert.equal(LEVELS[3 - 1].title, 'Vowel signs');
  assert.equal(LEVELS[4 - 1].title, 'Special signs');
  assert.equal(LEVELS[5 - 1].title, 'Words');
});
test('nothing passed opens nothing; each finished unit opens its level; a half-done unit opens nothing new', () => {
  assert.equal(courseOpensLevel(COURSE, []), 1);
  const letters = upTo((s) => s.kind === 'letters');
  assert.equal(courseOpensLevel(COURSE, letters), 2);
  assert.equal(courseOpensLevel(COURSE, letters.slice(0, -1)), 1, 'row 7 not passed yet');
  assert.equal(courseOpensLevel(COURSE, upTo((s) => s.kind === 'vowel')), 3);
  assert.equal(courseOpensLevel(COURSE, upTo((s) => s.kind === 'sign')), 4);
  assert.equal(courseOpensLevel(COURSE, upTo((s) => s.kind === 'words')), 5);
  assert.equal(courseOpensLevel(COURSE, COURSE.map((s) => s.id)), 5, 'Gurbani and the Mool Mantar open no game level of their own');
  assert.equal(courseOpensLevel(COURSE, ['gone-step', 'x']), 1, 'unknown ids are ignored');
});
test('the course is finished only when every step is passed', () => {
  assert.equal(courseFinished(EMPTY_COURSE, COURSE), false);
  assert.equal(courseFinished({ ...EMPTY_COURSE, passed: COURSE.slice(0, -1).map((s) => s.id) }, COURSE), false);
  assert.equal(courseFinished({ ...EMPTY_COURSE, passed: COURSE.map((s) => s.id) }, COURSE), true);
  assert.equal(courseFinished(EMPTY_COURSE, []), false);
});
test('levels only ever open: the sync raises reached and never lowers it', () => {
  assert.equal(syncReached(1, 3), 3);
  assert.equal(syncReached(7, 3), 7, 'a level reached by mastery or placement stays');
  assert.equal(syncReached(3, 3), 3);
  assert.equal(syncReached(1, 99), LEVELS.length, 'never past the last level');
  // After Clear my progress (reached back to 1), the steps still passed open their levels again: the home says so.
  assert.equal(syncReached(1, courseOpensLevel(COURSE, upTo((s) => s.kind === 'vowel'))), 3);
  assert.match(read('src/learn/pages/index.tsx'), /because the steps you passed keep their levels open/);
  const hooks = read('src/learn/hooks.ts');
  assert.match(hooks, /on\('learn_gurmukhi_v2'\)/);
  assert.match(hooks, /syncReached\(learn\.state\.reached, opens\)/);
});
test('only levels 2 to 5 say they open with the steps; past Level 5 the levels lead again', () => {
  assert.equal(LAST_UNIT_LEVEL, 5);
  assert.deepEqual(LEVELS.map((l) => unitLevel(l.n)), [false, true, true, true, true, false, false, false, false, false]);
  const hooks = read('src/learn/hooks.ts');
  assert.match(hooks, /const lead = on && !finished && learn\.state\.reached <= LAST_UNIT_LEVEL/);
});
test('the switch: on by default in the app and the server since 19 Dec 2026 (owner request), described in the dashboard; off keeps the old home', () => {
  assert.match(read('src/content.tsx'), /feat_learn_gurmukhi_v2: 'on'/);
  assert.match(read('backend/server.js').match(/const MVP_ON = \[[\s\S]*?\];/)[0], /'feat_learn_gurmukhi_v2'/);
  assert.match(read('backend/server.js'), /key: 'feat_learn_gurmukhi_v2'/);
  assert.match(read('backend/admin.html'), /feat_learn_gurmukhi_v2: '/);
  assert.match(read('backend/adminpreview.js'), /flag: 'feat_learn_gurmukhi_v2'/);
  const home = read('src/learn/pages/index.tsx');
  assert.match(home, /const lead = path\.lead/);
  assert.match(home, /!\(path\.on && path\.started\)/, 'a learner who has passed steps is not called new');
  // The old home's button, now through ct() (feat_chrome_i18n): 'Continue: Level {n}' with n = state.reached.
  assert.match(home, /Continue: Level \{n\}', \{ n: state\.reached \}/, 'the old home is still there with the switch off');
  const step = read('src/learn/pages/step.tsx');
  assert.match(step, /speech\.checked && !speech\.available/, 'the no-voice note waits until the phone has answered');
  assert.match(step, /recorded \? <SpeakRow sound=\{sound\}/, "the course plays the owner's approved recordings first, labelled, when Gurmukhi sound is on");
  assert.match(step, /const recorded = path\.on && sound\.enabled/, 'only with both switches on');
  assert.match(step, /useSound\(path\.on\)/, 'nothing is fetched for the course unless its switch is on');
  assert.match(step, /rate=\{x\.speechRate\} scale=\{s\}/, "the learner's speech speed and text size are kept");
  assert.match(step, /sound\.state === 'loading' \|\| sound\.source/, 'the no-voice note waits for the recordings too');
  assert.match(step, /const go = \(p: number\) => \{ sound\.stop\(\);/, 'a recording stops when the page changes');
});

console.log(`${n} one-path tests passed`);
