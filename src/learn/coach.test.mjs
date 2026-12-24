// Tests for the Learn Gurmukhi / Punjabi coach in src/learn/coach.ts. Run: npm run test:coach (Node 22.18+)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LETTERS, SIGNS, VOWELS } from '../data/gurmukhi.ts';
import { COURSE } from '../data/course.ts';
import { CONFUSIONS } from '../data/confusions.ts';
import { checkPick, clusters, experience, knownUnits, seeded, toWords, unitsOf } from './logic.ts';
import {
  BIG_AFTER, EMPTY_COACH, MAX_MISSES, SHOW_AFTER, cheer, coachBuild, coachMatch, coachPick, describe, missedUnits, noteMiss, noteRight, restoreMissed,
  pairKey, parseCoach, partnersOf, practiceIntro, practiceQuestion, practiceRound, tipFor, unitOfKey, wordSlip,
} from './coach.ts';

const words = toWords(JSON.parse(readFileSync(new URL('../data/seed/learn_words.json', import.meta.url), 'utf8')));
const d = { letters: LETTERS, vowels: VOWELS, signs: SIGNS, words, confusions: CONFUSIONS, clusters, unitsOf };
const x = experience('adults');
const T = '2026-10-25';
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const opt = (id, text = id, gurmukhi = true) => ({ id, text, gurmukhi });
const pick = (key, answer, ids, explain = 'Explained.') => ({ kind: 'pick', level: 1, key, prompt: { text: '?' }, options: ids.map((i) => opt(i)), answer, explain });
const texts = (c) => [c.why, c.fix, c.tip, c.show, c.cheer].join(' ');

// ---------- the confusion table ----------
test('every unit in the confusion table is a real letter, vowel sign or sign, with a plain tip', () => {
  for (const c of CONFUSIONS) {
    assert.ok(describe(c.a, d), c.a);
    assert.ok(describe(c.b, d), c.b);
    assert.notEqual(c.a, c.b);
    assert.equal(c.a.slice(0, 2), c.b.slice(0, 2), 'a pair is two of the same kind');
    assert.ok(c.tip.length > 20 && c.tip.length < 240, c.tip);
    assert.ok(!/\bwrong\b/i.test(c.tip), 'never says wrong');
  }
  const seen = new Set(CONFUSIONS.map((c) => pairKey(c.a, c.b) + c.kind));
  assert.equal(seen.size, CONFUSIONS.length, 'no pair is listed twice for the same reason');
});
test('the table covers the pairs beginners mix up most', () => {
  for (const [a, b] of [['V:sihari', 'V:bihari'], ['V:aunkar', 'V:dulainkar'], ['V:lavan', 'V:dulavan'], ['V:hora', 'V:kanaura'], ['V:kanna', 'V:mukta'],
    ['S:bindi', 'S:tippi'], ['S:tippi', 'S:adhak'], ['L:ਟ', 'L:ਤ'], ['L:ਡ', 'L:ਦ'], ['L:ਣ', 'L:ਨ'], ['L:ਰ', 'L:ੜ'], ['L:ਕ', 'L:ਖ'], ['L:ਸ', 'L:ਮ']]) {
    assert.ok(tipFor(a, b, d), `${a} / ${b}`);
    assert.equal(tipFor(a, b, d), tipFor(b, a, d), 'same tip either way round');
  }
  assert.equal(tipFor('L:ਕ', 'L:ਮ', d), '', 'no tip for a pair that is not in the table');
});
test('a pair that both looks and sounds alike gets both tips', () => {
  const tip = tipFor('L:ਟ', 'L:ਠ', d);
  assert.match(tip, /puff/);
  assert.match(tip, /round/);
});

// ---------- keys and units ----------
test('saved keys map to the letter, vowel sign or sign they are about', () => {
  assert.equal(unitOfKey('letter:ਕ'), 'L:ਕ');
  assert.equal(unitOfKey('vowel:sihari'), 'V:sihari');
  assert.equal(unitOfKey('sign:pairin-rara'), 'S:pairin');
  assert.equal(unitOfKey('sign:bindi'), 'S:bindi');
  assert.equal(unitOfKey('coach:L:ਟ'), 'L:ਟ');
  assert.equal(unitOfKey('word:w1'), null);
  assert.equal(unitOfKey('spell:w1'), null);
  assert.equal(describe('S:pairin', d).name, 'pairin rara');
  assert.equal(describe('V:mukta', d).text, 'ਕ');
  assert.equal(describe('L:ਙ', d).example, undefined, 'a letter with no example word still describes');
  assert.equal(describe('X:ikonkar', d), null);
});
test('where two words differ: a letter for a letter, a sign for a sign', () => {
  assert.deepEqual(wordSlip('ਟੋਪੀ', 'ਤੋਪੀ', d), ['L:ਟ', 'L:ਤ']);
  assert.deepEqual(wordSlip('ਦਿਨ', 'ਦੀਨ', d), ['V:sihari', 'V:bihari']);
  assert.deepEqual(wordSlip('ਚੰਨ', 'ਚਂਨ', d), ['S:tippi', 'S:bindi']);
  assert.deepEqual(wordSlip('ਘਰ', 'ਘਰ', d), [undefined, undefined]);
});

// ---------- the coach on a miss ----------
test('a letter miss says what was picked and gives the tip for that pair', () => {
  const q = pick('letter:ਟ', 'ਟ', ['ਟ', 'ਤ', 'ਕ']);
  const c = coachPick(q, 'ਤ', 1, d);
  assert.match(c.why, /ਤ/);
  assert.match(c.why, /tatta/);
  assert.match(c.tip, /curl your tongue back/);
  assert.equal(c.focus, 'L:ਟ');
  assert.equal(c.big, null, 'not yet large after one miss');
  assert.equal(c.showMe, false);
});
test('after 2 misses the letter is shown large with its example word; after 3 Show me is offered', () => {
  const q = pick('letter:ਟ', 'ਟ', ['ਟ', 'ਤ', 'ਕ'], 'ਟ (tainka) says "ṭ".');
  const two = coachPick(q, 'ਕ', BIG_AFTER, d);
  assert.equal(BIG_AFTER, 2);
  assert.equal(two.big.text, 'ਟ');
  assert.equal(two.big.example.word, 'ਟੋਪੀ');
  assert.equal(two.picked.text, 'ਕ');
  assert.equal(two.showMe, false);
  const three = coachPick(q, 'ਤ', SHOW_AFTER, d);
  assert.equal(SHOW_AFTER, 3);
  assert.equal(three.showMe, true);
  assert.match(three.show, /tainka/, 'Show me explains the answer');
});
test('a letter name question (options are names) still knows which letters were mixed up', () => {
  const q = { ...pick('letter:ਡ', 'ਡ', []), options: [opt('ਡ', 'ḍaḍḍa', false), opt('ਨ', 'nanna', false)] };
  const c = coachPick(q, 'ਨ', 1, d);
  assert.match(c.why, /nanna/);
  assert.equal(c.focus, 'L:ਡ');
});
test('a vowel sign miss gives the short-and-long tip', () => {
  const q = { ...pick('vowel:bihari', 'bihari', []), options: [opt('bihari', 'ਕੀ'), opt('sihari', 'ਕਿ'), opt('hora', 'ਕੋ')] };
  const c = coachPick(q, 'sihari', 1, d);
  assert.match(c.why, /sihari/);
  assert.match(c.tip, /before the letter/);
  assert.equal(c.focus, 'V:bihari');
  assert.match(c.fix, /where the sign sits/);
});
test('with only mukta taught, the options are letters and the coach treats them as letters', () => {
  const q = pick('vowel:mukta', 'ਮ', ['ਮ', 'ਸ']);
  const c = coachPick(q, 'ਸ', 1, d);
  assert.equal(c.focus, 'L:ਮ');
  assert.match(c.tip, /loop/);
});
test('a sign miss spots a look-alike sign in the chosen word', () => {
  const q = { ...pick('sign:bindi', 'yes', []), options: [opt('yes', 'ਮਾਂ'), opt('w2', 'ਅੰਬ'), opt('w3', 'ਘਰ')] };
  const c = coachPick(q, 'w2', 1, d);
  assert.match(c.why, /ਅੰਬ does not have bindi\. It has tippi/);
  assert.match(c.tip, /dot at the top right/);
  const plain = coachPick(q, 'w3', 1, d);
  assert.equal(plain.why, 'ਘਰ does not have bindi.');
  assert.equal(plain.tip, '');
});
test('a word miss compares the two spellings and says what the chosen word means', () => {
  const ghar = words.find((w) => w.gurmukhi === 'ਘਰ');
  assert.ok(ghar, 'seed has ਘਰ');
  const q = { ...pick('word:x', 'a', []), options: [opt('a', 'ਦਿਨ'), opt('b', 'ਦੀਨ'), opt('c', 'ਘਰ')] };
  const c = coachPick(q, 'b', 2, d);
  assert.equal(c.focus, 'V:sihari');
  assert.match(c.tip, /short i/);
  assert.match(coachPick(q, 'c', 1, d).why, new RegExp(`means "${ghar.english}"`));
});
test('a question with English options gets a calm, general note and no made-up tip', () => {
  const q = { ...pick('intro:0', 'o0', []), options: [opt('o0', 'The script', false), opt('o1', 'A city', false)] };
  const c = coachPick(q, 'o1', 3, d);
  assert.equal(c.tip, '');
  assert.equal(c.big, null);
  assert.equal(c.focus, null, 'nothing to remember as a missed letter');
  assert.equal(c.showMe, true);
});
test('spelling: the first wrong bubble is compared with the right one', () => {
  const q = { kind: 'build', level: 9, key: 'spell:w', prompt: { text: '' }, tiles: [], answer: ['ਘੋ', 'ੜਾ'], joiner: '' };
  const c = coachBuild(q, ['ਘੋ', 'ਰਾ'], 1, d);
  assert.equal(c.focus, 'L:ੜ');
  assert.match(c.tip, /flick/);
  assert.match(c.why, /rara/);
  const c3 = coachBuild(q, ['ਘੋ', 'ਰਾ'], 3, d);
  assert.equal(c3.big.text, 'ੜ');
  assert.match(c3.show, /ਘੋੜਾ/);
});
test('putting words in order: says which word does not come next, then shows the right one large', () => {
  const q = { kind: 'build', level: 6, key: 'sentence:s', prompt: { text: '' }, tiles: [], answer: ['ਮੇਰਾ', 'ਘਰ'], joiner: ' ', end: '।' };
  const c = coachBuild(q, ['ਘਰ', 'ਮੇਰਾ'], 2, d);
  assert.match(c.why, /ਘਰ does not come first/);
  assert.equal(c.big.text, 'ਮੇਰਾ');
  assert.equal(c.focus, null);
  assert.match(c.show, /ਮੇਰਾ ਘਰ।/);
});
test('match pairs: a wrong partner is explained with the tip for the two letters', () => {
  const q = { kind: 'match', level: 2, key: 'match', prompt: { text: '' }, pairs: [
    { id: 'ਸ', key: 'letter:ਸ', left: 'ਸ', right: 'sassa', leftG: true, rightG: false },
    { id: 'ਮ', key: 'letter:ਮ', left: 'ਮ', right: 'mamma', leftG: true, rightG: false },
  ] };
  const c = coachMatch(q, 'ਸ', 'ਮ', 1, d);
  assert.match(c.why, /"mamma" goes with ਮ, not with ਸ/);
  assert.match(c.tip, /loop/);
  assert.equal(c.focus, 'L:ਸ');
  assert.match(coachMatch(q, 'ਸ', 'ਮ', 3, d).show, /ਸ goes with "sassa"/);
});
test('the coach never says "wrong", and its encouragement is short', () => {
  const q = pick('letter:ਟ', 'ਟ', ['ਟ', 'ਤ', 'ਕ']);
  for (let m = 1; m <= 4; m++) for (const id of ['ਤ', 'ਕ']) assert.ok(!/\bwrong\b/i.test(texts(coachPick(q, id, m, d))));
  for (const age of ['little', 'kids', 'teens', 'adults', 'seniors']) for (let i = 0; i < 6; i++) {
    const s = cheer(age, i);
    assert.ok(s.length > 5 && s.length < 60 && !/\bwrong\b/i.test(s), s);
  }
});

// ---------- what was missed ----------
test('misses are counted per letter (up to a cap); a first-try right answer practises one away', () => {
  let s = EMPTY_COACH;
  for (let i = 0; i < 9; i++) s = noteMiss(s, 'L:ਟ', T);
  assert.equal(s.miss['L:ਟ'].n, MAX_MISSES);
  s = noteMiss(s, 'V:sihari', '2026-10-26');
  assert.equal(noteMiss(s, null, T), s, 'nothing to remember: unchanged');
  s = noteRight(s, 'V:sihari');
  assert.equal(s.miss['V:sihari'], undefined, 'gone at zero');
  s = noteRight(s, 'L:ਟ');
  assert.equal(s.miss['L:ਟ'].n, MAX_MISSES - 1);
  assert.equal(noteRight(s, 'L:ਕ'), s, 'a letter not on the list: unchanged');
  const old = noteMiss(noteMiss(EMPTY_COACH, 'L:ਟ', '2026-12-23'), 'L:ਠ', '2026-12-23');
  const since = noteMiss(EMPTY_COACH, 'L:ਡ', '2026-12-24');
  assert.deepEqual(Object.keys(restoreMissed(since, old).miss).sort(), ['L:ਟ', 'L:ਠ', 'L:ਡ'].sort(), 'Undo of Clear my list');
});
test('the most missed come back first, then the most recent; the course only gets what it has taught', () => {
  let s = EMPTY_COACH;
  s = noteMiss(s, 'L:ਕ', '2026-10-20');
  s = noteMiss(noteMiss(s, 'L:ਟ', '2026-10-21'), 'L:ਟ', '2026-10-21');
  s = noteMiss(s, 'V:sihari', '2026-10-24');
  assert.deepEqual(missedUnits(s), ['L:ਟ', 'V:sihari', 'L:ਕ']);
  const known = knownUnits(COURSE, COURSE.findIndex((st) => st.letters?.includes('ਕ')));
  assert.deepEqual(missedUnits(s, known), ['L:ਕ']);
  assert.deepEqual(missedUnits(s, undefined, 1), ['L:ਟ']);
});
test('saved data is cleaned when read back', () => {
  assert.deepEqual(parseCoach(null), EMPTY_COACH);
  assert.deepEqual(parseCoach('not json'), EMPTY_COACH);
  const s = parseCoach(JSON.stringify({ v: 1, miss: { 'L:ਕ': { n: 2, last: T }, 'L:ਟ': { n: 99 }, junk: { n: 1 }, 'V:x': { n: 0 }, 'S:bindi': { n: 'a' } } }));
  assert.deepEqual(s, { v: 1, miss: { 'L:ਕ': { n: 2, last: T }, 'L:ਟ': { n: MAX_MISSES, last: '' } } });
});

// ---------- Practice what I missed ----------
test('each practice question puts the missed letter next to the ones it is easy to mix up with', () => {
  const q = practiceQuestion('L:ਟ', d, x, seeded(1));
  const ids = q.options.map((o) => o.id);
  assert.ok(ids.includes('L:ਟ'));
  assert.ok(ids.some((i) => partnersOf('L:ਟ', d).includes(i)), 'a look-alike or sound-alike is there');
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(ids.length, x.bubbles);
  assert.ok(ids.every((i) => i.startsWith('L:')));
  assert.equal(q.key, 'coach:L:ਟ');
  assert.equal(q.level, 0);
  assert.ok(checkPick(q, 'L:ਟ'));
  assert.match(q.prompt.text, /tainka/);
  assert.match(q.explain, /ਟੋਪੀ/);
  // A miss in the practice round is coached like any other.
  const c = coachPick(q, ids.find((i) => i !== 'L:ਟ'), 1, d);
  assert.equal(c.focus, 'L:ਟ');
});
test('every unit in the table can be practised, with all-distinct options of the same kind', () => {
  const units = [...new Set(CONFUSIONS.flatMap((c) => [c.a, c.b]))];
  for (const u of units) {
    for (let seed = 1; seed <= 5; seed++) {
      const q = practiceQuestion(u, d, x, seeded(seed));
      assert.ok(q, u);
      const ids = q.options.map((o) => o.id);
      assert.equal(new Set(ids).size, ids.length, u);
      assert.equal(new Set(q.options.map((o) => o.text)).size, ids.length, `${u}: no two options look the same`);
      assert.ok(ids.every((i) => i.slice(0, 2) === u.slice(0, 2)), u);
    }
  }
});
test('in the course, practice only uses what has been taught', () => {
  const at = COURSE.findIndex((st) => st.letters?.includes('ਟ'));
  const known = knownUnits(COURSE, at);
  for (let seed = 1; seed <= 10; seed++) {
    const q = practiceQuestion('L:ਟ', d, x, seeded(seed), known);
    assert.ok(q.options.every((o) => known.has(o.id)), 'no untaught letter');
  }
  // Right after Ura, Aira, Eri: only the three carriers exist to choose from.
  const early = knownUnits(COURSE, 1);
  const q = practiceQuestion('L:ੳ', d, x, seeded(2), early);
  assert.ok(q.options.every((o) => early.has(o.id)));
  assert.equal(practiceQuestion('L:ੳ', d, x, seeded(2), new Set(['L:ੳ'])), null, 'nothing to choose between: no question');
});
test('a practice round has one question per missed item, up to the round length, most missed first', () => {
  let s = EMPTY_COACH;
  const units = ['L:ਟ', 'L:ਡ', 'V:sihari', 'S:bindi', 'L:ਕ', 'L:ਗ', 'L:ਬ', 'L:ਪ', 'V:aunkar', 'V:lavan', 'L:ਚ', 'L:ਜ'];
  units.forEach((u, i) => { for (let k = 0; k <= i % 3; k++) s = noteMiss(s, u, T); });
  const r = practiceRound(s, d, x, seeded(3));
  assert.equal(r.length, x.roundLength);
  assert.deepEqual(r.map((q) => q.key.slice(6)), missedUnits(s, undefined, x.roundLength));
  assert.deepEqual(practiceRound(EMPTY_COACH, d, x, seeded(3)), []);
  assert.match(practiceIntro(0), /Nothing to practise/);
  assert.match(practiceIntro(3), /3 letters and signs/);
});

// ---------- on the phone only ----------
test('the coach is rules on the phone: no network, no AI service, no value imports', () => {
  for (const f of ['./coach.ts', '../data/confusions.ts']) {
    const src = readFileSync(new URL(f, import.meta.url), 'utf8');
    assert.ok(!/fetch\(|https?:\/\/|XMLHttpRequest|WebSocket/.test(src), f);
    assert.ok(src.split('\n').filter((l) => l.startsWith('import ')).every((l) => l.startsWith('import type ')), `${f}: type imports only`);
  }
  const store = readFileSync(new URL('./coachStore.ts', import.meta.url), 'utf8');
  assert.ok(!/fetch\(|https?:\/\//.test(store) && /AsyncStorage/.test(store), 'saved with AsyncStorage on the phone, nothing sent');
});

console.log(`\n${n} coach tests passed`);
