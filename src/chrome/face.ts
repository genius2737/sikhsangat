// Which typeface a name in the top bar or the tab bar takes. Pure: tested in Node (src/chrome/strings.test.mjs).
import type { Lang } from '@/onboarding/logic';

/** The face for words set in one style for every text (the tab bar's labels, a screen's header title), where typo()
 *  cannot look at each text. Mukta Mahee and Tiro Gurmukhi draw Gurmukhi and Latin but no Devanagari, so with Hindi
 *  chosen the words take the Hindi face of the same family (it draws Latin too, for a word still waiting for its Hindi). */
export const chromeFace = (lang: Lang, face: string, hindiFace: string) => (lang === 'hi' ? hindiFace : face);
