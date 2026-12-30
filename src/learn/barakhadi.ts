// Painti Akhri (feat_barakhadi; "barakhadi" stays in the switch, the address and the saved keys): the letters with every vowel sign, in a chart and a practice round.
// Pure: the letters and signs come from src/data/gurmukhi, the scoring from adapt.ts. The sounds in
// English letters are not verified by ear; the screen plays them through src/gurmukhi/useSound.ts.
import { BASE_SOUND, LETTERS, VOWELS } from '../data/gurmukhi.ts';
import { roundKeys, masteredIn, type AdaptState } from './adapt.ts';
import { shuffle, type Rand } from './logic.ts';

export const CARRIERS = ['ੳ', 'ਅ', 'ੲ']; // vowel carriers: they are not consonants, so they get no row
export const CONSONANTS = LETTERS.filter((l) => !CARRIERS.includes(l.glyph));
// Column 0 is no sign (mukta), then the nine vowel signs.
export const COLUMNS = [{ sign: '', name: 'mukta', roman: 'a' }, ...VOWELS.map((v) => ({ sign: v.sign, name: v.name, roman: v.roman }))];
export const BARAKHADI_ROUND = 8;
export const barakhadiTrack = (glyph: string) => `barakhadi:${glyph}`;
export const syllableKey = (glyph: string, vowel: string) => `bk:${glyph}:${vowel}`;
export const syllableText = (glyph: string, sign: string) => glyph + sign;
export const syllableRoman = (glyph: string, vowelRoman: string) => (BASE_SOUND[glyph] ?? '') + vowelRoman;
export const rowKeys = (glyph: string) => COLUMNS.map((c) => syllableKey(glyph, c.name));

export type Syllable = { key: string; glyph: string; vowel: string; text: string; roman: string };
export function parseKey(key: string): Syllable | null {
  const m = /^bk:([^:]+):([a-z]+)$/.exec(key);
  if (!m) return null;
  const col = COLUMNS.find((c) => c.name === m[2]);
  if (!col || !CONSONANTS.some((l) => l.glyph === m[1])) return null;
  return { key, glyph: m[1], vowel: col.name, text: syllableText(m[1], col.sign), roman: syllableRoman(m[1], col.roman) };
}

export type BarakhadiQuestion = { key: string; text: string; answer: string; options: string[] };
// Show a syllable, pick how it sounds. Options are different spellings, so only one can be right.
export function barakhadiQuestion(key: string, rand: Rand): BarakhadiQuestion | null {
  const s = parseKey(key);
  if (!s) return null;
  const pool = new Set<string>();
  for (const c of COLUMNS) pool.add(syllableRoman(s.glyph, c.roman));
  for (const l of shuffle(CONSONANTS, rand)) { if (pool.size >= 12) break; pool.add(syllableRoman(l.glyph, COLUMNS.find((c) => c.name === s.vowel)!.roman)); }
  pool.delete(s.roman);
  return { key, text: s.text, answer: s.roman, options: shuffle([s.roman, ...shuffle([...pool], rand).slice(0, 3)], rand) };
}

// One round for a row: the weakest syllables first, with a mastered one mixed back in now and then (adapt.ts).
export function barakhadiRound(s: AdaptState, glyph: string, rand: Rand, n = BARAKHADI_ROUND): BarakhadiQuestion[] {
  const pool = rowKeys(glyph);
  return roundKeys(s, barakhadiTrack(glyph), pool, pool.length, n, rand)
    .map((k) => barakhadiQuestion(k, rand)).filter((q): q is BarakhadiQuestion => !!q);
}
export const rowMastered = (s: AdaptState, glyph: string) => masteredIn(s, rowKeys(glyph));
export const isRight = (q: BarakhadiQuestion, option: string) => option === q.answer;
