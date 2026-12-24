// `const { S, lang } = usePothiWords()`: the words of the Pothi screens in the app language (./strings.ts, and its drafts in
// ./translations.ts). English unless feat_chrome_i18n is on and the app language is Punjabi or Hindi, as on every other screen.
import { useChromeLang } from '@/chrome/useChrome';
import type { Lang } from '@/onboarding/logic';
import { FAV_ID, type GutkaList } from './logic';
import { pothiWords, type PothiWords } from './translations';

export function usePothiWords(): { S: PothiWords; lang: Lang } {
  const lang = useChromeLang();
  return { S: pothiWords(lang), lang };
}

// The first list is the app's own Saved shabads: its name is a word of the app. Every other name is the person's own.
export const listName = (l: GutkaList, S: PothiWords) => (l.id === FAV_ID ? S.favourites : l.name);
// In English some headings carry their Punjabi beside them; in Punjabi and Hindi the heading is in that language alone.
export const beside = (lang: Lang, words: string, punjabi: string) => (lang === 'en' ? `${words} · ${punjabi}` : words);
