// Which words a Learn Harmonium lesson line shows in Punjabi or Hindi. For a row of the lists (a lesson, an exercise, a
// practice melody) the owner's own Punjabi or Hindi from the dashboard always comes first (titlePa, titleHi and the
// like); then the app's draft for that exact English line (./lessonStrings.ts); else the English line, whole. So a line
// the owner has changed in English never shows the old meaning, and rows from an older server (English only) still work.
// Pure (no React), tested in lessonText.test.mjs.
import type { Lang } from '../onboarding/logic';
import type { Lesson, Piece } from './logic';
import { LESSON_TEXT } from './lessonStrings.ts';
import { sayWord } from '../words/own.ts';

const own = (text: string) => (Object.hasOwn(LESSON_TEXT, text) ? LESSON_TEXT[text] : null);
/** One line of a lesson in `lang`: its draft, or the English line itself when there is none. */
export const lessonLine = (lang: Lang, en: string): string => sayWord(lang, en, (l, s) => own(s)?.[l as 'pa' | 'hi'] ?? s);
export const rowTitle = (lang: Lang, r: Pick<Lesson | Piece, 'title' | 'own'>) => (lang !== 'en' && r.own?.[lang]?.title) || lessonLine(lang, r.title);
export const rowAbout = (lang: Lang, r: Pick<Piece, 'about' | 'own'>) => (lang !== 'en' && r.own?.[lang]?.about) || lessonLine(lang, r.about);
export const rowGoal = (lang: Lang, r: Pick<Lesson, 'goal' | 'own'>) => (lang !== 'en' && r.own?.[lang]?.goal) || lessonLine(lang, r.goal);
export const rowBody = (lang: Lang, r: Pick<Lesson, 'body' | 'own'>): string[] => {
  const mine = lang !== 'en' ? r.own?.[lang]?.body : undefined;
  return mine?.length ? mine : r.body.map((p) => lessonLine(lang, p));
};
/** A hint made in code with the step's own hint after it ("That was a clap. This beat is a wave. Beat 4 is the wave."): the
 *  first part is said by `say` (the coach's sentences), the step's own hint by the lesson table. */
export function hintLine(lang: Lang, hints: readonly string[], text: string, say: (s: string) => string): string {
  if (lang === 'en' || !text) return text;
  const h = hints.find((x) => text === x || text.endsWith(` ${x}`));
  if (!h) return say(text);
  const before = text.slice(0, text.length - h.length).trim();
  return [before ? say(before) : '', lessonLine(lang, h)].filter(Boolean).join(' ');
}
