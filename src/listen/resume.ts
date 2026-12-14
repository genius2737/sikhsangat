// Continue where I left off (feat_resume_listening): the last recording's position, kept on this phone only.
// One entry (bounded), written at most every WRITE_EVERY_S of playing. No React, so plain Node tests run it.
import type { ListenKind } from './logic.ts';

export const RESUME_KEY = 'sangat-saathi:listen-resume:v1';
export const WRITE_EVERY_S = 10; // playing seconds between saves
export const MIN_RESUME_S = 5; // before this the track just starts over
export const END_SLACK_S = 10; // within this of the end it is finished, not resumable

export type Resume = { key: string; kind: ListenKind; pos: number; dur: number; at: number };

const RECORDING = ['kirtan', 'library', 'vyakhya', 'sehaj'];
const num = (v: unknown) => (typeof v === 'number' && isFinite(v) && v >= 0 ? Math.floor(v) : 0);

// Anything damaged or unexpected is dropped, never thrown: a bad copy on disk cannot break the player.
export function parseResume(raw: string | null): Resume | null {
  try {
    const v = raw ? JSON.parse(raw) : null;
    if (!v || typeof v.key !== 'string' || v.key.length > 200 || !RECORDING.includes(v.kind)) return null;
    return { key: v.key, kind: v.kind, pos: num(v.pos), dur: num(v.dur), at: num(v.at) };
  } catch {
    return null;
  }
}

// Whether to save now: a different track, or WRITE_EVERY_S further on (or back, after a seek) than the last save.
export function shouldWrite(prev: Resume | null, key: string, pos: number): boolean {
  if (pos < MIN_RESUME_S) return false;
  if (!prev || prev.key !== key) return true;
  return Math.abs(Math.floor(pos) - prev.pos) >= WRITE_EVERY_S;
}

export const makeResume = (key: string, kind: ListenKind, pos: number, dur: number, now = Date.now()): Resume =>
  ({ key, kind, pos: num(pos), dur: num(dur), at: now });

// Seconds to start from for this item: 0 (from the start) when nothing saved for it, too early, or practically finished.
export function resumeAt(r: Resume | null, key: string): number {
  if (!r || r.key !== key || r.pos < MIN_RESUME_S) return 0;
  if (r.dur > 0 && r.dur - r.pos <= END_SLACK_S) return 0;
  return r.pos;
}

// "12:05" or "1:02:05", for the card.
export function clock(s: number): string {
  const t = Math.max(0, Math.floor(s));
  const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), x = t % 60;
  const p = (n: number) => String(n).padStart(2, '0');
  return h ? `${h}:${p(m)}:${p(x)}` : `${m}:${p(x)}`;
}
