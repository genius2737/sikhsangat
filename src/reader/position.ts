// Pure helpers for the reader's resume position. No React Native imports, so scripts/test-reader.mjs can run them in Node.

// Where the reader stopped. `verse` is the index of the verse at the top of the screen and `ratio` how far into
// that verse (0..1), so the spot survives a text size or toggle change. `y` is the raw offset, used only as a fallback.
// `of` is the bani's verse count when saved, for the progress shown in lists. `done` means the end was reached.
export type Position = { verse: number; ratio: number; y: number; at: number; of?: number; done?: boolean };

// Layout of each verse in the scroll content: top y and height.
export type VerseBox = { y: number; h: number };

// Local calendar date (yyyy-mm-dd). The day changes at local midnight, not UTC midnight.
export function localDay(ms = Date.now()): string {
  const d = new Date(ms);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

// The verse at scroll offset `y`, and how far into it. Boxes are in content order; missing entries are skipped.
export function positionAt(boxes: (VerseBox | undefined)[], y: number): { verse: number; ratio: number } {
  let verse = -1;
  for (let i = 0; i < boxes.length; i++) {
    const b = boxes[i];
    if (!b) continue;
    if (b.y <= y) verse = i;
    else break;
  }
  if (verse < 0) return { verse: 0, ratio: 0 };
  const b = boxes[verse]!;
  const ratio = b.h > 0 ? Math.min(1, Math.max(0, (y - b.y) / b.h)) : 0;
  return { verse, ratio };
}

// The scroll offset for a saved position, or null while that verse hasn't been laid out yet.
export function offsetFor(boxes: (VerseBox | undefined)[], pos: Pick<Position, 'verse' | 'ratio'>): number | null {
  const b = boxes[pos.verse];
  if (!b) return null;
  return Math.max(0, Math.round(b.y + pos.ratio * b.h));
}

// True when the bottom of the screen is within `slack` px of the end of the content.
export function atEnd(y: number, viewport: number, content: number, slack = 80): boolean {
  return content > 0 && viewport > 0 && y + viewport >= content - slack;
}

// Fraction of the bani read so far, 0..1.
export function fraction(pos: Position | undefined): number {
  if (!pos) return 0;
  if (pos.done) return 1;
  if (!pos.of || pos.of <= 0) return 0;
  return Math.min(1, Math.max(0, (pos.verse + pos.ratio) / pos.of));
}

// Keep only the most recent `keep` days of "read today" entries.
export function pruneDays(days: Record<string, string[]>, keep = 60): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const d of Object.keys(days).sort().slice(-keep)) out[d] = days[d];
  return out;
}
