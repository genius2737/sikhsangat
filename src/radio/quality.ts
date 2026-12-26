// The sound quality chosen for a station that has more than one, kept on this phone and shared by the Listen tab and the
// Radio screen (the station's name -> the id of the quality chosen). Until one is chosen the best plays.
import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'sangat-saathi:radio:quality:v1';
let chosen: Record<string, string> = {};
let read = false;
const heard = new Set<() => void>();
const tell = () => heard.forEach((f) => f());

function load() {
  if (read) return;
  read = true;
  AsyncStorage.getItem(KEY).then((raw) => {
    const v = raw ? JSON.parse(raw) : null;
    if (!v || typeof v !== 'object' || Array.isArray(v)) return;
    chosen = { ...Object.fromEntries(Object.entries(v).filter((x): x is [string, string] => typeof x[1] === 'string')), ...chosen };
    tell();
  }).catch(() => {});
}
const listen = (f: () => void) => { load(); heard.add(f); return () => { heard.delete(f); }; };
const now = () => chosen;

export function chooseQuality(station: string, quality: string) {
  chosen = { ...chosen, [station]: quality };
  tell();
  AsyncStorage.setItem(KEY, JSON.stringify(chosen)).catch(() => {});
}
export const useQualities = () => useSyncExternalStore(listen, now, now);

// Plain names in place of "128 kbps": the list is best first (src/listen/logic.ts mergeQualities).
export const qualityWords = (at: number, of: number) => (at === 0 ? 'Best sound' : at === of - 1 ? 'Uses the least internet' : 'Uses less internet');
