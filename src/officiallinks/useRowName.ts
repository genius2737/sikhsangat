// `const nameOf = useRowName()` then `nameOf(title)`: a row of plain words and a bani's recording in the app language (./rowName.ts).
// `pageLang`: the language of a page that has its own choice (SikhNet Play, Kirtan library).
import { useCallback } from 'react';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { writtenDate } from '@/chrome/dates';
import { baniIn } from '@/nitnem/baniIn';
import { chromeText } from '@/words/words';
import type { Lang } from '@/onboarding/logic';
import { rowName } from './rowName';

export function useRowName(pageLang?: Lang) {
  const ct = useChrome(), app = useChromeLang(), lang = pageLang ?? app;
  return useCallback((title: string) => rowName(title, pageLang ? (en, v) => chromeText(pageLang, en, v) : ct, { bani: (id, en) => baniIn(lang, id, en), date: (d) => writtenDate(d, lang) }), [ct, lang, pageLang]);
}
