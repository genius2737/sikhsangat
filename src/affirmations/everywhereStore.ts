// Background affirmations: the person's choices, kept on this phone only (AsyncStorage). Nothing is sent anywhere.
import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_PREFS, cleanPrefs, type Prefs } from './everywhere';

const KEY = 'sangat-saathi:affirm-everywhere:v1';
let state: Prefs = DEFAULT_PREFS;
let loaded = false;
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

function ensureLoaded() {
  if (loaded) return;
  loaded = true;
  AsyncStorage.getItem(KEY).then((raw) => { state = cleanPrefs(raw); listeners.forEach((l) => l()); }).catch(() => {});
}

export function setEverywhere(change: Partial<Prefs>) {
  ensureLoaded();
  state = cleanPrefs({ ...state, ...change });
  listeners.forEach((l) => l());
  AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
}

export function useEverywhere(): Prefs {
  ensureLoaded();
  return useSyncExternalStore(subscribe, () => state, () => state);
}
