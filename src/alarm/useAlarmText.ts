// `const at = useAlarmText()` then `at('Days')`: the Gurbani alarm's words in the app language (src/alarm/strings.ts).
// English unless feat_chrome_i18n is on and Punjabi or Hindi is the app language, as for the main screens.
import { useCallback } from 'react';
import { useContent } from '@/content';
import { useAppLang } from '@/onboarding/store';
import { alarmText } from '@/words/words';

export type AlarmT = (en: string, values?: Record<string, string | number>) => string;

export function useAlarmText(): AlarmT {
  const { on } = useContent();
  const lang = useAppLang();
  const enabled = on('chrome_i18n');
  return useCallback((en: string, values?: Record<string, string | number>) => alarmText(lang, en, values, enabled), [lang, enabled]);
}
