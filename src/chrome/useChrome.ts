// `const ct = useChrome()` then `ct('Read now')`. English unless feat_chrome_i18n is on and the app language is Punjabi
// or Hindi (the one language chosen in the welcome tour or Settings).
import { useCallback } from 'react';
import { useContent } from '@/content';
import { useAppLang } from '@/onboarding/store';
import { chromeText } from './strings';

export function useChrome() {
  const { on } = useContent();
  const lang = useAppLang();
  const enabled = on('chrome_i18n');
  return useCallback((en: string, values?: Record<string, string | number>) => chromeText(lang, en, values, enabled), [lang, enabled]);
}
