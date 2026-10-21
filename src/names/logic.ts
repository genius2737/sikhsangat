// Pure helpers for the Baby names screen. No React Native imports, so Node can test them.

export type Gender = 'M' | 'F' | 'U';
export type BabyName = { id: string; name: string; meaning: string; gender: Gender; gurmukhi: string; pronunciation: string };
export type GenderFilter = 'all' | Gender;
export type Section = { letter: string; names: BabyName[] };

export const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
// Shortlisted names live in the shared favourites list under this key.
export const favKey = (id: string) => `name:${id}`;
export const idFromFavKey = (key: string) => (key.startsWith('name:') ? key.slice(5) : null);

export const GENDER_FILTERS: { value: GenderFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'M', label: 'Boys' },
  { value: 'F', label: 'Girls' },
  { value: 'U', label: 'Unisex' },
];
export const genderLabel = (g: Gender) => (g === 'M' ? 'Boy' : g === 'F' ? 'Girl' : 'Unisex');

const str = (v: unknown) => (v == null ? '' : String(v).trim());

// Rows come from the admin dashboard (or the bundled seed). Rows without an id or name are skipped;
// an unknown gender counts as unisex. Sorted A to Z so the index works.
export function toNames(rows: unknown): BabyName[] {
  if (!Array.isArray(rows)) return [];
  const out: BabyName[] = [];
  const seen = new Set<string>();
  for (const r of rows) {
    if (!r || typeof r !== 'object') continue;
    const o = r as Record<string, unknown>;
    const g = str(o.gender);
    const n: BabyName = {
      id: str(o.id), name: str(o.name), meaning: str(o.meaning),
      gender: g === 'M' || g === 'F' ? g : 'U', gurmukhi: str(o.gurmukhi), pronunciation: str(o.pronunciation),
    };
    if (!n.id || !n.name || seen.has(n.id)) continue;
    seen.add(n.id);
    out.push(n);
  }
  return out.sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }));
}

// Boys and Girls include unisex names (most Sikh names are given to both); Unisex shows only those.
export function matchesGender(n: BabyName, g: GenderFilter): boolean {
  if (g === 'all') return true;
  if (g === 'U') return n.gender === 'U';
  return n.gender === g || n.gender === 'U';
}

// Every word of the query must appear in the name, meaning or Gurmukhi spelling (case-insensitive).
export function filterNames(list: BabyName[], query: string, g: GenderFilter = 'all'): BabyName[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return list.filter((n) => {
    if (!matchesGender(n, g)) return false;
    if (!words.length) return true;
    const hay = [n.name, n.meaning, n.gurmukhi].join(' ').toLowerCase();
    return words.every((w) => hay.includes(w));
  });
}

// The A to Z index letter for a name; anything that doesn't start with A-Z goes under '#'.
export function initial(name: string): string {
  const c = name.trim().charAt(0).toUpperCase();
  return LETTERS.includes(c) ? c : '#';
}

// Consecutive runs of the same initial (the list is already sorted), '#' last.
export function sections(list: BabyName[]): Section[] {
  const map = new Map<string, BabyName[]>();
  for (const n of list) {
    const k = initial(n.name);
    if (!map.has(k)) map.set(k, []);
    map.get(k)!.push(n);
  }
  return [...LETTERS, '#'].filter((l) => map.has(l)).map((letter) => ({ letter, names: map.get(letter)! }));
}

// Shortlisted names in the order they were added. Keys for names the admin deleted are ignored.
export function shortlist(list: BabyName[], favorites: string[]): BabyName[] {
  const byId = new Map(list.map((n) => [n.id, n]));
  return favorites.map(idFromFavKey).filter((id): id is string => !!id && byId.has(id)).map((id) => byId.get(id)!);
}

const line = (n: BabyName) => n.name + (n.gurmukhi ? ` (${n.gurmukhi})` : '') + (n.meaning ? `: ${n.meaning}` : '');

export function shareText(n: BabyName): string {
  return [line(n), n.pronunciation ? `Say it: ${n.pronunciation}` : '', 'Shared from Sangat Saathi'].filter(Boolean).join('\n');
}

export function shareShortlistText(list: BabyName[]): string {
  return ['Our baby name shortlist', ...list.map((n) => `• ${line(n)}`), '', 'Shared from Sangat Saathi'].join('\n');
}
