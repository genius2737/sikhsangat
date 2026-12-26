// Sentences the app puts together in code ("3 of 5 right today", "That one is ਸ, sassa.") and whole tables of words
// (a screen's TEXT), in Punjabi and Hindi. The code that makes them stays in English and is tested in English; here the
// finished sentence is matched with a line of the word table that has holes ("{n} of {total} right today") and the holes
// are filled again. Nothing is guessed: a sentence with no line in the table stays in English.
// No Gurbani goes through here. What stands in a hole (a letter, a Gurmukhi word, a person's own words) is copied as it is.
import type { Lang } from '@/onboarding/logic';
import { CHROME_TEXT } from './strings.ts';
import { PAGE_GROUPS, SAID_ALSO } from './pageStrings.ts';
import { noteWord, OCTAVE_WORDS } from '../harmonium/tutor/say.ts';
import { eachWord, ownVersion, ownWord } from '../words/own.ts';

// Holes whose words are themselves the app's own words (a level's name, "first" or "next") are looked up too.
const OWN_WORDS = new Set(['tier', 'title', 'game', 'when', 'where', 'label', 'about', 'sound', 'kind', 'part', 'what', 'lines', 'also']);
// Holes that only ever hold a number, a score or a clock time.
const NUMBERS = new Set(['n', 'm', 'total', 'right', 'open', 'done', 'percent', 'shown', 'max', 'min', 'time', 'km']);

// Holes that always hold Gurmukhi (a letter, a word or a line to read). They are never changed.
const GURMUKHI = new Set(['letter', 'word', 'sentence', 'other']);

// Holes that hold sargam notes, one ("komal Re") or several ("Sa (missed twice), Re and Ga"), or an octave ("middle").
const SUR = '(?:(?:low|high|top) )?(?:komal |tivra )?(?:Sa|Re|Ga|Ma|Pa|Dha|Ni)';
const SUR_MISSED = `${SUR}(?: \\(missed (?:once|twice|\\d+ times)\\))?`;
const HARMONIUM: Record<string, string> = { sur: `(${SUR})`, surs: `(${SUR_MISSED}(?:, ${SUR_MISSED})*(?: and ${SUR_MISSED})?)`, oct: '(low|middle|high|top)', counts: '(\\d(?:, \\d)*)' };
const MISSED = { pa: (n: string) => ` (${n} ਵਾਰ ਖੁੰਝਿਆ)`, hi: (n: string) => ` (${n} बार छूटा)` };
/** Sargam note names in the letters of `lang`: "komal Re and high Sa". */
export function surIn(lang: Lang, names: string): string {
  if (lang === 'en') return names;
  return names.replace(/\(missed (once|twice|(\d+) times)\)/g, (_, w, n) => MISSED[lang](w === 'once' ? '1' : w === 'twice' ? '2' : n).trim())
    .replace(/(?:(low|high|top) )?((?:komal |tivra )?\b(?:Sa|Re|Ga|Ma|Pa|Dha|Ni)\b)/g, (_, o, n) => noteWord(lang, n) + (o ? ` (${OCTAVE_WORDS[o][lang]})` : ''))
    .replace(/ and /g, lang === 'pa' ? ' ਅਤੇ ' : ' और ');
}

export type Part = 'learn' | 'harm';
// The lessons of Learn Gurmukhi: their pages, the names of the letters and signs, and what the words mean
// (src/learn/lessonText.ts). They come with the Learn pages (src/learn/lesson.ts), so the first script does not carry them.
type Words = Record<string, { pa: string; hi: string }>;
export type Lesson = { text: Words; letters: Words; signs: Words; meanings: Words };
let lesson: Lesson = { text: {}, letters: {}, signs: {}, meanings: {} };
export function addLesson(l: Lesson) { lesson = l; made = null; seen.clear(); }
const pickOf = (t: Words, lang: 'pa' | 'hi', s: string) => (Object.hasOwn(t, s) ? ownWord(lang, s) ?? t[s][lang] : null);
// 'kakka', and 'Kakka' as the title of its page.
const nameOf = (lang: 'pa' | 'hi', s: string) => pickOf(lesson.letters, lang, s.toLowerCase()) ?? pickOf(lesson.signs, lang, s.toLowerCase());
/** What a word, sentence or line means, in `lang`: the English itself when no words are written for it (the owner's own row). */
export const meaningIn = (lang: Lang, en: string): string => (lang === 'en' ? en : pickOf(lesson.meanings, lang, en) ?? en);
/** A letter's name where the name is the question or the answer. In Punjabi it would show the letter itself (ਸੱਸਾ begins
 *  with ਸ), so there it stays in the spelling the lesson taught beside it; in Hindi it is written in Devanagari. */
export const askedIn = (lang: Lang, name: string): string => (lang === 'en' ? name : (lang === 'pa' ? pickOf(lesson.signs, lang, name) : nameOf(lang, name)) ?? name);
// Holes that hold one of those words.
const LESSON_HOLES: Record<string, (lang: 'pa' | 'hi', s: string) => string | null> = {
  meaning: (lang, s) => pickOf(lesson.meanings, lang, s), name: nameOf, what: nameOf, asked: askedIn,
  given: (lang, s) => pickOf(lesson.meanings, lang, s) ?? (/^[A-Z].* /.test(s) ? exact(lang, s) : null) ?? askedIn(lang, s), // an answer: a meaning, one of the first check's, or a name
  sound: (lang, s) => pickOf(lesson.meanings, lang, s),
};
// Lines with no words of their own, only the order and the marks. What stands in them must have a line in the table.
const SHAPES: Record<string, string> = { '{game}, {label}': '{game}, {label}', '{name}: {sound}': '{name}: {sound}', '{tier}: {about}.': '{tier}: {about}।', '{letter} ({name})': '{letter} ({name})', '{roman}: {meaning}': '{roman}: {meaning}' };
type Line = { en: string; re: RegExp; holes: string[]; fixed: number; bare: boolean; only?: Part };
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function compile(en: string, only?: Part): Line {
  const holes: string[] = [];
  let re = '', fixed = 0;
  for (const bit of en.split(/(\{\w+\})/)) {
    const m = /^\{(\w+)\}$/.exec(bit);
    if (!m) { re += esc(bit); fixed += bit.length; continue; }
    holes.push(m[1]);
    // A hole never runs over the end of a sentence, so two sentences are not taken for one. In quotes it may.
    re += re.endsWith('"') ? '([^\\n]+?)' : NUMBERS.has(m[1]) ? '([\\d.,:/+-]*\\d)' : HARMONIUM[m[1]] ?? (GURMUKHI.has(m[1]) ? '(?=[^A-Za-z]*[\\u0A00-\\u0A7F◌])([^A-Za-z\\n]+?)' : '((?:(?![.!?।]\\s+[^\\s(])[^\\n])+?)');
  }
  return { en, re: new RegExp('^' + re + '$'), holes, fixed, bare: Object.hasOwn(SHAPES, en), only };
}

// A line that is nearly all holes ("{a} to {b}") would fit sentences it was not written for: only a screen's own ct() uses it.
const ownEnough = (en: string) => en.replace(/\{\w+\}/g, '').replace(/[^A-Za-z]/g, '').length >= 4 || (en.match(/\w+(?=\})/g) ?? []).every((h) => NUMBERS.has(h));

let made: Line[] | null = null;
// The lines with holes, the one with the most fixed words first.
const lines = () => (made ??= [...PAGE_GROUPS.flatMap((g) => Object.keys(g.text).map((en) => ({ en, only: g.only }))), ...SAID_ALSO.map((en) => ({ en, only: undefined })), ...Object.keys(SHAPES).map((en) => ({ en, only: 'learn' as const })), ...Object.keys(lesson.text).map((en) => ({ en, only: 'learn' as const }))]
  .filter((x) => /\{\w+\}/.test(x.en) && (x.only || ownEnough(x.en))).map((x) => compile(x.en, x.only)).sort((a, b) => b.fixed - a.fixed));

const exact = (lang: 'pa' | 'hi', s: string) => ownWord(lang, s) ?? (Object.hasOwn(CHROME_TEXT, s) ? CHROME_TEXT[s][lang] : null);

function one(lang: 'pa' | 'hi', s: string, part?: Part, deep = 0): string | null {
  const whole = (part === 'learn' ? pickOf(lesson.text, lang, s) : null) ?? exact(lang, s) ?? (part === 'learn' ? nameOf(lang, s) : null);
  if (whole != null) return whole;
  for (const l of lines()) {
    if (l.only && l.only !== part) continue;
    const m = l.re.exec(s);
    if (!m) continue;
    const v: Record<string, string> = {};
    let missed = false;
    l.holes.forEach((h, i) => {
      if (h === 'oct') { v[h] = OCTAVE_WORDS[m[i + 1]][lang]; return; }
      if (h in HARMONIUM) { v[h] = surIn(lang, m[i + 1]); return; }
      const known = part === 'learn' ? LESSON_HOLES[h]?.(lang, m[i + 1]) ?? null : null;
      const own = known ?? (deep < 3 && OWN_WORDS.has(h) ? one(lang, m[i + 1], part, deep + 1) : null);
      if (own == null && (OWN_WORDS.has(h) || (l.bare && LESSON_HOLES[h]))) missed = true;
      v[h] = own ?? m[i + 1];
    });
    if (l.bare && missed) continue;
    return (l.bare ? SHAPES[l.en] : ownWord(lang, l.en) ?? (lesson.text[l.en] ?? CHROME_TEXT[l.en])[lang]).replace(/\{(\w+)\}/g, (x, k) => v[k] ?? x);
  }
  return null;
}

const seen = new Map<string, string>(); // the same few sentences are drawn again and again
let seenIn = 0; // the owner's words they were made with
/** `text` in `lang`, or `text` itself when any of its sentences has no line in the table (never half and half). */
export function saidIn(lang: Lang, text: string, part?: Part): string {
  // The dotted letters too: the name of ਡ ("ḍaḍḍa") has no two plain letters side by side, and stayed Roman.
  if (lang === 'en' || !text || !/[A-Za-z\u1E00-\u1EFF]{2}/.test(text)) return text;
  if (seenIn !== ownVersion()) { seen.clear(); seenIn = ownVersion(); }
  const key = `${lang}|${part ?? ''}|${text}`;
  let out = seen.get(key);
  if (out === undefined) {
    out = turn(lang, text, part);
    if (seen.size > 2000) seen.clear();
    seen.set(key, out);
  }
  return out;
}
function turn(lang: 'pa' | 'hi', text: string, part?: Part): string {
  const whole = one(lang, text.trim(), part);
  if (whole != null) return whole;
  const bits = text.trim().replace(/([.!?…])\s+/g, '$1\n').split('\n') /* no look-behind: old Safari */;
  if (bits.length < 2) return text;
  // From each place the longest run of sentences that has a line of its own ("Oops! Try again." is one line).
  const out: string[] = [];
  for (let i = 0; i < bits.length;) {
    let j = bits.length, got: string | null = null;
    for (; j > i && got == null; j--) got = one(lang, bits.slice(i, j).join(' '), part);
    if (got == null) return text;
    out.push(got);
    i = j + 1;
  }
  return out.join(' ');
}

/** A table of a screen's words with every word and every made sentence in `lang`: { save: 'Save', left: (n) => `${n} left` }. */
export function wordsIn<T>(lang: Lang, words: T): T {
  if (lang === 'en') return words;
  return eachWord(words, (s) => saidIn(lang, s));
}
