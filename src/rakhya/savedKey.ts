// One saved list for the shabads of Sankat Mochan Shabad too (owner, 31 Dec 2026: "Prabh Kai Simran is saved, but the Saved page shows
// nothing"). They were kept in a list of their own, shown under everything else on the Saved page and left out of its count. A shabad saved
// here is now a saved item like every other, "rakhya:<id>": counted, with its own heading, in folders, and taken off there.
// Pure: no React, no storage. Tested in savedKey.test.mjs.
import type { FavSlice, Meta } from '../favourites/logic.ts';

export const rakhyaKey = (id: string) => `rakhya:${id}`;
export const rakhyaOf = (key: string): string | null => /^rakhya:([a-z]\d{1,4})$/.exec(key)?.[1] ?? null;
// The ids saved, the newest first.
export const savedIds = (favorites: string[]): string[] => favorites.map(rakhyaOf).filter((id): id is string => !!id).reverse();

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
