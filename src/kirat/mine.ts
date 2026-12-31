// The Kirat posts sent from this phone, with the owner key the server gave for each (src/kirat/logic.ts, MineEntry).
// Kept on the device only. The key lets its author change or delete the post (backend/kirat.js); it is sent nowhere else.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { addEntry, addOwnName, parseMineEntries, parseOwnNames, type MineEntry, type OwnName } from './logic';

const KEY = 'sangat.kirat.mine.v1';

export async function loadMine(): Promise<MineEntry[]> {
  try { return parseMineEntries(JSON.parse((await AsyncStorage.getItem(KEY)) || '[]')); } catch { return []; }
}
// One change at a time, so two quick changes never overwrite each other.
let queue: Promise<unknown> = Promise.resolve();
// How many times a post of this phone was sent, changed or deleted: the board, which stays open underneath, reads its list again when
// this moved (a deleted post was still listed there until the page was loaded again).
let changes = 0;
export const mineChanges = () => changes;
function change(fn: (list: MineEntry[]) => MineEntry[]): Promise<MineEntry[]> {
  const run = queue.then(async () => { const next = fn(await loadMine()); await AsyncStorage.setItem(KEY, JSON.stringify(next)); changes++; return next; });
  queue = run.catch(() => {});
  return run;
}

// The names this phone typed under Other (a category or a kind of post), offered again next time on this phone at once; everyone
// else is offered them after the post is approved (the server keeps those). Kept on the device only.
const OWN_KEY = 'sangat.kirat.own.v1';
export async function loadOwnNames(): Promise<OwnName[]> {
  try { return parseOwnNames(JSON.parse((await AsyncStorage.getItem(OWN_KEY)) || '[]')); } catch { return []; }
}
let ownQueue: Promise<unknown> = Promise.resolve();
export function addOwnNameKept(n: OwnName): Promise<OwnName[]> {
  const run = ownQueue.then(async () => { const next = addOwnName(await loadOwnNames(), n); await AsyncStorage.setItem(OWN_KEY, JSON.stringify(next)); return next; });
  ownQueue = run.catch(() => {});
  return run;
}
export const addMine =(e: MineEntry) => change((list) => addEntry(list, e));
export const dropMine = (id: string) => change((list) => list.filter((x) => x.id !== id));
export const retitleMine = (id: string, title: string, type: string) => change((list) => list.map((x) => (x.id === id ? { ...x, title, type } : x)));
