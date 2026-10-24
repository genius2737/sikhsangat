import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { AccessibilityInfo, AppState, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Speech from 'expo-speech';
import { useContent } from '@/content';
import { BASE_SOUND, LETTERS, NUKTA_LETTERS, SIGNS, VOWELS } from '@/data/gurmukhi';
import { useTheme } from '@/ui';
import {
  Answer, applyPlacement, dayKey, EMPTY_STATE, experience, Experience, LearnData, LearnState, parseState, record, toPassages, toSentences, toWords,
} from './logic';

// ---------- saved progress: on this device only, no account ----------
export const LEARN_KEY = 'sangat-saathi:learn:v1';
let state: LearnState = EMPTY_STATE;
let loaded = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
let loading: Promise<void> | null = null;
function load() {
  loading ??= AsyncStorage.getItem(LEARN_KEY).catch(() => null).then((raw) => { state = parseState(raw); loaded = true; emit(); });
  return loading;
}
function set(next: LearnState) {
  state = next; emit();
  AsyncStorage.setItem(LEARN_KEY, JSON.stringify(next)).catch(() => {});
}
const subscribe = (l: () => void) => { listeners.add(l); load(); return () => { listeners.delete(l); }; };

export function useLearn() {
  const s = useSyncExternalStore(subscribe, () => state);
  const ready = useSyncExternalStore(subscribe, () => loaded);
  const update = useCallback((patch: Partial<LearnState>) => set({ ...state, ...patch }), []);
  const answer = useCallback((a: Answer) => set(record(state, a, dayKey())), []);
  const place = useCallback((level: number) => set(applyPlacement(state, level)), []);
  const reset = useCallback(() => set({ ...EMPTY_STATE, age: state.age }), []);
  return { state: s, ready, update, answer, place, reset };
}

// Today's day key, refreshed when the app comes back to the foreground.
export function useToday() {
  const [today, setToday] = useState(dayKey);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (st) => { if (st === 'active') setToday(dayKey()); });
    return () => sub.remove();
  }, []);
  return today;
}

// ---------- content: admin lists (or the bundled seed) plus the letter data ----------
export function useLearnData(): LearnData {
  const { content } = useContent();
  return useMemo(() => ({
    letters: LETTERS, vowels: VOWELS, signs: SIGNS, nukta: NUKTA_LETTERS, base: BASE_SOUND,
    words: toWords(content.learn_words), sentences: toSentences(content.learn_sentences), passages: toPassages(content.learn_passages),
  }), [content.learn_words, content.learn_sentences, content.learn_passages]);
}

// ---------- how the games feel for this learner ----------
export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled().then((v) => { if (live) setReduced(v); }).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => { live = false; sub.remove(); };
  }, []);
  return reduced;
}
// On the web the answer is not reliable (it reports true without a screen reader), so it is only asked on phones.
export function useScreenReader() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (Platform.OS === 'web') return;
    let live = true;
    AccessibilityInfo.isScreenReaderEnabled().then((v) => { if (live) setOn(v); }).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('screenReaderChanged', setOn);
    return () => { live = false; sub.remove(); };
  }, []);
  return on;
}
export function useExperience(): Experience {
  const { state: s } = useLearn();
  const phone = useReducedMotion();
  return useMemo(() => experience(s.age ?? 'adults', s.mode, phone || s.reduceMotion), [s.age, s.mode, s.reduceMotion, phone]);
}

// Colours for the games. High contrast (seniors) uses full ink for secondary text and thicker outlines.
export function useLook(x: Experience) {
  const t = useTheme();
  return {
    t,
    ink: t.ink,
    sub: x.highContrast ? t.ink : t.sub,
    line: x.highContrast ? t.ink : t.line,
    border: x.highContrast ? 2 : 1,
    scale: x.textScale,
  };
}

// ---------- Hear it: the phone's own Punjabi voice, only when it has one ----------
let voice: Promise<boolean> | null = null;
function hasPunjabiVoice(): Promise<boolean> {
  const check = () => Speech.getAvailableVoicesAsync().then((vs) => vs.some((v) => /^pa([-_]|$)/i.test(v.language || '')));
  // Some phones (and browsers) list their voices a moment after start, so an empty list is checked once more.
  voice ??= check().then((ok) => ok || new Promise<boolean>((res) => setTimeout(() => check().then(res, () => res(false)), 1500))).catch(() => false);
  return voice;
}
export function useSpeech(rate = 1) {
  const [available, setAvailable] = useState(false);
  useEffect(() => {
    let live = true;
    hasPunjabiVoice().then((ok) => { if (live) setAvailable(ok); });
    return () => { live = false; Speech.stop(); };
  }, []);
  const speak = useCallback((text: string) => {
    if (!available || !text) return;
    Speech.stop();
    Speech.speak(text, { language: 'pa-IN', rate });
  }, [available, rate]);
  return { available, speak };
}
