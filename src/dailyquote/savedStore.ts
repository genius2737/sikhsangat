// Saved quotes (feat_saved_quotes), kept on this phone: read once, shared by the Pangti screen and the Saved screen,
// written back on every change. Storage failing (web private mode) only means the list lasts until the app closes.
import { useCallback, useEffect, useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SAVED_QUOTES_KEY, cleanSavedQuotes, removeQuote, toggleQuote, type SavedQuote } from './saved';

let list: SavedQuote[] = [];
let loaded = false;
let ready = false;
const listeners = new Set<() => void>();
const notify = () => { for (const l of listeners) l(); };
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

function load() {
  if (loaded) return;
  loaded = true;
  AsyncStorage.getItem(SAVED_QUOTES_KEY)
    .then((raw) => {
      // A save made before the stored list arrived is kept on top of it.
      if (raw) { const kept = cleanSavedQuotes(raw); list = cleanSavedQuotes([...list, ...kept.filter((q) => !list.some((x) => x.key === q.key))]); }
    })
    .catch(() => {})
    .finally(() => { ready = true; notify(); });
}

function put(next: SavedQuote[]) {
  list = next;
  notify();
  AsyncStorage.setItem(SAVED_QUOTES_KEY, JSON.stringify(list)).catch(() => {});
}

export function useSavedQuotes(): { list: SavedQuote[]; ready: boolean; toggle: (q: SavedQuote) => void; remove: (key: string) => void } {
  const now = useSyncExternalStore(subscribe, () => list, () => list);
  const isReady = useSyncExternalStore(subscribe, () => ready, () => ready);
  useEffect(load, []);
  const toggle = useCallback((q: SavedQuote) => put(toggleQuote(list, q)), []);
  const remove = useCallback((key: string) => put(removeQuote(list, key)), []);
  return { list: now, ready: isReady, toggle, remove };
}
