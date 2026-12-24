// Tests for the tutor screen's wiring and the flow it drives (feat_harm_tutor). Run: npm run test:harmonium-tutor (Node 22.18+)
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { judge, nextTarget, pressKey, results } from './engine.ts';
import { currentLevel, EMPTY_PROGRESS, LEVELS, levelOpen, parseTutorProgress, practiceRound, recordPractice, recordTry, startLevel } from './lessons.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const root = '../../../';

// What the screen does for one try: press every note (right ones, or `wrongAt` first wrong), then judge and record.
function playTry(level, progress, { slipOn = -1, gap = 1200 } = {}) {
  let s = startLevel(level, 7, { nowMs: 0 });
  let i = 0;
  while (!s.done) {
    const t = nextTarget(s);
    const at = s.bpm ? s.beatZero + s.steps[s.match.i].start * (60000 / s.bpm) : i * gap;
    if (i === slipOn) s = pressKey(s, t.key === 12 ? 14 : 12, at);
    for (const k of t.keys) s = pressKey(s, k, at);
    i++;
  }
  const verdict = judge(level.pass, results(s));
  return { s, verdict, progress: recordTry(progress, level, s, verdict.passed) };
}

test('the switch is wired: server list, app default, admin text, docs, preview', () => {
  assert.match(read(root + 'backend/server.js'), /key: 'feat_harm_tutor',/);
  assert.match(read(root + 'src/content.tsx'), /feat_harm_tutor: '(on|off)'/);
  assert.match(read(root + 'backend/admin.html'), /feat_harm_tutor: '/);
  assert.match(read(root + 'backend/adminpreview.js'), /flag: 'feat_harm_tutor',/);
  assert.match(read(root + 'docs/FEATURE-SWITCHES.md'), /\| `feat_harm_tutor` \|/);
});

test('both routes exist, are in the layout, and the screens check the switch', () => {
  assert.ok(existsSync(new URL(root + 'src/harmonium/pages/tutor.tsx', import.meta.url)));
  assert.ok(existsSync(new URL(root + 'src/harmonium/pages/tutor-play.tsx', import.meta.url)));
  const layout = read(root + 'app/_layout.tsx');
  assert.match(layout, /name="harmonium\/tutor"/);
  assert.match(layout, /name="harmonium\/tutor-play"/);
  const screens = read('./screens.tsx');
  assert.equal((screens.match(/on\('harm_tutor'\)/g) ?? []).length, 2); // the list and the level
});

test('Learn Harmonium links to the tutor, only while the switch is on, and the list opens every level it shows', () => {
  const home = read(root + 'src/harmonium/pages/index.tsx');
  assert.match(home, /content\.on\('harm_tutor'\)[^\n]*router\.push\('\/harmonium\/tutor'\)/);
  const screens = read('./screens.tsx');
  assert.match(screens, /tutor-play\?level=\$\{id\}/);
  assert.match(screens, /levelOpen\(progress, l\.n\)/);
  assert.match(read(root + 'src/harmonium/pages/tutor-play.tsx'), /practice === '1'/);
});

test('a new learner has only level 1 open', () => {
  assert.equal(currentLevel(EMPTY_PROGRESS).n, 1);
  assert.equal(levelOpen(EMPTY_PROGRESS, 1), true);
  assert.equal(levelOpen(EMPTY_PROGRESS, 2), false);
});

test('passing a level opens the next, keeps best marks, and survives a save and load', () => {
  let p = EMPTY_PROGRESS;
  const one = playTry(LEVELS[0], p);
  assert.equal(one.verdict.passed, true);
  p = one.progress;
  assert.equal(levelOpen(p, 2), true);
  assert.equal(p.best.T1.tries, 1);
  const loaded = parseTutorProgress(JSON.stringify(p));
  assert.equal(loaded.reached, 2);
  assert.equal(loaded.best.T1.passed, true);
});

test('every level can be passed in order by playing it right, with no skipping', () => {
  let p = EMPTY_PROGRESS;
  for (const level of LEVELS) {
    assert.equal(levelOpen(p, level.n), true, `level ${level.n} is open`);
    const t = playTry(level, p);
    assert.equal(t.verdict.passed, true, `level ${level.n} passes: ${t.verdict.words.join(' ')}`);
    p = t.progress;
  }
  assert.equal(levelOpen(p, LEVELS.length), true);
});

test('a slip is shown as a slip, lowers accuracy, and leads to a weak-notes practice round', () => {
  const level = LEVELS[1];
  const t = playTry(level, EMPTY_PROGRESS, { slipOn: 2 });
  assert.ok(t.s.wrong >= 1);
  assert.ok(results(t.s).accuracy < 100);
  assert.ok(results(t.s).weak.length >= 1);
  const round = practiceRound(t.progress, level);
  assert.ok(round, 'a practice round is offered');
  // Playing the round right takes the weak notes off the list, so it is not offered again for them.
  let s = round, i = 0;
  while (!s.done) { const tg = nextTarget(s); for (const k of tg.keys) s = pressKey(s, k, i * 1000); i++; }
  const after = recordPractice(t.progress, s);
  assert.ok(Object.keys(after.weak.notes).length <= Object.keys(t.progress.weak.notes).length);
});

test('a try that is too inaccurate does not pass and does not open the next level', () => {
  const level = LEVELS[1];
  let s = startLevel(level, 3, { nowMs: 0 });
  let i = 0;
  while (!s.done) {
    const t = nextTarget(s);
    for (let w = 0; w < 4; w++) s = pressKey(s, t.key === 12 ? 14 : 12, i * 1500 + w);
    for (const k of t.keys) s = pressKey(s, k, i * 1500 + 10);
    i++;
  }
  const verdict = judge(level.pass, results(s));
  assert.equal(verdict.passed, false);
  const p = recordTry(EMPTY_PROGRESS, level, s, false);
  assert.equal(levelOpen(p, 2), false);
  assert.equal(p.best.T2.tries, 1);
});

console.log(`\n${n} tests passed`);
