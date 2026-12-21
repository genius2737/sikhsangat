// Word-by-word highlighting for Library tracks (paath and kirtan). Pure helpers, no React, so they run under plain Node tests.
// The backend serves /api/library/track/:id/words: the Gurbani text from BaniDB in the order it is sung (kirtan lines repeat),
// with a start and end time per word. Words marked sung=false (low confidence, instrumental, verse numbers) are shown
// but never lit; a track without timings simply shows no text.

export type SyncWord = { w: string; start: number; end: number; sung: boolean };
export type SyncLine = { ang: number | null; line: number | null; words: SyncWord[]; start: number; end: number };
// What the automatic checks found (scripts/timing): words in time, only lines in time, or not checked at all
// (every older file). None of it was checked by ear.
export type Tier = 'verified-word' | 'line-level' | 'unverified';
export const tierOf = (v: unknown): Tier => (v === 'verified-word' || v === 'line-level' ? v : 'unverified');
export const TIER_NOTE: Record<Tier, string> = {
  'verified-word': 'Word timing passed automatic checks (not checked by ear).',
  'line-level': 'Line timing only: the words could not be checked one by one.',
  unverified: 'Highlighting is not verified for this recording and may drift.', // developer note: shown with ?debug=1 only (src/debug.ts)
};

export type WordTimings = {
  id: string;
  tier: Tier;
  text: string; // which bani or shabad, as the alignment job named it
  verified: boolean; // the file says the timing was checked by ear; absent means not verified
  lines: SyncLine[];
  starts: number[]; // start of every sung word, in order (for the search in currentWord)
  at: [number, number][]; // [line, word] of every sung word, same order
};
export type WordState = 'past' | 'current' | 'next';

// A sung word stays lit through a pause shorter than this before the next word (no flicker between words);
// after a longer pause (music, alaap) nothing is lit until singing starts again.
export const HOLD_SECONDS = 1.2;
// Between two player updates the time is estimated from the clock, never more than this far ahead.
export const MAX_EXTRAPOLATE = 1;
const MAX_LINES = 5000;
const MAX_WORDS = 50000;

const fin = (v: unknown): v is number => typeof v === 'number' && isFinite(v);
const int = (v: unknown) => (typeof v === 'number' && Number.isInteger(v) ? v : null);

// Checks the backend's answer again, so an old or bad file can never crash the player. Sung words must run forwards
// in time; one that doesn't is shown but not lit. Returns null when there is nothing to light.
export function parseWords(raw: unknown, id: string): WordTimings | null {
  const r: any = raw && typeof raw === 'object' ? raw : null;
  if (!r || r.id !== id || !Array.isArray(r.sequence)) return null;
  const lines: SyncLine[] = [];
  const starts: number[] = [];
  const at: [number, number][] = [];
  let last = 0, count = 0;
  for (const l of r.sequence.slice(0, MAX_LINES)) {
    if (!l || !Array.isArray(l.words)) continue;
    const words: SyncWord[] = [];
    for (const x of l.words) {
      if (!x || typeof x.w !== 'string' || !x.w.trim() || !fin(x.start) || !fin(x.end) || ++count > MAX_WORDS) continue;
      const start = Math.max(0, x.start), end = Math.max(start, x.end);
      const sung = x.sung === true && start >= last - 0.05;
      if (sung) { starts.push(start); at.push([lines.length, words.length]); last = end; }
      words.push({ w: x.w, start, end, sung });
    }
    if (!words.length) continue;
    lines.push({ ang: int(l.ang), line: int(l.line), words, start: words[0].start, end: Math.max(...words.map((w) => w.end)) });
  }
  if (!starts.length) return null;
  return { id, tier: tierOf(r.tier), text: typeof r.bani_or_shabad === 'string' ? r.bani_or_shabad : '', verified: r.verified === true, lines, starts, at };
}

// The copy saved with an offline track is read as text and checked exactly like the server's answer (null if it is
// damaged, belongs to another track or has nothing to light).
export function parseSavedWords(text: string, id: string): WordTimings | null {
  try { return parseWords(JSON.parse(text), id); } catch { return null; }
}

// Index (into starts/at) of the last sung word that began at or before t, or -1.
function lastStarted(starts: number[], t: number) {
  let lo = 0, hi = starts.length - 1, ans = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (starts[mid] <= t) { ans = mid; lo = mid + 1; } else hi = mid - 1;
  }
  return ans;
}

// The word being sung at time t as [line, word], or null between lines, before the first word and after the last.
export function currentWord(tm: WordTimings, t: number): [number, number] | null {
  const k = lastStarted(tm.starts, t);
  if (k < 0) return null;
  const [li, wi] = tm.at[k];
  const w = tm.lines[li].words[wi];
  const nextStart = k + 1 < tm.starts.length ? tm.starts[k + 1] : Infinity;
  if (t < w.end) return tm.at[k];
  // In a short pause the word stays lit until the next one starts.
  return t < w.end + HOLD_SECONDS && nextStart - w.end < HOLD_SECONDS ? tm.at[k] : null;
}

// The line to keep in view: the one being sung, or else the last line that has started (or the first line).
export function focusLine(tm: WordTimings, t: number): number {
  const k = lastStarted(tm.starts, t);
  return k < 0 ? 0 : tm.at[k][0];
}

// Colour of one word: gold while sung, maroon once its time has passed, white before. Words that are not sung are
// never 'current'; they turn past with the words around them.
export function wordState(w: SyncWord, t: number, isCurrent: boolean): WordState {
  if (isCurrent && w.sung) return 'current';
  return w.start <= t ? 'past' : 'next';
}

// Whole lines that are entirely before or after t don't need per-word work (and don't re-render as time moves).
export function lineState(l: SyncLine, t: number, isFocus: boolean): 'past' | 'next' | 'active' {
  if (isFocus) return 'active';
  if (t < l.start) return 'next';
  return l.end <= t ? 'past' : 'active';
}

// Playback time between the player's updates (it reports every 500 ms): the last reported position plus the clock
// time since, capped, and only while playing. A seek moves the reported position, so the estimate follows at once.
// rate: the playback speed (practice speed, feat_sing_slow), so the clock between updates runs as slowly as the track.
export function estimateTime(reported: number, reportedAt: number, now: number, playing: boolean, rate = 1): number {
  if (!playing) return reported;
  const r = rate > 0 && rate <= 2 ? rate : 1;
  return reported + Math.min(MAX_EXTRAPOLATE, Math.max(0, ((now - reportedAt) / 1000) * r));
}

// ---------- the Bani reader ----------
// The reader shows BaniDB verses; a track's timings follow the same bani line by line. Each verse is matched to one
// timings line, in order: same words (so word i of the verse is word i of the line) and, where both sides know them,
// the same ang and line number. A verse that can't be matched that way is never lit, and the next verses still can be.
//
// Dasam Granth banis are different: BaniDB gives their lines the Dasam Granth page as ang and its own running counter
// as line (page 1, line 74212 in Jaap Sahib), and some lines have neither. Those numbers say nothing about the SGGS, so
// for them the verses are matched by word order alone, still word for word. In Rehras Sahib, which has both, the ang
// and line are tried first and word order is the fallback only inside its Dasam Granth part (Benti Chaupai).

export type ReaderVerse = { gurmukhi: string; ang?: number | null; line?: number | null };
export type VerseMatch = {
  verseOf: number[]; // timings line -> reader verse, -1 when that line matched no verse
  focusOf: number[]; // timings line -> verse to keep in view: its own, else the last matched verse before it (or -1)
  matched: number; // how many verses matched
};

// Lines the matcher may skip in the timings (a repeat, a line the reader leaves out) before giving up on a verse.
export const MATCH_LOOKAHEAD = 4;
// How far back a repeated line looks for the first time it was said.
export const REPEAT_LOOKBACK = 12;

// BaniDB bani ids (GET /v2/banis): Jaap Sahib, Tav Prasad Savaiye (Sravag Sudh, Deenan Kee) and Benti Chaupai Sahib
// are all Dasam Granth; Rehras Sahib mixes SGGS and Dasam Granth lines.
export const DASAM_BANIS: ReadonlySet<number> = new Set([4, 6, 7, 9]);
export const MIXED_BANIS: ReadonlySet<number> = new Set([21]);

// An SGGS place: Ang 1 to 1430 and a line on that Ang (BaniDB numbers them from 1, never past 19 or so). Dasam Granth
// lines fail this (their line is a counter in the tens of thousands), so their page is never shown as an Ang.
export const LAST_SGGS_ANG = 1430;
const MAX_SGGS_LINE = 30;
const isInt = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v);
export const isSggsPlace = (ang: unknown, line: unknown) =>
  isInt(ang) && isInt(line) && ang >= 1 && ang <= LAST_SGGS_ANG && line >= 1 && line <= MAX_SGGS_LINE;
// The Ang to show for a verse, or null when it has no SGGS place (Dasam Granth lines, lines without numbers).
export const sggsAng = (v: ReaderVerse) => (isSggsPlace(v.ang, v.line) ? (v.ang as number) : null);
const isDasamPlace = (v: ReaderVerse) => isInt(v.ang) && isInt(v.line) && !isSggsPlace(v.ang, v.line);
const hasPlace = (v: ReaderVerse) => isInt(v.ang) && isInt(v.line);

// Which verses may be matched by word order alone. In a mixed bani that is the Dasam Granth stretch: verses with Dasam
// numbers, and verses without numbers whose nearest numbered neighbour (before or after) is a Dasam line.
export function orderOnly(verses: ReaderVerse[], baniId?: number | null): boolean[] {
  if (baniId != null && DASAM_BANIS.has(baniId)) return verses.map(() => true);
  if (baniId == null || !MIXED_BANIS.has(baniId)) return verses.map(() => false);
  const near = (from: number, step: number) => {
    for (let i = from; i >= 0 && i < verses.length; i += step) if (hasPlace(verses[i])) return isDasamPlace(verses[i]);
    return false;
  };
  return verses.map((v, i) => (hasPlace(v) ? isDasamPlace(v) : near(i - 1, -1) || near(i + 1, 1)));
}

// Words as BaniDB writes them: split on spaces, Unicode-normalised, invisible joiners removed.
export const verseWords = (s: string) => String(s || '').normalize('NFC').replace(/[​-‍﻿]/g, '').split(/\s+/).filter(Boolean);

const samePlace = (a: number | null | undefined, b: number | null | undefined) => a == null || b == null || a === b;

// baniId picks the Dasam Granth path above; without it every verse needs its ang and line to agree (as for the SGGS).
export function matchVerses(tm: WordTimings, verses: ReaderVerse[], baniId?: number | null): VerseMatch {
  const lineWords = tm.lines.map((l) => l.words.map((w) => verseWords(w.w).join('')));
  const verseOf = tm.lines.map(() => -1);
  const byOrder = orderOnly(verses, baniId);
  const pureDasam = baniId != null && DASAM_BANIS.has(baniId);
  let next = 0, matched = 0;
  verses.forEach((v, vi) => {
    const ws = verseWords(v.gurmukhi);
    if (!ws.length) return;
    const window: number[] = [];
    for (let j = next; j < Math.min(tm.lines.length, next + MATCH_LOOKAHEAD); j++) {
      const lw = lineWords[j];
      if (lw.length === ws.length && lw.every((w, k) => w === ws[k])) window.push(j);
    }
    // Same words: first where the ang and line agree too (never in a pure Dasam bani, whose numbers aren't checked),
    // else, where word order alone is allowed, the first such line.
    const placed = pureDasam ? undefined : window.find((j) => samePlace(v.ang, tm.lines[j].ang) && samePlace(v.line, tm.lines[j].line));
    const j = placed ?? (byOrder[vi] ? window[0] : undefined);
    if (j == null) return;
    verseOf[j] = vi; next = j + 1; matched++;
  });
  tm.lines.forEach((l, j) => {
    if (verseOf[j] >= 0) return;
    for (let i = j - 1; i >= Math.max(0, j - REPEAT_LOOKBACK); i--) {
      if (verseOf[i] >= 0 && l.ang === tm.lines[i].ang && l.line === tm.lines[i].line && lineWords[i].join(' ') === lineWords[j].join(' ')) { verseOf[j] = verseOf[i]; break; }
    }
  });
  let last = -1;
  const focusOf = verseOf.map((v) => (last = v >= 0 ? v : last));
  return { verseOf, focusOf, matched };
}

// The reader's lit word at time t: [verse, word index in verseWords(verse.gurmukhi)], or null.
export function readerWord(tm: WordTimings, m: VerseMatch, t: number): [number, number] | null {
  if (tm.tier === 'line-level') return null; // only the line is known: see readerLine
  const cur = currentWord(tm, t);
  if (!cur) return null;
  const v = m.verseOf[cur[0]];
  return v >= 0 ? [v, cur[1]] : null;
}

// Line-level timings: the verse being sung, lit whole, or -1.
export function readerLine(tm: WordTimings, m: VerseMatch, t: number): number {
  if (tm.tier !== 'line-level') return -1;
  const cur = currentWord(tm, t);
  return cur ? m.verseOf[cur[0]] : -1;
}

// Start time (seconds) of the first sung line matched to a verse, or null: no timing, no seeking.
export function timeOfVerse(tm: WordTimings, m: VerseMatch, verse: number): number | null {
  const j = m.verseOf.indexOf(verse);
  return j >= 0 ? tm.lines[j].start : null;
}

// The verse to keep in view while playing (-1 before the first matched line).
export const readerFocus = (tm: WordTimings, m: VerseMatch, t: number) => m.focusOf[focusLine(tm, t)] ?? -1;
