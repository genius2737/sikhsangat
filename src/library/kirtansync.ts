// Line-by-line karaoke for kirtan and shabad tracks in the Library, and for our own recordings in the Kirtan library. Pure helpers, no React, so they run under plain
// Node tests (src/library/kirtansync.test.mjs). The backend serves /api/library/track/:id/lines for tracks the kirtan
// batch graded A or B: the shabad's lines (Gurmukhi from BaniDB, our own SGGS text) and every sung occurrence of a
// line with its start and end. The player shows the line being sung, large and lit, and the next one smaller.
// A track without such a file plays as before, with no text.

import type { SyncWord, Tier } from './wordsync';

export type KirtanLine = { id: number; shabad: number | null; ang: number | null; line: number | null; gur: string };
// words: only for files whose word timing passed the automatic checks (scripts/timing).
export type KirtanOccurrence = { lineId: number; start: number; end: number; words?: SyncWord[] };
export type KirtanTimings = {
  id: string;
  tier: Tier;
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

// The id by which the server keeps the line timings of what is playing: a Library track's own id (12 letters), or the id of
// one of our own recordings (16 letters; the player knows it as local:<id>). null: nothing that could have lines.
export const OWN_RECORDING = /^local:([0-9a-f]{16})$/;
export function linesIdOf(item: { kind: string; id: string } | null | undefined): string | null {
  if (!item || (item.kind !== 'library' && item.kind !== 'kirtan')) return null;
  const own = OWN_RECORDING.exec(item.id);
  return own ? own[1] : item.kind === 'library' ? item.id : null;
}

// Checks the backend's answer again so an old or bad file can never crash the player. An occurrence that names an
// unknown line, has no length or goes back in time is dropped. Returns null when nothing is left to show.
export function parseKirtanLines(raw: unknown, id: string): KirtanTimings | null {
  const r: any = raw && typeof raw === 'object' ? raw : null;
  if (!r || r.id !== id || r.kind !== 'kirtan' || !Array.isArray(r.lines) || !Array.isArray(r.sequence)) return null;
  if (r.grade !== 'A' && r.grade !== 'B') return null;
  const lines = new Map<number, KirtanLine>();
  for (const l of r.lines.slice(0, MAX_LINES)) {
    if (!l || !Number.isInteger(l.id) || typeof l.gur !== 'string' || !l.gur.trim()) continue;
    lines.set(l.id, { id: l.id, shabad: int(l.shabad), ang: int(l.ang), line: int(l.line), gur: l.gur.normalize('NFC').trim() });
  }
  const sequence: KirtanOccurrence[] = [];
  const tier: Tier = r.tier === 'verified-word' || r.tier === 'line-level' ? r.tier : 'unverified';
  let last = 0;
  for (const o of r.sequence.slice(0, MAX_SEQUENCE)) {
    if (!o || !lines.has(o.line_id) || !fin(o.start) || !fin(o.end) || o.end <= o.start || o.start < last - 0.05) continue;
    const start = Math.max(0, o.start);
    const words: SyncWord[] = tier === 'verified-word' && Array.isArray(o.words)
      ? o.words.filter((x: any) => x && typeof x.w === 'string' && fin(x.start) && fin(x.end)).map((x: any) => ({ w: x.w, start: x.start, end: x.end, sung: x.sung === true }))
      : [];
    sequence.push(words.length ? { lineId: o.line_id, start, end: o.end, words } : { lineId: o.line_id, start, end: o.end });
    last = o.end;
  }
  if (!sequence.length) return null;
  return { id, tier, text: typeof r.bani_or_shabad === 'string' ? r.bani_or_shabad : '', lines, sequence };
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

// The word being sung at time t in occurrence k, as an index into its words, or -1. A word stays lit until the next
// one starts, within the line.
export function kirtanWord(tm: KirtanTimings, k: number, t: number): number {
  const words = tm.sequence[k]?.words;
  if (!words || t >= tm.sequence[k].end + LINE_HOLD_SECONDS) return -1;
  let at = -1;
  words.forEach((w, i) => { if (w.sung && w.start <= t) at = i; });
  return at;
}

// ---------- practising a part ----------
// A part is a span of sung occurrences (indices into sequence, from <= to). It plays from a little before its first line
// to a little after its last, then goes back to its start, until the listener stops it. The span follows the
// recording's own timings, so repeats and refrains in it are exactly the ones sung there.
export const PART_PAD = 0.4;
export type Part = { from: number; to: number };
export function partOf(tm: KirtanTimings, a: number, b: number): Part | null {
  const n = tm.sequence.length;
  if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b < 0 || a >= n || b >= n) return null;
  return { from: Math.min(a, b), to: Math.max(a, b) };
}
export function partBounds(tm: KirtanTimings, p: Part): { start: number; end: number } {
  // Never exactly 0: the web player reports "not playing" at position 0 (see RESTART_AT in src/listen/queue.ts).
  return { start: Math.max(0.05, tm.sequence[p.from].start - PART_PAD), end: tm.sequence[p.to].end + PART_PAD };
}
// Where to seek at time t: back to the start once past the end (or after a seek beyond it), else null.
export function partSeek(t: number, b: { start: number; end: number }): number | null {
  return t >= b.end ? b.start : null;
}
export const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

// Recordings that sing more than one Shabad (4 of the 312 with timing, 2026-11-28): where each Shabad's run of sung
// lines starts, in time order. A Shabad sung again later starts a new run. Lines with no Shabad id join the run before.
// A short quotation from another Shabad (a parmaan: one line, under SHORT_RUN_S) is not a Shabad of its own for
// navigation: it is folded into the run being sung, so Next never stops on a 2 s quote.
export type ShabadRun = { shabad: number; start: number; from: number };
export const SHORT_RUN_S = 15;
export function shabadRuns(tm: KirtanTimings): ShabadRun[] {
  const raw: ShabadRun[] = [];
  tm.sequence.forEach((o, i) => {
    const s = tm.lines.get(o.lineId)?.shabad;
    if (!s) return;
    if (!raw.length || raw[raw.length - 1].shabad !== s) raw.push({ shabad: s, start: o.start, from: i });
  });
  const end = tm.sequence.length ? tm.sequence[tm.sequence.length - 1].end : 0;
  const kept = raw.filter((r, i) => {
    if (i === 0) return true;
    const next = raw[i + 1];
    const lines = (next ? next.from : tm.sequence.length) - r.from;
    return lines >= 2 || (next ? next.start : end) - r.start >= SHORT_RUN_S;
  });
  // Folding a quote can leave the same Shabad on both sides: one run again.
  const out = kept.filter((r, i) => i === 0 || kept[i - 1].shabad !== r.shabad);
  return out.length > 1 ? out : [];
}
// A jump seeks JUMP_LEAD s before a Shabad's first line, so its start is heard. A time up to that lead (plus a little
// for the player's report) before a run's start already counts as that run: so a second Next goes on, and the label
// shows the new Shabad at once.
export const JUMP_LEAD = 0.4;
export function runIndex(runs: ShabadRun[], t: number): number {
  let at = -1;
  runs.forEach((r, i) => { if (r.start <= t + JUMP_LEAD + 0.2) at = i; });
  return at;
}
// How many different Shabads the runs sing, and which time this one is sung (a Shabad sung again later).
export function runLabel(runs: ShabadRun[], at: number): { shabads: number; nth: number; times: number } {
  const shabads = new Set(runs.map((r) => r.shabad)).size;
  if (at < 0) return { shabads, nth: 0, times: 0 };
  const same = runs.filter((r) => r.shabad === runs[at].shabad);
  return { shabads, nth: same.indexOf(runs[at]) + 1, times: same.length };
}
// Where Next Shabad / Previous Shabad go from time t. Previous goes to the start of the run being sung if more than
// 3 s into it (like Previous on a music player), else to the run before. null: nowhere to go.
export function shabadJump(runs: ShabadRun[], t: number, dir: 1 | -1): number | null {
  if (!runs.length) return null;
  const at = runIndex(runs, t);
  if (dir === 1) return at + 1 < runs.length ? runs[at + 1].start : null;
  if (at < 0) return null;
  if (t - runs[at].start > 3) return runs[at].start;
  return at > 0 ? runs[at - 1].start : null;
}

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
