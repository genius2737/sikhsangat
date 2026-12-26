// The steps of a course, grouped into short units for the learning homes: a person sees a handful of rows, and only the
// unit they are in stands open. Pure, so src/learn/units.test.mjs can check it. No step is left out and none moves.
import type { StepKind } from '../data/course';

export type Unit = { key: string; title: string; from: number; steps: number[]; done: number; total: number };

/** Steps that stand next to each other and share a name are one unit. `isDone` says which steps are finished. */
export function unitsOf<T>(steps: T[], nameOf: (s: T) => string, isDone: (s: T) => boolean): Unit[] {
  const out: Unit[] = [];
  steps.forEach((s, i) => {
    const title = nameOf(s), last = out[out.length - 1];
    const u = last && last.title === title ? last : { key: `${i}:${title}`, title, from: i, steps: [], done: 0, total: 0 };
    if (u !== last) out.push(u);
    u.steps.push(i); u.total++;
    if (isDone(s)) u.done++;
  });
  return out;
}

/** The unit that holds step `index`; the last one when the index runs past the end. */
export const unitAt = (units: Unit[], index: number): number => {
  const i = units.findIndex((u) => u.steps.includes(index));
  return i < 0 ? Math.max(0, units.length - 1) : i;
};

// The parts of the Gurmukhi course, in plain words, for the Learn home and the page with all the steps.
export const COURSE_PART: Record<StepKind, string> = {
  intro: 'Start here', letters: 'The 35 letters', vowel: 'Vowel signs (lagan matra)', sign: 'More signs', joining: 'Reading words', words: 'Reading words', gurbani: 'Gurbani', moolmantar: 'Gurbani',
};
