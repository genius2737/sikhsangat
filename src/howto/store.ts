// Which slides are open, and what this phone remembers about them (never sent anywhere).
import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { cleanKept, FRESH, type Kept } from './logic';

const KEY = 'sangat-saathi:howto:v1';
type Now = { open: string | null; kept: Kept; ready: boolean };
let now: Now = { open: null, kept: FRESH, ready: false };
const heard = new Set<() => void>();
const set = (next: Partial<Now>) => { now = { ...now, ...next }; heard.forEach((f) => f()); };
const keep = (kept: Kept) => { set({ kept }); AsyncStorage.setItem(KEY, JSON.stringify(kept)).catch(() => {}); };
AsyncStorage.getItem(KEY).then((raw) => (raw ? cleanKept(JSON.parse(raw)) : FRESH)).catch(() => FRESH).then((kept) => set({ kept, ready: true }));

const listen = (f: () => void) => { heard.add(f); return () => { heard.delete(f); }; };
export const useHowto = (): Now => useSyncExternalStore(listen, () => now, () => now);
export const openHow = (key: string) => set({ open: key });
/** Closing marks the page as seen: from then on its button is the question mark in the top bar. */
export const closeHow = () => { const k = now.open; set({ open: null }); if (k) sawHow(k); };
export const sawHow = (k: string) => { if (!now.kept.seen.includes(k)) keep({ ...now.kept, seen: [...now.kept.seen, k] }); };
export const hideStrips = () => keep({ ...now.kept, strip: false });
