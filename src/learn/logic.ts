// Learn Punjabi: levels, rounds, answer checking, spaced repetition, streak, placement and saved data.
// Pure functions only (no React, no storage), so src/learn/logic.test.mjs can run them in Node.
// Letter data comes in as arguments (see LearnData), which keeps this file free of value imports.
import type { Letter, Sign, VowelSign } from '../data/gurmukhi';

// ---------- age groups and how the games feel ----------
export type AgeGroup = 'little' | 'kids' | 'teens' | 'adults' | 'seniors';
export type Mode = 'easy' | 'normal';
export const AGE_GROUPS: { id: AgeGroup; label: string; range: string; blurb: string }[] = [
  { id: 'little', label: 'Little learners', range: 'Ages 4 to 7', blurb: 'Pictures, short rounds, a few big bubbles' },
  { id: 'kids', label: 'Kids', range: 'Ages 8 to 12', blurb: 'Bubble games with pictures and hints' },
  { id: 'teens', label: 'Teens', range: 'Ages 13 to 17', blurb: 'Quicker rounds, more words and sentences' },
  { id: 'adults', label: 'Adults', range: 'Ages 18 to 59', blurb: 'Clear lessons at your own pace' },
  { id: 'seniors', label: 'Seniors', range: 'Ages 60 and over', blurb: 'Largest text, high contrast, slow and calm, never a timer' },
];
export const isAgeGroup = (v: unknown): v is AgeGroup => AGE_GROUPS.some((a) => a.id === v);

export type Experience = {
  age: AgeGroup;
  easy: boolean; // easy mode: a wrong tile goes straight back instead of waiting for the whole answer
  bubbles: number; // answer bubbles in Letter Pop
  pairs: number; // pairs in Match Pairs
  roundLength: number; // questions in a round
  textScale: number; // multiplies text and bubble sizes
  pictures: boolean; // lead with the picture, not the English word
  highContrast: boolean;
  motion: boolean; // floating bubbles and pop effects
  timerAllowed: boolean; // the optional stopwatch can be switched on
  hintAfter: number; // wrong tries before a hint shows by itself
  speechRate: number; // Hear it speed (1 = normal)
  themes: string[]; // familiar word themes used first
};

const PROFILES: Record<AgeGroup, Omit<Experience, 'age' | 'easy'>> = {
  little: { bubbles: 3, pairs: 3, roundLength: 5, textScale: 1.3, pictures: true, highContrast: false, motion: true, timerAllowed: false, hintAfter: 1, speechRate: 0.8, themes: ['animals', 'food', 'colours', 'family', 'body', 'numbers'] },
  kids: { bubbles: 4, pairs: 4, roundLength: 8, textScale: 1.1, pictures: true, highContrast: false, motion: true, timerAllowed: true, hintAfter: 2, speechRate: 0.9, themes: ['animals', 'food', 'school', 'family', 'colours', 'actions'] },
  teens: { bubbles: 4, pairs: 5, roundLength: 10, textScale: 1, pictures: false, highContrast: false, motion: true, timerAllowed: true, hintAfter: 2, speechRate: 1, themes: ['school', 'feelings', 'actions', 'places', 'travel', 'time'] },
  adults: { bubbles: 4, pairs: 5, roundLength: 10, textScale: 1, pictures: false, highContrast: false, motion: true, timerAllowed: true, hintAfter: 2, speechRate: 0.9, themes: ['family', 'home', 'food', 'places', 'time', 'sangat'] },
  seniors: { bubbles: 3, pairs: 3, roundLength: 6, textScale: 1.45, pictures: false, highContrast: true, motion: false, timerAllowed: false, hintAfter: 1, speechRate: 0.7, themes: ['family', 'home', 'food', 'sangat', 'places', 'time'] },
};

// The same levels for everyone; only this changes. Easy mode: one bubble fewer and a hint after the first miss.
// Reduced motion (from the phone or the learner) always wins.
export function experience(age: AgeGroup, mode: Mode = 'normal', reducedMotion = false): Experience {
  const p = PROFILES[isAgeGroup(age) ? age : 'adults'];
  const easy = mode === 'easy';
  return {
    ...p,
    age: isAgeGroup(age) ? age : 'adults',
    easy,
    bubbles: easy ? Math.max(2, p.bubbles - 1) : p.bubbles,
    pairs: easy ? Math.max(2, p.pairs - 1) : p.pairs,
    hintAfter: easy ? 1 : p.hintAfter,
    motion: p.motion && !reducedMotion,
  };
}

// Kind words. Never "wrong"; seniors get the calmest wording.
export function feedback(age: AgeGroup, correct: boolean, n = 0): string {
  const pick = (list: string[]) => list[Math.abs(n) % list.length];
  if (age === 'seniors') return correct ? pick(['Well done.', 'That is right.', 'Lovely, well read.']) : pick(['Not quite. Take your time and look again.', 'Nearly. There is no hurry.']);
  if (age === 'little') return correct ? pick(['Yay! You got it!', 'Super!', 'Well done!']) : pick(['Oops! Try again.', 'So close! Have another go.']);
  return correct ? pick(['Correct!', 'Nice work.', 'Well done.']) : pick(['Not quite. Try again.', 'Close. Have another look.']);
}
// Solved, but not at the first try (or with a hint): still a success, said kindly.
export function afterRetry(age: AgeGroup): string {
  return age === 'seniors' ? 'You found it. Well done for taking your time.' : age === 'little' ? 'You got it! Great trying!' : 'You got there. It will count next time.';
}
export function roundMessage(age: AgeGroup, score: number, total: number): string {
  const r = total ? score / total : 0;
  if (age === 'seniors') return r >= 0.8 ? 'Wonderful reading. Come back whenever you like.' : 'Every round helps. You are doing well; there is no rush.';
  if (age === 'little') return r >= 0.8 ? 'You are a star!' : 'Great trying! Let us play again soon.';
  return r === 1 ? 'Every one right. Wonderful!' : r >= 0.8 ? 'Lovely work.' : r >= 0.5 ? 'Good progress. Keep going.' : 'A gentle start. Each round helps.';
}

// ---------- content (admin rows, cleaned) ----------
export type Word = { id: string; gurmukhi: string; roman: string; english: string; emoji: string; theme: string; checked: boolean };
export type Sentence = { id: string; gurmukhi: string; words: string[]; end: string; roman: string; english: string; theme: string; checked: boolean };
export type PassageLine = { gurmukhi: string; roman: string; english: string };
export type Passage = { id: string; title: string; titleEnglish: string; lines: PassageLine[]; glossary: Record<string, string>; checked: boolean };

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const GURMUKHI = /[਀-੿]/;
export const END_MARK = /\s*[।?!.]+$/;
// One spelling for comparing: composed form, no zero-width joiners, single spaces, no end mark.
export function normalize(s: string): string {
  return String(s ?? '').normalize('NFC').replace(/[​-‍﻿]/g, '').trim().replace(END_MARK, '').replace(/\s+/g, ' ').trim();
}
const linesOf = (v: unknown) => str(v).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

function rowsWithIds(rows: unknown): Record<string, unknown>[] {
  if (!Array.isArray(rows)) return [];
  const seen = new Set<string>();
  return rows.filter((r): r is Record<string, unknown> => {
    if (!r || typeof r !== 'object') return false;
    const id = str((r as Record<string, unknown>).id);
    if (!id || seen.has(id)) return false;
    seen.add(id); return true;
  });
}

export function toWords(rows: unknown): Word[] {
  const seen = new Set<string>();
  return rowsWithIds(rows).map((r) => ({
    id: str(r.id), gurmukhi: normalize(str(r.gurmukhi)), roman: str(r.roman), english: str(r.english),
    emoji: str(r.emoji), theme: str(r.theme) || 'other', checked: r.review === 'checked',
  })).filter((w) => {
    if (!GURMUKHI.test(w.gurmukhi) || !w.english || seen.has(w.gurmukhi)) return false;
    seen.add(w.gurmukhi); return true;
  });
}

export function toSentences(rows: unknown): Sentence[] {
  return rowsWithIds(rows).map((r) => {
    const full = str(r.gurmukhi).normalize('NFC');
    const end = (full.match(END_MARK)?.[0] ?? '').trim();
    const body = normalize(full);
    const split = str(r.split).split('|').map(normalize).filter(Boolean);
    const words = split.length > 1 && split.join(' ') === body ? split : body.split(' ').filter(Boolean);
    return { id: str(r.id), gurmukhi: body, words, end: end || '।', roman: str(r.roman), english: str(r.english), theme: str(r.theme) || 'other', checked: r.review === 'checked' };
  }).filter((s) => GURMUKHI.test(s.gurmukhi) && s.words.length >= 2 && !!s.english);
}

export function toPassages(rows: unknown): Passage[] {
  return rowsWithIds(rows).map((r) => {
    const g = linesOf(r.gurmukhi).map((l) => l.normalize('NFC')), ro = linesOf(r.roman), en = linesOf(r.english);
    const glossary: Record<string, string> = {};
    for (const l of linesOf(r.glossary)) {
      const i = l.indexOf('=');
      if (i > 0 && l.slice(i + 1).trim()) glossary[normalize(l.slice(0, i))] = l.slice(i + 1).trim();
    }
    return {
      id: str(r.id), title: str(r.title), titleEnglish: str(r.titleEnglish),
      lines: g.map((gurmukhi, i) => ({ gurmukhi, roman: ro.length === g.length ? ro[i] : '', english: en.length === g.length ? en[i] : '' })),
      glossary, checked: r.review === 'checked',
    };
  }).filter((p) => p.lines.length > 0 && p.title && GURMUKHI.test(p.lines[0].gurmukhi));
}

// ---------- Gurmukhi text helpers ----------
// Signs that belong to the letter before them: vowel signs, bindi, tippi, adhak, the foot dot, udaat, yakash.
const COMBINING = /[ਁ-ਃ਼ਾ-ੌੑੰੱੵ]/;
const VIRAMA = '੍';
// A word in letter clusters (akhar): each letter with its signs, and a joined letter (੍ਰ ੍ਹ ੍ਵ) kept with the one above it.
export function clusters(word: string): string[] {
  const out: string[] = [];
  const chars = Array.from(String(word ?? '').normalize('NFC'));
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i];
    if (/\s/.test(c)) continue;
    if (out.length && (COMBINING.test(c) || c === VIRAMA)) {
      out[out.length - 1] += c;
      if (c === VIRAMA && i + 1 < chars.length) out[out.length - 1] += chars[++i];
      continue;
    }
    out.push(c);
  }
  return out;
}
// Words in a passage line, with punctuation and quotes taken off, for tap-for-meaning.
export const bareWord = (token: string) => normalize(token.replace(/["'“”‘’,;:!?।.()]/g, ''));

// What a tapped word means: the passage glossary first (also inside a two-word entry), then the word list.
export function meaningOf(token: string, passage: Passage | null, words: Word[]): { word: string; meaning: string; roman?: string } | null {
  const w = bareWord(token);
  if (!w) return null;
  if (passage) {
    if (passage.glossary[w]) return { word: w, meaning: passage.glossary[w] };
    const multi = Object.keys(passage.glossary).find((k) => k.split(' ').includes(w));
    if (multi) return { word: multi, meaning: passage.glossary[multi] };
  }
  const hit = words.find((x) => x.gurmukhi === w);
  return hit ? { word: hit.gurmukhi, meaning: hit.english, roman: hit.roman } : null;
}

// ---------- randomness ----------
export type Rand = () => number;
export function shuffle<T>(list: T[], rand: Rand): T[] {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
// A seeded generator for tests and repeatable rounds.
export function seeded(seed: number): Rand {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

// Tiles in an order that never already spells the answer. Returns null when that is impossible (one tile, or all alike).
export function scramble(texts: string[], rand: Rand): string[] | null {
  const same = (a: string[]) => a.every((t, i) => normalize(t) === normalize(texts[i]));
  if (texts.length < 2 || texts.every((t) => normalize(t) === normalize(texts[0]))) return null;
  for (let i = 0; i < 12; i++) { const s = shuffle(texts, rand); if (!same(s)) return s; }
  // Rotating by one always moves a tile that differs from its neighbour, so this order is never the answer.
  for (let k = 1; k < texts.length; k++) { const r = [...texts.slice(k), ...texts.slice(0, k)]; if (!same(r)) return r; }
  return null;
}

// ---------- questions ----------
export type Prompt = { text: string; gurmukhi?: string; emoji?: string; say?: string; english?: string };
export type Option = { id: string; text: string; gurmukhi: boolean };
export type Tile = { id: string; text: string };
export type Pair = { id: string; key: string; left: string; right: string; leftG: boolean; rightG: boolean };
export type GameId = 'letter-pop' | 'word-builder' | 'sentence-bubbles' | 'match-pairs' | 'trace-it';
export type Question =
  | { kind: 'pick'; level: number; key: string; prompt: Prompt; options: Option[]; answer: string; explain: string }
  | { kind: 'build'; level: number; key: string; prompt: Prompt; tiles: Tile[]; answer: string[]; joiner: '' | ' '; end?: string }
  | { kind: 'match'; level: number; key: string; prompt: Prompt; pairs: Pair[] }
  | { kind: 'trace'; level: number; key: string; prompt: Prompt; text: string }
  | { kind: 'speak'; level: number; key: string; prompt: Prompt; text: string; roman: string }
  | { kind: 'read'; level: number; key: string; prompt: Prompt; passageId: string };

export function checkPick(q: Extract<Question, { kind: 'pick' }>, optionId: string): boolean {
  return optionId === q.answer;
}
// Tiles are compared by their text, so two tiles with the same word or letter can go in either place.
export function checkBuild(q: Extract<Question, { kind: 'build' }>, chosen: string[]): boolean {
  return chosen.length === q.answer.length && normalize(chosen.join(q.joiner)) === normalize(q.answer.join(q.joiner));
}
// True while what has been placed so far is the start of the answer (easy mode sends a wrong tile back at once).
export function buildOnTrack(q: Extract<Question, { kind: 'build' }>, chosen: string[]): boolean {
  return chosen.length <= q.answer.length && chosen.every((t, i) => normalize(t) === normalize(q.answer[i]));
}
export function checkMatch(pair: Pair, leftId: string, rightId: string): boolean {
  return leftId === pair.id && rightId === pair.id;
}
// The next tile a hint would place: the first wrong or missing one.
export function nextBuildHint(q: Extract<Question, { kind: 'build' }>, chosen: string[]): { keep: number; text: string } {
  let keep = 0;
  while (keep < chosen.length && keep < q.answer.length && normalize(chosen[keep]) === normalize(q.answer[keep])) keep++;
  return { keep, text: q.answer[keep] ?? '' };
}
// Hint for a pick: wrong options to fade, keeping the answer and at least one other.
export function pickHint(q: Extract<Question, { kind: 'pick' }>, rand: Rand): string[] {
  const wrong = shuffle(q.options.filter((o) => o.id !== q.answer), rand);
  return wrong.slice(0, Math.max(0, wrong.length - 1)).map((o) => o.id);
}

// ---------- levels ----------
export type Skill = 'Read' | 'Write' | 'Understand' | 'Speak';
export type Level = { n: number; title: string; gurmukhi: string; about: string; skills: Skill[]; games: GameId[] };
export const LEVELS: Level[] = [
  { n: 1, title: 'Sounds', gurmukhi: 'ਧੁਨੀਆਂ', about: 'Hear and say the sound of each letter, and find the letter that makes it.', skills: ['Speak', 'Read'], games: ['letter-pop'] },
  { n: 2, title: 'Letters', gurmukhi: 'ਅੱਖਰ', about: 'Know all 35 letters by name and shape.', skills: ['Read'], games: ['letter-pop', 'match-pairs'] },
  { n: 3, title: 'Vowel signs', gurmukhi: 'ਲਗਾਂ ਮਾਤਰਾਂ', about: 'Add the vowel signs (laga matra) to letters: ਕ, ਕਾ, ਕਿ, ਕੀ...', skills: ['Read', 'Speak'], games: ['letter-pop', 'match-pairs'] },
  { n: 4, title: 'Special signs', gurmukhi: 'ਬਿੰਦੀ, ਟਿੱਪੀ, ਅੱਧਕ', about: 'Bindi, tippi, adhak, joined letters and the dot at the foot.', skills: ['Read'], games: ['letter-pop', 'match-pairs'] },
  { n: 5, title: 'Words', gurmukhi: 'ਸ਼ਬਦ', about: 'Everyday words by theme, with pictures.', skills: ['Read', 'Understand', 'Speak'], games: ['letter-pop', 'match-pairs'] },
  { n: 6, title: 'Sentences', gurmukhi: 'ਵਾਕ', about: 'Put scrambled word bubbles in order to make a sentence.', skills: ['Read', 'Understand'], games: ['sentence-bubbles', 'letter-pop'] },
  { n: 7, title: 'Reading', gurmukhi: 'ਪੜ੍ਹਨਾ', about: 'Read short passages. Tap any word to see what it means.', skills: ['Read', 'Understand'], games: ['letter-pop'] },
  { n: 8, title: 'Writing', gurmukhi: 'ਲਿਖਣਾ', about: 'Trace letters and short words with your finger.', skills: ['Write'], games: ['trace-it'] },
  { n: 9, title: 'Spelling', gurmukhi: 'ਸ਼ਬਦ-ਜੋੜ', about: 'Build words from letter bubbles. Listen and spell when your phone can speak Punjabi.', skills: ['Write', 'Understand'], games: ['word-builder'] },
  { n: 10, title: 'Mastery review', gurmukhi: 'ਦੁਹਰਾਈ', about: 'Short reviews of what is due, spaced out so it stays with you.', skills: ['Read', 'Write', 'Understand', 'Speak'], games: ['letter-pop', 'word-builder', 'sentence-bubbles', 'match-pairs'] },
];
export const LAST_LEVEL = LEVELS.length;
export const MASTERY_WINDOW = 20; // the last 20 answers in a level
export const UNLOCK_AT = 0.8; // 80% of them right opens the next level

export type LearnData = {
  letters: Letter[]; vowels: VowelSign[]; signs: Sign[]; nukta: Letter[]; base: Record<string, string>;
  words: Word[]; sentences: Sentence[]; passages: Passage[];
};

// ---------- building questions ----------
const plain = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
// Letters that are not rare (ਙ and ਞ are taught in L2 but kept out of sound games).
const common = (d: LearnData) => d.letters.filter((l) => l.examples.length > 0);
function pickN<T>(pool: T[], n: number, rand: Rand, avoid: (x: T, chosen: T[]) => boolean = () => false): T[] {
  const out: T[] = [];
  for (const x of shuffle(pool, rand)) { if (out.length >= n) break; if (!avoid(x, out)) out.push(x); }
  return out;
}
const opt = (id: string, text: string, gurmukhi: boolean): Option => ({ id, text, gurmukhi });
const findEmoji = (d: LearnData, word: string) => d.words.find((w) => w.gurmukhi === normalize(word))?.emoji;

function letterSound(d: LearnData, l: Letter, x: Experience, rand: Rand): Question {
  const sound = d.base[l.glyph] ?? l.roman;
  const others = pickN(common(d).filter((o) => o.glyph !== l.glyph), x.bubbles - 1, rand,
    (o, chosen) => [l, ...chosen].some((c) => plain(d.base[c.glyph] ?? '') === plain(d.base[o.glyph] ?? '')));
  const ex = l.examples[0];
  const emoji = ex ? findEmoji(d, ex.word) : undefined;
  return {
    kind: 'pick', level: 1, key: 'letter:' + l.glyph,
    prompt: { text: `Which letter says "${sound}"?`, english: l.sound, say: l.glyph, emoji: x.pictures ? emoji : undefined },
    options: shuffle([l, ...others], rand).map((o) => opt(o.glyph, o.glyph, true)), answer: l.glyph,
    explain: `${l.glyph} (${l.name}) says "${sound}"${ex ? `, as in ${ex.word} ${ex.roman}, ${ex.meaning}` : ''}.`,
  };
}
function letterName(d: LearnData, l: Letter, x: Experience, rand: Rand, flip: boolean): Question {
  // Several letters share a plain name (ਡ/ਦ "dadda"), so options never repeat a name.
  const others = pickN(d.letters.filter((o) => o.glyph !== l.glyph), x.bubbles - 1, rand, (o, chosen) => [l, ...chosen].some((c) => c.name === o.name));
  const opts = shuffle([l, ...others], rand);
  return flip
    ? { kind: 'pick', level: 2, key: 'letter:' + l.glyph, prompt: { text: 'What is this letter called?', gurmukhi: l.glyph, say: l.glyph }, options: opts.map((o) => opt(o.glyph, o.name, false)), answer: l.glyph, explain: `${l.glyph} is ${l.name} (${l.roman}).` }
    : { kind: 'pick', level: 2, key: 'letter:' + l.glyph, prompt: { text: `Pop the letter ${l.name}`, english: l.roman }, options: opts.map((o) => opt(o.glyph, o.glyph, true)), answer: l.glyph, explain: `${l.name} is ${l.glyph}.` };
}
// Consonants that read clearly with every vowel sign.
const SYLLABLE_BASES = ['ਕ', 'ਗ', 'ਚ', 'ਜ', 'ਤ', 'ਦ', 'ਨ', 'ਪ', 'ਬ', 'ਮ', 'ਰ', 'ਲ', 'ਸ', 'ਹ'];
function syllable(d: LearnData, v: VowelSign, x: Experience, rand: Rand): Question {
  const base = SYLLABLE_BASES[Math.floor(rand() * SYLLABLE_BASES.length)];
  const b = d.base[base] ?? '';
  const others = pickN(d.vowels.filter((o) => o.sign !== v.sign), x.bubbles - 1, rand);
  return {
    kind: 'pick', level: 3, key: 'vowel:' + v.name,
    prompt: { text: `Which one says "${b}${v.roman}"?`, english: `${v.name}: ${v.sound}`, say: base + v.sign },
    options: shuffle([v, ...others], rand).map((o) => opt(o.name, base + o.sign, true)), answer: v.name,
    explain: `${base}${v.sign} has ${v.name} and says "${b}${v.roman}", like ${v.example.word} (${v.example.roman}, ${v.example.meaning}).`,
  };
}
function signQuestion(d: LearnData, s: Sign, x: Experience, rand: Rand): Question {
  const ex = s.examples[Math.floor(rand() * s.examples.length)];
  // Words without this sign, so exactly one option has it.
  const without = d.words.filter((w) => !w.gurmukhi.includes(s.mark.normalize('NFC')) && clusters(w.gurmukhi).length <= 4);
  const others = pickN(without, x.bubbles - 1, rand);
  return {
    kind: 'pick', level: 4, key: 'sign:' + s.id,
    prompt: { text: `Which word has ${s.name}?`, gurmukhi: s.shown, english: s.what },
    options: shuffle([opt('yes', ex.word, true), ...others.map((w) => opt(w.id, w.gurmukhi, true))], rand), answer: 'yes',
    explain: `${ex.word} (${ex.roman}, ${ex.meaning}) has ${s.name}.`,
  };
}
// Words for this learner: the familiar themes first, then the rest.
function wordPool(d: LearnData, x: Experience, rand: Rand): Word[] {
  const fav = d.words.filter((w) => x.themes.includes(w.theme)), rest = d.words.filter((w) => !x.themes.includes(w.theme));
  return [...shuffle(fav, rand), ...shuffle(rest, rand)];
}
function wordQuestion(d: LearnData, w: Word, x: Experience, rand: Rand): Question {
  const others = pickN(d.words.filter((o) => o.id !== w.id), x.bubbles - 1, rand, (o, chosen) => [w, ...chosen].some((c) => c.english === o.english || c.gurmukhi === o.gurmukhi));
  return {
    kind: 'pick', level: 5, key: 'word:' + w.id,
    prompt: x.pictures && w.emoji ? { text: 'Which word is this?', emoji: w.emoji, english: w.english, say: w.gurmukhi } : { text: `Which word means "${w.english}"?`, emoji: w.emoji || undefined, say: w.gurmukhi },
    options: shuffle([w, ...others], rand).map((o) => opt(o.id, o.gurmukhi, true)), answer: w.id,
    explain: `${w.gurmukhi} (${w.roman}) means ${w.english}.`,
  };
}
function sentenceOrder(s: Sentence, rand: Rand): Question | null {
  const order = scramble(s.words, rand);
  if (!order) return null;
  return {
    kind: 'build', level: 6, key: 'sentence:' + s.id, joiner: ' ', end: s.end,
    prompt: { text: 'Put the bubbles in order', english: s.english, say: s.gurmukhi },
    tiles: order.map((text, i) => ({ id: `t${i}`, text })), answer: s.words,
  };
}
function sentenceMeaning(d: LearnData, s: Sentence, x: Experience, rand: Rand): Question {
  const others = pickN(d.sentences.filter((o) => o.id !== s.id && o.english !== s.english), x.bubbles - 1, rand);
  return {
    kind: 'pick', level: 6, key: 'sentence:' + s.id,
    prompt: { text: `Which sentence means "${s.english}"?` },
    options: shuffle([s, ...others], rand).map((o) => opt(o.id, o.gurmukhi + o.end, true)), answer: s.id,
    explain: `${s.gurmukhi}${s.end} (${s.roman}) means "${s.english}"`,
  };
}
function passageQuestions(d: LearnData, p: Passage, x: Experience, rand: Rand): Question[] {
  const read: Question = { kind: 'read', level: 7, key: 'passage:' + p.id, prompt: { text: p.titleEnglish, gurmukhi: p.title }, passageId: p.id };
  const lines = p.lines.filter((l) => l.english);
  const asks = pickN(lines, Math.min(3, Math.max(1, x.roundLength - 3)), rand).map((l): Question => {
    const others = pickN(p.lines.filter((o) => o.gurmukhi !== l.gurmukhi), x.bubbles - 1, rand);
    return {
      kind: 'pick', level: 7, key: 'passage:' + p.id, prompt: { text: `Which line means "${l.english}"?` },
      options: shuffle([l, ...others], rand).map((o) => opt(o.gurmukhi, o.gurmukhi, true)), answer: l.gurmukhi,
      explain: `"${l.gurmukhi}" means "${l.english}".`,
    };
  });
  return [read, ...asks];
}
// Level 7 with a passage the learner chose.
export const passageRound = (d: LearnData, passageId: string, x: Experience, rand: Rand = Math.random): Question[] => {
  const p = d.passages.find((y) => y.id === passageId);
  return p ? passageQuestions(d, p, x, rand) : [];
};
// Writing: letters first, then short words (two or three letter clusters).
function traceQuestion(item: { key: string; text: string; roman: string; english?: string }): Question {
  return { kind: 'trace', level: 8, key: item.key, prompt: { text: 'Trace over the grey shape with your finger', english: item.english ? `${item.roman}: ${item.english}` : item.roman, say: item.text }, text: item.text };
}
export function spellQuestion(w: Word, rand: Rand, level = 9): Question | null {
  const parts = clusters(w.gurmukhi);
  const order = scramble(parts, rand);
  if (!order) return null;
  return {
    kind: 'build', level, key: 'spell:' + w.id, joiner: '',
    prompt: { text: 'Build the word', emoji: w.emoji || undefined, english: w.english, say: w.gurmukhi },
    tiles: order.map((text, i) => ({ id: `t${i}`, text })), answer: parts,
  };
}
function matchLetters(d: LearnData, x: Experience, rand: Rand, level = 2): Question {
  const ls = pickN(d.letters, x.pairs, rand, (o, c) => c.some((y) => y.name === o.name));
  return { kind: 'match', level, key: 'match', prompt: { text: 'Match each letter to its name' }, pairs: ls.map((l) => ({ id: l.glyph, key: 'letter:' + l.glyph, left: l.glyph, right: l.name, leftG: true, rightG: false })) };
}
function matchVowels(d: LearnData, x: Experience, rand: Rand): Question {
  const vs = pickN(d.vowels, x.pairs, rand);
  return { kind: 'match', level: 3, key: 'match', prompt: { text: 'Match each vowel sign to its name' }, pairs: vs.map((v) => ({ id: v.name, key: 'vowel:' + v.name, left: 'ਕ' + v.sign, right: v.name, leftG: true, rightG: false })) };
}
function matchSigns(d: LearnData, x: Experience, rand: Rand): Question {
  const ss = pickN(d.signs, x.pairs, rand);
  return { kind: 'match', level: 4, key: 'match', prompt: { text: 'Match each sign to its name' }, pairs: ss.map((s) => ({ id: s.id, key: 'sign:' + s.id, left: s.shown, right: s.name, leftG: true, rightG: false })) };
}
function matchWords(d: LearnData, x: Experience, rand: Rand, pool?: Word[]): Question {
  const ws = pickN(pool ?? wordPool(d, x, rand), x.pairs, rand, (o, c) => c.some((y) => y.english === o.english || (!!o.emoji && y.emoji === o.emoji)));
  const right = (w: Word) => (x.pictures && w.emoji ? w.emoji : w.english);
  return { kind: 'match', level: 5, key: 'match', prompt: { text: x.pictures ? 'Match each word to its picture' : 'Match each word to its meaning' }, pairs: ws.map((w) => ({ id: w.id, key: 'word:' + w.id, left: w.gurmukhi, right: right(w), leftG: true, rightG: false })) };
}
function speakQuestion(item: { key: string; text: string; roman: string; english?: string }, level: number): Question {
  return { kind: 'speak', level, key: item.key, prompt: { text: 'Listen, then say it out loud', english: item.english, say: item.text }, text: item.text, roman: item.roman };
}

// One round for a level. Every question in it comes from that level; L10 reviews whatever is due.
export function makeRound(level: number, d: LearnData, x: Experience, rand: Rand = Math.random, items: Record<string, ItemState> = {}, today = ''): Question[] {
  const n = x.roundLength;
  const fill = (make: (i: number) => Question | null, count = n) => {
    const out: Question[] = [];
    for (let i = 0; out.length < count && i < count * 4; i++) { const q = make(i); if (q) out.push(q); }
    return out;
  };
  const cycle = <T>(list: T[]) => (i: number) => list[i % list.length];
  switch (level) {
    case 1: {
      const ls = cycle(shuffle(common(d), rand));
      return fill((i) => (i % 4 === 3 ? speakQuestion({ key: 'letter:' + ls(i).glyph, text: ls(i).glyph, roman: d.base[ls(i).glyph] ?? ls(i).roman, english: ls(i).sound }, 1) : letterSound(d, ls(i), x, rand)));
    }
    case 2: {
      const ls = cycle(shuffle(d.letters, rand));
      return fill((i) => (i === Math.floor(n / 2) ? matchLetters(d, x, rand) : letterName(d, ls(i), x, rand, i % 2 === 1)));
    }
    case 3: {
      const vs = cycle(shuffle(d.vowels, rand));
      return fill((i) => (i === Math.floor(n / 2) ? matchVowels(d, x, rand) : syllable(d, vs(i), x, rand)));
    }
    case 4: {
      const ss = cycle(shuffle(d.signs, rand));
      return fill((i) => (i === Math.floor(n / 2) ? matchSigns(d, x, rand) : signQuestion(d, ss(i), x, rand)));
    }
    case 5: {
      const ws = cycle(wordPool(d, x, rand).slice(0, Math.max(n, 12)));
      return fill((i) => (i === Math.floor(n / 2) ? matchWords(d, x, rand) : i % 4 === 3 ? speakQuestion({ key: 'word:' + ws(i).id, text: ws(i).gurmukhi, roman: ws(i).roman, english: ws(i).english }, 5) : wordQuestion(d, ws(i), x, rand)));
    }
    case 6: {
      // Shorter sentences for little learners and seniors.
      const short = x.age === 'little' || x.age === 'seniors';
      const pool = d.sentences.filter((s) => !short || s.words.length <= 4);
      const ss = cycle(shuffle(pool.length ? pool : d.sentences, rand));
      return fill((i) => (i % 3 === 2 ? sentenceMeaning(d, ss(i), x, rand) : sentenceOrder(ss(i), rand)));
    }
    case 7: {
      const p = shuffle(d.passages, rand)[0];
      return p ? passageQuestions(d, p, x, rand) : [];
    }
    case 8: {
      const ls = shuffle(common(d), rand).map((l) => ({ key: 'trace:' + l.glyph, text: l.glyph, roman: l.name }));
      const ws = wordPool(d, x, rand).filter((w) => clusters(w.gurmukhi).length >= 2 && clusters(w.gurmukhi).length <= 3).map((w) => ({ key: 'trace:' + w.id, text: w.gurmukhi, roman: w.roman, english: w.english }));
      const letters = Math.ceil(n / 2);
      return [...ls.slice(0, letters), ...ws.slice(0, n - letters)].map(traceQuestion);
    }
    case 9: {
      const ws = wordPool(d, x, rand).filter((w) => clusters(w.gurmukhi).length >= 2 && clusters(w.gurmukhi).length <= (x.age === 'little' ? 3 : 5));
      return fill((i) => (ws[i] ? spellQuestion(ws[i], rand) : null));
    }
    default:
      return reviewRound(d, x, rand, items, today);
  }
}

// L10: due items first (oldest first), then the weakest ones, rebuilt as questions of their own kind.
export function reviewRound(d: LearnData, x: Experience, rand: Rand, items: Record<string, ItemState>, today: string): Question[] {
  const keys = [...dueKeys(items, today), ...weakestKeys(items, today)].filter((k, i, a) => a.indexOf(k) === i);
  const out: Question[] = [];
  for (const k of keys) {
    if (out.length >= x.roundLength) break;
    const q = questionFor(k, d, x, rand);
    if (q) out.push({ ...q, level: 10 } as Question);
  }
  // Nothing learned yet: a mixed warm-up.
  if (!out.length) for (const lv of [2, 5, 6]) out.push(...makeRound(lv, d, { ...x, roundLength: 2 }, rand).filter((q) => q.kind !== 'match').map((q) => ({ ...q, level: 10 }) as Question));
  return out.slice(0, x.roundLength);
}
export function questionFor(key: string, d: LearnData, x: Experience, rand: Rand): Question | null {
  const [kind, id] = [key.slice(0, key.indexOf(':')), key.slice(key.indexOf(':') + 1)];
  if (kind === 'letter') { const l = d.letters.find((y) => y.glyph === id); return l ? letterName(d, l, x, rand, rand() < 0.5) : null; }
  if (kind === 'vowel') { const v = d.vowels.find((y) => y.name === id); return v ? syllable(d, v, x, rand) : null; }
  if (kind === 'sign') { const s = d.signs.find((y) => y.id === id); return s ? signQuestion(d, s, x, rand) : null; }
  if (kind === 'word') { const w = d.words.find((y) => y.id === id); return w ? wordQuestion(d, w, x, rand) : null; }
  if (kind === 'spell') { const w = d.words.find((y) => y.id === id); return w ? spellQuestion(w, rand, 10) : null; }
  if (kind === 'sentence') { const s = d.sentences.find((y) => y.id === id); return s ? sentenceOrder(s, rand) : null; }
  return null; // passages and tracing are not reviewed as single questions
}

// Free play from the Games list: each game draws on the levels it belongs to, up to the highest one open.
export function gameRound(game: GameId, reached: number, d: LearnData, x: Experience, rand: Rand = Math.random): Question[] {
  const n = x.roundLength;
  switch (game) {
    case 'letter-pop': {
      const lv = reached >= 5 ? 5 : reached >= 3 ? 3 : reached >= 2 ? 2 : 1;
      return makeRound(lv, d, x, rand).filter((q) => q.kind === 'pick');
    }
    case 'match-pairs': {
      const make = reached >= 5 ? () => matchWords(d, x, rand) : reached >= 3 ? () => matchVowels(d, x, rand) : () => matchLetters(d, x, rand);
      return Array.from({ length: Math.max(2, Math.ceil(n / 3)) }, make);
    }
    case 'sentence-bubbles':
      return shuffle(d.sentences, rand).map((s) => sentenceOrder(s, rand)).filter((q): q is Question => !!q).slice(0, n);
    case 'word-builder':
      return wordPool(d, x, rand).filter((w) => clusters(w.gurmukhi).length >= 2 && clusters(w.gurmukhi).length <= 4).slice(0, n * 2)
        .map((w) => spellQuestion(w, rand)).filter((q): q is Question => !!q).slice(0, n);
    case 'trace-it':
      return makeRound(8, d, x, rand);
  }
}
export const GAMES: { id: GameId; title: string; gurmukhi: string; about: string; icon: string }[] = [
  { id: 'letter-pop', title: 'Letter Pop', gurmukhi: 'ਅੱਖਰ ਫੋੜੋ', about: 'Pop the bubble that matches.', icon: 'ellipse' },
  { id: 'word-builder', title: 'Word Builder', gurmukhi: 'ਸ਼ਬਦ ਬਣਾਓ', about: 'Tap letter bubbles in order to build a word.', icon: 'construct' },
  { id: 'sentence-bubbles', title: 'Sentence Bubbles', gurmukhi: 'ਵਾਕ ਬਣਾਓ', about: 'Tap word bubbles in order to make a sentence.', icon: 'chatbubbles' },
  { id: 'match-pairs', title: 'Match Pairs', gurmukhi: 'ਜੋੜੇ ਮਿਲਾਓ', about: 'Join each Gurmukhi bubble with its partner.', icon: 'git-compare' },
  { id: 'trace-it', title: 'Trace It', gurmukhi: 'ਉੱਤੇ ਲਿਖੋ', about: 'Trace letters and words with your finger.', icon: 'brush' },
];

// ---------- tracing (a forgiving coarse check, not handwriting recognition) ----------
export type Point = { x: number; y: number };
// Passes when the strokes are long enough and spread over most of the shape's box. It never says which letter was drawn.
export function traceCheck(strokes: Point[][], width: number, height: number): { ok: boolean; reason: 'ok' | 'short' | 'small' } {
  const pts = strokes.flat().filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y));
  if (pts.length < 2 || width <= 0 || height <= 0) return { ok: false, reason: 'short' };
  let length = 0;
  for (const s of strokes) for (let i = 1; i < s.length; i++) length += Math.hypot(s[i].x - s[i - 1].x, s[i].y - s[i - 1].y);
  const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
  const spanX = (Math.max(...xs) - Math.min(...xs)) / width, spanY = (Math.max(...ys) - Math.min(...ys)) / height;
  const cells = new Set(pts.map((p) => `${Math.min(3, Math.max(0, Math.floor((p.x / width) * 4)))},${Math.min(3, Math.max(0, Math.floor((p.y / height) * 4)))}`));
  if (length < Math.max(width, height)) return { ok: false, reason: 'short' };
  if (spanX < 0.4 || spanY < 0.35 || cells.size < 4) return { ok: false, reason: 'small' };
  return { ok: true, reason: 'ok' };
}

// ---------- days ----------
const pad = (n: number) => String(n).padStart(2, '0');
export const dayKey = (d: Date = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
// Day arithmetic on the calendar date itself, so clock changes never skip or repeat a day.
export function addDays(key: string, n: number): string {
  const [y, m, d] = key.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`;
}

// Days in a row with practice. One missed day never breaks it; two missed days in a row do.
// Today still counts as "not missed yet" until it ends.
export function streak(days: string[], today: string): { days: number; savedByGrace: boolean } {
  const set = new Set(days);
  let cursor = set.has(today) ? today : addDays(today, -1);
  let count = 0, gap = 0, grace = false;
  for (let i = 0; i < 4000; i++) {
    if (set.has(cursor)) { if (gap === 1) grace = true; count++; gap = 0; } else if (++gap >= 2) break;
    cursor = addDays(cursor, -1);
  }
  return { days: count, savedByGrace: grace };
}

// ---------- spaced repetition (Leitner boxes) ----------
export type ItemState = { box: number; due: string; seen: number; right: number };
export const BOX_DAYS = [0, 1, 3, 7, 14, 30]; // days until the next review, by box
export function review(item: ItemState | undefined, correct: boolean, today: string): ItemState {
  const prev = item ?? { box: 0, due: today, seen: 0, right: 0 };
  const box = correct ? Math.min(prev.box + 1, BOX_DAYS.length - 1) : 0;
  return { box, due: addDays(today, BOX_DAYS[box]), seen: prev.seen + 1, right: prev.right + (correct ? 1 : 0) };
}
export function dueKeys(items: Record<string, ItemState>, today: string): string[] {
  return Object.entries(items).filter(([, s]) => s.due <= today).sort((a, b) => a[1].due.localeCompare(b[1].due) || a[1].box - b[1].box || a[0].localeCompare(b[0])).map(([k]) => k);
}
function weakestKeys(items: Record<string, ItemState>, today: string): string[] {
  return Object.entries(items).filter(([, s]) => s.due > today).sort((a, b) => a[1].box - b[1].box || a[1].right / a[1].seen - b[1].right / b[1].seen).map(([k]) => k);
}

// ---------- saved progress ----------
export type LearnState = {
  v: 1;
  age: AgeGroup | null; // null until the first-open question is answered
  mode: Mode;
  reduceMotion: boolean; // the learner's own switch, on top of the phone setting
  timer: boolean; // optional stopwatch (never for little learners or seniors)
  reached: number; // highest level open (1..10); earlier levels always stay open
  placed: number | null; // where the placement check put the learner
  answers: Record<string, number[]>; // level number -> last answers, 1 right, 0 not yet
  items: Record<string, ItemState>;
  days: string[]; // days with practice
  today: { day: string; answered: number; right: number };
};
export const EMPTY_STATE: LearnState = { v: 1, age: null, mode: 'normal', reduceMotion: false, timer: false, reached: 1, placed: null, answers: {}, items: {}, days: [], today: { day: '', answered: 0, right: 0 } };

const clampLevel = (n: unknown) => (typeof n === 'number' && Number.isInteger(n) ? Math.min(LAST_LEVEL, Math.max(1, n)) : 1);
// Reads saved data of any shape. Anything that does not fit is dropped, never thrown.
export function parseState(raw: string | null | undefined): LearnState {
  if (!raw) return EMPTY_STATE;
  let p: any;
  try { p = JSON.parse(raw); } catch { return EMPTY_STATE; }
  if (!p || typeof p !== 'object' || Array.isArray(p)) return EMPTY_STATE;
  const answers: Record<string, number[]> = {};
  if (p.answers && typeof p.answers === 'object') {
    for (const [k, v] of Object.entries(p.answers)) {
      if (/^(10|[1-9])$/.test(k) && Array.isArray(v)) answers[k] = v.filter((x) => x === 0 || x === 1).slice(-MASTERY_WINDOW);
    }
  }
  const items: Record<string, ItemState> = {};
  if (p.items && typeof p.items === 'object') {
    for (const [k, s] of Object.entries(p.items as Record<string, any>)) {
      if (k.length > 80 || !s || typeof s !== 'object' || typeof s.due !== 'string' || !DAY.test(s.due)) continue;
      const box = Number.isInteger(s.box) ? Math.min(BOX_DAYS.length - 1, Math.max(0, s.box)) : 0;
      const seen = Number.isInteger(s.seen) && s.seen > 0 ? s.seen : 1;
      const right = Number.isInteger(s.right) ? Math.min(seen, Math.max(0, s.right)) : 0;
      items[k] = { box, due: s.due, seen, right };
    }
  }
  const days = Array.isArray(p.days) ? [...new Set<string>(p.days.filter((d: unknown) => typeof d === 'string' && DAY.test(d)))].sort().slice(-400) : [];
  const t = p.today && typeof p.today === 'object' ? p.today : {};
  return {
    v: 1,
    age: isAgeGroup(p.age) ? p.age : null,
    mode: p.mode === 'easy' ? 'easy' : 'normal',
    reduceMotion: p.reduceMotion === true,
    timer: p.timer === true,
    reached: clampLevel(p.reached),
    placed: p.placed == null ? null : clampLevel(p.placed),
    answers, items, days,
    today: typeof t.day === 'string' && DAY.test(t.day) ? { day: t.day, answered: Math.max(0, Number(t.answered) || 0), right: Math.max(0, Number(t.right) || 0) } : { day: '', answered: 0, right: 0 },
  };
}

// Share of the last 20 answers in a level that were right. Fewer than 20 answers count the missing ones as not yet.
export function mastery(s: LearnState, level: number): number {
  const a = s.answers[String(level)] ?? [];
  return a.reduce((n, x) => n + x, 0) / MASTERY_WINDOW;
}
export const isOpen = (s: LearnState, level: number) => level >= 1 && level <= s.reached;

export type Answer = { level: number; key: string; correct: boolean; counts?: boolean };
// Items that questionFor() can rebuild for review. Tracing and passages count toward mastery but are not reviewed one by one.
const REVIEWABLE = /^(letter|vowel|sign|word|spell|sentence):./;
// Saves one answer: level mastery (speak answers never count), the review box, today's tally and the practice day.
// Reaching 80% in the highest open level opens the next one.
export function record(s: LearnState, a: Answer, today: string): LearnState {
  const lv = clampLevel(a.level);
  const counts = a.counts !== false;
  const answers = counts ? { ...s.answers, [lv]: [...(s.answers[String(lv)] ?? []), a.correct ? 1 : 0].slice(-MASTERY_WINDOW) } : s.answers;
  const items = counts && REVIEWABLE.test(a.key) ? { ...s.items, [a.key]: review(s.items[a.key], a.correct, today) } : s.items;
  const t = s.today.day === today ? s.today : { day: today, answered: 0, right: 0 };
  const next: LearnState = {
    ...s, answers, items,
    days: s.days.includes(today) ? s.days : [...s.days, today].sort().slice(-400),
    today: { day: today, answered: t.answered + 1, right: t.right + (a.correct ? 1 : 0) },
  };
  if (lv === next.reached && lv < LAST_LEVEL && mastery(next, lv) >= UNLOCK_AT) next.reached = lv + 1;
  return next;
}

export type TodaySummary = { answered: number; right: number; due: number; streak: number; graceUsed: boolean; nextLevel: number; message: string };
export function todaySummary(s: LearnState, today: string): TodaySummary {
  const t = s.today.day === today ? s.today : { answered: 0, right: 0 };
  const st = streak(s.days, today);
  const due = dueKeys(s.items, today).length;
  const age = s.age ?? 'adults';
  const message = t.answered === 0
    ? (age === 'seniors' ? 'Whenever you are ready, a short round is waiting.' : age === 'little' ? 'Ready to play?' : 'A short round a day keeps it fresh.')
    : (age === 'seniors' ? `You practised ${t.answered} today. Well done.` : `${t.right} of ${t.answered} right today. Nice work.`);
  return { answered: t.answered, right: t.right, due, streak: st.days, graceUsed: st.savedByGrace, nextLevel: s.reached, message };
}

// ---------- placement check ----------
// Two questions from each of levels 1 to 6. Start at the first level with a miss; all six right starts at level 7.
export const PLACEMENT_LEVELS = [1, 2, 3, 4, 5, 6];
export function placementQuestions(d: LearnData, x: Experience, rand: Rand = Math.random): Question[] {
  const wide = { ...x, roundLength: 6 }; // enough to find two pick or build questions in every level
  return PLACEMENT_LEVELS.flatMap((lv) => makeRound(lv, d, wide, rand).filter((q) => q.kind === 'pick' || q.kind === 'build').slice(0, 2));
}
export function placementLevel(results: { level: number; correct: boolean }[]): number {
  for (const lv of PLACEMENT_LEVELS) {
    const r = results.filter((x) => x.level === lv);
    if (r.length === 0 || r.some((x) => !x.correct)) return lv;
  }
  return PLACEMENT_LEVELS[PLACEMENT_LEVELS.length - 1] + 1;
}
// Placement only ever opens levels; it never closes one that is already open.
export function applyPlacement(s: LearnState, level: number): LearnState {
  const lv = clampLevel(level);
  return { ...s, placed: lv, reached: Math.max(s.reached, lv) };
}
