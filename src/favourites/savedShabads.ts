// One saved list for shabads (fault H13). A shabad saved with Save sits in the app's own Saved list as "shabad:<id>"
// (src/store.tsx). Kirtan Pothi's "Saved shabads" and the first list of My Gutka show those same shabads; Pothi only keeps
// what it needs beside them (the first line in Gurmukhi, and the text for reading without internet).
// Before 24 December 2026 Pothi kept a list of its own: joinPothi puts everything in it into Saved, once.
// Pure: no React, no storage. Tested in savedShabads.test.mjs.
import { cleanState, FAV_ID, isShabadId, listById, type PothiState, type ShabadRef } from '../pothi/logic.ts';
import { plainRoman } from '../paath/logic.ts';
import { foldersOf, removeFromFavourites, restoreItem, type FavSlice, type Meta } from './logic.ts';

export const POTHI_KEY = 'sangat-saathi:pothi:v1';
export const shabadKey = (id: number) => `shabad:${id}`;
export function shabadOfKey(key: string): number | null {
  const m = /^shabad:(\d{1,6})$/.exec(key);
  const id = m ? Number(m[1]) : null;
  return isShabadId(id) ? id : null;
}
// What Saved shows for a shabad: its first line in Roman letters and its Ang.
export const savedItem = (r: ShabadRef) => ({ key: shabadKey(r.id), title: plainRoman(r.roman) || `Shabad ${r.id}`, sub: r.ang ? `Ang ${r.ang}` : undefined });

// Puts the shabads of Pothi's own old list into Saved. Nothing is taken away from either, nothing is saved twice, and it
// happens once (`pothiJoined`), so a shabad removed from Saved later does not come back. `raw` undefined: Pothi's list
// could not be read just now, so it is tried again at the next start.
export function joinPothi<S extends FavSlice & { pothiJoined: boolean }>(s: S, raw: string | null | undefined): S {
  if (s.pothiJoined || raw === undefined) return s;
  const favorites = [...s.favorites], favMeta: Record<string, Meta> = { ...s.favMeta };
  for (const r of listById(cleanState(raw), FAV_ID)?.items ?? []) {
    const { key, title, sub } = savedItem(r);
    if (!favorites.includes(key)) favorites.push(key);
    if (!favMeta[key]) favMeta[key] = sub ? { title, sub } : { title };
  }
  return { ...s, favorites, favMeta, pothiJoined: true };
}

// The saved shabads as Pothi shows them, in the order of Saved. What Pothi knows of a shabad (its first line) is used;
// one saved elsewhere has only its title until its text has been fetched (`first` is then empty).
export function savedRefs(favorites: string[], meta: Record<string, Meta>, st: PothiState): ShabadRef[] {
  const known = new Map<number, ShabadRef>();
  for (const r of [...st.lists.flatMap((l) => l.items), ...st.recent]) if (!known.get(r.id)?.first) known.set(r.id, r);
  return favorites.map(shabadOfKey).filter((id): id is number => id !== null).map((id) => {
    const k = known.get(id), m = meta[shabadKey(id)];
    if (k) return k;
    const ang = Number(/\d+/.exec(m?.sub ?? '')?.[0]);
    return { id, first: '', roman: m?.title || `Shabad ${id}`, ang: ang >= 1 && ang <= 1430 ? ang : null, raag: '' };
  });
}
// Pothi's lists with the saved shabads as the first one.
export const withSaved = (st: PothiState, refs: ShabadRef[]): PothiState => ({ ...st, lists: st.lists.map((l) => (l.id === FAV_ID ? { ...l, items: refs } : l)) });
// The same, to be kept by Pothi; null when it has them already.
export function mirrorSaved(st: PothiState, refs: ShabadRef[]): PothiState | null {
  const now = listById(st, FAV_ID)?.items ?? [];
  return JSON.stringify(now) === JSON.stringify(refs) ? null : withSaved(st, refs);
}

// Takes a shabad out of Saved, or puts it in (without touching any folder).
export function toggleShabad(s: FavSlice, r: ShabadRef): FavSlice {
  const { key, title, sub } = savedItem(r);
  if (s.favorites.includes(key)) return removeFromFavourites(s, key);
  return { ...s, favorites: [...s.favorites, key], favMeta: { ...s.favMeta, [key]: sub ? { title, sub } : { title } } };
}
// Undo of a removal: the shabad comes back at its place, with its title and in its folders, as they were in `before`.
export function restoreShabad(s: FavSlice, before: FavSlice, id: number): FavSlice {
  const key = shabadKey(id), at = before.favorites.indexOf(key);
  if (at < 0 || s.favorites.includes(key)) return s;
  const back = restoreItem(s, { key, meta: before.favMeta[key], folderIds: foldersOf(before, key) });
  if (!back.favorites.includes(key)) return s;
  const favorites = back.favorites.filter((k) => k !== key);
  favorites.splice(at, 0, key);
  return { ...back, favorites };
}
// Moves a shabad one step up or down among the saved shabads. Everything else in Saved keeps its place.
export function moveShabad(s: FavSlice, id: number, step: 1 | -1): FavSlice {
  const at = s.favorites.map((k, i) => (shabadOfKey(k) === null ? -1 : i)).filter((i) => i >= 0);
  const n = at.findIndex((i) => s.favorites[i] === shabadKey(id));
  const to = at[n + step];
  if (n < 0 || to === undefined) return s;
  const favorites = [...s.favorites];
  [favorites[at[n]], favorites[to]] = [favorites[to], favorites[at[n]]];
  return { ...s, favorites };
}
