// The name of a saved page, Vaar or shabad of the Granths in the app language: the source's own name and the words the
// Granth reader uses for it (src/sources). It stood in English on Punjabi and Hindi pages.
import { PAGES, savedTitle, SOURCES, type Target } from '../sources/logic.ts';
import { S } from '../sources/strings.ts';

const SHABAD = { pa: 'ਸ਼ਬਦ', hi: 'शबद' };
export function granthTitle(t: Target, lang: string, bani?: string): string {
  if ((lang !== 'pa' && lang !== 'hi') || t.kind === 'bani') return savedTitle(t, bani);
  if (t.kind !== 'page') return `${SOURCES[t.kind === 'keertan' ? 'A' : t.src][lang]}, ${SHABAD[lang]} ${t.n}`;
  const w = S[lang];
  return `${SOURCES[t.src][lang]}, ${PAGES[t.src]?.unit !== 'vaar' ? w.pageN(t.n) : t.n === 0 ? w.opening : w.vaarN(t.n)}`;
}
