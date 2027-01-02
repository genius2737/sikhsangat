// The saved shabads of Sankat Mochan Shabad, from the app's one Saved list (./savedKey.ts). What an older version kept on its own is
// put there the first time one of these pages opens; the old list is emptied only once Saved holds all of it.
import { useEffect } from 'react';
import { useChrome } from '@/chrome/useChrome';
import { useAppLang } from '@/onboarding/store';
import { useApp } from '@/store';
import type { Meta } from '@/favourites/logic';
import { needText, once, passageOf, type Entry } from './collection';
import { entryName } from './Row';
import { joinOld, joinRepeats, savedIds } from './savedKey';
import { C, change, usePractice } from './storage';

export function useAboutShabad() {
  const ct = useChrome(), lang = useAppLang();
  return (r: Entry): Meta => ({ title: needText(C.needs[r.n], lang), sub: `${entryName(r, ct)} · ${ct('Ang {n}', { n: r.ang })}` });
}
const passage = (id: string) => { const r = C.byId.get(id); return r ? passageOf(r) : null; };
// Each passage once, as the way it was saved by.
export function useSavedShabads(): Entry[] {
  const { state, ready, whole, updateFav } = useApp();
  const old = usePractice().saved, about = useAboutShabad();
  useEffect(() => {
    if (!ready || !whole || !old.length) return; // Saved is not read yet, or could not be: nothing is moved
    const known = old.filter((id) => C.byId.has(id));
    const has = new Set(savedIds(state.favorites).map(passage)); // saved by another of its ways is saved
    const missing = known.filter((id) => !has.has(passage(id)));
    if (missing.length) updateFav((s) => joinRepeats(joinOld(s, missing, (id) => about(C.byId.get(id)!)), passage));
    else change((p) => ({ ...p, saved: p.saved.filter((id) => !known.includes(id) && C.byId.has(id)) }));
  }, [ready, whole, old, state.favorites]);
  useEffect(() => {
    if (ready && whole && joinRepeats(state, passage) !== state) updateFav((s) => joinRepeats(s, passage));
  }, [ready, whole, state.favorites]); // eslint-disable-line react-hooks/exhaustive-deps
  const rows = savedIds(state.favorites).map((id) => C.byId.get(id)).filter((r): r is Entry => !!r);
  return once(C, rows).map((x) => x.fit[0]);
}
