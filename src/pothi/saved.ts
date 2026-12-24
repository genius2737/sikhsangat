// The saved shabads on the Pothi screens. They are the app's own Saved list (src/store.tsx), so Pothi, My Gutka and Saved
// always agree (H13). Pothi keeps the same shabads in its first list for their first line and their text without internet.
import { useCallback, useEffect, useMemo } from 'react';
import { useApp } from '@/store';
import { mirrorSaved, moveShabad, restoreShabad, savedRefs, shabadKey, toggleShabad, withSaved } from '@/favourites/savedShabads';
import { FAV_ID, listById, refOf, type PothiState, type ShabadRef } from './logic';
import { loadShabad, update, usePothi } from './storage';

// Asks for the first line and the text of shabads that were saved elsewhere, one after the other. Each is asked for once
// per app start; without internet it stops, and the list shows their titles meanwhile.
const asked = new Set<number>();
let filling = false;
async function fill(refs: ShabadRef[]) {
  if (filling) return;
  filling = true;
  try {
    for (const r of refs) {
      if (r.first || asked.has(r.id)) continue;
      let full: ShabadRef;
      try { full = refOf((await loadShabad(r.id)).shabad); } catch (e) {
        if ((e as { status?: number } | null)?.status !== 404) return; // no internet: the next visit tries again
        asked.add(r.id); // BaniDB has no such shabad: the title that was kept goes on showing
        continue;
      }
      asked.add(r.id);
      update((s) => mirrorSaved(s, (listById(s, FAV_ID)?.items ?? []).map((x) => (x.id === full.id ? full : x))));
    }
  } finally { filling = false; }
}

// The Pothi's state with the saved shabads of the whole app as its first list.
export function usePothiLists(): PothiState {
  const st = usePothi();
  const { state, ready } = useApp();
  const refs = useMemo(() => savedRefs(state.favorites, state.favMeta, st), [state.favorites, state.favMeta, st]);
  useEffect(() => {
    // An empty Saved list may be one that failed to load, so nothing is cleared for it (as in app/favorites.tsx). Nor is Pothi's
    // own old list written over before it has joined Saved (joinPothi): what is in it would be lost.
    if (!ready || !state.pothiJoined || !state.favorites.length) return;
    update((s) => mirrorSaved(s, savedRefs(state.favorites, state.favMeta, s)));
    fill(refs);
  }, [refs, ready, state.pothiJoined]);
  return useMemo(() => (ready ? withSaved(st, refs) : st), [st, refs, ready]);
}

export function useSavedShabads() {
  const { state, isFav, updateFav } = useApp();
  return {
    has: (id: number) => isFav(shabadKey(id)),
    toggle: useCallback((r: ShabadRef) => updateFav((s) => toggleShabad(s, r)), [updateFav]),
    // Takes the shabad out and gives the step that puts it back.
    remove: (r: ShabadRef) => {
      const before = state;
      updateFav((s) => (s.favorites.includes(shabadKey(r.id)) ? toggleShabad(s, r) : s));
      return () => updateFav((s) => restoreShabad(s, before, r.id));
    },
    move: useCallback((id: number, step: 1 | -1) => updateFav((s) => moveShabad(s, id, step)), [updateFav]),
  };
}
