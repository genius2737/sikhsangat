// Titles in the chosen language (feat_titles_i18n, off by default): pure helpers. No React Native imports, so
// `npm run test:titles` runs them directly. The rules (owner title first, flagged machine suggestion second, search over
// all three spellings) live in backend/titles.js, the one copy the app and the dashboard share. A screen shows a
// machine suggestion only on the preview build (shownTitle below).
export { KINDS, entryKey, pick, suggest, matches, spellings, publicMap, cleanMap, showsMachine } from '../../backend/titles.js';
export type { TitleKind, TitleLang, TitleEntry, TitleMap, TitleState } from '../../backend/titles.js';
import { entryKey, matches, pick } from '../../backend/titles.js';
import type { TitleKind, TitleMap, TitleLang, TitleState } from '../../backend/titles.js';

export const EMPTY_MAP: TitleMap = { format: 'sangat-saathi-title-map', entries: {} };

// The title to show. English, or the switch off, or no language other than en/pa/hi: the title as it came.
export function titleFor(map: TitleMap, kind: TitleKind, id: string, english: string, lang: string, enabled: boolean): { text: string; state: TitleState } {
  if (!enabled || (lang !== 'pa' && lang !== 'hi' && lang !== 'en')) return { text: english, state: 'english' };
  return pick(map.entries[entryKey(kind, id)], english, lang as TitleLang);
}

// The title a screen shows. A machine suggestion only when the server allows it (the preview build, `machine: true`
// in GET /api/titles), where it is shown with MACHINE_LINE for a native reader to check. The public app shows the
// owner's title or the title as it came: the phonetic rules misspell many names (Sahib as ਸਹਿਬ, Bhai as ਭੈ).
export function shownTitle(map: TitleMap, kind: TitleKind, id: string, english: string, lang: string, enabled: boolean, machineOk: boolean): { text: string; state: TitleState } {
  const r = titleFor(map, kind, id, english, lang, enabled);
  return r.state === 'machine' && !machineOk ? titleFor(map, kind, id, english, 'en', enabled) : r;
}

// A list search: matches the English, Punjabi and Hindi spellings. Off: the plain English match as before.
export function titleMatches(map: TitleMap, kind: TitleKind, id: string, english: string, query: string, enabled: boolean): boolean {
  if (!enabled) return english.toLowerCase().includes(query.trim().toLowerCase());
  return matches(query, map.entries[entryKey(kind, id)], english);
}

// Read aloud and shown in a notification or a share card: a machine suggestion is marked so it is not taken for checked.
export const flagged = (r:{ text: string; state: TitleState }) => (r.state === 'machine' ? { ...r, note: 'machine suggestion' } : { ...r, note: '' });
// The line shown beside a title that is only a machine suggestion, so it is never taken for a checked title.
// NATIVE CHECK NEEDED: English only for now; a Punjabi and a Hindi wording must be written by a native reader.
export const MACHINE_LINE = 'Title made by the app, not yet checked';
