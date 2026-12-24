// Tests for Start here (src/harmonium/course.ts and its rules in src/harmonium/logic.ts). Run: npm run test:harmonium-start
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CHAPTERS, COURSE, courseFor, GLOSSARY, PA_REVIEW, PARTS, SWARA_PA } from './course.ts';
import {
  chapterProgress, cleanDone, completeStep, countLabel, counts, courseDone, drawRange, EMPTY_HARMONIUM, keyHint, keysOf, LESSON_CODES,
  MIDDLE_SA, nextStep, parseHarmonium, parseSargam, reachedIndex, slipHint, START_TUTOR, stepOpen, stepsIn, stepText, targetsOf, tutorPress,
  wordsUsed,
} from './logic.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const step = (id) => COURSE.find((s) => s.id === id);
const finish = (s, ids) => ids.reduce((d, id) => completeStep(COURSE, d, id), s);

// ---------- the course ----------
test('ten chapters, H1 to H10, in the order of the course, each with at least one step', () => {
  assert.deepEqual(CHAPTERS.map((c) => c.code), LESSON_CODES);
  for (const c of CHAPTERS) assert.ok(stepsIn(COURSE, c.code).length >= 1, c.code);
  // Steps of a chapter sit together, and chapters come in order.
  const order = COURSE.map((s) => LESSON_CODES.indexOf(s.chapter));
  assert.ok(order.every((o, i) => o >= 0 && (i === 0 || o >= order[i - 1])), 'chapters in order');
  assert.equal(new Set(COURSE.map((s) => s.id)).size, COURSE.length, 'step ids are unique');
  assert.ok(COURSE.every((s) => s.id.length <= 40));
});
test('the course follows the beginner order: parts, sitting, Sa, notes, komal and tivra, scales, patterns, drone, time, play along', () => {
  const first = (pred) => COURSE.findIndex(pred);
  const at = [
    first((s) => s.tryIt.kind === 'parts'),
    first((s) => s.tryIt.kind === 'checks'),
    first((s) => s.tryIt.kind === 'pump'),
    first((s) => s.words.includes('middle-sa')),
    first((s) => s.words.includes('swara')),
    first((s) => s.words.includes('komal')),
    first((s) => s.words.includes('tivra')),
    first((s) => s.words.includes('aroh')),
    first((s) => s.words.includes('avroh')),
    first((s) => s.tryIt.kind === 'keys' && /3-note/.test(s.title)),
    first((s) => s.tryIt.kind === 'keys' && /5-note/.test(s.title)),
    first((s) => s.tools?.includes('drone')),
    first((s) => s.words.includes('beat')),
    first((s) => s.tools?.includes('metronome')),
    first((s) => s.id === 'along'),
  ];
  assert.ok(at.every((i) => i >= 0), String(at));
  assert.deepEqual([...at].sort((a, b) => a - b), at);
  assert.equal(COURSE[COURSE.length - 1].id, 'along', 'the course ends by playing along with a line of sargam');
});
test('every step has an explanation, Listen, Now you try, hints, a one-line recap and a quick reminder', () => {
  for (const s of COURSE) {
    assert.ok(s.title && s.explain.length >= 1 && s.explain.length <= 4, s.id);
    assert.ok(s.explain.every((p) => p.length <= 320), `${s.id}: paragraphs stay short`);
    assert.ok(s.doing && s.hints.length >= 1 && s.reminder, s.id);
    assert.ok(s.recap && !s.recap.includes('\n') && s.recap.length <= 120, `${s.id}: recap is one line`);
    const l = parseSargam(s.listen);
    assert.deepEqual(l.errors, [], `${s.id}: Listen parses`);
    assert.ok(s.bpm >= 30 && s.bpm <= 120, s.id);
    assert.deepEqual(parseSargam(s.show || 'S').errors, [], `${s.id}: drawing parses`);
    assert.ok(targetsOf(s).length >= 1, `${s.id}: something to try`);
  }
});
test('key steps: notation parses, single keys only, all inside the keyboard; the drawing lights keys', () => {
  for (const s of COURSE.filter((x) => x.tryIt.kind === 'keys')) {
    const p = parseSargam(s.tryIt.notation);
    assert.deepEqual(p.errors, [], s.id);
    assert.ok(p.events.every((e) => e.kind !== 'chord'), `${s.id}: one key at a time for a beginner`);
    const keys = targetsOf(s);
    assert.ok(keys.every((k) => Number.isInteger(k) && k >= 0 && k < 37), s.id);
    assert.ok(keysOf(s.show).length >= 1, `${s.id}: the drawing lights at least one key`);
  }
  assert.deepEqual(targetsOf(step('find-sa')), [MIDDLE_SA, MIDDLE_SA]);
  assert.deepEqual(targetsOf(step('octaves')), [MIDDLE_SA - 12, MIDDLE_SA, MIDDLE_SA + 12]);
  assert.deepEqual(targetsOf(step('tivra')), [MIDDLE_SA + 5, MIDDLE_SA + 6, MIDDLE_SA + 5]);
  assert.deepEqual(targetsOf(step('komal')), [MIDDLE_SA + 2, MIDDLE_SA + 1, MIDDLE_SA + 4, MIDDLE_SA + 3]);
  assert.equal(targetsOf(step('twelve')).length, 13, 'all twelve keys and the high Sa');
});
test('other steps: the four parts in order, a tick list and pump strokes', () => {
  assert.deepEqual(targetsOf(step('parts')), ['bellows', 'keys', 'stops', 'drone']);
  assert.deepEqual(PARTS.map((p) => p.id).sort(), ['bellows', 'drone', 'keys', 'stops']);
  assert.deepEqual(targetsOf(step('sit')), ['check-0', 'check-1', 'check-2', 'check-3']);
  assert.deepEqual(targetsOf(step('pump')), ['stroke', 'stroke', 'stroke', 'stroke']);
});

// ---------- words ----------
test('every word is explained the first time a learner meets it, and only then (H1 to H13)', () => {
  const seen = new Set();
  courseFor(true).forEach((s, i) => {
    const used = wordsUsed(s, GLOSSARY);
    for (const w of used) if (!seen.has(w)) assert.ok(s.words.includes(w), `step ${i + 1} (${s.id}) uses "${w}" before it is explained`);
    for (const w of s.words) {
      assert.ok(!seen.has(w), `step ${i + 1} (${s.id}) explains "${w}" again`);
      assert.ok(used.includes(w), `step ${i + 1} (${s.id}) lists "${w}" but does not use it`);
    }
    used.forEach((w) => seen.add(w));
  });
  for (const g of GLOSSARY) assert.ok(seen.has(g.id), `"${g.id}" is in the glossary but never used`);
  assert.equal(new Set(GLOSSARY.map((g) => g.id)).size, GLOSSARY.length);
  assert.ok(GLOSSARY.every((g) => g.plain.length > 10 && g.plain.length <= 140), 'plain and short');
});
test('Gurmukhi is shown with its review state; the seven notes have English letters and Gurmukhi', () => {
  assert.equal(PA_REVIEW, 'needs review');
  assert.deepEqual(Object.keys(SWARA_PA), ['Sa', 'Re', 'Ga', 'Ma', 'Pa', 'Dha', 'Ni']);
  const gurmukhi = /[਀-੿]/;
  assert.ok(Object.values(SWARA_PA).every((v) => gurmukhi.test(v)));
  assert.ok(COURSE.filter((s) => s.pa).every((s) => gurmukhi.test(s.pa)));
  assert.ok(COURSE.every((s) => !gurmukhi.test(stepText(s))), 'Gurmukhi sits in its own field, so the review note can go with it');
  assert.ok(step('sa-re-ga').pa && step('ma-to-ni').pa, 'the note names come in Gurmukhi too');
  const ui = readFileSync(new URL('./tutor.tsx', import.meta.url), 'utf8');
  assert.ok(/PA_REVIEW/.test(ui), 'the step screen shows the review note');
});

// ---------- progress: steps open in order ----------
test('only step 1 is open at first; each finished step opens the next; steps cannot be skipped', () => {
  let d = [];
  assert.equal(reachedIndex(COURSE, d), 0);
  assert.ok(stepOpen(COURSE, d, 0) && !stepOpen(COURSE, d, 1));
  assert.equal(nextStep(COURSE, d).id, COURSE[0].id);
  d = completeStep(COURSE, d, COURSE[2].id);
  assert.deepEqual(d, [], 'a locked step is not saved');
  d = finish(d, [COURSE[0].id, COURSE[1].id]);
  assert.ok(stepOpen(COURSE, d, 2) && !stepOpen(COURSE, d, 3));
  assert.equal(nextStep(COURSE, d).id, COURSE[2].id);
  assert.deepEqual(completeStep(COURSE, d, COURSE[0].id), d, 'repeating a done step changes nothing');
  assert.ok(!stepOpen(COURSE, d, -1) && !stepOpen(COURSE, d, COURSE.length));
});
test('chapters show progress; finishing every step finishes the course and Continue stays on the last step', () => {
  let d = finish([], COURSE.slice(0, 2).map((s) => s.id));
  assert.deepEqual(chapterProgress(COURSE, d, 'H1'), { done: 2, total: 2, open: true });
  assert.deepEqual(chapterProgress(COURSE, d, 'H2'), { done: 0, total: stepsIn(COURSE, 'H2').length, open: true });
  assert.equal(chapterProgress(COURSE, d, 'H3').open, false);
  d = finish(d, COURSE.map((s) => s.id));
  assert.ok(courseDone(COURSE, d));
  assert.equal(nextStep(COURSE, d).id, COURSE[COURSE.length - 1].id);
});
test('saved steps: kept on the phone in the harmonium data; bad or old data is cleaned, never thrown', () => {
  assert.deepEqual(EMPTY_HARMONIUM.steps, []);
  const s = parseHarmonium(JSON.stringify({ steps: ['what', 'what', 'parts', 7, '', 'x'.repeat(41), 'gone-step'] }));
  assert.deepEqual(s.steps, ['what', 'parts', 'gone-step']);
  assert.equal(reachedIndex(COURSE, s.steps), 2, 'unknown ids are ignored');
  assert.deepEqual(parseHarmonium('{"steps":"what"}').steps, []);
  assert.deepEqual(parseHarmonium(null).steps, []);
  assert.equal(cleanDone(Array.from({ length: 500 }, (_, i) => `s${i}`)).length, 200);
  // A learner from before Start here keeps their lessons and settings, and starts the steps at 1.
  const old = parseHarmonium(JSON.stringify({ v: 1, reached: 4, passed: ['H1', 'H2', 'H3'], settings: { labels: 'western' } }));
  assert.equal(old.reached, 4);
  assert.equal(old.settings.labels, 'western');
  assert.deepEqual(old.steps, []);
});

// ---------- Now you try ----------
test('the right key moves the glow on; a wrong key only brings a hint, never a fail', () => {
  const s = step('sa-re-ga'), tg = targetsOf(s);
  let t = START_TUTOR;
  t = tutorPress(s, tg, t, MIDDLE_SA);
  assert.deepEqual([t.i, t.slips, t.hint, t.done], [1, 0, null, false]);
  t = tutorPress(s, tg, t, MIDDLE_SA + 7);
  assert.equal(t.i, 1, 'the glow stays on Re');
  assert.equal(t.slips, 1);
  assert.match(t.hint, /That was Pa\. The glowing key is further to the left\./);
  t = tutorPress(s, tg, t, MIDDLE_SA + 2);
  assert.equal(t.hint, null, 'the hint goes once the right key is pressed');
  t = tutorPress(s, tg, t, MIDDLE_SA + 4);
  assert.ok(t.done && t.i === 3 && t.slips === 1);
  assert.deepEqual(tutorPress(s, tg, t, 0), { ...t, done: true }, 'nothing changes once done');
});
test('hints: where the key is, in plain words; after a few slips the step\'s own hints, in turn', () => {
  assert.equal(keyHint(14, 13), 'That was komal Re. So close: the glowing key is the very next one to the right.');
  assert.equal(keyHint(12, 16), 'That was Ga. The glowing key is a little to the left.');
  assert.equal(keyHint(24, 12), 'That was Sa. Right note, but the high one: look for the glow further to the right.');
  assert.equal(keyHint(17, 18), 'That was tivra Ma. So close: the glowing key is the very next one to the left.');
  assert.equal(keyHint(12, 12), 'Yes, that one.');
  const s = step('find-sa');
  assert.equal(slipHint(s, 12, 14, 1, 2), keyHint(12, 14), 'first slip: where the key is');
  assert.equal(slipHint(s, 12, 14, 2, 2), `${keyHint(12, 14)} ${s.hints[0]}`);
  assert.equal(slipHint(s, 12, 14, 3, 2), `${keyHint(12, 14)} ${s.hints[1]}`);
  assert.equal(slipHint(s, 12, 14, 4, 2), `${keyHint(12, 14)} ${s.hints[0]}`, 'the hints come round again');
  assert.equal(slipHint(s, 12, 14, 1, 1), `${keyHint(12, 14)} ${s.hints[0]}`, 'little learners and seniors get the step hint at once');
});
test('easy mode: the same note in another octave counts', () => {
  const s = step('octaves'), tg = targetsOf(s);
  assert.equal(tutorPress(s, tg, START_TUTOR, MIDDLE_SA).i, 0);
  assert.equal(tutorPress(s, tg, START_TUTOR, MIDDLE_SA, { anyOctave: true }).i, 1);
});
test('parts, ticks and pumping use the same gentle rules', () => {
  const p = step('parts'), tp = targetsOf(p);
  let t = tutorPress(p, tp, START_TUTOR, 'keys');
  assert.equal(t.hint, 'That is the keys. Now tap the glowing part: the bellows.');
  for (const id of tp) t = tutorPress(p, tp, t, id);
  assert.ok(t.done);
  const c = step('sit'), tc = targetsOf(c);
  t = tutorPress(c, tc, START_TUTOR, 'check-2');
  assert.ok(t.i === 0 && /glowing line/.test(t.hint));
  const pump = step('pump'), tpu = targetsOf(pump);
  t = START_TUTOR;
  for (let i = 0; i < 4; i++) t = tutorPress(pump, tpu, t, 'stroke');
  assert.ok(t.done && t.slips === 0);
});

// ---------- counting and the drawing ----------
test('counting steps: each note shows its count; held notes show every count they last', () => {
  assert.deepEqual(counts(step('beat')).map(countLabel), ['Count 1', 'Count 2', 'Count 3', 'Count 4']);
  assert.deepEqual(counts(step('hold')).map(countLabel), ['Hold for 1, 2', 'Hold for 3, 4', 'Hold for 1, 2, 3, 4']);
  assert.deepEqual(counts(step('parts')), []);
});
test('the drawn keyboard: whole octaves from Sa, covering every lit key', () => {
  assert.deepEqual(drawRange([]), { from: 12, to: 24 });
  assert.deepEqual(drawRange(keysOf('S R G')), { from: 12, to: 24 });
  assert.deepEqual(drawRange(keysOf("S, S S'")), { from: 0, to: 24 });
  assert.deepEqual(drawRange(keysOf("S' N D")), { from: 12, to: 24 });
  assert.deepEqual(drawRange([25]), { from: 24, to: 36 });
  assert.deepEqual(keysOf('S - S R'), [12, 14], 'each key once');
});

// ---------- offline: everything is in the app ----------
test('Start here needs no network and stores no audio: steps are bundled code, sounds are the existing keys', () => {
  const src = ['./course.ts', './tutor.tsx', '../../src/harmonium/pages/step.tsx', '../../src/harmonium/pages/glossary.tsx'].map((f) => readFileSync(new URL(f, import.meta.url), 'utf8')).join('\n');
  assert.ok(!/fetch\(|https?:\/\/|require\([^)]*\.(wav|mp3|m4a|ogg)/.test(src));
});

console.log(`${n} Start here tests passed`);
