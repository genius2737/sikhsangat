// Kirtan Pothi: pure helpers (no React, no native modules), so they run under plain Node tests.
// Gurbani, transliteration and translations come from BaniDB, the same source as the Reader. Shapes checked against the
// live API on 2026-10-26:
//   /shabads/:id -> { shabadInfo: { shabadId, pageNo, raag: { raagId, unicode, english }, writer: { english } },
//                     navigation: { previous, next }, verses: [line] }
//   /angs/:n/G   -> { page: [line] }        /search/:q?searchtype=&source=G&raag= -> { resultsInfo, verses: [line] }
//   line = { verseId, shabadId, verse: { unicode }, larivaar: { unicode }, transliteration: { en },
//            translation: { en: { bdb, ssk, ms }, pu: { ss: { unicode }, ft: { unicode }, bdb: { unicode }, ms: { unicode } } },
//            pageNo, lineNo, raag, writer }

import type { AidLine } from '../reading/choice.ts';
import { copyMeaning } from '../reader/closing.ts';
import { LETTER_ROWS, asciiDigits, toGurmukhi } from '../../backend/keyboard.js';

export type PothiLine = {
  id: string; shabadId: number; gurmukhi: string; larivaar: string; roman: string;
  english: string; englishBy: string; punjabi: string; punjabiBy: string;
  hindi: string; hindiBy: string; hindiLetters: string; // the Hindi meaning, and the words in Hindi letters (shown only when there is no Hindi meaning)
  ang: number | null; line: number | null;
};
export type PothiShabad = {
  id: number; ang: number | null; raag: string; raagGurmukhi: string; writer: string;
  lines: PothiLine[]; previous: number | null; next: number | null;
  source?: string; // BaniDB's source letter; not known in a copy saved before it was kept
};
// What a list, the recent list and a search result keep about a Shabad (the text itself is fetched or saved apart).
export type ShabadRef = { id: number; first: string; roman: string; ang: number | null; raag: string };

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const obj = (v: unknown): any => (v && typeof v === 'object' ? v : {});
const posInt = (v: unknown, max = 1e7) => (typeof v === 'number' && Number.isInteger(v) && v > 0 && v <= max ? v : null);
export const isShabadId = (v: unknown): v is number => posInt(v, 999999) != null;

// ---------- translations ----------
// The Reader shows English in this order (src/api/banidb.ts); the Pothi keeps the same order and also says who wrote it.
export const ENGLISH_BY: [string, string][] = [['bdb', 'BaniDB'], ['ssk', 'Dr. Sant Singh Khalsa'], ['ms', 'Bhai Manmohan Singh']];
export const PUNJABI_BY: [string, string][] = [['ss', 'Prof. Sahib Singh'], ['ft', 'Faridkot Teeka'], ['bdb', 'BaniDB'], ['ms', 'Bhai Manmohan Singh']];
// BaniDB's Hindi meaning (translation.hi). Only the source's own name is said: BaniDB.
export const HINDI_BY: [string, string][] = [['ss', 'BaniDB'], ['sts', 'BaniDB']];
function pickBy(src: any, order: [string, string][], text: (v: unknown) => string): [string, string] {
  for (const [k, by] of order) { const s = text(src?.[k]); if (s) return [s, by]; }
  return ['', ''];
}

export function parseLine(raw: unknown): PothiLine | null {
  const l = obj(raw);
  const gurmukhi = str(l.verse?.unicode);
  const shabadId = posInt(l.shabadId);
  if (!gurmukhi || !shabadId) return null;
  const [english, englishBy] = pickBy(l.translation?.en, ENGLISH_BY, str);
  const [punjabi, punjabiBy] = pickBy(l.translation?.pu, PUNJABI_BY, (v) => str(obj(v).unicode));
  const [hindi, hindiBy] = pickBy(l.translation?.hi, HINDI_BY, str);
  const hl = str(l.transliteration?.hi) || str(l.transliteration?.hindi);
  return {
    id: String(l.verseId ?? `${shabadId}:${gurmukhi}`), shabadId, gurmukhi,
    larivaar: str(l.larivaar?.unicode) || gurmukhi.replace(/\s+/g, ''),
    roman: str(l.transliteration?.en) || str(l.transliteration?.english),
    english, englishBy, punjabi, punjabiBy, hindi, hindiBy, hindiLetters: /[\u0900-\u097F]/.test(hl) ? hl : '',
    ang: posInt(l.pageNo, 1430), line: posInt(l.lineNo, 100),
  };
}

const lineList = (v: unknown) => (Array.isArray(v) ? v : []).map(parseLine).filter((x): x is PothiLine => !!x);

export function parseShabad(raw: unknown): PothiShabad | null {
  const r = obj(raw), info = obj(r.shabadInfo);
  const id = posInt(info.shabadId);
  const lines = lineList(r.verses).filter((l) => !id || l.shabadId === id);
  if (!id || !lines.length) return null;
  return {
    id, ang: posInt(info.pageNo, 1430) ?? lines[0].ang, raag: str(info.raag?.english), raagGurmukhi: str(info.raag?.unicode),
    writer: str(info.writer?.english), lines,
    previous: posInt(r.navigation?.previous), next: posInt(r.navigation?.next),
    ...(str(info.source?.sourceId) ? { source: str(info.source?.sourceId) } : null),
  };
}

// A saved copy (JSON text from the phone) is checked like a fresh answer.
export function parseSavedShabad(text: string | null): PothiShabad | null {
  try {
    const v = obj(text ? JSON.parse(text) : null);
    const id = posInt(v.id);
    const lines = (Array.isArray(v.lines) ? v.lines : []).filter((l: any) => l && str(l.gurmukhi) && l.shabadId === id);
    if (!id || !lines.length) return null;
    const s = (k: string) => str(v[k]);
    return { id, ang: posInt(v.ang, 1430), raag: s('raag'), raagGurmukhi: s('raagGurmukhi'), writer: s('writer'), previous: posInt(v.previous), next: posInt(v.next), ...(s('source') ? { source: s('source') } : null),
      lines: lines.map((l: any) => ({ id: String(l.id), shabadId: id, gurmukhi: str(l.gurmukhi), larivaar: str(l.larivaar) || str(l.gurmukhi).replace(/\s+/g, ''),
        roman: str(l.roman), english: str(l.english), englishBy: str(l.englishBy), punjabi: str(l.punjabi), punjabiBy: str(l.punjabiBy), hindi: str(l.hindi), hindiBy: str(l.hindiBy), hindiLetters: str(l.hindiLetters), ang: posInt(l.ang, 1430), line: posInt(l.line, 100) })) };
  } catch {
    return null;
  }
}

// The line to show for a Shabad in lists: its first line that is more than a heading like "ਸੂਹੀ ਮਹਲਾ ੫ ॥".
const HEADING = /^(?:ੴ|ਸਲੋਕੁ?|ਪਉੜੀ|ਮਹਲਾ|ਮਃ|ਰਾਗੁ|ਸਿਰੀਰਾਗੁ|ਸ੍ਰੀਰਾਗੁ)|ਮਹਲਾ\s*[੧-੯]|ਘਰੁ\s*[੧-੯]/;
export function titleLine(lines: { gurmukhi: string; roman: string }[]) {
  const words = (s: string) => s.replace(/[॥।੦-੯]/g, ' ').trim().split(/\s+/).filter(Boolean).length;
  return lines.find((l) => !HEADING.test(l.gurmukhi) && words(l.gurmukhi) >= 3) ?? lines[0];
}
export function refOf(s: PothiShabad): ShabadRef {
  const t = titleLine(s.lines);
  return { id: s.id, first: t?.gurmukhi ?? '', roman: t?.roman ?? '', ang: s.ang, raag: s.raag };
}

// Lines of an Ang (or a search page) grouped by Shabad, in page order: one ShabadRef each.
export function shabadsOf(lines: PothiLine[]): ShabadRef[] {
  const out: ShabadRef[] = [], at = new Map<number, PothiLine[]>();
  for (const l of lines) { if (!at.has(l.shabadId)) { at.set(l.shabadId, []); out.push({ id: l.shabadId, first: '', roman: '', ang: l.ang, raag: '' }); } at.get(l.shabadId)!.push(l); }
  return out.map((r) => { const t = titleLine(at.get(r.id)!); return { ...r, first: t.gurmukhi, roman: t.roman }; });
}
export const parseAngShabads = (raw: unknown) => shabadsOf(lineList(obj(raw).page));
// A search hit is a line; it opens its Shabad. raag comes from the line itself.
export type SearchHit = ShabadRef & { line: string; lineRoman: string; aids?: AidLine };
export const aidsOfLine = (l: PothiLine): AidLine => ({ translit: l.roman, hindiTranslit: l.hindiLetters, punjabi: l.punjabi, hindi: l.hindi, english: l.english });
// A line for a page that draws it and its letters and meanings: without these names the English and Hindi letters never show.
export const withAids = (l: PothiLine) => ({ ...l, ...aidsOfLine(l) });
export function parseSearch(raw: unknown): { hits: SearchHit[]; total: number; pages: number } {
  const r = obj(raw);
  const hits = (Array.isArray(r.verses) ? r.verses : []).map((v: any) => {
    const l = parseLine(v);
    return l ? { id: l.shabadId, first: l.gurmukhi, roman: l.roman, ang: l.ang, raag: str(v?.raag?.english), line: l.gurmukhi, lineRoman: l.roman, aids: aidsOfLine(l) } : null;
  }).filter((x: SearchHit | null): x is SearchHit => !!x);
  const info = obj(r.resultsInfo);
  return { hits, total: Number(info.totalResults) || hits.length, pages: Number(info.pages?.totalPages) || 1 };
}

// ---------- finding a Shabad ----------
// Independent vowels count as their carrier letter (ਆ as ਅ, ਈ as ੲ, ਊ as ੳ), letters with a dot as the plain letter
// (ਸ਼ as ਸ), the same way BaniDB's first-letter search reads them.
const CARRIER: Record<string, string> = { 'ਅ': 'ਅ', 'ਆ': 'ਅ', 'ਐ': 'ਅ', 'ਔ': 'ਅ', 'ਇ': 'ੲ', 'ਈ': 'ੲ', 'ਏ': 'ੲ', 'ੲ': 'ੲ', 'ਉ': 'ੳ', 'ਊ': 'ੳ', 'ਓ': 'ੳ', 'ੳ': 'ੳ' };
const LETTER = /[ਅ-ਹੜੲੳੴ]/;
const base = (ch: string) => ch.normalize('NFD').replace(/਼/g, '');
export function letterOf(ch: string): string {
  const b = base(ch);
  return CARRIER[b] ?? (LETTER.test(b) ? b : '');
}
// What the person typed, kept to letters (signs, spaces, digits and English letters dropped).
export const cleanLetters = (input: string) => [...base(String(input || ''))].map(letterOf).join('');
// The first letter of every word of a line, ignoring ॥, numbers and the "ਰਹਾਉ" marker.
export function firstLetters(line: string): string {
  return String(line || '').replace(/॥[^॥]*ਰਹਾਉ[^॥]*॥/g, ' ').replace(/[॥।]/g, ' ').split(/\s+/)
    .map((w) => { for (const ch of base(w)) { const l = letterOf(ch); if (l) return l; } return ''; }).join('');
}
// Whether a line's first letters start with (or, with anywhere, contain) the typed letters.
export function matchesLetters(line: string, letters: string, anywhere = false) {
  const q = cleanLetters(letters), f = firstLetters(line);
  return !!q && (anywhere ? f.includes(q) : f.startsWith(q));
}
// Offline first-letter search over Shabads kept on the phone (lists and recent): any line may match.
export function searchSaved(shabads: PothiShabad[], letters: string, anywhere = false): ShabadRef[] {
  if (cleanLetters(letters).length < MIN_LETTERS) return [];
  return shabads.filter((s) => s.lines.some((l) => matchesLetters(l.gurmukhi, letters, anywhere))).map(refOf);
}
export const MIN_LETTERS = 2;

// The on-screen keyboard: the 35 letters in their usual rows (vowel words start with ੳ, ਅ or ੲ). The Devanagari and
// English rows of the three-keypad switcher (feat_keypads) are beside them in backend/keyboard.js.
export const KEYBOARD_ROWS: string[][] = LETTER_ROWS.pa;

// What the letters box holds, whichever keypad or phone keyboard typed it. Gurmukhi and Devanagari letters search the
// Gurmukhi first letters; English letters go to BaniDB's English-letter search, one letter a word ("s n k").
export function letterQuery(raw: string): { roman: boolean; q: string; count: number } {
  const g = cleanLetters(toGurmukhi(raw)).slice(0, 20);
  if (g) return { roman: false, q: g, count: g.length };
  const r = [...String(raw || '').toLowerCase().replace(/[^a-z]/g, '').slice(0, 20)];
  return { roman: r.length > 0, q: r.map((c) => (c === 'w' ? 'v' : c)).join(' '), count: r.length };
}
const isLatin = (s: string) => /[a-z]/i.test(s);
export const addLetter = (raw: string, key: string) => (raw && isLatin(raw) !== isLatin(key) ? key : raw + key).slice(0, 40);
export const dropLetter = (raw: string) => raw.replace(/[\s\S][਼़]?$/u, '');

// "Any words": Gurmukhi words (BaniDB searchtype 2), roman words (4) or English meaning (3).
export type WordsMode = 'gurmukhi' | 'roman' | 'english';
export const wordsMode = (q: string, english: boolean): WordsMode => (/[਀-੿]/.test(q) ? 'gurmukhi' : english ? 'english' : 'roman');
export const SEARCH_TYPE = { letters: 0, lettersAnywhere: 1, gurmukhi: 2, english: 3, roman: 4 } as const;
export const MIN_WORDS_CHARS = 2;
export const cleanWords = (q: string) => String(q || '').normalize('NFC').replace(/[^\p{L}\p{M}\p{N}\s']/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);

// Common English spellings BaniDB's English-letter search cannot find (audit M6). Its English-letter search reads the
// first letter of each word, and its own spelling never starts a word with "w" (it writes "v"). "Waheguru" in any
// usual spelling is searched as the Gurmukhi word, which finds the lines that really contain it (checked against
// the live API: "waheguru" finds 0 lines, ਵਾਹਿਗੁਰੂ finds them).
const KNOWN_WORDS: Record<string, string> = { waheguru: 'ਵਾਹਿਗੁਰੂ', vaheguru: 'ਵਾਹਿਗੁਰੂ', wahiguru: 'ਵਾਹਿਗੁਰੂ', vahiguru: 'ਵਾਹਿਗੁਰੂ', waheguroo: 'ਵਾਹਿਗੁਰੂ', vaahiguroo: 'ਵਾਹਿਗੁਰੂ', vahiguroo: 'ਵਾਹਿਗੁਰੂ' };
export function wordsQuery(q: string, english: boolean): { kind: WordsMode; q: string } {
  const mode = wordsMode(q, english);
  if (mode !== 'roman') return { kind: mode, q };
  const words = q.toLowerCase().split(' ').filter(Boolean);
  if (words.length && words.every((w) => KNOWN_WORDS[w])) return { kind: 'gurmukhi', q: words.map((w) => KNOWN_WORDS[w]).join(' ') };
  return { kind: 'roman', q: words.map((w) => w.replace(/^w/, 'v')).join(' ') };
}

// Ang number from what was typed, or null (1 to 1430).
export function angOf(text: string): number | null {
  const s = asciiDigits(text || '').trim();
  if (!/^\d{1,4}$/.test(s)) return null;
  const n = Number(s);
  return n >= 1 && n <= 1430 ? n : null;
}

// The raags of Guru Granth Sahib with their Ang ranges (BaniDB GET /v2/raags, raag ids 5 to 35, the main raags).
export type Raag = { id: number; english: string; gurmukhi: string; from: number; to: number };
export const RAAGS: Raag[] = ([
  [5, 'Siree Raag', 'ਸਿਰੀ ਰਾਗੁ', 14, 93], [6, 'Maajh', 'ਰਾਗੁ ਮਾਝ', 94, 150], [7, 'Gauree', 'ਰਾਗੁ ਗਉੜੀ', 151, 346], [8, 'Aasaa', 'ਰਾਗੁ ਆਸਾ', 347, 488],
  [9, 'Gujri', 'ਰਾਗੁ ਗੂਜਰੀ', 489, 526], [10, 'Dayv Gandhaaree', 'ਰਾਗੁ ਦੇਵਗੰਧਾਰੀ', 527, 536], [11, 'Bihaagraa', 'ਰਾਗੁ ਬਿਹਾਗੜਾ', 537, 556],
  [12, 'Vadhans', 'ਰਾਗੁ ਵਡਹੰਸੁ', 557, 594], [13, 'Sorath', 'ਰਾਗੁ ਸੋਰਠਿ', 595, 659], [14, 'Dhanaasree', 'ਰਾਗੁ ਧਨਾਸਰੀ', 660, 695],
  [15, 'Jaithsree', 'ਰਾਗੁ ਜੈਤਸਰੀ', 696, 710], [16, 'Todee', 'ਰਾਗੁ ਟੋਡੀ', 711, 718], [17, 'Bairaaree', 'ਰਾਗੁ ਬੈਰਾੜੀ', 719, 720],
  [18, 'Tilang', 'ਰਾਗੁ ਤਿਲੰਗ', 721, 727], [19, 'Soohee', 'ਰਾਗੁ ਸੂਹੀ', 728, 794], [20, 'Bilaaval', 'ਰਾਗੁ ਬਿਲਾਵਲ', 795, 858],
  [21, 'Gond', 'ਰਾਗੁ ਗੋਂਡ', 859, 875], [22, 'Raamkalee', 'ਰਾਗੁ ਰਾਮਕਲੀ', 876, 974], [23, 'Nat Naaraayan', 'ਰਾਗੁ ਨਟ ਨਾਰਾਇਨ', 975, 983],
  [24, 'Maalee Gauraa', 'ਰਾਗੁ ਮਾਲੀ ਗਉੜਾ', 984, 988], [25, 'Maaroo', 'ਰਾਗੁ ਮਾਰੂ', 989, 1106], [26, 'Tukhaaree', 'ਰਾਗੁ ਤੁਖਾਰੀ', 1107, 1117],
  [27, 'Kaydaaraa', 'ਰਾਗੁ ਕੇਦਾਰਾ', 1118, 1124], [28, 'Bhairao', 'ਰਾਗੁ ਭੈਰਉ', 1125, 1167], [29, 'Basant', 'ਰਾਗੁ ਬਸੰਤ', 1168, 1196],
  [30, 'Saarang', 'ਰਾਗੁ ਸਾਰੰਗ', 1197, 1253], [31, 'Malaar', 'ਰਾਗੁ ਮਲਾਰ', 1254, 1293], [32, 'Kaanraa', 'ਰਾਗੁ ਕਾਨੜਾ', 1294, 1318],
  [33, 'Kalyaan', 'ਰਾਗੁ ਕਲਿਆਨ', 1319, 1326], [34, 'Prabhaatee', 'ਰਾਗੁ ਪ੍ਰਭਾਤੀ', 1327, 1351], [35, 'Jaijaavantee', 'ਰਾਗੁ ਜੈਜਾਵੰਤੀ', 1352, 1359],
] as [number, string, string, number, number][]).map(([id, english, gurmukhi, from, to]) => ({ id, english, gurmukhi, from, to }));
export const raagById = (id: number) => RAAGS.find((r) => r.id === id) ?? null;

// ---------- reading ----------
export type Prefs = { size: number; larivaar: boolean; roman: boolean; english: boolean; punjabi: boolean; hindi: boolean; night: boolean; awake: boolean; speed: number };
export const DEFAULT_PREFS: Prefs = { size: 26, larivaar: false, roman: true, english: true, punjabi: false, hindi: false, night: false, awake: true, speed: 2 };
export const SIZE_MIN = 16, SIZE_MAX = 48, SIZE_STEP = 2;
export const SPEEDS = [0.35, 0.6, 0.9, 1.4, 2.1]; // pixels per 40 ms tick
export const SPEED_NAMES = ['Very slow', 'Slow', 'Medium', 'Fast', 'Very fast'];
export const clampSize = (n: number) => Math.min(SIZE_MAX, Math.max(SIZE_MIN, Math.round(n / SIZE_STEP) * SIZE_STEP));

export function cleanPrefs(v: unknown): Prefs {
  const p = obj(v), b = (k: keyof Prefs) => (typeof p[k] === 'boolean' ? p[k] : DEFAULT_PREFS[k]) as boolean;
  return {
    size: typeof p.size === 'number' && isFinite(p.size) ? clampSize(p.size) : DEFAULT_PREFS.size,
    larivaar: b('larivaar'), roman: b('roman'), english: b('english'), punjabi: b('punjabi'), hindi: b('hindi'), night: b('night'), awake: b('awake'),
    speed: Number.isInteger(p.speed) && p.speed >= 0 && p.speed < SPEEDS.length ? p.speed : DEFAULT_PREFS.speed,
  };
}

// The words of the credit and of shared text, in English: ./strings.ts takes them from here, ./translations.ts has them in
// Punjabi and Hindi. Each part of the credit ends with `stop`.
export const CREDIT_WORDS = {
  creditGurbani: 'Gurbani and transliteration from BaniDB (banidb.com)',
  creditEnglish: (by: string) => `English translation: ${by}`,
  creditPunjabi: (by: string) => `Punjabi translation: ${by}`,
  creditHindi: (by: string) => `Hindi translation: ${by}`,
  stop: '.',
  sggs: 'Sri Guru Granth Sahib Ji',
  ang: (n: number) => `Ang ${n}`,
};
// Who to thank, from the translations actually shown.
export function credits(s: PothiShabad, p: Pick<Prefs, 'english' | 'punjabi'> & { hindi?: boolean }, w: typeof CREDIT_WORDS = CREDIT_WORDS) {
  const uniq = (k: 'englishBy' | 'punjabiBy' | 'hindiBy') => [...new Set(s.lines.map((l) => l[k]).filter(Boolean))].join(', ');
  const parts: string[] = [w.creditGurbani];
  if (p.english && uniq('englishBy')) parts.push(w.creditEnglish(uniq('englishBy')));
  if (p.punjabi && uniq('punjabiBy')) parts.push(w.creditPunjabi(uniq('punjabiBy')));
  if (p.hindi && uniq('hindiBy')) parts.push(w.creditHindi(uniq('hindiBy')));
  return parts.join(`${w.stop} `) + w.stop;
}

// Copy and share as plain text: the Gurmukhi as shown, the chosen lines under it, then where it is and the credit.
// `w` and `raag` are the words and the raag's name in the app language; the Shabad's own lines are never changed.
export function shareText(s: PothiShabad, p: Pick<Prefs, 'larivaar' | 'roman' | 'english' | 'punjabi'> & { hindi?: boolean; letters?: boolean }, w: typeof CREDIT_WORDS = CREDIT_WORDS, raag = s.raag) {
  const body = s.lines.map((l) => [p.larivaar ? l.larivaar : l.gurmukhi, p.roman ? l.roman : '', p.letters && (!p.hindi || l.hindi) ? l.hindiLetters : '', p.punjabi ? copyMeaning(l.punjabi) : '', p.hindi ? copyMeaning(l.hindi) || l.hindiLetters : '', p.english ? copyMeaning(l.english) : ''].filter(Boolean).join('\n')).join('\n\n');
  const where = [s.ang ? w.ang(s.ang) : '', raag, s.writer].filter(Boolean).join(' · ');
  return `${body}\n\n${where ? `${w.sggs}, ${where}\n` : ''}${credits(s, p, w)}`;
}

// Roman lines sent to the server to suggest tracks by title: the first real line and the Rahao line(s).
export function matchLines(s: PothiShabad): string[] {
  const first = titleLine(s.lines);
  const rahao = s.lines.filter((l) => /ਰਹਾਉ/.test(l.gurmukhi));
  return [...new Set([first, ...rahao].filter(Boolean).map((l) => l.roman).filter(Boolean))].slice(0, 4);
}

// ---------- play along ----------
export type PothiTrack = { id: string; title: string; artist: string; url: string; page: string; credit: string; license: string; words: boolean; score: number | null; attached: boolean };
const https = (u: string) => (/^https:\/\/\S+$/i.test(u) ? u : '');
function parseTrack(t: any, attached: boolean): PothiTrack | null {
  const id = str(t?.id), title = str(t?.title), url = https(str(t?.audioUrl));
  if (!/^[0-9a-f]{12}$/.test(id) || !title || !url) return null;
  return { id, title, url, attached, artist: str(t.artist), page: https(str(t.page)), credit: str(t.credit) || 'Source: SikhLive.com', license: str(t.license),
    words: t.words === true, score: typeof t.score === 'number' && isFinite(t.score) ? t.score : null };
}
// /api/pothi/shabad/:id/tracks -> attached tracks first (the dashboard's order), then suggestions, each id once.
export function parseTracks(raw: unknown): PothiTrack[] {
  const r = obj(raw), seen = new Set<string>(), out: PothiTrack[] = [];
  const add = (list: unknown, attached: boolean) => (Array.isArray(list) ? list : []).forEach((t) => { const x = parseTrack(t, attached); if (x && !seen.has(x.id)) { seen.add(x.id); out.push(x); } });
  add(r.attached, true); add(r.suggested, false);
  return out;
}
// ---------- Shabads with kirtan (GET /api/pothi/shabads) ----------
// BaniDB source codes, the same labels as backend/pothi.js. Dasam Bani is its own source, never Guru Granth Sahib.
export const SOURCES: Record<string, string> = {
  G: 'Sri Guru Granth Sahib', A: 'Amrit Keertan', D: 'Dasam Bani', B: 'Bhai Gurdas Ji Vaaran', S: 'Bhai Gurdas Singh Ji Vaaran',
  N: 'Bhai Nand Lal Ji', R: 'Rehitnamas and other Panthic writings',
};
export type KirtanShabad = ShabadRef & { source: string; sourceLabel: string; tracks: number };
export type KirtanList = { sources: { code: string; label: string; count: number }[]; shabads: KirtanShabad[] };
// Only Shabads the dashboard attached tracks to (reviewed links). A source the app does not know is shown without a label
// rather than mixed into another one.
export function parseKirtanList(raw: unknown): KirtanList {
  const r = obj(raw), seen = new Set<number>();
  const shabads: KirtanShabad[] = [];
  for (const s of Array.isArray(r.shabads) ? r.shabads : []) {
    const id = posInt(s?.id, 999999), tracks = posInt(s?.tracks, 1000), first = str(s?.first), roman = str(s?.roman);
    if (id == null || tracks == null || seen.has(id) || (!first && !roman)) continue;
    seen.add(id);
    const source = typeof s.source === 'string' && SOURCES[s.source] ? s.source : '';
    shabads.push({ id, first: first || roman, roman: first ? roman : '', ang: posInt(s.ang, 9999), raag: '', source, sourceLabel: SOURCES[source] || '', tracks });
  }
  const count = new Map<string, number>();
  for (const s of shabads) if (s.source) count.set(s.source, (count.get(s.source) || 0) + 1);
  const order = Object.keys(SOURCES);
  const sources = [...count].map(([code, n]) => ({ code, label: SOURCES[code], count: n })).sort((a, b) => order.indexOf(a.code) - order.indexOf(b.code));
  return { sources, shabads };
}
export const filterKirtan = (list: KirtanShabad[], source: string | null) => (source ? list.filter((s) => s.source === source) : list);

// The track the bar offers: the person's pick, else the one already playing, else the best match (attached first).
export function pickTrack(tracks: PothiTrack[], picked: string | null, playingKey: string | null): PothiTrack | null {
  return tracks.find((t) => t.id === picked) ?? tracks.find((t) => playingKey === `library:${t.id}`) ?? tracks[0] ?? null;
}

// Without word timings the highlighted line follows the reading position: the line under a point a third of the way
// down the screen (boxes are each line's top and height in the scroll view).
export function lineAt(boxes: ({ y: number; h: number } | undefined)[], scrollY: number, viewH: number): number {
  const mark = scrollY + viewH * 0.3;
  let best = -1;
  boxes.forEach((b, i) => { if (b && b.y <= mark) best = i; });
  return best < 0 ? 0 : best;
}

// ---------- My Gutka (stored on the phone) ----------
// The first list, FAV_ID, is the app's own Saved list: what is in it is decided there (src/favourites/savedShabads.ts).
export type GutkaList = { id: string; name: string; items: ShabadRef[] };
export type PothiState = { v: 1; lists: GutkaList[]; recent: ShabadRef[]; prefs: Prefs };
export const FAV_ID = 'fav';
export const FAV_NAME = 'Saved shabads'; // the same word for saving as everywhere else (Save, Saved, the heart)
export const MAX_LISTS = 50, MAX_ITEMS = 300, MAX_SAVED = 5000, // Saved shabads are the app's Saved list, which holds 5000
  MAX_RECENT = 30, MAX_NAME = 40;
export const EMPTY: PothiState = { v: 1, lists: [{ id: FAV_ID, name: FAV_NAME, items: [] }], recent: [], prefs: DEFAULT_PREFS };

function cleanRef(v: unknown): ShabadRef | null {
  const r = obj(v);
  if (!isShabadId(r.id) || !(str(r.first) || str(r.roman))) return null; // saved elsewhere: only a title until its text is fetched
  return { id: r.id, first: str(r.first).slice(0, 300), roman: str(r.roman).slice(0, 300), ang: posInt(r.ang, 1430), raag: str(r.raag).slice(0, 60) };
}
const uniqRefs = (v: unknown, max: number) => {
  const seen = new Set<number>();
  return (Array.isArray(v) ? v : []).map(cleanRef).filter((x): x is ShabadRef => !!x && !seen.has(x.id) && !!seen.add(x.id)).slice(0, max);
};
export const cleanName = (s: unknown) => str(s).replace(/\s+/g, ' ').slice(0, MAX_NAME);

// Anything damaged or from an older shape falls back to empty parts, never a crash. Favourites always exists, first.
export function cleanState(raw: string | null): PothiState {
  let v: any = null;
  try { v = raw ? JSON.parse(raw) : null; } catch { v = null; }
  const r = obj(v), ids = new Set<string>();
  const lists = (Array.isArray(r.lists) ? r.lists : []).map((l: any) => {
    const id = str(l?.id);
    if (!/^[a-z0-9]{1,20}$/.test(id) || ids.has(id)) return null;
    ids.add(id);
    return { id, name: id === FAV_ID ? FAV_NAME : cleanName(l.name) || 'My list', items: uniqRefs(l.items, id === FAV_ID ? MAX_SAVED : MAX_ITEMS) };
  }).filter(Boolean).slice(0, MAX_LISTS) as GutkaList[];
  const fav = lists.find((l) => l.id === FAV_ID) ?? { id: FAV_ID, name: FAV_NAME, items: [] };
  return { v: 1, lists: [fav, ...lists.filter((l) => l.id !== FAV_ID)], recent: uniqRefs(r.recent, MAX_RECENT), prefs: cleanPrefs(r.prefs) };
}

const mapList = (s: PothiState, id: string, f: (l: GutkaList) => GutkaList): PothiState => ({ ...s, lists: s.lists.map((l) => (l.id === id ? f(l) : l)) });
export const listById = (s: PothiState, id: string) => s.lists.find((l) => l.id === id) ?? null;

// A new list's id: short, unique, made from a counter so tests can pass their own.
export function newListId(s: PothiState, seed: number) {
  let n = Math.abs(Math.floor(seed)) || 1;
  while (s.lists.some((l) => l.id === `l${n.toString(36)}`)) n++;
  return `l${n.toString(36)}`;
}
// Returns null when the name is empty or there are too many lists.
export function createList(s: PothiState, name: string, id: string): PothiState | null {
  const n = cleanName(name);
  if (!n || s.lists.length >= MAX_LISTS || !/^[a-z0-9]{1,20}$/.test(id) || listById(s, id)) return null;
  return { ...s, lists: [...s.lists, { id, name: n, items: [] }] };
}
export function renameList(s: PothiState, id: string, name: string): PothiState | null {
  const n = cleanName(name);
  if (!n || id === FAV_ID || !listById(s, id)) return null;
  return mapList(s, id, (l) => ({ ...l, name: n }));
}
export const deleteList = (s: PothiState, id: string): PothiState => (id === FAV_ID ? s : { ...s, lists: s.lists.filter((l) => l.id !== id) });

export const inList = (s: PothiState, listId: string, shabadId: number) => !!listById(s, listId)?.items.some((x) => x.id === shabadId);
export const listsFull = (s: PothiState) => s.lists.length >= MAX_LISTS;
// A list of the person's own holds MAX_ITEMS; the screen says so instead of "Added".
export const listFull = (s: PothiState, listId: string) => listId !== FAV_ID && (listById(s, listId)?.items.length ?? 0) >= MAX_ITEMS;
// Added at the end; a Shabad is in a list at most once.
export function addToList(s: PothiState, listId: string, ref: ShabadRef): PothiState {
  const r = cleanRef(ref), l = listById(s, listId);
  if (!r || !l || l.items.some((x) => x.id === r.id) || l.items.length >= MAX_ITEMS) return s;
  return mapList(s, listId, (x) => ({ ...x, items: [...x.items, r] }));
}
export const removeFromList = (s: PothiState, listId: string, shabadId: number) => mapList(s, listId, (l) => ({ ...l, items: l.items.filter((x) => x.id !== shabadId) }));

// Moves one entry from index `from` to index `to` (both clamped); the rest keep their order.
export function move<T>(list: T[], from: number, to: number): T[] {
  if (from < 0 || from >= list.length) return list;
  const j = Math.max(0, Math.min(list.length - 1, to));
  if (j === from) return list;
  const out = list.slice();
  const [x] = out.splice(from, 1);
  out.splice(j, 0, x);
  return out;
}
export const moveItem = (s: PothiState, listId: string, from: number, to: number) => mapList(s, listId, (l) => ({ ...l, items: move(l.items, from, to) }));
// Favourites stays first; the other lists can be put in any order after it.
export function moveList(s: PothiState, from: number, to: number): PothiState {
  if (from < 1 || to < 1) return s;
  return { ...s, lists: move(s.lists, from, to) };
}

// The Shabad after (or with step -1, before) this one in a list, or null at the end or when it is not in the list.
export function stepInList(s: PothiState, listId: string, shabadId: number, step: 1 | -1 = 1): ShabadRef | null {
  const items = listById(s, listId)?.items ?? [];
  const i = items.findIndex((x) => x.id === shabadId);
  return i < 0 ? null : items[i + step] ?? null;
}

// Newest first, each Shabad once.
export function pushRecent(s: PothiState, ref: ShabadRef): PothiState {
  const r = cleanRef(ref);
  return r ? { ...s, recent: [r, ...s.recent.filter((x) => x.id !== r.id)].slice(0, MAX_RECENT) } : s;
}
export const clearRecent = (s: PothiState): PothiState => ({ ...s, recent: [] });
// Undo of Clear: the old entries come back, after any opened since.
export const restoreRecent = (s: PothiState, old: ShabadRef[]): PothiState => ({ ...s, recent: uniqRefs([...s.recent, ...old], MAX_RECENT) });
// Undo of Remove: the Shabad comes back at its old place in the list.
export function putBack(s: PothiState, listId: string, ref: ShabadRef, at: number): PothiState {
  if (inList(s, listId, ref.id)) return s;
  return mapList(s, listId, (l) => { const items = [...l.items]; items.splice(at, 0, ref); return { ...l, items: items.slice(0, MAX_ITEMS) }; });
}

// Every Shabad in any list: their text is kept on the phone so they open without internet.
export const keptIds = (s: PothiState) => new Set(s.lists.flatMap((l) => l.items.map((x) => x.id)));
export const listsWith = (s: PothiState, shabadId: number) => s.lists.filter((l) => l.items.some((x) => x.id === shabadId)).map((l) => l.id);
export const savedFileName = (id: number) => `${Math.floor(id)}.json`;

/** A sentence with two scripts in it, cut where the script changes, so each part can be drawn in its own letters. */
export function scriptRuns(text: string): { text: string; hi: boolean; pa: boolean }[] {
  return (text.match(/[\u0900-\u0963\u0966-\u097F]+|[\u0A00-\u0A7F]+|[^\u0900-\u0963\u0966-\u097F\u0A00-\u0A7F]+/g) ?? []).map((t) => ({ text: t, hi: /[\u0900-\u0963\u0966-\u097F]/.test(t), pa: /[\u0A00-\u0A7F]/.test(t) }));
}
