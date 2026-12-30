// What the harmonium teacher guide remembers (feat_harm_teacher): only the last round and a count, kept on this phone
// only (AsyncStorage, no network). The levels, marks and weak notes it reads are the tutor's own (./store.ts).
import { useCallback, useSyncExternalStore } from 'react';
import { makeStore } from '../hooks';
import { EMPTY_MEMORY, parseTeacherMemory, type TeacherMemory } from './teacher';

export const TEACHER_KEY = 'sangat-saathi:harmonium:teacher:v1';
const store = makeStore<TeacherMemory>(TEACHER_KEY, EMPTY_MEMORY, parseTeacherMemory);

export const clearTeacher = () => store.set(EMPTY_MEMORY);
export function useTeacherMemory() {
  const memory = useSyncExternalStore(store.subscribe, store.get);
  const ready = useSyncExternalStore(store.subscribe, store.ready);
  const update = useCallback((fn: (m: TeacherMemory) => TeacherMemory) => store.set(fn(store.get())), []);
  return { memory, ready, update, clear: clearTeacher };
}
