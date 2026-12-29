// The easier way through Learn Harmonium (path.ts and the pages that use it): what a step opens with, which chapter stands
// open, when the notes are offered again slowly, what comes after a piece, and that nothing that was on the home is lost.
// Run: npm run test:harmonium-path   (part of backend npm test)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CHAPTERS, CHAPTERS_MORE, COURSE, courseFor, GLOSSARY } from './course.ts';
import { lessonLine } from './lessonText.ts';
import { dockFits, DOCK_H, landscapeLayout } from './landscape.ts';
import { leadLine, nextPiece, offerSlow, openChapter, SLOW_OFFER_AT, tapChapter, wordsOpen } from './path.ts';

const read = (f) => readFileSync(new URL('../../' + f, import.meta.url), 'utf8');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const STEPS = courseFor(true);

// ---------- the line a step opens with ----------
test('every step opens with one short line, in the three languages', () => {
  assert.ok(STEPS.length >= COURSE.length);
  for (const s of STEPS) {
    const line = leadLine(s);
    assert.ok(line && line.length <= 110, `${s.id}: ${line.length} letters`);
    for (const lang of ['pa', 'hi']) assert.notEqual(lessonLine(lang, line), line, `${s.id} in ${lang}`);
  }
});
test('it never speaks of what was just played, because nothing has been played yet', () => {
  for (const s of STEPS) assert.doesNotMatch(leadLine(s), /\byou (played|sang|clapped|have|did|kept|made)\b|\bwell done\b|\bnow you know\b/i, s.id);
});
test('a word the step explains only under Read more is named there, so the line can be read without it', () => {
  const step = read('src/harmonium/pages/step.tsx');
  assert.match(step, /title=\{ct\('Read more'\)\} detail=\{words\.length \? ct\('New words: \{list\}'/);
  for (const s of STEPS) for (const w of s.words) assert.ok(GLOSSARY.some((g) => g.id === w), `${s.id}: ${w}`);
});
test('the words stand open where they are the lesson, and wait where the keys are', () => {
  for (const s of STEPS) assert.equal(wordsOpen(s), s.tryIt.kind !== 'keys', s.id);
  assert.ok(STEPS.some(wordsOpen) && STEPS.some((s) => !wordsOpen(s)));
});

// ---------- the chapters on the home ----------
test('one chapter stands open: the one in hand, or the one tapped; a second tap shuts it', () => {
  assert.equal(openChapter(null, 'H3', false), 'H3'); assert.equal(openChapter('H1', 'H3', false), 'H1');
  assert.equal(openChapter(null, 'H13', true), '', 'all done: none opens by itself');
  assert.equal(tapChapter('H3', 'H1'), 'H1'); assert.equal(tapChapter('H1', 'H1'), '');
  assert.equal(openChapter(tapChapter('H3', 'H3'), 'H3', false), '', 'the one in hand can be shut too');
});
test('every step belongs to a chapter of the home, so each one can be reached', () => {
  const codes = [...CHAPTERS, ...CHAPTERS_MORE].map((c) => c.code);
  for (const s of STEPS) assert.ok(codes.includes(s.chapter), s.id);
});

// ---------- when it is hard ----------
test('hearing it slowly is offered after a few slips, never instead of Show me and never once it is done', () => {
  for (let k = 0; k < SLOW_OFFER_AT; k++) assert.equal(offerSlow(k, false, false), false);
  assert.equal(offerSlow(SLOW_OFFER_AT, false, false), true); assert.equal(offerSlow(SLOW_OFFER_AT + 9, false, false), true);
  assert.equal(offerSlow(SLOW_OFFER_AT, true, false), false); assert.equal(offerSlow(SLOW_OFFER_AT, false, true), false);
  const step = read('src/harmonium/pages/step.tsx');
  assert.match(step, /demo\.play\(step\.listen, slowBpm\)/, 'it plays the same notes, slower');
});
test('after a piece comes the next one not played yet, then those before it, then none', () => {
  const list = ['a', 'b', 'c'].map((id) => ({ id })), done = (...ids) => (id) => ids.includes(id);
  assert.equal(nextPiece(list, 'a', done('a'))?.id, 'b'); assert.equal(nextPiece(list, 'a', done('a', 'b'))?.id, 'c');
  assert.equal(nextPiece(list, 'c', done('c'))?.id, 'a'); assert.equal(nextPiece(list, 'b', done('a', 'b', 'c')), null);
  assert.equal(nextPiece(list, 'x', done())?.id, 'a'); assert.equal(nextPiece([], 'a', done()), null);
});

// ---------- the buttons that stay in place ----------
test('sideways, the buttons take room from the words only when two lines of buttons still fit beside them', () => {
  assert.equal(dockFits(DOCK_H), false); assert.equal(dockFits(DOCK_H + 104), true);
  const phone = landscapeLayout({ width: 844, height: 390, insets: { top: 0, bottom: 0, left: 0, right: 0 }, minWhite: 44, panel: true, fit: false });
  if (!dockFits(phone.panelH)) assert.match(read('src/harmonium/screens.tsx'), /dock && !dockBelow \? /, 'on a phone they lead the panel');
});
test('Listen and Now you try stand in the bar while learning, Next step after it, and both kinds of page have the bar', () => {
  const step = read('src/harmonium/pages/step.tsx');
  const bar = step.slice(step.indexOf('const bar = phase'), step.indexOf('// The controls a step asks for'));
  for (const w of ["ct('Now you try')", "ct('Next step')", "ct('Repeat')", "ct('Finish')", 'listenBtn']) assert.ok(bar.includes(w), w);
  assert.match(step, /dock=\{bar\}/); assert.match(step, /\{bar \? <PageBar>\{bar\}<\/PageBar> : null\}/);
  const parts = read('src/harmonium/StepBar.tsx');
  assert.match(parts, /insets\.bottom \+ player/, 'above the player and the edge of the phone');
});
test('while trying, what to play and the help come before everything else', () => {
  const step = read('src/harmonium/pages/step.tsx');
  const trying = step.slice(step.indexOf('const trying = ('), step.indexOf('const recap = ('));
  const at = (w) => { const i = trying.indexOf(w); assert.ok(i >= 0, w); return i; };
  assert.ok(at('{doingLine}') < at('<NotationView') && at('<NotationView') < at('<CoachLine') && at('<CoachLine') < at('<ListenToMe') && at('<ListenToMe') < at('{quiet}'));
});

// ---------- nothing is lost ----------
test('the home shows the next step first, the chapters under it, and the rest behind one row', () => {
  const home = read('src/harmonium/pages/index.tsx');
  const next = home.indexOf('<NextLesson'), chapters = home.indexOf('CHAPTERS.map('), rest = home.indexOf("title={h('More practice')}");
  assert.ok(next > 0 && next < chapters && chapters < rest);
  const fold = home.slice(rest);
  for (const to of ['tutor', 'days', 'practice', 'game', 'drone', 'missed', 'glossary', 'key']) assert.ok(fold.includes(`/harmonium/${to}'`), to);
  for (const there of ['<LabelPicker', '<AgePicker', "h('Clear my progress')", "h('Settings')"]) assert.ok(fold.includes(there), there);
  for (const there of ["'/harmonium/instrument'", "'/harmonium/shabads'", '/harmonium/lesson?code=', '<HarmHomePanel']) assert.ok(home.includes(there), there);
});

test('the tip, the scores and the reminder (feat_harm_home) never push the chapters down', () => {
  const home = read('src/harmonium/pages/index.tsx');
  assert.ok(home.indexOf('CHAPTERS.map(') < home.indexOf('<HarmHomePanel') && home.indexOf('<HarmHomePanel') < home.indexOf("title={h('More practice')}"));
});
test('no button of Learn Harmonium stands twice on its first page', () => {
  const home = read('src/harmonium/pages/index.tsx');
  assert.match(home, /\{missed \? null : <LearnRow x=\{x\} icon="barbell"/, 'Practice what I missed: above when something waits, else under More practice');
  assert.match(home, /\{keysOnTop \? null : <LearnRow x=\{x\} icon="musical-notes"/, 'Play the harmonium: not under the same large button');
  assert.match(home, /\{finished \? null : <Button title=\{h\('Open the shabads'\)\}/, 'Open the shabads: the large button when the course is finished');
});
test('the step before, Quick reminder and its box are there in every phase of a step', () => {
  const step = read('src/harmonium/pages/step.tsx');
  for (const [from, to] of [['const learn = (', 'const trying = ('], ['const trying = (', 'const recap = ('], ['const recap = (', 'const body = phase']]) {
    const part = step.slice(step.indexOf(from), step.indexOf(to));
    assert.ok(part.includes('{quiet}') && part.includes('{reminderBox}'), from);
  }
});
test('sideways, the bar at the top names the step, because the heading can be scrolled away', () => {
  assert.match(read('src/harmonium/pages/step.tsx'), /sideTitle=\{ct\('Step \{n\}: \{title\}', \{ n, title \}\)\}/);
  assert.match(read('src/harmonium/screens.tsx'), /const barTitle = sideTitle \?\? title;/);
});

console.log(`${n} easier harmonium tests passed`);
