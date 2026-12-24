// The sentences Learn Harmonium puts together in code (the coach, the hints, the teacher guide, a score) in the app
// language. The tutor's own table of sentences (./tutor/say.ts) is asked first, then src/chrome/pageStrings.ts.
// A sentence neither knows stays in English, whole.
import { useCallback } from 'react';
import { saidIn, surIn } from '@/chrome/said';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { keyName } from './logic';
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
// The words the names below are put together from; each is in src/harmonium/screenStrings.ts.
const OCTAVES: Record<string, string> = { low: 'low octave', middle: 'middle octave', high: 'high octave', top: 'top octave' };
/** A Western pitch as a screen reader says it, "C sharp 4": the letter stays, "sharp" is said in the app language. */
export function usePitch() {
  const ct = useChrome();
  return useCallback((spoken: string) => spoken.replace('sharp', ct('sharp')), [ct]);
}
/** The name of a key for a screen reader in the app language: "komal Re, middle octave, sounds D sharp 4" (keyName). */
export function useKeyName() {
  const lang = useChromeLang();
  const ct = useChrome();
  return useCallback((key: number, shift: number) => {
    const en = keyName(key, shift);
    const m = lang === 'en' ? null : /^(.+), (low|middle|high|top) octave, sounds (.+)$/.exec(en);
    return m ? ct('{note}, {octave}, sounds {pitch}', { note: surIn(lang, m[1]), octave: ct(OCTAVES[m[2]]), pitch: m[3].replace('sharp', ct('sharp')) }) : en;
  }, [lang, ct]);
}
