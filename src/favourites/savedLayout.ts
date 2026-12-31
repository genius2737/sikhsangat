// Saved screen layout (feat_design_saved, off by default): a summary card with the count of each kind, filter pills
// (All, then one per kind that has items, then Saved quotes when there are any) and a heading with its own icon and
// count over each section. Pure: no React, so it is tested in savedLayout.test.mjs. Draws only what the person saved.

export const SAVED_DESIGN_FLAG = 'design_saved';

import type { IconName } from '@/art/Icon';

// The icon by each section heading. Only names that already have a drawing in src/art/glyphs.ts.
export const SECTION_ICON: Record<string, IconName> = {
  bani: 'book-outline',
  hukamnama: 'sunny-outline',
  ang: 'book',
  shabad: 'musical-notes-outline',
  sakhi: 'book-outline',
  name: 'heart-outline',
  src: 'albums-outline',
  rakhya: 'heart-outline',
  rec: 'musical-notes-outline',
  track: 'musical-notes-outline',
  video: 'play-circle-outline',
  radio: 'radio-outline',
  other: 'heart-outline',
};

export const QUOTES = 'quotes';
export type Pick = 'all' | string;
export type Section<T> = { kind: string; label: string; list: T[] };

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

// "12 saved items" with the kinds in screen order: "Nitnem 3 · Hukamnama 2 · Saved quotes 1".
export function summary(sections: Section<unknown>[], quotes: number): { headline: string; parts: string } {
  const n = sections.reduce((a, s) => a + s.list.length, 0) + quotes;
  const parts = sections.map((s) => `${s.label} ${s.list.length}`);
  if (quotes) parts.push(`Saved quotes ${quotes}`);
  return { headline: plural(n, 'saved item', 'saved items'), parts: parts.join(' · ') };
}

// The filter pills. None when there is only one kind on the screen: a single pill would filter nothing.
export function pills(sections: Section<unknown>[], quotes: number): { id: Pick; label: string; count: number }[] {
  const kinds = sections.map((s) => ({ id: s.kind, label: s.label, count: s.list.length }));
  if (quotes) kinds.push({ id: QUOTES, label: 'Saved quotes', count: quotes });
  if (kinds.length < 2) return [];
  const all = kinds.reduce((a, k) => a + k.count, 0);
  return [{ id: 'all', label: 'All', count: all }, ...kinds];
}

// A pick that no longer has a pill (its last item was removed) falls back to All.
export function currentPick(pick: Pick, sections: Section<unknown>[], quotes: number): Pick {
  const ids = pills(sections, quotes).map((p) => p.id);
  return ids.includes(pick) ? pick : 'all';
}

export function shownSections<T>(sections: Section<T>[], pick: Pick): Section<T>[] {
  if (pick === 'all') return sections;
  return sections.filter((s) => s.kind === pick);
}

export function quotesShown(pick: Pick): boolean {
  return pick === 'all' || pick === QUOTES;
}
