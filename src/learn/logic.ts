// Learn Gurmukhi / Punjabi: levels, rounds, answer checking, spaced repetition, streak, placement and saved data.
// Pure functions only (no React, no storage), so src/learn/logic.test.mjs can run them in Node.
// Letter data comes in as arguments (see LearnData), which keeps this file free of value imports.
import { easyFirst, EASY_LETTERS, plainName, type Letter, type Sign, type VowelSign } from '../data/gurmukhi.ts';
import type { GurbaniWord, MoolWord, Page, StepSpec } from '../data/course';
import { isGurbani, notGurbani, orNull } from './sacred.ts';

// ---------- age groups and how the games feel ----------
export type AgeGroup = 'little' | 'kids' | 'teens' | 'adults' | 'seniors';
export type Mode = 'easy' | 'normal';
export const AGE_GROUPS: { id: AgeGroup; label: string; range: string; blurb: string }[] = [
  { id: 'little', label: 'Little learners', range: 'Ages 4 to 7', blurb: 'Big letters, short rounds, a few large bubbles' },
  { id: 'kids', label: 'Kids', range: 'Ages 8 to 12', blurb: 'Bubble games with hints' },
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
  highContrast: boolean;
  motion: boolean; // floating bubbles and pop effects
  timerAllowed: boolean; // the optional stopwatch can be switched on
  hintAfter: number; // wrong tries before a hint shows by itself
  speechRate: number; // Hear it speed (1 = normal)
  themes: string[]; // familiar word themes used first
  // Set by the adaptive games (src/learn/adapt.ts, adaptExperience); experience() gives the usual values.
  floatMs: number; // how long one float of a bubble takes (lower is faster)
  hints: boolean; // the Hint and Show me buttons
  lookAlike: number; // 0 plain wrong answers, 1 one look-alike, 2 as many look-alikes as there are
  guide: number; // how strongly the grey shape shows in Trace It (1 full, lower fades it)
  // Roomy layout (feat_learn_roomy): set by useExperience from the switch; experience() leaves it out (off).
  roomy?: boolean;
};

const PROFILES: Record<AgeGroup, Omit<Experience, 'age' | 'easy' | 'floatMs' | 'hints' | 'lookAlike' | 'guide'>> = {
  little: { bubbles: 3, pairs: 3, roundLength: 5, textScale: 1.3, highContrast: false, motion: true, timerAllowed: false, hintAfter: 1, speechRate: 0.8, themes: ['animals', 'food', 'colours', 'family', 'body', 'numbers'] },
  kids: { bubbles: 4, pairs: 4, roundLength: 8, textScale: 1.1, highContrast: false, motion: true, timerAllowed: true, hintAfter: 2, speechRate: 0.9, themes: ['animals', 'food', 'school', 'family', 'colours', 'actions'] },
  teens: { bubbles: 4, pairs: 5, roundLength: 10, textScale: 1, highContrast: false, motion: true, timerAllowed: true, hintAfter: 2, speechRate: 1, themes: ['school', 'feelings', 'actions', 'places', 'travel', 'time'] },
  adults: { bubbles: 4, pairs: 5, roundLength: 10, textScale: 1, highContrast: false, motion: true, timerAllowed: true, hintAfter: 2, speechRate: 0.9, themes: ['family', 'home', 'food', 'places', 'time', 'sangat'] },
  seniors: { bubbles: 3, pairs: 3, roundLength: 6, textScale: 1.45, highContrast: true, motion: false, timerAllowed: false, hintAfter: 1, speechRate: 0.7, themes: ['family', 'home', 'food', 'sangat', 'places', 'time'] },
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
    floatMs: 1600,
    hints: true,
    lookAlike: 0,
    guide: 1,
  };
}

// ---------- the room around things on the Learn screens ----------
// Off (or no learner): the spacing the screens have always had. Roomy layout (feat_learn_roomy) on: more space between
// sections, taller rows with more padding, wider gaps between buttons and a little more line height for English text;
// little learners and seniors get the most room. Gurmukhi line height is never touched here (GURMUKHI_LINE keeps it).
export type LearnSpace = {
  section: number; // space above a section heading
  headingGap: number; // space under a section heading
  rowPad: number; // padding above and below the words of a row
  rowExtra: number; // a row is at least the touch size plus this
  gap: number; // between buttons and blocks inside a section
  line: number; // multiplies the line height of English text
  cardPad: number; // inside the Today card on the Learn home (0: no card)
  foldSettings: boolean; // the Learn home keeps its settings behind one row until opened
};
export const LEARN_SPACE_OFF: LearnSpace = { section: 28, headingGap: 8, rowPad: 12, rowExtra: 16, gap: 10, line: 1, cardPad: 0, foldSettings: false };
const ROOMY: LearnSpace = { section: 40, headingGap: 12, rowPad: 16, rowExtra: 24, gap: 14, line: 1.12, cardPad: 20, foldSettings: true };
const ROOMIEST: LearnSpace = { section: 48, headingGap: 14, rowPad: 20, rowExtra: 32, gap: 18, line: 1.18, cardPad: 24, foldSettings: true };
export function learnSpace(x?: { age?: AgeGroup; roomy?: boolean } | null): LearnSpace {
  if (!x?.roomy) return LEARN_SPACE_OFF;
  return x.age === 'little' || x.age === 'seniors' ? ROOMIEST : ROOMY;
}

// Kind words. Never "wrong"; seniors get the calmest wording.
export function feedback(age: AgeGroup, correct: boolean, n = 0): string {
  const pick = (list: string[]) => list[Math.abs(n) % list.length];
  if (age === 'seniors') return correct ? pick(['Well done.', 'That is right.', 'Lovely, well read.']) : pick(['Not quite. Take your time and look again.', 'Nearly. There is no hurry.']);
  if (age === 'little') return correct ? pick(['Yay! You got it!', 'Super!', 'Well done!']) : pick(['Oops! Try again.', 'So close! Have another go.']);
  return correct ? pick(['Correct!', 'Nice work.', 'Well done.']) : pick(['Not quite. Try again.', 'Close. Have another look.']);
}
// Said when a pale answer (hidden by a hint, or tried already) is tapped, and when a hint hides answers, so a
// tap never goes unanswered (audit M8). Never says "wrong".
export function notThisOne(age: AgeGroup): string {
  return age === 'seniors' ? 'That one is not the answer. Please choose one of the others.' : age === 'little' ? 'Not that one! Try another bubble.' : 'Not this one. Try another.';
}
export function hintNote(age: AgeGroup): string {
  return age === 'little' ? 'The pale bubbles are not it. Try a bright one!' : 'The pale answers are not it. Choose from the others.';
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
export type Word = { id: string; gurmukhi: string; roman: string; english: string; theme: string; checked: boolean };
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
    theme: str(r.theme) || 'other', checked: r.review === 'checked',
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
export type Prompt = { text: string; gurmukhi?: string; say?: string; english?: string };
export type Option = { id: string; text: string; gurmukhi: boolean };
export type Tile = { id: string; text: string };
export type Pair = { id: string; key: string; left: string; right: string; leftG: boolean; rightG: boolean };
export type GameId = 'letter-pop' | 'word-builder' | 'sentence-bubbles' | 'match-pairs' | 'trace-it' | 'sign-mixer';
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
// Pressing a chosen bubble again lets go of it.
export const pressPick = (picked: string | null, id: string): string | null => (picked === id ? null : id);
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
  { n: 5, title: 'Words', gurmukhi: 'ਸ਼ਬਦ', about: 'Everyday words by theme.', skills: ['Read', 'Understand', 'Speak'], games: ['letter-pop', 'match-pairs'] },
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
// The lists the puzzles draw on, with Gurbani and sacred names left out (src/learn/sacred.ts). The lists themselves keep
// them: they are still shown to be read. Every builder below starts from this and also passes its questions through
// notGurbani() / orNull(), so a line added in the dashboard can never become a puzzle either.
const PLAYABLE = new WeakMap<LearnData, LearnData>();
export function playable<D extends LearnData>(d: D): D {
  const kept = PLAYABLE.get(d);
  if (kept) return kept as D;
  const p: D = { ...d, words: d.words.filter((w) => !isGurbani(w.gurmukhi)), sentences: d.sentences.filter((s) => !isGurbani(s.gurmukhi)) };
  PLAYABLE.set(d, p); PLAYABLE.set(p, p);
  return p;
}
const plain = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
// Letters that are not rare (ਙ and ਞ are taught in L2 but kept out of sound games).
const common = (d: LearnData) => d.letters.filter((l) => l.examples.length > 0);
function pickN<T>(pool: T[], n: number, rand: Rand, avoid: (x: T, chosen: T[]) => boolean = () => false): T[] {
  const out: T[] = [];
  for (const x of shuffle(pool, rand)) { if (out.length >= n) break; if (!avoid(x, out)) out.push(x); }
  return out;
}
const opt = (id: string, text: string, gurmukhi: boolean): Option => ({ id, text, gurmukhi });

function letterSound(d: LearnData, l: Letter, x: Experience, rand: Rand): Question {
  const sound = d.base[l.glyph] ?? l.roman;
  const others = pickN(common(d).filter((o) => o.glyph !== l.glyph), x.bubbles - 1, rand,
    (o, chosen) => [l, ...chosen].some((c) => plain(d.base[c.glyph] ?? '') === plain(d.base[o.glyph] ?? '')));
  const ex = l.examples[0];
  return {
    kind: 'pick', level: 1, key: 'letter:' + l.glyph,
    prompt: { text: `Which letter says "${sound}"?`, english: l.sound, say: l.glyph },
    options: shuffle([l, ...others], rand).map((o) => opt(o.glyph, o.glyph, true)), answer: l.glyph,
    explain: `${l.glyph} (${l.name}) says "${sound}"${ex ? `, as in ${ex.word} ${ex.roman}, ${ex.meaning}` : ''}.`,
  };
}
function letterName(d: LearnData, l: Letter, x: Experience, rand: Rand, flip: boolean): Question {
  // Some names differ only by a dot (ਡ ḍaḍḍa, ਦ dadda), so options never hold both.
  const others = pickN(d.letters.filter((o) => o.glyph !== l.glyph), x.bubbles - 1, rand, (o, chosen) => [l, ...chosen].some((c) => plainName(c.name) === plainName(o.name)));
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
    prompt: { text: `Which word means "${w.english}"?`, say: w.gurmukhi },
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
  const lines = p.lines.filter((l) => l.english && !isGurbani(l.gurmukhi));
  const asks = pickN(lines, Math.min(3, Math.max(1, x.roundLength - 3)), rand).map((l): Question => {
    const others = pickN(p.lines.filter((o) => o.gurmukhi !== l.gurmukhi && !isGurbani(o.gurmukhi)), x.bubbles - 1, rand);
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
  if (isGurbani(w.gurmukhi)) return null;
  const parts = clusters(w.gurmukhi);
  const order = scramble(parts, rand);
  if (!order) return null;
  return {
    kind: 'build', level, key: 'spell:' + w.id, joiner: '',
    prompt: { text: 'Build the word', english: w.english, say: w.gurmukhi },
    tiles: order.map((text, i) => ({ id: `t${i}`, text })), answer: parts,
  };
}
function matchLetters(d: LearnData, x: Experience, rand: Rand, level = 2): Question {
  const ls = pickN(d.letters, x.pairs, rand, (o, c) => c.some((y) => plainName(y.name) === plainName(o.name)));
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
  const ws = pickN(pool ?? wordPool(d, x, rand), x.pairs, rand, (o, c) => c.some((y) => y.english === o.english));
  return { kind: 'match', level: 5, key: 'match', prompt: { text: 'Match each word to its meaning' }, pairs: ws.map((w) => ({ id: w.id, key: 'word:' + w.id, left: w.gurmukhi, right: w.english, leftG: true, rightG: false })) };
}
function speakQuestion(item: { key: string; text: string; roman: string; english?: string }, level: number): Question {
  return { kind: 'speak', level, key: item.key, prompt: { text: 'Listen, then say it out loud', english: item.english, say: item.text }, text: item.text, roman: item.roman };
}

// One round for a level. Every question in it comes from that level; L10 reviews whatever is due.
export function makeRound(level: number, d: LearnData, x: Experience, rand: Rand = Math.random, items: Record<string, ItemState> = {}, today = ''): Question[] {
  return notGurbani(buildRound(level, playable(d), x, rand, items, today));
}
function buildRound(level: number, d: LearnData, x: Experience, rand: Rand, items: Record<string, ItemState>, today: string): Question[] {
  const n = x.roundLength;
  const fill = (make: (i: number) => Question | null, count = n) => {
    const out: Question[] = [];
    for (let i = 0; out.length < count && i < count * 4; i++) { const q = make(i); if (q) out.push(q); }
    return out;
  };
  const cycle = <T>(list: T[]) => (i: number) => list[i % list.length];
  switch (level) {
    case 1: {
      // A beginner (the easy letters not all met yet) is asked about those first.
      const all = common(d);
      const easy = all.filter((l) => EASY_LETTERS.includes(l.glyph));
      const beginner = easy.some((l) => !items['letter:' + l.glyph]);
      const ls = cycle(beginner ? shuffle(easy, rand) : shuffle(all, rand));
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
export const questionFor = (key: string, d: LearnData, x: Experience, rand: Rand): Question | null => orNull(buildFor(key, playable(d), x, rand));
function buildFor(key: string, d: LearnData, x: Experience, rand: Rand): Question | null {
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
export const gameRound = (game: GameId, reached: number, d: LearnData, x: Experience, rand: Rand = Math.random): Question[] => notGurbani(buildGame(game, reached, playable(d), x, rand));
function buildGame(game: GameId, reached: number, d: LearnData, x: Experience, rand: Rand): Question[] {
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
    case 'sign-mixer': {
      const cons = d.letters.filter((l) => SYLLABLE_BASES.includes(l.glyph));
      return Array.from({ length: n }, () => mixQuestion(d, cons[Math.floor(rand() * cons.length)], d.vowels[Math.floor(rand() * d.vowels.length)], d.vowels, x, rand, 3));
    }
  }
}
// ---------- the adaptive games (src/learn/adapt.ts picks the items; these build the questions) ----------
// The items a game teaches, in teaching order. `name` says which list it is, so the saved progress for Letter Pop on
// letters is kept apart from Letter Pop on words.
export type GamePool = { name: string; label: string; keys: string[] };
const stableWords = (d: LearnData, x: Experience) => [...d.words.filter((w) => x.themes.includes(w.theme)), ...d.words.filter((w) => !x.themes.includes(w.theme))];
const byClusters = (ws: Word[]) => ws.map((w, i) => ({ w, i, n: clusters(w.gurmukhi).length })).sort((a, b) => a.n - b.n || a.i - b.i).map((y) => y.w);
const sized = (ws: Word[], lo: number, hi: number) => ws.filter((w) => { const n = clusters(w.gurmukhi).length; return n >= lo && n <= hi; });
export function gamePool(game: GameId, reached: number, all: LearnData, x: Experience): GamePool {
  const d = playable(all);
  const letters = (ls: Letter[], name: string, label: string): GamePool => ({ name, label, keys: ls.map((l) => 'letter:' + l.glyph) });
  const vowels: GamePool = { name: 'vowels', label: 'vowel signs', keys: d.vowels.map((v) => 'vowel:' + v.name) };
  const words: GamePool = { name: 'words', label: 'words', keys: stableWords(d, x).map((w) => 'word:' + w.id) };
  switch (game) {
    case 'letter-pop':
      return reached >= 5 ? words : reached >= 3 ? vowels : reached >= 2 ? letters(easyFirst(d.letters), 'letters', 'letters') : letters(easyFirst(common(d)), 'sounds', 'letter sounds');
    case 'match-pairs':
      return reached >= 5 ? words : reached >= 3 ? vowels : letters(easyFirst(d.letters), 'letters', 'letters');
    case 'sentence-bubbles': {
      const ss = d.sentences.map((y, i) => ({ y, i })).sort((a, b) => a.y.words.length - b.y.words.length || a.i - b.i);
      return { name: 'sentences', label: 'sentences', keys: ss.map(({ y }) => 'sentence:' + y.id) };
    }
    case 'word-builder':
      // Words made of one repeated bubble (ਮਾਮਾ) cannot be mixed up, so they are left out.
      return { name: 'spelling', label: 'words to spell', keys: byClusters(sized(stableWords(d, x), 2, 4)).filter((w) => new Set(clusters(w.gurmukhi).map(normalize)).size > 1).map((w) => 'spell:' + w.id) };
    case 'trace-it':
      return { name: 'tracing', label: 'letters and words to trace', keys: [...common(d).map((l) => 'trace:' + l.glyph), ...byClusters(sized(stableWords(d, x), 2, 3)).map((w) => 'trace:' + w.id)] };
    case 'sign-mixer':
      return { name: 'signs', label: 'vowel signs', keys: vowels.keys };
  }
}
// One question about the chosen items: one key for most games, one key per pair for Match Pairs.
export const gameQuestion = (game: GameId, keys: string[], reached: number, d: LearnData, x: Experience, rand: Rand = Math.random): Question | null => orNull(buildQuestion(game, keys, reached, playable(d), x, rand));
function buildQuestion(game: GameId, keys: string[], reached: number, d: LearnData, x: Experience, rand: Rand): Question | null {
  if (!keys.length) return null;
  const idOf = (k: string) => k.slice(k.indexOf(':') + 1);
  const kind = keys[0].slice(0, keys[0].indexOf(':')), id = idOf(keys[0]);
  const letter = (g: string) => d.letters.find((l) => l.glyph === g);
  const word = (wid: string) => d.words.find((w) => w.id === wid);
  const vowel = (name: string) => d.vowels.find((v) => v.name === name);
  switch (game) {
    case 'letter-pop': {
      if (kind === 'letter') { const l = letter(id); return l ? (reached >= 2 ? letterName(d, l, x, rand, rand() < 0.5) : letterSound(d, l, x, rand)) : null; }
      if (kind === 'vowel') { const v = vowel(id); return v ? syllable(d, v, x, rand) : null; }
      if (kind === 'word') { const w = word(id); return w ? wordQuestion(d, w, x, rand) : null; }
      return null;
    }
    case 'match-pairs': {
      const pairs: Pair[] = [];
      for (const k of keys) {
        const l = k.startsWith('letter:') ? letter(idOf(k)) : undefined, v = k.startsWith('vowel:') ? vowel(idOf(k)) : undefined, w = k.startsWith('word:') ? word(idOf(k)) : undefined;
        const pair: Pair | null = l ? { id: l.glyph, key: k, left: l.glyph, right: l.name, leftG: true, rightG: false }
          : v ? { id: v.name, key: k, left: 'ਕ' + v.sign, right: v.name, leftG: true, rightG: false }
          : w ? { id: w.id, key: k, left: w.gurmukhi, right: w.english, leftG: true, rightG: false } : null;
        // Two letter names can differ only by a dot (ḍaḍḍa and dadda), and two words can share a meaning, so those never meet here.
        if (pair && !pairs.some((p) => p.id === pair.id || plainName(p.right) === plainName(pair.right))) pairs.push(pair);
      }
      if (pairs.length < 2) return null;
      const text = kind === 'letter' ? 'Match each letter to its name' : kind === 'vowel' ? 'Match each vowel sign to its name' : 'Match each word to its meaning';
      return { kind: 'match', level: kind === 'letter' ? 2 : kind === 'vowel' ? 3 : 5, key: 'match', prompt: { text }, pairs };
    }
    case 'sentence-bubbles': { const s = d.sentences.find((y) => y.id === id); return s ? sentenceOrder(s, rand) : null; }
    case 'word-builder': { const w = word(id); return w ? spellQuestion(w, rand) : null; }
    case 'trace-it': {
      const l = letter(id), w = l ? undefined : word(id);
      return l ? traceQuestion({ key: 'trace:' + l.glyph, text: l.glyph, roman: l.name }) : w ? traceQuestion({ key: 'trace:' + w.id, text: w.gurmukhi, roman: w.roman, english: w.english }) : null;
    }
    case 'sign-mixer': {
      const v = vowel(id), cons = d.letters.filter((l) => SYLLABLE_BASES.includes(l.glyph));
      return v && cons.length ? mixQuestion(d, cons[Math.floor(rand() * cons.length)], v, d.vowels, x, rand, 3) : null;
    }
  }
}
// How an item is shown on the progress page and in messages: 'letter:ਕ' is ਕ, 'vowel:kanna' is ਕਾ (kanna).
export function itemLabel(key: string, d: LearnData): string {
  const kind = key.slice(0, key.indexOf(':')), id = key.slice(key.indexOf(':') + 1);
  if (kind === 'letter') return id;
  if (kind === 'vowel') { const v = d.vowels.find((y) => y.name === id); return v ? `ਕ${v.sign} (${v.name})` : id; }
  if (kind === 'sign') return d.signs.find((y) => y.id === id)?.name ?? id;
  if (kind === 'sentence') { const s = d.sentences.find((y) => y.id === id); return s ? s.gurmukhi + s.end : id; }
  return d.letters.find((l) => l.glyph === id)?.glyph ?? d.words.find((w) => w.id === id)?.gurmukhi ?? id;
}
// Saved progress is kept per track: 'letter-pop:letters' (a game on one list), 'level:3' or 'course:letter-pop'.
export function trackLabel(id: string): string {
  const a = id.slice(0, id.indexOf(':')), b = id.slice(id.indexOf(':') + 1);
  if (a === 'level') { const l = LEVELS[Number(b) - 1]; return l ? `Level ${l.n}: ${l.title}` : id; }
  if (a === 'course') return `Step by step: ${GAMES.find((g) => g.id === b)?.title ?? b}`;
  if (a === 'barakhadi') return `Painti Akhri: ${b}`; // a row of the chart (src/learn/barakhadi.ts)
  const g = GAMES.find((y) => y.id === a);
  return g ? `${g.title}, ${b}` : id;
}

export const GAMES: { id: GameId; title: string; gurmukhi: string; about: string; icon: string }[] = [
  { id: 'letter-pop', title: 'Letter Pop', gurmukhi: 'ਅੱਖਰ ਫੋੜੋ', about: 'Pop the bubble that matches.', icon: 'ellipse' },
  { id: 'word-builder', title: 'Word Builder', gurmukhi: 'ਸ਼ਬਦ ਬਣਾਓ', about: 'Tap letter bubbles in order to build a word.', icon: 'construct' },
  { id: 'sentence-bubbles', title: 'Sentence Bubbles', gurmukhi: 'ਵਾਕ ਬਣਾਓ', about: 'Tap word bubbles in order to make a sentence.', icon: 'chatbubbles' },
  { id: 'match-pairs', title: 'Match Pairs', gurmukhi: 'ਜੋੜੇ ਮਿਲਾਓ', about: 'Join each Gurmukhi bubble with its partner.', icon: 'git-compare' },
  { id: 'trace-it', title: 'Trace It', gurmukhi: 'ਉੱਤੇ ਲਿਖੋ', about: 'Trace letters and words with your finger.', icon: 'brush' },
  { id: 'sign-mixer', title: 'Sign Mixer', gurmukhi: 'ਲਗਾਂ ਜੋੜੋ', about: 'Add the vowel sign that makes the sound.', icon: 'color-wand' },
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

// Tracing needs a finger and a steady hand, so nobody is held back by it: Level 8 can be left out, which opens Level 9.
export const TRACING_LEVEL = 8;
export const skipTracing = (s: LearnState): LearnState => (s.reached === TRACING_LEVEL ? { ...s, reached: TRACING_LEVEL + 1 } : s);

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

// ---------- the count over a round ----------
// Say-it cards and passages are not marked, so they are not counted: "2 of 5" always ends in a score out of 5.
export const isMarked = (q: Question) => q.kind !== 'speak' && q.kind !== 'read';
export function scoreCount(questions: Question[], i: number, skipped: number): { n: number | null; of: number } {
  const of = questions.filter(isMarked).length - skipped;
  return { n: isMarked(questions[i]) ? questions.slice(0, i + 1).filter(isMarked).length - skipped : null, of };
}

// Why the Sounds games say 33 and not 35: ਙ and ਞ have no everyday word to teach their sound by.
export const SOUND_COUNT = 'The sound games use 33 of the 35 letters: ਙ and ਞ are rare and have no everyday word.';

// ---------- finished rounds (shown on My progress) ----------
export type FinishedRound = { name: string; right: number; total: number; day: string };
export const ROUNDS_KEPT = 20;
export const addRound = (list: FinishedRound[], r: FinishedRound): FinishedRound[] => [r, ...list].slice(0, ROUNDS_KEPT);
export function parseRounds(raw: string | null | undefined): FinishedRound[] {
  let p: unknown;
  try { p = JSON.parse(raw ?? '[]'); } catch { return []; }
  const whole = (n: unknown): n is number => Number.isInteger(n) && (n as number) >= 0 && (n as number) <= 999;
  return (Array.isArray(p) ? p : [])
    .filter((r) => r && typeof r.name === 'string' && r.name.length <= 80 && whole(r.right) && whole(r.total) && typeof r.day === 'string' && DAY.test(r.day))
    .map((r) => ({ name: r.name, right: r.right, total: r.total, day: r.day }))
    .slice(0, ROUNDS_KEPT);
}

// A round is written down by its English name. Those of before 31 Dec 2026 were kept in the app language of their day: `turn` says an
// English name in the other languages, and the name that comes out the same is the one it was.
export function roundNames(steps: number): string[] {
  const games = GAMES.map((g) => g.title);
  return ['Sound quiz', 'Letter practice', 'Placement check', 'Practice what I missed', 'Review', ...games, ...LEVELS.map((l) => `Level ${l.n}: ${l.title}`),
    ...Array.from({ length: steps }, (_, i) => [`Step ${i + 1} quick check`, ...games.map((g) => `Step ${i + 1}: ${g}`)]).flat()];
}
export function englishRound(name: string, steps: number, turn: ((en: string) => string)[]): string {
  return /[\u0900-\u0A7F]/.test(name) && !name.startsWith('Painti Akhri') ? roundNames(steps).find((en) => turn.some((t) => t(en) === name)) ?? name : name;
}

// ---------- placement check ----------
// Two questions from each of levels 1 to 6. Start at the first level with a miss; all six right starts at level 7.
export const PLACEMENT_LEVELS = [1, 2, 3, 4, 5, 6];
// Whether the lists that every round is made from have arrived (GamesGate in src/learn/screens.tsx).
export const lessonsHere = (words: unknown, sentences: unknown): boolean => Array.isArray(words) && words.length > 0 && Array.isArray(sentences) && sentences.length > 0;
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
// Stopped before the end ("Too hard now"): the question on screen counts as a miss, so one right answer in a level is never
// taken for all of it. `next`: the level of that question; none when every question was answered.
export const placementStop = (results: { level: number; correct: boolean }[], next: number | undefined): number =>
  placementLevel(next == null ? results : [...results, { level: next, correct: false }]);
// Placement only ever opens levels; it never closes one that is already open.
export function applyPlacement(s: LearnState, level: number): LearnState {
  const lv = clampLevel(level);
  return { ...s, placed: lv, reached: Math.max(s.reached, lv) };
}

// ---------- step-by-step course (app/learn/course.tsx and step.tsx) ----------
// Numbered steps from zero to the Mool Mantar. Every step is open to everyone; a passed check only marks the way.
// Games after a step only use what has been taught so far, and items missed in checks or games come back for review.
export type CourseData = LearnData & { steps: StepSpec[]; gurbani: GurbaniWord[]; mool: MoolWord[]; introCheck: { q: string; options: string[]; explain: string }[]; writingTip: string };

// What a word needs before it can be read, as units: 'L:ਕ' a letter, 'V:kanna' a vowel sign ('V:mukta' a letter with
// no sign), 'S:bindi' a sign, 'X:ikonkar' for ੴ, and 'X:…' for anything the course never teaches (the dot at the foot, numbers).
const INDEPENDENT: Record<string, [string, string]> = {
  'ਆ': ['ਅ', 'kanna'], 'ਐ': ['ਅ', 'dulavan'], 'ਔ': ['ਅ', 'kanaura'], 'ਇ': ['ੲ', 'sihari'], 'ਈ': ['ੲ', 'bihari'], 'ਏ': ['ੲ', 'lavan'],
  'ਉ': ['ੳ', 'aunkar'], 'ਊ': ['ੳ', 'dulainkar'], 'ਓ': ['ੳ', 'hora'],
};
const MATRA: Record<string, string> = { 'ਾ': 'kanna', 'ਿ': 'sihari', 'ੀ': 'bihari', 'ੁ': 'aunkar', 'ੂ': 'dulainkar', 'ੇ': 'lavan', 'ੈ': 'dulavan', 'ੋ': 'hora', 'ੌ': 'kanaura' };
const MARKS: Record<string, string> = { 'ਂ': 'bindi', 'ੰ': 'tippi', 'ੱ': 'adhak' };
const PAIRIN = ['ਰ', 'ਹ', 'ਵ'];
export function unitsOf(word: string, letters: string[]): string[] {
  const out = new Set<string>();
  const chars = Array.from(String(word ?? '').normalize('NFC'));
  // A letter with no vowel sign after it (and no letter joined under it) has the short "a": mukta.
  const mukta = (i: number) => { const n = chars[i + 1]; if (!n || (!MATRA[n] && n !== VIRAMA)) out.add('V:mukta'); };
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i];
    if (/[\s।॥?!.,;:"'()-]/.test(c)) continue;
    if (INDEPENDENT[c]) { out.add('L:' + INDEPENDENT[c][0]); out.add('V:' + INDEPENDENT[c][1]); }
    else if (MATRA[c]) out.add('V:' + MATRA[c]);
    else if (MARKS[c]) out.add('S:' + MARKS[c]);
    else if (c === VIRAMA) {
      const under = chars[i + 1];
      if (under && PAIRIN.includes(under)) { out.add('S:pairin'); i++; mukta(i); } else out.add('X:' + VIRAMA);
    } else if (c === 'ੴ') out.add('X:ikonkar');
    else if (letters.includes(c)) { out.add('L:' + c); mukta(i); }
    else out.add('X:' + c);
  }
  return [...out];
}
export function stepUnits(s: StepSpec): string[] {
  if (s.kind === 'letters') return (s.letters ?? []).map((l) => 'L:' + l);
  if (s.kind === 'vowel' && s.vowel) return ['V:' + s.vowel];
  if (s.kind === 'sign' && s.sign) return ['S:' + s.sign];
  if (s.kind === 'moolmantar') return ['X:ikonkar'];
  return [];
}
// Everything taught in steps 0..index.
export function knownUnits(steps: StepSpec[], index: number): Set<string> {
  return new Set(steps.slice(0, Math.max(0, index + 1)).flatMap(stepUnits));
}
export const canRead = (word: string, known: Set<string>, letters: string[]) => unitsOf(word, letters).every((u) => known.has(u));
const glyphs = (d: LearnData) => d.letters.map((l) => l.glyph);

// The admin words plus the example words of the letters, vowel signs and signs, so early steps have more words to read.
// Gurbani words are left out: they have their own step, read along, and never stand in a list of everyday words.
export function courseWords(d: LearnData): Word[] {
  const own = d.words.filter((w) => !isGurbani(w.gurmukhi));
  const seen = new Set(own.map((w) => w.gurmukhi));
  const extra: Word[] = [];
  const add = (e: { word: string; roman: string; meaning: string }) => {
    const g = normalize(e.word);
    if (seen.has(g) || isGurbani(g)) return;
    seen.add(g);
    extra.push({ id: 'ex-' + g, gurmukhi: g, roman: e.roman, english: e.meaning, theme: 'examples', checked: false });
  };
  for (const l of d.letters) l.examples.forEach(add);
  for (const v of d.vowels) add(v.example);
  for (const g of d.signs) g.examples.forEach(add);
  return [...own, ...extra];
}
// Words a learner can read after step `index`, shortest first. With `fresh`, only words that use something new in that step.
export function readableWords(d: CourseData, index: number, fresh = false): Word[] {
  const known = knownUnits(d.steps, index), L = glyphs(d);
  const news = d.steps[index] ? stepUnits(d.steps[index]) : [];
  return courseWords(d)
    .filter((w) => canRead(w.gurmukhi, known, L) && (!fresh || !news.length || unitsOf(w.gurmukhi, L).some((u) => news.includes(u))))
    .sort((a, b) => clusters(a.gurmukhi).length - clusters(b.gurmukhi).length || a.id.localeCompare(b.id));
}
const knownLetters = (d: CourseData, index: number) => { const k = knownUnits(d.steps, index); return d.letters.filter((l) => k.has('L:' + l.glyph)); };
export const MUKTA: VowelSign = { sign: '', name: 'mukta', roman: 'a', sound: 'a short "a", as in "about"', example: { word: 'ਘਰ', roman: 'ghar', meaning: 'home' } };
const knownVowels = (d: CourseData, index: number) => { const k = knownUnits(d.steps, index); return [MUKTA, ...d.vowels].filter((v) => k.has('V:' + v.name)); };
// Consonants that read clearly with every vowel sign, kept to the ones already taught.
const syllableBases = (d: CourseData, index: number) => {
  const ls = knownLetters(d, index).filter((l) => SYLLABLE_BASES.includes(l.glyph));
  return ls.length ? ls : d.letters.filter((l) => l.glyph === 'ਕ');
};
const sayOf = (d: LearnData, base: string, v: VowelSign) => (d.base[base] ?? '') + (v.name === 'mukta' ? 'a' : v.roman);
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// "Make kaa: ਕ + ?" The options are the signs on their own; mukta shows as "no sign".
function mixQuestion(d: LearnData, l: Letter, v: VowelSign, pool: VowelSign[], x: Experience, rand: Rand, level: number): Question {
  const others = pickN(pool.filter((o) => o.name !== v.name), Math.max(1, x.bubbles - 1), rand);
  const show = (o: VowelSign) => (o.name === 'mukta' ? opt(o.name, 'no sign', false) : opt(o.name, '◌' + o.sign, true));
  return {
    kind: 'pick', level, key: 'vowel:' + v.name,
    prompt: { text: `Make "${sayOf(d, l.glyph, v)}": ${l.glyph} + ?`, gurmukhi: l.glyph, english: 'Pick the vowel sign', say: l.glyph + v.sign },
    options: shuffle([v, ...others], rand).map(show), answer: v.name,
    explain: `${l.glyph} + ${v.name} = ${l.glyph}${v.sign}, "${sayOf(d, l.glyph, v)}".`,
  };
}
// A letter by name or by sound, with options only from letters already taught.
function cLetter(d: CourseData, l: Letter, pool: Letter[], x: Experience, rand: Rand, flip: boolean, level: number): Question | null {
  const sound = d.base[l.glyph] ?? l.roman;
  const others = pickN(pool.filter((o) => o.glyph !== l.glyph), x.bubbles - 1, rand,
    (o, chosen) => [l, ...chosen].some((c) => plainName(c.name) === plainName(o.name) || plain(d.base[c.glyph] ?? '') === plain(d.base[o.glyph] ?? '')));
  if (!others.length) return null;
  const opts = shuffle([l, ...others], rand);
  return flip
    ? { kind: 'pick', level, key: 'letter:' + l.glyph, prompt: { text: 'What is this letter called?', gurmukhi: l.glyph, say: l.glyph }, options: opts.map((o) => opt(o.glyph, o.name, false)), answer: l.glyph, explain: `${l.glyph} is ${l.name}. It says "${sound}".` }
    : { kind: 'pick', level, key: 'letter:' + l.glyph, prompt: { text: `Which letter says "${sound}"?`, english: l.sound, say: l.glyph }, options: opts.map((o) => opt(o.glyph, o.glyph, true)), answer: l.glyph, explain: `${l.glyph} (${l.name}) says "${sound}": ${l.sound}.` };
}
// "Which one says kaa?" with taught consonants and taught vowel signs.
function cSyllable(d: CourseData, index: number, v: VowelSign, x: Experience, rand: Rand, level: number): Question | null {
  const bases = syllableBases(d, index);
  const base = bases[Math.floor(rand() * bases.length)].glyph;
  const vs = knownVowels(d, index);
  if (vs.length >= 2) {
    const others = pickN(vs.filter((o) => o.name !== v.name), x.bubbles - 1, rand);
    return {
      kind: 'pick', level, key: 'vowel:' + v.name, prompt: { text: `Which one says "${sayOf(d, base, v)}"?`, say: base + v.sign },
      options: shuffle([v, ...others], rand).map((o) => opt(o.name, base + o.sign, true)), answer: v.name,
      explain: `${base}${v.sign} says "${sayOf(d, base, v)}" (${v.name}).`,
    };
  }
  // Only mukta so far: which letter, with no sign, says "ma"?
  const others = pickN(bases.filter((o) => o.glyph !== base), x.bubbles - 1, rand, (o, c) => c.some((y) => d.base[y.glyph] === d.base[o.glyph]));
  if (!others.length) return null;
  return {
    kind: 'pick', level, key: 'vowel:' + v.name, prompt: { text: `Which one says "${sayOf(d, base, v)}"?`, say: base },
    options: shuffle([base, ...others.map((o) => o.glyph)], rand).map((g) => opt(g, g, true)), answer: base,
    explain: `${base} with no sign says "${sayOf(d, base, v)}".`,
  };
}
function cSignName(v: VowelSign, pool: VowelSign[], x: Experience, rand: Rand, level: number): Question | null {
  const others = pickN(pool.filter((o) => o.name !== v.name), x.bubbles - 1, rand);
  if (!others.length || v.name === 'mukta') return null;
  return {
    kind: 'pick', level, key: 'vowel:' + v.name, prompt: { text: 'What is this vowel sign called?', gurmukhi: 'ਕ' + v.sign, say: 'ਕ' + v.sign },
    options: shuffle([v, ...others], rand).map((o) => opt(o.name, o.name, false)), answer: v.name, explain: `ਕ${v.sign} has ${v.name}: "k${v.roman}".`,
  };
}
// Read a word and pick its meaning; flipped, read the meaning and pick the word.
function cWord(w: Word, pool: Word[], x: Experience, rand: Rand, level: number, flip = false, key = 'word:' + w.id): Question | null {
  const others = pickN(pool.filter((o) => o.id !== w.id), x.bubbles - 1, rand, (o, c) => [w, ...c].some((y) => y.english === o.english || y.gurmukhi === o.gurmukhi));
  if (!others.length) return null;
  const opts = shuffle([w, ...others], rand);
  return flip
    ? { kind: 'pick', level, key, prompt: { text: `Which word means "${w.english}"?`, say: w.gurmukhi }, options: opts.map((o) => opt(o.id, o.gurmukhi, true)), answer: w.id, explain: `${w.gurmukhi} (${w.roman}) means ${w.english}.` }
    : { kind: 'pick', level, key, prompt: { text: 'What does this word mean?', gurmukhi: w.gurmukhi, say: w.gurmukhi }, options: opts.map((o) => opt(o.id, o.english, false)), answer: w.id, explain: `${w.gurmukhi} is "${w.roman}": ${w.english}.` };
}
const SIGN_NAME: Record<string, string> = { bindi: 'bindi', tippi: 'tippi', adhak: 'addak', pairin: 'a pairin letter' };
// Which readable word has this sign? Exactly one option has it.
function cSignWord(sign: string, words: Word[], x: Experience, rand: Rand, level: number, L: string[]): Question | null {
  const has = words.filter((w) => unitsOf(w.gurmukhi, L).includes('S:' + sign)), without = words.filter((w) => !unitsOf(w.gurmukhi, L).includes('S:' + sign));
  if (!has.length || !without.length) return null;
  const w = has[Math.floor(rand() * has.length)];
  const name = SIGN_NAME[sign] ?? sign;
  return {
    kind: 'pick', level, key: 'sign:' + sign, prompt: { text: `Which word has ${name}?` },
    options: shuffle([w, ...pickN(without, x.bubbles - 1, rand)], rand).map((o) => opt(o.id, o.gurmukhi, true)), answer: w.id, explain: `${w.gurmukhi} (${w.roman}) has ${name}.`,
  };
}
// ---------- the two Gurbani steps are read along, never checked ----------
// "Gurbani words" and "Mool Mantar, word by word" have no quick check, no bubbles and no score: the learner reads the
// pages, and "I have read along" on the last page is what finishes the step.
export const isReadAlong = (step: StepSpec | undefined): boolean => step?.kind === 'gurbani' || step?.kind === 'moolmantar';

// Questions in a check: four for the youngest and the oldest learners, six for everyone else.
export const checkSize = (x: Experience) => Math.max(4, Math.min(6, x.roundLength - 2));
export const CHECK_PASS = 0.75; // three in four right at the first try

// The quick check for step `index`. Its own questions have level = index + 1. Up to two weak items from earlier
// steps are added at the end with level 0; they are saved for review but do not count toward passing.
export const stepCheck = (d: CourseData, index: number, x: Experience, rand: Rand = Math.random, s?: CourseState, today = ''): Question[] =>
  (isReadAlong(d.steps[index]) ? [] : notGurbani(buildCheck(playable(d), index, x, rand, s, today)));
function buildCheck(d: CourseData, index: number, x: Experience, rand: Rand, s: CourseState | undefined, today: string): Question[] {
  const step = d.steps[index];
  if (!step) return [];
  const lv = index + 1, n = checkSize(x), L = glyphs(d);
  const out: Question[] = [];
  const same = (a: Question, b: Question) => a.key === b.key && a.prompt.text === b.prompt.text && (a.kind !== 'pick' || b.kind !== 'pick' || a.answer === b.answer);
  const push = (q: Question | null) => { if (q && out.length < n && !out.some((o) => same(o, q))) out.push(q); };
  const tries = (make: (i: number) => Question | null) => { for (let i = 0; out.length < n && i < n * 6; i++) push(make(i)); };
  const words = readableWords(d, index);
  switch (step.kind) {
    case 'intro':
      shuffle(d.introCheck.map((c, i) => ({ c, i })), rand).forEach(({ c, i }) =>
        push({ kind: 'pick', level: lv, key: 'intro:' + i, prompt: { text: c.q }, options: shuffle(c.options.map((o, j) => opt('o' + j, o, false)), rand), answer: 'o0', explain: c.explain }));
      break;
    case 'letters': {
      const news = d.letters.filter((l) => step.letters?.includes(l.glyph)), pool = knownLetters(d, index);
      tries((i) => cLetter(d, news[i % news.length], pool, x, rand, i % 2 === 1, lv));
      break;
    }
    case 'vowel': {
      const v = [MUKTA, ...d.vowels].find((y) => y.name === step.vowel);
      if (!v) return [];
      const fresh = readableWords(d, index, true);
      tries((i) => (i % 3 === 1 ? cSignName(v, knownVowels(d, index), x, rand, lv) : i % 3 === 2 && fresh.length ? cWord(fresh[Math.floor(i / 3) % fresh.length], words, x, rand, lv, i % 2 === 1) : cSyllable(d, index, v, x, rand, lv)));
      break;
    }
    case 'sign': {
      const fresh = readableWords(d, index, true);
      tries((i) => (i % 2 === 0 ? cSignWord(step.sign!, words.slice(0, 120), x, rand, lv, L) : fresh.length ? cWord(fresh[Math.floor(i / 2) % fresh.length], words, x, rand, lv, i % 4 === 3) : null));
      break;
    }
    case 'joining':
      for (const w of shuffle(words.filter((w) => clusters(w.gurmukhi).length >= 2 && clusters(w.gurmukhi).length <= (x.age === 'little' ? 3 : 4)), rand)) push(spellQuestion(w, rand, lv));
      break;
    case 'words': {
      const short = words.filter((w) => clusters(w.gurmukhi).length <= 4);
      const fav = short.filter((w) => x.themes.includes(w.theme));
      const pool = shuffle(fav.length >= n ? fav : short, rand);
      tries((i) => (pool[i] ? cWord(pool[i], words, x, rand, lv, i % 2 === 1) : null));
      break;
    }
  }
  if (s) out.push(...courseReview(d, index - 1, x, rand, s, today, 2));
  return out;
}

// One saved item as a question again, with options from what was known after step `index`.
export const courseQuestion = (key: string, d: CourseData, index: number, x: Experience, rand: Rand, level = 0): Question | null => orNull(buildCourseQuestion(key, playable(d), index, x, rand, level));
function buildCourseQuestion(key: string, d: CourseData, index: number, x: Experience, rand: Rand, level: number): Question | null {
  const [kind, id] = [key.slice(0, key.indexOf(':')), key.slice(key.indexOf(':') + 1)];
  if (kind === 'letter') { const l = d.letters.find((y) => y.glyph === id); return l ? cLetter(d, l, knownLetters(d, index), x, rand, rand() < 0.5, level) : null; }
  if (kind === 'vowel') {
    const v = [MUKTA, ...d.vowels].find((y) => y.name === id);
    return v ? (rand() < 0.5 ? cSignName(v, knownVowels(d, index), x, rand, level) : null) ?? cSyllable(d, index, v, x, rand, level) : null;
  }
  if (kind === 'sign') return cSignWord(id, readableWords(d, index).slice(0, 120), x, rand, level, glyphs(d));
  if (kind === 'word') { const w = courseWords(d).find((y) => y.id === id); return w ? cWord(w, readableWords(d, index), x, rand, level) : null; }
  if (kind === 'spell') { const w = courseWords(d).find((y) => y.id === id); return w ? spellQuestion(w, rand, level) : null; }
  return null;
}

// Weak items: missed last time (box 0) or due again, weakest first, and only those taught up to step `index`.
export function weakKeys(s: CourseState, d: CourseData, index: number, today: string): string[] {
  const known = knownUnits(d.steps, index);
  const taught = (k: string) => {
    const [kind, id] = [k.slice(0, k.indexOf(':')), k.slice(k.indexOf(':') + 1)];
    if (kind === 'letter') return known.has('L:' + id);
    if (kind === 'vowel') return known.has('V:' + id);
    if (kind === 'sign') return known.has('S:' + id);
    if (kind === 'word' || kind === 'spell') { const w = courseWords(d).find((y) => y.id === id); return !!w && !isGurbani(w.gurmukhi) && canRead(w.gurmukhi, known, glyphs(d)); }
    return false;
  };
  return Object.entries(s.items)
    .filter(([k, it]) => taught(k) && it.seen > 0 && (it.box === 0 || it.due <= today))
    .sort((a, b) => a[1].box - b[1].box || a[1].right / a[1].seen - b[1].right / b[1].seen || a[1].due.localeCompare(b[1].due) || a[0].localeCompare(b[0]))
    .map(([k]) => k);
}
export function courseReview(d: CourseData, index: number, x: Experience, rand: Rand, s: CourseState, today: string, max = x.roundLength): Question[] {
  if (index < 0) return [];
  const out: Question[] = [];
  for (const k of weakKeys(s, d, index, today)) {
    if (out.length >= max) break;
    const q = courseQuestion(k, d, index, x, rand, 0);
    if (q) out.push({ ...q, prompt: { ...q.prompt, english: q.prompt.english ? `Review. ${q.prompt.english}` : 'Review: from an earlier step' } } as Question);
  }
  return out;
}

// Play a game after step `index`, using only what has been taught so far. Gurbani words and the Mool Mantar stay out
// of the games (no popping, matching or tracing them for points); they are read along on the step pages.
export const courseGame = (game: GameId, index: number, d: CourseData, x: Experience, rand: Rand = Math.random): Question[] => notGurbani(buildCourseGame(game, index, playable(d), x, rand));
function buildCourseGame(game: GameId, index: number, d: CourseData, x: Experience, rand: Rand): Question[] {
  const n = x.roundLength, lv = 0;
  const step = d.steps[index];
  if (!step) return [];
  const letters = knownLetters(d, index), vowels = knownVowels(d, index);
  const words = shuffle(readableWords(d, index).filter((w) => clusters(w.gurmukhi).length <= 4), rand);
  const keyOf = (w: Word) => 'word:' + w.id;
  const fill = (make: (i: number) => Question | null) => {
    const out: Question[] = [];
    for (let i = 0; out.length < n && i < n * 4; i++) { const q = make(i); if (q) out.push(q); }
    return out;
  };
  switch (game) {
    case 'letter-pop': {
      const ls = shuffle(letters, rand);
      return fill((i) => {
        if (words.length >= 3 && i % 2 === 0) { const w = words[i % words.length]; return cWord(w, words, x, rand, lv, i % 4 === 2, keyOf(w)); }
        if (vowels.length >= 2 && i % 3 === 1) return cSyllable(d, index, vowels[Math.floor(rand() * vowels.length)], x, rand, lv);
        return ls.length ? cLetter(d, ls[i % ls.length], letters, x, rand, i % 2 === 1, lv) : null;
      });
    }
    case 'match-pairs': {
      const make = (): Question | null => {
        if (words.length >= x.pairs * 2) {
          const ws = pickN(words, x.pairs, rand, (o, c) => c.some((y) => y.english === o.english));
          return { kind: 'match', level: lv, key: 'match', prompt: { text: 'Match each word to its meaning' }, pairs: ws.map((w) => ({ id: w.id, key: keyOf(w), left: w.gurmukhi, right: w.english, leftG: true, rightG: false })) };
        }
        const ls = pickN(letters, x.pairs, rand, (o, c) => c.some((y) => plainName(y.name) === plainName(o.name)));
        if (ls.length < 2) return null;
        return { kind: 'match', level: lv, key: 'match', prompt: { text: 'Match each letter to its name' }, pairs: ls.map((l) => ({ id: l.glyph, key: 'letter:' + l.glyph, left: l.glyph, right: l.name, leftG: true, rightG: false })) };
      };
      return Array.from({ length: Math.max(2, Math.ceil(n / 3)) }, make).filter((q): q is Question => !!q);
    }
    case 'trace-it': {
      const ls = shuffle(letters, rand).map((l) => ({ key: 'trace:' + l.glyph, text: l.glyph, roman: l.name }));
      const ws = words.filter((w) => clusters(w.gurmukhi).length >= 2 && clusters(w.gurmukhi).length <= 3).map((w) => ({ key: 'trace:' + w.id, text: w.gurmukhi, roman: w.roman, english: w.english }));
      const fromLetters = ws.length ? Math.ceil(n / 2) : n;
      return [...ls.slice(0, fromLetters), ...ws].slice(0, n).map((it) => ({ ...traceQuestion(it), level: lv }) as Question);
    }
    case 'word-builder':
      return words.filter((w) => clusters(w.gurmukhi).length >= 2 && clusters(w.gurmukhi).length <= (x.age === 'little' ? 3 : 4)).slice(0, n * 2)
        .map((w) => spellQuestion(w, rand, lv))
        .filter((q): q is Question => !!q).slice(0, n);
    case 'sentence-bubbles': {
      const known = knownUnits(d.steps, index), L = glyphs(d);
      return shuffle(d.sentences.filter((s) => canRead(s.gurmukhi, known, L)), rand).map((s) => sentenceOrder(s, rand)).filter((q): q is Question => !!q).slice(0, n);
    }
    case 'sign-mixer': {
      if (vowels.length < 2) return [];
      const bases = syllableBases(d, index);
      return fill(() => mixQuestion(d, bases[Math.floor(rand() * bases.length)], vowels[Math.floor(rand() * vowels.length)], vowels, x, rand, lv));
    }
  }
}
// The games with something to play after step `index` (at least two questions each).
export function courseGames(index: number, d: CourseData, x: Experience): GameId[] {
  return GAMES.map((g) => g.id).filter((g) => courseGame(g, index, d, x, seeded(index + 7)).length >= 2);
}

// The pages of a step: its written pages, then pages built from the data (each new letter, the sign on known letters,
// words that can be read now, each Gurbani word, each word of the Mool Mantar).
export function stepPages(d: CourseData, index: number): Page[] {
  const step = d.steps[index];
  if (!step) return [];
  const pages = [...step.pages];
  const list = (title: string, ws: Word[], first: string): Page => ({ title, big: ws.map((w) => w.gurmukhi).join('   '), say: ws.map((w) => w.gurmukhi).join(' '), body: [first, ...ws.map((w) => `${w.gurmukhi}  ${w.roman}: ${w.english}`)], about: ws.map((w) => 'word:' + w.id) });
  if (step.kind === 'letters') {
    for (const l of d.letters.filter((y) => step.letters?.includes(y.glyph))) {
      const ex = l.examples[0];
      pages.push({
        title: cap(l.name), big: l.glyph, roman: `${l.name}: says "${d.base[l.glyph] ?? l.roman}"`, say: l.glyph,
        body: [`Sound: ${l.sound}.`, ...(ex ? [`Everyday word: ${ex.word} (${ex.roman}), ${ex.meaning}. You will be able to read words like this after the vowel signs.`] : []), ...(l.note ? [l.note] : []), d.writingTip], about: ['letter:' + l.glyph],
      });
    }
  }
  if (step.kind === 'vowel') {
    const v = [MUKTA, ...d.vowels].find((y) => y.name === step.vowel);
    if (v) {
      const bases = syllableBases(d, index).slice(0, 5);
      pages.push({ title: `${cap(v.name)} on letters you know`, big: bases.map((b) => b.glyph + v.sign).join('  '), roman: bases.map((b) => sayOf(d, b.glyph, v)).join('   '), say: bases.map((b) => b.glyph + v.sign).join(' '), body: ['Read each one: the letter\'s sound, then the vowel.'], about: ['vowel:' + v.name] });
    }
  }
  if (step.kind === 'vowel' || step.kind === 'sign') {
    const fresh = readableWords(d, index, true).slice(0, 4);
    if (fresh.length) pages.push(list('Words you can read now', fresh, 'Read each word in pieces, then check the meaning.'));
  }
  if (step.kind === 'words') {
    const ws = readableWords(d, index).filter((w) => w.theme !== 'examples' && clusters(w.gurmukhi).length <= 3);
    for (let part = 0; part < 2; part++) { const some = ws.filter((_, j) => j % 2 === part).slice(0, 4); if (some.length) pages.push(list(`Everyday words, part ${part + 1}`, some, 'Read, then check the meaning.')); }
  }
  if (step.kind === 'gurbani') {
    for (const g of d.gurbani) pages.push({ title: g.roman, big: g.gurmukhi, roman: g.roman, recording: g.gurmukhi, body: [cap(g.english) + '.', ...(g.note ? [g.note] : []), `In pieces: ${clusters(g.gurmukhi).join(' + ')}`] });
  }
  if (step.kind === 'moolmantar') {
    d.mool.forEach((m, i) => pages.push({ title: `Word ${i + 1} of ${d.mool.length}: ${m.roman}`, big: m.gurmukhi, roman: m.roman, recording: m.gurmukhi, body: [m.meaning, ...(m.note ? [m.note] : []), ...(m.gurmukhi === 'ੴ' ? [] : [`In pieces: ${clusters(m.gurmukhi).join(' + ')}`])] }));
    pages.push({ title: 'All together', big: d.mool.map((m) => m.gurmukhi).join(' ') + ' ॥', roman: d.mool.map((m) => m.roman).join(' '), recording: d.mool.map((m) => m.gurmukhi).join(' ') + ' ॥', body: ['Read it slowly, one word at a time. The steps before this teach every letter and sign in it.'] });
  }
  return pages;
}

// ---------- Try it: one small question on the page itself ----------
// Hear, see, then do at once: under each letter, vowel sign, sign and word page stands one question about what that page
// has just shown, made by the same builders as the quick check. It is never marked or saved, and Next never waits for it.
// Never on the Gurbani steps, and orNull() drops anything that holds Gurbani, as everywhere (src/learn/sacred.ts).
export type PickQuestion = Extract<Question, { kind: 'pick' }>;
export const TRY_OPTIONS = 3; // at most, so the bubbles stay large and in one row
// What a page is about: the pages built from the data say it themselves; the written first page of a vowel or sign step is
// about that sign. The other pages (Welcome, a row of letters, how to read in pieces) only tell something.
export function pageAbout(step: StepSpec, pages: Page[], page: number): string[] {
  if (!step || isReadAlong(step) || !pages[page]) return [];
  if (pages[page].about) return pages[page].about!;
  if (page > 0) return [];
  return step.kind === 'vowel' && step.vowel ? ['vowel:' + step.vowel] : step.kind === 'sign' && step.sign ? ['sign:' + step.sign] : [];
}
export function tryQuestion(d: CourseData, index: number, page: number, x: Experience, rand: Rand = Math.random): PickQuestion | null {
  const step = d.steps[index];
  const about = pageAbout(step, stepPages(d, index), page);
  if (!about.length) return null;
  const q = orNull(buildTry(playable(d), index, about, { ...x, bubbles: Math.min(TRY_OPTIONS, Math.max(2, x.bubbles)) }, rand));
  return q?.kind === 'pick' ? q : null;
}
function buildTry(d: CourseData, index: number, about: string[], x: Experience, rand: Rand): Question | null {
  const step = d.steps[index], key = about[Math.floor(rand() * about.length)];
  const kind = key.slice(0, key.indexOf(':')), id = key.slice(key.indexOf(':') + 1);
  if (kind === 'letter') {
    const l = d.letters.find((y) => y.glyph === id);
    if (!l) return null;
    // Next to letters already met: those of the steps before and the pages before. The very first letters stand next to their row.
    const upTo = (step.letters ?? []).slice(0, (step.letters ?? []).indexOf(id) + 1);
    const met = d.letters.filter((y) => upTo.includes(y.glyph) || knownLetters(d, index - 1).includes(y));
    const q = cLetter(d, l, met, x, rand, false, 0) ?? cLetter(d, l, knownLetters(d, index), x, rand, false, 0);
    return q && { ...q, prompt: { ...q.prompt, english: undefined } }; // the page above has just told the sound
  }
  if (kind === 'vowel') { const v = [MUKTA, ...d.vowels].find((y) => y.name === id); return v ? cSyllable(d, index, v, x, rand, 0) : null; }
  if (kind === 'sign') return cSignWord(id, readableWords(d, index).slice(0, 120), x, rand, 0, glyphs(d));
  const w = courseWords(d).find((y) => y.id === id);
  return w ? cWord(w, readableWords(d, index), x, rand, 0, rand() < 0.5) : null;
}

// The lines of a page that stand open, and those that wait behind Read more. A list of words, a page that only tells
// something short, and the two Gurbani steps are always shown whole.
export const OPEN_LINES = 2;
export function splitBody(step: StepSpec, page: Page): { open: number; more: boolean } {
  const list = !!page.about?.some((k) => k.startsWith('word:'));
  if (list || isReadAlong(step)) return { open: page.body.length, more: false };
  // A letter page keeps one line (its sound) open, so that hearing, seeing and trying the letter fit on one phone screen.
  const open = Math.min(page.about?.some((k) => k.startsWith('letter:')) ? 1 : OPEN_LINES, page.body.length);
  return { open, more: page.body.length > open || !!page.terms?.length };
}

// ---------- course progress, saved on the phone ----------
export type CourseState = {
  v: 1;
  passed: string[]; // step ids whose check was passed
  page: Record<string, number>; // last page looked at, per step
  items: Record<string, ItemState>; // letters, signs and words, for review
  best: Record<string, number>; // best check score per step, 0..1
};
export const EMPTY_COURSE: CourseState = { v: 1, passed: [], page: {}, items: {}, best: {} };
// The step to carry on with: the first one not passed yet (the last one when every step is passed).
export function currentStep(s: CourseState, steps: StepSpec[]): number {
  const i = steps.findIndex((st) => !s.passed.includes(st.id));
  return i < 0 ? steps.length - 1 : i;
}
// Passing: three in four of the step's own questions right at the first try. Review questions (level 0) do not count.
export function checkResult(results: { level: number; correct: boolean }[], index: number): { right: number; total: number; passed: boolean } {
  const own = results.filter((r) => r.level === index + 1);
  const right = own.filter((r) => r.correct).length;
  return { right, total: own.length, passed: own.length > 0 && right / own.length >= CHECK_PASS };
}
export function finishCheck(s: CourseState, steps: StepSpec[], index: number, results: { level: number; correct: boolean }[]): CourseState {
  const step = steps[index];
  if (!step) return s;
  const r = checkResult(results, index);
  return {
    ...s,
    passed: r.passed && !s.passed.includes(step.id) ? [...s.passed, step.id] : s.passed,
    best: { ...s.best, [step.id]: Math.max(s.best[step.id] ?? 0, r.total ? r.right / r.total : 0) },
  };
}
// A read-along step is finished by reading it. There is no score, so none is saved.
export function finishReading(s: CourseState, steps: StepSpec[], index: number): CourseState {
  const step = steps[index];
  return step && isReadAlong(step) && !s.passed.includes(step.id) ? { ...s, passed: [...s.passed, step.id] } : s;
}
const COURSE_ITEM = /^(letter|vowel|sign|word|spell):./;
// Saves one answer from a check or a course game into the review boxes. Self-rated Speak answers never count.
export function recordCourse(s: CourseState, a: Answer, today: string): CourseState {
  if (a.counts === false || !COURSE_ITEM.test(a.key)) return s;
  return { ...s, items: { ...s.items, [a.key]: review(s.items[a.key], a.correct, today) } };
}
export const setPage = (s: CourseState, stepId: string, page: number): CourseState => ({ ...s, page: { ...s.page, [stepId]: Math.max(0, Math.floor(page) || 0) } });
// Reads saved data of any shape; unknown step ids and malformed items are dropped, never thrown.
export function parseCourse(raw: string | null | undefined, steps: StepSpec[]): CourseState {
  if (!raw) return EMPTY_COURSE;
  let p: any;
  try { p = JSON.parse(raw); } catch { return EMPTY_COURSE; }
  if (!p || typeof p !== 'object' || Array.isArray(p)) return EMPTY_COURSE;
  const ids = new Set(steps.map((st) => st.id));
  const passed = Array.isArray(p.passed) ? [...new Set<string>(p.passed.filter((x: unknown) => typeof x === 'string' && ids.has(x)))] : [];
  const page: Record<string, number> = {}, best: Record<string, number> = {};
  if (p.page && typeof p.page === 'object') for (const [k, v] of Object.entries(p.page)) if (ids.has(k) && Number.isInteger(v) && (v as number) >= 0) page[k] = v as number;
  if (p.best && typeof p.best === 'object') for (const [k, v] of Object.entries(p.best)) if (ids.has(k) && typeof v === 'number' && v >= 0 && v <= 1) best[k] = v;
  // Gurbani words and Mool Mantar items saved by older versions (which asked about them) are dropped here.
  const items = Object.fromEntries(Object.entries(parseState(JSON.stringify({ items: p.items })).items).filter(([k]) => COURSE_ITEM.test(k)));
  return { v: 1, passed, page, items, best };
}

// ---------- one path (feat_learn_gurmukhi_v2): the course opens the matching game levels ----------
// Passing every step of a unit opens the game level that practises it. A level opened this way never closes, and
// levels opened by mastery or the placement check stay as they are.
export const UNIT_LEVEL: { kinds: StepSpec['kind'][]; level: number }[] = [
  { kinds: ['intro', 'letters'], level: 2 }, // the 35 letters: Sounds (1) and Letters (2)
  { kinds: ['vowel'], level: 3 }, // laga matra: Vowel signs
  { kinds: ['sign'], level: 4 }, // bindi, tippi, addak, pairin: Special signs
  { kinds: ['joining', 'words'], level: 5 }, // reading words: Words
];
export function courseOpensLevel(steps: StepSpec[], passed: readonly string[]): number {
  let level = 1;
  for (const u of UNIT_LEVEL) {
    const unit = steps.filter((st) => u.kinds.includes(st.kind));
    if (unit.length && unit.every((st) => passed.includes(st.id))) level = Math.max(level, u.level);
  }
  return Math.min(LAST_LEVEL, level);
}
// The highest game level the steps can open; above it, levels open only by mastery or the placement check.
export const LAST_UNIT_LEVEL = Math.max(...UNIT_LEVEL.map((u) => u.level));
export const unitLevel = (n: number) => UNIT_LEVEL.some((u) => u.level === n);
// The level to save after the course moves on: raised to what the course has opened, never lowered.
export const syncReached = (reached: number, opens: number) => Math.max(reached, Math.min(LAST_LEVEL, opens));
// Where the Learn home sends a learner: the course until every step is passed, then the game levels.
export const courseFinished = (s: CourseState, steps: StepSpec[]) => steps.length > 0 && steps.every((st) => s.passed.includes(st.id));
