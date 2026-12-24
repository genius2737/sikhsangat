// The lesson words of Learn Harmonium in the app language (./lessonText.ts, ./lessonStrings.ts): English unless
// feat_chrome_i18n is on and Punjabi or Hindi is the app language, as for the main screens.
// Import it only from the Learn Harmonium pages and parts, which load as one part of their own.
import { useMemo } from 'react';
import { useChromeLang } from '@/chrome/useChrome';
import { chapterName } from '@/devnotes/logic';
import { useHideDevNotes } from '@/devnotes/useHideDevNotes';
import { hintLine, lessonLine, rowAbout, rowBody, rowGoal, rowTitle } from './lessonText';
import type { Lesson, Piece } from './logic';

export function useLesson() {
  const lang = useChromeLang();
  const hideDev = useHideDevNotes();
  return useMemo(() => ({
    /** A line of the course or the glossary. */
    line: (en: string) => lessonLine(lang, en),
    title: (r: Pick<Lesson | Piece, 'title' | 'own'>) => rowTitle(lang, r),
    about: (r: Pick<Piece, 'about' | 'own'>) => rowAbout(lang, r),
    goal: (r: Pick<Lesson, 'goal' | 'own'>) => rowGoal(lang, r),
    body: (r: Pick<Lesson, 'body' | 'own'>) => rowBody(lang, r),
    hint: (hints: readonly string[], text: string, say: (s: string) => string) => hintLine(lang, hints, text, say),
    /** "H11" as it is, or "Chapter 11" in the app language while developer notes are hidden. */
    chapterName: (code: string) => { const n = chapterName(code, hideDev); return n === code ? code : lessonLine(lang, 'Chapter {n}').replace('{n}', n.replace(/\D/g, '')); },
  }), [lang, hideDev]);
}
