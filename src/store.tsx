import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { clampGoal, cleanDays, cleanGoals, cleanNote, dayKey } from './simran/logic';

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
  simranNote: string; // optional line under the Simran circle
  simranBreath: boolean; // slow breathing ring (never shown when the OS asks for reduced motion)
};

type State = {
  version: number;
  settings: Settings;
  favorites: string[]; // keys like "bani:2", "ang:12", "hukamnama"
  simran: Record<string, number>; // yyyy-mm-dd (local date) -> count
  simranGoals: Record<string, number>; // yyyy-mm-dd -> the goal that day, so changing the goal doesn't rewrite history
  progress: Record<string, number>; // reader key -> scroll offset
  lastRead: Record<string, number>; // reader key -> when it was last opened or scrolled (ms since epoch)
};

const VERSION = 2;

const DEFAULT: State = {
  version: VERSION,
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
    simranNote: '',
    simranBreath: false,
  },
  favorites: [],
  simran: {},
  simranGoals: {},
  progress: {},
  lastRead: {},
};

const KEY = 'sangat-saathi:v1'; // the key stays the same across versions; `version` inside says what shape it is

// Loads saved data of any version. v1 (no version field) had the same shape minus the Simran extras;
// its day keys were UTC dates and are kept as they are (only taps made before 05:30 IST landed a day early).
// Anything malformed falls back to the default rather than crashing the app.
function migrate(raw: unknown): State {
  const saved = (raw && typeof raw === 'object' ? raw : {}) as Partial<State>;
  const settings = { ...DEFAULT.settings, ...(saved.settings && typeof saved.settings === 'object' ? saved.settings : {}) };
  settings.simranGoal = clampGoal(settings.simranGoal) ?? DEFAULT.settings.simranGoal;
  settings.simranNote = cleanNote(settings.simranNote);
  settings.simranBreath = settings.simranBreath === true;
  const obj = <T,>(v: unknown, d: T): T => (v && typeof v === 'object' && !Array.isArray(v) ? (v as T) : d);
  return {
    ...DEFAULT,
    ...saved,
    version: VERSION,
    settings,
    favorites: Array.isArray(saved.favorites) ? saved.favorites.filter((f) => typeof f === 'string') : [],
    simran: cleanDays(saved.simran),
    simranGoals: cleanGoals(saved.simranGoals),
    progress: obj(saved.progress, {}),
    lastRead: obj(saved.lastRead, {}),
  };
}

type Ctx = {
  state: State;
  ready: boolean;
  setSetting: <K extends keyof Settings>(k: K, v: Settings[K]) => void;
  toggleFav: (key: string) => void;
  isFav: (key: string) => boolean;
  addSimran: (n?: number) => void; // negative n undoes; today's count never goes below 0
  resetSimranToday: () => void;
  setProgress: (key: string, y: number) => void;
  clearProgress: () => void;
  markRead: (key: string) => void;
};

const AppCtx = createContext<Ctx>(null as unknown as Ctx);

export const todayKey = () => dayKey();

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>(DEFAULT);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) setState(migrate(JSON.parse(raw)));
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  const latest = useRef(state);
  latest.current = state;
  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {}), 400);
    return () => clearTimeout(t);
  }, [state, ready]);

  // Save straight away when the app is backgrounded, so taps made just before closing aren't lost to the debounce.
  useEffect(() => {
    if (!ready) return;
    const sub = AppState.addEventListener('change', (s) => {
      if (s !== 'active') AsyncStorage.setItem(KEY, JSON.stringify(latest.current)).catch(() => {});
    });
    return () => sub.remove();
  }, [ready]);

  const setSetting = useCallback<Ctx['setSetting']>((k, v) => {
    setState((s) => {
      const next = { ...s, settings: { ...s.settings, [k]: v } };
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

  const addSimran = useCallback((n = 1) => {
    const k = todayKey();
    setState((s) => ({
      ...s,
      simran: { ...s.simran, [k]: Math.max(0, (s.simran[k] ?? 0) + n) },
      simranGoals: { ...s.simranGoals, [k]: s.settings.simranGoal },
    }));
  }, []);

  const resetSimranToday = useCallback(() => {
    const k = todayKey();
    setState((s) => ({ ...s, simran: { ...s.simran, [k]: 0 } }));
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

  const value = useMemo<Ctx>(
    () => ({ state, ready, setSetting, toggleFav, isFav: (k) => state.favorites.includes(k), addSimran, resetSimranToday, setProgress, clearProgress, markRead }),
    [state, ready, setSetting, toggleFav, addSimran, resetSimranToday, setProgress, clearProgress, markRead],
  );

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

export const useApp = () => useContext(AppCtx);
