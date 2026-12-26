// The rules of the easy way through Learn Harmonium: the one short line a step opens with, what stands open on the home,
// and when a learner who keeps slipping is offered the notes again, slowly. Pure, so path.test.mjs can check them.
import type { CourseStep } from './course';

/** The line a step opens with, before anything is played. The recap says it well for most steps; where it would use a
 *  word not explained yet, or speak of something already played, the step has a `lead` of its own (./course.ts). */
export const leadLine = (s: Pick<CourseStep, 'lead' | 'recap'>): string => s.lead ?? s.recap;

/** A step without keys to press (how to sit, the bellows, clapping a taal) is learned from its words, so they stand open.
 *  On a step with keys the words wait behind "Read more" and the keys come first. */
export const wordsOpen = (s: Pick<CourseStep, 'tryIt'>): boolean => s.tryIt.kind !== 'keys';

/** The chapter that stands open on the home: the one the learner tapped, otherwise the one the next step is in. '' is
 *  a chapter tapped shut; once every step is done none opens by itself. */
export const openChapter = (picked: string | null, next: string, finished: boolean): string => picked ?? (finished ? '' : next);
/** Tapping a chapter opens it and shuts the other; tapping the open one shuts it. */
export const tapChapter = (open: string, code: string): string => (open === code ? '' : code);

/** After this many slips in one round the app offers to play the notes again, slowly. It never stops the round. */
export const SLOW_OFFER_AT = 4;
export const offerSlow = (slips: number, showMe: boolean, done: boolean): boolean => !done && !showMe && slips >= SLOW_OFFER_AT;

/** The next piece of the same list after this one: the first not played through yet, looking on from here and then from
 *  the top; null when every other piece has been played. */
export function nextPiece<T extends { id: string }>(list: T[], id: string, passed: (id: string) => boolean): T | null {
  const i = list.findIndex((p) => p.id === id);
  const rest = [...list.slice(i + 1), ...list.slice(0, Math.max(0, i))];
  return rest.find((p) => !passed(p.id)) ?? null;
}
