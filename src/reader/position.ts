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

// Where a text opens: its saved place, an older build's raw offset, or the top. A text read to the end, or never opened,
// opens at the top: said outright, because the Guru Granth Sahib reader and the Amritvela routine swap one text for the
// next in the same scroll view, and a scroll view does not have to move back up by itself when its content changes.
export function openAt(saved: Position | undefined, legacyY: number | undefined, count: number): { verse: number; ratio: number } | { y: number } {
  if (saved && !saved.done) return { verse: Math.max(0, Math.min(saved.verse, count - 1)), ratio: saved.ratio };
  if (!saved && legacyY) return { y: legacyY };
  return { y: 0 };
}

// One auto-scroll tick: the next offset, and whether auto-scroll should stop. It stops at the end of the text, and also
// when the whole text already fits on the screen (once the text is laid out), where there is nothing to scroll.
export function autoScrollStep(y: number, speed: number, viewport: number, content: number, laidOut: boolean): { to: number; stop: boolean } {
  const max = content - viewport;
  const to = Math.min(y + speed, Math.max(0, max));
  return { to, stop: (max > 0 && to >= max) || (laidOut && viewport > 0 && content > 0 && max <= 0) };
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

const num = (v: unknown) => typeof v === 'number' && Number.isFinite(v);

// A saved position, or null if it is damaged. Used when loading saved reader state of any version.
export function cleanPosition(raw: unknown): Position | null {
  if (!raw || typeof raw !== 'object') return null;
  const p = raw as Record<string, unknown>;
  if (!num(p.verse) || (p.verse as number) < 0) return null;
  const pos: Position = {
    verse: Math.floor(p.verse as number),
    ratio: num(p.ratio) ? Math.min(1, Math.max(0, p.ratio as number)) : 0,
    y: num(p.y) ? Math.max(0, p.y as number) : 0,
    at: num(p.at) ? (p.at as number) : 0,
  };
  if (num(p.of) && (p.of as number) > 0) pos.of = Math.floor(p.of as number);
  if (p.done === true) pos.done = true;
  return pos;
}

// Saved positions and "read to the end" days, keeping only entries of the right shape.
export function cleanSaved(raw: unknown): { pos: Record<string, Position>; read: Record<string, string[]>; speed?: number } {
  const o = raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
  const pos: Record<string, Position> = {};
  if (o.pos && typeof o.pos === 'object') {
    for (const [k, v] of Object.entries(o.pos as Record<string, unknown>)) { const p = cleanPosition(v); if (p) pos[k] = p; }
  }
  const read: Record<string, string[]> = {};
  if (o.read && typeof o.read === 'object') {
    for (const [d, keys] of Object.entries(o.read as Record<string, unknown>)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(d) && Array.isArray(keys)) read[d] = keys.filter((k) => typeof k === 'string');
    }
  }
  return num(o.speed) && (o.speed as number) > 0 && (o.speed as number) <= 10 ? { pos, read, speed: o.speed as number } : { pos, read };
}
