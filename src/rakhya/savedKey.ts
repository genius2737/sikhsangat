// One saved list for the shabads of Sankat Mochan Shabad too (owner, 31 Dec 2026: "Prabh Kai Simran is saved, but the Saved page shows
// nothing"). They were kept in a list of their own, shown under everything else on the Saved page and left out of its count. A shabad saved
// here is now a saved item like every other, "rakhya:<id>": counted, with its own heading, in folders, and taken off there.
// Pure: no React, no storage. Tested in savedKey.test.mjs.
import type { FavSlice, Meta } from '../favourites/logic.ts';

export const rakhyaKey = (id: string) => `rakhya:${id}`;
export const rakhyaOf = (key: string): string | null => /^rakhya:([a-z]\d{1,4})$/.exec(key)?.[1] ?? null;
// The ids saved, the newest first.
export const savedIds = (favorites: string[]): string[] => favorites.map(rakhyaOf).filter((id): id is string => !!id).reverse();

// One passage can have been saved under two of its ways (g87 and m49), from the time each had a page of its own. It is one saved item
// now: the one saved last stays, in every folder that either was in. Nothing else is touched; with nothing to join, s itself comes back.
export function joinRepeats(s: FavSlice, passage: (id: string) => string | null): FavSlice {
  const keep = new Map<string, string>(), gone = new Map<string, string>(); // passage -> the key that stays; a key that goes -> the key that stays
  const at = (key: string) => { const id = rakhyaOf(key); return id ? passage(id) : null; };
  for (const key of s.favorites) { const k = at(key); if (k) keep.set(k, key); }
  for (const key of s.favorites) { const k = at(key); if (k && keep.get(k) !== key) gone.set(key, keep.get(k)!); }
  if (!gone.size) return s;
  return {
    ...s,
    favorites: s.favorites.filter((k) => !gone.has(k)),
    favFolders: s.favFolders.map((f) => ({ ...f, keys: [...new Set(f.keys.map((k) => gone.get(k) || k))] })),
    favMeta: Object.fromEntries(Object.entries(s.favMeta).filter(([k]) => !gone.has(k))),
  };
}

// Puts the old list (the newest first) into Saved, in the order it was saved. Nothing saved is taken away or saved twice.
export function joinOld(s: FavSlice, old: string[], about: (id: string) => Meta | null): FavSlice {
  const favorites = [...s.favorites], favMeta = { ...s.favMeta };
  for (const id of [...old].reverse()) {
    const key = rakhyaKey(id), m = about(id);
    if (!m || favorites.includes(key)) continue;
    favorites.push(key); favMeta[key] = m;
  }
  return favorites.length === s.favorites.length ? s : { ...s, favorites, favMeta };
}
