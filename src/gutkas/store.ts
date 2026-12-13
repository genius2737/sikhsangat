// The banis a person added to their Nitnem (feat_gutkas_pothi), kept on this phone only (AsyncStorage). Nothing is sent.
import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { cleanExtra, toggleExtra } from './logic';

const KEY = 'sangat-saathi:gutkas:nitnem:v1';
let list: number[] = [];
let loaded = false;
let ready: Promise<void> = Promise.resolve();
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => { listeners.add(l); ensure(); return () => { listeners.delete(l); }; };
const get = () => list;

function ensure() {
  if (loaded) return;
  loaded = true;
  ready = AsyncStorage.getItem(KEY).then((raw) => { list = cleanExtra(raw); listeners.forEach((l) => l()); }).catch(() => {});
}

export const useExtraNitnem = () => useSyncExternalStore(subscribe, get, get);

export function toggleNitnemExtra(id: number) {
  ensure();
  ready.then(() => {
    list = toggleExtra(list, id);
    listeners.forEach((l) => l());
    AsyncStorage.setItem(KEY, JSON.stringify(list)).catch(() => {});
  });
}
