// A long recording comes in parts ("Asa Di War Part 1s", "Asa Ki Vaar Part 2", "Asa Di War Live 03"): on a bani's page the
// parts wait together under their ragi's name (src/paath/components.tsx). Plain helpers with no app imports, so Node can
// test them (src/paath/parts.test.mjs).
type Row = { id: string; title: string; artist: string; album: string };

const squash = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
// "Asa Di War Part 1s" is part 1 of "Asa Di War". A range ("Ashtpadi 1-8"), a named portion or a year is not a part number.
const PORTION = /\b(ashtpadi|astpadi|asatpadi|ashtapadi|pauri|pauris|pauree|salok|vol|volume)\b|\d\s*(-|–|to|of)\s*\d{1,3}\W*$/i;
const NUMBERED = /^(.*?\p{L}.*?)[\s\-–.:(]+(?:(?:part|pt)[\s\-.]*)?0*(\d{1,2})s?[\s).]*$/iu;
export function partOf(title: string): { base: string; n: number } | null {
  if (PORTION.test(title)) return null;
  const m = NUMBERED.exec(title.trim());
  const base = m?.[1].replace(/[\s\-–.:(]*\b(?:part|pt)$/i, '').replace(/[\s\-–.:(]+$/, '');
  return m && base ? { base, n: Number(m[2]) } : null;
}

// The part numbers of one album's recordings, or null when they are not the parts of one recording. Two files both named
// "1" are two different parts (the two sides of a tape: other lengths, other text), so their order in the album counts.
export function partNumbers(tracks: Row[]): number[] | null {
  if (tracks.length < 2) return null;
  const parts = tracks.map((t) => partOf(t.title));
  if (parts.some((p) => !p || squash(p.base) !== squash(parts[0]!.base))) return null;
  const ns = parts.map((p) => p!.n);
  return new Set(ns).size === ns.length ? ns : ns.map((_, i) => i + 1);
}

const albumKey = (t: Row) => `${squash(t.artist)}|${squash(t.album)}`;
function albums<T extends Row>(tracks: T[]): T[][] {
  const by = new Map<string, T[]>();
  for (const t of tracks) by.set(albumKey(t), [...(by.get(albumKey(t)) ?? []), t]);
  return [...by.values()];
}

// Two parts never carry the same title: "Asa Di War 1, 1, 2, 2" are "Asa Di War Part 1" to "Part 4", in the list, the
// player and the reader alike. Everything else keeps its title.
export function nameParts<T extends Row>(tracks: T[]): T[] {
  const names = new Map<string, string>();
  for (const set of albums(tracks)) {
    const ns = partNumbers(set);
    if (!ns || new Set(set.map((t) => squash(t.title))).size === set.length) continue;
    set.forEach((t, i) => names.set(t.id, `${partOf(t.title)!.base} Part ${ns[i]}`));
  }
  return names.size ? tracks.map((t) => (names.has(t.id) ? { ...t, title: names.get(t.id)! } : t)) : tracks;
}

// One ragi's recordings of a bani as his drop-down shows them, in order. `part`: its number, when the album is one recording
// in parts. `album`: named where he has more than one recording, so three readings of one bani can be told apart.
export type PartRow<T> = { track: T; part: number; album: string };
export function partRows<T extends Row>(tracks: T[]): { rows: PartRow<T>[]; parts: boolean } {
  const sets = albums(tracks), rows: PartRow<T>[] = [];
  for (const set of sets) {
    const ns = partNumbers(set);
    const order = set.map((track, i) => ({ track, part: ns ? ns[i] : 0, album: sets.length > 1 ? track.album : '' }));
    rows.push(...(ns ? order.sort((a, b) => a.part - b.part) : order));
  }
  return { rows, parts: sets.length === 1 && rows.every((r) => r.part > 0) };
}
