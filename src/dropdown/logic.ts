// The shared drop-down box (src/dropdown/Dropdown.tsx): the pure parts. Run: npm run test:dropdown
export type Choice<V extends string | number = string> = { value: V; label: string; detail?: string; keywords?: string };

export const ROW_HEIGHT = 44; // one row of the open list
// The row's height at `k` times the usual text size: from 1.3 it has room for two lines, so a long name is not cut (M61).
// Every row is the same height, so the list can still open at the chosen one.
export const rowHeight = (k: number) => (k < 1.3 ? ROW_HEIGHT : Math.ceil(50 * k) + 8);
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

// Where the open list goes: directly under the box when it fits, above it when there is clearly more room there.
export function placeList(box: { y: number; height: number }, windowHeight: number, rowsHeight: number, searchHeight: number, margin = 12) {
  const want = rowsHeight + searchHeight + 8;
  const below = windowHeight - (box.y + box.height) - margin;
  const above = box.y - margin;
  if (want <= below || below >= above) return { side: 'below' as const, top: box.y + box.height + 4, maxHeight: Math.max(ROW_HEIGHT * 3, Math.min(want, below - 4)) };
  const h = Math.max(ROW_HEIGHT * 3, Math.min(want, above - 4));
  return { side: 'above' as const, top: Math.max(margin, box.y - 4 - h), maxHeight: h };
}

// The label shown in the closed box.
export function shownLabel<V extends string | number>(choices: Choice<V>[], value: V | null | undefined, placeholder: string): string {
  const hit = choices.find((c) => c.value === value);
  return hit ? hit.label : placeholder;
}
