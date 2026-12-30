// The name of a saved page, Vaar or shabad of the Granths in the app language: the source's own name and the words the
// Granth reader uses for it. It stood in English on Punjabi and Hindi pages. The few words stand here, not read from
// src/sources/strings.ts, whose whole table would come into the start of the website with Saved (the test compares them).
import { KABIT, lastPlace, PAGES, savedTitle, SOURCES, type Target } from '../sources/logic.ts';

const W = {
  pa: { vaar: 'ਵਾਰ', page: 'ਪੰਨਾ', pauri: 'ਪਉੜੀ', shabad: 'ਸ਼ਬਦ', section: 'ਭਾਗ' },
  hi: { vaar: 'वार', page: 'पृष्ठ', pauri: 'पउड़ी', shabad: 'शबद', section: 'भाग' },
};
export function granthTitle(t: Target, lang: string, bani?: string): string {
  if ((lang !== 'pa' && lang !== 'hi') || t.kind === 'bani') return savedTitle(t, bani);
  const w = W[lang];
  if (t.kind === 'keertan') return `${SOURCES.A[lang]}, ${w.shabad} ${t.n}`;
  if (t.kind === 'shabad') { // as in English: a Kabit by its own book, a text of Bhai Nand Lal Ji or a Rehitnama by its section
    const p = t.src === 'B' ? null : lastPlace({ target: t });
    return `${(t.src === 'B' ? KABIT : SOURCES[t.src])[lang]}, ${p && 'section' in p ? `${w.section} ${p.section}` : `${w.shabad} ${t.n}`}`;
  }
  return `${SOURCES[t.src][lang]}, ${w[PAGES[t.src]?.unit ?? 'page']} ${t.n}`;
}
