// Background voice: the person's choices (kept on this phone only, AsyncStorage) and the running session (memory only).
// The session is NEVER saved: after the app closes, nothing is running until the person presses Start again.
import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_BGVOICE, cleanBgVoice, nextPause, type BgVoicePrefs, type PauseWhy, type VoiceEvent } from './bgvoice';

const KEY = 'sangat-saathi:bg-voice:v1';
let prefs: BgVoicePrefs = DEFAULT_BGVOICE;
let loaded = false;
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
const emit = () => listeners.forEach((l) => l());

function ensureLoaded() {
  if (loaded) return;
  loaded = true;
  AsyncStorage.getItem(KEY).then((raw) => { prefs = cleanBgVoice(raw); emit(); }).catch(() => {});
}
export function setBgVoice(change: Partial<BgVoicePrefs>) {
  ensureLoaded();
  prefs = cleanBgVoice({ ...prefs, ...change });
  emit();
  AsyncStorage.setItem(KEY, JSON.stringify(prefs)).catch(() => {});
}
export function useBgVoice(): BgVoicePrefs {
  ensureLoaded();
  return useSyncExternalStore(subscribe, () => prefs, () => prefs);
}

// ---------- the running session ----------
export type StopReason = 'user' | 'battery' | 'notification';
// `why`: who paused it (the person, other sound, or a call). See nextPause in ./bgvoice.
export type Session = { running: boolean; paused: boolean; why: PauseWhy; startedAt: number; seed: number; waiting: boolean; stopped: StopReason | null };
const IDLE: Session = { running: false, paused: false, why: null, startedAt: 0, seed: 1, waiting: false, stopped: null };
let session: Session = IDLE;
const sub2 = new Set<() => void>();
const subscribeSession = (l: () => void) => { sub2.add(l); return () => { sub2.delete(l); }; };
const set = (s: Session) => { session = s; sub2.forEach((l) => l()); };

// Called only from the Start button.
export const startSession = () => set({ running: true, paused: false, why: null, waiting: false, stopped: null, startedAt: Date.now(), seed: Math.floor(Math.random() * 1e6) + 1 });
export const stopSession = (why: StopReason = 'user') => set({ ...IDLE, stopped: why });
// A reopened app finds the helper still running (it carries on after the app is closed): take that session up, with the same
// start time and order of lines, instead of starting a second one. One that was paused (by the person, or because other
// sound started) stays paused.
export const adoptSession = (startedAt: number, seed: number, paused = false) => set({ running: true, paused, why: paused ? 'user' : null, waiting: false, stopped: null, startedAt, seed });
// Pause, Play, and what the phone says about other sound.
export const voiceEvent = (e: VoiceEvent) => {
  if (!session.running) return;
  const next = nextPause(session, e);
  if (next.paused !== session.paused || next.why !== session.why) set({ ...session, ...next });
};
export const waitSession = (waiting: boolean) => { if (session.running && session.waiting !== waiting) set({ ...session, waiting }); };
export const getSession = () => session;

// ---------- the silent line that is playing now, for its moving bars ----------
export type SilentNow = { levels: string; startedAt: number; seconds: number };
let line: SilentNow | null = null;
const sub3 = new Set<() => void>();
export const setSilentNow = (v: SilentNow | null) => { if (v !== line) { line = v; sub3.forEach((l) => l()); } };
export const useSilentNow = () => useSyncExternalStore((l) => { sub3.add(l); return () => { sub3.delete(l); }; }, () => line, () => line);
// Seconds into it, or -1 when it is over: between two lines the bars rest.
export const silentAt = (v: SilentNow | null) => { const s = v ? (Date.now() - v.startedAt) / 1000 : -1; return v && s <= v.seconds ? s : -1; };
export const useSession = (): Session => useSyncExternalStore(subscribeSession, () => session, () => session);