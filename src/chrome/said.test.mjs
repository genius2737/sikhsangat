// Tests for the sentences the app makes in code, in Punjabi and Hindi (src/chrome/said.ts, src/chrome/pageStrings.ts).
// Run: node src/chrome/said.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { saidIn, wordsIn } from './said.ts';
import { PAGE_GROUPS, PAGE_TEXT, SAID_ALSO } from './pageStrings.ts';
import { CHROME_TEXT } from './strings.ts';
import { SHELL_TEXT } from './shellStrings.ts';
import { LEARN_AREA_TEXT } from './learnArea.ts';
import { READING_TEXT } from './readingStrings.ts';
import { LISTEN_TEXT } from '../listen/words.ts';
import { HARM_SCREEN_TEXT } from '../harmonium/screenStrings.ts';
import { TUTOR_TEXT } from '../harmonium/tutor/strings.ts';
import { BASE_SOUND, LETTERS, NUKTA_LETTERS, SIGNS, VOWELS } from '../data/gurmukhi.ts';
import { COURSE, GURBANI_WORDS, INTRO_CHECK, MOOL_MANTAR, WRITING_TIP } from '../data/course.ts';
import { CONFUSIONS } from '../data/confusions.ts';
import * as L from '../learn/logic.ts';
import * as A from '../learn/adapt.ts';
import * as C from '../learn/coach.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

test('no line is written twice, or over a line another table already writes', () => {
  const count = PAGE_GROUPS.reduce((k, g) => k + Object.keys(g.text).length, 0);
  assert.equal(count, Object.keys(PAGE_TEXT).length, 'twice in pageStrings.ts');
  for (const [name, t] of Object.entries({ SHELL_TEXT, LEARN_AREA_TEXT, READING_TEXT, LISTEN_TEXT, HARM_SCREEN_TEXT, TUTOR_TEXT })) {
    for (const en of Object.keys(PAGE_TEXT)) assert.ok(!Object.hasOwn(t, en), `also in ${name}: ${en}`);
  }
  for (const [en, v] of Object.entries(PAGE_TEXT)) assert.deepEqual(CHROME_TEXT[en], v, `the main table has other words for: ${en}`);
  for (const en of SAID_ALSO) assert.ok(CHROME_TEXT[en] && !PAGE_TEXT[en], `SAID_ALSO: ${en}`);
});

test('a made sentence is turned whole or not at all', () => {
  assert.equal(saidIn('en', 'Oops! Try again.'), 'Oops! Try again.');
  assert.equal(saidIn('pa', 'Oops! Try again. The first 2 are right.', 'learn'), 'ਓਹੋ! ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ। ਪਹਿਲੇ 2 ਸਹੀ ਹਨ।', 'two lines, one after the other');
  assert.equal(saidIn('pa', 'Oops! Try again. This line is in no table.'), 'Oops! Try again. This line is in no table.', 'never half and half');
  assert.equal(saidIn('hi', 'Find work now'), 'Find work now', 'a lesson line is not used for another screen');
  assert.equal(saidIn('pa', 'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ'), 'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ', 'Gurmukhi is copied');
});

test('a table of words: strings, sentence makers and lists', () => {
  const T = { again: 'Try again', some: (k) => `${k} days ago`, list: ['All', 'Not in any table'] };
  const pa = wordsIn('pa', T);
  assert.equal(pa.again, CHROME_TEXT['Try again'].pa);
  assert.equal(pa.some(3), '3 ਦਿਨ ਪਹਿਲਾਂ');
  assert.deepEqual(pa.list, [CHROME_TEXT.All.pa, 'Not in any table']);
  assert.equal(wordsIn('en', T), T);
});

// ---------- Learn Gurmukhi: every question, answer line and coach message comes out in Punjabi and in Hindi ----------
const seed = (f) => JSON.parse(readFileSync(new URL(`../data/seed/${f}.json`, import.meta.url), 'utf8'));
const data = { letters: LETTERS, vowels: VOWELS, signs: SIGNS, nukta: NUKTA_LETTERS, base: BASE_SOUND, words: L.toWords(seed('learn_words')), sentences: L.toSentences(seed('learn_sentences')), passages: L.toPassages(seed('learn_passages')) };
const course = { ...data, steps: COURSE, gurbani: GURBANI_WORDS, mool: MOOL_MANTAR, introCheck: INTRO_CHECK, writingTip: WRITING_TIP };
const GUR = /[\u0A00-\u0A7F]/, DEVA = /[\u0900-\u0963\u0966-\u097F]/;
const left = new Set();
// Hindi must show Devanagari (the Gurmukhi letters of the lesson stay); Punjabi must differ from the English line.
const turned = (text, where) => {
  if (!text || !/[A-Za-z]{2}/.test(text)) return;
  const pa = saidIn('pa', text, 'learn'), hi = saidIn('hi', text, 'learn');
  if (pa === text || !GUR.test(pa) || !DEVA.test(hi)) left.add(`${where}: ${text}`);
};
const rand = (s) => () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };

test('every question and answer line of the levels, the games and the course', () => {
  const EN = new Set([...data.words, ...data.sentences].map((w) => w.english).concat(data.words.map((w) => w.roman)));
  const see = (q, where) => {
    turned(q.prompt.text, where);
    // Under a question: a sound or a sign's description. A word's own meaning or spelling is lesson data and stays.
    const e = q.prompt.english;
    if (e && q.kind === 'pick' && q.key.startsWith('sign') && !EN.has(e)) turned(e, where + ' english');
    if (q.explain && !/ = /.test(q.explain) && (q.kind === 'pick' || q.kind === 'match')) // a sum of letter and sign has no words
      turned(q.explain, where + ' explain');
  };
  for (const age of ['little', 'kids', 'adults', 'seniors']) {
    const x = L.experience(age);
    for (let level = 1; level <= 9; level++) for (let k = 0; k < 6; k++) for (const q of L.makeRound(level, data, x, rand(level * 100 + k))) if (q.kind !== 'read') see(q, `level ${level}`);
    for (let i = 0; i < COURSE.length; i++) for (const q of L.stepCheck(course, i, x, rand(i + 7))) see(q, `step ${i + 1}`);
    for (const g of L.GAMES) for (const q of L.courseGame(g.id, 20, course, x, rand(5))) see(q, g.id);
  }
  for (const s of COURSE) { turned(s.title, 'step title'); turned(s.summary, 'step summary'); }
  for (const c of INTRO_CHECK) for (const o of c.options) turned(o, 'intro option');
});

test('sounds of the letters, vowel signs and signs', () => {
  for (const l of [...LETTERS, ...NUKTA_LETTERS]) turned(l.sound, 'letter sound');
  for (const v of VOWELS) turned(v.sound, 'vowel sound');
  for (const s of SIGNS) turned(s.what, 'sign');
});

test('what the games say after an answer, at the end of a round and when they get harder or easier', () => {
  for (const age of ['little', 'kids', 'seniors']) {
    for (let k = 0; k < 4; k++) { turned(L.feedback(age, true, k), 'feedback'); turned(L.feedback(age, false, k), 'feedback'); turned(C.cheer(age, k), 'cheer'); }
    turned(L.notThisOne(age), 'pale'); turned(L.hintNote(age), 'hint'); turned(L.afterRetry(age), 'after');
    for (const r of [0, 0.5, 0.8, 1]) turned(L.roundMessage(age, r * 10, 10), 'round');
  }
  for (let t = 0; t <= A.TOP; t++) { turned(A.levelUpMessage(t), 'up'); turned(A.levelDownMessage(t), 'down'); }
  for (const labels of [['ਕ'], ['ਕਾ (kanna)', 'ਕਿ (sihari)']]) for (const f of [A.masteredMessage, A.addedMessage, A.slippedMessage]) turned(f(labels), f.name);
  turned(A.addedMessage([]), 'added');
  const T = (tier, rights) => ({ tier, rights });
  for (const [free, crs] of [[T(1, 1), null], [T(0, 5), T(2, 3)], [null, T(3, 1)]]) turned(A.gameProgressText({ played: true, free, course: crs, tier: 1, score: 0, rights: 3, ids: [] }), 'progress');
  for (const id of ['level:3', 'course:letter-pop', 'letter-pop:letters']) turned(L.trackLabel(id), 'track');
  for (const c of [0, 1, 5]) turned(C.practiceIntro(c), 'practice intro');
  turned(L.SOUND_COUNT, 'sounds');
});

test('the coach after a miss', () => {
  const cd = { ...data, confusions: CONFUSIONS, clusters: L.clusters, unitsOf: L.unitsOf };
  const x = L.experience('adults');
  const note = (c, where) => { turned(c.why, where + ' why'); turned(c.fix, where + ' fix'); turned(c.cheer, where); if (c.show.split('. ').length < 4) turned(c.show, where + ' show'); };
  for (let level = 1; level <= 9; level++) for (let k = 0; k < 4; k++) for (const q of L.makeRound(level, data, x, rand(level * 31 + k))) {
    if (q.kind === 'pick') for (const o of q.options) { if (o.id !== q.answer) note(C.coachPick(q, o.id, 1, cd), `coach level ${level}`); }
    if (q.kind === 'build') { note(C.coachBuild(q, [q.answer[1]], 1, cd), 'build'); note(C.coachBuild(q, [q.answer[0], 'ਝ'], 1, cd), 'build'); }
    if (q.kind === 'match') note(C.coachMatch(q, q.pairs[0].id, q.pairs[1].id, 1, cd), 'match');
  }
  const state = { v: 1, miss: Object.fromEntries(['L:ਸ', 'V:kanna', 'V:mukta', 'S:tippi'].map((k) => [k, { n: 1, last: '2026-12-24' }])) };
  for (const q of C.practiceRound(state, cd, x, rand(3))) turned(q.prompt.text, 'practice');
});

test('nothing of these stays in English', () => assert.deepEqual([...left].slice(0, 40), []));

console.log(`said: ${n} tests ok`);
