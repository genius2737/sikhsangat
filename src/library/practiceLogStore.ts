// The practice log's store (feat_sing_log): kept on this phone only (AsyncStorage), read once and shared by every
// mounted karaoke card. Storage failing (web private mode) only means the log is not kept.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { addEntry, parseLog, type PracticeEntry } from './practiceLog';

const KEY = 'sangat.singLog.v1';
let log: PracticeEntry[] = [];
const listeners = new Set<() => void>();
let loaded = false;
function load() {
  if (loaded) return;
  loaded = true;
  AsyncStorage.getItem(KEY).then((raw) => { if (raw) { log = parseLog(raw); listeners.forEach((l) => l()); } }).catch(() => {});
}

export function addPractice(e: PracticeEntry) {
  const next = addEntry(log, e);
  if (next === log) return;
  log = next;
  listeners.forEach((l) => l());
  AsyncStorage.setItem(KEY, JSON.stringify(log)).catch(() => {});
}

export function clearPractice() {
  log = [];
  listeners.forEach((l) => l());
  AsyncStorage.removeItem(KEY).catch(() => {});
}

export function usePracticeLog(): PracticeEntry[] {
  const [, tick] = useState(0);
  useEffect(() => {
    load();
    const l = () => tick((n) => n + 1);
    listeners.add(l);
    return () => { listeners.delete(l); };
  }, []);
  return log;
}
