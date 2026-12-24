// Continue where I left off (feat_resume_listening): the last recording's position, kept on this phone only.
// One entry (bounded), written at most every WRITE_EVERY_S of playing. No React, so plain Node tests run it.
import { KINDS, isRecording, type ListenKind } from './logic.ts';
import { cleanHome } from './home.ts';

export const RESUME_KEY = 'sangat-saathi:listen-resume:v1';
export const WRITE_EVERY_S = 10; // playing seconds between saves
export const MIN_RESUME_S = 5; // before this the track just starts over
export const END_SLACK_S = 10; // within this of the end it is finished, not resumable

// `item`: what the Continue card needs to play the track again when it is not one of the Listen tab's own rows (a
// Kirtan library, Library, Sehaj Paath or vyakhya recording, a katha, dhadi, speech or SikhNet recording, the Hukamnama). Only an https address is kept; a saved copy on the phone
// is found again by the Library's own offline store, never from here.
export type ResumeItem = { id: string; title: string; artist: string; theme: string; url: string; page?: string; credit?: string; license?: string; home?: string };
export type Resume = { key: string; kind: ListenKind; pos: number; dur: number; at: number; item?: ResumeItem };

// Every kind the player plays except live radio, so a new kind is never forgotten here (critique H30).
const RECORDING: string[] = KINDS.filter(isRecording);
// A katha, dhadi, speech or SikhNet recording is named by its own address (src/pageaudio/logic.ts), so an id can be long.
const MAX_ID = 2000;
// The owner's private library (src/locallibrary): its addresses carry a sign-in, which is never written to the phone here.
const isPrivate = (key: string) => key.startsWith('private:');
const num = (v: unknown) => (typeof v === 'number' && isFinite(v) && v >= 0 ? Math.floor(v) : 0);
const str = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');
const https = (v: unknown) => (typeof v === 'string' && /^https:\/\/[^\s]+$/i.test(v) && v.length <= 2000 ? v : '');

// The snapshot kept with the position, or nothing when it is not usable (no id, no title or no https address).
export function cleanResumeItem(v: unknown, key: string): ResumeItem | undefined {
  const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;
  const id = str(o.id, MAX_ID), title = str(o.title, 200), url = https(o.url);
  if (isPrivate(key) || !id || !title || !url || !key.endsWith(`:${id}`)) return undefined;
  const out: ResumeItem = { id, title, artist: str(o.artist, 200), theme: str(o.theme, 200), url };
  const home = cleanHome(o.home);
  const page = https(o.page), credit = str(o.credit, 200), license = str(o.license, 300);
  if (page) out.page = page;
  if (credit) out.credit = credit;
  if (license) out.license = license;
  if (home) out.home = home;
  return out;
}

// Anything damaged or unexpected is dropped, never thrown: a bad copy on disk cannot break the player.
export function parseResume(raw: string | null): Resume | null {
  try {
    const v = raw ? JSON.parse(raw) : null;
    if (!v || typeof v.key !== 'string' || v.key.length > MAX_ID + 100 || !RECORDING.includes(v.kind)) return null;
    const item = cleanResumeItem(v.item, v.key);
    return { key: v.key, kind: v.kind, pos: num(v.pos), dur: num(v.dur), at: num(v.at), ...(item ? { item } : {}) };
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

export const makeResume = (key: string, kind: ListenKind, pos: number, dur: number, now = Date.now(), item?: unknown): Resume => {
  const it = item === undefined ? undefined : cleanResumeItem(item, key);
  return { key, kind, pos: num(pos), dur: num(dur), at: now, ...(it ? { item: it } : {}) };
};

// The item the Continue card plays. `listenRow`: it is one of the Listen tab's own rows (radio, or kirtan while Listen is
// on), so it plays only while it is still in the content (a removed row never comes back). Otherwise a recording plays
// from the snapshot saved with its position. `null`: nothing to continue.
export function continueItem<T extends { key: string }>(
  last: { key: string; kind: ListenKind } | null, rows: T[], r: Resume | null, listenRow: boolean,
): (T | (Omit<ResumeItem, 'license'> & { key: string; kind: ListenKind; note: string; license: string })) | null {
  if (!last) return null;
  if (listenRow) return rows.find((i) => i.key === last.key) ?? null;
  if (last.kind === 'radio' || !r || r.key !== last.key || !r.item) return null;
  return { ...r.item, key: r.key, kind: r.kind, note: '', license: r.item.license ?? '' };
}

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
