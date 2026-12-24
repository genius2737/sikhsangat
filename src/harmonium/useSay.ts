// The sentences Learn Harmonium puts together in code (the coach, the hints, the teacher guide, a score) in the app
// language. The tutor's own table of sentences (./tutor/say.ts) is asked first, then src/chrome/pageStrings.ts.
// A sentence neither knows stays in English, whole.
import { useCallback } from 'react';
import { saidIn, surIn } from '@/chrome/said';
import { useChromeLang } from '@/chrome/useChrome';
import { sayTutor } from './tutor/say';

export function useHarmSay() {
  const lang = useChromeLang();
  return useCallback((text: string) => {
    const said = sayTutor(lang, text);
    return said !== text ? said : saidIn(lang, text, 'harm');
  }, [lang]);
}
/** `const sur = useSur()` then `sur('komal Re, high Sa')`: note names in Punjabi and Hindi letters. */
export function useSur() {
  const lang = useChromeLang();
  return useCallback((names: string) => surIn(lang, names), [lang]);
}
