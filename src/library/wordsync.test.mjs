// Tests for src/library/wordsync.ts (word-by-word highlighting).
// Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/library/wordsync.test.mjs (Node 22.18+)
import assert from 'node:assert/strict';
import {
  DASAM_BANIS, HOLD_SECONDS, MATCH_LOOKAHEAD, MAX_EXTRAPOLATE, MIXED_BANIS, currentWord, estimateTime, focusLine, isSggsPlace, lineState, matchVerses, orderOnly,
  parseSavedWords, parseWords, readerFocus, readerLine, readerWord, sggsAng, verseWords, wordState,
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
  assert.equal(estimateTime(100, 1000, 1400, true, 0.75), 100.3); // practice speed: the clock runs as slowly as the track
  assert.equal(estimateTime(100, 1000, 1400, true, 0), 100.4); // a bad rate counts as normal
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

// ---------- Dasam Granth banis ----------
// Synthetic, shaped like BaniDB's Dasam Granth lines (placeholder words, not Gurbani): ang is the Dasam Granth page,
// line a running counter, and one line has neither. The reader's copy numbers the lines differently (another BaniDB
// revision), so only the words and their order can be trusted.
const JAAP = 4, REHRAS = 21;
const dl = (ang, line, words, t) => ({ ang, line, words: words.split(' ').map((x, i) => w(x, t + i, t + i + 0.8)) });
const dasamFile = () => file({
  bani_or_shabad: 'Test bani [BaniDB bani 4]',
  sequence: [
    dl(1, 74212, 'pa pb ||', 10),
    dl(null, null, 'qa qb qc ||', 20),
    dl(1, 74213, 'ra ||', 30),
    dl(1, 74214, 'sa sb sc ||1||', 40),
    dl(1, 74215, 'ta tb ||', 50),
    dl(1, 74216, 'ua ub uc ||2||', 60),
  ],
});
const dasamVerses = () => [
  { gurmukhi: 'pa pb ||', ang: 1, line: 80001 },
  { gurmukhi: 'qa qb qc ||' }, // no ang or line in BaniDB
  { gurmukhi: 'ra ||', ang: 1, line: 80002 },
  { gurmukhi: 'sa sb sc ||1||', ang: 1, line: 80003 },
  { gurmukhi: 'ta tb ||', ang: 1, line: 80004 },
  { gurmukhi: 'ua ub uc ||2||', ang: 1, line: 80005 },
];

test('the Dasam Granth banis and Rehras Sahib are known by their BaniDB ids', () => {
  assert.deepEqual([...DASAM_BANIS].sort((a, b) => a - b), [4, 6, 7, 9]);
  assert.deepEqual([...MIXED_BANIS], [21]);
});

test('Dasam bani: verses matched by word order when the numbers disagree, a line without numbers included', () => {
  const tm = parseWords(dasamFile(), 'abcdef123456');
  assert.equal(tm.lines[1].ang, null);
  assert.equal(tm.lines[1].line, null);
  const m = matchVerses(tm, dasamVerses(), JAAP);
  assert.deepEqual(m.verseOf, [0, 1, 2, 3, 4, 5]);
  assert.deepEqual(readerWord(tm, m, 21.2), [1, 1]); // the line with null ang/line lights its verse
  assert.deepEqual(readerWord(tm, m, 61.1), [5, 1]);
  // The SGGS path (no bani id) checks the numbers, so it lights only the verse without them.
  assert.deepEqual(matchVerses(tm, dasamVerses()).verseOf, [-1, 1, -1, -1, -1, -1]);
});

test('Dasam bani: a verse whose words differ is NOT lit, and the lines after it stay in place', () => {
  const tm = parseWords(dasamFile(), 'abcdef123456');
  const v = dasamVerses(); v[3] = { ...v[3], gurmukhi: 'sa sX sc ||1||' }; // one word differs from the recording
  const m = matchVerses(tm, v, JAAP);
  assert.deepEqual(m.verseOf, [0, 1, 2, -1, 4, 5]);
  assert.equal(readerWord(tm, m, 41.1), null); // sb is being sung, but its verse is never lit
  assert.equal(readerFocus(tm, m, 41.1), 2);
  assert.deepEqual(readerWord(tm, m, 51.1), [4, 1]); // the next verse lights its own line, not the bad one's
  // A verse with a word missing or one too many is no match either.
  const short = dasamVerses(); short[4] = { gurmukhi: 'ta ||' };
  const long = dasamVerses(); long[4] = { gurmukhi: 'ta tb tc ||' };
  assert.deepEqual(matchVerses(tm, short, JAAP).verseOf, [0, 1, 2, 3, -1, 5]);
  assert.deepEqual(matchVerses(tm, long, JAAP).verseOf, [0, 1, 2, 3, -1, 5]);
});

test('Dasam bani: an extra line in the recording or a verse it skips does not shift the rest', () => {
  const extra = dasamFile(); extra.sequence.splice(2, 0, dl(1, 74299, 'zz zy ||', 25)); // a slip the reciter repeated
  const tm = parseWords(extra, 'abcdef123456');
  assert.deepEqual(matchVerses(tm, dasamVerses(), JAAP).verseOf, [0, 1, -1, 2, 3, 4, 5]);
  const skipped = dasamFile(); skipped.sequence.splice(2, 1); // the recording leaves out the third verse
  const tm2 = parseWords(skipped, 'abcdef123456');
  assert.deepEqual(matchVerses(tm2, dasamVerses(), JAAP).verseOf, [0, 1, 3, 4, 5]);
});

test('Dasam bani: words are compared after the same normalisation as the SGGS (joiners, spacing)', () => {
  const tm = parseWords(file({ sequence: [dl(1, 74212, 'ਸ੍ਰੀ ਮੁਖ ||', 1)] }), 'abcdef123456');
  assert.deepEqual(matchVerses(tm, [{ gurmukhi: ' ਸ੍ਰੀ‍  ਮੁਖ || ', ang: 1, line: 1 }], JAAP).verseOf, [0]);
  assert.deepEqual(matchVerses(tm, [{ gurmukhi: 'ਸ੍ਰੀ ਮੁਖੁ ||' }], JAAP).verseOf, [-1]); // one vowel sign more: not the same word
});

// Rehras Sahib: SGGS verses, then a Dasam Granth stretch (an unnumbered heading and Dasam lines), then SGGS again.
const rehrasFile = () => file({
  sequence: [
    dl(8, 14, 'ga gb ||', 10),
    dl(8, 15, 'gc gd ||1||', 20),
    dl(null, null, 'ha hb ||', 30),
    dl(1386, 140033, 'da db ||', 40),
    dl(1386, 140034, 'dc dd ||1||', 50),
    dl(917, 1, 'ka kb ||', 60),
  ],
});
const rehrasVerses = () => [
  { gurmukhi: 'title' }, // BaniDB's unnumbered title line; the recording doesn't say it
  { gurmukhi: 'ga gb ||', ang: 8, line: 14 },
  { gurmukhi: 'gc gd ||1||', ang: 8, line: 15 },
  { gurmukhi: 'ha hb ||' },
  { gurmukhi: 'da db ||', ang: 1386, line: 150033 }, // Dasam counter moved in this revision
  { gurmukhi: 'dc dd ||1||', ang: 1386, line: 140034 },
  { gurmukhi: 'ka kb ||', ang: 917, line: 1 },
];

test('Rehras Sahib: ang/line first; word order only inside the Dasam Granth stretch', () => {
  assert.deepEqual(orderOnly(rehrasVerses(), REHRAS), [false, false, false, true, true, true, false]);
  assert.deepEqual(orderOnly(rehrasVerses(), JAAP), rehrasVerses().map(() => true));
  assert.deepEqual(orderOnly(rehrasVerses(), 2), rehrasVerses().map(() => false));
  assert.deepEqual(orderOnly(rehrasVerses()), rehrasVerses().map(() => false));
  const tm = parseWords(rehrasFile(), 'abcdef123456');
  const m = matchVerses(tm, rehrasVerses(), REHRAS);
  assert.deepEqual(m.verseOf, [1, 2, 3, 4, 5, 6]); // the moved Dasam counter is matched by order
  assert.deepEqual(readerWord(tm, m, 40.2), [4, 0]);
  // Outside the Dasam stretch the numbers still have to agree: an SGGS verse on another line is NOT lit.
  const v = rehrasVerses(); v[6] = { ...v[6], line: 2 };
  assert.deepEqual(matchVerses(tm, v, REHRAS).verseOf, [1, 2, 3, 4, 5, -1]);
  // Inside it a different word is still never lit, and the next Dasam line still is.
  const bad = rehrasVerses(); bad[4] = { ...bad[4], gurmukhi: 'da dX ||' };
  assert.deepEqual(matchVerses(tm, bad, REHRAS).verseOf, [1, 2, 3, -1, 5, 6]);
});

test('Dasam numbers are never an SGGS Ang', () => {
  assert.equal(sggsAng({ gurmukhi: 'x', ang: 1, line: 74212 }), null); // Jaap Sahib, page 1 of the Dasam Granth
  assert.equal(sggsAng({ gurmukhi: 'x', ang: 1386, line: 140033 }), null);
  assert.equal(sggsAng({ gurmukhi: 'x', ang: null, line: null }), null);
  assert.equal(sggsAng({ gurmukhi: 'x', ang: 917, line: 1 }), 917);
  assert.equal(sggsAng({ gurmukhi: 'x', ang: 8, line: 14 }), 8);
  assert.equal(isSggsPlace(1431, 1), false);
  assert.equal(isSggsPlace(1, 0), false);
});

test('parseSavedWords: the copy kept for offline is checked like the server answer', () => {
  const text = JSON.stringify(dasamFile());
  assert.equal(parseSavedWords(text, 'abcdef123456').lines.length, 6);
  assert.equal(parseSavedWords(text, 'other0000000'), null); // another track's file
  assert.equal(parseSavedWords(text.slice(0, 40), 'abcdef123456'), null); // cut short
  assert.equal(parseSavedWords('', 'abcdef123456'), null);
  assert.equal(parseSavedWords('null', 'abcdef123456'), null);
});

test('tier: a file the automatic checks never saw is unverified; only the two checked tiers are believed', () => {
  assert.equal(parseWords(file(), 'abcdef123456').tier, 'unverified');
  assert.equal(parseWords(file({ tier: 'perfect' }), 'abcdef123456').tier, 'unverified');
  assert.equal(parseWords(file({ tier: 'verified-word' }), 'abcdef123456').tier, 'verified-word');
});

test('line-level timings light the verse whole, never a word', () => {
  const verses = [{ gurmukhi: 'aa bb cc dd', ang: 1, line: 1 }, { gurmukhi: 'ee ff ||1||', ang: 1, line: 2 }];
  const line = parseWords(file({ tier: 'line-level' }), 'abcdef123456');
  const m = matchVerses(line, verses);
  assert.equal(readerWord(line, m, 20.2), null);
  assert.equal(readerLine(line, m, 20.2), 1);
  assert.equal(readerLine(line, m, 5), -1);
  const word = parseWords(file({ tier: 'verified-word' }), 'abcdef123456');
  assert.equal(readerLine(word, matchVerses(word, verses), 20.2), -1);
});

test('a line said again lights the same verse again', () => {
  const tm = parseWords(file(), 'abcdef123456');
  const m = matchVerses(tm, [{ gurmukhi: 'aa bb cc dd', ang: 1, line: 1 }, { gurmukhi: 'ee ff ||1||', ang: 1, line: 2 }]);
  assert.equal(m.verseOf[0], 0);
  assert.deepEqual(readerWord(parseWords(file({ sequence: [file().sequence[0], file().sequence[1], { ...file().sequence[0], words: file().sequence[0].words.map((x) => ({ ...x, start: x.start + 20, end: x.end + 20 })) }] }), 'abcdef123456'), matchVerses(parseWords(file({ sequence: [file().sequence[0], file().sequence[1], file().sequence[0]] }), 'abcdef123456'), [{ gurmukhi: 'aa bb cc dd', ang: 1, line: 1 }, { gurmukhi: 'ee ff ||1||', ang: 1, line: 2 }]), 30.2), [0, 0]);
});

test('after a seek the lit word depends only on the time, not on what was lit before', () => {
  const tm = parseWords(file(), 'abcdef123456');
  const times = Array.from({ length: 400 }, (_, i) => ((i * 7919) % 400) / 10);
  const jumped = times.map((t) => JSON.stringify(currentWord(tm, t)));
  const inOrder = new Map([...times].sort((a, b) => a - b).map((t) => [t, JSON.stringify(currentWord(tm, t))]));
  times.forEach((t, i) => assert.equal(jumped[i], inOrder.get(t)));
});

console.log(`${n} wordsync tests passed`);
