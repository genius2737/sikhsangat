// The calmer Gurus layout (feat_gurus_layout, off by default): what the cards on the Gurus list and a Guru's page show.
// Pure helpers, no React Native imports, so Node can test them. Every word shown comes from the Guru rows the owner
// keeps in the dashboard (or the bundled seed); nothing about the Gurus is written here. No picture of any Guru.
import { type Guru, type Tr, bornText, guruship, gurushipLabel, lifeYears, plain } from './logic.ts';
import { placeIn } from '../review/names.ts';

export const GURUS_LAYOUT_FLAG = 'gurus_layout';

const ORDINALS = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'];

// "The fifth Guru" for the fifth in the list; empty past the tenth or for a bad index.
export function ordinalLine(index: number): string {
  const w = Number.isInteger(index) ? ORDINALS[index] : undefined;
  return w ? `The ${w} Guru` : '';
}

// The line under a Guru's name on the list: "Guru 1606 – 1644", or the years of life when the guruship is unknown.
export function listLine(g: Guru, tr: Tr = plain): string {
  const p = guruship(g);
  if (p) return tr('Guru {n} – {m}', { n: p.start, m: p.end });
  return g.years;
}

// The whole row read aloud: number, name, guruship (or years) and essence, empty parts left out.
export function rowLabel(g: Guru, n: number, tr: Tr = plain): string {
  return [`${n}. ${g.name}`, listLine(g, tr), g.essence].filter(Boolean).join(', ');
}

export type GlanceFact = { key: 'born' | 'place' | 'guruship'; icon: 'calendar-outline' | 'location-outline' | 'time-outline'; label: string; value: string };

// The facts at a glance on a Guru's page, in reading order, each only when the row has it. The founder's guruship is
// labelled as such, as on the earlier page.
export function glanceFacts(g: Guru, index: number, tr: Tr = plain, lang = 'en'): GlanceFact[] {
  const facts: GlanceFact[] = [
    { key: 'born', icon: 'calendar-outline', label: 'Born', value: bornText(g.born, tr, lang) },
    { key: 'place', icon: 'location-outline', label: 'Place of birth', value: placeIn(tr, g.place) },
    { key: 'guruship', icon: 'time-outline', label: index === 0 ? 'Guru (founder)' : 'Guruship', value: gurushipLabel(g, tr) },
  ];
  return facts.filter((f) => f.value.trim() !== '');
}

// The overline and sub line at the top of a Guru's page: "The fifth Guru" and the years of life.
export function heroLines(g: Guru, index: number): { overline: string; years: string } {
  return { overline: ordinalLine(index), years: g.years };
}

// The key under the timeline on the list: shown only when at least one row draws a bar (born and passing known).
export function showsLifeBars(gurus: Guru[]): boolean {
  return gurus.some((g) => { const { born, died } = lifeYears(g); return born != null && died != null; });
}
