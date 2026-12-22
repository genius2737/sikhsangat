// The Kirat posts sent from this phone, with the owner key the server gave for each (src/kirat/logic.ts, MineEntry).
// Kept on the device only. The key lets its author change or delete the post (backend/kirat.js); it is sent nowhere else.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { addEntry, parseMineEntries, type MineEntry } from './logic';

const KEY = 'sangat.kirat.mine.v1';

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
export const addMine = (e: MineEntry) => change((list) => addEntry(list, e));
export const dropMine = (id: string) => change((list) => list.filter((x) => x.id !== id));
export const retitleMine = (id: string, title: string, type: string) => change((list) => list.map((x) => (x.id === id ? { ...x, title, type } : x)));
