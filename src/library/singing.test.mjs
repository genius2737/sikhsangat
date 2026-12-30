// Tests for sing-along takes and their score (src/library/singing.ts). Run: npm run test:singing
// Timings are made up; no Gurbani.
import assert from 'node:assert/strict';
import * as S from './singing.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log(`ok  : ${name}`); };
const tm = { id: 't', text: 'x', lines: new Map(), sequence: [
  { lineId: 1, start: 2, end: 6 }, { lineId: 2, start: 8, end: 12 }, { lineId: 1, start: 14, end: 18 }, { lineId: 3, start: 30, end: 34 },
] };
// Samples every 0.2 s from a to b at a level.
const run = (a, b, db) => { const out = []; for (let t = a; t < b - 1e-9; t += 0.2) out.push({ t: +t.toFixed(2), db }); return out; };

test('the track heard in the microphone (loud between lines too): no timing score, and the feedback says why', () => {
  const leaky = run(0, 20, -25);
  const r = S.timingOf(tm, leaky, 0, 20);
  assert.equal(r.leak, true);
  assert.equal(r.score, null);
  assert.match(S.feedbackOf(r)[0], /headphones/);
  // Singing that only spills a little past the lines is not a leak.
  const sang = [...run(0, 2, -70), ...run(2, 6.6, -20), ...run(6.6, 8, -70), ...run(8, 12.6, -20), ...run(12.6, 14, -70), ...run(14, 18.6, -20), ...run(18.6, 20, -70)];
  assert.equal(S.timingOf(tm, sang, 0, 20).leak, false);
  // Harmonium played along: sound between the lines is the singer's own, never called the track.
  assert.equal(S.timingOf(tm, leaky, 0, 20, { harmonium: true }).leak, false);
  // A short gap (under 5 s between lines) is too little to tell.
  assert.equal(S.timingOf(tm, run(2, 7, -25), 2, 7).leak, false);
});

test('occurrences inside a take: those overlapping it, repeats counted once each', () => {
  assert.deepEqual(S.occurrencesIn(tm, 0, 20), [0, 1, 2]);
  assert.deepEqual(S.occurrencesIn(tm, 5, 9), [0, 1]);
  assert.deepEqual(S.occurrencesIn(tm, 19, 29), []);
});

test('singing through every line scores high; silence scores low; noise below the voice level is silence', () => {
  const sang = [...run(0, 2, -70), ...run(2, 6, -20), ...run(6, 8, -70), ...run(8, 12, -25), ...run(12, 14, -70), ...run(14, 18, -22), ...run(18, 20, -70)];
  const r = S.timingOf(tm, sang, 0, 20);
  assert.equal(r.sungLines, 3);
  assert.equal(r.totalLines, 3);
  assert.equal(r.offShare, 0);
  assert.equal(r.score, 100);
  const quiet = S.timingOf(tm, run(0, 20, S.VOICE_DB - 1), 0, 20);
  assert.equal(quiet.sungLines, 0);
  assert.equal(quiet.score, 15, 'only the "not singing off the lines" part');
});

test('singing in the wrong places: lines missed and the off-line share counted', () => {
  const r = S.timingOf(tm, [...run(0, 2, -20), ...run(2, 6, -20), ...run(6, 8, -20), ...run(8, 20, -70)], 0, 20);
  assert.equal(r.sungLines, 1);
  assert.equal(r.offShare, 0.5, 'voice in 2 of the 4 stretches between lines');
  assert.equal(r.lines[1].sung, false);
  const fb = S.feedbackOf(r);
  assert.match(fb[0], /1 of 3 lines/);
  assert.match(fb[1], /Practise again from 0:08/);
});

test('a take with no sung line gives no timing score and says why', () => {
  const r = S.timingOf(tm, run(19, 29, -20), 19, 29);
  assert.equal(r.score, null);
  assert.match(S.feedbackOf(r)[0], /No sung line/);
});

test('the overall score is led by the words: none without them, words weigh most', () => {
  const none = S.overallScore({ words: null, timing: 100, pitch: 100 });
  assert.equal(none.score, null);
  assert.match(none.why, /words were not checked/);
  assert.ok(S.WEIGHTS.words > S.WEIGHTS.timing + S.WEIGHTS.pitch);
  // Perfect timing and pitch cannot lift wrong words above a half.
  assert.ok(S.overallScore({ words: 20, timing: 100, pitch: 100 }).score < 50);
  // Right words with poor timing still pass well.
  assert.ok(S.overallScore({ words: 100, timing: 0, pitch: 0 }).score >= 70);
  // Missing pitch: re-weighted over words and timing.
  assert.equal(S.overallScore({ words: 90, timing: 60, pitch: null }).score, Math.round((0.7 * 90 + 0.2 * 60) / 0.9));
});

test('the exported file is named with the app first, safe characters only', () => {
  const at = new Date(2026, 10, 28);
  assert.equal(S.takeFileName('Mere Man / Japo: "Naam"', at, 'm4a'), 'Sangat Saathi practice - Mere Man Japo Naam - 2026-11-28.m4a');
  assert.equal(S.takeFileName('', at, '.webm'), 'Sangat Saathi practice - Kirtan - 2026-11-28.webm');
  assert.equal(S.takeFileName('ਕੀਰਤਨ', at, 'm4a'), 'Sangat Saathi practice - Kirtan - 2026-11-28.m4a');
});

test('volume steps stay between 0 and 1', () => {
  assert.equal(S.stepVolume(1, 1), 1);
  assert.equal(S.stepVolume(0, -1), 0);
  assert.equal(S.stepVolume(0.5, 1), 0.75);
  assert.equal(S.stepVolume(0.33, -1), 0.25, 'an odd value goes to the next step in that direction');
  assert.equal(S.stepVolume(0.8, -1), 0.75, 'the harmonium starts at 80%: Quieter gave 25%');
  assert.equal(S.stepVolume(0.8, 1), 1, 'and Louder made it softer');
});

console.log(`\n${n} singing tests passed`);
