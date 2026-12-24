import { useCallback, useMemo, useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { onSynced } from '@/accounts/registry';
import { CONFUSIONS } from '@/data/confusions';
import { CoachData, CoachState, EMPTY_COACH, noteMiss, noteRight, parseCoach, restoreMissed } from './coach';
import { clusters, courseWords, dayKey, unitsOf } from './logic';
import { useLearnData } from './hooks';

// ---------- what the coach remembers: on this device only, shared by the course, the levels and the games ----------
export const COACH_KEY = 'sangat-saathi:learn:coach:v1';
let state: CoachState = EMPTY_COACH;
let loaded = false;
const listeners = new Set<() => void>();
let loading: Promise<void> | null = null;
function load() {
  loading ??= AsyncStorage.getItem(COACH_KEY).catch(() => null).then((raw) => { state = parseCoach(raw); loaded = true; listeners.forEach((l) => l()); });
  return loading;
}
function set(next: CoachState) {
  if (next === state) return;
  state = next; listeners.forEach((l) => l());
  AsyncStorage.setItem(COACH_KEY, JSON.stringify(next)).catch(() => {});
}
const subscribe = (l: () => void) => { listeners.add(l); load(); return () => { listeners.delete(l); }; };
// Save my progress online wrote a merged copy (already in storage): show it.
onSynced(COACH_KEY, (raw) => { state = parseCoach(raw); loaded = true; listeners.forEach((l) => l()); });

export function useCoach() {
  const s = useSyncExternalStore(subscribe, () => state);
  const ready = useSyncExternalStore(subscribe, () => loaded);
  const d = useLearnData();
  const data: CoachData = useMemo(() => ({ letters: d.letters, vowels: d.vowels, signs: d.signs, words: courseWords(d), confusions: CONFUSIONS, clusters, unitsOf }), [d]);
  const miss = useCallback((unit: string | null) => set(noteMiss(state, unit, dayKey())), []);
  const right = useCallback((unit: string | null) => set(noteRight(state, unit)), []);
  // Clears the list and gives the step that brings it back.
  const clear = useCallback(() => { const old = state; set(EMPTY_COACH); return () => set(restoreMissed(state, old)); }, []);
  return { state: s, ready, data, miss, right, clear };
}
