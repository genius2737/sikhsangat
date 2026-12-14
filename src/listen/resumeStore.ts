// Storage for the one resume entry (src/listen/resume.ts). Local only; cleared by Settings > Reset reading progress.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { RESUME_KEY, parseResume, type Resume } from './resume';

export const loadResume = (): Promise<Resume | null> => AsyncStorage.getItem(RESUME_KEY).then(parseResume, () => null);
export const saveResume = (r: Resume) => AsyncStorage.setItem(RESUME_KEY, JSON.stringify(r)).catch(() => {});
// The player also drops its in-memory copy when the entry is cleared.
let cleared = () => {};
export const onResumeCleared = (fn: () => void) => { cleared = fn; };
export const clearResume = () => { cleared(); return AsyncStorage.removeItem(RESUME_KEY); };
