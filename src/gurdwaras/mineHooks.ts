import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MINE_KEY, Mine, dayOf, follow, markVisited, toMine, unfollow, unmarkVisited } from './mine';

// My Gurdwaras, on this phone only (AsyncStorage). One copy in memory, shared by every card and the My Gurdwaras
// screen, so a tap on one is seen on the others at once. Nothing is sent anywhere.
type Basics = Parameters<typeof follow>[1];
let state: Mine[] = [];
let loaded: Promise<void> | null = null;
const listeners = new Set<(l: Mine[]) => void>();

const load = () => (loaded ??= AsyncStorage.getItem(MINE_KEY)
  .then((v) => { if (v) { state = toMine(v); listeners.forEach((f) => f(state)); } })
  .catch(() => {}));

// Every change starts from what is saved, so a tap that comes before the first read finishes is not lost.
async function commit(fn: (l: Mine[]) => Mine[]) {
  await load();
  state = fn(state);
  listeners.forEach((f) => f(state));
  AsyncStorage.setItem(MINE_KEY, JSON.stringify(state)).catch(() => {});
}

export function useMyGurdwaras() {
  const [list, setList] = useState<Mine[]>(state);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    listeners.add(setList);
    let alive = true;
    load().then(() => { if (alive) { setList(state); setReady(true); } });
    return () => { alive = false; listeners.delete(setList); };
  }, []);
  return {
    list, ready,
    follow: (p: Basics) => commit((l) => follow(l, p)),
    unfollow: (id: string) => commit((l) => unfollow(l, id)),
    markVisited: (p: Basics, day: string = dayOf()) => commit((l) => markVisited(l, p, day)),
    unmarkVisited: (id: string) => commit((l) => unmarkVisited(l, id)),
  };
}
