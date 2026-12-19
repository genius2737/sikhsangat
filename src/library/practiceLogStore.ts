// The practice log's store (feat_sing_log): kept on this phone only (AsyncStorage), read once and shared by every
// mounted karaoke card. Storage failing (web private mode) only means the log is not kept.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { addEntry, parseLog, type PracticeEntry } from './practiceLog';

const KEY = 'sangat.singLog.v1';
let log: PracticeEntry[] = [];
const listeners = new Set<() => void>();
// Read once. A session added before the read has finished waits for it, so it is added to what was kept and never
// writes over it.
let loading: Promise<void> | null = null;
function load(): Promise<void> {
  if (!loading) {
    loading = AsyncStorage.getItem(KEY)
      .then((raw) => { if (raw) { log = parseLog([...parseLog(raw), ...log]); listeners.forEach((l) => l()); } })
      .catch(() => {});
  }
  return loading;
}

export function addPractice(e: PracticeEntry) {
  load().then(() => {
    const next = addEntry(log, e);
    if (next === log) return;
    log = next;
    listeners.forEach((l) => l());
    AsyncStorage.setItem(KEY, JSON.stringify(log)).catch(() => {});
  });
}

export function clearPractice() {
  load().then(() => {
    log = [];
    listeners.forEach((l) => l());
    AsyncStorage.removeItem(KEY).catch(() => {});
  });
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
