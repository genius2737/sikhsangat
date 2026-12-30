// Harmonium tutor progress (feat_harm_tutor): the levels passed, the best marks and the weak notes, kept on this phone
// only (AsyncStorage, no network), so the tutor works offline and nothing about a learner leaves the phone.
import { useCallback, useSyncExternalStore } from 'react';
import { makeStore } from '../hooks';
import { EMPTY_PROGRESS, parseTutorProgress, type TutorProgress } from './lessons';

export const TUTOR_KEY = 'sangat-saathi:harmonium:tutor:v1';
const store = makeStore<TutorProgress>(TUTOR_KEY, EMPTY_PROGRESS, parseTutorProgress);

export const clearTutor = () => store.set(EMPTY_PROGRESS);
export function useTutorProgress() {
  const progress = useSyncExternalStore(store.subscribe, store.get);
  const ready = useSyncExternalStore(store.subscribe, store.ready);
  const update = useCallback((fn: (p: TutorProgress) => TutorProgress) => store.set(fn(store.get())), []);
  return { progress, ready, update, clear: clearTutor };
}
