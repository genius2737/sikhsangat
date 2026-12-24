// `const h = useHarmText()` then `h('Days of practice')`: Learn Harmonium home's words in the app language (src/harmhome/strings.ts).
// English unless feat_chrome_i18n is on and Punjabi or Hindi is the app language, as for the main screens. The home screen
// itself shows with feat_harm_home off too, so its words do not wait for that switch (H22); the switch only adds the panels.
import { useCallback } from 'react';
import { useContent } from '@/content';
import { useAppLang } from '@/onboarding/store';
import { harmText } from './strings';

export type HarmT = (en: string, values?: Record<string, string | number>) => string;

export function useHarmText(): HarmT {
  const { on } = useContent();
  const lang = useAppLang();
  const enabled = on('chrome_i18n');
  return useCallback((en: string, values?: Record<string, string | number>) => harmText(lang, en, values, enabled), [lang, enabled]);
}
