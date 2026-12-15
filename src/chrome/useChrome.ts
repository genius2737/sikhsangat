// `const ct = useChrome()` then `ct('Read now')`. English unless feat_chrome_i18n is on and the app language is Punjabi
// or Hindi (the one language chosen in the welcome tour or Settings).
import { useCallback } from 'react';
import { useContent } from '@/content';
import { useAppLang } from '@/onboarding/store';
import { chromeText } from './strings';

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
