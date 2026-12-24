// `const S = useAccountWords();` in app/account.tsx: English unless feat_chrome_i18n is on and the app language is Punjabi
// or Hindi (lines in ./translated.ts).
import { useChromeLang } from '@/chrome/useChrome';
import type { Lang } from '@/onboarding/logic';
import * as words from '@/words/words';
import { S } from './strings';
import { when } from './logic';

export type AccountWords = typeof S;
export const accountWords = (lang: Lang): AccountWords => words.accountWords(lang) ?? S;
export const whenIn = (ts: number, lang: Lang): string => words.whenIn(ts, lang) ?? when(ts);

export function useAccountWords(): AccountWords {
  return accountWords(useChromeLang());
}
