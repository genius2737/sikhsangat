// Word-by-word highlighting for Library tracks (paath and kirtan). Pure helpers, no React, so they run under plain Node tests.
// The backend serves /api/library/track/:id/words: the Gurbani text from BaniDB in the order it is sung (kirtan lines repeat),
// with a start and end time per word. Words marked sung=false (low confidence, instrumental, verse numbers) are shown
// but never lit; a track without timings simply shows no text.

export type SyncWord = { w: string; start: number; end: number; sung: boolean };
export type SyncLine = { ang: number | null; line: number | null; words: SyncWord[]; start: number; end: number };
export type WordTimings = {
  id: string;
  text: string; // which bani or shabad, as the alignment job named it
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
  return { id, text: typeof r.bani_or_shabad === 'string' ? r.bani_or_shabad : '', lines, starts, at };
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
export function estimateTime(reported: number, reportedAt: number, now: number, playing: boolean): number {
  if (!playing) return reported;
  return reported + Math.min(MAX_EXTRAPOLATE, Math.max(0, (now - reportedAt) / 1000));
}
