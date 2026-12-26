// The entries sent to Professionals from this phone, each with the key the server gave for it (src/professionals/logic.ts,
// MineEntry). Kept on this device only; the key goes nowhere but back to our own server (backend/professionals.js).
import AsyncStorage from '@react-native-async-storage/async-storage';
import { parseMineEntries, type MineEntry } from './logic';

const KEY = 'sangat.professionals.mine.v1';

export async function loadMine(): Promise<MineEntry[]> {
  try { return parseMineEntries(JSON.parse((await AsyncStorage.getItem(KEY)) || '[]')); } catch { return []; }
}
// One change at a time, so two quick changes never overwrite each other.
let queue: Promise<unknown> = Promise.resolve();
function change(fn: (list: MineEntry[]) => MineEntry[]): Promise<MineEntry[]> {
  const run = queue.then(async () => { const next = fn(await loadMine()); await AsyncStorage.setItem(KEY, JSON.stringify(next)); return next; });
  queue = run.catch(() => {});
  return run;
}
export const keepMine = (e: MineEntry) => change((list) => parseMineEntries([e, ...list.filter((x) => x.id !== e.id)]));
export const dropMine = (id: string) => change((list) => list.filter((x) => x.id !== id));
