// The name of a saved page, Vaar or shabad of the Granths in the app language: the source's own name and the words the
// Granth reader uses for it. It stood in English on Punjabi and Hindi pages. The few words stand here, not read from
// src/sources/strings.ts, whose whole table would come into the start of the website with Saved (the test compares them).
import { PAGES, savedTitle, SOURCES, type Target } from '../sources/logic.ts';

const W = {
  pa: { vaar: 'ਵਾਰ', page: 'ਪੰਨਾ', opening: 'ਆਰੰਭਕ ਪੰਕਤੀਆਂ', shabad: 'ਸ਼ਬਦ' },
  hi: { vaar: 'वार', page: 'पृष्ठ', opening: 'आरंभिक पंक्तियाँ', shabad: 'शबद' },
};
export function granthTitle(t: Target, lang: string, bani?: string): string {
  if ((lang !== 'pa' && lang !== 'hi') || t.kind === 'bani') return savedTitle(t, bani);
  const w = W[lang];
  if (t.kind !== 'page') return `${SOURCES[t.kind === 'keertan' ? 'A' : t.src][lang]}, ${w.shabad} ${t.n}`;
  const vaar = PAGES[t.src]?.unit === 'vaar';
  return `${SOURCES[t.src][lang]}, ${vaar && t.n === 0 ? w.opening : `${vaar ? w.vaar : w.page} ${t.n}`}`;
}
