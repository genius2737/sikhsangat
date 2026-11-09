// The kirtan line view's two choices (Show lines, text size), kept on this phone only. Same pattern as the other small
// stores: read once, shared by every mounted player, written back on change. Storage failing (web private mode) only
// means the defaults are used.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { DEFAULT_KIRTAN_PREFS, cleanKirtanPrefs, type KirtanPrefs } from './kirtansync';

const KEY = 'sangat.kirtanLines.v1';
let state: KirtanPrefs = { ...DEFAULT_KIRTAN_PREFS };
const listeners = new Set<() => void>();
let loaded = false;
function load() {
  if (loaded) return;
  loaded = true;
  AsyncStorage.getItem(KEY).then((raw) => { if (raw) { state = cleanKirtanPrefs(raw); listeners.forEach((l) => l()); } }).catch(() => {});
}

export function setKirtanPrefs(change: Partial<KirtanPrefs>) {
  state = cleanKirtanPrefs({ ...state, ...change });
  listeners.forEach((l) => l());
  AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
}

export function useKirtanPrefs(): KirtanPrefs {
  const [, tick] = useState(0);
  useEffect(() => {
    load();
    const l = () => tick((n) => n + 1);
    listeners.add(l);
    return () => { listeners.delete(l); };
  }, []);
  return state;
}
