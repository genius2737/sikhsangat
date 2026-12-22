// `const ct = useCourseText()` then `ct('Today')`: the 30-day course's words in the app language (src/harmcourse/strings.ts).
// English unless feat_chrome_i18n is on and Punjabi or Hindi is the app language, as for the main screens.
// `lang` and `enabled` are also returned so the lesson text (days.ts) follows the same rule.
import { useCallback } from 'react';
import { useContent } from '@/content';
import { useAppLang } from '@/onboarding/store';
import { courseText } from './strings';

export type CourseT = (en: string, values?: Record<string, string | number>) => string;

export function useCourseText(): { ct: CourseT; lang: 'en' | 'pa' | 'hi'; enabled: boolean } {
  const { on } = useContent();
  const lang = useAppLang();
  const enabled = on('chrome_i18n');
  const ct = useCallback((en: string, values?: Record<string, string | number>) => courseText(lang, en, values, enabled), [lang, enabled]);
  return { ct, lang, enabled };
}
