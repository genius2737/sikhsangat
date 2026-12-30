// Sing along and record: what is measured from a take, and how it is scored. Pure, no React, tested by
// src/library/singing.test.mjs.
//
// What a phone (or browser) can measure here without a speech model:
//  - timing: while recording, the microphone level is sampled with the recording's own clock, so each sample is known
//    against the karaoke line timings: did the singer sing while each line was sung, and how much did they sing
//    where no line is sung. That is real, and it is all this file scores today.
//  - words: whether the right words were sung needs speech recognition of Gurmukhi. None runs on the phone, so the
//    word part is "not checked" and the overall score is NOT given: the score must be led by the words (WEIGHTS),
//    and a timing-only number must never look like the full score.
//  - pitch: comes from the harmonium coach's pitch finder (src/harmonium/coach.ts) when it is listening; optional.
import type { KirtanTimings } from './kirtansync';

// Above this level (dBFS from the recorder's metering) the microphone hears singing, not room noise.
export const VOICE_DB = -42;
// A line counts as sung along when the voice is heard in at least this share of its samples.
export const LINE_SUNG = 0.3;
// How often the level is sampled while recording, in ms.
export const SAMPLE_MS = 200;
// The longest take, in seconds: a practice take, not a whole programme (the file stays small).
export const MAX_TAKE_S = 600;
// The track is taken to leak into the microphone when the level is up in this share of the time between lines...
export const LEAK_SHARE = 0.8;
// ...measured over at least this many seconds between lines.
export const LEAK_MIN_GAP_S = 5;
// Words lead the score. Timing and pitch only refine it.
export const WEIGHTS = { words: 0.7, timing: 0.2, pitch: 0.1 } as const;

export type LevelSample = { t: number; db: number }; // t: position in the kirtan recording (s), db: mic level
export type LineResult = { occurrence: number; lineId: number; start: number; end: number; voiced: number; sung: boolean };
export type TimingResult = { lines: LineResult[]; sungLines: number; totalLines: number; offShare: number; score: number | null; leak?: boolean };

// The sung occurrences a take covered: every occurrence that overlaps [from, to].
export function occurrencesIn(tm: KirtanTimings, from: number, to: number): number[] {
  const out: number[] = [];
  tm.sequence.forEach((o, i) => { if (o.end > from && o.start < to) out.push(i); });
  return out;
}

// harmonium: the singer played harmonium along during the take. Its sound between the lines is theirs, so the take is
// never marked as hearing the track then (C-4 review).
export function timingOf(tm: KirtanTimings, samples: LevelSample[], from: number, to: number, opts: { harmonium?: boolean } = {}): TimingResult {
  const idx = occurrencesIn(tm, from, to);
  const lines: LineResult[] = idx.map((i) => {
    const o = tm.sequence[i];
    const inside = samples.filter((s) => s.t >= o.start && s.t < o.end);
    const voiced = inside.length ? inside.filter((s) => s.db >= VOICE_DB).length / inside.length : 0;
    return { occurrence: i, lineId: o.lineId, start: o.start, end: o.end, voiced: +voiced.toFixed(2), sung: inside.length > 0 && voiced >= LINE_SUNG };
  });
  const outside = samples.filter((s) => !idx.some((i) => s.t >= tm.sequence[i].start && s.t < tm.sequence[i].end));
  const offShare = outside.length ? outside.filter((s) => s.db >= VOICE_DB).length / outside.length : 0;
  const sungLines = lines.filter((l) => l.sung).length;
  // No sung line inside the take (only alaap or a pause was recorded): nothing to score.
  const score = lines.length ? Math.round(100 * (0.85 * (sungLines / lines.length) + 0.15 * (1 - offShare))) : null;
  // Track in the microphone (no headphones, C-4): the level stays up between lines as much as during them, over at
  // least LEAK_MIN_GAP_S of instrument passages. Then a line "sung along" may be the ragi's voice from the speaker, so
  // the timing score is not given (never treat the recording's own voice as the singer's).
  const leak = !opts.harmonium && outside.length * SAMPLE_MS / 1000 >= LEAK_MIN_GAP_S && offShare >= LEAK_SHARE && lines.length > 0 && sungLines === lines.length;
  return { lines, sungLines, totalLines: lines.length, offShare: +offShare.toFixed(2), score: leak ? null : score, leak };
}

export type Parts = { words: number | null; timing: number | null; pitch: number | null };
export type Overall = { score: number | null; why: string };

// The overall score, 0 to 100, only when the words were checked. Missing pitch is left out and the rest re-weighted.
export function overallScore(p: Parts): Overall {
  if (p.words == null) return { score: null, why: 'No overall score: the words were not checked on this device, and the score is led by the words.' };
  let sum = WEIGHTS.words * p.words, w = WEIGHTS.words;
  if (p.timing != null) { sum += WEIGHTS.timing * p.timing; w += WEIGHTS.timing; }
  if (p.pitch != null) { sum += WEIGHTS.pitch * p.pitch; w += WEIGHTS.pitch; }
  return { score: Math.round(sum / w), why: p.pitch == null ? 'Words and timing (no pitch heard).' : 'Words, timing and pitch.' };
}

// Plain feedback from the timing result: what went well, and the first line to practise again.
export function feedbackOf(r: TimingResult): string[] {
  if (!r.totalLines) return ['No sung line was inside this take. Record while a line is being sung.'];
  if (r.leak) return ['The microphone heard sound between the lines as much as during them: most likely the track through the speaker, or a noisy room. Use headphones and record again: until then the timing is not scored, because the ragi\'s own voice could count as yours.'];
  const out: string[] = [];
  if (r.sungLines === r.totalLines) out.push(`You sang along with all ${r.totalLines} lines.`);
  else if (r.sungLines === 0) out.push('Your voice was not heard during the lines. Sing closer to the microphone, or check it is allowed.');
  else out.push(`You sang along with ${r.sungLines} of ${r.totalLines} lines.`);
  const miss = r.lines.find((l) => !l.sung);
  if (miss && r.sungLines > 0) out.push(`Practise again from ${clock(miss.start)}: your voice was not heard there.`);
  if (r.offShare > 0.5) out.push('Much of your singing was where no line is sung. Follow the lit line to come in on time.');
  return out;
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

// The exported file's name: the app's name first, so it is clear where it came from. Only safe characters.
export function takeFileName(title: string, at: Date, ext: string): string {
  const safe = String(title || 'Kirtan').normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, ' ').slice(0, 60) || 'Kirtan';
  const d = `${at.getFullYear()}-${String(at.getMonth() + 1).padStart(2, '0')}-${String(at.getDate()).padStart(2, '0')}`;
  return `Sangat Saathi practice - ${safe} - ${d}.${ext.replace(/^\./, '') || 'm4a'}`;
}

// Volume steps for the track and the voice when hearing a take back (no slider package in the app).
export const VOLUME_STEPS = [0, 0.25, 0.5, 0.75, 1] as const;
// The next step in that direction, also from a level between two steps (the harmonium starts at 80%).
export const stepVolume = (v: number, dir: 1 | -1) =>
  (dir > 0 ? VOLUME_STEPS.find((s) => s > v + 0.01) ?? 1 : [...VOLUME_STEPS].reverse().find((s) => s < v - 0.01) ?? 0);
