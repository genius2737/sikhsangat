// The one reading choice (./choice.ts) applied to the text on this screen: which letters and meanings show, in which
// order, and what was asked for but is not there. `lines` is null while the text is on its way.
import { useMemo } from 'react';
import { useContent } from '@/content';
import { useMeaningChoice } from '@/library/kirtanPrefs';
import { readerMeaningOrder, shownMeanings, type MeaningChoice } from '@/library/rowsLogic';
import { haveOf, missingFrom, shownLetters, type AidLine } from './choice';
import { useLetters } from './letters';

export function useReading(lines: readonly AidLine[] | null | undefined, own?: MeaningChoice) {
  const { on } = useContent();
  const letters = useLetters();
  const shared = useMeaningChoice();
  const choice = own ?? shared;
  const have = useMemo(() => haveOf(lines), [lines]);
  const missing = lines?.length ? missingFrom(choice, letters, have) : null;
  const shown = shownLetters(letters, have);
  return {
    choice,
    have,
    missing,
    letters: missing?.hindiLetters ? { ...shown, devanagari: true } : shown,
    meanings: shownMeanings(choice, have),
    order: readerMeaningOrder(on('meanings_punjabi')),
  };
}
