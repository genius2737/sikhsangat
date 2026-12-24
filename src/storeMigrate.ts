import { clampGoal, cleanDays, cleanGoals, cleanNote } from './simran/logic.ts';
import { cleanFav, SEED_FOLDERS } from './favourites/logic.ts';
import { cleanNumbers, cleanSettings, DEFAULT_SETTINGS, type Settings } from './settings.ts';

export type State = {
  version: number;
  settings: Settings;
  favorites: string[]; // keys like "bani:2", "ang:12", "hukamnama"
  favFolders: { id: string; name: string; keys: string[] }[]; // Favourites folders (feat_fav_folders); hold keys from `favorites`
  favMeta: Record<string, { title: string; sub?: string }>; // titles of saved things the phone cannot look up
  favSeeded: boolean; // the example folders Nitnem and Kirtan were made once
  pothiJoined: boolean; // Kirtan Pothi's own old list of saved shabads was put into `favorites` (src/favourites/savedShabads.ts)
  simran: Record<string, number>; // yyyy-mm-dd (local date) -> count
  simranGoals: Record<string, number>; // yyyy-mm-dd -> the goal that day, so changing the goal doesn't rewrite history
  // Save my progress online (feat_sync_saved_simran): the part of each day's count made on the person's other phones
  // (already in `simran`). This phone's own count is simran minus this. Empty unless the account has other phones.
  simranOthers: Record<string, number>;
  simranResets: Record<string, number>; // yyyy-mm-dd -> when Reset today was last pressed (ms), so the account can be told
  progress: Record<string, number>; // reader key -> scroll offset
  lastRead: Record<string, number>; // reader key -> when it was last opened or scrolled (ms since epoch)
};

export const VERSION = 2;

export const DEFAULT: State = {
  version: VERSION,
  settings: DEFAULT_SETTINGS,
  favorites: [],
  favFolders: SEED_FOLDERS,
  favMeta: {},
  favSeeded: true,
  pothiJoined: false,
  simran: {},
  simranGoals: {},
  simranOthers: {},
  simranResets: {},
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
    ...folderFields(saved),
    pothiJoined: saved.pothiJoined === true,
    simran: cleanDays(saved.simran),
    simranGoals: cleanGoals(saved.simranGoals),
    simranOthers: cleanDays(saved.simranOthers, (v) => v >= 0 && v <= 1e7),
    simranResets: cleanDays(saved.simranResets, (v) => v > 0),
    progress: cleanNumbers(saved.progress),
    lastRead: cleanNumbers(saved.lastRead),
  };
}

// Old saved lists keep every key; the folder fields are added beside them (the two example folders on first load).
function folderFields(saved: Partial<State>) {
  const f = cleanFav({ ...saved, favorites: Array.isArray(saved.favorites) ? saved.favorites.filter((k) => typeof k === 'string' && k.length > 0 && k.length <= 220) : [] });
  return { favFolders: f.favFolders, favMeta: f.favMeta, favSeeded: f.favSeeded };
}
