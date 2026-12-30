// Speak Punjabi (feat_speak): short daily lessons that get a person to talk, on the phone, with no account and no paid
// service. Pure rules, no React, so Node tests run them (src/learn/speak.test.mjs). The lines themselves are a dashboard
// list (Learn: speaking lines, starter copy src/data/seed/speak_lines.json); every one of them waits for a Punjabi speaker.
//
// One lesson: hear a line and say it, say it again from its meaning alone, change one word, then a short talk. The person
// marks how it went; nothing here judges a voice. Lines that were hard come back first, the others after 1 to 30 days.
// No Gurbani and no sacred name is ever a speaking line: speakRows() leaves out whatever src/learn/sacred.ts names.
import { addDays } from './logic.ts';
import { isGurbani, mayVoice } from './sacred.ts';

export type SpeakPart = 'line' | 'change' | 'they say' | 'you say';
export type SpeakRow = {
  id: string; lesson: string; part: SpeakPart; gurmukhi: string; gurmukhiWoman?: string; roman: string; romanWoman?: string;
  hindi: string; english: string; review?: string;
};
export type Who = 'man' | 'woman';

// The lessons, in order. `title` and `place` are looked up in the app language (src/chrome/learnArea.ts).
export const SPEAK_LESSONS = [
  { id: 'meet', title: 'Meet someone', place: 'You meet a person for the first time.' },
  { id: 'live', title: 'Where I live', place: 'Someone asks about your home and your city.' },
  { id: 'again', title: 'When I do not understand', place: 'Someone speaks too fast. Ask them to help you.' },
  { id: 'family', title: 'My family', place: 'A relative asks how everyone is.' },
  { id: 'tea', title: "Tea at someone's home", place: 'You visit a home and are offered tea.' },
  { id: 'shop', title: 'At the shop', place: 'You buy vegetables and ask the price.' },
  { id: 'way', title: 'Finding the way', place: 'You ask a person on the road for the way.' },
  { id: 'phone', title: 'On the phone', place: 'You call a friend before you visit.' },
  { id: 'day', title: 'About my day', place: 'You tell someone about your day.' },
  { id: 'invite', title: 'Inviting someone', place: 'You are invited home for the evening.' },
] as const;
export type LessonId = (typeof SPEAK_LESSONS)[number]['id'];
export const lessonIndex = (id: string | undefined) => SPEAK_LESSONS.findIndex((l) => l.id === id);

const PARTS: SpeakPart[] = ['line', 'change', 'they say', 'you say'];
const text = (v: unknown) => (typeof v === 'string' ? v.normalize('NFC').trim() : '');

/** The list as the app uses it: whole rows only, of a lesson that exists, and never Gurbani or a sacred name. */
export function speakRows(raw: unknown): SpeakRow[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: SpeakRow[] = [];
  for (const r of raw) {
    const row = { id: text(r?.id), lesson: text(r?.lesson), part: text(r?.part) as SpeakPart, gurmukhi: text(r?.gurmukhi), gurmukhiWoman: text(r?.gurmukhiWoman), roman: text(r?.roman), romanWoman: text(r?.romanWoman), hindi: text(r?.hindi), english: text(r?.english), review: text(r?.review) };
    if (!row.id || seen.has(row.id) || lessonIndex(row.lesson) < 0 || !PARTS.includes(row.part) || !row.gurmukhi || !row.roman || !row.english) continue;
    if ([row.gurmukhi, row.gurmukhiWoman].some((g) => g && (isGurbani(g) || !mayVoice(g)))) continue;
    seen.add(row.id);
    out.push(row);
  }
  return out;
}

/** What this learner says: the woman's form where a line has one. */
export const formOf = (r: SpeakRow, who: Who): { gurmukhi: string; roman: string } =>
  who === 'woman' && r.gurmukhiWoman && r.part !== 'they say' ? { gurmukhi: r.gurmukhiWoman, roman: r.romanWoman || r.roman } : { gurmukhi: r.gurmukhi, roman: r.roman };

// ---------- the cards of a lesson ----------
export type Card =
  | { kind: 'say'; row: SpeakRow } // hear it, say it
  | { kind: 'recall'; row: SpeakRow } // only the meaning; say it, then look
  | { kind: 'change'; row: SpeakRow; from: SpeakRow | null } // the same sentence with one word changed
  | { kind: 'talk'; turns: SpeakRow[] }; // a short conversation

/** Two new lines, then the same two from memory, and so on; then the changed sentences and the talk. A person who already
 *  understands Punjabi skips the first part and answers at once. */
export function lessonCards(rows: SpeakRow[], lesson: string, understands: boolean): Card[] {
  const mine = rows.filter((r) => r.lesson === lesson);
  const lines = mine.filter((r) => r.part === 'line');
  const cards: Card[] = [];
  for (let i = 0; i < lines.length; i += 2) {
    const two = lines.slice(i, i + 2);
    if (!understands) for (const row of two) cards.push({ kind: 'say', row });
    for (const row of two) cards.push({ kind: 'recall', row });
  }
  for (const row of mine.filter((r) => r.part === 'change')) cards.push({ kind: 'change', row, from: closest(lines, row) });
  const turns = mine.filter((r) => r.part === 'they say' || r.part === 'you say');
  if (turns.some((r) => r.part === 'you say')) cards.push({ kind: 'talk', turns });
  return cards;
}
// The line a changed sentence was made from: the one that shares the most words with it.
function closest(lines: SpeakRow[], row: SpeakRow): SpeakRow | null {
  const words = new Set(row.gurmukhi.split(/\s+/));
  let best: SpeakRow | null = null, most = 0;
  for (const l of lines) {
    const n = l.gurmukhi.split(/\s+/).filter((w) => words.has(w)).length;
    if (n > most) { most = n; best = l; }
  }
  return best;
}

// ---------- what is kept, on this phone only ----------
export type Mark = 'easy' | 'nearly' | 'hard';
export type SpeakState = {
  who: Who | null; understands: boolean;
  done: string[]; // finished lessons
  at: Record<string, number>; // the card reached in a lesson that was left in the middle
  lines: Record<string, { box: number; due: string }>;
  days: string[]; // days with a finished lesson or review
};
export const EMPTY_SPEAK: SpeakState = { who: null, understands: false, done: [], at: {}, lines: {}, days: [] };
export const GAP_DAYS = [0, 1, 3, 7, 14, 30]; // days until a line in box n comes back
export const REVIEW_SIZE = 8;
const DAY = /^\d{4}-\d{2}-\d{2}$/;

export function parseSpeak(raw: string | null): SpeakState {
  try {
    const v = JSON.parse(raw ?? '');
    if (!v || typeof v !== 'object') return EMPTY_SPEAK;
    const lines: SpeakState['lines'] = {};
    for (const [id, l] of Object.entries((v.lines ?? {}) as Record<string, any>)) if (Number.isInteger(l?.box) && l.box >= 0 && l.box < GAP_DAYS.length && DAY.test(l.due)) lines[id] = { box: l.box, due: l.due };
    const at: SpeakState['at'] = {};
    for (const [id, n] of Object.entries(v.at ?? {})) if (lessonIndex(id) >= 0 && Number.isInteger(n) && (n as number) > 0) at[id] = n as number;
    return {
      who: v.who === 'man' || v.who === 'woman' ? v.who : null, understands: v.understands === true, at, lines,
      done: Array.isArray(v.done) ? SPEAK_LESSONS.map((l) => l.id as string).filter((id) => v.done.includes(id)) : [],
      days: Array.isArray(v.days) ? [...new Set<string>(v.days.filter((d: unknown) => typeof d === 'string' && DAY.test(d)))].sort().slice(-400) : [],
    };
  } catch { return EMPTY_SPEAK; }
}

/** A person who understands Punjabi gets shorter lessons, so a place kept in the middle of one would be another card. */
export const setUnderstands = (s: SpeakState, understands: boolean): SpeakState => (s.understands === understands ? s : { ...s, understands, at: {} });

/** How it went, in the learner's own judgement. Easy: later. Nearly: tomorrow. Hard: again today. */
export function markLine(s: SpeakState, id: string, mark: Mark, today: string): SpeakState {
  const box = mark === 'hard' ? 0 : mark === 'nearly' ? 1 : Math.min(GAP_DAYS.length - 1, (s.lines[id]?.box ?? 0) + 1);
  return { ...s, lines: { ...s.lines, [id]: { box, due: addDays(today, GAP_DAYS[box]) } } };
}
export const reachCard = (s: SpeakState, lesson: string, card: number): SpeakState => ({ ...s, at: { ...s.at, [lesson]: card } });
export function finishLesson(s: SpeakState, lesson: string, today: string): SpeakState {
  const { [lesson]: _left, ...at } = s.at;
  return practised({ ...s, at, done: s.done.includes(lesson) || lessonIndex(lesson) < 0 ? s.done : [...s.done, lesson] }, today);
}
export const practised = (s: SpeakState, today: string): SpeakState => (s.days.includes(today) ? s : { ...s, days: [...s.days, today] });

/** The lines to say again now, the hardest first. */
export function dueLines(rows: SpeakRow[], s: SpeakState, today: string): SpeakRow[] {
  return rows.filter((r) => r.part === 'line' && s.lines[r.id] && s.lines[r.id].due <= today)
    .sort((a, b) => s.lines[a.id].box - s.lines[b.id].box || (s.lines[a.id].due < s.lines[b.id].due ? -1 : s.lines[a.id].due > s.lines[b.id].due ? 1 : 0));
}
/** The lesson to do next: the first unfinished one, or the first of all once every one is done. */
export const nextLesson = (s: SpeakState): number => Math.max(0, SPEAK_LESSONS.findIndex((l) => !s.done.includes(l.id)));
