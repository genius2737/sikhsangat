// Sing (app/sing/[id].tsx), the StarMaker-style singing screen for a kirtan recording that has its line timings, its
// tune (the ragi's notes, feat_sing_guide) and, where made, its music-only track (feat_sing_backing). Pure helpers, no
// React, so they run under plain Node tests (src/sing/studio.test.mjs).
//
// Honest limits, said on screen too:
//  - The kirtan timings are per line, not per word. The words fill as the ragi sings: the line's time is shared out over
//    its words by length, along the moments the ragi's voice is heard (from the tune file), so a held note or a pause
//    does not run the fill ahead. It follows the singing closely, not to the syllable.
//  - Only the lines whose timing was found are shown; between them the screen counts down to the next line, and long
//    breaks (alaap, music, lines not timed) are skipped when Skip long breaks is on.
import type { KirtanTimings } from '../library/kirtansync.ts';
import { STEP, centsOff, onTune, type TuneSegment } from '../library/singGuide.ts';

export const LEAD_S = 3; // the countdown before a line
export const START_LEAD_S = 5; // a session starts this long before the first line (a little music, then 3, 2, 1)
export const SKIP_GAP_S = 9; // a break longer than this is skipped (when Skip long breaks is on)
export const AFTER_LINE_S = 1.2; // the skip waits this long after a line ends, so its last word is heard out

// ---------- the words of a line ----------
// Gurmukhi words, with closing marks (॥, numbers) kept on the word before them so they never light on their own.
export function splitWords(line: string): string[] {
  const raw = String(line || '').trim().split(/\s+/).filter(Boolean);
  const out: string[] = [];
  for (const w of raw) {
    if (out.length && /^[॥।0-9੦-੯]+$/.test(w)) out[out.length - 1] += ' ' + w;
    else out.push(w);
  }
  return out;
}
// How much of the line's singing each word takes: its letters (vowel signs and marks count less), at least 1.
export function wordWeights(words: string[]): number[] {
  return words.map((w) => {
    let n = 0;
    for (const ch of w.replace(/[॥।0-9੦-੯\s]/g, '')) n += /[\u0A3C-\u0A4D\u0A70\u0A71\u0A01-\u0A03]/.test(ch) ? 0.35 : 1;
    return Math.max(1, n);
  });
}

// How far through its singing the line is at time t (0 to 1): along the moments the ragi's voice is heard when the tune
// has enough of them, else along the line's time.
export function lineProgress(start: number, end: number, seg: TuneSegment | null, t: number): number {
  if (t <= start) return 0;
  if (t >= end) return 1;
  if (seg && seg.p.length) {
    let total = 0, upto = 0;
    const at = Math.floor((t - seg.start) / STEP);
    seg.p.forEach((v, i) => { if (v) { total++; if (i < at) upto++; } });
    if (total >= 5) return Math.max(0, Math.min(1, upto / total));
  }
  return (t - start) / (end - start);
}

// Which words are lit: lit[i] is true for every word already sung or being sung; current is the one being sung (-1
// before the first). Word i starts lighting when the line's progress passes its share of the weights before it.
export function litWords(weights: number[], progress: number): { current: number; lit: boolean[] } {
  const total = weights.reduce((a, b) => a + b, 0) || 1;
  let acc = 0, current = -1;
  const lit = weights.map((w, i) => { const on = progress > acc / total || (progress >= 1 && i === weights.length - 1); acc += w; if (on) current = i; return on; });
  if (progress <= 0) return { current: -1, lit: weights.map(() => false) };
  return { current, lit };
}

// ---------- between lines ----------
// The line being sung at t (index into sequence), or -1; and the next line to come.
export function lineAt(tm: KirtanTimings, t: number): number {
  return tm.sequence.findIndex((o) => t >= o.start && t < o.end);
}
export function nextLine(tm: KirtanTimings, t: number): number {
  return tm.sequence.findIndex((o) => o.start > t);
}
// Seconds until the next line, or null when a line is being sung or none is left.
export function untilNext(tm: KirtanTimings, t: number): number | null {
  if (lineAt(tm, t) >= 0) return null;
  const n = nextLine(tm, t);
  return n < 0 ? null : tm.sequence[n].start - t;
}
// Where a skip of the current break jumps to (null: no skip now). A break is skipped once the line before it has been
// heard out, and only when the wait to the next line is longer than SKIP_GAP_S.
export function skipTo(tm: KirtanTimings, t: number): number | null {
  if (lineAt(tm, t) >= 0) return null;
  const n = nextLine(tm, t);
  if (n < 0) return null;
  const prevEnd = n > 0 ? tm.sequence[n - 1].end : 0;
  const target = tm.sequence[n].start - LEAD_S;
  if (n > 0 && t < prevEnd + AFTER_LINE_S) return null;
  return target - t > SKIP_GAP_S - LEAD_S ? target : null;
}
export const sessionStart = (tm: KirtanTimings) => (tm.sequence.length ? Math.max(0, tm.sequence[0].start - START_LEAD_S) : 0);
// The countdown shown before a line: 3, 2, 1 in its last three seconds, else null.
// Only after a real break (the line before ended at least LEAD_S + 0.5 s earlier): never between two phrases sung on
// one breath.
export function countdown(tm: KirtanTimings, t: number): number | null {
  const u = untilNext(tm, t);
  if (u == null || u > LEAD_S || u <= 0) return null;
  const n = nextLine(tm, t);
  if (n > 0 && tm.sequence[n].start - tm.sequence[n - 1].end < LEAD_S + 0.5) return null;
  return Math.ceil(u);
}

// ---------- the pitch lane ----------
// The ragi's notes as bars for drawing: runs of 0.1 s points on the same semitone, from `from` to `to` seconds.
export type Bar = { start: number; end: number; note: number };
export function barsOf(segs: (TuneSegment | null)[], from: number, to: number): Bar[] {
  const out: Bar[] = [];
  for (const seg of segs) {
    if (!seg || seg.end < from || seg.start > to) continue;
    let cur: Bar | null = null;
    seg.p.forEach((v, i) => {
      const t = seg.start + i * STEP;
      const note = v ? Math.round(v / 10) : 0;
      if (!note || t + STEP < from || t > to) { if (cur) { out.push(cur); cur = null; } return; }
      if (cur && cur.note === note && Math.abs(cur.end - t) < 1e-6) cur.end = t + STEP;
      else { if (cur) out.push(cur); cur = { start: t, end: t + STEP, note }; }
    });
    if (cur) out.push(cur);
  }
  return out.filter((b) => b.end - b.start >= 0.15 || out.length < 3);
}
// The range of notes to draw (low, high), at least 8 semitones.
export function laneRange(bars: Bar[], fallback = 60): { low: number; high: number } {
  if (!bars.length) return { low: fallback - 4, high: fallback + 4 };
  let low = Math.min(...bars.map((b) => b.note)), high = Math.max(...bars.map((b) => b.note));
  if (high - low < 8) { const mid = (low + high) / 2; low = Math.floor(mid - 4); high = Math.ceil(mid + 4); }
  return { low: low - 1, high: high + 1 };
}
// The singer's note moved to the octave nearest the lane's middle, so any voice is drawn among the ragi's notes.
export function foldInto(note: number, low: number, high: number): number {
  const mid = (low + high) / 2;
  let n = note;
  while (n - mid > 6) n -= 12;
  while (mid - n > 6) n += 12;
  return n;
}

// ---------- scoring a line ----------
export type Heard = { t: number; midi: number | null };
export type LineScore = { occurrence: number; heard: number; on: number; share: number | null };
// How much of the singer's voice in line k was on the ragi's tune (any octave), with a short allowance for a late voice.
export function scoreLine(tm: KirtanTimings, seg: TuneSegment | null, k: number, heard: Heard[]): LineScore {
  const o = tm.sequence[k];
  let n = 0, on = 0;
  if (seg) for (const h of heard) {
    if (h.midi == null || h.t < o.start || h.t >= o.end + 0.3) continue;
    const a = Math.max(0, Math.floor((h.t - 0.35 - seg.start) / STEP)), b = Math.min(seg.p.length - 1, Math.floor((h.t + 0.35 - seg.start) / STEP));
    let best = Infinity;
    for (let i = a; i <= b; i++) if (seg.p[i]) best = Math.min(best, Math.abs(centsOff(h.midi, seg.p[i] / 10)));
    if (best === Infinity) continue;
    n++;
    if (onTune(best)) on++;
  }
  return { occurrence: k, heard: n, on, share: n >= 5 ? on / n : null };
}
// The word shown after a line, as StarMaker does (the share of the line sung on the tune).
export function rating(share: number | null): 'Perfect' | 'Great' | 'Good' | 'Keep going' | null {
  if (share == null) return null;
  return share >= 0.8 ? 'Perfect' : share >= 0.6 ? 'Great' : share >= 0.4 ? 'Good' : 'Keep going';
}
// The session's score, 0 to 100: the average of the lines that were heard (null when none was).
export function sessionScore(lines: LineScore[]): number | null {
  const got = lines.filter((l) => l.share != null);
  return got.length ? Math.round((got.reduce((a, l) => a + (l.share as number), 0) / got.length) * 100) : null;
}

// The session's grade, as karaoke apps give one beside the score: S, A, B, C or D.
export function grade(score: number | null): 'S' | 'A' | 'B' | 'C' | 'D' | null {
  if (score == null) return null;
  return score >= 90 ? 'S' : score >= 75 ? 'A' : score >= 60 ? 'B' : score >= 40 ? 'C' : 'D';
}

// The voice timing on hearing back: a phone's microphone hears a little late, so the singer can move their voice earlier
// or later against the music, 0.05 s at a time, up to half a second either way.
export const OFFSET_STEP = 0.05, OFFSET_MAX = 0.5;
export const nudge = (offset: number, by: number) => Math.round(Math.max(-OFFSET_MAX, Math.min(OFFSET_MAX, offset + by)) * 100) / 100;

// ---------- hearing the take back ----------
// While recording, each jump of the track (a skipped break, a restart from a line) is kept as { at: seconds into the
// take, to: the track's time }, so hearing the take back makes the same jumps and the voice stays with the music.
export type Jump = { at: number; to: number };
// offset: the voice moved later (+) or earlier (-) against the music, in seconds. rate: the practice speed it was sung
// at (0.75: the music moved 0.75 s for each second of singing).
export function trackTimeFor(jumps: Jump[], from: number, takeT: number, offset = 0, rate = 1): number {
  takeT -= offset;
  let base = from, baseAt = 0;
  for (const j of jumps) { if (j.at <= takeT) { base = j.to; baseAt = j.at; } else break; }
  return base + (takeT - baseAt) * rate;
}
// Hearing a take back over the music (this screen and src/library/KirtanSing.tsx): once the voice has started, the music
// stopping (paused from the lock screen, headphones, a call or the player bar; failed; or another recording chosen)
// stops the voice too, so the singer's voice never plays on alone (audio audit, Dec 2026). Loading and buffering (a
// seek, a swap to the music-only copy) are not a stop.
export function takeShouldStop(o: { voiceStarted: boolean; phase: string; sameTrack: boolean }): boolean {
  return o.voiceStarted && (!o.sameTrack || o.phase === 'paused' || o.phase === 'error' || o.phase === 'idle');
}
// The other way: how far into the take a moment of the music is, given the jumps so far (to record the next jump).
export function takeTimeFor(jumps: Jump[], from: number, trackT: number, rate = 1): number {
  const last = jumps[jumps.length - 1];
  return last ? last.at + (trackT - last.to) / rate : (trackT - from) / rate;
}
