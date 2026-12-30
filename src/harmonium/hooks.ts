import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { useIsFocused } from 'expo-router';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { onSynced } from '@/accounts/registry';
import { useContent } from '@/content';
import { useExperience } from '@/learn/hooks';
import { dayKey, streak } from '@/learn/logic';
import { sound } from '@/listen/oneSound';
import { usePracticeClock } from '@/harmhome/store';
import * as audio from './audio';
import { chaptersFor, courseFor } from './course';
import {
  completeStep, EMPTY_HARMONIUM, feel, HarmoniumState, KEY_COUNT, Lesson, markLesson, midiOf, parseHarmonium, parseRecordings, Piece, Recording,
  recordPiece, toExercises, toLessons, toMelodies, MAX_RECORDINGS,
} from './logic';

// ---------- saved progress: on this device (copied online only when signed in to Save my progress online; the learner's age group is Learn Gurmukhi / Punjabi's) ----------
export const HARMONIUM_KEY = 'sangat-saathi:harmonium:v1';
export const RECORDINGS_KEY = 'sangat-saathi:harmonium:recordings:v1';

export function makeStore<T>(key: string, empty: T, parse: (raw: string | null) => T) {
  let value = empty, loaded = false, loading: Promise<void> | null = null;
  const listeners = new Set<() => void>();
  const emit = () => listeners.forEach((l) => l());
  const load = () => (loading ??= AsyncStorage.getItem(key).catch(() => null).then((raw) => { value = parse(raw); loaded = true; emit(); }));
  // Save my progress online wrote a merged copy (already in storage): show it.
  onSynced(key, (raw) => { value = parse(raw); loaded = true; emit(); });
  return {
    get: () => value,
    ready: () => loaded,
    set(next: T) { value = next; emit(); AsyncStorage.setItem(key, JSON.stringify(next)).catch(() => {}); },
    // A change made from what is saved. Asked before the saved copy has been read (a page opened straight away), it waits
    // for it: a change made from the empty value would be written over everything kept so far.
    update(change: (now: T) => T) { const go = () => this.set(change(value)); if (loaded) go(); else load().then(go); },
    subscribe(l: () => void) { listeners.add(l); load(); return () => { listeners.delete(l); }; },
  };
}
const progress = makeStore<HarmoniumState>(HARMONIUM_KEY, EMPTY_HARMONIUM, parseHarmonium);
const recordings = makeStore<Recording[]>(RECORDINGS_KEY, [], parseRecordings);

// Start here: H1 to H10, and H11 to H13 (toward kirtan) when feat_harmonium_course_v2 is on.
export function useCourse() {
  const more = useContent().on('harmonium_course_v2');
  return useMemo(() => ({ course: courseFor(more), chapters: chaptersFor(more), more }), [more]);
}

export function useHarmonium() {
  const { course } = useCourse();
  const s = useSyncExternalStore(progress.subscribe, progress.get);
  const ready = useSyncExternalStore(progress.subscribe, progress.ready);
  const data = useHarmoniumData();
  const settings = useCallback((patch: Partial<HarmoniumState['settings']>) => {
    progress.update((cur) => ({ ...cur, settings: { ...cur.settings, ...patch } }));
  }, []);
  const played = useCallback((piece: Piece, passed: boolean, onTimeShare: number) => {
    progress.set(recordPiece(progress.get(), piece, passed, onTimeShare, data.lessons, data.pieces, dayKey()));
  }, [data]);
  const markDone = useCallback((lesson: Lesson) => progress.set(markLesson(progress.get(), lesson, dayKey())), []);
  // Start here: a finished step is saved on the phone and opens the next one. It also counts as a day of practice.
  const stepDone = useCallback((id: string) => {
    const cur = progress.get(), today = dayKey();
    const steps = completeStep(course, cur.steps, id);
    if (steps.length === cur.steps.length && cur.days.includes(today)) return;
    progress.set({ ...cur, steps, days: cur.days.includes(today) ? cur.days : [...cur.days, today].sort().slice(-400) });
  }, [course]);
  const reset = useCallback(() => progress.set({ ...EMPTY_HARMONIUM, settings: progress.get().settings }), []);
  return { state: s, ready, settings, played, markDone, stepDone, reset };
}
export const practiceStreak = (s: HarmoniumState, today = dayKey()) => streak(s.days, today);

export function useRecordings() {
  const list = useSyncExternalStore(recordings.subscribe, recordings.get);
  const add = useCallback((r: Recording) => recordings.set([r, ...recordings.get()].slice(0, MAX_RECORDINGS)), []);
  const remove = useCallback((id: string) => recordings.set(recordings.get().filter((r) => r.id !== id)), []);
  const removeAll = useCallback(() => recordings.set([]), []);
  return { list, add, remove, removeAll };
}

// ---------- content: admin lists (or the bundled seed) ----------
export function useHarmoniumData() {
  const { content } = useContent();
  return useMemo(() => {
    const lessons = toLessons(content.harmonium_lessons);
    const exercises = toExercises(content.harmonium_exercises);
    const melodies = toMelodies(content.harmonium_melodies);
    return { lessons, exercises, melodies, pieces: [...exercises, ...melodies] };
  }, [content.harmonium_lessons, content.harmonium_exercises, content.harmonium_melodies]);
}

// ---------- how it feels for this learner (Learn Gurmukhi / Punjabi's age group and switches) ----------
export function useFeel() {
  const x = useExperience();
  return useMemo(() => ({ x, f: feel(x) }), [x]);
}

// ---------- the instrument while a harmonium screen is open ----------
// Opens the players for the current Sa, keeps the drone in step with the settings, stops any other sound of the app,
// and goes quiet when the app leaves the foreground, another page opens over it or the screen closes.
// alongside (the karaoke card's "Play harmonium along", C-4): the kirtan keeps playing and there is no drone, because
// the recording's key is not known and a drone in another key would clash with it.
let open = 0;
// The screens whose drone may sound: the harmonium page in front (for a moment two, while one opens over another). Never the
// karaoke card's keys, which have no drone.
let inFront = 0;
// ownDrone (the Drone and practice screen): this screen runs its own drone, so the settings' Sa and Pa drone stays off.
export function useInstrument({ alongside = false, ownDrone = false }: { alongside?: boolean; ownDrone?: boolean } = {}) {
  const { state } = useHarmonium();
  const { shift, droneSa, dronePa, droneVolume } = state.settings;
  usePracticeClock(!alongside); // the time practised on the Learn Harmonium home (feat_harm_home); nothing while that is off
  // One sound at a time (src/listen/oneSound.ts): opening this page stops kirtan and any other sound. Kirtan started again from the
  // small player quietens the harmonium until its next key. Under another page it is silent and stops nobody.
  const here = useIsFocused();
  const [hushed, setHushed] = useState(false);
  const [turn] = useState(() => sound(() => { audio.allOff(); setHushed(true); }, 'lesson'));
  useEffect(() => turn.off, [turn]);
  useEffect(() => { if (here && !alongside) { setHushed(false); turn.starts(); } }, [here, alongside, turn]);
  useEffect(() => (hushed && here && !alongside ? audio.onNextKey(() => { setHushed(false); turn.starts(); }) : undefined), [hushed, here, alongside, turn]);
  // Reed sound (feat_harm_reed_sound, off by default): the richer synthesised reeds with bellows attack and release.
  // Declared before prepare() so the players are opened from the chosen set; a change reopens them and the drone.
  const reed = useContent().on('harm_reed_sound');
  useEffect(() => { audio.setReedSound(reed); }, [reed]);

  useEffect(() => {
    audio.prepare(Array.from({ length: KEY_COUNT }, (_, k) => midiOf(k, shift)));
  }, [shift, reed]);

  // Drone: middle Sa and the Pa below it, a calm low floor under the melody.
  const active = useRef(AppState.currentState === 'active');
  useEffect(() => {
    if (alongside || ownDrone) {
      // Notes only: quiet when the app leaves the foreground; the drone is left to the harmonium screens.
      const sub = AppState.addEventListener('change', (st) => { if (st !== 'active') audio.allOff(); });
      return () => sub.remove();
    }
    if (!here || hushed) return;
    inFront++;
    const apply = () => {
      const notes = [droneSa ? midiOf(12, shift) : null, dronePa ? midiOf(7, shift) : null].filter((m): m is number => m != null);
      audio.setDrone(active.current ? notes : [], droneVolume);
    };
    apply();
    const sub = AppState.addEventListener('change', (st) => {
      active.current = st === 'active';
      if (!active.current) audio.allOff(); else apply();
    });
    // A harmonium page that opens over this one (a piece over its lesson) keeps the drone going.
    return () => { sub.remove(); inFront--; setTimeout(() => { if (!inFront) audio.setDrone([], 0); }, 0); };
  }, [droneSa, dronePa, droneVolume, shift, active, alongside, ownDrone, reed, here, hushed]);
  useEffect(() => {
    // Several harmonium screens can be open at once (a piece over its lesson); the last one to close frees the players.
    open++;
    audio.prepareClicks();
    return () => { if (--open === 0) audio.release(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
}
