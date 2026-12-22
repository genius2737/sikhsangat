// `const h = useHarmText()` then `h('Days of practice')`: Learn Harmonium home's words in the app language (src/harmhome/strings.ts).
// English unless feat_chrome_i18n is on and Punjabi or Hindi is the app language, as for the main screens, and only while
// the Learn Harmonium home switch (feat_harm_home) is on, so with it off the screen reads exactly as before.
import { useCallback } from 'react';
import { useContent } from '@/content';
import { useAppLang } from '@/onboarding/store';
import { flagOn } from './logic';
import { harmText } from './strings';

export type HarmT = (en: string, values?: Record<string, string | number>) => string;

export function useHarmText(): HarmT {
  const { on, content } = useContent();
  const lang = useAppLang();
  const enabled = on('chrome_i18n') && flagOn(content.config, 'harm_home');
  return useCallback((en: string, values?: Record<string, string | number>) => harmText(lang, en, values, enabled), [lang, enabled]);
}
