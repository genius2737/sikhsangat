// One reading choice for the whole app: the letters the Gurbani is shown in (Gurmukhi, Roman, Hindi letters) and the
// meanings under it (Punjabi, Hindi, English: none, one, two or all three). Every screen that shows Gurbani uses it, so a
// choice made on one page is the choice on all of them. The meanings were already one store (src/library/kirtanPrefs.ts,
// rowsLogic.ts); the letters are kept by ./letters.ts. Pages of our own words (Sikh History, sakhis, terms) have a
// choice of their own languages, one, two or all three, further down.
// Pure functions, no React: run by src/reading/choice.test.mjs. Nothing here writes or changes a text.
import { MEANING_ORDER, type MeaningChoice, type MeaningKey, type MeaningPrefs } from '../library/rowsLogic.ts';

export type LetterKey = 'gurmukhi' | 'roman' | 'devanagari' | 'shahmukhi';
export type Letters = Record<LetterKey, boolean>;
export const LETTER_ORDER: readonly LetterKey[] = ['gurmukhi', 'roman', 'devanagari', 'shahmukhi'];
export const DEFAULT_LETTERS: Letters = { gurmukhi: true, roman: false, devanagari: false, shahmukhi: false };

const parse = (raw: unknown): any => { if (typeof raw !== 'string') return raw; try { return JSON.parse(raw); } catch { return null; } };

// Saved letters of any version, every value checked. With none on, the page would have no Gurbani: Gurmukhi comes back.
export function cleanLetters(raw: unknown): Letters {
  const r = parse(raw);
  const out = { ...DEFAULT_LETTERS };
  for (const k of LETTER_ORDER) if (typeof r?.[k] === 'boolean') out[k] = r[k];
  return LETTER_ORDER.some((k) => out[k]) ? out : { ...DEFAULT_LETTERS };
}
// Turning one on or off; the last one on stays on.
export const onlyLetter = (l: Letters, k: LetterKey) => l[k] && LETTER_ORDER.every((x) => x === k || !l[x]);
export const toggleLetter = (l: Letters, k: LetterKey): Letters => (onlyLetter(l, k) ? { ...l } : { ...l, [k]: !l[k] });

// Letters chosen before the one store: Settings and the bani reader (saved app state), the Granths reader (saved sources
// state), the karaoke rows and the kirtan lines. Whatever was on in any of them stays on. Gurmukhi is hidden only where the
// bani reader hid it and another script is on. Nothing changed anywhere: null, the default.
export function legacyLetters(app: unknown, sources: unknown, rows: unknown, kirtan: unknown): Letters | null {
  const s = parse(app)?.settings, a = parse(sources)?.aids, r = parse(rows), k = parse(kirtan);
  const scripts: unknown[] = Array.isArray(k?.scripts) ? k.scripts : [];
  const roman = s?.translit === true || a?.translit === true || r?.roman === true || scripts.includes('roman');
  const devanagari = s?.hindiTranslit === true || a?.hindiTranslit === true || r?.devanagari === true || scripts.includes('devanagari');
  if (!roman && !devanagari) return null;
  return { ...DEFAULT_LETTERS, gurmukhi: s?.gurmukhi !== false, roman, devanagari };
}

// The Punjabi and Hindi meanings and the Hindi letters of one line as BaniDB answers it, for the lists that read only the
// English and the Roman. Only what is there; a Hindi transliteration that is really Gurmukhi is not one.
// BaniDB's Shahmukhi (transliteration.ur), kept only where it really is written in those letters: a line with a Latin letter
// left in it ("Ú" in some headings, seen 27 Dec 2026) is a broken one and is left out, never mended here.
export const shahmukhiOf = (v: unknown): string => (typeof v === 'string' && /[\u0600-\u06FF]/.test(v) && !/[A-Za-z\u00C0-\u024F]/.test(v) ? v.trim() : '');
export function otherAids(line: any): Pick<AidLine, 'punjabi' | 'hindi' | 'hindiTranslit' | 'shahmukhi'> {
  const s = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
  const tr = line?.translation ?? {}, tl = line?.transliteration ?? {};
  const punjabi = s(tr.pu?.ss?.unicode) || s(tr.pu?.ft?.unicode) || s(tr.pu?.bdb?.unicode), hindi = s(tr.hi?.ss) || s(tr.hi?.sts), letters = s(tl.hi) || s(tl.hindi), shahmukhi = shahmukhiOf(tl.ur);
  return { ...(punjabi ? { punjabi } : null), ...(hindi ? { hindi } : null), ...(/[\u0900-\u097F]/.test(letters) ? { hindiTranslit: letters } : null), ...(shahmukhi ? { shahmukhi } : null) };
}

// What a text has besides its Gurmukhi (BaniDB gives them line by line; a text has one when any of its lines has it).
export type Have = { roman: boolean; devanagari: boolean; shahmukhi?: boolean } & MeaningPrefs;
export type AidLine = { translit?: string; hindiTranslit?: string; shahmukhi?: string; punjabi?: string; hindi?: string; english?: string };
export const haveOf = (lines: readonly AidLine[] | null | undefined): Have => {
  const has = (k: keyof AidLine) => !!lines?.some((l) => !!l[k]);
  return { roman: has('translit'), devanagari: has('hindiTranslit'), shahmukhi: has('shahmukhi'), pa: has('punjabi'), hi: has('hindi'), en: has('english') };
};

// The letters on screen for this text. When none of the chosen ones is there, Gurmukhi is.
export function shownLetters(l: Letters, have: Pick<Have, 'roman' | 'devanagari' | 'shahmukhi'>): Letters {
  const out = { gurmukhi: l.gurmukhi, roman: l.roman && have.roman, devanagari: l.devanagari && have.devanagari, shahmukhi: !!l.shahmukhi && !!have.shahmukhi };
  return out.gurmukhi || out.roman || out.devanagari || out.shahmukhi ? out : { ...out, gurmukhi: true };
}

// What was asked for and BaniDB has not got, said once above the text. `hindiLetters`: the Hindi meaning is missing but
// the words are there in Hindi letters, so those show in its place (the project's rule; nothing is made up).
export type Missing = { meanings: MeaningKey[]; letters: ('roman' | 'devanagari' | 'shahmukhi')[]; hindiLetters: boolean };
export function missingFrom(choice: MeaningChoice, letters: Letters, have: Have): Missing {
  const meanings = MEANING_ORDER.filter((k) => choice.prefs[k] && !have[k]);
  return {
    meanings,
    letters: (['roman', 'devanagari', 'shahmukhi'] as const).filter((k) => letters[k] && !have[k]),
    hindiLetters: meanings.includes('hi') && have.devanagari,
  };
}

// The lines under one Gurmukhi line in a list (search results, a verse on a card): what is chosen and there, in order.
export type AidRow = { key: 'roman' | 'devanagari' | 'shahmukhi' | MeaningKey; text: string };
export function aidRows(l: AidLine, letters: Letters, meanings: MeaningPrefs, order: readonly MeaningKey[] = MEANING_ORDER): AidRow[] {
  const text: Record<AidRow['key'], string> = { roman: l.translit ?? '', devanagari: l.hindiTranslit ?? '', shahmukhi: l.shahmukhi ?? '', pa: l.punjabi ?? '', hi: l.hindi ?? '', en: l.english ?? '' };
  const swap = meanings.hi && !text.hi && !!text.devanagari; // Hindi letters in place of a missing Hindi meaning
  const keys: AidRow['key'][] = [...(['roman', 'devanagari', 'shahmukhi'] as const).filter((k) => letters[k] || (k === 'devanagari' && swap)), ...order.filter((k) => meanings[k])];
  return keys.filter((k) => text[k]).map((k) => ({ key: k, text: text[k] }));
}

// ---- Pages of our own words: Sikh History, the Gurus, personalities, sakhis, terms ----
export type WordLang = 'en' | 'pa' | 'hi';
export type WordLangs = Record<WordLang, boolean>;
export const WORD_LANGS: readonly WordLang[] = ['pa', 'hi', 'en'];
// null: not chosen, so the page follows the app language. Never none.
export function cleanWordLangs(raw: unknown): WordLangs | null {
  const r = parse(raw);
  if (!r || typeof r !== 'object') return null;
  const out = { en: r.en === true, pa: r.pa === true, hi: r.hi === true };
  return out.en || out.pa || out.hi ? out : null;
}
// The app language comes first when it is one of them, so lists and titles stay in it.
export const wordLangsOf = (chosen: WordLangs | null, app: WordLang): WordLang[] => (chosen ? [app, ...WORD_LANGS.filter((l) => l !== app)].filter((l) => chosen[l]) : [app]);
export function toggleWordLang(now: readonly WordLang[], l: WordLang): WordLangs {
  const next = now.includes(l) ? now.filter((x) => x !== l) : [...now, l];
  const keep = next.length ? next : now;
  return { en: keep.includes('en'), pa: keep.includes('pa'), hi: keep.includes('hi') };
}
// One text in the chosen languages. A language it is not written in yet is named in `missing`; when that leaves nothing,
// the English shows, or the one language there is. The same words are never shown twice.
export type Written = { shown: { lang: WordLang; text: string }[]; missing: WordLang[] };
export function written(langs: readonly WordLang[], t: Partial<Record<WordLang, string>>): Written {
  const shown = langs.filter((l) => t[l]).map((lang) => ({ lang, text: t[lang]! }));
  const missing = langs.filter((l) => !t[l]);
  const other = shown.length ? undefined : (['en', 'pa', 'hi'] as const).find((l) => t[l]);
  if (other) shown.push({ lang: other, text: t[other]! });
  return { shown, missing: shown.length ? missing : [] };
}
