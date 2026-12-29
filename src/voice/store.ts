// Hear your lessons state kept on this phone: the saved preferences, whether Listen to me has the microphone,
// and which part of the screen is speaking (only one voice at a time). Nothing is sent anywhere.
import { useCallback, useMemo, useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useChromeLang } from '@/chrome/useChrome';
import { DEFAULT_PREFS, parsePrefs, savePrefs, voiceLangFor, type Lang, type VoicePrefs } from './logic';

export const VOICE_KEY = 'sangat-saathi:voice:v1';

function store<T>(initial: T) {
  let value = initial;
  const listeners = new Set<() => void>();
  return {
    get: () => value,
    set(next: T) { if (next === value) return; value = next; listeners.forEach((l) => l()); },
    subscribe(l: () => void) { listeners.add(l); return () => { listeners.delete(l); }; },
  };
}

// ---------- preferences ----------
const prefs = store<VoicePrefs>(DEFAULT_PREFS);
let loading: Promise<void> | null = null;
const load = () => (loading ??= AsyncStorage.getItem(VOICE_KEY).catch(() => null).then((raw) => { prefs.set(parsePrefs(raw)); }));
const subscribePrefs = (l: () => void) => { load(); return prefs.subscribe(l); };
export function usePrefs() {
  const saved = useSyncExternalStore(subscribePrefs, prefs.get);
  // Until a voice language is chosen in the tutor's settings, it is the language the app is in.
  const app = useChromeLang();
  const value = useMemo(() => ({ ...saved, lang: (saved.lang ?? voiceLangFor(app)) as Lang }), [saved, app]);
  const set = useCallback((patch: Partial<VoicePrefs>) => {
    const next = { ...prefs.get(), ...patch };
    prefs.set(next);
    AsyncStorage.setItem(VOICE_KEY, savePrefs(next)).catch(() => {});
  }, []);
  return [value, set] as const;
}

// ---------- Listen to me: the voice never speaks while the microphone listens ----------
const mic = store(false);
export const setMicOn = (on: boolean) => mic.set(on);
export const useMicOn = () => useSyncExternalStore(mic.subscribe, mic.get);

// ---------- one voice at a time ----------
// Whoever starts speaking claims the voice; the others pause. A human recording claims it too.
const owner = store<string | null>(null);
export const claim = (id: string) => owner.set(id);
export const ownerNow = () => owner.get();
export const useOwner = () => useSyncExternalStore(owner.subscribe, owner.get);
