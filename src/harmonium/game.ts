// Falling notes (feat_harm_game): notes fall toward the keyboard and the learner taps the right key as each one
// reaches it. The notes come from what Learn Harmonium already has: the alankar exercises and the shabad lines whose
// notes were worked out from a ragi's tune guide (src/harmonium/shabads.ts). Nothing new is written here.
// Pure functions only (no React, no audio, no storage, no clock), so src/harmonium/game.test.mjs can run them in Node.
// Times are milliseconds from the start of a run. A run begins with a lead-in so the first note has time to fall.
import { isBlack, KEY_COUNT, MIDDLE_SA, schedule, type Parsed, type Piece } from './logic.ts';
import { linePieceId, shabadPiece, wholePieceId, type ShabadLesson } from './shabads.ts';

// ---------- speeds ----------
// 1x is the piece's own pace (its beats a minute); the others are a share of it.
export const SPEEDS = [0.25, 0.5, 0.75, 1, 1.25, 1.5] as const;
export type Speed = (typeof SPEEDS)[number];
export const DEFAULT_SPEED: Speed = 1;
export const isSpeed = (v: unknown): v is Speed => SPEEDS.some((s) => s === v);
export const speedLabel = (s: number) => `${s}x`;
export const speedOf = (v: unknown): Speed => (isSpeed(v) ? v : DEFAULT_SPEED);

export const LOOKAHEAD_MS = 2200; // how long a note takes to fall from the top to the keys, at every speed
export const LEAD_MS = LOOKAHEAD_MS + 800; // the first note arrives this long after the run starts
export const TAIL_MS = 700; // quiet time after the last note before the result

// ---------- the board: which keys are drawn and where the falling notes go ----------
// One octave plus the next Sa (8 white keys) is the smallest board. A tune that spans more is drawn as it is when the
// white keys can stay wide enough to touch; otherwise it is folded into one octave and every note is shown in the
// nearest octave on screen (the same swara, so the learner presses the same swara, not the same pitch).
export type BoardPlan = { from: number; to: number; whites: number; whiteW: number; folded: boolean };
export const MIN_WHITE_W = 40, MAX_WHITE_W = 110;
const OCTAVE_WHITES = 8;
const whiteDown = (k: number) => { while (k > 0 && isBlack(k)) k--; return k; };
const whiteUp = (k: number) => { while (k < KEY_COUNT - 1 && isBlack(k)) k++; return k; };
export const whitesIn = (from: number, to: number) => { let n = 0; for (let k = from; k <= to; k++) if (!isBlack(k)) n++; return n; };
const octaveBase = (k: number) => Math.min(24, Math.max(0, Math.floor(k / 12) * 12));

export function planBoard(keys: readonly number[], avail: number, minWhite = 64): BoardPlan {
  const list = keys.filter((k) => Number.isInteger(k) && k >= 0 && k < KEY_COUNT).sort((a, b) => a - b);
  const width = Math.max(0, avail);
  const finish = (from: number, to: number, folded: boolean): BoardPlan => {
    const whites = whitesIn(from, to);
    return { from, to, whites, whiteW: Math.min(MAX_WHITE_W, Math.max(MIN_WHITE_W, Math.floor(width / whites))), folded };
  };
  if (!list.length) return finish(MIDDLE_SA, MIDDLE_SA + 12, false);
  const lo = list[0], hi = list[list.length - 1];
  const base = octaveBase(lo);
  if (hi <= base + 12) return finish(base, base + 12, false);
  const from = whiteDown(lo), to = whiteUp(hi);
  if (whitesIn(from, to) <= Math.floor(width / Math.max(MIN_WHITE_W, minWhite))) return finish(from, to, false);
  const mid = octaveBase(list[Math.floor(list.length / 2)]);
  return finish(mid, mid + 12, true);
}
// The key on screen for a note: itself, or the same swara in the octave of the board.
export function foldKey(key: number, from: number, to: number): number {
  let k = key;
  while (k > to) k -= 12;
  while (k < from) k += 12;
  return k;
}

// ---------- a song: the notes of a piece, in time ----------
export type GameNote = { i: number; key: number; rawKey: number; at: number; dur: number; perfect: number; good: number; ok: number };
export type Song = { notes: GameNote[]; endMs: number; speed: Speed; plan: BoardPlan };

// The keys of a piece, or null when it cannot be played as falling notes (it has a chord, or no note at all).
export function songKeys(parsed: Parsed): number[] | null {
  if (parsed.errors.length || parsed.events.some((e) => e.kind === 'chord')) return null;
  const keys = schedule(parsed.events, 60).flatMap((s) => s.keys);
  return keys.length ? keys : null;
}

// How near to the beat a tap counts. Never wider than half the gap to the next or the last note, so one tap cannot
// belong to two notes, and never wider than 450 ms however far apart the notes are.
export const PERFECT_MAX = 100, GOOD_MAX = 250, OK_MAX = 450;
export function windowsFor(gap: number): { perfect: number; good: number; ok: number } {
  const g = Number.isFinite(gap) && gap > 0 ? gap : OK_MAX * 2;
  const ok = Math.min(OK_MAX, g * 0.5);
  return { ok, good: Math.min(GOOD_MAX, ok * 0.6), perfect: Math.min(PERFECT_MAX, ok * 0.3) };
}

export function buildSong(parsed: Parsed, bpm: number, speed: Speed, plan: BoardPlan): Song | null {
  if (!songKeys(parsed) || !isSpeed(speed)) return null;
  const sch = schedule(parsed.events, bpm);
  const starts = sch.map((s) => LEAD_MS + s.start / speed);
  const notes: GameNote[] = sch.map((s, i) => {
    const gap = Math.min(i > 0 ? starts[i] - starts[i - 1] : Infinity, i < sch.length - 1 ? starts[i + 1] - starts[i] : Infinity);
    return { i, rawKey: s.keys[0], key: foldKey(s.keys[0], plan.from, plan.to), at: starts[i], dur: s.dur / speed, ...windowsFor(gap) };
  });
  const last = notes[notes.length - 1];
  return { notes, endMs: last.at + last.ok + TAIL_MS, speed, plan };
}

// ---------- a run: taps, hits, misses and the score ----------
export type Grade = 'perfect' | 'good' | 'ok';
export type Result = { kind: 'hit'; grade: Grade; delta: number; points: number } | { kind: 'miss' };
export type Run = { results: (Result | null)[]; score: number; combo: number; bestCombo: number; stray: number };
export const START_RUN = (notes: number): Run => ({ results: Array.from({ length: notes }, () => null), score: 0, combo: 0, bestCombo: 0, stray: 0 });

export const POINTS: Record<Grade, number> = { perfect: 100, good: 70, ok: 40 };
export const COMBO_CAP = 20;
// Hits in a row add up to double points, so keeping going matters more than a single perfect tap.
export const multiplier = (combo: number) => 1 + Math.min(Math.max(0, combo), COMBO_CAP) / COMBO_CAP;
export const gradeOf = (delta: number, n: Pick<GameNote, 'perfect' | 'good'>): Grade => {
  const d = Math.abs(delta);
  return d <= n.perfect ? 'perfect' : d <= n.good ? 'good' : 'ok';
};

// A note nobody tapped in time is missed. A miss ends the combo.
export function advance(song: Song, run: Run, nowMs: number): Run {
  let results = run.results, combo = run.combo;
  song.notes.forEach((n, i) => {
    if (results[i] === null && nowMs > n.at + n.ok) {
      if (results === run.results) results = [...results];
      results[i] = { kind: 'miss' };
      combo = 0;
    }
  });
  return results === run.results ? run : { ...run, results, combo };
}

export type TapEvent = { kind: 'hit'; i: number; grade: Grade; delta: number; points: number } | { kind: 'stray'; i: -1 };
// One key pressed at nowMs: it belongs to the nearest waiting note of that key whose window it is inside. A tap that
// belongs to no note is a stray: it breaks the combo and counts against accuracy, never against the score.
export function tap(song: Song, run: Run, key: number, nowMs: number): { run: Run; event: TapEvent } {
  const cur = advance(song, run, nowMs);
  let pick = -1, best = Infinity;
  song.notes.forEach((n, i) => {
    if (cur.results[i] !== null || n.key !== key) return;
    const d = Math.abs(nowMs - n.at);
    if (d <= n.ok && d < best) { best = d; pick = i; }
  });
  if (pick < 0) return { run: { ...cur, stray: cur.stray + 1, combo: 0 }, event: { kind: 'stray', i: -1 } };
  const n = song.notes[pick], delta = Math.round(nowMs - n.at), grade = gradeOf(delta, n);
  const points = Math.round(POINTS[grade] * multiplier(cur.combo));
  const results = [...cur.results];
  results[pick] = { kind: 'hit', grade, delta, points };
  const combo = cur.combo + 1;
  return { run: { results, score: cur.score + points, combo, bestCombo: Math.max(cur.bestCombo, combo), stray: cur.stray }, event: { kind: 'hit', i: pick, grade, delta, points } };
}
export const resolved = (run: Run) => run.results.filter((r) => r !== null).length;
export const finished = (run: Run) => run.results.every((r) => r !== null);
// Taps before the first note's window opens, or after the last, are only sound: a learner trying the keys is not marked.
export const judged = (song: Song, nowMs: number) => nowMs >= song.notes[0].at - song.notes[0].ok && nowMs <= song.endMs;

// ---------- the result ----------
export type Leaning = 'early' | 'late' | 'even';
export type Summary = {
  total: number; hits: number; perfect: number; good: number; ok: number; missed: number; stray: number;
  score: number; bestCombo: number; accuracy: number; leaning: Leaning | null; meanDelta: number;
};
// Accuracy: notes tapped in time, out of every note and every tap that belonged to no note (0 to 1).
export function summarize(song: Song, run: Run): Summary {
  const done = advance(song, run, Infinity);
  const hits = done.results.filter((r): r is Extract<Result, { kind: 'hit' }> => r?.kind === 'hit');
  const count = (g: Grade) => hits.filter((h) => h.grade === g).length;
  const total = song.notes.length;
  const meanDelta = hits.length ? Math.round(hits.reduce((s, h) => s + h.delta, 0) / hits.length) : 0;
  const denom = total + done.stray;
  return {
    total, hits: hits.length, perfect: count('perfect'), good: count('good'), ok: count('ok'), missed: total - hits.length, stray: done.stray,
    score: done.score, bestCombo: done.bestCombo, accuracy: denom ? hits.length / denom : 0,
    leaning: hits.length < 3 ? null : meanDelta <= -LEAN_MS ? 'early' : meanDelta >= LEAN_MS ? 'late' : 'even', meanDelta,
  };
}
export const LEAN_MS = 50;
export const percent = (accuracy: number) => Math.round(Math.max(0, Math.min(1, accuracy)) * 100);

// Kind words, never "wrong". Every sentence here has Punjabi and Hindi in src/harmonium/gameStrings.ts.
export function resultWords(s: Summary): string {
  const a = s.accuracy;
  if (s.total === 0) return 'Nothing to play here.';
  if (a >= 0.9) return 'Beautifully played. Every note near the beat.';
  if (a >= 0.7) return 'Well done. Most notes were on the beat.';
  if (a >= 0.4) return 'A good start. Slow down a little and let each note arrive before you tap.';
  return 'Keep going. Try a slower speed, and watch the note as it reaches the keys.';
}
export function leaningWords(l: Leaning | null): string {
  if (l === 'early') return 'Most of your taps came a little early: wait until the note touches the keys.';
  if (l === 'late') return 'Most of your taps came a little late: tap the moment the note touches the keys.';
  if (l === 'even') return 'Your taps were well timed, neither early nor late.';
  return '';
}
// The next speed to try: faster after a very good run, slower after a hard one, otherwise none.
export function suggestSpeed(s: Summary, speed: Speed): Speed | null {
  const i = SPEEDS.indexOf(speed);
  if (s.total && s.accuracy >= 0.85 && i < SPEEDS.length - 1) return SPEEDS[i + 1];
  if (s.total && s.accuracy < 0.5 && i > 0) return SPEEDS[i - 1];
  return null;
}
// Live word for the last tap.
export function tapWords(e: TapEvent | null): string {
  if (!e) return '';
  if (e.kind === 'stray') return 'Not now. Wait for the note.';
  if (e.grade === 'perfect') return 'Perfect';
  const early = e.delta < 0;
  return e.grade === 'good' ? (early ? 'Good, a little early' : 'Good, a little late') : early ? 'Early' : 'Late';
}
export const MISSED_WORD = 'Missed. The next one is coming.';
export const FEEDBACK_WORDS = ['Not now. Wait for the note.', 'Perfect', 'Good, a little early', 'Good, a little late', 'Early', 'Late', MISSED_WORD] as const;

// ---------- the best record (this phone only) ----------
export type Best = { score: number; accuracy: number; combo: number; plays: number; at: string };
export type GameState = { v: 1; best: Record<string, Best>; plays: number };
export const EMPTY_GAME: GameState = { v: 1, best: {}, plays: 0 };
export const MAX_BEST = 300;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
export const bestKey = (pieceId: string, speed: Speed) => `${pieceId}@${speed}`;
const nat = (v: unknown, max: number) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.min(max, Math.round(v)) : 0);

// Reads saved data of any shape. Anything that does not fit is dropped, never thrown.
export function parseGame(raw: string | null | undefined): GameState {
  if (!raw) return EMPTY_GAME;
  let p: any;
  try { p = JSON.parse(raw); } catch { return EMPTY_GAME; }
  if (!p || typeof p !== 'object' || Array.isArray(p)) return EMPTY_GAME;
  const best: Record<string, Best> = {};
  if (p.best && typeof p.best === 'object' && !Array.isArray(p.best)) {
    for (const [k, b] of Object.entries(p.best as Record<string, any>)) {
      const m = /^(.{1,60})@([0-9.]+)$/.exec(k);
      if (!m || !isSpeed(Number(m[2])) || !b || typeof b !== 'object') continue;
      best[k] = {
        score: nat(b.score, 1e7), accuracy: typeof b.accuracy === 'number' && Number.isFinite(b.accuracy) ? Math.min(1, Math.max(0, b.accuracy)) : 0,
        combo: nat(b.combo, 1e4), plays: Math.max(1, nat(b.plays, 1e6)), at: typeof b.at === 'string' && DAY.test(b.at) ? b.at : '',
      };
      if (Object.keys(best).length >= MAX_BEST) break;
    }
  }
  return { v: 1, best, plays: nat(p.plays, 1e7) };
}
// Saves one finished run. A new best is a higher score; accuracy and combo keep their own highest values.
export function recordGame(s: GameState, pieceId: string, speed: Speed, sum: Summary, today: string): { state: GameState; newBest: boolean; previous: Best | null } {
  const key = bestKey(pieceId, speed);
  const prev = s.best[key] ?? null;
  const newBest = !prev || sum.score > prev.score;
  const next: Best = {
    score: prev ? Math.max(prev.score, sum.score) : sum.score, accuracy: prev ? Math.max(prev.accuracy, sum.accuracy) : sum.accuracy,
    combo: prev ? Math.max(prev.combo, sum.bestCombo) : sum.bestCombo, plays: (prev?.plays ?? 0) + 1, at: newBest ? today : prev?.at ?? today,
  };
  let best = { ...s.best, [key]: next };
  const keys = Object.keys(best);
  if (keys.length > MAX_BEST) { // drop the oldest records first
    const old = keys.filter((k) => k !== key).sort((a, b) => best[a].at.localeCompare(best[b].at)).slice(0, keys.length - MAX_BEST);
    best = Object.fromEntries(Object.entries(best).filter(([k]) => !old.includes(k)));
  }
  return { state: { v: 1, best, plays: s.plays + 1 }, newBest, previous: prev };
}

// ---------- what can be played ----------
// angs: the Ang (or Angs) of Sri Guru Granth Sahib Ji the shabad lines are on, as BaniDB gives them; empty for alankars.
export type GameSource = { id: string; group: 'alankar' | 'shabad'; groupId: string; groupTitle: string; title: string; piece: Piece & { gur?: string[]; shabadId?: string }; keys: number[]; angs: number[] };
// A shabad is played along, never scored: no points, no combo, no "missed", no best score and no result out of anything.
// Gurbani is not a game to win (the same rule as src/learn/sacred.ts). The alankar patterns are scored as before.
export const isScored = (g: Pick<GameSource, 'group'>): boolean => g.group !== 'shabad';
// "Ang 600", or "Ang 600 to 601" for a shabad over two Angs; null when not known. The words are joined by the screen.
export function angRange(angs: readonly number[]): { from: number; to: number } | null {
  const list = angs.filter((a) => Number.isInteger(a) && a >= 1 && a <= 1430);
  if (!list.length) return null;
  return { from: Math.min(...list), to: Math.max(...list) };
}
// Alankar exercises that have only single notes.
export function alankarSources(exercises: Piece[]): GameSource[] {
  const out: GameSource[] = [];
  for (const p of exercises) {
    const keys = p.type === 'alankar' ? songKeys(p.parsed) : null;
    if (keys) out.push({ id: p.id, group: 'alankar', groupId: 'alankar', groupTitle: 'Alankar patterns', title: p.title, piece: p, keys, angs: [] });
  }
  return out;
}
// Each shabad that has notes: the whole shabad, then each line that has notes. These are the pieces the shabad pages play.
export function shabadSources(lessons: ShabadLesson[]): GameSource[] {
  const out: GameSource[] = [];
  for (const l of lessons) {
    const angOf = (lines: typeof l.lines) => lines.map((x) => x.ang).filter((a): a is number => typeof a === 'number');
    const ids: [string, number[]][] = [[wholePieceId(l.id), angOf(l.lines.filter((x) => x.notation))]];
    l.lines.forEach((x, i) => { if (x.notation) ids.push([linePieceId(l.id, i + 1), angOf([x])]); });
    for (const [id, angs] of ids) {
      const piece = shabadPiece(lessons, id);
      const keys = piece ? songKeys(piece.parsed) : null;
      if (piece && keys) out.push({ id, group: 'shabad', groupId: l.id, groupTitle: l.title, title: piece.title, piece, keys, angs });
    }
  }
  return out;
}
