// The easier Learn screens: the parts of the path (units.ts), the small Try it under each page (tryQuestion), what stands
// open on a page (splitBody), and that the home, the lesson and the letters keep their shape and everything stays
// reachable. Run: npm run test:learn-easy   (part of backend npm test)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BASE_SOUND, LETTERS, NUKTA_LETTERS, SIGNS, VOWELS } from '../data/gurmukhi.ts';
import { COURSE, GURBANI_WORDS, INTRO_CHECK, MOOL_MANTAR, WRITING_TIP } from '../data/course.ts';
import {
  AGE_GROUPS, canRead, checkPick, EMPTY_COURSE, experience, isReadAlong, knownUnits, LEVELS, pageAbout, placementStop, recordCourse, seeded, splitBody, stepPages, toSentences, toWords,
  tryQuestion, TRY_OPTIONS,
} from './logic.ts';
import { isGurbani, mayVoice } from './sacred.ts';
import { COURSE_PART, unitAt, unitsOf } from './units.ts';
import './lesson.ts';
import { saidIn } from '../chrome/said.ts';

const read = (f) => readFileSync(new URL('../../' + f, import.meta.url), 'utf8');
const seed = (f) => JSON.parse(readFileSync(new URL(`../data/seed/${f}.json`, import.meta.url), 'utf8'));
const d = {
  letters: LETTERS, vowels: VOWELS, signs: SIGNS, nukta: NUKTA_LETTERS, base: BASE_SOUND,
  words: toWords(seed('learn_words')), sentences: toSentences(seed('learn_sentences')), passages: [],
  steps: COURSE, gurbani: GURBANI_WORDS, mool: MOOL_MANTAR, introCheck: INTRO_CHECK, writingTip: WRITING_TIP,
};
const L = LETTERS.map((l) => l.glyph);
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const everyone = AGE_GROUPS.flatMap((g) => [experience(g.id), experience(g.id, 'easy')]);
const everyPage = COURSE.flatMap((step, i) => stepPages(d, i).map((page, k) => ({ step, i, page, k })));

// ---------- the path in parts ----------
test('the path is a handful of parts, and every step stands in exactly one, in order', () => {
  const units = unitsOf(COURSE, (s) => COURSE_PART[s.kind], () => false);
  assert.ok(units.length >= 4 && units.length <= 7, `${units.length} parts`);
  assert.deepEqual(units.flatMap((u) => u.steps), COURSE.map((_, i) => i), 'none left out, none moved');
  assert.equal(new Set(units.map((u) => u.key)).size, units.length);
  assert.ok(units.every((u) => u.total === u.steps.length && u.done === 0));
});
test('a part counts what is done, and the part in hand is found, also past the end', () => {
  const done = new Set(COURSE.slice(0, 4).map((s) => s.id));
  const units = unitsOf(COURSE, (s) => COURSE_PART[s.kind], (s) => done.has(s.id));
  assert.equal(units.reduce((a, u) => a + u.done, 0), 4);
  assert.equal(units[0].done, units[0].total, 'the first part is finished');
  for (let i = 0; i < COURSE.length; i++) assert.ok(units[unitAt(units, i)].steps.includes(i));
  assert.equal(unitAt(units, 999), units.length - 1); assert.equal(unitAt([], 0), 0);
});
test('two parts with the same name that do not touch stay two', () => {
  assert.deepEqual(unitsOf(['a', 'b', 'a'], (x) => x, () => false).map((u) => u.steps), [[0], [1], [2]]);
});

// ---------- Try it ----------
test('every letter, vowel, sign and word page has a Try it, for every learner, and no other page has', () => {
  for (const { step, i, page, k } of everyPage) {
    const teaches = pageAbout(step, stepPages(d, i), k).length > 0;
    if (['letters', 'vowel', 'sign'].includes(step.kind)) assert.equal(teaches, !(step.kind === 'letters' && k < step.pages.length), `${step.id} page ${k + 1}`);
    for (const [e, x] of everyone.entries()) {
      const q = tryQuestion(d, i, k, x, seeded(i * 100 + k * 10 + e));
      assert.equal(!!q, teaches, `${step.id} page ${k + 1} "${page.title}" for ${x.age}${x.easy ? ' easy' : ''}`);
    }
  }
});
test('never on the Gurbani steps, and nothing of Gurbani in any Try it, whatever the dice say', () => {
  for (const { step, i, k } of everyPage) for (let r = 0; r < 12; r++) {
    const q = tryQuestion(d, i, k, experience('adults'), seeded(r * 7 + 1));
    if (isReadAlong(step)) { assert.equal(q, null, step.id); continue; }
    if (!q) continue;
    for (const t of [q.prompt.gurmukhi, q.prompt.say, q.prompt.text, ...q.options.map((o) => o.text)]) if (t) assert.ok(!isGurbani(t), `${step.id}: ${t}`);
    if (q.prompt.say) assert.ok(mayVoice(q.prompt.say));
  }
});
test('two or three answers, one of them right, all of it already taught', () => {
  for (const { step, i, k } of everyPage) for (const [e, x] of everyone.entries()) {
    const q = tryQuestion(d, i, k, x, seeded(e * 31 + i + k));
    if (!q) continue;
    assert.ok(q.options.length >= 2 && q.options.length <= TRY_OPTIONS, `${step.id}: ${q.options.length} answers`);
    assert.equal(q.options.filter((o) => checkPick(q, o.id)).length, 1);
    assert.equal(new Set(q.options.map((o) => o.text)).size, q.options.length, 'no two answers look the same');
    const known = knownUnits(COURSE, i);
    for (const t of [q.prompt.gurmukhi, ...q.options.filter((o) => o.gurmukhi).map((o) => o.text)]) if (t) assert.ok(L.includes(t) ? known.has('L:' + t) : canRead(t, known, L), `${step.id} asks about ${t}`);
  }
});
test('a letter page asks about its own letter, a word page about a word on it', () => {
  for (const { step, i, page, k } of everyPage) {
    const q = tryQuestion(d, i, k, experience('kids'), seeded(5));
    if (!q) continue;
    if (page.about) assert.ok(page.about.includes(q.key), `${step.id}: ${q.key}`);
    if (step.kind === 'letters') assert.equal(q.answer, page.big);
  }
});
test('what Try it asks and explains is in Punjabi and Hindi too', () => {
  for (const { i, k } of everyPage) {
    const q = tryQuestion(d, i, k, experience('adults'), seeded(3));
    if (q) for (const lang of ['pa', 'hi']) for (const line of [q.prompt.text, q.explain]) assert.notEqual(saidIn(lang, line, 'learn'), line, `${lang}: ${line}`);
  }
});
test('it is never marked: it has no level, and the screen part saves nothing', () => {
  for (const { i, k } of everyPage) { const q = tryQuestion(d, i, k, experience('teens'), seeded(9)); if (q) assert.equal(q.level, 0); }
  const part = read('src/learn/TryIt.tsx').replace(/\/\/.*$/gm, '');
  assert.doesNotMatch(part, /useCoach|useCourse\b|useLearn\b|recordCourse|AsyncStorage|onSolved|onAnswer/);
  assert.deepEqual(recordCourse(EMPTY_COURSE, { level: 0, key: 'letter:ਕ', correct: true, counts: false }, '2026-12-26'), EMPTY_COURSE);
  const step = read('src/learn/pages/step.tsx');
  assert.match(step, /<TryIt key=\{`\$\{index\}:\$\{page\}`\}/, 'a new one on every page');
  const bar = step.slice(step.indexOf('<LessonBar'), step.indexOf('</LessonBar>'));
  assert.doesNotMatch(bar, /disabled|tryIt/, 'Next never waits for it');
});

// ---------- short pages ----------
test('a page opens with at most two lines; word lists and the Gurbani steps are shown whole; nothing is lost', () => {
  for (const { step, page } of everyPage) {
    const s = splitBody(step, page);
    if (isReadAlong(step) || page.about?.some((k) => k.startsWith('word:'))) assert.deepEqual(s, { open: page.body.length, more: false });
    else { assert.ok(s.open <= 2); assert.equal(s.more, page.body.length > s.open || !!page.terms?.length, page.title); }
  }
  const step = read('src/learn/pages/step.tsx');
  assert.match(step, /pgLines\.slice\(0, split\.open\)/); assert.match(step, /pgLines\.slice\(split\.open\)/, 'the rest is behind Read more');
  assert.match(step, /split\.more \? \([\s\S]*?\{termsBox\}[\s\S]*?\) : termsBox \?/, 'the new words are there either way');
});

// ---------- the screens ----------
test('the lesson keeps Back and Next in one bar outside the scrolling part, large, and above the player', () => {
  const step = read('src/learn/pages/step.tsx');
  assert.match(step, /<\/ScrollView>\s*\{bar\}/);
  const home = read('src/learn/home.tsx');
  const bar = home.slice(home.indexOf('export function LessonBar'), home.indexOf('export function ReadMore'));
  assert.match(bar, /insets\.bottom \+ player/); assert.match(bar, /flex: 2/);
});
test('the home shows one next step first, and everything else is still one tap away', () => {
  const home = read('src/learn/pages/index.tsx');
  const body = home.slice(home.indexOf('const sum = todaySummary'));
  const next = body.indexOf('<NextLesson'), path = body.indexOf("ct('Your path')"), rest = body.indexOf("ct('More practice and settings')");
  assert.ok(next > 0 && next < path && path < rest, 'next step, then the path, then the rest');
  const fold = body.slice(rest);
  for (const there of ['<LearnSearch />', "'/learn/missed'", 'LEVELS.map', "'s:learn-games'", 'ID.progress', "'/learn/placement'", "'/learn/record'", '<AgePicker', "ct('Clear my progress')", "ct('Easy mode')", "ct('Calm motion')", "ct('Stopwatch')"]) {
    assert.ok(fold.includes(there) || home.includes(`const clearWord = ${there}`), `${there} is still there`);
  }
  for (const there of ["'/learn/course'", '<LettersRow', '<BarakhadiRow']) assert.ok(body.includes(there), there);
  assert.match(home, /rest \?\? !lead/, 'the row stands open once the levels lead');
  const search = body.indexOf('{q ? <View style={{ marginBottom: sp.gap }}><LearnSearch /></View> : null}');
  assert.ok(search > 0 && search < next, 'See all in Learn (/learn?q=): the search box and what it found stand first, above everything');
  assert.match(home, /weak\.length \? \([\s\S]*?\) : <MissedCard/, 'one review card at most');
  assert.match(home, /\{missed && !weak\.length \? null : <LearnRow [^\n]*Practice what I missed/, 'the row waits while its card stands above');
  assert.match(home, /\{fresh \? null : <Pressable onPress=\{\(\) => router\.push\('\/learn\/placement'\)/, 'a new learner has the check once, near the top');
});
test('the large sample on the home is never from the two Gurbani steps, and never holds Gurbani', () => {
  const home = read('src/learn/pages/index.tsx');
  assert.match(home, /art=\{step\.gurmukhi && !isReadAlong\(step\) \? sample\(step\.gurmukhi\) : undefined\}/);
  assert.deepEqual(COURSE.map((s, i) => (isReadAlong(s) ? i + 1 : 0)).filter(Boolean), [26, 27]);
  for (const s of COURSE) if (!isReadAlong(s)) assert.ok(!isGurbani(s.gurmukhi), s.id);
  for (const l of LEVELS) assert.ok(!isGurbani(l.gurmukhi), l.title);
});
test('a lesson found by the search opens that lesson, not the list', () => {
  assert.match(read('src/learn/LearnSearch.tsx'), /lessons\.map\([\s\S]*?router\.push\(`\/learn\/step\?n=\$\{r\.step\}`\)/);
});
test('stopping the placement check: the question on screen counts as a miss', () => {
  const r = (level, correct = true) => ({ level, correct });
  assert.equal(placementStop([], 1), 1);
  assert.equal(placementStop([r(1), r(1), r(2), r(2), r(3)], 3), 3, 'one right answer in level 3 does not pass level 3');
  assert.equal(placementStop([r(1), r(1), r(2), r(2)], 3), 3);
  assert.equal(placementStop([r(1), r(1, false)], 2), 1);
  assert.equal(placementStop([1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6].map((l) => r(l)), undefined), 7);
  assert.match(read('src/learn/pages/placement.tsx'), /\{result > 1 \? <Button title=\{ct\('Start at Level 1 instead'\)\}/, 'one button when Level 1 is the suggestion');
  assert.match(read('src/learn/pages/placement.tsx'), /placementStop\(soFar\.current\.results, questions\[soFar\.current\.at\]\?\.level\)/);
});
test('a tap on a letter or a sound changes what is shown and never moves what is under the finger', () => {
  const level = read('src/learn/pages/level.tsx'), chart = read('src/learn/pages/barakhadi.tsx');
  assert.match(level, /useState\(0\); \/\/ a letter is always shown/); // the row above the grid is there from the start
  assert.match(chart, /const shown = detail\?\.glyph === one\.glyph \? detail : parseKey\(syllableKey\(one\.glyph, COLUMNS\[0\]\.name\)\)!/);
  assert.ok(chart.indexOf('COLUMNS.map((c) => syllable(syllableKey(l.glyph') < chart.lastIndexOf('detailCard : null'), 'in the whole chart the large card opens under its row');
});
test('a sound is promised only where there is one', () => {
  for (const f of ['letters', 'barakhadi']) assert.match(read(`src/learn/pages/${f}.tsx`), /const canHear = sound\.enabled && [\s\S]*?kind !== 'none'\);[\s\S]*?ct\(?canHear \?|canHear \? ct\(/, f);
});
test('the letters come first on Alphabet and sounds, the scores after them', () => {
  const page = read('src/learn/pages/letters.tsx');
  assert.ok(page.indexOf('<LetterGrid') < page.indexOf("ct('Your practice')") && page.indexOf("ct('Your practice')") < page.indexOf("on('share_card')"));
  assert.match(page, /sound\.source\(g\)\.kind !== 'none'\) sound\.play\(g/, 'a tap plays the letter, only where there is a sound');
});
test('every fold and Read more tells a screen reader whether it is open', () => {
  const home = read('src/learn/home.tsx');
  assert.equal((home.match(/accessibilityState=\{\{ expanded: open \}\}/g) ?? []).length, 2);
  assert.equal((home.match(/aria-expanded=\{open\}/g) ?? []).length, 2);
});

console.log(`${n} easier Learn tests passed`);
