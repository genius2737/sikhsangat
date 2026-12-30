// Tests for Toward kirtan: chapters H11 to H13 of Start here, the hold check and the taal check
// (feat_harmonium_course_v2). Run: npm run test:harmonium-kirtan
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CHAPTERS, CHAPTERS_MORE, chaptersFor, COURSE, COURSE_MORE, courseFor, GLOSSARY } from './course.ts';
import {
  beatMs, completeStep, holdFor, parseSargam, releasedEarly, START_TUTOR, steadyBeats, stepOpen, stepText, targetsOf, taalBeats, taalOf, taalTargets,
  tutorPress, slipHint, wordsUsed,
} from './logic.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const FULL = courseFor(true);
const step = (id) => FULL.find((s) => s.id === id);
const root = new URL('../../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');

test('with the switch off the course is H1 to H10 exactly as before; on, H11 to H13 follow H10', () => {
  assert.equal(courseFor(false), COURSE);
  assert.deepEqual(chaptersFor(false), CHAPTERS);
  assert.deepEqual(FULL.map((s) => s.id), [...COURSE, ...COURSE_MORE].map((s) => s.id));
  assert.deepEqual(chaptersFor(true).map((c) => c.code), [...CHAPTERS.map((c) => c.code), 'H11', 'H12', 'H13']);
  assert.equal(new Set(FULL.map((s) => s.id)).size, FULL.length, 'step ids are unique across all chapters');
  for (const c of CHAPTERS_MORE) assert.ok(COURSE_MORE.some((s) => s.chapter === c.code), `${c.code} has steps`);
  assert.ok(COURSE_MORE.every((s) => CHAPTERS_MORE.some((c) => c.code === s.chapter)));
});
test('new steps keep the course shape: short paragraphs, Listen parses, one-line recap, something to try', () => {
  for (const s of COURSE_MORE) {
    assert.ok(s.explain.length >= 1 && s.explain.length <= 4 && s.explain.every((p) => p.length <= 320), s.id);
    assert.deepEqual(parseSargam(s.listen).errors, [], `${s.id}: Listen parses`);
    assert.ok(s.recap && s.recap.length <= 120 && s.hints.length >= 1 && s.reminder && s.doing, s.id);
    assert.ok(targetsOf(s).length >= 1, s.id);
    assert.ok(!/[਀-੿]/.test(stepText(s)), `${s.id}: Gurmukhi only in its own field`);
    if (s.tryIt.kind === 'keys') {
      const p = parseSargam(s.tryIt.notation);
      assert.deepEqual(p.errors, [], s.id);
      assert.ok(p.events.every((e) => e.kind !== 'chord'), s.id);
    }
  }
});
test('the new words are explained where they are first used, and nowhere in H1 to H10', () => {
  const later = new Set(COURSE_MORE.flatMap((s) => s.words));
  for (const id of ['taal', 'sam', 'tali', 'khali', 'keherva', 'dadra', 'scale-changer', 'riyaz']) {
    assert.ok(later.has(id), id);
    assert.ok(GLOSSARY.some((g) => g.id === id), id);
    assert.ok(COURSE.every((s) => !wordsUsed(s, GLOSSARY).includes(id)), `${id} is not used before H11`);
  }
});
test('no shabad tune is written here: H11 to H13 use only sargam, taal and the tools', () => {
  for (const s of COURSE_MORE) assert.ok(!/shabad tune|composition/i.test(stepText(s)), s.id);
  assert.ok(COURSE_MORE.every((s) => !/\bshabad\b/i.test(s.title)), 'no step pretends to teach a shabad');
});

// ---------- taal ----------
test('taal steps: one target per beat, clap on the sam, wave on the khali, for each cycle', () => {
  assert.deepEqual(taalTargets('keherva', 1), ['clap', 'tap', 'tap', 'tap', 'wave', 'tap', 'tap', 'tap']);
  assert.deepEqual(taalTargets('dadra', 1), ['clap', 'tap', 'tap', 'wave', 'tap', 'tap']);
  assert.equal(taalTargets('keherva', 2).length, 16);
  assert.deepEqual(targetsOf(step('taal-what')), taalTargets('keherva', 1));
  assert.deepEqual(targetsOf(step('dadra')), taalTargets('dadra', 2));
  assert.deepEqual(taalTargets('keherva', 0).length, 8, 'at least one cycle');
  assert.deepEqual(taalBeats(taalOf('keherva')).map((b) => b.action), taalTargets('keherva', 1), 'the same facts as the clap guide');
});
test('taal steps: a wrong action is a slip with a plain hint; the right ones move on', () => {
  const s = step('taal-what'), tg = targetsOf(s);
  let t = tutorPress(s, tg, START_TUTOR, 'tap');
  assert.equal(t.i, 0); assert.equal(t.slips, 1);
  assert.match(t.hint, /That was a finger tap\. This beat is a clap \(tali\)\./);
  for (const a of tg) t = tutorPress(s, tg, t, a);
  assert.ok(t.done);
  assert.match(slipHint(s, 'wave', 'clap', 1), /wave \(khali\)/);
});
test('even beats: walking pace passes; rushing, long stops and a race fail; a few presses are not judged', () => {
  const at = (gaps) => gaps.reduce((a, g) => [...a, a[a.length - 1] + g], [0]);
  assert.ok(steadyBeats(at([850, 860, 840, 870, 850, 900, 820])).ok);
  assert.ok(steadyBeats(at([700, 1000, 800, 900, 750, 950, 850])).ok, 'a little wobble is fine');
  assert.equal(steadyBeats(at([850, 860, 2600, 850, 860, 850, 850])).reason, 'uneven', 'a long stop');
  assert.equal(steadyBeats(at([850, 300, 850, 300, 850, 300, 850])).reason, 'uneven', 'rushing');
  assert.equal(steadyBeats(at([120, 130, 120, 125, 120, 130, 120])).reason, 'pace', 'tapping as fast as possible');
  assert.equal(steadyBeats(at([3000, 3100, 3000, 3050])).reason, 'pace', 'too slow to be a beat');
  assert.ok(steadyBeats([0, 500]).ok);
});

// ---------- holds ----------
test('counting steps: a note of N beats must be held for N - 1/2 beats; one-beat notes and other steps need no hold', () => {
  const hold = step('hold'); // S - R - G - - - at 60
  assert.equal(holdFor(hold, 0), 1500);
  assert.equal(holdFor(hold, 2), 3500);
  const beat = step('beat'); // S S S S
  assert.deepEqual([0, 1, 2, 3].map((i) => holdFor(beat, i)), [0, 0, 0, 0]);
  assert.equal(holdFor(step('read'), 2), 0, 'no counting: no hold check');
  const sing = step('sing-sa');
  assert.equal(holdFor(sing, 0), Math.round(3.5 * beatMs(sing.bpm)));
  const early = releasedEarly({ ...START_TUTOR, i: 2 }, 4);
  assert.equal(early.i, 2); assert.equal(early.slips, 1);
  assert.match(early.hint, /all 4 counts/);
});

// ---------- progress ----------
test('H11 opens only after H10 is done; old progress stays valid', () => {
  const ten = COURSE.reduce((d, s) => completeStep(COURSE, d, s.id), []);
  assert.ok(stepOpen(FULL, ten, COURSE.length), 'the first new step opens for someone who finished H10');
  assert.ok(!stepOpen(FULL, ten, COURSE.length + 1));
  assert.ok(!stepOpen(FULL, [], COURSE.length), 'and stays shut for a new learner');
});

// ---------- the switch ----------
test('the switch: on by default in the app and the server since 19 Dec 2026 (owner request), described in the dashboard', () => {
  assert.match(read('src/content.tsx'), /feat_harmonium_course_v2: 'on'/);
  assert.match(read('backend/server.js').match(/const MVP_ON = \[[\s\S]*?\];/)[0], /'feat_harmonium_course_v2'/);
  assert.match(read('backend/server.js'), /key: 'feat_harmonium_course_v2'/);
  assert.match(read('backend/admin.html'), /feat_harmonium_course_v2: '/);
  assert.match(read('backend/adminpreview.js'), /flag: 'feat_harmonium_course_v2'/);
  const hooks = read('src/harmonium/hooks.ts');
  assert.match(hooks, /on\('harmonium_course_v2'\)/);
  const stepUi = read('src/harmonium/pages/step.tsx');
  assert.match(stepUi, /more && !reader && !tap && phase === 'try' \? holdFor/, 'holds are checked only with the switch on, and not for a press that cannot be held');
  assert.match(stepUi, /const reader = useScreenReader\(\)/, 'a screen reader press is not held, so holds are not checked then');
  assert.doesNotMatch(stepUi, /isScreenReaderEnabled/, 'a browser always answers yes: asked directly, no hold and no even beat was ever checked on the web');
  assert.match(stepUi, /nt\.i > before\.i && !reader && byHand\.current/, 'evenness is not judged with a screen reader or the Tab key');
  assert.match(read('src/harmonium/tutor.tsx'), /onBeat\(b, pressedByHand\(e\)\)/);
  for (const f of ['Keyboard.tsx', 'tutor/DrawnHarmonium.tsx']) assert.match(read('src/harmonium/' + f), /onDown\(k, true\)/, `${f}: a screen reader's press says it cannot be held`);
  assert.match(stepUi, /nt\.slips > before\.slips\) beatTimes\.current = \[\]/, 'a slip restarts the evenness count, not the step');
  assert.match(stepUi, /onHeard=\{heard\}/, 'a sung note goes through the hold rule');
  assert.match(stepUi, /Legato/, 'pressing the next key before letting go of a long-enough hold counts the hold');
});

console.log(`${n} toward-kirtan tests passed`);
