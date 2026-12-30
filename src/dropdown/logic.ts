// The shared drop-down box (src/dropdown/Dropdown.tsx): the pure parts. Run: npm run test:dropdown
export type Choice<V extends string | number = string> = { value: V; label: string; detail?: string; keywords?: string };

export const ROW_HEIGHT = 44; // one row of the open list
// The row's height at `k` times the usual text size: from 1.3 it has room for two lines, so a long name is not cut (M61).
// Every row is the same height, so the list can still open at the chosen one.
export const rowHeight = (k: number) => (k < 1.3 ? ROW_HEIGHT : Math.ceil(50 * k) + 8);
// How wide a row's words come out, about: vowel signs over and under a letter take no room of their own.
const chars = (s: string) => s.normalize('NFC').replace(/[\p{Mn}\u200c\u200d]/gu, '').length;
const wide = (s: string, k: number) => chars(s) * 8.5 * k;
const ROW_REST = 14 * 2 + 8 + 20; // the row's sides, the gap and the mark of the current choice
type Row = { label: string; detail?: string };
const need = (c: Row, k: number) => ROW_REST + wide(c.label, k) + (c.detail ? 8 + wide(c.detail, k) : 0);
// The open list is as wide as its box, or wider when its words need it (a small box in half a row of the page), up to the window.
const WIDEST = 420;
export const listWidth = (box: number, window: number, k: number, list: readonly Row[], least = 240) =>
  Math.min(window - 24, Math.max(box, least, Math.min(WIDEST, Math.ceil(list.reduce((m, c) => Math.max(m, need(c, k)), 0)))));
// A list with a name that still does not fit (a Shaheedi day, a ragi with his whole Jatha) gets two lines a row at any text size.
// A detail beside the name takes at most 40% of the row (Dropdown.tsx).
export const twoLines = (k: number, list: readonly Row[], width: number) => k >= 1.3 || list.some((c) => {
  const room = width - ROW_REST;
  if (!c.detail) return wide(c.label, k) > room;
  const beside = Math.min(wide(c.detail, k), width * 0.4);
  return wide(c.detail, k) > width * 0.4 || wide(c.label, k) > room - 8 - beside;
});
export const SEARCH_ABOVE = 8; // more choices than this get a search box
export const DROPDOWN_ABOVE = 6; // a screen showing more choices than this uses the drop-down

export const needsDropdown = (count: number) => count > DROPDOWN_ABOVE;
export const needsSearch = (count: number) => count > SEARCH_ABOVE;

const fold = (s: string) => s.normalize('NFC').toLowerCase();

// Every word typed must be found in the label, its detail or its search words.
export function filterChoices<V extends string | number>(choices: Choice<V>[], query: string): Choice<V>[] {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (!words.length) return choices;
  return choices.filter((c) => {
    const hay = fold(`${c.label} ${c.detail ?? ''} ${c.keywords ?? ''}`);
    return words.every((w) => hay.includes(w));
  });
}

// Arrow keys, Home, End and the page keys over `count` rows; -1 means no row is lit yet.
export function moveLit(lit: number, key: string, count: number): number {
  if (count <= 0) return -1;
  if (key === 'ArrowDown') return lit < 0 ? 0 : Math.min(count - 1, lit + 1);
  if (key === 'ArrowUp') return lit <= 0 ? 0 : lit - 1;
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  if (key === 'PageDown') return Math.min(count - 1, (lit < 0 ? 0 : lit) + 6);
  if (key === 'PageUp') return Math.max(0, (lit < 0 ? 0 : lit) - 6);
  return lit;
}

// Where the open list goes: directly under the box when it fits, above it when there is clearly more room there. It is never
// taller than the window (`windowHeight`: what can be seen, less a keyboard); its rows scroll inside it. With too little room on
// both sides for a few rows (a short window, a keyboard open) it lies over the box instead of past the window's edge.
export function placeList(box: { y: number; height: number }, windowHeight: number, rowsHeight: number, searchHeight: number, margin = 12) {
  const want = rowsHeight + searchHeight + 8;
  const below = windowHeight - (box.y + box.height) - margin - 4;
  const above = box.y - margin - 4;
  const side = want <= below || below >= above ? ('below' as const) : ('above' as const);
  const least = Math.min(want, searchHeight + ROW_HEIGHT * 3);
  const h = Math.min(Math.max(least, Math.min(want, side === 'below' ? below : above)), windowHeight - 2 * margin);
  const top = side === 'below' ? box.y + box.height + 4 : box.y - 4 - h;
  return { side, top: Math.max(margin, Math.min(top, windowHeight - margin - h)), maxHeight: h };
}

// The label shown in the closed box.
export function shownLabel<V extends string | number>(choices: Choice<V>[], value: V | null | undefined, placeholder: string): string {
  const hit = choices.find((c) => c.value === value);
  return hit ? hit.label : placeholder;
}

// Up to so many rows the open list is drawn whole at once. A longer one starts at the current choice, but never below the row from
// which its box is still full.
export const WHOLE = 40;
export const startRow = (at: number, count: number, box: number, row: number) => Math.max(0, Math.min(at, count - Math.ceil(box / Math.max(1, row)) - 1));
