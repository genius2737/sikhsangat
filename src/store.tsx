import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Settings = {
  fontSize: number;
  translit: boolean;
  english: boolean;
  punjabi: boolean;
  larivaar: boolean;
  dark: boolean;
  hukamReminder: boolean;
  reminderHour: number;
  reminderMinute: number;
  simranGoal: number;
};

type State = {
  settings: Settings;
  favorites: string[]; // keys like "bani:2", "ang:12", "hukamnama"
  simran: Record<string, number>; // yyyy-mm-dd -> count
  progress: Record<string, number>; // reader key -> scroll offset
  lastRead: Record<string, number>; // reader key -> when it was last opened or scrolled (ms since epoch)
};

const DEFAULT: State = {
  settings: {
    fontSize: 24,
    translit: false,
    english: true,
    punjabi: false,
    larivaar: false,
    dark: false,
    hukamReminder: false,
    reminderHour: 6,
    reminderMinute: 0,
    simranGoal: 108,
  },
  favorites: [],
  simran: {},
  progress: {},
  lastRead: {},
};

const KEY = 'sangat-saathi:v1';

type Ctx = {
  state: State;
  ready: boolean;
  setSetting: <K extends keyof Settings>(k: K, v: Settings[K]) => void;
  toggleFav: (key: string) => void;
  isFav: (key: string) => boolean;
  addSimran: (n?: number) => number;
  setProgress: (key: string, y: number) => void;
  markRead: (key: string) => void;
};

const AppCtx = createContext<Ctx>(null as unknown as Ctx);

export const todayKey = () => new Date().toISOString().slice(0, 10);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>(DEFAULT);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) {
          const saved = JSON.parse(raw) as Partial<State>;
          setState({ ...DEFAULT, ...saved, settings: { ...DEFAULT.settings, ...(saved.settings ?? {}) } });
        }
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {}), 400);
    return () => clearTimeout(t);
  }, [state, ready]);

  const setSetting = useCallback<Ctx['setSetting']>((k, v) => {
    setState((s) => ({ ...s, settings: { ...s.settings, [k]: v } }));
  }, []);

  const toggleFav = useCallback((key: string) => {
    setState((s) => ({
      ...s,
      favorites: s.favorites.includes(key) ? s.favorites.filter((f) => f !== key) : [...s.favorites, key],
    }));
  }, []);

  const addSimran = useCallback((n = 1) => {
    const k = todayKey();
    let next = 0;
    setState((s) => {
      next = (s.simran[k] ?? 0) + n;
      return { ...s, simran: { ...s.simran, [k]: next } };
    });
    return next;
  }, []);

  const setProgress = useCallback((key: string, y: number) => {
    setState((s) => ({ ...s, progress: { ...s.progress, [key]: y }, lastRead: { ...s.lastRead, [key]: Date.now() } }));
  }, []);

  const markRead = useCallback((key: string) => {
    setState((s) => ({ ...s, lastRead: { ...s.lastRead, [key]: Date.now() } }));
  }, []);

  const value = useMemo<Ctx>(
    () => ({ state, ready, setSetting, toggleFav, isFav: (k) => state.favorites.includes(k), addSimran, setProgress, markRead }),
    [state, ready, setSetting, toggleFav, addSimran, setProgress, markRead],
  );

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

export const useApp = () => useContext(AppCtx);
