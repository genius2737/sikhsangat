import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { dayKey } from './simran/logic';
import type { Settings } from './settings';
import { addToFavourites as addFav, type FavSlice } from './favourites/logic';
import { joinPothi, POTHI_KEY } from './favourites/savedShabads.ts';
import { DEFAULT, type State } from './storeMigrate.ts';
import { mainStore } from './storeSaved.ts';
import { fromCopies, SAVED_KEY, SIMRAN_KEY } from './accounts/mirror.ts';

export type { Settings } from './settings';

const KEY = 'sangat-saathi:v1'; // the key stays the same across versions; `version` inside says what shape it is
// Reading and saving, the last good copy, and a damaged copy that is never written over: ./storeSaved.ts.
const saved = mainStore(AsyncStorage, KEY, { rescue: async () => { const [[, a], [, b]] = await AsyncStorage.multiGet([SAVED_KEY, SIMRAN_KEY]); return fromCopies(a, b); } });

type Ctx = {
  state: State;
  ready: boolean;
  whole: boolean; // false while the storage gave no answer, so that `state` may lack what is saved on this phone
  setSetting: <K extends keyof Settings>(k: K, v: Settings[K]) => void;
  toggleFav: (key: string) => void;
  isFav: (key: string) => boolean;
  addToFavourites: (item: { key: string; title: string; sub?: string }, folderIds?: string[]) => void; // feat_fav_folders: the one way to save anything
  updateFav: (fn: (s: FavSlice) => FavSlice) => void; // folder changes (create, rename, delete, move, import)
  addSimran: (n?: number) => void; // negative n undoes; today's count never goes below 0
  resetSimranToday: () => void;
  setProgress: (key: string, y: number) => void;
  clearProgress: () => void;
  markRead: (key: string) => void;
  // Save my progress online (feat_sync_saved_simran): puts the account's merged Saved items and Simran counts in.
  applySynced: (fn: (s: State) => Partial<Pick<State, 'favorites' | 'favFolders' | 'favMeta' | 'favSeeded' | 'simran' | 'simranOthers'>>) => void;
};

const AppCtx = createContext<Ctx>(null as unknown as Ctx);
// Dark mode on its own, so themed components (every verse row, card and button) re-render only when it
// changes, not on every Simran tap or saved reading position.
export const DarkContext = createContext(false); // DisplayProvider overrides it for "Same as phone"

export const todayKey = () => dayKey();

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>(DEFAULT);
  const [ready, setReady] = useState(false);
  const [whole, setWhole] = useState(false);

  useEffect(() => {
    // Kirtan Pothi's own old list of saved shabads joins Saved here, once (src/favourites/savedShabads.ts).
    Promise.all([saved.load(), AsyncStorage.getItem(POTHI_KEY).catch(() => undefined)])
      .then(([s, pothi]) => { setState(joinPothi(s, pothi)); setWhole(saved.whole()); })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);
  // When the storage could only be read now, what was saved comes in here, with what was done meanwhile added to it.
  const save = useCallback((s: State) => {
    saved.save(s).then((late) => { if (late) { setState(late); setWhole(true); } }, () => {});
  }, []);

  const latest = useRef(state);
  latest.current = state;
  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => save(state), 400);
    return () => clearTimeout(t);
  }, [state, ready]);

  // Save straight away when the app is backgrounded, so taps made just before closing aren't lost to the debounce.
  useEffect(() => {
    if (!ready) return;
    const sub = AppState.addEventListener('change', (s) => {
      if (s !== 'active') save(latest.current);
    });
    return () => sub.remove();
  }, [ready]);

  const setSetting = useCallback<Ctx['setSetting']>((k, v) => {
    setState((s) => {
      const next = { ...s, settings: { ...s.settings, [k]: v } };
      // Choosing light or dark stops following the phone.
      if (k === 'dark') next.settings.themeSystem = false;
      // A goal change applies to today too; past days keep the goal they had.
      if (k === 'simranGoal') next.simranGoals = { ...s.simranGoals, [todayKey()]: v as number };
      return next;
    });
  }, []);

  const toggleFav = useCallback((key: string) => {
    setState((s) => ({
      ...s,
      favorites: s.favorites.includes(key) ? s.favorites.filter((f) => f !== key) : [...s.favorites, key],
    }));
  }, []);

  const updateFav = useCallback((fn: (s: FavSlice) => FavSlice) => {
    setState((s) => {
      const next = fn({ favorites: s.favorites, favFolders: s.favFolders, favMeta: s.favMeta, favSeeded: s.favSeeded });
      return { ...s, favorites: next.favorites, favFolders: next.favFolders, favMeta: next.favMeta, favSeeded: next.favSeeded };
    });
  }, []);
  const addToFavourites = useCallback<Ctx['addToFavourites']>((item, folderIds) => updateFav((s) => addFav(s, item, folderIds)), [updateFav]);

  const addSimran = useCallback((n = 1) => {
    const k = todayKey();
    setState((s) => ({
      ...s,
      // Undo never goes below what the person's other phones counted (feat_sync_saved_simran; 0 otherwise).
      simran: { ...s.simran, [k]: Math.max(s.simranOthers[k] ?? 0, (s.simran[k] ?? 0) + n) },
      simranGoals: { ...s.simranGoals, [k]: s.settings.simranGoal },
    }));
  }, []);

  const resetSimranToday = useCallback(() => {
    const k = todayKey();
    // The other phones' part goes too, and the time is noted so the account clears it there (feat_sync_saved_simran).
    setState((s) => ({ ...s, simran: { ...s.simran, [k]: 0 }, simranOthers: { ...s.simranOthers, [k]: 0 }, simranResets: { ...s.simranResets, [k]: Math.max(Date.now(), (s.simranResets[k] ?? 0) + 1) } }));
  }, []);

  const setProgress = useCallback((key: string, y: number) => {
    setState((s) => ({ ...s, progress: { ...s.progress, [key]: y }, lastRead: { ...s.lastRead, [key]: Date.now() } }));
  }, []);

  const clearProgress = useCallback(() => {
    setState((s) => ({ ...s, progress: {} }));
  }, []);

  const markRead = useCallback((key: string) => {
    setState((s) => ({ ...s, lastRead: { ...s.lastRead, [key]: Date.now() } }));
  }, []);

  const applySynced = useCallback<Ctx['applySynced']>((fn) => {
    // Saved straight away, not after the usual wait: the account's copy is already on the phone, and the app may be
    // closed in the background before a delayed save would run.
    setState((s) => {
      const next = { ...s, ...fn(s) };
      save(next);
      return next;
    });
  }, []);

  const value = useMemo<Ctx>(
    () => ({ state, ready, whole, setSetting, toggleFav, isFav: (k) => state.favorites.includes(k), addToFavourites, updateFav, addSimran, resetSimranToday, setProgress, clearProgress, markRead, applySynced }),
    [state, ready, whole, setSetting, toggleFav, addToFavourites, updateFav, addSimran, resetSimranToday, setProgress, clearProgress, markRead, applySynced],
  );

  return (
    <AppCtx.Provider value={value}>
      <DarkContext.Provider value={!!state.settings.dark}>{children}</DarkContext.Provider>
    </AppCtx.Provider>
  );
}

export const useApp = () => useContext(AppCtx);
export const useDark = () => useContext(DarkContext);
