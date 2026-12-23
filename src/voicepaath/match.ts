// Voice Paath (feat_voice_paath): the person reads aloud and each word of the current line lights up as it is matched.
// Pure rules, no React and no native modules, so Node tests run them. The Gurbani lines come from BaniDB through the
// reader and are only read here, never changed. What the person says arrives as text from a speech recogniser
// (src/voicepaath/recognizer.ts); this file decides which word of which line that text is, and nothing else.

// ---------- words ----------
const NFC = (s: string) => String(s || '').normalize('NFC').replace(/[​-‍﻿]/g, '');
export const wordsOf = (s: string): string[] => NFC(s).split(/\s+/).filter(Boolean); // same split as the reader's verseWords
const LETTER = /[ਅ-ਹਖ਼-ਫ਼]/; // Gurmukhi letters (and the independent vowels)
// A token of the line that is spoken: it has at least one letter. Verse marks and numbers such as ॥੧॥ are not.
export const isSpoken = (w: string) => LETTER.test(w);

// One word reduced for comparing: nukta, bindi, tippi, addak and visarga dropped (a recogniser rarely agrees with the
// page on these), vowel signs folded in pairs (the long and short sound of one vowel), the vowel carriers dropped.
export function fold(w: string): string {
  return NFC(w).normalize('NFD')
    .replace(/[਼ਁਂਃੰੱ੍]/g, '')
    .replace(/[ਿੀ]/g, 'i').replace(/[ੁੂ]/g, 'u').replace(/[ੇੈ]/g, 'e').replace(/[ੋੌ]/g, 'o').replace(/ਾ/g, 'a')
    .replace(/[^ਅ-ਹioaeuਖ਼-ਫ਼]/g, '');
}
// Only the consonants: the part of a word a recogniser gets right most often.
export function skeleton(w: string): string { return fold(w).replace(/[ioaeuਅੲੳ]/g, ''); }

function distance(a: string, b: string): number {
  if (a === b) return 0;
  const A = [...a], B = [...b];
  let prev = Array.from({ length: B.length + 1 }, (_, j) => j);
  for (let i = 1; i <= A.length; i++) {
    const cur = [i];
    for (let j = 1; j <= B.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (A[i - 1] === B[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[B.length];
}
const likeness = (a: string, b: string) => (a || b ? 1 - distance(a, b) / Math.max([...a].length, [...b].length) : 0);

// How well a heard word fits an expected one, 0..1.
export function score(heard: string, expected: string): number {
  const h = fold(heard), e = fold(expected);
  if (!h || !e) return 0;
  const full = likeness(h, e);
  const sh = skeleton(heard), se = skeleton(expected);
  const bone = sh && se ? likeness(sh, se) * (sh === se && [...se].length >= 2 ? 0.95 : 0.8) : 0;
  return Math.max(full, bone);
}
export const MATCH_AT = 0.7; // a heard word counts as the expected one at or above this
export const LOOKAHEAD = 3; // a word may be missed or skipped: the next few are looked at too
export const LOST_AFTER = 8; // this many unmatched words in a row: the person may be somewhere else

// ---------- the lines ----------
// One line as the tracker sees it: its spoken words, each with its place in the reader's own word list for that line
// (the index the reader lights), so a verse mark in the text never throws the count off.
export type TrackLine = { words: string[]; at: number[] };
export function trackLines(verses: { gurmukhi: string }[]): TrackLine[] {
  return verses.map((v) => {
    const all = wordsOf(v.gurmukhi), words: string[] = [], at: number[] = [];
    all.forEach((w, i) => { if (isSpoken(w)) { words.push(w); at.push(i); } });
    return { words, at };
  });
}

// ---------- the tracker ----------
// marks: 0 not yet, 1 heard, 2 passed over (not heard, but a later word was).
export type Mark = 0 | 1 | 2;
export type Tracker = {
  line: number; // the line being read
  marks: Mark[]; // one per spoken word of that line
  used: number; // words of the running transcript already taken in (a partial result grows)
  misses: number; // unmatched words in a row
  lost: boolean;
  finished: boolean; // the last line was completed
};
const fresh = (lines: TrackLine[], line: number): Tracker => ({
  line, marks: new Array(lines[line]?.words.length ?? 0).fill(0), used: 0, misses: 0, lost: false, finished: false,
});

// Start (or restart) at a line; clamped to the text. Restarting is startAt(lines, 0).
export function startAt(lines: TrackLine[], line = 0): Tracker {
  const n = lines.length;
  return fresh(lines, n ? Math.min(Math.max(0, Math.floor(Number.isFinite(line) ? line : 0)), n - 1) : 0);
}
// Read this line again from its first word.
export const restartLine = (lines: TrackLine[], t: Tracker): Tracker => fresh(lines, t.line);
// Where reading goes on after a pause: the line left unfinished.
export const resumeAt = (lines: TrackLine[], saved: number | null | undefined): Tracker => startAt(lines, typeof saved === 'number' ? saved : 0);

// The index (in the reader's word list of the line) of the word to light now: the last one heard, or -1.
export function litWord(lines: TrackLine[], t: Tracker): number {
  const l = lines[t.line];
  if (!l) return -1;
  for (let i = t.marks.length - 1; i >= 0; i--) if (t.marks[i] === 1) return l.at[i];
  return -1;
}
// The reader's word indexes lit so far in the current line (every heard word stays lit, a passed-over one does not).
export const heardWords = (lines: TrackLine[], t: Tracker): number[] => (lines[t.line]?.at ?? []).filter((_, i) => t.marks[i] === 1);

function nextOpen(marks: Mark[]) { const i = marks.indexOf(0); return i < 0 ? marks.length : i; }
function best(heard: string, words: string[], from: number, upto: number): number {
  let at = -1, top = 0;
  for (let j = from; j < Math.min(words.length, upto); j++) {
    const s = score(heard, words[j]);
    // The earliest fit wins unless a later word is clearly better: a weak match never jumps ahead.
    if (s >= MATCH_AT && (at < 0 || s > top + 0.1)) { top = s; at = j; }
  }
  return at;
}

// One heard word. Looks for it among the next few words of the line; when the line is nearly done it may also be the
// start of the next line (the last word was not caught).
export function hearWord(lines: TrackLine[], t: Tracker, heard: string): Tracker {
  if (t.finished || !lines[t.line] || !isSpoken(heard)) return t;
  const L = lines[t.line];
  const p = nextOpen(t.marks);
  const j = best(heard, L.words, p, p + LOOKAHEAD);
  if (j >= 0) {
    const marks = t.marks.slice();
    for (let k = p; k < j; k++) marks[k] = 2;
    marks[j] = 1;
    return afterMatch(lines, { ...t, marks, misses: 0, lost: false });
  }
  const next = lines[t.line + 1];
  if (next && L.words.length - p <= 2) {
    const k = best(heard, next.words, 0, 2);
    if (k >= 0) {
      const moved = fresh(lines, t.line + 1);
      const m2 = moved.marks.slice();
      for (let q = 0; q < k; q++) m2[q] = 2;
      m2[k] = 1;
      return afterMatch(lines, { ...moved, marks: m2, used: t.used });
    }
  }
  const misses = t.misses + 1;
  return { ...t, misses, lost: misses >= LOST_AFTER };
}
// A line whose words are all taken in moves on to the next; the last line ends the reading.
function afterMatch(lines: TrackLine[], t: Tracker): Tracker {
  if (nextOpen(t.marks) < t.marks.length) return t;
  if (t.line >= lines.length - 1) return { ...t, finished: true };
  return { ...fresh(lines, t.line + 1), used: t.used };
}

// What the recogniser sends: the running text of what was said in one go. A partial result keeps growing and may change
// its last word, so only the words before the last one are taken in; the final result takes them all and starts afresh.
export function hear(lines: TrackLine[], t: Tracker, transcript: string, final: boolean): Tracker {
  const words = wordsOf(transcript);
  const upto = final ? words.length : Math.max(0, words.length - 1);
  let cur = t;
  for (let i = cur.used; i < upto; i++) cur = hearWord(lines, cur, words[i]);
  return { ...cur, used: final ? 0 : Math.max(cur.used, upto) };
}

// ---------- the saved place ----------
// Where the person stopped, per reader id, kept on the phone only (src/voicepaath/store.ts). The line, never the words.
export type Saved = { line: number; at: number };
export function cleanSaved(raw: unknown, lineCount: number): Saved | null {
  let v: any = raw;
  if (typeof raw === 'string') { try { v = JSON.parse(raw); } catch { return null; } }
  if (!v || typeof v !== 'object' || typeof v.line !== 'number' || !Number.isFinite(v.line) || v.line < 0) return null;
  if (lineCount > 0 && v.line >= lineCount) return null; // the text has changed since: start from the top instead
  return { line: Math.floor(v.line), at: typeof v.at === 'number' && Number.isFinite(v.at) ? v.at : 0 };
}
