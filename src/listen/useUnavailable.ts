// The rows that are not available now (src/listen/unavailable.ts), shared by every screen: asked of our own server at
// most every ten minutes, and never in the way (no answer means nothing is marked).
import { useEffect, useMemo, useSyncExternalStore } from 'react';
import { API_URL } from '@/content';
import { ASK_EVERY_MS, NONE_UNAVAILABLE, cleanUnavailable, stateOf, withoutHidden, type FailList, type Unavailable, type UnavailableMap } from './unavailable';

let map: UnavailableMap = NONE_UNAVAILABLE;
let offAir: Record<string, number> = {};
let asked = 0;
let seen = 0; // bumped on every change, the store's snapshot
const heard = new Set<() => void>();
const changed = () => { seen++; heard.forEach((f) => f()); };
const subscribe = (f: () => void) => { heard.add(f); return () => { heard.delete(f); }; };

function ask() {
  if (!API_URL || Date.now() - asked < ASK_EVERY_MS) return;
  asked = Date.now();
  fetch(`${API_URL}/api/listen/unavailable`).then((r) => (r.ok ? r.json() : null)).then((j) => { if (j) { map = cleanUnavailable(j); changed(); } }).catch(() => {});
}

// A live video station whose player said it is not live: left out of the lists for an hour, then offered again.
export function markOffAir(list: FailList, id: string) { offAir = { ...offAir, [`${list}:${id}`]: Date.now() }; changed(); }

export function useUnavailable(): (list: FailList, id: string) => Unavailable | null {
  useSyncExternalStore(subscribe, () => seen, () => seen);
  useEffect(ask, []);
  return (list, id) => stateOf(map, offAir, list, id);
}

// The radio rows without the stations left out now (withoutHidden); the same array until that changes.
export function useAnswering(rows: unknown[], keep = ''): unknown[] {
  const snap = useSyncExternalStore(subscribe, () => seen, () => seen);
  useEffect(ask, []);
  return useMemo(() => withoutHidden(rows, (id) => stateOf(map, offAir, 'radio', id), keep), [rows, keep, snap]); // eslint-disable-line react-hooks/exhaustive-deps
}
