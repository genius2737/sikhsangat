// Tests for src/voicepaath/match.ts (feat_voice_paath). Run: npm run test:voice-paath
// The Gurbani lines are BaniDB's own (src/reader/sections.fixture.json, Japji Sahib). The "transcripts" below are SIMULATED:
// built from those lines the way a Punjabi speech recogniser errs (growing partial results, a changed last word, dropped
// vowel signs, a missed word, background words). They are not recordings of a person; real transcripts need a phone
// build with a recogniser (see WORKER-REPORT.md).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  LOST_AFTER, MATCH_AT, cleanSaved, fold, hear, heardWords, isSpoken, litWord, restartLine, resumeAt, score, skeleton, startAt, trackLines, wordsOf,
} from './match.ts';

const fx = JSON.parse(readFileSync(new URL('../reader/sections.fixture.json', import.meta.url), 'utf8'));
const verses = fx['2'].rows.map(([, , , gurmukhi]) => ({ gurmukhi })).slice(0, 10);
const lines = trackLines(verses);
const say = (v) => wordsOf(v.gurmukhi).filter(isSpoken).join(' '); // a clean reading of one line
const SIGNS = /[ਾ-ੌਂੰੱ]/g;
const sloppy = (s) => s.normalize('NFD').replace(SIGNS, '').normalize('NFC'); // vowel signs lost, as a recogniser often does

// 1. words: verse marks are not spoken; spoken words keep the reader's own word index
assert.equal(isSpoken('॥'), false);
assert.equal(isSpoken('॥੧॥'), false);
assert.equal(isSpoken('ਸਚੁ'), true);
const marked = trackLines([{ gurmukhi: 'ਹੈ ਭੀ ਸਚੁ ਨਾਨਕ ਹੋਸੀ ਭੀ ਸਚੁ ॥੧॥' }])[0];
assert.equal(marked.words.length, 7);
assert.deepEqual(marked.at, [0, 1, 2, 3, 4, 5, 6]);
const headed = trackLines([{ gurmukhi: '॥ ਜਪੁ ॥' }])[0];
assert.deepEqual(headed.at, [1], 'the lit word index counts the ॥ in the reader');

// 2. folding and scoring: the same word spelt or heard a little differently still fits; other words do not
assert.equal(fold('ਸਚੁ'), fold('ਸਚੂ'), 'long and short vowel fold together');
assert.equal(skeleton('ਸਚੁ'), skeleton('ਸਚ'));
assert.equal(skeleton('ਨਾਨਕ'), 'ਨਨਕ');
assert.ok(score('ਸਚ', 'ਸਚੁ') >= MATCH_AT);
assert.ok(score('ਨਾਨਕ', 'ਨਾਨਕ') === 1);
assert.ok(score(sloppy('ਨਾਨਕ'), 'ਨਾਨਕ') >= MATCH_AT);
assert.ok(score('ਆਦਿ', 'ਸਚੁ') < MATCH_AT);
assert.ok(score('ਜਪੁ', 'ਨਾਨਕ') < MATCH_AT);
assert.equal(score('', 'ਸਚੁ'), 0);

// 3. a clean reading of the first lines lights each word in turn and moves on line by line
{
  let t = startAt(lines, 0);
  verses.slice(0, 4).forEach((v, i) => {
    const ws = say(v).split(' ');
    assert.equal(t.line, i, 'on line ' + i);
    ws.forEach((w, k) => {
      t = hear(lines, t, w, true);
      if (k < ws.length - 1) assert.equal(litWord(lines, t), lines[i].at[k], `line ${i} word ${k} is lit`);
    });
  });
  assert.equal(t.line, 4, 'four lines read, the fifth is next');
  assert.equal(t.finished, false);
}

// 4. growing partial results: the last word is not trusted until the next one arrives or the result is final
{
  const ws = say(verses[2]).split(' '); // two words: ਆਦਿ ਸਚੁ ਜੁਗਾਦਿ ਸਚੁ
  let t = startAt(lines, 2);
  t = hear(lines, t, ws[0], false);
  assert.equal(litWord(lines, t), -1, 'one word heard so far is still unsure');
  t = hear(lines, t, ws.slice(0, 2).join(' '), false);
  assert.equal(litWord(lines, t), lines[2].at[0], 'the first word is now sure');
  t = hear(lines, t, ws.slice(0, 2).join(' '), false); // the same partial again changes nothing
  assert.deepEqual(heardWords(lines, t), [lines[2].at[0]]);
  t = hear(lines, t, ws.join(' '), true);
  assert.equal(t.used, 0, 'a final result starts the next one afresh');
  assert.equal(t.line, 3, 'the whole line was heard');
  // a revised last word: first heard as something else, then corrected
  let u = startAt(lines, 2);
  u = hear(lines, u, ws[0] + ' ' + ws[1].slice(0, 1), false);
  u = hear(lines, u, ws.slice(0, 3).join(' '), false);
  assert.deepEqual(heardWords(lines, u), [0, 1], 'a changed last word did no harm');
}

// 5. a sloppy reading (vowel signs lost) is still followed
{
  let t = startAt(lines, 2);
  t = hear(lines, t, sloppy(say(verses[2])), true);
  assert.equal(t.line, 3);
}

// 6. a word missed: the later word is lit, the missed one is passed over, the line goes on
{
  const ws = say(verses[4]).split(' '); // ਸੋਚੈ ਸੋਚਿ ਨ ਹੋਵਈ ਜੇ ਸੋਚੀ ਲਖ ਵਾਰ
  let t = startAt(lines, 4);
  t = hear(lines, t, ws[0] + ' ' + ws[2] + ' ', true);
  assert.deepEqual(t.marks.slice(0, 3), [1, 2, 1]);
  assert.deepEqual(heardWords(lines, t), [0, 2]);
  assert.equal(t.line, 4);
}

// 7. the last word is not caught but the next line starts: the line is closed and the new one begins
{
  const ws = say(verses[4]).split(' ');
  const next = say(verses[5]).split(' ');
  let t = startAt(lines, 4);
  t = hear(lines, t, ws.slice(0, -1).join(' ') + ' ' + next[0], true);
  assert.equal(t.line, 5);
  assert.deepEqual(heardWords(lines, t), [0]);
}

// 8. other words and noise do not move it; after a run of them it says it is lost, and one good word ends that
{
  let t = startAt(lines, 4);
  t = hear(lines, t, 'ਠਠਠਠ', true);
  assert.equal(t.marks.every((m) => m === 0), true);
  for (let i = 0; i < LOST_AFTER; i++) t = hear(lines, t, 'ਡਡਡ', true);
  assert.equal(t.lost, true);
  t = hear(lines, t, say(verses[4]).split(' ')[0], true);
  assert.equal(t.lost, false);
  assert.equal(litWord(lines, t), 0);
}

// 9. restart and resume
{
  let t = startAt(lines, 0);
  t = hear(lines, t, say(verses[0]) + ' ' + say(verses[1]), true);
  assert.ok(t.line >= 2, 'moved on');
  const stopped = t.line;
  const back = resumeAt(lines, stopped);
  assert.equal(back.line, stopped, 'resume goes to the line left unfinished');
  assert.deepEqual(back.marks.map(() => 0), back.marks, 'its words start unlit');
  assert.equal(startAt(lines, 0).line, 0, 'restart is the first line');
  const part = hear(lines, back, say(verses[stopped]).split(' ')[0] + ' x', true);
  assert.notDeepEqual(part.marks, back.marks);
  assert.deepEqual(restartLine(lines, part).marks, back.marks, 'restart this line clears its words only');
  assert.equal(restartLine(lines, part).line, stopped);
  assert.equal(resumeAt(lines, null).line, 0);
  assert.equal(resumeAt(lines, 999).line, lines.length - 1, 'a saved line past the end is kept inside the text');
  assert.equal(startAt(lines, -4).line, 0);
  assert.equal(startAt(lines, NaN).line, 0);
}

// 10. the end: the last line completes the reading, and nothing is heard after that
{
  const few = trackLines(verses.slice(0, 2));
  let t = startAt(few, 0);
  t = hear(few, t, say(verses[0]) + ' ' + say(verses[1]), true);
  assert.equal(t.finished, true);
  assert.deepEqual(hear(few, t, 'ਸਚੁ', true), t);
}

// 11. nothing to read: no crash
{
  const none = trackLines([]);
  const t = startAt(none, 0);
  assert.equal(t.line, 0);
  assert.deepEqual(hear(none, t, 'ਸਚੁ', true), t);
  assert.equal(litWord(none, t), -1);
}

// 12. the saved place
assert.deepEqual(cleanSaved({ line: 3, at: 5 }, 10), { line: 3, at: 5 });
assert.deepEqual(cleanSaved('{"line":2}', 10), { line: 2, at: 0 });
assert.equal(cleanSaved({ line: 12 }, 10), null, 'the text is shorter than the saved line');
assert.equal(cleanSaved({ line: -1 }, 10), null);
assert.equal(cleanSaved('not json', 10), null);
assert.equal(cleanSaved(null, 10), null);

console.log('voice paath match: ok');
