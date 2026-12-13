// Where each Nitnem-folder recitation was left, on the phone only. Mirrors the vyakhya resume (src/vyakhya/store.ts).
import { useEffect, useRef, useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useListen } from '@/listen/PlayerProvider';
import { useApp } from '@/store';
import { LEFT_KEY, NO_LEFT, nitnemEntries, parseLeft, resumeFrom, withPlace, type Left } from './nitnem';

let state: Left = NO_LEFT;
let loaded = false;
const subs = new Set<() => void>();
const set = (next: Left, save = true) => { state = next; subs.forEach((l) => l()); if (save && loaded) AsyncStorage.setItem(LEFT_KEY, JSON.stringify(state)).catch(() => {}); };
let loading: Promise<void> | null = null;
function load() {
  if (!loading) loading = AsyncStorage.getItem(LEFT_KEY).then((raw) => { loaded = true; const d = parseLeft(raw); set({ last: state.last ?? d.last, pos: { ...d.pos, ...state.pos } }, false); }).catch(() => { loaded = true; });
  return loading;
}
const subscribe = (l: () => void) => { subs.add(l); load(); return () => { subs.delete(l); }; };
export const useNitnemLeft = (): Left => useSyncExternalStore(subscribe, () => state, () => state);
export const readNitnemLeft = async (): Promise<Left> => { await load(); return state; };

const SAVE_EVERY_S = 5;

// Mounted once in the layout, with the switch on. While a Library recitation that is in the Nitnem folder plays, its
// spot is noted every few seconds; started again, it jumps back there once loaded. Other audio is left alone.
export function useNitnemResume(enabled: boolean) {
  const { item, phase, currentTime, duration, seekTo } = useListen();
  const { state: app } = useApp();
  const id = enabled && item?.kind === 'library' && nitnemEntries(app).some((e) => e.trackId === item.id) ? item.id : null;
  const pending = useRef<string | null>(null);
  const lastSaved = useRef(0);
  useEffect(() => { pending.current = id; lastSaved.current = 0; if (id) load(); }, [id]);
  useEffect(() => {
    if (!id || duration <= 0) return;
    if (pending.current === id && (phase === 'playing' || phase === 'buffering' || phase === 'paused')) {
      pending.current = null;
      const at = resumeFrom(state, id, duration);
      if (at > 0 && currentTime < at - 5) { seekTo(at); return; }
    }
    if (pending.current) return;
    if (Math.abs(currentTime - lastSaved.current) >= SAVE_EVERY_S) { lastSaved.current = currentTime; set(withPlace(state, id, currentTime, duration)); }
  }, [id, phase, currentTime, duration, seekTo]);
}
