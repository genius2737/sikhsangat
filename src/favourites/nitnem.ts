// The Nitnem folder with ragis (feat_nitnem_folder): the pure parts, tested with Node (src/favourites/nitnem.test.mjs).
// It is the Favourites folder called Nitnem (job 105), not a second list: a Library track is saved as the key
// "track:<id>" with the bani as its title and the ragi as its sub line, so nothing here keeps its own data.
// Only the order of the folder's keys is the playing order. Play, resume and "not available" never touch Gurbani text.
// No React, no storage, no network.
import { addToFavourites, foldersOf, removeFromFolder, type FavSlice } from './logic.ts';

export const NITNEM_ID = 'f-nitnem';
export const NITNEM_NAME = 'Nitnem';
export const MAX_PLAY = 100; // the most tracks asked of the server for one "Play all"
export const trackKey = (id: string) => `track:${id}`;
// "local:..." is one of our own recordings (backend/kirtanlocal.js). Refused until 30 Dec 2026: the button said "Added" and nothing was.
const TRACK_ID = /^(local:)?[A-Za-z0-9_-]{1,64}$/;
export const isOwnId = (id: string) => id.startsWith('local:');
export const trackIdOf = (key: string) => (key.startsWith('track:') && TRACK_ID.test(key.slice(6)) ? key.slice(6) : '');

export type NitnemEntry = { key: string; trackId: string; title: string; ragi: string };

// The folder the person calls Nitnem: the example folder by its id, or any folder they named Nitnem.
export function nitnemFolderId(s: FavSlice): string | null {
  const f = s.favFolders.find((x) => x.id === NITNEM_ID) ?? s.favFolders.find((x) => x.name.trim().toLowerCase() === NITNEM_NAME.toLowerCase());
  return f ? f.id : null;
}
// The folder is brought back when the person had deleted it and now adds a recitation.
function withNitnemFolder(s: FavSlice): { slice: FavSlice; id: string } | null {
  const have = nitnemFolderId(s);
  if (have) return { slice: s, id: have };
  if (s.favFolders.some((f) => f.id === NITNEM_ID)) return null;
  return { slice: { ...s, favFolders: [...s.favFolders, { id: NITNEM_ID, name: NITNEM_NAME, keys: [] }] }, id: NITNEM_ID };
}

export const inNitnem = (s: FavSlice, key: string): boolean => {
  const id = nitnemFolderId(s);
  return !!id && foldersOf(s, key).includes(id);
};

// Adds one recitation (a bani by one ragi) to the end of the Nitnem folder. Other folders it is in are kept; adding
// twice changes nothing.
export function addToNitnem(s: FavSlice, item: { key: string; title: string; sub?: string }): FavSlice {
  if (!trackIdOf(item.key)) return s;
  const f = withNitnemFolder(s);
  if (!f) return s;
  const ids = foldersOf(f.slice, item.key);
  return addToFavourites(f.slice, item, ids.includes(f.id) ? ids : [...ids, f.id]);
}
// Takes it out of the Nitnem folder only. It stays saved in Favourites (and in any other folder).
export function removeFromNitnem(s: FavSlice, key: string): FavSlice {
  const id = nitnemFolderId(s);
  return id ? removeFromFolder(s, id, key) : s;
}

// The recitations in the playing order, each with its bani title and ragi. Other kinds in the folder are not played here.
export function nitnemEntries(s: FavSlice): NitnemEntry[] {
  const f = s.favFolders.find((x) => x.id === nitnemFolderId(s));
  if (!f) return [];
  const out: NitnemEntry[] = [];
  for (const key of f.keys) {
    const trackId = trackIdOf(key);
    if (!trackId || !s.favorites.includes(key)) continue;
    const m = s.favMeta[key];
    out.push({ key, trackId, title: m?.title || key, ragi: m?.sub || '' });
  }
  return out;
}

// Moves a recitation one place up (-1) or down (+1) in the folder. At the ends nothing changes. Only the folder's own
// order changes: other folders and the saved list are left as they are.
export function moveInNitnem(s: FavSlice, key: string, delta: -1 | 1): FavSlice {
  const id = nitnemFolderId(s);
  const f = s.favFolders.find((x) => x.id === id);
  if (!f) return s;
  const i = f.keys.indexOf(key), j = i + delta;
  if (i < 0 || j < 0 || j >= f.keys.length) return s;
  const keys = [...f.keys];
  [keys[i], keys[j]] = [keys[j], keys[i]];
  return { ...s, favFolders: s.favFolders.map((x) => (x.id === f.id ? { ...x, keys } : x)) };
}

// What is played: the entries in folder order whose track the server still serves (licensed and approved only: the
// Library answers 404 for anything else). A track that cannot be had is listed as missing, never played, never guessed.
export type PlayPlan<T> = { tracks: T[]; missing: NitnemEntry[]; tooMany: boolean };
export function planPlay<T extends { id: string; url: string }>(entries: NitnemEntry[], resolved: ReadonlyMap<string, T | null>): PlayPlan<T> {
  const tracks: T[] = [], missing: NitnemEntry[] = [];
  for (const e of entries.slice(0, MAX_PLAY)) {
    const t = resolved.get(e.trackId);
    if (t && t.id === e.trackId && /^https:\/\/\S+$/i.test(t.url)) tracks.push(t); else missing.push(e);
  }
  return { tracks, missing, tooMany: entries.length > MAX_PLAY };
}
// Where "Play all" starts: the recitation last played from this folder, else the first.
export const startAt = (tracks: { id: string }[], lastId: string | null): number => {
  const i = lastId ? tracks.findIndex((t) => t.id === lastId) : -1;
  return i < 0 ? 0 : i;
};

// ---------- where each recitation was left (kept on the phone only) ----------
export type Where = { at: number; of: number; t: number };
export type Left = { last: string | null; pos: Record<string, Where> };
export const NO_LEFT: Left = { last: null, pos: {} };
export const LEFT_KEY = 'sangat-saathi:nitnem-folder:v1';
export const RESUME_MIN_S = 10; // nearer the start than this, it plays from the start
export const RESUME_END_S = 20; // nearer the end than this, it plays from the start
const MAX_POS = 100;

export function parseLeft(raw: string | null): Left {
  try {
    const v = raw ? JSON.parse(raw) : null;
    if (!v || typeof v !== 'object') return NO_LEFT;
    const pos: Record<string, Where> = {};
    if (v.pos && typeof v.pos === 'object') {
      for (const [id, p] of Object.entries(v.pos as Record<string, any>).slice(0, MAX_POS)) {
        if (!TRACK_ID.test(id) || !p || typeof p.at !== 'number' || typeof p.of !== 'number' || !(p.at >= 0) || !(p.of > 0) || !isFinite(p.at + p.of)) continue;
        pos[id] = { at: p.at, of: p.of, t: typeof p.t === 'number' && isFinite(p.t) ? p.t : 0 };
      }
    }
    const last = typeof v.last === 'string' && TRACK_ID.test(v.last) ? v.last : null;
    return { last, pos };
  } catch { return NO_LEFT; }
}
// Notes the spot. A recording nearly done is forgotten (so the next time it starts from the beginning). The oldest
// notes are dropped past MAX_POS.
export function withPlace(l: Left, id: string, at: number, of: number, now = Date.now()): Left {
  if (!TRACK_ID.test(id) || !(of > 0) || !(at >= 0)) return l;
  const pos = { ...l.pos };
  if (at >= of - RESUME_END_S) delete pos[id]; else pos[id] = { at: Math.floor(at), of: Math.floor(of), t: now };
  const ids = Object.keys(pos);
  if (ids.length > MAX_POS) for (const old of ids.sort((a, b) => pos[a].t - pos[b].t).slice(0, ids.length - MAX_POS)) delete pos[old];
  return { last: id, pos };
}
export const resumeFrom = (l: Left, id: string, duration: number): number => {
  const p = l.pos[id];
  return p && p.at >= RESUME_MIN_S && p.at < duration - RESUME_END_S ? p.at : 0;
};
