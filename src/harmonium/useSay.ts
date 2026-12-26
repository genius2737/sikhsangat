// The sentences Learn Harmonium puts together in code (the coach, the hints, the teacher guide, a score) in the app
// language. The tutor's own table of sentences (./tutor/say.ts) is asked first, then src/chrome/pageStrings.ts.
// A sentence neither knows stays in English, whole.
import { useCallback } from 'react';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { saidIn, sayTutor, surIn } from '@/words/words';
import { fonts, typo } from '@/ui';
import { keyLabel, keyName, markWord, type Labels } from './logic';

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
/** What a drawn key shows, in the letters of the app language, so the key says the same as the lesson beside it ("ਕੋਮਲ ਰੇ"):
 *  keyLabel() with its name in those letters, and `mark`, its "komal" or "tivra". Western names (C4) stay as they are. */
export function useKeyLabel() {
  const sur = useSur();
  return useCallback((key: number, labels: Labels, shift: number) => {
    const l = keyLabel(key, labels, shift), mark = markWord(l), full = sur(mark ? `${mark} ${l.text}` : l.text);
    return { ...l, text: sur(l.text), mark: mark && full.slice(0, full.lastIndexOf(' ')) };
  }, [sur]);
}
/** The letters of a name on a key: Gurmukhi and Devanagari in their own fonts, with room for their signs. */
export const keyFace = (text: string, size: number) => (/^[\x20-\u024F\u266F\u266D]*$/.test(text) ? { fontFamily: fonts.bold, fontSize: size } : typo('bodyStrong', text, size));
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
