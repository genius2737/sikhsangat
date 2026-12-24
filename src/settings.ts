// Pure settings helpers: the defaults and cleaning of saved settings.
// Only pure imports, so `node src/settings.test.mjs` can run them directly. The Simran goal and note are
// cleaned with src/simran/logic.ts by the store; here they only have to be the right type.
import { DISPLAY_DEFAULTS, cleanDisplay, type DisplayPrefs } from './display/logic.ts';
import { cleanOwnMeanings, isQuoteMeaning, type QuoteMeaning } from './dailyquote/meaning.ts';
import type { MeaningPrefs } from './library/rowsLogic.ts';

export type Settings = DisplayPrefs & { // DisplayPrefs: Settings > Display (feat_display_settings)
  fontSize: number;
  translit: boolean;
  english: boolean;
  punjabi: boolean;
  hindi: boolean; // Hindi meaning in the SGGS, Nitnem and Hukamnama readers, where BaniDB has it
  hindiTranslit: boolean; // Hindi (Devanagari) transliteration, same readers
  gurmukhi: boolean; // Gurmukhi line shown (feat_three_scripts lets it be hidden while Roman or Devanagari is on)
  larivaar: boolean;
  dark: boolean;
  hukamReminder: boolean;
  reminderHour: number;
  reminderMinute: number;
  simranGoal: number;
  simranNote: string; // optional line under the Simran circle
  simranBreath: boolean; // slow breathing ring (never shown when the OS asks for reduced motion)
  keepAwake: boolean; // screen stays on while reading (feat_keep_awake)
  smallPlayer: boolean; // the reader's player is folded to one small bar (feat_reader_small_player)
  keyboard: 'device' | 'app'; // in-app keyboard (feat_keyboard): the phone's own keyboard, or the in-app one on every box
  // Meaning language by section (feat_meaning_by_section; the Pangti one also by feat_quote_meaning_toggle),
  // src/dailyquote/meaning.ts. The defaults keep today's behaviour: the Pangti follows its screen's language, Nitnem the
  // shared reading choice.
  quoteMeaning: QuoteMeaning;
  nitnemMeanings: MeaningPrefs | null;
};

// Gurbani text size in the reader, in points.
export const MIN_FONT = 16;
export const MAX_FONT = 48;
export const FONT_STEP = 2;

export const DEFAULT_SETTINGS: Settings = {
  fontSize: 24,
  translit: false,
  english: true,
  punjabi: false,
  hindi: false,
  hindiTranslit: false,
  gurmukhi: true,
  larivaar: false,
  dark: false,
  hukamReminder: false,
  reminderHour: 6,
  reminderMinute: 0,
  simranGoal: 108,
  simranNote: '',
  simranBreath: false,
  keyboard: 'device',
  keepAwake: true,
  smallPlayer: true,
  quoteMeaning: 'same',
  nitnemMeanings: null,
  ...DISPLAY_DEFAULTS,
};

export const clampFont = (n: number) => Math.max(MIN_FONT, Math.min(MAX_FONT, Math.round(n)));

// A whole number from lo to hi, or null. Strings of digits from older or hand-edited data are accepted.
function whole(v: unknown, lo: number, hi: number): number | null {
  const n = typeof v === 'string' && v.trim() ? Number(v) : v;
  if (typeof n !== 'number' || !Number.isFinite(n)) return null;
  const r = Math.round(n);
  return r >= lo && r <= hi ? r : null;
}

// Saved settings of any version, with every value checked. A wrong type or out-of-range value
// falls back to its default, so bad saved data can never put NaN or a string into the reader or reminders.
export function cleanSettings(raw: unknown): Settings {
  const s = (raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}) as Record<string, unknown>;
  const d = DEFAULT_SETTINGS;
  const bool = (k: keyof Settings) => (typeof s[k] === 'boolean' ? (s[k] as boolean) : (d[k] as boolean));
  const font = whole(s.fontSize, 1, 1000);
  return {
    fontSize: font === null ? d.fontSize : clampFont(font),
    translit: bool('translit'),
    english: bool('english'),
    punjabi: bool('punjabi'),
    hindi: bool('hindi'),
    hindiTranslit: bool('hindiTranslit'),
    gurmukhi: s.gurmukhi === false ? false : true,
    larivaar: bool('larivaar'),
    dark: bool('dark'),
    hukamReminder: bool('hukamReminder'),
    reminderHour: whole(s.reminderHour, 0, 23) ?? d.reminderHour,
    reminderMinute: whole(s.reminderMinute, 0, 59) ?? d.reminderMinute,
    simranGoal: whole(s.simranGoal, 1, Number.MAX_SAFE_INTEGER) ?? d.simranGoal,
    simranNote: typeof s.simranNote === 'string' ? s.simranNote : d.simranNote,
    simranBreath: s.simranBreath === true,
    keyboard: s.keyboard === 'app' ? 'app' : 'device',
    keepAwake: s.keepAwake !== false,
    smallPlayer: s.smallPlayer !== false,
    quoteMeaning: isQuoteMeaning(s.quoteMeaning) ? s.quoteMeaning : d.quoteMeaning,
    nitnemMeanings: cleanOwnMeanings(s.nitnemMeanings),
    ...cleanDisplay(s),
  };
}

// Settings > Content: the server row. With no server there is nothing to ask, so it is plain words, not a button that
// does nothing. While it is asking it says so (and is not a button), so a tap is seen to do something.
export function contentRow(hasApi: boolean, online: boolean, checking: boolean): { label: string; canRefresh: boolean } {
  if (!hasApi) return { label: 'No server configured. Using built-in content.', canRefresh: false };
  if (checking) return { label: 'Checking the server…', canRefresh: false };
  return { label: online ? 'Connected. Tap to refresh.' : 'Server unreachable. Using saved content. Tap to retry.', canRefresh: true };
}

// Reader keys (e.g. "bani:2") to finite numbers. Anything else in saved data is dropped.
export function cleanNumbers(raw: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof v === 'number' && Number.isFinite(v)) out[k] = v;
  }
  return out;
}
