// Learn Harmonium home (feat_harm_home): the saved time practised and best game score, on this phone only, and the
// clock that counts the time. Works offline: nothing here uses the network.
import { useEffect, useSyncExternalStore } from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useContent } from '@/content';
import { dayKey } from '@/learn/logic';
import { addSeconds, EMPTY_PROGRESS, flagOn, type HomeProgress, parseProgress, recordScore } from './logic';

export const HOME_KEY = 'sangat-saathi:harmhome:v1';

let value: HomeProgress = EMPTY_PROGRESS, loaded = false, loading: Promise<void> | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const load = () => (loading ??= AsyncStorage.getItem(HOME_KEY).catch(() => null).then((raw) => {
  // Anything added while the saved copy was still being read is kept on top of it.
  const saved = parseProgress(raw);
  let merged = saved;
  for (const [d, s] of Object.entries(value.seconds)) merged = addSeconds(merged, d, s);
  if (value.best !== null) merged = recordScore(merged, value.best, value.bestDay ?? dayKey());
  value = merged; loaded = true; emit();
}));
const save = () => { AsyncStorage.setItem(HOME_KEY, JSON.stringify(value)).catch(() => {}); };
const subscribe = (l: () => void) => { listeners.add(l); load(); return () => { listeners.delete(l); }; };

export function useHomeProgress() {
  const p = useSyncExternalStore(subscribe, () => value);
  const ready = useSyncExternalStore(subscribe, () => loaded);
  return { progress: p, ready };
}

export async function addPracticeSeconds(secs: number, day = dayKey()) {
  await load();
  const next = addSeconds(value, day, secs);
  if (next === value) return;
  value = next; emit(); save();
}

// For the timing game (feat_harm_game): call this with the score at the end of a round. Only a new best is kept.
export async function recordGameScore(score: number, day = dayKey()) {
  await load();
  const next = recordScore(value, score, day);
  if (next === value) return;
  value = next; emit(); save();
}

export async function clearHomeProgress() {
  await load();
  value = EMPTY_PROGRESS; emit();
  await AsyncStorage.removeItem(HOME_KEY).catch(() => {});
}

// ---------- the practice clock ----------
// Counts the seconds a harmonium playing screen is open while the app is in front. One clock for all open screens (a
// piece over its lesson counts once). It adds to the day's total every 30 seconds and when the screen closes or the app
// goes to the background, so closing the app cannot lose more than half a minute.
const FLUSH_MS = 30_000, MAX_FLUSH_S = 90;
let users = 0, since = 0, timer: ReturnType<typeof setInterval> | null = null, sub: { remove: () => void } | null = null;
function flush(now = Date.now()) {
  if (!since) return;
  const secs = Math.min(MAX_FLUSH_S, (now - since) / 1000);
  since = now;
  if (secs >= 1) addPracticeSeconds(secs);
}
function startClock() {
  since = AppState.currentState === 'active' ? Date.now() : 0;
  timer = setInterval(() => flush(), FLUSH_MS);
  sub = AppState.addEventListener('change', (st) => {
    if (st === 'active') { if (!since) since = Date.now(); } else { flush(); since = 0; }
  });
}
function stopClock() {
  flush(); since = 0;
  if (timer) clearInterval(timer);
  sub?.remove();
  timer = null; sub = null;
}
export function usePracticeClock(active = true) {
  const { content } = useContent();
  const on = active && flagOn(content.config, 'harm_home');
  useEffect(() => {
    if (!on) return;
    if (users++ === 0) startClock();
    return () => { if (--users === 0) stopClock(); };
  }, [on]);
}
