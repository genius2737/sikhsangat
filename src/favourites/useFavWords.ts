// useFavWords() and useNitnemWords(): the words of Saved and its folders (S in ./strings.ts) and of my Nitnem recordings (N in ./nitnemStrings.ts) in Punjabi
// (Gurmukhi) and Hindi, one for one (./translations.ts). English unless
// feat_chrome_i18n is on and the app language is Punjabi or Hindi.
// EVERY line below is a NEW DRAFT (24 Dec 2026) that has NOT been read by a native speaker; they are listed in
// docs/NATIVE-READER-LIST.md. Folder names a person typed, bani titles and ragi names are put in as they are.
import { useChromeLang } from '@/chrome/useChrome';
import { S } from './strings';
import { N } from './nitnemStrings';
import { FAV_HI, FAV_PA, NITNEM_HI, NITNEM_PA } from './translations';

export type FavWords = typeof S;
export type NitnemWords = typeof N;
export function useFavWords(): FavWords {
  const lang = useChromeLang();
  return lang === 'pa' ? FAV_PA : lang === 'hi' ? FAV_HI : S;
}
export function useNitnemWords(): NitnemWords {
  const lang = useChromeLang();
  return lang === 'pa' ? NITNEM_PA : lang === 'hi' ? NITNEM_HI : N;
}
