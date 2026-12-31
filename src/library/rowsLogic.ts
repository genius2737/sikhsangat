// Karaoke in three languages (feat_karaoke_scripts, on by default): under each Gurmukhi line of a kirtan or paath
// track, BaniDB's Hindi (Devanagari) words, Roman words, English meaning and Hindi meaning for that same line. Pure
// (no React, no native modules), so it runs under plain Node tests (src/library/rowsLogic.test.mjs).
//
// Which rows show is the app's one reading choice (src/reading/choice.ts), remembered per person.
// Nothing is edited or invented: a row BaniDB has no text for is marked missing, and the screen says "not available" for
// it. The line being sung is lit in every row. Kirtan timing is per line, so the whole line is lit;
// where the timing is word by word (paath), Roman and Devanagari light word by word, but only when their word count
// equals the Gurmukhi line's, otherwise the whole line is lit.
import { TRANSLATORS, norm, type LineAids } from './kirtanText.ts';
import { tidyMeaning } from '../reader/closing.ts';
import { isSggsPlace } from './wordsync.ts';
import type { TextKey } from '../paath/logic.ts';

export type RowKey = 'gurmukhi' | 'devanagari' | 'roman' | 'pa' | 'en' | 'hi';
export const ROW_ORDER: RowKey[] = ['gurmukhi', 'devanagari', 'roman', 'en', 'hi']; // without feat_meanings_punjabi
export const ROW_KIND: Record<RowKey, 'script' | 'meaning'> = { gurmukhi: 'script', devanagari: 'script', roman: 'script', pa: 'meaning', en: 'meaning', hi: 'meaning' };
// `text` names the row's label in the app language (TEXT in src/paath/logic.ts).
export const ROW_LABEL: Record<RowKey, { text: TextKey; a11y: string }> = {
  gurmukhi: { text: 'rowGurmukhi', a11y: 'Gurmukhi, always shown' },
  devanagari: { text: 'rowDevanagari', a11y: 'Hindi words in Devanagari' },
  roman: { text: 'rowRoman', a11y: 'Words in English letters' },
  pa: { text: 'rowPa', a11y: 'Punjabi meaning' },
  en: { text: 'rowEn', a11y: 'English meaning' },
  hi: { text: 'rowHi', a11y: 'Hindi meaning' },
};
export const NOT_AVAILABLE = 'not available';

// The switches of the extra rows (Gurmukhi has none).
export type RowPrefs = { devanagari: boolean; roman: boolean; en: boolean; hi: boolean };
export const DEFAULT_ROW_PREFS: RowPrefs = { devanagari: false, roman: false, en: true, hi: false };
export const TOGGLE_KEYS = ['devanagari', 'roman', 'en', 'hi'] as const;
export type ToggleKey = (typeof TOGGLE_KEYS)[number];

// Saved choices of any version (an object or its JSON text), every value checked; anything else is the default.
export function cleanRowPrefs(raw: unknown): RowPrefs {
  let r: any = raw;
  if (typeof raw === 'string') { try { r = JSON.parse(raw); } catch { r = null; } }
  if (!r || typeof r !== 'object') return { ...DEFAULT_ROW_PREFS };
  const out = { ...DEFAULT_ROW_PREFS };
  for (const k of TOGGLE_KEYS) if (typeof r[k] === 'boolean') out[k] = r[k];
  return out;
}
export const toggleRow = (p: RowPrefs, k: ToggleKey): RowPrefs => ({ ...p, [k]: !p[k] });

// ---- Punjabi meaning first (feat_meanings_punjabi, off by default) ----
// While it is on, the meanings have their own three switches, all on by default, and sit right under the Gurmukhi in
// this order: Punjabi, Hindi, English. The Devanagari and Roman word rows keep their switches and follow. The Punjabi
// meaning is BaniDB's translation.pu.ss.unicode; a line without it says so, like the others. Meanings are per line, so word
// timing files are not touched.
export const MEANING_ORDER = ['pa', 'hi', 'en'] as const;
export type MeaningKey = (typeof MEANING_ORDER)[number];
export type MeaningPrefs = Record<MeaningKey, boolean>;
export const DEFAULT_MEANING_PREFS: MeaningPrefs = { pa: true, hi: false, en: false };
// Until the person chooses, one meaning shows: the one in the app's language.
export const defaultMeanings = (lang: MeaningKey): MeaningPrefs => ({ pa: lang === 'pa', hi: lang === 'hi', en: lang === 'en' });
export function cleanMeaningPrefs(raw: unknown, base: MeaningPrefs = DEFAULT_MEANING_PREFS): MeaningPrefs {
  let r: any = raw;
  if (typeof raw === 'string') { try { r = JSON.parse(raw); } catch { r = null; } }
  const out = { ...base };
  for (const k of MEANING_ORDER) if (typeof r?.[k] === 'boolean') out[k] = r[k];
  return out;
}
export const toggleMeaningRow = (p: MeaningPrefs, k: MeaningKey): MeaningPrefs => ({ ...p, [k]: !p[k] });
// The readers (Nitnem, Hukamnama, Guru Granth Sahib, Sehaj Paath, and Granths and Banis with Gutkas) always use these three switches, with or without
// feat_meanings_punjabi; that switch only puts the Punjabi meaning first. Until the person chooses, one meaning shows:
// the app language's, or the English one where the text has no meaning in that language. A choice the person made is
// kept as it is, even all three off.
export type MeaningChoice = { prefs: MeaningPrefs; chosen: boolean };
export function shownMeanings(choice: MeaningChoice, have: MeaningPrefs): MeaningPrefs {
  if (choice.chosen) return { ...choice.prefs };
  if (MEANING_ORDER.some((k) => choice.prefs[k] && have[k]) || !have.en) return { ...choice.prefs };
  return { pa: false, hi: false, en: true };
}
// The meanings really on screen for this text: switched on, and given by BaniDB. The reader names each under every line
// only when there are two or more (M8).
export const shownMeaningKeys = (on: MeaningPrefs, have: MeaningPrefs) => MEANING_ORDER.filter((k) => on[k] && have[k]);
// Meanings chosen before the one shared store: the three Settings switches (saved app state, `settings.english`,
// `.punjabi`, `.hindi`) and the Granths and Banis reader's own switches (saved sources state, `aids.english`,
// `.punjabi`, `.hindi`). Both started at English only, so a person who never changed either gets null (the new default,
// one meaning). Otherwise every meaning that was on in a changed one stays on: someone who had all three on keeps all
// three, someone who had turned English off keeps it off.
const LEGACY_DEFAULT: MeaningPrefs = { pa: false, hi: false, en: true };
export function legacyMeanings(appState: unknown, sourcesState: unknown): MeaningPrefs | null {
  const parse = (raw: unknown): any => { if (typeof raw !== 'string') return raw; try { return JSON.parse(raw); } catch { return null; } };
  const read = (o: any): MeaningPrefs | null => {
    if (!o || typeof o !== 'object') return null;
    const b = (v: unknown, d: boolean) => (typeof v === 'boolean' ? v : d);
    const m = { pa: b(o.punjabi, LEGACY_DEFAULT.pa), hi: b(o.hindi, LEGACY_DEFAULT.hi), en: b(o.english, LEGACY_DEFAULT.en) };
    return MEANING_ORDER.some((k) => m[k] !== LEGACY_DEFAULT[k]) ? m : null;
  };
  const changed = [read(parse(appState)?.settings), read(parse(sourcesState)?.aids)].filter((m): m is MeaningPrefs => !!m);
  if (!changed.length) return null;
  return { pa: changed.some((m) => m.pa), hi: changed.some((m) => m.hi), en: changed.some((m) => m.en) };
}
// The order the reader shows them in, and the order of their switches: Punjabi, Hindi, English with
// feat_meanings_punjabi, else Punjabi, English, Hindi.
export const readerMeaningOrder = (punjabiFirst: boolean): readonly MeaningKey[] => (punjabiFirst ? MEANING_ORDER : ['pa', 'en', 'hi']);
export const WORD_KEYS = ['devanagari', 'roman'] as const;
// Whether any extra text has to be asked from BaniDB.
export const rowsWanted = (p: RowPrefs, meanings?: MeaningPrefs) =>
  meanings ? WORD_KEYS.some((k) => p[k]) || MEANING_ORDER.some((k) => meanings[k]) : TOGGLE_KEYS.some((k) => p[k]);

// One row of a line. `text` is BaniDB's text unchanged; a missing row has no text.
export type LineRow = { key: RowKey; kind: 'script' | 'meaning'; text: string; missing: boolean };

// The rows for one line, in a fixed order, for the rows that are on. `gur` is the Gurmukhi of the timing file.
// `meanings` is given only while feat_meanings_punjabi is on.
// Meanings before the word rows while the Punjabi meaning comes first (feat_meanings_punjabi), else after them.
export function buildRows(gur: string, aids: LineAids | undefined, prefs: RowPrefs, meanings?: MeaningPrefs, meaningsFirst = true): LineRow[] {
  const rows: LineRow[] = [{ key: 'gurmukhi', kind: 'script', text: gur, missing: false }];
  const words = WORD_KEYS.filter((k) => prefs[k]);
  const meant = meanings ? readerMeaningOrder(meaningsFirst).filter((k) => meanings[k]) : [];
  const keys: Exclude<RowKey, 'gurmukhi'>[] = !meanings ? TOGGLE_KEYS.filter((k) => prefs[k]) : meaningsFirst ? [...meant, ...words] : [...words, ...meant];
  for (const k of keys) {
    const text = (k === 'pa' && aids?.paFallback ? '' : aids?.[k]) ?? '';
    rows.push({ key: k, kind: ROW_KIND[k], text: text && ROW_KIND[k] === 'meaning' ? tidyMeaning(text) : text, missing: !text });
  }
  return rows;
}

export const splitWords = (s: string): string[] => norm(s).split(/\s+/).filter(Boolean);
export const sameWordCount = (a: string, b: string) => { const n = splitWords(a).length; return n > 0 && n === splitWords(b).length; };

// How to light a row. `active`: this line is the one being sung. `word`: index of the word being sung when the timing is
// word by word (else null). A Roman or Devanagari row lights word by word only when its word count equals the Gurmukhi
// line's; every other case lights the whole line (or nothing when the line is not the current one).
export type Lit = { whole: boolean; word: number };
export function litFor(row: LineRow, gur: string, active: boolean, word: number | null): Lit {
  if (!active || row.missing) return { whole: false, word: -1 };
  const wordByWord = word != null && word >= 0 && (row.key === 'roman' || row.key === 'devanagari') && sameWordCount(gur, row.text);
  return wordByWord ? { whole: false, word: word as number } : { whole: true, word: -1 };
}

// ---- Ahead-of-time fetching for word-timed (paath) tracks: BaniDB's ang answers, one per ang ----
export const AHEAD_ANGS = 2;
// The angs to have loaded when the singer is at line `focus`: its own ang and the next AHEAD_ANGS different ones after it
// (SGGS angs only, in the order they come in the track).
export function angsAhead(lines: { ang: number | null; line: number | null }[], focus: number, ahead = AHEAD_ANGS): number[] {
  const out: number[] = [];
  for (let i = Math.max(0, focus); i < lines.length && out.length < ahead + 1; i++) {
    const { ang, line } = lines[i];
    if (isSggsPlace(ang, line) && !out.includes(ang as number)) out.push(ang as number);
  }
  return out;
}
// What to ask BaniDB's ang answer for: line number -> the line's Gurmukhi (the words of the timing file joined).
export function wantOfAng(lines: { ang: number | null; line: number | null; words: { w: string }[] }[], ang: number): Map<number, string> {
  const m = new Map<number, string>();
  for (const l of lines) if (l.ang === ang && isSggsPlace(l.ang, l.line) && !m.has(l.line as number)) m.set(l.line as number, l.words.map((w) => w.w).join(' '));
  return m;
}
// The angs held in memory: the 50 used most recently. Older ones are read again from the phone's copy when needed.
export const ANG_CACHE_MAX = 50;
export function keepRecent<T>(cache: Map<string, T>, key: string, value: T, max = ANG_CACHE_MAX): void {
  cache.delete(key); // a Map keeps the order of insertion, so adding again makes it the newest
  cache.set(key, value);
  for (const old of cache.keys()) { if (cache.size <= max) break; cache.delete(old); }
}

export const angUrl = (ang: number) => `https://api.banidb.com/v2/angs/${ang}/G`;

// The credit line for the rows that are on: the translation keys used, by BaniDB's own names.
export function rowsCredit(used: Iterable<string>, prefs: RowPrefs, meanings?: MeaningPrefs): string {
  const on: string[] = meanings ? MEANING_ORDER.filter((k) => meanings[k]) : [prefs.en ? 'en' : '', prefs.hi ? 'hi' : ''].filter(Boolean);
  const at = (k: string) => on.indexOf(k.split('.')[0]);
  const keys = [...new Set([...used].filter((k) => at(k) >= 0))];
  if (meanings) keys.sort((a, b) => at(a) - at(b));
  // Whose meaning it is, by name (never BaniDB's short key); BaniDB itself is named already.
  const names = [...new Set(keys.map((k) => TRANSLATORS[k]).filter((n) => n && n !== 'BaniDB'))];
  return names.length ? `Text and meanings: BaniDB (${names.join(', ')})` : 'Text and meanings: BaniDB';
}

// ---- One switch for every audio screen ----
// feat_karaoke_scripts also turns on the scripts and meanings controls of the Reader, which is where Nitnem, bani
// folders, Sehaj Paath and Guru Granth Sahib by Ang are read and played (its own switch, feat_three_scripts, still works).
export const scriptsViewOn = (threeScripts: boolean, karaokeScripts: boolean) => !!threeScripts || !!karaokeScripts;

// Which BaniDB text view an item gets in the shared player: only Library tracks, and only when the server has timing for
// them. Katha, speeches, dhadi, radio and other audio have no BaniDB text, so they get nothing (no toggles, no empty box).
export type Timing = '' | 'lines' | 'words';
export const textViewFor = (kind: string, timing: Timing): 'lines' | 'words' | null => (kind === 'library' && (timing === 'lines' || timing === 'words') ? timing : null);
