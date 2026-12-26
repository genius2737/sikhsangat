// Meaning language of the Pangti of the day and of Nitnem, chosen apart from the one shared reading choice.
//  - feat_quote_meaning_toggle (on since 25 Dec 2026): the letters and meanings are chosen on the Pangti page itself, any
//    one, two or all three, with the choice every Gurbani page shares (src/reading). Only what is in the day's data
//    (BaniDB's, unchanged) shows; what the line lacks is said.
//  - feat_meaning_by_section: Settings holds a meaning choice for the Pangti and one for Nitnem. 'same' (the Pangti)
//    and null (Nitnem) are the defaults and keep today's behaviour exactly.
// Pure functions, no React, no network: run by src/dailyquote/meaning.test.mjs. Nothing here writes or translates text.
import type { Lang } from '../dailyhukamnama/logic.ts';
import type { MeaningChoice, MeaningPrefs } from '../library/rowsLogic.ts';

export type Meanings = Record<Lang, string>;
// 'same': as before, the meaning follows the Pangti screen's own language (English where that one is missing).
export type QuoteMeaning = 'same' | Lang;
export const QUOTE_MEANINGS: readonly QuoteMeaning[] = ['same', 'en', 'pa', 'hi'];
export const MEANING_LANGS: readonly Lang[] = ['en', 'pa', 'hi'];
export const isQuoteMeaning = (v: unknown): v is QuoteMeaning => typeof v === 'string' && (QUOTE_MEANINGS as readonly string[]).includes(v);

const text = (v: unknown) => (typeof v === 'string' ? v : '');
export const meaningsOf = (l: { english?: unknown; punjabi?: unknown; hindi?: unknown }): Meanings => ({ en: text(l.english), pa: text(l.punjabi), hi: text(l.hindi) });

// The languages this line has a meaning in, in pill order.
export const availableLangs = (m: Meanings): Lang[] => MEANING_LANGS.filter((k) => m[k].trim().length > 0);

// The meaning to show. A chosen language the line has no meaning in is not invented or translated: the card falls back
// to today's rule (the screen language's meaning, else English) and says the choice is missing (`chosenMissing`).
export function quoteMeaning(m: Meanings, pref: QuoteMeaning, screenLang: Lang): { meaning: string; meaningLang: Lang; chosenMissing: boolean } {
  if (pref !== 'same' && m[pref].trim()) return { meaning: m[pref], meaningLang: pref, chosenMissing: false };
  const own = m[screenLang];
  return { meaning: own || m.en, meaningLang: own ? screenLang : 'en', chosenMissing: pref !== 'same' };
}

// The Pangti's own single choice (Settings) counts only while feat_meaning_by_section is on.
export const effectiveQuotePref = (stored: QuoteMeaning, bySectionOn: boolean): QuoteMeaning => (bySectionOn ? stored : 'same');

// Nitnem's own meanings (Settings, feat_meaning_by_section). null: Nitnem uses the shared reading choice, as before.
export function cleanOwnMeanings(raw: unknown): MeaningPrefs | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  if (!['pa', 'hi', 'en'].some((k) => typeof r[k] === 'boolean')) return null;
  return { pa: r.pa === true, hi: r.hi === true, en: r.en === true };
}

// Nitnem's own choice for a Nitnem reader, or null when the reader uses the shared one (switch off, not a Nitnem bani,
// or no own choice made). While it is Nitnem's own, a change in that reader's Text panel stays in Nitnem.
export function nitnemOverride(own: MeaningPrefs | null, flagOn: boolean, isNitnem: boolean): MeaningChoice | null {
  return flagOn && isNitnem && own ? { prefs: { ...own }, chosen: true } : null;
}
