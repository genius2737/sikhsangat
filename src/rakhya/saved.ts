// The saved shabads of Sankat Mochan Shabad, from the app's one Saved list (./savedKey.ts). What an older version kept on its own is
// put there the first time one of these pages opens; the old list is emptied only once Saved holds all of it.
import { useEffect } from 'react';
import { useChrome } from '@/chrome/useChrome';
import { useAppLang } from '@/onboarding/store';
import { useApp } from '@/store';
import type { Meta } from '@/favourites/logic';
import { needText, type Entry } from './collection';
import { entryName } from './Row';
import { joinOld, rakhyaKey, savedIds } from './savedKey';
import { C, change, usePractice } from './storage';

export function useAboutShabad() {
  const ct = useChrome(), lang = useAppLang();
  return (r: Entry): Meta => ({ title: needText(C.needs[r.n], lang), sub: `${entryName(r, ct)} · ${ct('Ang {n}', { n: r.ang })}` });
}
export function useSavedShabads(): Entry[] {
  const { state, ready, whole, updateFav } = useApp();
  const old = usePractice().saved, about = useAboutShabad();
  useEffect(() => {
    if (!ready || !whole || !old.length) return; // Saved is not read yet, or could not be: nothing is moved
    const known = old.filter((id) => C.byId.has(id));
    if (known.some((id) => !state.favorites.includes(rakhyaKey(id)))) updateFav((s) => joinOld(s, known, (id) => about(C.byId.get(id)!)));
    else change((p) => ({ ...p, saved: p.saved.filter((id) => !known.includes(id) && C.byId.has(id)) }));
  }, [ready, whole, old, state.favorites]);
  return savedIds(state.favorites).map((id) => C.byId.get(id)).filter((r): r is Entry => !!r);
}
