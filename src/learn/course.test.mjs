// Tests for the step-by-step course in src/learn/logic.ts. Run: npm run test:course (Node 22.18+)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BASE_SOUND, LETTERS, NUKTA_LETTERS, SIGNS, VOWELS } from '../data/gurmukhi.ts';
import { COURSE, GURBANI_WORDS, INTRO_CHECK, MOOL_MANTAR, MOOL_MANTAR_TEXT, WRITING_TIP } from '../data/course.ts';
import {
  CHECK_PASS, EMPTY_COURSE, GAMES, canRead, checkResult, checkSize, clusters, courseGame, courseGames, courseQuestion,
  courseReview, courseWords, currentStep, experience, finishCheck, finishReading, gameRound, isReadAlong, knownUnits, normalize, parseCourse, readableWords, recordCourse,
  seeded, setPage, stepCheck, stepPages, toSentences, toWords, unitsOf, weakKeys,
} from './logic.ts';

const seed = (f) => JSON.parse(readFileSync(new URL(`../data/seed/${f}.json`, import.meta.url), 'utf8'));
const d = {
  letters: LETTERS, vowels: VOWELS, signs: SIGNS, nukta: NUKTA_LETTERS, base: BASE_SOUND,
  words: toWords(seed('learn_words')), sentences: toSentences(seed('learn_sentences')), passages: [],
  steps: COURSE, gurbani: GURBANI_WORDS, mool: MOOL_MANTAR, introCheck: INTRO_CHECK, writingTip: WRITING_TIP,
};
const L = LETTERS.map((l) => l.glyph);
const at = (id) => COURSE.findIndex((s) => s.id === id);
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const T = '2026-10-25';
const ages = ['little', 'kids', 'teens', 'adults', 'seniors'];
// A letter on its own (a bubble or a tracing shape) only needs the letter; anything longer must be readable.
const shown = (t, known) => (L.includes(t) ? known.has('L:' + t) : canRead(t.replace('◌', ''), known, L));

// ---------- the order of the course ----------
test('steps run from Gurmukhi itself to the Mool Mantar, in the order asked for', () => {
  const kinds = COURSE.map((s) => s.kind);
  assert.equal(COURSE[0].id, 'intro');
  assert.deepEqual(COURSE[1].letters, ['ੳ', 'ਅ', 'ੲ'], 'Ura, Aira, Eri come second');
  assert.equal(COURSE.at(-1).kind, 'moolmantar');
  const order = ['intro', 'letters', 'vowel', 'sign', 'joining', 'words', 'gurbani', 'moolmantar'];
  const firsts = order.map((k) => kinds.indexOf(k));
  assert.deepEqual([...firsts].sort((a, b) => a - b), firsts, 'each kind starts after the one before it');
  assert.equal(new Set(COURSE.map((s) => s.id)).size, COURSE.length, 'step ids are unique');
});
test('all 35 letters are taught, in groups of 4 or 5, each new letter once', () => {
  const groups = COURSE.filter((s) => s.kind === 'letters' && s.id !== 'carriers');
  assert.ok(groups.every((g) => g.letters.length >= 4 && g.letters.length <= 5));
  const taught = new Set(COURSE.filter((s) => s.kind === 'letters').flatMap((s) => s.letters));
  assert.deepEqual([...taught].sort(), [...L].sort());
});
test('the vowel signs come one at a time, mukta first, then bindi, tippi, addak and pairin', () => {
  assert.deepEqual(COURSE.filter((s) => s.kind === 'vowel').map((s) => s.vowel), ['mukta', ...VOWELS.map((v) => v.name)]);
  assert.deepEqual(COURSE.filter((s) => s.kind === 'sign').map((s) => s.sign), ['bindi', 'tippi', 'adhak', 'pairin']);
});
test('every vowel and sign step explains its own name the first time', () => {
  for (const s of COURSE.filter((x) => x.kind === 'vowel' || x.kind === 'sign')) {
    const terms = s.pages.flatMap((p) => p.terms ?? []).map((t) => t.term.toLowerCase());
    const name = (s.vowel ?? s.sign).replace('adhak', 'addak');
    assert.ok(terms.some((t) => t.includes(name)), `${s.id} explains ${name}`);
  }
});

// ---------- what a word needs ----------
test('unitsOf finds the letters, vowel signs and signs a word needs', () => {
  const u = (w) => unitsOf(w, L).sort();
  assert.deepEqual(u('ਘਰ'), ['L:ਘ', 'L:ਰ', 'V:mukta']);
  assert.deepEqual(u('ਮਾਂ'), ['L:ਮ', 'S:bindi', 'V:kanna']);
  assert.deepEqual(u('ਬਿੱਲੀ'), ['L:ਬ', 'L:ਲ', 'S:adhak', 'V:bihari', 'V:sihari']);
  assert.deepEqual(u('ਆਲੂ'), ['L:ਅ', 'L:ਲ', 'V:dulainkar', 'V:kanna'], 'ਆ is Aira with kanna');
  assert.deepEqual(u('ਪ੍ਰੀਤ'), ['L:ਤ', 'L:ਪ', 'S:pairin', 'V:bihari', 'V:mukta']);
  assert.ok(u('ਸ਼ੇਰ').some((x) => x.startsWith('X:')), 'the dot at the foot is not taught');
  assert.ok(u('ੴ').includes('X:ikonkar'));
});
test('nothing is readable too early: no words before mukta, and the Mool Mantar only in the last step', () => {
  assert.equal(readableWords(d, at('row-7')).length, 0, 'letters alone make no words yet');
  const mukta = readableWords(d, at('v-mukta'));
  assert.ok(mukta.length >= 3, 'some words with no vowel signs (ਘਰ, ਜਲ ...)');
  assert.ok(mukta.every((w) => unitsOf(w.gurmukhi, L).every((x) => x.startsWith('L:') || x === 'V:mukta')));
  const all = knownUnits(COURSE, COURSE.length - 2);
  assert.ok(!canRead(MOOL_MANTAR_TEXT, all, L), 'ੴ is taught in the Mool Mantar step');
  assert.ok(canRead(MOOL_MANTAR_TEXT, knownUnits(COURSE, COURSE.length - 1), L), 'by the end every letter and sign in it is known');
  for (const g of GURBANI_WORDS) assert.ok(canRead(g.gurmukhi, knownUnits(COURSE, at('gurbani')), L), g.gurmukhi);
});
test('every vowel and sign step has at least two new words to read', () => {
  for (const [i, s] of COURSE.entries()) {
    if (s.kind !== 'vowel' && s.kind !== 'sign') continue;
    assert.ok(readableWords(d, i, true).length >= 2, `${s.id}: ${readableWords(d, i, true).map((w) => w.gurmukhi)}`);
  }
});
test('the Mool Mantar words add up to the BaniDB text, and each has roman and a meaning', () => {
  assert.equal(MOOL_MANTAR.map((m) => m.gurmukhi).join(' ') + ' ॥', MOOL_MANTAR_TEXT);
  assert.equal(normalize(MOOL_MANTAR_TEXT), normalize('ੴ ਸਤਿ ਨਾਮੁ ਕਰਤਾ ਪੁਰਖੁ ਨਿਰਭਉ ਨਿਰਵੈਰੁ ਅਕਾਲ ਮੂਰਤਿ ਅਜੂਨੀ ਸੈਭੰ ਗੁਰ ਪ੍ਰਸਾਦਿ ॥'));
  assert.ok(MOOL_MANTAR.every((m) => m.roman && m.meaning));
});

// ---------- pages ----------
test('every step has pages; letter steps get one page per new letter with sound, word and writing guide', () => {
  for (const [i, s] of COURSE.entries()) assert.ok(stepPages(d, i).length >= 1, s.id);
  const row2 = stepPages(d, at('row-2'));
  for (const g of ['ਕ', 'ਖ', 'ਗ', 'ਘ', 'ਙ']) {
    const p = row2.find((x) => x.big === g);
    assert.ok(p && p.roman.includes('says') && p.body.includes(WRITING_TIP), g);
  }
  assert.ok(row2.find((p) => p.big === 'ਕ').body.some((b) => b.includes('ਕੰਨ')), 'an everyday example word');
  assert.equal(stepPages(d, at('moolmantar')).filter((p) => p.title.startsWith('Word ')).length, MOOL_MANTAR.length);
});
test('word lists on vowel and sign pages only show words that can be read by then', () => {
  for (const [i, s] of COURSE.entries()) {
    if (s.kind !== 'vowel' && s.kind !== 'sign') continue;
    const known = knownUnits(COURSE, i);
    for (const p of stepPages(d, i).filter((x) => x.title === 'Words you can read now')) {
      for (const w of p.big.split(/\s+/)) assert.ok(canRead(w, known, L), `${s.id}: ${w}`);
    }
  }
});

// ---------- checks ----------
test('every step but the two Gurbani ones has a quick check of four to six questions, for every age', () => {
  for (const age of ages) {
    const x = experience(age);
    for (const [i, s] of COURSE.entries()) {
      const qs = stepCheck(d, i, x, seeded(i + 1));
      if (isReadAlong(s)) { assert.deepEqual(qs, [], `${s.id} is read along`); continue; }
      assert.ok(qs.length >= Math.min(4, checkSize(x)) && qs.length <= checkSize(x), `${age} ${s.id}: ${qs.length}`);
      assert.ok(qs.every((q) => q.level === i + 1));
    }
  }
});
test('checks only use what has been taught: every Gurmukhi option can be read by then', () => {
  const x = experience('adults');
  for (const [i, s] of COURSE.entries()) {
    const known = knownUnits(COURSE, i);
    for (let r = 0; r < 4; r++) {
      for (const q of stepCheck(d, i, x, seeded(r * 31 + i))) {
        const texts = q.kind === 'pick' ? q.options.filter((o) => o.gurmukhi).map((o) => o.text) : q.kind === 'build' ? q.tiles.map((t) => t.text) : [];
        for (const t of texts) assert.ok(shown(t, known), `${s.id}: ${t}`);
        if (q.kind === 'pick') assert.ok(q.options.some((o) => o.id === q.answer), 'the answer is among the options');
        if (q.kind === 'pick') assert.equal(new Set(q.options.map((o) => o.text)).size, q.options.length, `${s.id}: options differ`);
      }
    }
  }
});
test('letter checks only offer letters already taught', () => {
  const x = experience('teens');
  const qs = stepCheck(d, at('carriers'), x, seeded(3));
  for (const q of qs) for (const o of q.options) assert.ok(['ੳ', 'ਅ', 'ੲ'].includes(o.id), o.id);
});
test('the Gurbani steps are read along: no questions, and reading to the end is what finishes them', () => {
  const g = at('gurbani'), m = at('moolmantar');
  assert.deepEqual(COURSE.filter(isReadAlong).map((s) => s.id), ['gurbani', 'moolmantar']);
  const missed = recordCourse(EMPTY_COURSE, { level: 1, key: 'letter:ਕ', correct: false }, T);
  for (const i of [g, m]) assert.deepEqual(stepCheck(d, i, experience('adults'), seeded(5), missed, T), [], 'not even a review question from an earlier step');
  assert.deepEqual(finishReading(EMPTY_COURSE, COURSE, m).passed, ['moolmantar']);
  assert.deepEqual(finishReading(EMPTY_COURSE, COURSE, m).best, {}, 'no score is kept');
  assert.equal(finishReading(EMPTY_COURSE, COURSE, 0), EMPTY_COURSE, 'a step with a check is not finished by reading');
});
test('passing needs three in four of the step\'s own questions; review questions do not count', () => {
  assert.equal(CHECK_PASS, 0.75);
  const r = (level, correct) => ({ level, correct });
  assert.equal(checkResult([r(3, true), r(3, true), r(3, true), r(3, false)], 2).passed, true);
  assert.equal(checkResult([r(3, true), r(3, true), r(3, false), r(3, false)], 2).passed, false);
  assert.equal(checkResult([r(3, true), r(3, true), r(3, true), r(3, false), r(0, false), r(0, false)], 2).passed, true);
  assert.equal(checkResult([r(0, true)], 2).passed, false, 'no own answers: not passed');
});

// ---------- unlocking and progress ----------
test('every step is open to everyone; a pass only moves Continue to the next step (M25)', () => {
  for (const f of ['course.tsx', 'step.tsx', 'play.tsx']) assert.ok(!/stepOpen|Pass step \{n\} to open|Opens when you pass step/.test(readFileSync(new URL(`../../src/learn/pages/${f}`, import.meta.url), 'utf8')), `${f} locks no step`);
  let s = EMPTY_COURSE;
  assert.equal(currentStep(s, COURSE), 0);
  const fail = [{ level: 1, correct: false }, { level: 1, correct: true }];
  s = finishCheck(s, COURSE, 0, fail);
  assert.equal(currentStep(s, COURSE), 0, 'a missed check does not move on');
  assert.equal(s.best.intro, 0.5);
  s = finishCheck(s, COURSE, 0, [1, 1, 1, 1].map(() => ({ level: 1, correct: true })));
  assert.equal(currentStep(s, COURSE), 1);
  s = finishCheck(s, COURSE, 0, fail);
  assert.deepEqual(s.passed, ['intro'], 'a later miss never takes a pass away');
  assert.equal(s.best.intro, 1);
  const all = COURSE.reduce((acc, _, i) => finishCheck(acc, COURSE, i, [{ level: i + 1, correct: true }]), EMPTY_COURSE);
  assert.equal(currentStep(all, COURSE), COURSE.length - 1, 'all passed: stays on the last step');
});
test('saved progress survives a round trip; bad data is dropped, never thrown', () => {
  let s = finishCheck(EMPTY_COURSE, COURSE, 0, [{ level: 1, correct: true }]);
  s = setPage(s, 'carriers', 2);
  s = recordCourse(s, { level: 2, key: 'letter:ਅ', correct: false }, T);
  const back = parseCourse(JSON.stringify(s), COURSE);
  assert.deepEqual(back, s);
  for (const bad of [null, '', '{', '[]', '7', JSON.stringify({ passed: 'x', page: [], items: 3 })]) assert.deepEqual(parseCourse(bad, COURSE), EMPTY_COURSE);
  const odd = parseCourse(JSON.stringify({ passed: ['intro', 'nope', 'intro', 4], page: { intro: -1, carriers: 1.5, 'row-1': 3, gone: 2 }, best: { intro: 2, carriers: 0.5 }, items: { 'letter:ਕ': { box: 9, due: 'soon' }, 'letter:ਖ': { box: 1, due: T, seen: 2, right: 5 } } }), COURSE);
  assert.deepEqual(odd.passed, ['intro']);
  assert.deepEqual(odd.page, { 'row-1': 3 });
  assert.deepEqual(odd.best, { carriers: 0.5 });
  assert.deepEqual(Object.keys(odd.items), ['letter:ਖ']);
  assert.equal(odd.items['letter:ਖ'].right, 2, 'right is never more than seen');
});

// ---------- weak letters come back ----------
test('a missed letter comes back in the next check and in review; a right answer sends it away for a while', () => {
  let s = EMPTY_COURSE;
  s = recordCourse(s, { level: 4, key: 'letter:ਕ', correct: false }, T);
  s = recordCourse(s, { level: 4, key: 'letter:ਗ', correct: true }, T);
  s = recordCourse(s, { level: 0, key: 'intro:1', correct: false }, T);
  s = recordCourse(s, { level: 0, key: 'letter:ਚ', correct: true, counts: false }, T);
  assert.deepEqual(Object.keys(s.items).sort(), ['letter:ਕ', 'letter:ਗ'], 'intro questions and self-rated answers are not saved');
  assert.deepEqual(weakKeys(s, d, at('row-3'), T), ['letter:ਕ']);
  assert.deepEqual(weakKeys(s, d, at('row-1'), T), [], 'not before ਕ was taught');
  const check = stepCheck(d, at('row-3'), experience('adults'), seeded(9), s, T);
  const extra = check.filter((q) => q.level === 0);
  assert.equal(extra.length, 1);
  assert.equal(extra[0].key, 'letter:ਕ');
  assert.ok(extra[0].prompt.english.startsWith('Review'));
  s = recordCourse(s, { level: 0, key: 'letter:ਕ', correct: true }, T);
  assert.deepEqual(weakKeys(s, d, at('row-3'), T), [], 'right again: next review in a day');
  assert.deepEqual(weakKeys(s, d, at('row-3'), '2026-10-26'), ['letter:ਕ', 'letter:ਗ'], 'due again the day after, weakest first');
  assert.equal(courseReview(d, at('row-3'), experience('adults'), seeded(1), s, '2026-10-26').length, 2);
});
test('saved items can be rebuilt as questions, but Gurbani items from older versions are dropped, never asked', () => {
  const x = experience('adults'), last = COURSE.length - 1;
  for (const k of ['letter:ੜ', 'vowel:mukta', 'vowel:kanna', 'sign:tippi', 'word:w1']) assert.ok(courseQuestion(k, d, last, x, seeded(2)), k);
  const old = ['gword:g1', 'mool:0', 'mool:12', 'mool:run4'];
  for (const k of old) assert.equal(courseQuestion(k, d, last, x, seeded(2)), null, k);
  const it = { box: 0, due: T, seen: 1, right: 0 };
  const s = parseCourse(JSON.stringify({ items: Object.fromEntries([...old, 'letter:ਕ'].map((k) => [k, it])) }), COURSE);
  assert.deepEqual(Object.keys(s.items), ['letter:ਕ']);
  assert.deepEqual(recordCourse(EMPTY_COURSE, { level: 0, key: 'mool:0', correct: false }, T), EMPTY_COURSE);
  assert.equal(courseQuestion('nope:1', d, last, x, seeded(2)), null);
});

// ---------- games after a step ----------
test('games after a step use only what has been learned so far', () => {
  const x = experience('kids');
  for (const [i, s] of COURSE.entries()) {
    const known = knownUnits(COURSE, i);
    for (const g of GAMES) {
      for (const q of courseGame(g.id, i, d, x, seeded(i * 7 + 1))) {
        const texts = q.kind === 'pick' ? q.options.filter((o) => o.gurmukhi).map((o) => o.text)
          : q.kind === 'build' ? q.tiles.map((t) => t.text)
          : q.kind === 'match' ? q.pairs.map((p) => p.left)
          : q.kind === 'trace' ? [q.text] : [];
        for (const t of texts) assert.ok(shown(t, known), `${s.id} ${g.id}: ${t}`);
      }
    }
  }
});
test('there is always a game to play after a step with letters, and more open up as the course goes on', () => {
  const x = experience('adults');
  assert.deepEqual(courseGames(at('intro'), d, x), [], 'nothing to play before the first letters');
  const carriers = courseGames(at('carriers'), d, x);
  assert.ok(carriers.includes('letter-pop') && carriers.includes('trace-it') && carriers.includes('match-pairs'));
  assert.ok(!carriers.includes('word-builder') && !carriers.includes('sign-mixer'));
  assert.ok(courseGames(at('v-kanna'), d, x).includes('sign-mixer'));
  assert.ok(courseGames(at('joining'), d, x).includes('word-builder'));
  assert.ok(courseGames(at('moolmantar'), d, x).includes('sentence-bubbles'), 'everyday sentences, never the Mool Mantar');
  for (const g of courseGames(at('moolmantar'), d, x)) assert.ok(courseGame(g, at('moolmantar'), d, x, seeded(3)).every((q) => !/^(gword|mool):/.test(q.key)), g);
  for (let i = 1; i < COURSE.length; i++) assert.ok(courseGames(i, d, x).length >= 2, COURSE[i].id);
});
test('the new Sign Mixer game works in free play too', () => {
  assert.ok(GAMES.some((g) => g.id === 'sign-mixer'));
  const qs = gameRound('sign-mixer', 3, d, experience('teens'), seeded(4));
  assert.ok(qs.length > 0 && qs.every((q) => q.kind === 'pick' && q.options.some((o) => o.id === q.answer)));
});
test('the course word list adds the letters\' example words without duplicates', () => {
  const cw = courseWords(d);
  assert.equal(new Set(cw.map((w) => w.gurmukhi)).size, cw.length);
  assert.ok(cw.length > d.words.length);
});

console.log(`\n${n} course tests passed`);
