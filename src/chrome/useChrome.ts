// `const ct = useChrome()` then `ct('Read now')`. English unless feat_chrome_i18n is on and the app language is Punjabi
// or Hindi (the one language chosen in the welcome tour or Settings).
import { useCallback, useMemo } from 'react';
import { useContent } from '@/content';
import { useAppLang } from '@/onboarding/store';
import { askedIn, chromeText, headerTitle, meaningIn, saidIn, wordsIn } from '@/words/words';
import { ownVersion } from '@/words/own';
import { pageLocale } from './dates';
import type { Part } from './said';

// The language the words are in now: English while the switch is off. For dates and for words from other tables.
export function useChromeLang() {
  const { on } = useContent();
  const lang = useAppLang();
  return on('chrome_i18n') ? lang : 'en';
}
// Changes when the owner's words do (dashboard, App words): part of what the functions below depend on, so a screen that
// keeps finished text makes it again.
const useOwn = () => { useContent(); return ownVersion(); };
// Locale for dates: in English the phone's own way of writing them, unless the phone itself is in another language.
export const dateLocale = (lang: string) => pageLocale(lang);

export function useChrome() {
  const { on } = useContent();
  const lang = useAppLang();
  const enabled = on('chrome_i18n');
  const own = useOwn();
  return useCallback((en: string, values?: Record<string, string | number>) => chromeText(lang, en, values, enabled), [lang, enabled, own]);
}

// `const say = useSaid()` then `say(feedback(age, true))`: a sentence made in code, in the app language (src/chrome/said.ts).
// `useSaid('learn')` also knows the lesson sentences of Learn Gurmukhi.
export function useSaid(part?: Part) {
  const lang = useChromeLang();
  const own = useOwn();
  return useCallback((text: string) => saidIn(lang, text, part), [lang, part, own]);
}

// Learn Gurmukhi (src/learn/lessonText.ts): `meaning('water')` what a word means; `answer('sassa')` a bubble that holds a meaning
// or a name; `clue(...)` the small line under a question (a meaning, a sound or a sign), each in the app language.
export function useLesson() {
  const lang = useChromeLang();
  const own = useOwn();
  return useMemo(() => {
    const meaning = (en: string) => meaningIn(lang, en);
    const over = (en: string, other: (s: string) => string) => { const m = meaning(en); return m !== en ? m : other(en); };
    return { meaning, answer: (s: string) => over(s, (x) => askedIn(lang, x)), clue: (s: string) => over(s, (x) => saidIn(lang, x, 'learn')) };
  }, [lang, own]);
}

// `const T = useWords(TEXT)`: a screen's own table of words (sentence makers too) in the app language.
export function useWords<T>(words: T): T {
  const lang = useChromeLang();
  const own = useOwn();
  return useMemo(() => wordsIn(lang, words), [lang, words, own]);
}

// `const tr = useHeaderTitle()` then `title: tr('Search')`: a screen name in the top bar (src/chrome/headerTitles.ts).
// English unless feat_chrome_i18n and feat_header_i18n (off by default) are both on and the app language is Punjabi or Hindi.
export function useHeaderTitle() {
  const { on } = useContent();
  const lang = useAppLang();
  const chromeOn = on('chrome_i18n');
  const headerOn = on('header_i18n');
  const own = useOwn();
  return useCallback((en: string) => headerTitle(lang, en, chromeOn, headerOn), [lang, chromeOn, headerOn, own]);
}
