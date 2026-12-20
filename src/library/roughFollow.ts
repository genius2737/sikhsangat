// Following a recording that has no word timings (feat_bani_audio_fix: Jaap Sahib, Rehras Sahib and other banis the
// Library has only by title). Pure, so it runs under plain Node tests (src/library/roughFollow.test.mjs).
//
// Without timings the reader cannot light the word being read. It can still keep the right part of the bani on screen:
// a reciter reads at a fairly even pace, so how far the recording has played is close to how far through the text the
// reading is, counted in letters (a long line takes longer than a short one). The reader only scrolls by this estimate;
// it never lights a line as "being read", because the estimate can be a line or two out (an opening Fateh, a pause).
// A tap on a line moves the recording to that line's estimated place, as it does with timed recordings.

// Letters of a line that take reading time: Gurmukhi letters and vowel signs, not spaces, numbers or the ॥ marks.
const READ = /[\u0A01-\u0A65\u0A70-\u0A75a-zA-Z]/g;
export const weightOf = (line: string) => Math.max(1, (String(line || '').match(READ) || []).length);

// Where each line starts, as a share of the whole text (0 for the first line), plus 1 at the end.
export function lineStarts(lines: string[]): number[] {
  const w = lines.map(weightOf);
  const total = w.reduce((a, b) => a + b, 0) || 1;
  const out: number[] = [0];
  let run = 0;
  for (const x of w) { run += x; out.push(run / total); }
  return out;
}

// The line being read at `time` of a recording `duration` seconds long; -1 when it cannot be told.
export function roughLine(starts: number[], time: number, duration: number): number {
  const n = starts.length - 1;
  if (n <= 0 || !(duration > 0) || !(time >= 0)) return -1;
  const f = Math.min(1, time / duration);
  if (f >= 1) return n - 1;
  let lo = 0, hi = n - 1;
  while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (starts[mid] <= f) lo = mid; else hi = mid - 1; }
  return lo;
}

// Where line `i` starts in the recording, in seconds; null when it cannot be told.
export function roughTime(starts: number[], i: number, duration: number): number | null {
  const n = starts.length - 1;
  if (n <= 0 || !(duration > 0) || i < 0 || i >= n) return null;
  return starts[i] * duration;
}
