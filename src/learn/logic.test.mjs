// Tests for src/learn/logic.ts. Run: npm run test:learn (Node 22.18+)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BASE_SOUND, LETTERS, NUKTA_LETTERS, SIGNS, VOWELS } from '../data/gurmukhi.ts';
import {
  AGE_GROUPS, EMPTY_STATE, GAMES, LAST_LEVEL, LEVELS, MASTERY_WINDOW, addDays, applyPlacement, buildOnTrack, checkBuild, checkMatch, checkPick,
  clusters, dueKeys, experience, feedback, gameRound, hintNote, notThisOne, isOpen, makeRound, mastery, meaningOf, nextBuildHint, normalize, parseState, pickHint,
  lessonsHere, placementLevel, placementQuestions, questionFor, record, review, scramble, seeded, spellQuestion, streak, toPassages, toSentences, toWords,
  todaySummary, traceCheck, gamePool, addRound, pressPick, parseRounds, ROUNDS_KEPT, scoreCount, skipTracing, TRACING_LEVEL,
} from './logic.ts';
import { EASY_LETTERS } from '../data/gurmukhi.ts';
import { makeRound as letterQuiz } from '../gurmukhi/quiz.ts';

const seed = (f) => JSON.parse(readFileSync(new URL(`../data/seed/${f}.json`, import.meta.url), 'utf8'));
const words = toWords(seed('learn_words')), sentences = toSentences(seed('learn_sentences')), passages = toPassages(seed('learn_passages'));
const data = { letters: LETTERS, vowels: VOWELS, signs: SIGNS, nukta: NUKTA_LETTERS, base: BASE_SOUND, words, sentences, passages };
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const T = '2026-10-24';

// ---------- content ----------
test('seed content loads clean: 150+ words, 60+ sentences, 8+ passages', () => {
  assert.equal(words.length, seed('learn_words').length);
  assert.equal(sentences.length, seed('learn_sentences').length);
  assert.equal(passages.length, seed('learn_passages').length);
  assert.ok(words.length >= 150 && sentences.length >= 60 && passages.length >= 8);
  assert.ok(words.every((w) => w.roman && w.english && !w.checked), 'every word has roman and English, and is not yet checked');
  assert.ok(passages.every((p) => p.lines.length >= 4 && p.lines.every((l) => l.english && l.roman) && Object.keys(p.glossary).length >= 5));
});
test('sentence word bubbles add up to the sentence; an explicit split is honoured', () => {
  for (const s of sentences) assert.equal(s.words.join(' '), s.gurmukhi, s.id);
  const hello = sentences.find((s) => s.id === 's1');
  assert.deepEqual(hello.words, ['ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ', 'ਜੀ']);
  assert.equal(sentences.find((s) => s.id === 's2').end, '?');
});
test('bad admin rows are dropped, not thrown', () => {
  assert.deepEqual(toWords(null), []);
  assert.deepEqual(toWords([null, 'x', { id: 'a' }, { id: 'b', gurmukhi: 'paani', english: 'water' }, { gurmukhi: 'ਪਾਣੀ', english: 'water' }]), []);
  const w = toWords([{ id: 'a', gurmukhi: ' ਪਾਣੀ ', english: 'water' }, { id: 'a', gurmukhi: 'ਘਰ', english: 'home' }, { id: 'c', gurmukhi: 'ਪਾਣੀ', english: 'dup' }]);
  assert.deepEqual(w.map((x) => x.id), ['a']);
  assert.equal(w[0].theme, 'other');
  // a split that does not add up falls back to one bubble per word; one-word sentences are dropped
  const s = toSentences([{ id: 'x', gurmukhi: 'ਮੈਂ ਠੀਕ ਹਾਂ।', split: 'ਮੈਂ|ਠੀਕ', english: 'I am fine' }, { id: 'y', gurmukhi: 'ਹਾਂ।', english: 'yes' }]);
  assert.deepEqual(s.map((x) => x.words), [['ਮੈਂ', 'ਠੀਕ', 'ਹਾਂ']]);
  const p = toPassages([{ id: 'p', title: 'ਘਰ', gurmukhi: 'ਇਹ ਘਰ ਹੈ।\nਘਰ ਵੱਡਾ ਹੈ।', english: 'only one', glossary: 'ਘਰ = home\nbroken line' }]);
  assert.deepEqual(p[0].lines.map((l) => l.english), ['', '']);
  assert.deepEqual(p[0].glossary, { 'ਘਰ': 'home' });
});
test('no Gurbani in the Learn Gurmukhi / Punjabi seed (spot check for common Gurbani lines)', () => {
  const all = JSON.stringify([seed('learn_words'), seed('learn_sentences'), seed('learn_passages')]);
  for (const g of ['ੴ', 'ਸਤਿ ਨਾਮੁ', 'ਕਰਤਾ ਪੁਰਖੁ', 'ਵਾਹਿਗੁਰੂ ਜੀ ਕਾ ਖਾਲਸਾ']) assert.ok(!all.includes(g), g);
});

// ---------- Gurmukhi helpers ----------
test('clusters keep signs and joined letters with their letter', () => {
  assert.deepEqual(clusters('ਕਿਤਾਬ'), ['ਕਿ', 'ਤਾ', 'ਬ']);
  assert.deepEqual(clusters('ਬਿੱਲੀ'), ['ਬਿੱ', 'ਲੀ']);
  assert.deepEqual(clusters('ਪ੍ਰਸ਼ਾਦ'), ['ਪ੍ਰ', 'ਸ਼ਾ', 'ਦ'].map((c) => c.normalize('NFC')));
  assert.deepEqual(clusters('ਪੜ੍ਹਨਾ'), ['ਪ', 'ੜ੍ਹ', 'ਨਾ']);
  assert.deepEqual(clusters('ਮੀਂਹ'), ['ਮੀਂ', 'ਹ']);
  for (const w of words) assert.equal(clusters(w.gurmukhi).join(''), w.gurmukhi, w.gurmukhi);
});
test('normalize: composed nukta letters, spaces and end marks', () => {
  assert.equal(normalize('ਸ਼ੇਰ'), normalize('ਸ਼ੇਰ'));
  assert.equal(normalize('  ਮੈਂ   ਠੀਕ ਹਾਂ। '), 'ਮੈਂ ਠੀਕ ਹਾਂ');
  assert.equal(normalize('ਕੀ ਹਾਲ ਹੈ?'), 'ਕੀ ਹਾਲ ਹੈ');
});
test('tap for meaning: glossary, two-word glossary entry, then word list', () => {
  const p = passages.find((x) => x.id === 'p3');
  assert.equal(meaningOf('ਲੋਕ', p, words).meaning, 'people');
  assert.equal(meaningOf('"ਹੋਰ', passages.find((x) => x.id === 'p5'), words).meaning, 'more, else');
  assert.equal(meaningOf('ਦੁਆਲੇ', passages.find((x) => x.id === 'p6'), words).word, 'ਆਲੇ ਦੁਆਲੇ');
  assert.equal(meaningOf('ਲੰਗਰ', p, words).meaning, 'community kitchen');
  assert.equal(meaningOf('।', p, words), null);
  assert.equal(meaningOf('ਜ਼ਜ਼ਜ਼', null, words), null);
});

// ---------- scrambles ----------
test('scrambles are never already solved, for every seed word and sentence and many seeds', () => {
  for (let s = 1; s <= 40; s++) {
    const r = seeded(s);
    for (const w of words) {
      const parts = clusters(w.gurmukhi), sc = scramble(parts, r);
      if (sc === null) { assert.ok(parts.length < 2 || parts.every((p) => p === parts[0])); continue; }
      assert.notEqual(sc.join(''), parts.join(''), w.gurmukhi);
      assert.deepEqual([...sc].sort(), [...parts].sort());
    }
    for (const st of sentences) {
      const sc = scramble(st.words, r);
      assert.ok(sc && sc.join(' ') !== st.words.join(' '), st.gurmukhi);
    }
  }
});
test('scramble with repeated tiles (ਹੌਲੀ ਹੌਲੀ ਬੋਲੋ) still moves something; all-alike tiles cannot be scrambled', () => {
  const r = () => 0.999; // a generator that would shuffle into the same order every time
  const sc = scramble(['ਹੌਲੀ', 'ਹੌਲੀ', 'ਬੋਲੋ'], r);
  assert.ok(sc && sc.join(' ') !== 'ਹੌਲੀ ਹੌਲੀ ਬੋਲੋ');
  assert.equal(scramble(['ਕ', 'ਕ'], seeded(3)), null);
  assert.equal(scramble(['ਕ'], seeded(3)), null);
});

// ---------- answer checking ----------
test('pick: only the answer is right; a hint fades wrong options but keeps one', () => {
  const x = experience('adults');
  for (let lv = 1; lv <= 6; lv++) {
    for (const q of makeRound(lv, data, x, seeded(lv)).filter((q) => q.kind === 'pick')) {
      assert.equal(q.options.filter((o) => checkPick(q, o.id)).length, 1, `level ${lv}`);
      assert.equal(new Set(q.options.map((o) => o.id)).size, q.options.length);
      assert.equal(new Set(q.options.map((o) => normalize(o.text))).size, q.options.length, `level ${lv}: two options look the same`);
      const faded = pickHint(q, seeded(9));
      assert.ok(!faded.includes(q.answer) && faded.length === q.options.length - 2);
    }
  }
});
test('sound questions never offer two letters with the same sound (ਟ/ਤ, ਡ/ਦ)', () => {
  const x = experience('kids');
  for (let s = 1; s < 30; s++) for (const q of makeRound(1, data, x, seeded(s)).filter((q) => q.kind === 'pick')) {
    const sounds = q.options.map((o) => BASE_SOUND[o.id].normalize('NFD').replace(/[̀-ͯ]/g, ''));
    assert.equal(new Set(sounds).size, sounds.length, q.options.map((o) => o.id).join());
  }
});
test('build: tiles compare by text, so equal tiles can swap; partial answers stay on track', () => {
  const q = { kind: 'build', level: 6, key: 'sentence:x', joiner: ' ', prompt: { text: '' }, tiles: [], answer: ['ਹੌਲੀ', 'ਹੌਲੀ', 'ਬੋਲੋ'] };
  assert.ok(checkBuild(q, ['ਹੌਲੀ', 'ਹੌਲੀ', 'ਬੋਲੋ']));
  assert.ok(!checkBuild(q, ['ਹੌਲੀ', 'ਬੋਲੋ', 'ਹੌਲੀ']));
  assert.ok(!checkBuild(q, ['ਹੌਲੀ', 'ਹੌਲੀ']));
  assert.ok(buildOnTrack(q, ['ਹੌਲੀ']) && !buildOnTrack(q, ['ਬੋਲੋ']));
  assert.deepEqual(nextBuildHint(q, ['ਹੌਲੀ', 'ਬੋਲੋ']), { keep: 1, text: 'ਹੌਲੀ' });
  const w = spellQuestion(words.find((x) => x.gurmukhi === 'ਕਿਤਾਬ'), seeded(2));
  assert.ok(checkBuild(w, ['ਕਿ', 'ਤਾ', 'ਬ']) && !checkBuild(w, w.tiles.map((t) => t.text)));
});
test('match: a pair is right only when both sides belong together', () => {
  const q = makeRound(5, data, experience('kids'), seeded(4)).find((q) => q.kind === 'match');
  const [a, b] = q.pairs;
  assert.ok(checkMatch(a, a.id, a.id) && !checkMatch(a, a.id, b.id));
  assert.equal(new Set(q.pairs.map((p) => p.right)).size, q.pairs.length, 'meanings in a round are all different');
});

// ---------- rounds and levels ----------
test('every level builds a full round for every age group', () => {
  for (const g of AGE_GROUPS) for (const mode of ['easy', 'normal']) {
    const x = experience(g.id, mode);
    for (let lv = 1; lv <= LAST_LEVEL; lv++) {
      const r = makeRound(lv, data, x, seeded(lv * 7));
      assert.ok(r.length >= Math.min(3, x.roundLength), `${g.id} ${mode} L${lv}: ${r.length}`);
      assert.ok(r.every((q) => q.level === lv), `L${lv} questions carry their level`);
      for (const q of r) if (q.kind === 'pick') assert.equal(q.options.length, x.bubbles);
    }
  }
  assert.equal(LEVELS.length, 10);
  assert.deepEqual(LEVELS.map((l) => l.n), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
});
test('level 7 starts with a passage, level 8 traces, level 9 builds words', () => {
  const x = experience('adults');
  const r7 = makeRound(7, data, x, seeded(1));
  assert.equal(r7[0].kind, 'read');
  assert.ok(r7.slice(1).every((q) => q.kind === 'pick'));
  assert.ok(makeRound(8, data, x, seeded(1)).every((q) => q.kind === 'trace'));
  assert.ok(makeRound(9, data, x, seeded(1)).every((q) => q.kind === 'build' && q.joiner === ''));
});
test('games: each of the five builds a round at any level reached', () => {
  assert.deepEqual(GAMES.map((g) => g.id), ['letter-pop', 'word-builder', 'sentence-bubbles', 'match-pairs', 'trace-it', 'sign-mixer']);
  for (const g of GAMES) for (const reached of [1, 3, 5, 10]) assert.ok(gameRound(g.id, reached, data, experience('teens'), seeded(reached)).length > 0, `${g.id} at ${reached}`);
});

// ---------- age settings ----------
test('age groups change the experience, not the levels', () => {
  const little = experience('little'), senior = experience('seniors'), adult = experience('adults');
  assert.ok(little.bubbles <= 3 && little.roundLength <= 5 && little.textScale > 1);
  assert.ok(senior.textScale >= little.textScale && senior.highContrast && !senior.motion && !senior.timerAllowed && senior.speechRate < 1 && senior.hintAfter === 1);
  assert.ok(senior.themes.includes('family') && senior.themes.includes('sangat'));
  assert.ok(adult.bubbles === 4 && adult.timerAllowed && !adult.highContrast);
  assert.ok(!experience('little').timerAllowed, 'no timer for little learners');
  assert.equal(experience('kids', 'easy').bubbles, experience('kids').bubbles - 1);
  assert.equal(experience('kids', 'easy').hintAfter, 1);
  assert.equal(experience('kids', 'normal', true).motion, false, 'phone reduced motion wins');
  assert.equal(experience('nonsense').age, 'adults');
  assert.match(feedback('seniors', false), /time|hurry/i);
  assert.ok(AGE_GROUPS.every((g) => !/wrong/i.test(feedback(g.id, false, 0) + feedback(g.id, false, 1))), 'never says wrong');
  for (const g of AGE_GROUPS) { assert.ok(notThisOne(g.id).length > 5 && hintNote(g.id).length > 5, g.id); assert.ok(!/wrong/i.test(notThisOne(g.id) + hintNote(g.id)), 'a pale answer tapped, or a hint, gets a kind line, never wrong (audit M8)'); }
});
test('little learners and seniors see familiar themes first', () => {
  const r = makeRound(5, data, experience('seniors'), seeded(5)).filter((q) => q.kind === 'pick');
  const themes = r.map((q) => words.find((w) => w.id === q.answer).theme);
  assert.ok(themes.every((t) => experience('seniors').themes.includes(t)), themes.join());
});

// ---------- progress, mastery and unlocking ----------
const answerN = (s, level, right, wrong = 0, day = T) => {
  for (let i = 0; i < right; i++) s = record(s, { level, key: `word:w${i + 1}`, correct: true }, day);
  for (let i = 0; i < wrong; i++) s = record(s, { level, key: `word:w${i + 1}`, correct: false }, day);
  return s;
};
test('mastery is the share right of the last 20; 80% opens the next level', () => {
  let s = EMPTY_STATE;
  assert.ok(isOpen(s, 1) && !isOpen(s, 2));
  s = answerN(s, 1, 15);
  assert.equal(mastery(s, 1), 15 / MASTERY_WINDOW);
  assert.ok(!isOpen(s, 2), '15 of 20 is not enough');
  s = answerN(s, 1, 1);
  assert.ok(isOpen(s, 2), '16 of 20 opens level 2');
  s = answerN(s, 1, 0, 20);
  assert.equal(mastery(s, 1), 0);
  assert.ok(isOpen(s, 2), 'an opened level stays open');
  assert.ok(isOpen(s, 1), 'earlier levels are always open');
});
test('only the highest open level opens the next; level 10 is the top', () => {
  let s = { ...EMPTY_STATE, reached: 3 };
  s = answerN(s, 1, 20);
  assert.equal(s.reached, 3, 'practising an earlier level does not skip ahead');
  s = { ...EMPTY_STATE, reached: 10 };
  s = answerN(s, 10, 20);
  assert.equal(s.reached, 10);
});
test('speak answers never count toward mastery (pronunciation is never judged)', () => {
  let s = EMPTY_STATE;
  for (let i = 0; i < 20; i++) s = record(s, { level: 1, key: 'letter:ਕ', correct: true, counts: false }, T);
  assert.equal(mastery(s, 1), 0);
  assert.equal(s.reached, 1);
  assert.deepEqual(s.items, {});
  assert.equal(s.today.answered, 20);
});
test('today summary and kind message', () => {
  let s = { ...EMPTY_STATE, age: 'seniors' };
  assert.match(todaySummary(s, T).message, /ready/i);
  s = answerN(s, 1, 3, 1);
  const t = todaySummary(s, T);
  assert.equal(t.answered, 4); assert.equal(t.right, 3); assert.equal(t.streak, 1);
  assert.equal(todaySummary(s, addDays(T, 1)).answered, 0, 'a new day starts at zero');
});

// ---------- streak ----------
test('streak forgives one missed day, not two', () => {
  const d = (k) => addDays(T, -k);
  assert.deepEqual(streak([d(0), d(1), d(2)], T), { days: 3, savedByGrace: false });
  assert.deepEqual(streak([d(1), d(2)], T), { days: 2, savedByGrace: false }, 'today not played yet does not break it');
  assert.deepEqual(streak([d(0), d(2), d(3)], T), { days: 3, savedByGrace: true }, 'one missed day forgiven');
  assert.deepEqual(streak([d(2), d(3)], T), { days: 2, savedByGrace: true }, 'missed yesterday, today still to come');
  assert.deepEqual(streak([d(0), d(3), d(4)], T), { days: 1, savedByGrace: false }, 'two missed days end it');
  assert.equal(streak([d(3)], T).days, 0);
  assert.equal(streak([], T).days, 0);
  assert.equal(streak(['2026-03-28', '2026-03-29', '2026-03-30'], '2026-03-30').days, 3, 'across a clock change');
});

// ---------- spaced repetition ----------
test('review boxes: right moves up and waits longer, a miss comes back today', () => {
  let it = review(undefined, true, T);
  assert.deepEqual(it, { box: 1, due: addDays(T, 1), seen: 1, right: 1 });
  it = review(it, true, addDays(T, 1));
  assert.equal(it.box, 2); assert.equal(it.due, addDays(T, 4));
  it = review(it, false, addDays(T, 4));
  assert.deepEqual(it, { box: 0, due: addDays(T, 4), seen: 3, right: 2 });
  for (let i = 0; i < 10; i++) it = review(it, true, T);
  assert.equal(it.box, 5, 'top box is 5');
});
test('due items come oldest first; level 10 reviews them', () => {
  const items = { 'word:w2': { box: 1, due: addDays(T, -1), seen: 1, right: 1 }, 'letter:ਕ': { box: 0, due: addDays(T, -3), seen: 2, right: 0 }, 'word:w3': { box: 3, due: addDays(T, 5), seen: 4, right: 4 } };
  assert.deepEqual(dueKeys(items, T), ['letter:ਕ', 'word:w2']);
  const r = makeRound(10, data, experience('adults'), seeded(1), items, T);
  assert.ok(r[0].key === 'letter:ਕ' && r[1].key === 'word:w2' && r.every((q) => q.level === 10));
  assert.ok(makeRound(10, data, experience('adults'), seeded(1), {}, T).length > 0, 'nothing learned yet: a warm-up round');
  assert.equal(questionFor('passage:p1', data, experience('adults'), seeded(1)), null);
  assert.equal(questionFor('word:nope', data, experience('adults'), seeded(1)), null);
});
test('tracing and passages count toward mastery but are not put in review boxes', () => {
  let s = record(EMPTY_STATE, { level: 8, key: 'trace:ਕ', correct: true }, T);
  s = record(s, { level: 7, key: 'passage:p1', correct: true }, T);
  assert.deepEqual(s.items, {});
  assert.equal(mastery(s, 8), 1 / MASTERY_WINDOW);
});

// ---------- bad saved data ----------
test('bad saved data never crashes and falls back field by field', () => {
  for (const raw of [null, '', '{', '[]', '42', '"x"', 'null']) assert.deepEqual(parseState(raw), EMPTY_STATE);
  const s = parseState(JSON.stringify({
    age: 'giant', mode: 'hard', reached: 99, placed: -3, timer: 'yes',
    answers: { 1: [1, 0, 'x', 1], 11: [1], foo: [1], 2: 'nope', 3: Array(40).fill(1) },
    items: { 'word:w1': { box: 9, due: T, seen: 2, right: 5 }, 'word:w2': { box: 1, due: 'soon' }, bad: null },
    days: [T, T, 'yesterday', 5], today: { day: 'x' },
  }));
  assert.equal(s.age, null); assert.equal(s.mode, 'normal'); assert.equal(s.reached, 10); assert.equal(s.placed, 1); assert.equal(s.timer, false);
  assert.deepEqual(s.answers, { 1: [1, 0, 1], 3: Array(20).fill(1) });
  assert.deepEqual(s.items, { 'word:w1': { box: 5, due: T, seen: 2, right: 2 } });
  assert.deepEqual(s.days, [T]);
  assert.deepEqual(s.today, { day: '', answered: 0, right: 0 });
  const good = record({ ...EMPTY_STATE, age: 'kids' }, { level: 1, key: 'letter:ਕ', correct: true }, T);
  assert.deepEqual(parseState(JSON.stringify(good)), good, 'a good state survives a save and load');
});

// ---------- placement ----------
test('no round is made before its words are here: every Learn page behind GamesGate says Loading (H1)', () => {
  assert.ok(lessonsHere(seed('learn_words'), seed('learn_sentences')));
  for (const [w, s] of [[[], []], [seed('learn_words'), []], [[], seed('learn_sentences')], [undefined, undefined]]) assert.equal(lessonsHere(w, s), false);
  assert.throws(() => placementQuestions({ ...data, words: [], sentences: [], passages: [] }, experience('adults'), seeded(11)), 'without the gate the page would stop');
  const gate = readFileSync(new URL('./screens.tsx', import.meta.url), 'utf8');
  assert.match(gate, /if \(lessonsHere\(content\.learn_words, content\.learn_sentences\)\) return <><FloorLink \/>\{children\}<\/>;/);
});
test('placement: two questions per level 1 to 6, starting at the first miss', () => {
  const q = placementQuestions(data, experience('adults'), seeded(11));
  assert.equal(q.length, 12);
  assert.deepEqual([...new Set(q.map((x) => x.level))], [1, 2, 3, 4, 5, 6]);
  assert.ok(q.every((x) => x.kind === 'pick' || x.kind === 'build'));
  const all = (upto) => [1, 2, 3, 4, 5, 6].flatMap((lv) => [{ level: lv, correct: lv < upto }, { level: lv, correct: true }]);
  assert.equal(placementLevel(all(1)), 1);
  assert.equal(placementLevel(all(4)), 4);
  assert.equal(placementLevel(all(7)), 7);
  assert.equal(placementLevel([]), 1);
});
test('placement opens levels but never closes one', () => {
  let s = applyPlacement(EMPTY_STATE, 4);
  assert.equal(s.reached, 4); assert.equal(s.placed, 4);
  assert.ok(isOpen(s, 1) && isOpen(s, 3) && !isOpen(s, 5));
  s = applyPlacement({ ...s, reached: 6 }, 2);
  assert.equal(s.reached, 6);
});

// ---------- tracing ----------
test('tracing check is coarse and forgiving', () => {
  const line = (x1, y1, x2, y2, k = 20) => Array.from({ length: k + 1 }, (_, i) => ({ x: x1 + ((x2 - x1) * i) / k, y: y1 + ((y2 - y1) * i) / k }));
  // a top bar and a stem, roughly like many Gurmukhi letters
  assert.deepEqual(traceCheck([line(20, 30, 180, 30), line(100, 30, 100, 180), line(40, 100, 160, 160)], 200, 200), { ok: true, reason: 'ok' });
  assert.equal(traceCheck([line(90, 90, 110, 110)], 200, 200).ok, false, 'a tiny scribble does not pass');
  assert.equal(traceCheck([[{ x: 1, y: 1 }]], 200, 200).reason, 'short');
  assert.equal(traceCheck([], 200, 200).ok, false);
  assert.equal(traceCheck([line(0, 100, 200, 100), line(200, 100, 0, 100)], 200, 200).reason, 'small', 'one flat line is not enough');
});

// ---------- job 216: Duet fixes ----------
test('a beginner meets the easy letters first: the first Sounds round, the first games and the letter quiz', () => {
  for (let seed = 1; seed < 40; seed++) {
    const round = makeRound(1, data, experience('adults'), seeded(seed));
    assert.ok(round.every((q) => EASY_LETTERS.includes(q.key.slice(7))), round.map((q) => q.key).join());
    const quiz = letterQuiz(seeded(seed), LETTERS, false, true);
    assert.ok(quiz.every((q) => EASY_LETTERS.includes(q.answer.glyph)));
  }
  assert.deepEqual(gamePool('letter-pop', 1, data, experience('adults')).keys.slice(0, 3), ['letter:ਸ', 'letter:ਮ', 'letter:ਕ']);
  assert.equal(gamePool('letter-pop', 1, data, experience('adults')).keys.length, 33);
  assert.equal(gamePool('match-pairs', 1, data, experience('adults')).keys.length, 35);
});
test('once the easy letters have been met, the Sounds round uses every sound letter', () => {
  const items = Object.fromEntries(EASY_LETTERS.map((g) => ['letter:' + g, { box: 1, due: T, seen: 1, right: 1 }]));
  const seen = new Set();
  for (let seed = 1; seed < 60; seed++) for (const q of makeRound(1, data, experience('adults'), seeded(seed), items)) seen.add(q.key.slice(7));
  assert.ok(seen.size > 25, String(seen.size));
});
test('the right answer is not tied to one tile: each place gets a fair share', () => {
  const x = experience('adults'), pos = {};
  let total = 0;
  for (let seed = 1; seed < 400; seed++) for (const q of makeRound(1, data, x, seeded(seed * 7919))) if (q.kind === 'pick') { const p = q.options.findIndex((o) => o.id === q.answer); pos[p] = (pos[p] ?? 0) + 1; total++; }
  for (const c of Object.values(pos)) assert.ok(Math.abs(c / total - 1 / Object.keys(pos).length) < 0.05, JSON.stringify(pos));
});
test('the question count and the score count the same questions', () => {
  const qs = makeRound(1, data, experience('adults'), seeded(5));
  const marked = qs.filter((q) => q.kind !== 'speak').length;
  assert.ok(marked < qs.length, 'the round has a say-it card');
  assert.deepEqual(scoreCount(qs, 0, 0), { n: 1, of: marked });
  const speakAt = qs.findIndex((q) => q.kind === 'speak');
  assert.equal(scoreCount(qs, speakAt, 0).n, null, 'a say-it card is not numbered');
  assert.deepEqual(scoreCount(qs, qs.length - 1, 0).of, marked);
  assert.equal(scoreCount(qs, 0, 1).of, marked - 1, 'a skipped tracing leaves the count too');
});
test('finished rounds are kept, newest first, capped, and bad data is dropped', () => {
  let list = [];
  for (let i = 0; i < 30; i++) list = addRound(list, { name: 'Level 1: Sounds', right: i % 6, total: 5, day: T });
  assert.equal(list.length, ROUNDS_KEPT);
  assert.equal(list[0].right, 29 % 6);
  assert.deepEqual(parseRounds(JSON.stringify(list)), list);
  assert.deepEqual(parseRounds('nope'), []);
  assert.deepEqual(parseRounds(JSON.stringify([{ name: 3 }, { name: 'x', right: -1, total: 1, day: T }, null])), []);
});

test('tracing never holds a learner back: skipping it opens Level 9 and nothing else (M29)', () => {
  assert.equal(LEVELS[TRACING_LEVEL - 1].games[0], 'trace-it');
  const at8 = { ...EMPTY_STATE, reached: 8 };
  assert.equal(skipTracing(at8).reached, 9);
  assert.deepEqual(skipTracing(at8).answers, {}, 'no answer is made up');
  for (const reached of [1, 7, 9, 10]) assert.equal(skipTracing({ ...EMPTY_STATE, reached }).reached, reached);
});
test('no age group is promised pictures the games do not have (M29)', () => {
  assert.ok(AGE_GROUPS.every((a) => !/picture/i.test(a.blurb)));
});

test('Match Pairs: pressing a chosen bubble again lets go of it, on both sides (L17)', () => {
  assert.equal(pressPick(null, 'a'), 'a');
  assert.equal(pressPick('a', 'b'), 'b');
  assert.equal(pressPick('a', 'a'), null);
  const src = readFileSync(new URL('./games.tsx', import.meta.url), 'utf8');
  assert.match(src, /const l = pressPick\(pickL, p\.id\); setPickL\(l\); tryPair\(l, pickR\)/);
  assert.match(src, /const r = pressPick\(pickR, p\.id\); setPickR\(r\); tryPair\(pickL, r\)/);
});

console.log(`${n} learn tests passed`);
