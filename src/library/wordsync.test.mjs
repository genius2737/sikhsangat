// Tests for src/library/wordsync.ts (word-by-word highlighting).
// Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/library/wordsync.test.mjs (Node 22.18+)
import assert from 'node:assert/strict';
import {
  HOLD_SECONDS, MATCH_LOOKAHEAD, MAX_EXTRAPOLATE, currentWord, estimateTime, focusLine, lineState, matchVerses, parseWords, readerFocus, readerWord, verseWords, wordState,
} from './wordsync.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

// Placeholder words (not Gurbani): two lines, a verse marker that is never sung, and the first line again.
const w = (x, start, end, sung = true, conf = -0.4) => ({ w: x, start, end, conf, sung });
const file = (extra = {}) => ({
  id: 'abcdef123456', bani_or_shabad: 'Test shabad', method: 'test', avg_conf: -0.5,
  sequence: [
    { ang: 1, line: 1, words: [w('aa', 10, 10.5), w('bb', 10.6, 11.2), w('cc', 11.3, 12, false, -2.4), w('dd', 12.1, 12.8)] },
    { ang: 1, line: 2, words: [w('ee', 20, 20.5), w('ff', 20.5, 21), w('||1||', 21, 21, false, -9)] },
    { ang: 1, line: 1, words: [w('aa', 30, 30.5), w('bb', 30.6, 31)] },
  ],
  ...extra,
});

test('parseWords keeps the sung order and the sung words; needs the right id', () => {
  const tm = parseWords(file(), 'abcdef123456');
  assert.equal(tm.lines.length, 3);
  assert.equal(tm.starts.length, 7);
  assert.deepEqual(tm.at[2], [0, 3]);
  assert.equal(tm.lines[1].start, 20);
  assert.equal(tm.lines[1].end, 21);
  assert.equal(tm.text, 'Test shabad');
  assert.equal(parseWords(file(), 'other0000000'), null);
  assert.equal(parseWords(null, 'abcdef123456'), null);
  assert.equal(parseWords({ id: 'abcdef123456', sequence: 'x' }, 'abcdef123456'), null);
});

test('no sung word at all (or no valid word) means no highlight', () => {
  const none = file({ sequence: [{ ang: 1, line: 1, words: [w('aa', 1, 2, false)] }] });
  assert.equal(parseWords(none, 'abcdef123456'), null);
  const junk = file({ sequence: [{ words: [{ w: '', start: 1, end: 2, sung: true }, { w: 'x', start: 'a', end: 2, sung: true }, null] }, null] });
  assert.equal(parseWords(junk, 'abcdef123456'), null);
});

test('a sung word that goes back in time is shown but not lit', () => {
  const tm = parseWords(file({ sequence: [{ ang: 1, line: 1, words: [w('aa', 10, 11), w('bb', 5, 6), w('cc', 11, 12)] }] }), 'abcdef123456');
  assert.deepEqual(tm.lines[0].words.map((x) => x.sung), [true, false, true]);
});

test('currentWord: the word being sung, held through short pauses, nothing in long gaps', () => {
  const tm = parseWords(file(), 'abcdef123456');
  assert.equal(currentWord(tm, 5), null); // before the first word (an instrumental intro)
  assert.deepEqual(currentWord(tm, 10.2), [0, 0]);
  assert.deepEqual(currentWord(tm, 10.55), [0, 0]); // 0.1 s pause: aa stays lit
  assert.deepEqual(currentWord(tm, 10.6), [0, 1]);
  assert.deepEqual(currentWord(tm, 11.5), [0, 1]); // cc is not sung: bb stays lit until dd starts
  assert.deepEqual(currentWord(tm, 12.5), [0, 3]);
  assert.equal(currentWord(tm, 12.8 + HOLD_SECONDS + 0.1), null); // long gap before the next line
  assert.equal(currentWord(tm, 15), null);
  assert.deepEqual(currentWord(tm, 30.2), [2, 0]); // the repeated first line lights its own copy
  assert.equal(currentWord(tm, 40), null); // after the end
});

test('wordState: gold while sung, maroon after, white before; unsung words are never gold', () => {
  const tm = parseWords(file(), 'abcdef123456');
  const states = (t) => {
    const cur = currentWord(tm, t);
    return tm.lines.map((l, li) => l.words.map((x, wi) => wordState(x, t, !!cur && cur[0] === li && cur[1] === wi)[0]).join(''));
  };
  assert.deepEqual(states(0), ['nnnn', 'nnn', 'nn']);
  assert.deepEqual(states(10.7), ['pcnn', 'nnn', 'nn']);
  assert.deepEqual(states(11.5), ['pcpn', 'nnn', 'nn']); // bb held, the unsung cc is already past
  assert.deepEqual(states(25), ['pppp', 'ppp', 'nn']); // the verse marker turns past with its line
  assert.deepEqual(states(30.7), ['pppp', 'ppp', 'pc']);
});

test('focusLine and lineState: the line in view and which lines need per-word colours', () => {
  const tm = parseWords(file(), 'abcdef123456');
  assert.equal(focusLine(tm, 0), 0);
  assert.equal(focusLine(tm, 15), 0); // between lines: stay on the last line sung
  assert.equal(focusLine(tm, 20.2), 1);
  assert.equal(focusLine(tm, 35), 2);
  assert.equal(lineState(tm.lines[0], 25, false), 'past');
  assert.equal(lineState(tm.lines[2], 25, false), 'next');
  assert.equal(lineState(tm.lines[1], 25, true), 'active');
  assert.equal(lineState(tm.lines[1], 20.7, false), 'active');
});

test('estimateTime: clock between player updates, capped; frozen when paused; follows a seek at once', () => {
  assert.equal(estimateTime(100, 1000, 1300, true), 100.3);
  assert.equal(estimateTime(100, 1000, 9000, true), 100 + MAX_EXTRAPOLATE);
  assert.equal(estimateTime(100, 1000, 1300, false), 100);
  assert.equal(estimateTime(100, 1000, 900, true), 100); // clock behind the report: no going back
  assert.equal(estimateTime(12, 1300, 1300, true), 12); // after a seek the new position counts from now
});

// The Bani reader: placeholder verses (not Gurbani) shaped like BaniDB's, matched to the timings above.
const verses = () => [
  { gurmukhi: 'aa bb cc dd', ang: 1, line: 1 },
  { gurmukhi: 'ee ff ||1||', ang: 1, line: 2 },
  { gurmukhi: 'aa bb', ang: 1, line: 1 },
];

test('matchVerses: verse i lights timings line i when words and ang/line agree', () => {
  const tm = parseWords(file(), 'abcdef123456');
  const m = matchVerses(tm, verses());
  assert.deepEqual(m.verseOf, [0, 1, 2]);
  assert.equal(m.matched, 3);
  assert.deepEqual(readerWord(tm, m, 10.7), [0, 1]);
  assert.deepEqual(readerWord(tm, m, 30.2), [2, 0]); // the repeated words light the third verse, not the first
  assert.equal(readerWord(tm, m, 15), null);
  assert.equal(readerFocus(tm, m, 20.2), 1);
});

test('matchVerses: a verse whose words differ is NOT lit, and the verses after it still are', () => {
  const tm = parseWords(file(), 'abcdef123456');
  const v = verses(); v[1] = { gurmukhi: 'ee gg ||1||', ang: 1, line: 2 }; // one word differs from the timings
  const m = matchVerses(tm, v);
  assert.deepEqual(m.verseOf, [0, -1, 2]);
  assert.equal(readerWord(tm, m, 20.2), null); // ee is being sung, but its verse can't be matched safely
  assert.equal(readerFocus(tm, m, 20.2), 0); // keep the last matched verse in view
  assert.deepEqual(readerWord(tm, m, 30.2), [2, 0]);
});

test('matchVerses: same words on another ang or line are NOT lit; a missing number is not checked', () => {
  const tm = parseWords(file(), 'abcdef123456');
  const v = verses(); v[1] = { gurmukhi: 'ee ff ||1||', ang: 1, line: 3 };
  assert.deepEqual(matchVerses(tm, v).verseOf, [0, -1, 2]);
  const old = verses().map(({ gurmukhi }) => ({ gurmukhi })); // a cached copy saved before the reader kept ang/line
  assert.deepEqual(matchVerses(tm, old).verseOf, [0, 1, 2]);
});

test('matchVerses: extra verses in the reader and extra lines in the timings are skipped, in order', () => {
  const tm = parseWords(file(), 'abcdef123456');
  const v = [verses()[0], { gurmukhi: 'zz', ang: 1, line: 1 }, verses()[2]]; // the reader has a verse the recording skips
  const m = matchVerses(tm, v);
  assert.deepEqual(m.verseOf, [0, -1, 2]); // the third verse finds the third line past the unsung second one
  assert.equal(m.matched, 2);
  // Never matched backwards: a verse repeated after its line was used stays dark.
  assert.deepEqual(matchVerses(tm, [verses()[0], verses()[0]]).verseOf, [0, -1, -1]);
  // Beyond the lookahead a verse gives up rather than jump far ahead.
  const far = file({ sequence: [...Array(MATCH_LOOKAHEAD)].map((_, i) => ({ ang: 2, line: i, words: [w('x' + i, i, i + 0.5)] })).concat([{ ang: 2, line: 9, words: [w('yy', 9, 9.5)] }]) });
  assert.deepEqual(matchVerses(parseWords(far, 'abcdef123456'), [{ gurmukhi: 'yy' }]).verseOf.at(-1), -1);
});

test('verseWords: spacing and joiners are ignored; an empty verse is skipped', () => {
  assert.deepEqual(verseWords('  aa \u200Dbb\n cc '), ['aa', 'bb', 'cc']);
  assert.deepEqual(verseWords(''), []);
  const tm = parseWords(file(), 'abcdef123456');
  assert.equal(matchVerses(tm, [{ gurmukhi: '' }, ...verses()]).matched, 3); // an empty verse is skipped, not matched
});

console.log(`${n} wordsync tests passed`);
