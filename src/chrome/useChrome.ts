// `const ct = useChrome()` then `ct('Read now')`. English unless feat_chrome_i18n is on and the app language is Punjabi
// or Hindi (the one language chosen in the welcome tour or Settings).
import { useCallback, useMemo } from 'react';
import { useContent } from '@/content';
import { useAppLang } from '@/onboarding/store';
import { chromeText } from './strings';
import { headerTitle } from './headerTitles';
import { askedIn, meaningIn, saidIn, wordsIn, type Part } from './said';

// The language the words are in now: English while the switch is off. For dates and for words from other tables.
export function useChromeLang() {
  const { on } = useContent();
  const lang = useAppLang();
  return on('chrome_i18n') ? lang : 'en';
}
// Locale for dates: undefined keeps the phone's own, as before.
export const dateLocale = (lang: string) => (lang === 'en' ? undefined : `${lang}-IN`);

export function useChrome() {
  const { on } = useContent();
  const lang = useAppLang();
  const enabled = on('chrome_i18n');
  return useCallback((en: string, values?: Record<string, string | number>) => chromeText(lang, en, values, enabled), [lang, enabled]);
}

// `const say = useSaid()` then `say(feedback(age, true))`: a sentence made in code, in the app language (src/chrome/said.ts).
// `useSaid('learn')` also knows the lesson sentences of Learn Gurmukhi.
export function useSaid(part?: Part) {
  const lang = useChromeLang();
  return useCallback((text: string) => saidIn(lang, text, part), [lang, part]);
}

// Learn Gurmukhi (src/learn/lessonText.ts): `meaning('water')` what a word means; `answer('sassa')` a bubble that holds a meaning
// or a name; `clue(...)` the small line under a question (a meaning, a sound or a sign), each in the app language.
export function useLesson() {
  const lang = useChromeLang();
  return useMemo(() => {
    const meaning = (en: string) => meaningIn(lang, en);
    const over = (en: string, other: (s: string) => string) => { const m = meaning(en); return m !== en ? m : other(en); };
    return { meaning, answer: (s: string) => over(s, (x) => askedIn(lang, x)), clue: (s: string) => over(s, (x) => saidIn(lang, x, 'learn')) };
  }, [lang]);
}

// `const T = useWords(TEXT)`: a screen's own table of words (sentence makers too) in the app language.
export function useWords<T>(words: T): T {
  const lang = useChromeLang();
  return useMemo(() => wordsIn(lang, words), [lang, words]);
}

// `const tr = useHeaderTitle()` then `title: tr('Search')`: a screen name in the top bar (src/chrome/headerTitles.ts).
// English unless feat_chrome_i18n and feat_header_i18n (off by default) are both on and the app language is Punjabi or Hindi.
export function useHeaderTitle() {
  const { on } = useContent();
  const lang = useAppLang();
  const chromeOn = on('chrome_i18n');
  const headerOn = on('header_i18n');
  return useCallback((en: string) => headerTitle(lang, en, chromeOn, headerOn), [lang, chromeOn, headerOn]);
}
