// Shabad search (feat_search_firstletter, off by default): find a line of Guru Granth Sahib by the first letter of each
// word, by a whole word, or by Ang number. Plain TypeScript, so `npm run test:search-firstletter` runs it in Node: it builds
// the BaniDB request and reads the answer; the screen (src/sggs/ShabadSearch.tsx) and src/api/banidb.ts do the rest.
//
// BaniDB /search/:q?searchtype=N&source=G (the same numbers src/search/logic.ts baniDbPlan uses):
//   1 first letters, anywhere in the line (checked live 2026-10-21, see src/api/banidb.ts)
//   2 whole Gurmukhi words, 3 words of the English meaning  (as used by baniDbPlan; not re-checked for this feature)
// The Ang number is not a BaniDB search: the Ang is opened directly (/angs/:n/G in the reader).
import { asciiDigits } from '../../backend/keyboard.js';
import { otherAids } from '../reading/choice.ts';
import type { L, Lang } from './logic';

export const FLAG = 'search_firstletter';
export const BASE = 'https://api.banidb.com/v2';
export const PAGE_SIZE = 20;
export const MIN_LETTERS = 2; // fewer first letters than this match too much to be useful
export const LAST_ANG = 1430;

export type Mode = 'letters' | 'word' | 'ang';
export const MODES: Mode[] = ['letters', 'word', 'ang'];

// The row of first letters shown above the keyboard: the 35 letters a word can start with, in the usual order
// (the three vowel carriers first). No vowel signs: a first-letter search never has them.
export const LETTER_ROW: readonly string[] = [...'ੳਅੲਸਹਕਖਗਘਙਚਛਜਝਞਟਠਡਢਣਤਥਦਧਨਪਫਬਭਮਯਰਲਵੜ'];

// Vowel signs, bindi, tippi, addak and virama: dropped from a first-letter query (they are not first letters).
const SIGNS = /[ਁ-ਃਾ-੍ੑੰੱੵ]/g;
// Everything that is not a letter: spaces, digits (ascii, Gurmukhi, Devanagari), punctuation and the danda marks.
const NOT_LETTERS = /[\s\d੦-੯०-९.,;:!?'"()\-।॥_/\\]/g;
const GURMUKHI = /[਀-੿]/;
const DEVANAGARI = /[ऀ-ॿ]/;

// A first-letter query: letters only. Gurmukhi letters, or the GurbaniAkhar keys for them (snkp), both work.
export const cleanLetters = (text: string): string => String(text ?? '').replace(NOT_LETTERS, '').replace(SIGNS, '');

// Whole words: words kept, extra spaces and stray punctuation dropped.
export const cleanWords = (text: string): string =>
  String(text ?? '').replace(/[^\p{L}\p{M}\p{N}' ]/gu, ' ').replace(/\s+/g, ' ').trim();

// Text that is only digits (ascii, Gurmukhi or Devanagari) is an Ang number whichever mode is chosen.
export const isNumber = (text: string): boolean => /^\s*[\d੦-੯०-९]+\s*$/.test(String(text ?? ''));

export type AngResult = { ang: number } | { error: 'empty' | 'notNumber' | 'range' };
export function parseAng(text: string): AngResult {
  const s = asciiDigits(String(text ?? '').trim());
  if (!s) return { error: 'empty' };
  if (!/^\d+$/.test(s)) return { error: 'notNumber' };
  const n = parseInt(s, 10);
  return n >= 1 && n <= LAST_ANG ? { ang: n } : { error: 'range' };
}

export const searchUrl = (q: string, type: 1 | 2 | 3, page = 1): string =>
  `${BASE}/search/${encodeURIComponent(q)}?searchtype=${type}&source=G&results=${PAGE_SIZE}&page=${Math.max(1, Math.floor(page) || 1)}`;

export type Plan =
  | { kind: 'ang'; ang: number }
  | { kind: 'search'; q: string; type: 1 | 2 | 3; url: string }
  | { kind: 'none'; reason: 'empty' | 'short' | 'range' | 'notNumber' };

// What to do for the text in the box. `toGurmukhi` turns Hindi letters into Gurmukhi (backend/keyboard.js); pass it only
// where Hindi typing is allowed, otherwise leave it out.
export function plan(text: string, mode: Mode, toGurmukhi: (s: string) => string = (s) => s): Plan {
  const raw = String(text ?? '').trim();
  if (!raw) return { kind: 'none', reason: 'empty' };
  if (mode === 'ang' || isNumber(raw)) {
    const a = parseAng(raw);
    return 'ang' in a ? { kind: 'ang', ang: a.ang } : { kind: 'none', reason: a.error === 'empty' ? 'empty' : a.error };
  }
  const typed = DEVANAGARI.test(raw) ? toGurmukhi(raw) : raw;
  if (mode === 'letters') {
    const q = cleanLetters(typed);
    if (!q) return { kind: 'none', reason: 'empty' };
    if ([...q].length < MIN_LETTERS) return { kind: 'none', reason: 'short' };
    return { kind: 'search', q, type: 1, url: searchUrl(q, 1) };
  }
  // Whole words: Gurmukhi words are matched as written; roman letters search the English meaning.
  const q = cleanWords(typed);
  if (!q) return { kind: 'none', reason: 'empty' };
  const gur = GURMUKHI.test(q);
  if ([...q.replace(/ /g, '')].length < (gur ? 2 : 3)) return { kind: 'none', reason: 'short' };
  const type = gur ? 2 : 3;
  return { kind: 'search', q, type, url: searchUrl(q, type) };
}

// ---------- the answer ----------

export type Hit = { id: string; gurmukhi: string; english: string; translit: string; punjabi?: string; hindi?: string; hindiTranslit?: string; ang: number | null; shabadId: number | null };
export type Page = { hits: Hit[]; total: number; page: number; pages: number };

const pick = (...v: unknown[]): string => v.find((x): x is string => typeof x === 'string' && x.trim().length > 0) ?? '';

// { resultsInfo: { totalResults, pages: { page, totalPages } }, verses: [line] }, line = { verseId, shabadId, pageNo,
// verse: { unicode }, translation: { en: { bdb, ssk, ms } }, transliteration: { en } }. No match is 200 with verses: [].
export function mapSearch(j: any, page = 1): Page {
  const list = Array.isArray(j?.verses) ? j.verses : [];
  const hits: Hit[] = list.map((x: any, i: number): Hit => {
    const en = x?.translation?.en ?? {};
    const tl = x?.transliteration ?? {};
    const ang = x?.pageNo ?? x?.verse?.pageNo;
    const shabad = x?.shabadId ?? x?.shabadID;
    return {
      id: String(x?.verseId ?? x?.id ?? i),
      gurmukhi: pick(x?.verse?.unicode, x?.unicode, x?.gurmukhi?.unicode),
      english: pick(en.bdb, en.ssk, en.ms),
      translit: pick(tl.en, tl.english),
      ...otherAids(x),
      ang: Number.isInteger(ang) && ang >= 1 && ang <= LAST_ANG ? ang : null,
      shabadId: Number.isInteger(shabad) ? shabad : null,
    };
  }).filter((h: Hit) => h.gurmukhi);
  const info = j?.resultsInfo;
  return { hits, total: Number(info?.totalResults) || hits.length, page, pages: Math.max(1, Number(info?.pages?.totalPages) || 1) };
}

// A next page added to the lines already shown, without showing a line twice.
export function addPage(shown: Hit[], next: Page): Page {
  const seen = new Set(shown.map((h) => h.id));
  return { ...next, hits: [...shown, ...next.hits.filter((h) => !seen.has(h.id))] };
}

// ---------- words (English, Punjabi, Hindi: the Punjabi and Hindi lines are our own and need a native reader) ----------

export const S = {
  title: { en: 'Find a shabad', pa: 'ਸ਼ਬਦ ਲੱਭੋ', hi: 'शबद खोजें' },
  modeLabel: { en: 'Search by', pa: 'ਇਸ ਤਰ੍ਹਾਂ ਖੋਜੋ', hi: 'ऐसे खोजें' },
  letters: { en: 'First letters', pa: 'ਪਹਿਲੇ ਅੱਖਰ', hi: 'पहले अक्षर' },
  word: { en: 'Word', pa: 'ਸ਼ਬਦ', hi: 'शब्द' },
  ang: { en: 'Ang', pa: 'ਅੰਗ', hi: 'अंग' },
  inputLabel: {
    letters: { en: 'Search by the first letter of each word', pa: 'ਹਰ ਸ਼ਬਦ ਦੇ ਪਹਿਲੇ ਅੱਖਰ ਨਾਲ ਖੋਜੋ', hi: 'हर शब्द के पहले अक्षर से खोजें' },
    word: { en: 'Search by a word', pa: 'ਸ਼ਬਦ ਨਾਲ ਖੋਜੋ', hi: 'शब्द से खोजें' },
    ang: { en: 'Go to an Ang number', pa: 'ਅੰਗ ਨੰਬਰ ਉੱਤੇ ਜਾਓ', hi: 'अंग संख्या पर जाएँ' },
  } as Record<Mode, L>,
  placeholder: {
    letters: { en: 'First letters, e.g. ਸਨਕਪ', pa: 'ਪਹਿਲੇ ਅੱਖਰ, ਜਿਵੇਂ ਸਨਕਪ', hi: 'पहले अक्षर, जैसे ਸਨਕਪ' },
    word: { en: 'A word, in Gurmukhi or English', pa: 'ਇੱਕ ਸ਼ਬਦ, ਗੁਰਮੁਖੀ ਜਾਂ ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ', hi: 'एक शब्द, गुरमुखी या अंग्रेज़ी में' },
    ang: { en: 'Ang number, 1 to 1430', pa: 'ਅੰਗ ਨੰਬਰ, 1 ਤੋਂ 1430', hi: 'अंग संख्या, 1 से 1430' },
  } as Record<Mode, L>,
  hint: {
    letters: {
      en: 'Type the first letter of each word of a line (ਸਨਕਪ), or tap the letters below. Searches Guru Granth Sahib.',
      pa: 'ਪੰਗਤੀ ਦੇ ਹਰ ਸ਼ਬਦ ਦਾ ਪਹਿਲਾ ਅੱਖਰ ਲਿਖੋ (ਸਨਕਪ), ਜਾਂ ਹੇਠਲੇ ਅੱਖਰ ਦਬਾਓ। ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਵਿੱਚ ਖੋਜ ਹੁੰਦੀ ਹੈ।',
      hi: 'पंक्ति के हर शब्द का पहला अक्षर लिखें (ਸਨਕਪ), या नीचे के अक्षर दबाएँ। गुरु ग्रंथ साहिब में खोज होती है।',
    },
    word: {
      en: 'Type a word of Gurbani in Gurmukhi, or a word of its English meaning.',
      pa: 'ਗੁਰਬਾਣੀ ਦਾ ਕੋਈ ਸ਼ਬਦ ਗੁਰਮੁਖੀ ਵਿੱਚ, ਜਾਂ ਉਸ ਦੇ ਅੰਗਰੇਜ਼ੀ ਅਰਥ ਦਾ ਕੋਈ ਸ਼ਬਦ ਲਿਖੋ।',
      hi: 'गुरबाणी का कोई शब्द गुरमुखी में, या उसके अंग्रेज़ी अर्थ का कोई शब्द लिखें।',
    },
    ang: {
      en: 'Type an Ang number from 1 to 1430 and press Go.',
      pa: '1 ਤੋਂ 1430 ਤੱਕ ਕੋਈ ਅੰਗ ਨੰਬਰ ਲਿਖੋ ਅਤੇ ਜਾਓ ਦਬਾਓ।',
      hi: '1 से 1430 तक कोई अंग संख्या लिखें और जाएँ दबाएँ।',
    },
  } as Record<Mode, L>,
  short: { en: 'Type at least 2 letters.', pa: 'ਘੱਟੋ-ਘੱਟ 2 ਅੱਖਰ ਲਿਖੋ।', hi: 'कम से कम 2 अक्षर लिखें।' },
  shortWord: { en: 'Type a longer word.', pa: 'ਇੱਕ ਵੱਡਾ ਸ਼ਬਦ ਲਿਖੋ।', hi: 'थोड़ा लंबा शब्द लिखें।' },
  badNumber: { en: 'Use numbers only, from 1 to 1430.', pa: 'ਸਿਰਫ਼ ਅੰਕ ਵਰਤੋ, 1 ਤੋਂ 1430 ਤੱਕ।', hi: 'केवल अंक लिखें, 1 से 1430 तक।' },
  range: { en: 'Guru Granth Sahib has Angs 1 to 1430.', pa: 'ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਵਿੱਚ ਅੰਗ 1 ਤੋਂ 1430 ਹਨ।', hi: 'गुरु ग्रंथ साहिब में अंग 1 से 1430 हैं।' },
  go: { en: 'Go', pa: 'ਜਾਓ', hi: 'जाएँ' },
  openAng: (n: number): L => ({ en: `Open Ang ${n}`, pa: `ਅੰਗ ${n} ਖੋਲ੍ਹੋ`, hi: `अंग ${n} खोलें` }),
  noMatch: {
    en: 'Nothing found. Check the letters and their order.',
    pa: 'ਕੁਝ ਨਹੀਂ ਮਿਲਿਆ। ਅੱਖਰ ਅਤੇ ਉਨ੍ਹਾਂ ਦਾ ਕ੍ਰਮ ਦੇਖੋ।',
    hi: 'कुछ नहीं मिला। अक्षर और उनका क्रम देखें।',
  },
  offline: {
    en: 'Search needs an internet connection. Check it and try again.',
    pa: 'ਖੋਜ ਲਈ ਇੰਟਰਨੈੱਟ ਚਾਹੀਦਾ ਹੈ। ਇਸ ਨੂੰ ਦੇਖ ਕੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
    hi: 'खोज के लिए इंटरनेट चाहिए। उसे जाँचकर फिर से कोशिश करें।',
  },
  rejected: {
    en: 'BaniDB could not search for that. Check the letters and try again.',
    pa: 'BaniDB ਇਹ ਖੋਜ ਨਹੀਂ ਕਰ ਸਕਿਆ। ਅੱਖਰ ਦੇਖ ਕੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
    hi: 'BaniDB यह खोज नहीं कर सका। अक्षर जाँचकर फिर से कोशिश करें।',
  },
  retry: { en: 'Try again', pa: 'ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ', hi: 'फिर से कोशिश करें' },
  more: { en: 'Show more', pa: 'ਹੋਰ ਦਿਖਾਓ', hi: 'और दिखाएँ' },
  moreFailed: { en: 'Could not load more. Check your connection.', pa: 'ਹੋਰ ਨਹੀਂ ਲੋਡ ਹੋਏ। ਇੰਟਰਨੈੱਟ ਦੇਖੋ।', hi: 'और लोड नहीं हुए। इंटरनेट जाँचें।' },
  clear: { en: 'Clear search', pa: 'ਖੋਜ ਮਿਟਾਓ', hi: 'खोज मिटाएँ' },
  backspace: { en: 'Delete last letter', pa: 'ਆਖ਼ਰੀ ਅੱਖਰ ਮਿਟਾਓ', hi: 'आख़िरी अक्षर मिटाएँ' },
  lettersRow: { en: 'First letters', pa: 'ਪਹਿਲੇ ਅੱਖਰ', hi: 'पहले अक्षर' },
  oneLine: { en: '1 line', pa: '1 ਪੰਗਤੀ', hi: '1 पंक्ति' },
  lines: (shown: number, total: number): L => ({ en: `${shown} of ${total} lines`, pa: `${total} ਵਿੱਚੋਂ ${shown} ਪੰਗਤੀਆਂ`, hi: `${total} में से ${shown} पंक्तियाँ` }),
  hitLabel: (line: string, ang: number | null, l: Lang): string =>
    l === 'pa' ? `${line}. ${ang ? `ਅੰਗ ${ang}` : 'ਅੰਗ ਪਤਾ ਨਹੀਂ'}. ਇਹ ਅੰਗ ਖੋਲ੍ਹਦਾ ਹੈ।`
      : l === 'hi' ? `${line}. ${ang ? `अंग ${ang}` : 'अंग अज्ञात'}. यह अंग खोलता है।`
      : `${line}. Ang ${ang ?? 'unknown'}. Opens that Ang.`,
  angTag: (n: number | null, l: Lang): string => (l === 'pa' ? `ਅੰਗ ${n ?? '–'}` : l === 'hi' ? `अंग ${n ?? '–'}` : `Ang ${n ?? '–'}`),
};

// The message for a plan that has nothing to do.
export function noneText(reason: 'empty' | 'short' | 'range' | 'notNumber', mode: Mode, lang: Lang): string {
  const l: L = reason === 'range' ? S.range : reason === 'notNumber' ? S.badNumber : reason === 'short' ? (mode === 'word' ? S.shortWord : S.short) : S.hint[mode];
  return l[lang] || l.en;
}

// Where an answer's failure puts the person: a 4xx is BaniDB refusing the query, anything else is the connection.
export const failureOf = (e: unknown): 'rejected' | 'offline' => {
  const code = (e as { status?: number } | null)?.status;
  return typeof code === 'number' && code >= 400 && code < 500 ? 'rejected' : 'offline';
};
