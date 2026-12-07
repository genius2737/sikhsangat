// Practice recording, word accuracy (feat_practice_score, off by default). Pure, no React, tested by
// src/library/practiceScore.test.mjs.
//
// Word accuracy leads the score (WEIGHTS in singing.ts). It needs the words the singer actually sang, from a speech
// recogniser. None ships in the app: a recogniser is plugged in with setRecogniser(), and until one is, the words stay
// "not checked" and no overall score is given (singing.ts overallScore). This file only compares what was recognised
// with the shabad's own lines. The Gurbani text is read from the line timings as it is (BaniDB) and never changed: it is
// only normalised in a copy, for comparing.
//
// Pitch is small and optional: pitchOf() turns pitch readings (cents from the singer's own centre) into 0..100, or null
// when too few were heard. It is never required for a score.
import type { KirtanTimings } from './kirtansync';
import { occurrencesIn, overallScore, type Overall, type TimingResult } from './singing.ts';

// What a recogniser gives back for one take: the words it heard for each sung occurrence (index into tm.sequence).
export type Recognised = { occurrence: number; text: string }[];
export type Recogniser = (input: { uri: string; from: number; to: number; lang: 'pa' }) => Promise<Recognised | null>;

let recogniser: Recogniser | null = null;
export const setRecogniser = (r: Recogniser | null) => { recogniser = r; };
export const hasRecogniser = () => recogniser !== null;
export async function recognise(input: Parameters<Recogniser>[0]): Promise<Recognised | null> {
  if (!recogniser) return null;
  try { return await recogniser(input); } catch { return null; }
}

// A copy of a line for comparing only: no punctuation, verse numbers or vishraam marks, no zero-width marks.
// (। ॥ are the danda marks; ੦-੯ the Gurmukhi digits.)
export function wordsOf(text: string): string[] {
  return String(text || '')
    .normalize('NFC')
    .replace(/[​-‍﻿]/g, '')
    .replace(/[।॥|;,.:'"()\[\]{}\-–—0-9੦-੯]+/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

// Edit distance between two words (small: words are short).
function distance(a: string, b: string): number {
  const x = Array.from(a), y = Array.from(b);
  let prev = Array.from({ length: y.length + 1 }, (_, j) => j);
  for (let i = 1; i <= x.length; i++) {
    const cur = [i];
    for (let j = 1; j <= y.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[y.length];
}

// Recognisers slip on a matra or a letter: a long word within one edit counts as heard, a short one must be exact.
export const sameWord = (a: string, b: string) => a === b || (Array.from(a).length >= 4 && Array.from(b).length >= 4 && distance(a, b) <= 1);

export type LineWords = { occurrence: number; lineId: number; expected: number; matched: number; accuracy: number; missed: string[] };

// Order-keeping match of the heard words against the line's words (longest common run, so a word sung twice or an extra
// word does not shift the rest). Accuracy = matched / expected.
export function lineAccuracy(expected: string[], heard: string[]): { matched: number; missed: string[] } {
  const n = expected.length, m = heard.length;
  const dp = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
    dp[i][j] = sameWord(expected[i - 1], heard[j - 1]) ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
  }
  const hit = new Array<boolean>(n).fill(false);
  for (let i = n, j = m; i > 0 && j > 0;) {
    if (sameWord(expected[i - 1], heard[j - 1]) && dp[i][j] === dp[i - 1][j - 1] + 1) { hit[i - 1] = true; i--; j--; }
    else if (dp[i - 1][j] >= dp[i][j - 1]) i--;
    else j--;
  }
  return { matched: dp[n][m], missed: expected.filter((_, i) => !hit[i]) };
}

export type WordResult = { lines: LineWords[]; score: number | null };

// Word accuracy of a take, 0..100, over the sung occurrences inside [from, to]. An occurrence the recogniser gave
// nothing for counts as no words heard (0), not as skipped: it was part of the take. null when the take holds no line.
export function wordScore(tm: KirtanTimings, rec: Recognised, from: number, to: number): WordResult {
  const byOcc = new Map(rec.map((r) => [r.occurrence, r.text]));
  const lines: LineWords[] = [];
  for (const i of occurrencesIn(tm, from, to)) {
    const o = tm.sequence[i];
    const expected = wordsOf(tm.lines.get(o.lineId)?.gur ?? '');
    if (!expected.length) continue;
    const { matched, missed } = lineAccuracy(expected, wordsOf(byOcc.get(i) ?? ''));
    lines.push({ occurrence: i, lineId: o.lineId, expected: expected.length, matched, accuracy: +(matched / expected.length).toFixed(2), missed });
  }
  const total = lines.reduce((s, l) => s + l.expected, 0);
  const got = lines.reduce((s, l) => s + l.matched, 0);
  return { lines, score: total ? Math.round(100 * got / total) : null };
}

// Pitch, optional: how steady the singer stayed around their own centre. `cents` are readings against the singer's
// median (from the harmonium coach's pitch finder); fewer than MIN_PITCHES readings means "not heard", never a low mark.
export const MIN_PITCHES = 20;
export function pitchOf(cents: number[]): number | null {
  const c = cents.filter((v) => Number.isFinite(v));
  if (c.length < MIN_PITCHES) return null;
  return Math.round(100 * c.filter((v) => Math.abs(v) <= 100).length / c.length);
}

// The take's overall score: words lead, timing and pitch refine (singing.ts WEIGHTS, missing parts re-weighted).
export function practiceOverall(words: WordResult | null, timing: TimingResult, pitch: number | null): Overall {
  return overallScore({ words: words?.score ?? null, timing: timing.score, pitch });
}

// Plain feedback: how many lines were heard in full, and the first line with words missed.
export function wordFeedback(w: WordResult): string[] {
  if (!w.lines.length) return ['No sung line was inside this take, so the words were not checked.'];
  const bad = w.lines.filter((l) => l.accuracy < 1);
  if (!bad.length) return [`All the words of ${w.lines.length} line${w.lines.length === 1 ? '' : 's'} were heard.`];
  return [
    `Words heard in full in ${w.lines.length - bad.length} of ${w.lines.length} lines.`,
    `Practise line ${bad[0].occurrence + 1} again: not heard: ${bad[0].missed.slice(0, 4).join(' ')}.`,
  ];
}
