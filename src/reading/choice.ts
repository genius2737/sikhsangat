// One reading choice for the whole app: the letters the Gurbani is shown in (Gurmukhi, Hindi letters, English letters) and the
// meanings under it (Punjabi, Hindi, English: none, one, two or all three). Every screen that shows Gurbani uses it, so a
// choice made on one page is the choice on all of them. The meanings were already one store (src/library/kirtanPrefs.ts,
// rowsLogic.ts); the letters are kept by ./letters.ts. Pages of our own words (Sikh History, sakhis, terms) have a
// choice of their own languages, one, two or all three, further down.
// Pure functions, no React: run by src/reading/choice.test.mjs. Nothing here writes or changes a text.
import { MEANING_ORDER, type MeaningChoice, type MeaningKey, type MeaningPrefs } from '../library/rowsLogic.ts';
import { isHukamHeading } from '../names/logic.ts';

export type LetterKey = 'gurmukhi' | 'devanagari' | 'roman'; // roman: called "English letters" on screen
export type Letters = Record<LetterKey, boolean>;
export const LETTER_ORDER: readonly LetterKey[] = ['gurmukhi', 'devanagari', 'roman'];
export const DEFAULT_LETTERS: Letters = { gurmukhi: true, roman: false, devanagari: false };

const parse = (raw: unknown): any => { if (typeof raw !== 'string') return raw; try { return JSON.parse(raw); } catch { return null; } };

// Saved letters of any version, every value checked. With none on, the page would have no Gurbani: Gurmukhi comes back.
export function cleanLetters(raw: unknown): Letters {
  const r = parse(raw);
  const out = { ...DEFAULT_LETTERS };
  for (const k of LETTER_ORDER) if (typeof r?.[k] === 'boolean') out[k] = r[k];
  return LETTER_ORDER.some((k) => out[k]) ? out : { ...DEFAULT_LETTERS };
}
// Turning one on or off. Gurmukhi alone stays on; when the last other one goes, Gurmukhi comes back by itself.
export const onlyLetter = (l: Letters, k: LetterKey) => l[k] && LETTER_ORDER.every((x) => x === k || !l[x]);
export const toggleLetter = (l: Letters, k: LetterKey): Letters => cleanLetters({ ...l, [k]: !l[k] });

// What is written on the phone. Until 29 Dec 2026 the letters were like buttons side by side, Shahmukhi (Punjabi in Urdu letters,
// taken out that day by the owner) among them: one of them pressed out of curiosity, then Gurmukhi pressed to go back to it, turned the
// Gurmukhi OFF. A choice saved then cannot tell a wish from that slip, so it is mended once: Gurmukhi on, the Hindi and English
// letters as they were. `v` marks a choice made (or mended) since, when hiding the Gurmukhi is asked about first: it is kept.
export const LETTERS_V = 2;
export const packLetters = (l: Letters) => ({ ...l, v: LETTERS_V });
export function openLetters(raw: unknown): { letters: Letters; mended: boolean } {
  const l = cleanLetters(raw);
  if (parse(raw)?.v >= LETTERS_V) return { letters: l, mended: false };
  return { letters: { ...l, gurmukhi: true }, mended: true };
}

// Letters chosen before the one store: Settings and the bani reader (saved app state), the Granths reader (saved sources
// state), the karaoke rows and the kirtan lines. Whatever was on in any of them stays on. Gurmukhi is on, also where the bani
// reader of long ago hid it (openLetters above says why). Nothing changed anywhere: null, the default.
export function legacyLetters(app: unknown, sources: unknown, rows: unknown, kirtan: unknown): Letters | null {
  const s = parse(app)?.settings, a = parse(sources)?.aids, r = parse(rows), k = parse(kirtan);
  const scripts: unknown[] = Array.isArray(k?.scripts) ? k.scripts : [];
  const roman = s?.translit === true || a?.translit === true || r?.roman === true || scripts.includes('roman');
  const devanagari = s?.hindiTranslit === true || a?.hindiTranslit === true || r?.devanagari === true || scripts.includes('devanagari');
  if (!roman && !devanagari) return null;
  return { ...DEFAULT_LETTERS, roman, devanagari };
}

// The Punjabi and Hindi meanings and the Hindi letters of one line as BaniDB answers it, for the lists that read only the
// English and the Roman. Only what is there; a Hindi transliteration that is really Gurmukhi is not one.
export function otherAids(line: any): Pick<AidLine, 'punjabi' | 'hindi' | 'hindiTranslit'> {
  const s = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
  const tr = line?.translation ?? {}, tl = line?.transliteration ?? {};
  const punjabi = s(tr.pu?.ss?.unicode) || s(tr.pu?.ft?.unicode) || s(tr.pu?.bdb?.unicode), hindi = s(tr.hi?.ss) || s(tr.hi?.sts), letters = s(tl.hi) || s(tl.hindi);
  return { ...(punjabi ? { punjabi } : null), ...(hindi ? { hindi } : null), ...(/[\u0900-\u097F]/.test(letters) ? { hindiTranslit: letters } : null) };
}

// What a text has besides its Gurmukhi (BaniDB gives them line by line; a text has one when any of its lines has it).
// `some`: the meanings that a few of its lines lack (a heading, or a line BaniDB explains in no language, is not counted).
export type Have = { roman: boolean; devanagari: boolean; some?: MeaningKey[] } & MeaningPrefs;
export type AidLine = { translit?: string; hindiTranslit?: string; punjabi?: string; hindi?: string; english?: string; gurmukhi?: string; header?: number };
const FIELD = { pa: 'punjabi', hi: 'hindi', en: 'english' } as const;
export const haveOf = (lines: readonly AidLine[] | null | undefined): Have => {
  const has = (k: keyof AidLine) => !!lines?.some((l) => !!l[k]);
  const out: Have = { roman: has('translit'), devanagari: has('hindiTranslit'), pa: has('punjabi'), hi: has('hindi'), en: has('english') };
  const explained = lines?.filter((l) => l.gurmukhi && (l.punjabi || l.hindi || l.english) && !l.header && !l.gurmukhi.startsWith('ੴ') && !isHukamHeading(l.gurmukhi)) ?? [];
  const some = MEANING_ORDER.filter((k) => out[k] && explained.some((l) => !l[FIELD[k]]));
  return some.length ? { ...out, some } : out;
};

// The letters on screen for this text. When none of the chosen ones is there, Gurmukhi is.
export function shownLetters(l: Letters, have: Pick<Have, 'roman' | 'devanagari'>): Letters {
  const out = { gurmukhi: l.gurmukhi, roman: l.roman && have.roman, devanagari: l.devanagari && have.devanagari };
  return out.gurmukhi || out.roman || out.devanagari ? out : { ...out, gurmukhi: true };
}

// What was asked for and BaniDB has not got, said once above the text. `hindiLetters`: the Hindi meaning is missing but
// the words are there in Hindi letters, so those show in its place (the project's rule; nothing is made up).
export type Missing = { meanings: MeaningKey[]; letters: ('roman' | 'devanagari')[]; hindiLetters: boolean; some?: MeaningKey[] };
export function missingFrom(choice: MeaningChoice, letters: Letters, have: Have): Missing {
  const meanings = MEANING_ORDER.filter((k) => choice.prefs[k] && !have[k]);
  const some = MEANING_ORDER.filter((k) => choice.prefs[k] && have.some?.includes(k));
  return {
    meanings,
    letters: (['roman', 'devanagari'] as const).filter((k) => letters[k] && !have[k]),
    hindiLetters: meanings.includes('hi') && have.devanagari,
    ...(some.length ? { some } : null),
  };
}

// The lines under one Gurmukhi line in a list (search results, a verse on a card): what is chosen and there, in order.
export type AidRow = { key: 'roman' | 'devanagari' | MeaningKey; text: string };
export function aidRows(l: AidLine, letters: Letters, meanings: MeaningPrefs, order: readonly MeaningKey[] = MEANING_ORDER): AidRow[] {
  const text: Record<AidRow['key'], string> = { roman: l.translit ?? '', devanagari: l.hindiTranslit ?? '', pa: l.punjabi ?? '', hi: l.hindi ?? '', en: l.english ?? '' };
  const swap = meanings.hi && !text.hi && !!text.devanagari; // Hindi letters in place of a missing Hindi meaning
  const keys: AidRow['key'][] = [...(['roman', 'devanagari'] as const).filter((k) => letters[k] || (k === 'devanagari' && swap)), ...order.filter((k) => meanings[k])];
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
