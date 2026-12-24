// `const rt = useRoutineText()` then `rt('Start')`: the Amritvela routine's words in the app language
// (src/amritvela/routineStrings.ts). English unless feat_chrome_i18n is on and Punjabi or Hindi is the app language.
import { useCallback } from 'react';
import { useContent } from '@/content';
import { useAppLang } from '@/onboarding/store';
import { ARDAS, NITNEM } from '@/data/nitnem';
import { routineText } from './routineStrings';
import type { Step } from './routine';
import { baniIn } from '@/nitnem/baniIn';

export type RoutineT = (en: string, values?: Record<string, string | number>) => string;

export function useRoutineText(): RoutineT {
  const { on } = useContent();
  const lang = useAppLang();
  const enabled = on('chrome_i18n');
  return useCallback((en: string, values?: Record<string, string | number>) => routineText(lang, en, values, enabled), [lang, enabled]);
}

// A step's name in the app language: a bani is named as BaniDB writes it in Punjabi and in Hindi, as on the Nitnem tab.
export function useStepName() {
  const { on } = useContent();
  const app = useAppLang();
  const lang = on('chrome_i18n') ? app : 'en';
  const rt = useRoutineText();
  return useCallback((s: Step | undefined) => {
    if (!s) return '';
    if (s.kind === 'simran') return rt('Simran {n} min', { n: s.minutes });
    const b = [...NITNEM, ARDAS].find((x) => x.id === s.id);
    if (!b) return '';
    return baniIn(lang, b.id, b.title);
  }, [lang, rt]);
}
