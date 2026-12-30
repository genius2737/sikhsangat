import { useEffect, useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ARDAS_KEY, ardasMark, nitnemNow, type NitnemTime } from './nitnem/now';
import { cleanSaved, localDay, pruneDays, type Position } from './reader/position';

// Reader state kept apart from the main store (src/store.tsx): where each bani was left, which were read
// to the end on which day, and the auto-scroll speed. Reader keys are the same as the store's ("bani:2").
export type ReaderState = {
  pos: Record<string, Position>;
  read: Record<string, string[]>; // yyyy-mm-dd (local) -> reader keys read to the end that day
  speed: number; // auto-scroll px per tick, see SPEEDS
};

export const SPEEDS = [0.6, 1.2, 2] as const;
export const SPEED_LABELS = ['Slow', 'Medium', 'Fast'] as const;

const KEY = 'sangat-saathi:reader:v1';
const DEFAULT: ReaderState = { pos: {}, read: {}, speed: SPEEDS[1] };

let state: ReaderState = DEFAULT;
let loaded = false;
let loading: Promise<void> | null = null;
let speedChosen = false; // setSpeed was called in this session (before the load finished, it wins over the saved speed)
let saveTimer: ReturnType<typeof setTimeout> | null = null;
const listeners = new Set<() => void>();

export function loadReaderState(): Promise<void> {
  if (!loading) {
    loading = AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (!raw) return;
        // Damaged entries are dropped (cleanSaved), so a bad copy on disk can't break the reader.
        const saved = cleanSaved(JSON.parse(raw));
        // Anything written before the load finished wins over what was on disk.
        state = { ...DEFAULT, ...saved, speed: speedChosen ? state.speed : saved.speed ?? state.speed, pos: { ...saved.pos, ...state.pos }, read: { ...saved.read, ...state.read } };
      })
      .catch(() => {})
      .finally(() => { loaded = true; emit(); });
  }
  return loading;
}

function emit() { listeners.forEach((l) => l()); }

function update(fn: (s: ReaderState) => ReaderState) {
  state = fn(state);
  emit();
  if (saveTimer) clearTimeout(saveTimer);
  // Only write once the saved copy has been merged in, so an early write can't wipe it.
  saveTimer = setTimeout(() => { loadReaderState().then(() => AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {})); }, 300);
}

export function getReaderState() { return state; }
export function isReaderStateLoaded() { return loaded; }

// Hukamnama gets a new key each day, so keep only the most recently used positions.
const MAX_POS = 200;

export function savePosition(key: string, pos: Omit<Position, 'at'>) {
  update((s) => {
    let next = { ...s.pos, [key]: { ...pos, at: Date.now() } };
    const keys = Object.keys(next);
    if (keys.length > MAX_POS) next = Object.fromEntries(keys.sort((a, b) => next[b].at - next[a].at).slice(0, MAX_POS).map((k) => [k, next[k]]));
    return { ...s, pos: next };
  });
}

// Forget every saved position and "read today" mark. The speed is kept.
export async function clearReaderState() {
  await loadReaderState();
  update((s) => ({ ...s, pos: {}, read: {} }));
}

// Called when the reader reaches the end: counts as read today, and the next visit starts from the top. `part`: the part of
// the day the bani was opened from, for Ardas, which stands in all three (src/nitnem/now.ts partOfDay).
export function markFinished(key: string, part?: NitnemTime | null) {
  const day = localDay();
  update((s) => {
    const today = s.read[day] ?? [];
    const marks = [key, ...(key === ARDAS_KEY ? [ardasMark(part ?? nitnemNow(new Date().getHours()))] : [])].filter((k) => !today.includes(k));
    const prev = s.pos[key];
    return {
      ...s,
      pos: { ...s.pos, [key]: { verse: 0, ratio: 0, y: 0, of: prev?.of, at: Date.now(), done: true } },
      read: marks.length ? pruneDays({ ...s.read, [day]: [...today, ...marks] }) : s.read,
    };
  });
}

export function setSpeed(speed: number) {
  speedChosen = true;
  update((s) => ({ ...s, speed }));
}

export function readToday(s: ReaderState, key: string) {
  return (s.read[localDay()] ?? []).includes(key);
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => { listeners.delete(l); };
}

// Live reader state; loads from storage on first use. Check `ready` before trusting `pos`.
export function useReaderState() {
  useEffect(() => { loadReaderState(); }, []);
  const s = useSyncExternalStore(subscribe, getReaderState);
  const ready = useSyncExternalStore(subscribe, isReaderStateLoaded);
  return { state: s, ready };
}
