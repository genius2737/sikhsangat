// Line-by-line karaoke for kirtan and shabad tracks in the Library. Pure helpers, no React, so they run under plain
// Node tests (src/library/kirtansync.test.mjs). The backend serves /api/library/track/:id/lines for tracks the kirtan
// batch graded A or B: the shabad's lines (Gurmukhi from BaniDB, our own SGGS text) and every sung occurrence of a
// line with its start and end. The player shows the line being sung, large and lit, and the next one smaller.
// A track without such a file plays as before, with no text.

export type KirtanLine = { id: number; ang: number | null; line: number | null; gur: string };
export type KirtanOccurrence = { lineId: number; start: number; end: number };
export type KirtanTimings = {
  id: string;
  text: string; // which shabad, as the batch named it
  lines: Map<number, KirtanLine>;
  sequence: KirtanOccurrence[]; // in time order, never overlapping
};
export type KirtanView = {
  current: number; // index into sequence of the line to show large (-1: nothing sung yet)
  lit: boolean; // that line is being sung now (false between lines: music, alaap)
  next: number; // index of the line after it (-1: none)
};

// A line stays lit through a short pause before the next one; after a longer one (music) it dims.
export const LINE_HOLD_SECONDS = 1.5;
// Text size of the large line in the player (points); the next line is shown at NEXT_SCALE of it.
export const KIRTAN_SIZES = [20, 24, 28, 32, 38] as const;
export const DEFAULT_KIRTAN_SIZE = 28;
export const NEXT_SCALE = 0.68;
const MAX_LINES = 600;
const MAX_SEQUENCE = 5000;

const fin = (v: unknown): v is number => typeof v === 'number' && isFinite(v);
const int = (v: unknown) => (typeof v === 'number' && Number.isInteger(v) ? v : null);

// Checks the backend's answer again so an old or bad file can never crash the player. An occurrence that names an
// unknown line, has no length or goes back in time is dropped. Returns null when nothing is left to show.
export function parseKirtanLines(raw: unknown, id: string): KirtanTimings | null {
  const r: any = raw && typeof raw === 'object' ? raw : null;
  if (!r || r.id !== id || r.kind !== 'kirtan' || !Array.isArray(r.lines) || !Array.isArray(r.sequence)) return null;
  if (r.grade !== 'A' && r.grade !== 'B') return null;
  const lines = new Map<number, KirtanLine>();
  for (const l of r.lines.slice(0, MAX_LINES)) {
    if (!l || !Number.isInteger(l.id) || typeof l.gur !== 'string' || !l.gur.trim()) continue;
    lines.set(l.id, { id: l.id, ang: int(l.ang), line: int(l.line), gur: l.gur.normalize('NFC').trim() });
  }
  const sequence: KirtanOccurrence[] = [];
  let last = 0;
  for (const o of r.sequence.slice(0, MAX_SEQUENCE)) {
    if (!o || !lines.has(o.line_id) || !fin(o.start) || !fin(o.end) || o.end <= o.start || o.start < last - 0.05) continue;
    const start = Math.max(0, o.start);
    sequence.push({ lineId: o.line_id, start, end: o.end });
    last = o.end;
  }
  if (!sequence.length) return null;
  return { id, text: typeof r.bani_or_shabad === 'string' ? r.bani_or_shabad : '', lines, sequence };
}

// Index of the last occurrence that began at or before t, or -1.
function lastStarted(seq: KirtanOccurrence[], t: number) {
  let lo = 0, hi = seq.length - 1, ans = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (seq[mid].start <= t) { ans = mid; lo = mid + 1; } else hi = mid - 1;
  }
  return ans;
}

// What to show at time t. Before the first sung line: nothing large, the first line as next. While a line is sung
// (or in a short pause after it): that line, lit. In music between lines: the last line, dimmed, and the next one.
export function kirtanAt(tm: KirtanTimings, t: number): KirtanView {
  const k = lastStarted(tm.sequence, t);
  if (k < 0) return { current: -1, lit: false, next: 0 };
  const o = tm.sequence[k];
  const nextStart = k + 1 < tm.sequence.length ? tm.sequence[k + 1].start : Infinity;
  const lit = t < o.end || (t < o.end + LINE_HOLD_SECONDS && nextStart - o.end < LINE_HOLD_SECONDS);
  return { current: k, lit, next: k + 1 < tm.sequence.length ? k + 1 : -1 };
}

export const lineText = (tm: KirtanTimings, k: number) => (k >= 0 && k < tm.sequence.length ? tm.lines.get(tm.sequence[k].lineId)?.gur ?? '' : '');

// The size control: the next size up or down, staying on the list.
export function stepSize(size: number, dir: 1 | -1): number {
  const i = KIRTAN_SIZES.indexOf(size as (typeof KIRTAN_SIZES)[number]);
  const at = i < 0 ? KIRTAN_SIZES.indexOf(DEFAULT_KIRTAN_SIZE) : i;
  return KIRTAN_SIZES[Math.max(0, Math.min(KIRTAN_SIZES.length - 1, at + dir))];
}

// Saved choices (show lines, text size) of any version, checked: a bad value falls back to the default.
export type KirtanPrefs = { show: boolean; size: number };
export const DEFAULT_KIRTAN_PREFS: KirtanPrefs = { show: true, size: DEFAULT_KIRTAN_SIZE };
export function cleanKirtanPrefs(raw: unknown): KirtanPrefs {
  let r: any = raw;
  if (typeof raw === 'string') { try { r = JSON.parse(raw); } catch { r = null; } }
  if (!r || typeof r !== 'object') return { ...DEFAULT_KIRTAN_PREFS };
  return {
    show: typeof r.show === 'boolean' ? r.show : DEFAULT_KIRTAN_PREFS.show,
    size: (KIRTAN_SIZES as readonly number[]).includes(r.size) ? r.size : DEFAULT_KIRTAN_PREFS.size,
  };
}
