// Tune guide (feat_sing_guide) and Sing after the ragi (feat_sing_turns): pure helpers, no React, so they run under
// plain Node tests (src/library/singGuide.test.mjs).
//
// The tune: GET /api/library/track/:id/pitch gives, for each sung line occurrence, the ragi's notes every 0.1 s, as
// MIDI x 10 (600 = middle C), 0 where there was no clear note. They are measured on the owner's PC from the ragi's own
// separated voice (scripts/sing/sing-prep.ps1); nothing here invents a note. A line with no segment shows no guide.
//
// The singer's note comes from the harmonium coach's pitch finder (src/harmonium/coach.ts). It is compared with the
// ragi's note without the octave, so a woman or a child singing an octave above a male ragi is not marked wrong, and
// within a short window around the moment, so a voice that comes a little late is not marked wrong either.
import type { KirtanTimings } from './kirtansync';

export type TuneSegment = { lineId: number; start: number; end: number; p: number[] };
export type Tune = { id: string; step: number; segments: TuneSegment[]; sa: string | null };

export const STEP = 0.1; // seconds per point
export const MATCH_S = 0.15; // a segment belongs to the occurrence with its line and a start this close
export const NEAR_S = 0.35; // the singer is compared with the ragi's notes this far either side of the moment
export const ON_TUNE_CENTS = 50; // half a semitone either side counts as on the tune
export const MIN_HEARD = 5; // fewer voiced readings than this in a line: too little to say
const MAX_SEGMENTS = 5000, MAX_POINTS = 3000, LOW = 300, HIGH = 1000; // as backend/singpitch.js
const fin = (v: unknown): v is number => typeof v === 'number' && isFinite(v);

// Checks the server's answer again, so an old or bad file can never break the karaoke card. Returns null when there is
// nothing to show (no file, switch off, or nothing valid left).
export function parseTune(raw: unknown, id: string): Tune | null {
  const r: any = raw && typeof raw === 'object' ? raw : null;
  if (!r || r.id !== id || r.kind !== 'sing-pitch' || r.version !== 1 || r.step !== STEP || !Array.isArray(r.segments)) return null;
  const segments: TuneSegment[] = [];
  let last = 0;
  for (const s of r.segments.slice(0, MAX_SEGMENTS)) {
    if (!s || !Number.isInteger(s.line_id) || !fin(s.start) || !fin(s.end) || s.end <= s.start || s.start < last - 0.05) continue;
    if (!Array.isArray(s.p) || !s.p.length || s.p.length > MAX_POINTS) continue;
    const p = s.p.map((v: unknown) => (Number.isInteger(v) && (v as number) >= LOW && (v as number) <= HIGH ? (v as number) : 0));
    segments.push({ lineId: s.line_id, start: s.start, end: s.end, p });
    last = s.end;
  }
  if (!segments.length) return null;
  const sa = r.sa_guess && typeof r.sa_guess.name === 'string' && r.sa_guess.name.length <= 3 ? r.sa_guess.name : null;
  return { id, step: STEP, segments, sa };
}

// The segment of each sung occurrence (null where the tune file has none). Matched by line and start, never by
// position: the app drops occurrences it cannot use when it parses the timings, which would shift positions.
export function matchTune(tm: KirtanTimings, tune: Tune | null): (TuneSegment | null)[] {
  if (!tune || tune.id !== tm.id) return tm.sequence.map(() => null);
  return tm.sequence.map((o) => tune.segments.find((s) => s.lineId === o.lineId && Math.abs(s.start - o.start) <= MATCH_S) ?? null);
}

// The ragi's note (MIDI) at time t in the recording, or null (outside the segment, or no clear note there).
export function guideAt(seg: TuneSegment | null, t: number): number | null {
  if (!seg || t < seg.start || t >= seg.end) return null;
  const v = seg.p[Math.floor((t - seg.start) / STEP + 1e-9)];
  return v ? v / 10 : null;
}

// The ragi's notes within NEAR_S of time t, for a kind comparison.
export function guideNear(seg: TuneSegment | null, t: number, near = NEAR_S): number[] {
  if (!seg) return [];
  const out: number[] = [];
  const a = Math.max(0, Math.floor((t - near - seg.start) / STEP)), b = Math.min(seg.p.length - 1, Math.floor((t + near - seg.start) / STEP));
  for (let i = a; i <= b; i++) if (seg.p[i]) out.push(seg.p[i] / 10);
  return out;
}

// How far the singer is from the ragi's note, in cents, without the octave: -600 to 600.
export function centsOff(singer: number, ragi: number): number {
  const c = (singer - ragi) * 100;
  return ((((c + 600) % 1200) + 1200) % 1200) - 600;
}
export const onTune = (cents: number) => Math.abs(cents) <= ON_TUNE_CENTS;

// The closest of the ragi's nearby notes to the singer's note (null when the ragi has no note there).
export function bestCents(seg: TuneSegment | null, t: number, singer: number): number | null {
  const near = guideNear(seg, t);
  if (!near.length) return null;
  let best = near[0], bestAbs = Infinity;
  for (const g of near) { const a = Math.abs(centsOff(singer, g)); if (a < bestAbs) { bestAbs = a; best = g; } }
  return Math.round(centsOff(singer, best));
}

// For drawing one line's tune: points (time from the line's start, note) with null for gaps, and the range to scale it.
export function tuneShape(seg: TuneSegment | null): { points: (number | null)[]; low: number; high: number } | null {
  if (!seg) return null;
  const notes = seg.p.filter((v) => v > 0).map((v) => v / 10);
  if (notes.length < 3) return null;
  let low = Math.min(...notes), high = Math.max(...notes);
  if (high - low < 4) { const mid = (high + low) / 2; low = mid - 2; high = mid + 2; } // a flat line still reads as a line
  return { points: seg.p.map((v) => (v ? v / 10 : null)), low, high };
}

// Where a note sits in the strip (0 bottom, 1 top), after moving it to the octave closest to the ragi's range.
export function heightOf(note: number, low: number, high: number): number {
  let n = note;
  const mid = (low + high) / 2;
  while (n - mid > 6) n -= 12;
  while (mid - n > 6) n += 12;
  return Math.max(0, Math.min(1, (n - low) / (high - low)));
}

// ---------- after singing: how much of each line was on the tune ----------
export type SingerSample = { t: number; midi: number | null }; // t: position in the recording (s); null: no clear note
export type TuneLine = { occurrence: number; heard: number; on: number; share: number | null };
export type TuneResult = { lines: TuneLine[]; share: number | null };

export function tuneResult(tm: KirtanTimings, matched: (TuneSegment | null)[], samples: SingerSample[]): TuneResult {
  const lines: TuneLine[] = [];
  let heardAll = 0, onAll = 0;
  tm.sequence.forEach((o, i) => {
    const seg = matched[i];
    if (!seg) return;
    // A late voice still counts for its line, but never past the start of the next line (no reading counts twice).
    const next = tm.sequence[i + 1];
    const until = next ? Math.min(o.end + NEAR_S, Math.max(o.end, next.start)) : o.end + NEAR_S;
    let heard = 0, on = 0;
    for (const s of samples) {
      if (s.midi == null || s.t < o.start || s.t >= until) continue;
      const c = bestCents(seg, s.t, s.midi);
      if (c == null) continue;
      heard++;
      if (onTune(c)) on++;
    }
    if (!heard) return;
    heardAll += heard; onAll += on;
    lines.push({ occurrence: i, heard, on, share: heard >= MIN_HEARD ? on / heard : null });
  });
  return { lines, share: heardAll >= MIN_HEARD ? onAll / heardAll : null };
}

// 0 to 100 for the whole session (null when too little was heard). It is the pitch part only, never an overall score.
export const tuneScore = (r: TuneResult) => (r.share == null ? null : Math.round(r.share * 100));

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

// The line to practise again: the one least on the tune, under half, with enough heard to say (null: none).
export function weakestLine(r: TuneResult): TuneLine | null {
  return r.lines.filter((l) => l.share != null && l.share < 0.5).sort((a, b) => (a.share ?? 0) - (b.share ?? 0))[0] ?? null;
}

// Plain feedback after singing along with the tune guide.
export function tuneFeedback(tm: KirtanTimings, r: TuneResult): string[] {
  if (!r.lines.length) return ['No note was heard while a line with a tune was sung. Sing closer to the microphone, with headphones on.'];
  const out: string[] = [];
  const score = tuneScore(r);
  out.push(score == null ? 'Too little singing was heard to say how close to the tune it was.' : `On the tune: ${score}% of the time your voice was heard.`);
  const weak = weakestLine(r);
  if (weak) out.push(`Practise the line at ${clock(tm.sequence[weak.occurrence].start)} again: ${Math.round((weak.share ?? 0) * 100)}% on the tune.`);
  return out;
}

// ---------- Sing after the ragi ----------
// The ragi sings one sung line, the track pauses, the singer sings the same line back for as long as it took (plus a
// moment), then the track goes on to the next sung line. Only the recording's own timings are used.
export const TURN_EXTRA_S = 1; // added to your turn, to start and finish the line
export const TURN_LEAD_S = 0.3; // the track starts this much before the ragi's line
export const TURN_END_S = 0.05; // the ragi's line counts as done this close to its end

// Where turns start: the line being sung, else the next one after now, else (after the last line) the first line again.
// null only when the recording has no sung lines.
export function firstTurn(tm: KirtanTimings, current: number, now: number): number | null {
  if (!tm.sequence.length) return null;
  if (current >= 0 && now < tm.sequence[current].end - TURN_END_S) return current;
  const i = tm.sequence.findIndex((o) => o.start >= now - 0.01);
  return i >= 0 ? i : 0;
}

// While the ragi sings a turn: has the listener moved the recording away from that line (a seek, a tap on another
// line)? Then the turns end rather than pausing on a line that isn't playing.
export const TURN_AWAY_S = 1.5;
export function movedAway(tm: KirtanTimings, i: number, now: number): boolean {
  const o = tm.sequence[i];
  return now < turnStart(tm, i) - TURN_AWAY_S || now > o.end + TURN_AWAY_S;
}
export const nextTurn = (tm: KirtanTimings, i: number): number | null => (i + 1 < tm.sequence.length ? i + 1 : null);
export const turnStart = (tm: KirtanTimings, i: number) => Math.max(0, tm.sequence[i].start - TURN_LEAD_S);
export const ragiDone = (tm: KirtanTimings, i: number, now: number) => now >= tm.sequence[i].end - TURN_END_S;
export const turnSeconds = (tm: KirtanTimings, i: number) => Math.ceil(tm.sequence[i].end - tm.sequence[i].start + TURN_EXTRA_S);

// ---------- slower practice (feat_sing_slow) ----------
// Speeds offered on the karaoke card; the pitch is kept (expo-audio's pitch correction, the browser's preservesPitch).
export const PRACTICE_SPEEDS = [0.75, 0.9, 1] as const;
export const speedLabel = (v: number) => (v === 1 ? 'Normal' : `${Math.round(v * 100)}%`);
