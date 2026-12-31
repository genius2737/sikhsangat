// Vyakhya on the phone only: the Paath only / Paath with vyakhya choice, the speaker picked per bani or Ang range, and
// where each katha and each Sehaj Paath recording was left (so it resumes there). Nothing here leaves the phone.
import { useEffect, useRef, useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useListen } from '@/listen/PlayerProvider';
import { EMPTY, STORE_KEY, parseSaved, resumeAt, withPosition, type Mode, type Saved } from './logic';

let state: Saved = EMPTY;
let loaded = false;
const subs = new Set<() => void>();
const emit = () => subs.forEach((l) => l());
const persist = () => { AsyncStorage.setItem(STORE_KEY, JSON.stringify(state)).catch(() => {}); };
function set(next: Saved, save = true) { state = next; emit(); if (save && loaded) persist(); }
let loading: Promise<void> | null = null;
function load() {
  if (!loading) {
    loading = AsyncStorage.getItem(STORE_KEY)
      .then((raw) => { const disk = parseSaved(raw); loaded = true; set({ ...disk, pos: { ...disk.pos, ...state.pos } }, false); })
      .catch(() => { loaded = true; });
  }
  return loading;
}
const subscribe = (l: () => void) => { subs.add(l); load(); return () => { subs.delete(l); }; };

export function useVyakhyaSaved() {
  const s = useSyncExternalStore(subscribe, () => state, () => state);
  return {
    saved: s,
    setMode: (mode: Mode) => set({ ...state, mode }),
    setSpeaker: (topic: string, speaker: string) => set({ ...state, speaker: { ...state.speaker, [topic]: speaker } }),
  };
}

const SAVE_EVERY_S = 5;

// A Sehaj Paath recording is also started by the readers (at their own Ang) and by the one before it ending, so it goes to
// its saved spot only when that was asked for: on the Sehaj Paath page (src/sehajpaath).
let goOnKey: string | null = null;
export const goOnIn = (key: string) => { goOnKey = key; };

// Mounted once (app/_layout.tsx). While a katha or Sehaj Paath recording plays, its spot is noted every few seconds; when a
// recording with a saved spot is started again, it jumps there once it has loaded. Other audio in the app is left alone.
export function useVyakhyaResume() {
  const { item, phase, currentTime, duration, seekTo } = useListen();
  const key = item?.kind === 'vyakhya' || item?.kind === 'sehaj' ? item.key : null;
  const asked = item?.kind === 'vyakhya';
  const pending = useRef<string | null>(null);
  const lastSaved = useRef(0);
  // A new recording: remember to jump to its saved spot.
  useEffect(() => { pending.current = key && (asked || goOnKey === key) ? key : null; goOnKey = null; lastSaved.current = 0; if (key) load(); }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (key && phase === 'error') { pending.current = key; return; } // Try again goes back to where it broke off
    if (!key || duration <= 0) return;
    if (pending.current === key && (phase === 'playing' || phase === 'buffering' || phase === 'paused')) {
      pending.current = null;
      const at = resumeAt(state, key);
      if (at > 0 && at < duration - 5 && currentTime < at - 5) { seekTo(at); return; }
    }
    if (pending.current) return;
    if (Math.abs(currentTime - lastSaved.current) >= SAVE_EVERY_S) {
      lastSaved.current = currentTime;
      set(withPosition(state, key, currentTime, duration));
    }
  }, [key, phase, currentTime, duration, seekTo]);
}
