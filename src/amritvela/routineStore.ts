// Amritvela routine (feat_amritvela_routine): the saved routine and today's place, kept on this phone only. One small
// module store, like src/readerState.ts, so the Amritvela screen, Home and the walk all see the same thing at once.
import { useEffect, useState, useSyncExternalStore } from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { localDay } from '@/reader/position';
import { readToday, useReaderState } from '@/readerState';
import {
  DEFAULT_ROUTINE, ROUTINE_KEY, cleanProgress, cleanRoutine, doneFlags, parseSaved, resumeAt, routineSteps, startedToday, stoppedAt,
  type Routine, type RoutineProgress, type RoutineSaved,
} from './routine';

let state: RoutineSaved = { routine: { ...DEFAULT_ROUTINE }, progress: null };
let loaded = false;
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function loadRoutine(): Promise<void> {
  if (!loading) {
    loading = AsyncStorage.getItem(ROUTINE_KEY)
      .then((raw) => { state = parseSaved(raw); })
      .catch(() => {})
      .finally(() => { loaded = true; emit(); });
  }
  return loading;
}

function update(fn: (s: RoutineSaved) => RoutineSaved) {
  state = fn(state);
  emit();
  // Written once the saved copy is in, so an early change can't wipe it.
  loadRoutine().then(() => AsyncStorage.setItem(ROUTINE_KEY, JSON.stringify(state)).catch(() => {}));
}

export const setRoutine = (r: Routine) => update((s) => ({ ...s, routine: cleanRoutine(r) }));
export const setProgress = (p: RoutineProgress) => update((s) => ({ ...s, progress: cleanProgress(p) }));

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
const get = () => state;
const isLoaded = () => loaded;

// The phone's own date, read again when the app comes back to the front and at local midnight, so a screen left open
// overnight (the routine, the walk, Home) shows the new day's progress and not yesterday's "complete".
export function useLocalDay(): string {
  const [day, setDay] = useState(() => localDay());
  useEffect(() => {
    const check = () => setDay(localDay());
    const sub = AppState.addEventListener('change', (a) => { if (a === 'active') check(); });
    let timer: ReturnType<typeof setTimeout>;
    const arm = () => {
      const now = new Date();
      const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1);
      timer = setTimeout(() => { check(); arm(); }, Math.max(1000, next.getTime() - now.getTime()));
    };
    arm();
    return () => { sub.remove(); clearTimeout(timer); };
  }, []);
  return day;
}

// The routine, its steps and today's state. `today` is the phone's own date; `done` comes from the "Read today" store.
export function useRoutine() {
  useEffect(() => { loadRoutine(); }, []);
  const s = useSyncExternalStore(subscribe, get);
  const ready = useSyncExternalStore(subscribe, isLoaded);
  const { state: rs, ready: readerReady } = useReaderState();
  const today = useLocalDay();
  const steps = routineSteps(s.routine);
  const readKeys = rs.read[today] ?? [];
  const done = doneFlags(steps, readKeys, s.progress, today);
  return {
    ready: ready && readerReady, routine: s.routine, progress: s.progress, today, steps, done,
    resume: resumeAt(done, s.progress, today), stopped: stoppedAt(s.progress, today, steps.length), started: startedToday(done, s.progress, today),
    isRead: (key: string) => readToday(rs, key),
  };
}
