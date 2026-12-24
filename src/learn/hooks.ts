import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { AccessibilityInfo, AppState, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Speech from 'expo-speech';
import { onSynced } from '@/accounts/registry';
import { useContent } from '@/content';
import { useDisplay } from '@/display/context';
import { BASE_SOUND, LETTERS, NUKTA_LETTERS, SIGNS, VOWELS } from '@/data/gurmukhi';
import { COURSE, GURBANI_WORDS, INTRO_CHECK, MOOL_MANTAR, WRITING_TIP } from '@/data/course';
import { useTheme } from '@/ui';
import { sayAloud } from './say';
import {
  Answer, applyPlacement, CourseData, CourseState, dayKey, EMPTY_COURSE, EMPTY_STATE, experience, Experience, finishCheck, finishReading, LearnData, LearnState,
  parseCourse, parseState, record, recordCourse, setPage, toPassages, toSentences, toWords,
  addRound, FinishedRound, parseRounds, courseFinished, courseOpensLevel, currentStep, dueKeys, LAST_UNIT_LEVEL, skipTracing, syncReached,
} from './logic';

// ---------- saved progress: on this device (copied online only when signed in to Save my progress online) ----------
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
// Save my progress online wrote a merged copy (already in storage): show it.
onSynced(LEARN_KEY, (raw) => { state = parseState(raw); loaded = true; emit(); });

export function useLearn() {
  const s = useSyncExternalStore(subscribe, () => state);
  const ready = useSyncExternalStore(subscribe, () => loaded);
  const update = useCallback((patch: Partial<LearnState>) => set({ ...state, ...patch }), []);
  const answer = useCallback((a: Answer) => set(record(state, a, dayKey())), []);
  const place = useCallback((level: number) => set(applyPlacement(state, level)), []);
  const skipTrace = useCallback(() => set(skipTracing(state)), []);
  const reset = useCallback(() => set({ ...EMPTY_STATE, age: state.age }), []);
  return { state: s, ready, update, answer, place, skipTrace, reset };
}

// ---------- the step-by-step course: its own saved progress, also on this device only ----------
export const COURSE_KEY = 'sangat-saathi:learn:course:v1';
let course: CourseState = EMPTY_COURSE;
let courseLoaded = false;
const courseListeners = new Set<() => void>();
let courseLoading: Promise<void> | null = null;
function loadCourse() {
  courseLoading ??= AsyncStorage.getItem(COURSE_KEY).catch(() => null).then((raw) => {
    course = parseCourse(raw, COURSE); courseLoaded = true; courseListeners.forEach((l) => l());
  });
  return courseLoading;
}
function setCourse(next: CourseState) {
  course = next; courseListeners.forEach((l) => l());
  AsyncStorage.setItem(COURSE_KEY, JSON.stringify(next)).catch(() => {});
}
const subscribeCourse = (l: () => void) => { courseListeners.add(l); loadCourse(); return () => { courseListeners.delete(l); }; };
onSynced(COURSE_KEY, (raw) => { course = parseCourse(raw, COURSE); courseLoaded = true; courseListeners.forEach((l) => l()); });

export function useCourse() {
  const s = useSyncExternalStore(subscribeCourse, () => course);
  const ready = useSyncExternalStore(subscribeCourse, () => courseLoaded);
  const answer = useCallback((a: Answer) => setCourse(recordCourse(course, a, dayKey())), []);
  const finish = useCallback((index: number, results: { level: number; correct: boolean }[]) => setCourse(finishCheck(course, COURSE, index, results)), []);
  const read = useCallback((index: number) => setCourse(finishReading(course, COURSE, index)), []);
  const page = useCallback((stepId: string, n: number) => setCourse(setPage(course, stepId, n)), []);
  const reset = useCallback(() => setCourse(EMPTY_COURSE), []);
  return { course: s, ready, answer, finish, read, page, reset };
}
// One path (feat_learn_gurmukhi_v2): the step-by-step course leads, and passing a unit opens its game level.
// Runs where levels are shown or used, so the levels are right whichever screen opens first.
export function useCoursePath() {
  const on = useContent().on('learn_gurmukhi_v2');
  const learn = useLearn();
  const c = useCourse();
  const opens = courseOpensLevel(COURSE, c.course.passed);
  const { update } = learn;
  useEffect(() => {
    const next = syncReached(learn.state.reached, opens);
    if (on && learn.ready && c.ready && next !== learn.state.reached) update({ reached: next });
  }, [on, learn.ready, c.ready, opens, learn.state.reached, update]);
  const today = dayKey();
  const now = currentStep(c.course, COURSE);
  const finished = courseFinished(c.course, COURSE);
  // The course leads the Learn home until it is finished, or until the learner is past what it opens (placed or
  // practised beyond Level 5): then the levels lead again and the course stays a tile.
  const lead = on && !finished && learn.state.reached <= LAST_UNIT_LEVEL;
  return {
    on, ready: learn.ready && c.ready, finished, lead, started: c.course.passed.length > 0, now, title: COURSE[now]?.title ?? '', total: COURSE.length, opens,
    passed: COURSE.filter((st) => c.course.passed.includes(st.id)).length, due: dueKeys(c.course.items, today).length,
  };
}
export function useCourseData(): CourseData {
  const d = useLearnData();
  return useMemo(() => ({ ...d, steps: COURSE, gurbani: GURBANI_WORDS, mool: MOOL_MANTAR, introCheck: INTRO_CHECK, writingTip: WRITING_TIP }), [d]);
}

// ---------- finished rounds, for My progress: on this device only ----------
export const ROUNDS_KEY = 'sangat-saathi:learn:rounds:v1';
let rounds: FinishedRound[] | null = null;
const roundListeners = new Set<() => void>();
let roundsLoading: Promise<void> | null = null;
function loadRounds() {
  roundsLoading ??= AsyncStorage.getItem(ROUNDS_KEY).catch(() => null).then((raw) => { rounds = parseRounds(raw); roundListeners.forEach((l) => l()); });
  return roundsLoading;
}
function setRounds(next: FinishedRound[]) {
  rounds = next; roundListeners.forEach((l) => l());
  AsyncStorage.setItem(ROUNDS_KEY, JSON.stringify(next)).catch(() => {});
}
// Waits for the saved list first, so a round that ends early never overwrites it.
export function saveRound(name: string, right: number, total: number) {
  loadRounds().then(() => setRounds(addRound(rounds ?? [], { name, right, total, day: dayKey() })));
}
export const clearRounds = () => { loadRounds().then(() => setRounds([])); };
const subscribeRounds = (l: () => void) => { roundListeners.add(l); loadRounds(); return () => { roundListeners.delete(l); }; };
export const useRounds = () => useSyncExternalStore(subscribeRounds, () => rounds); // null until read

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
  const chosen = useDisplay().reduceMotion; // Settings > Display
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled().then((v) => { if (live) setReduced(v); }).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => { live = false; sub.remove(); };
  }, []);
  return chosen || reduced;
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
  const roomy = useContent().on('learn_roomy'); // Roomy layout (feat_learn_roomy): more space on every Learn screen
  return useMemo(() => ({ ...experience(s.age ?? 'adults', s.mode, phone || s.reduceMotion), roomy }), [s.age, s.mode, s.reduceMotion, phone, roomy]);
}

// The course is for complete beginners, so its text is never smaller than 1.15x.
export function useCourseExperience(): Experience {
  const x = useExperience();
  return useMemo(() => ({ ...x, textScale: Math.max(x.textScale, 1.15) }), [x]);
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
export function hasPunjabiVoice(): Promise<boolean> {
  const check = () => Speech.getAvailableVoicesAsync().then((vs) => vs.some((v) => /^pa([-_]|$)/i.test(v.language || '')));
  // Some phones (and browsers) list their voices a moment after start, so an empty list is checked once more.
  voice ??= check().then((ok) => ok || new Promise<boolean>((res) => setTimeout(() => check().then(res, () => res(false)), 1500))).catch(() => false);
  return voice;
}
// A Hindi voice, for the sounds Hindi shares with Punjabi (src/gurmukhi/sound.ts toDevanagari), when there is no Punjabi one.
let hindiVoice: Promise<boolean> | null = null;
export function hasHindiVoice(): Promise<boolean> {
  const check = () => Speech.getAvailableVoicesAsync().then((vs) => vs.some((v) => /^hi([-_]|$)/i.test(v.language || '')));
  hindiVoice ??= check().then((ok) => ok || new Promise<boolean>((res) => setTimeout(() => check().then(res, () => res(false)), 1500))).catch(() => false);
  return hindiVoice;
}
export function useSpeech(rate = 1) {
  const [available, setAvailable] = useState(false);
  const [checked, setChecked] = useState(false); // true once the phone has answered whether it has a Punjabi voice
  useEffect(() => {
    let live = true;
    hasPunjabiVoice().then((ok) => { if (live) { setAvailable(ok); setChecked(true); } });
    return () => { live = false; Speech.stop(); };
  }, []);
  const speak = useCallback((text: string) => {
    if (!available || !text) return;
    Speech.stop();
    sayAloud(text, { language: 'pa-IN', rate }); // Gurbani is refused there
  }, [available, rate]);
  return { available, checked, speak };
}
