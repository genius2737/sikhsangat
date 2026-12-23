// `const S = useAccountWords();` in app/account.tsx: English unless feat_chrome_i18n is on and the app language is Punjabi
// or Hindi (lines in ./translated.ts).
import { useChromeLang } from '@/chrome/useChrome';
import { accountWords, type AccountWords } from './translated';

export function useAccountWords(): AccountWords {
  return accountWords(useChromeLang());
}
