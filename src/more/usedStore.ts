// What this person opens most (feat_more_used), kept on this device only and never sent: the rules are in src/more/used.ts.
// Nothing is read when the app starts: the store is read at the first opening, or when More or its row in Settings is shown.
import { useEffect, useRef, useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useGlobalSearchParams, useNavigationContainerRef, usePathname } from 'expo-router';
import { useContent } from '@/content';
import type { MoreRoute } from './sections';
import { addOpening, cleanUsed, NONE, step, type Trail, type Used } from './used';

const KEY = 'sangat-saathi:more-used:v1';
let now: Used | null = null; // null: not read yet
const heard = new Set<() => void>();
const set = (u: Used) => { now = u; heard.forEach((f) => f()); };

async function read(): Promise<Used> {
  const raw = await AsyncStorage.getItem(KEY);
  let kept: unknown = null;
  try { kept = raw ? JSON.parse(raw) : null; } catch { /* broken: counted from the beginning */ }
  return cleanUsed(kept, Date.now());
}
// One after another, and from the store each time, so that two windows of the website do not lose each other's openings. When the
// store cannot be read nothing is written over it.
let queue: Promise<unknown> = Promise.resolve();
const inTurn = (job: () => Promise<void>): Promise<void> => { const done = queue.then(job).catch(() => {}); queue = done; return done; };

export const loadUsed = (): Promise<void> => inTurn(async () => set(await read()));
const count = (tile: MoreRoute) => inTurn(async () => { const u = addOpening(await read(), tile, Date.now()); set(u); await AsyncStorage.setItem(KEY, JSON.stringify(u)); });
/** Forgets every opening. False when the store refused. */
export async function clearUsed(): Promise<boolean> {
  let gone = false;
  await inTurn(async () => { await AsyncStorage.removeItem(KEY); set(NONE); gone = true; });
  return gone;
}

export const usedNow = (): Used | null => now;
const listen = (f: () => void) => { heard.add(f); return () => { heard.delete(f); }; };
export function useUsed(): Used | null {
  const u = useSyncExternalStore(listen, usedNow, usedNow);
  useEffect(() => { loadUsed(); }, []);
  return u;
}

const POP_MS = 500; // the browser says "back" just before the page changes
/** Counts the parts of the app as they are opened, from anywhere: More, Home, Search or a link. Draws nothing (app/_layout.tsx). */
export function CountOpenings() {
  const on = useContent().on('more_used');
  const path = usePathname();
  const { heading } = useGlobalSearchParams();
  const nav = useNavigationContainerRef();
  const trail = useRef<Trail | null>(null);
  const popped = useRef(-POP_MS);
  // After a reload the navigator no longer knows the screens under this one; the browser's own Back still says what it is.
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const back = () => { popped.current = performance.now(); };
    window.addEventListener('popstate', back, true);
    return () => window.removeEventListener('popstate', back, true);
  }, []);
  useEffect(() => {
    const back = Platform.OS === 'web' && performance.now() - popped.current < POP_MS;
    const s = step(trail.current, { path, heading, key: (nav.getCurrentRoute() as { key?: string } | undefined)?.key, back });
    trail.current = s.trail;
    if (on && s.opened) count(s.opened);
  }, [path, heading]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
