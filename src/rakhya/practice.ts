// Counts, saved shabads, reminders and choices of Sankat Mochan Shabad, on this phone only. The shabads themselves are in
// ./storage: the player, which every opening of the website loads, counts with this file and does not bring their list (150 KB).
import { useEffect, useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { addCount, cleanPractice, EMPTY, type Practice } from './collection';

const KEY = 'sangat-saathi:rakhya:v1';
let state: Practice = EMPTY;
let ready: Promise<void> | null = null;
const listeners = new Set<() => void>();
const load = () => (ready ??= AsyncStorage.getItem(KEY).then((s) => { state = cleanPractice(s); listeners.forEach((l) => l()); }).catch(() => {}));
export const change = (f: (p: Practice) => Practice) => load().then(() => {
  const next = f(state);
  if (next === state) return;
  state = next;
  listeners.forEach((l) => l());
  AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
});
export function usePractice(): Practice {
  useEffect(() => { load(); }, []);
  return useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, () => state, () => state);
}
// Called by the player after each time through, also when the page is closed.
export const countOne = (id: string) => { change((p) => addCount(p, id, 1)); };
