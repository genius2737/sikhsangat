// useFavWords() and useNitnemWords(): the words of Saved and its folders (S in ./strings.ts) and of my Nitnem recordings (N in ./nitnemStrings.ts) in Punjabi
// (Gurmukhi) and Hindi, one for one (./translations.ts). English unless
// feat_chrome_i18n is on and the app language is Punjabi or Hindi.
// EVERY line below is a NEW DRAFT (24 Dec 2026) that has NOT been read by a native speaker; they are listed in
// docs/NATIVE-READER-LIST.md. Folder names a person typed, bani titles and ragi names are put in as they are.
import { useChromeLang } from '@/chrome/useChrome';
import { S } from './strings';
import { N } from './nitnemStrings';
import { favWords, nitnemWords } from '@/words/words';

export type FavWords = typeof S;
export type NitnemWords = typeof N;
export function useFavWords(): FavWords {
  return favWords(useChromeLang()) ?? S;
}
export function useNitnemWords(): NitnemWords {
  return nitnemWords(useChromeLang()) ?? N;
}
