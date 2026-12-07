import { clampGoal, cleanDays, cleanGoals, cleanNote } from './simran/logic.ts';
import { cleanNumbers, cleanSettings, DEFAULT_SETTINGS, type Settings } from './settings.ts';

export type State = {
  version: number;
  settings: Settings;
  favorites: string[]; // keys like "bani:2", "ang:12", "hukamnama"
  simran: Record<string, number>; // yyyy-mm-dd (local date) -> count
  simranGoals: Record<string, number>; // yyyy-mm-dd -> the goal that day, so changing the goal doesn't rewrite history
  progress: Record<string, number>; // reader key -> scroll offset
  lastRead: Record<string, number>; // reader key -> when it was last opened or scrolled (ms since epoch)
};

export const VERSION = 2;

export const DEFAULT: State = {
  version: VERSION,
  settings: DEFAULT_SETTINGS,
  favorites: [],
  simran: {},
  simranGoals: {},
  progress: {},
  lastRead: {},
};


// Loads saved data of any version. v1 (no version field) had the same shape minus the Simran extras;
// its day keys were UTC dates and are kept as they are (only taps made before 05:30 IST landed a day early).
// Anything malformed (wrong types, NaN, out of range) falls back to the default rather than crashing the app.
export function migrate(raw: unknown): State {
  const saved = (raw && typeof raw === 'object' ? raw : {}) as Partial<State>;
  const settings = cleanSettings(saved.settings);
  settings.simranGoal = clampGoal(settings.simranGoal) ?? DEFAULT.settings.simranGoal;
  settings.simranNote = cleanNote(settings.simranNote);
  return {
    ...DEFAULT,
    ...saved,
    version: VERSION,
    settings,
    favorites: Array.isArray(saved.favorites) ? [...new Set(saved.favorites.filter((f) => typeof f === 'string'))] : [],
    simran: cleanDays(saved.simran),
    simranGoals: cleanGoals(saved.simranGoals),
    progress: cleanNumbers(saved.progress),
    lastRead: cleanNumbers(saved.lastRead),
  };
}
