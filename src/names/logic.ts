// Pure helpers for the Baby names screen. No React Native imports, so Node can test them.
// akharOf, romanKey, nameRank and queryNames are copies of backend/names.js (logic.test.mjs checks the two agree).
import { fold } from '../../backend/searchkey.js';

export type Gender = 'M' | 'F' | 'U';
export type BabyName = {
  id: string; name: string; meaning: string; meaningPa: string; meaningHi: string; gender: Gender; gurmukhi: string; pronunciation: string;
  letter: string; // first Gurmukhi letter, for Naam Karan (filled in from the spelling when not stored)
  origin: string; // e.g. "Gurbani words: har (God) + preet (love)", "Sikh history"
  review: string; // "needs review" until a Punjabi speaker checks it; '' for names from before reviews
};
// The meaning in the app's language; a name without one in that language (one the owner added) shows the English.
export const meaningOf = (n: Pick<BabyName, 'meaning' | 'meaningPa' | 'meaningHi'>, lang: string): string => (lang === 'pa' && n.meaningPa) || (lang === 'hi' && n.meaningHi) || n.meaning;
export type GenderFilter = 'all' | Gender;
export type Section = { letter: string; names: BabyName[] };
export type NamesPage = { total: number; names: BabyName[]; letters: Record<string, number> };

export const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
// The 35 letters of the Gurmukhi alphabet in their usual order.
export const AKHAR = ['ੳ', 'ਅ', 'ੲ', 'ਸ', 'ਹ', 'ਕ', 'ਖ', 'ਗ', 'ਘ', 'ਙ', 'ਚ', 'ਛ', 'ਜ', 'ਝ', 'ਞ', 'ਟ', 'ਠ', 'ਡ', 'ਢ', 'ਣ', 'ਤ', 'ਥ', 'ਦ', 'ਧ', 'ਨ', 'ਪ', 'ਫ', 'ਬ', 'ਭ', 'ਮ', 'ਯ', 'ਰ', 'ਲ', 'ਵ', 'ੜ'];
// The letters the letter filter offers: every letter a Punjabi name can begin with. ਙ, ਞ, ਣ and ੜ never begin a word,
// so they are left out. Letters with no names in the list yet still show (quieter), so the row is always the same.
export const NAME_AKHAR = AKHAR.filter((l) => !['ਙ', 'ਞ', 'ਣ', 'ੜ'].includes(l));
export const PAGE = 50;
// Shortlisted names live in the shared favourites list under this key.
export const favKey = (id: string) => `name:${id}`;
export const idFromFavKey = (key: string) => (key.startsWith('name:') ? key.slice(5) : null);

export const GENDER_FILTERS: { value: GenderFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'M', label: 'Boys' },
  { value: 'F', label: 'Girls' },
  { value: 'U', label: 'Both' },
];
export const genderLabel = (g: Gender) => (g === 'M' ? 'Boy' : g === 'F' ? 'Girl' : 'Boy or girl');

// Vowel letters sit on one of the three vowel carriers; dotted letters count as their plain letter (Gurbani has none).
const TO_AKHAR: Record<string, string> = {
  'ਆ': 'ਅ', 'ਐ': 'ਅ', 'ਔ': 'ਅ', 'ਇ': 'ੲ', 'ਈ': 'ੲ', 'ਏ': 'ੲ', 'ਉ': 'ੳ', 'ਊ': 'ੳ', 'ਓ': 'ੳ',
  'ਸ਼': 'ਸ', 'ਖ਼': 'ਖ', 'ਗ਼': 'ਗ', 'ਜ਼': 'ਜ', 'ਫ਼': 'ਫ', 'ਲ਼': 'ਲ',
};
export function akharOf(gurmukhi: string): string {
  const s = String(gurmukhi || '').normalize('NFC').trim();
  for (const ch of s) {
    if (TO_AKHAR[ch]) return TO_AKHAR[ch];
    if (AKHAR.includes(ch)) return ch;
    if (/[਀-੿]/.test(ch)) continue;
    return '';
  }
  return '';
}
// The raags of Guru Granth Sahib as their headings write them (with ਰਾਗੁ and ਵਾਰ, which open longer headings), the
// words that open a heading line, and the words that only a heading holds after a raag (the Guru, a Bhagat's name,
// ਘਰੁ, ਬਾਣੀ ...). Used only to tell a heading from a Gurbani line for Naam Karan.
const RAAGS = new Set(['ਸਿਰੀਰਾਗੁ', 'ਸ੍ਰੀਰਾਗੁ', 'ਮਾਝ', 'ਗਉੜੀ', 'ਆਸਾ', 'ਗੂਜਰੀ', 'ਦੇਵਗੰਧਾਰੀ', 'ਬਿਹਾਗੜਾ', 'ਵਡਹੰਸੁ', 'ਵਡਹੰਸ', 'ਸੋਰਠਿ', 'ਧਨਾਸਰੀ',
  'ਜੈਤਸਰੀ', 'ਟੋਡੀ', 'ਬੈਰਾੜੀ', 'ਤਿਲੰਗ', 'ਸੂਹੀ', 'ਬਿਲਾਵਲੁ', 'ਗੋਂਡ', 'ਗੋਡ', 'ਰਾਮਕਲੀ', 'ਨਟ', 'ਮਾਲੀ', 'ਮਾਰੂ', 'ਤੁਖਾਰੀ', 'ਕੇਦਾਰਾ', 'ਭੈਰਉ',
  'ਬਸੰਤੁ', 'ਬਸੰਤ', 'ਸਾਰਗ', 'ਸਾਰੰਗ', 'ਮਲਾਰ', 'ਕਾਨੜਾ', 'ਕਲਿਆਨ', 'ਕਲਿਆਨੁ', 'ਪ੍ਰਭਾਤੀ', 'ਜੈਜਾਵੰਤੀ', 'ਰਾਗੁ', 'ਵਾਰ']);
const OPENERS = new Set(['ਮਹਲਾ', 'ਮਃ', 'ਮਹਲੁ', 'ਸਲੋਕੁ', 'ਸਲੋਕ', 'ਪਉੜੀ', 'ਛੰਤੁ', 'ਛੰਤ', 'ਅਸਟਪਦੀ', 'ਅਸਟਪਦੀਆ', 'ਡਖਣਾ', 'ਡਖਣੇ', 'ਸਵਈਏ',
  'ਚਉਪਦੇ', 'ਦੁਪਦੇ']);
const AFTER_RAAG = new Set(['ਬਾਣੀ', 'ਭਗਤ', 'ਭਗਤਾ', 'ਭਗਤਾਂ', 'ਜੀ', 'ਜੀਉ', 'ਜੀਊ', 'ਕਬੀਰ', 'ਕਬੀਰੁ', 'ਨਾਮਦੇਉ', 'ਨਾਮਦੇਵ', 'ਰਵਿਦਾਸ', 'ਰਵਿਦਾਸੁ',
  'ਤ੍ਰਿਲੋਚਨ', 'ਧੰਨਾ', 'ਬੇਣੀ', 'ਸੈਣ', 'ਪੀਪਾ', 'ਸਧਨਾ', 'ਭੀਖਨ', 'ਪਰਮਾਨੰਦ', 'ਸੂਰਦਾਸ', 'ਜੈਦੇਉ', 'ਜੈਦੇਵ', 'ਰਾਮਾਨੰਦ', 'ਫਰੀਦ', 'ਮਹਲੇ',
  'ਮਹਲਾ', 'ਮਃ', 'ਘਰੁ', 'ਧੁਨੀ', 'ਪਦੇ', 'ਚਉਪਦੇ', 'ਦੁਪਦੇ', 'ਤਿਪਦੇ', 'ਇਕਤੁਕੇ', 'ਅਸਟਪਦੀਆ', 'ਸਲੋਕ', 'ਸਲੋਕੁ', 'ਸਲੋਕਾ']);
const VERSE_END = /॥\s*[੦-੯]+\s*॥/;
// A line that names the raag, the Guru or the Bhagat instead of being Gurbani to read, as it opens a Hukamnama: the
// Mool Mantar opening (ੴ), "ਸੋਰਠਿ ਮਹਲਾ ੫ ॥", "ਸਲੋਕੁ ਮਃ ੩ ॥", "ਪਉੜੀ ॥", a raag alone ("ਬਿਲਾਵਲੁ ॥"), a Bhagat's heading
// ("ਸੋਰਠਿ ਰਵਿਦਾਸ ਜੀਉ ॥", "ਧਨਾਸਰੀ ਬਾਣੀ ਭਗਤਾਂ ਕੀ ਤ੍ਰਿਲੋਚਨ") and a long section heading ("ਰਾਗੁ ਸੋਰਠਿ ਬਾਣੀ ਭਗਤ ਕਬੀਰ ਜੀ ਕੀ ਘਰੁ ੧").
// The Hukamnama page uses the same rule where BaniDB has no mark of its own (headingFrom in src/dailyhukamnama/logic.ts).
// A Gurbani line that starts with a Bhagat's name ("ਕਬੀਰ ...", a Salok) is never a heading.
export function isHukamHeading(line: string): boolean {
  const s = String(line || '').normalize('NFC').trim();
  if (s.startsWith('ੴ')) return true;
  if (!s || VERSE_END.test(s) || s.includes('ਰਹਾਉ')) return false;
  const ws = s.replace(/[॥।]/g, ' ').split(/\s+/).filter(Boolean);
  if (!ws.length || ws.length > 16) return false;
  if (OPENERS.has(ws[0])) return ws.length <= 8;
  if (RAAGS.has(ws[0])) return ws.length <= 2 || ws.slice(1).some((w) => AFTER_RAAG.has(w));
  return ws.length <= 7 && ws.some((w) => w === 'ਮਹਲਾ' || w === 'ਮਃ' || w === 'ਮਹਲੁ');
}
// Naam Karan: the first letter of the first line of the Hukamnama that is Gurbani, after the raag and mahalla headings,
// a Bhagat's heading and the Mool Mantar opening (isHukamHeading). When the Hukamnama opens with a Salok, the
// ਸਲੋਕੁ heading is skipped and the Salok's first line gives the letter. A vowel counts as its carrier (ਆ is ਅ).
// Returns that letter and the line it came from (BaniDB text, unchanged), or null. The lines' own `heading` mark is
// not needed here.
export function hukamLetter(lines: readonly { gurmukhi: string; heading: boolean }[]): { letter: string; line: string } | null {
  for (const l of lines) {
    const line = String(l?.gurmukhi || '').normalize('NFC').trim();
    if (!line || isHukamHeading(line)) continue;
    const letter = akharOf(line);
    if (letter) return { letter, line };
  }
  return null;
}

// Harjeet / Harjit, Jasvir / Jasweer give the same key, so a search finds either spelling.
export function romanKey(name: string): string {
  return String(name || '').toLowerCase().normalize('NFD').replace(/[^a-z]/g, '')
    .replace(/w/g, 'v').replace(/ee|ii/g, 'i').replace(/oo|uu/g, 'u').replace(/aa/g, 'a')
    .replace(/(.)\1+/g, '$1');
}

const str = (v: unknown) => (v == null ? '' : String(v).trim());
const byName = (a: BabyName, b: BabyName) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }) || a.id.localeCompare(b.id);

// Rows come from the server, the dashboard's export or the bundled seed. Rows without an id or name are skipped;
// an unknown gender counts as unisex; a missing first letter comes from the Gurmukhi spelling. Sorted A to Z.
export function toNames(rows: unknown): BabyName[] {
  if (!Array.isArray(rows)) return [];
  const out: BabyName[] = [];
  const seen = new Set<string>();
  for (const r of rows) {
    if (!r || typeof r !== 'object') continue;
    const o = r as Record<string, unknown>;
    const g = str(o.gender);
    const gurmukhi = str(o.gurmukhi);
    const letter = str(o.letter);
    const n: BabyName = {
      id: str(o.id), name: str(o.name), meaning: str(o.meaning), meaningPa: str(o.meaningPa), meaningHi: str(o.meaningHi),
      gender: g === 'M' || g === 'F' ? g : 'U', gurmukhi, pronunciation: str(o.pronunciation),
      letter: AKHAR.includes(letter) ? letter : akharOf(gurmukhi), origin: str(o.origin), review: str(o.review),
    };
    if (!n.id || !n.name || seen.has(n.id)) continue;
    seen.add(n.id);
    out.push(n);
  }
  return out.sort(byName);
}

// Boys and Girls include unisex names (most Sikh names are given to both); Unisex shows only those.
export function matchesGender(n: BabyName, g: GenderFilter): boolean {
  if (g === 'all') return true;
  if (g === 'U') return n.gender === 'U';
  return n.gender === g || n.gender === 'U';
}

// Every word of the query must appear in the name, meaning (any of the three languages), Gurmukhi spelling or origin (any case), or match the
// name's roman spelling by its key (3+ letters), so "harjit" finds Harjeet.
function matcher(query: string) {
  const words = query.toLowerCase().normalize('NFC').split(/\s+/).filter(Boolean);
  const keys = words.map(romanKey);
  return (n: BabyName) => {
    if (!words.length) return true;
    const hay = [n.name, n.meaning, n.gurmukhi, n.origin, n.meaningPa, n.meaningHi].join(' ').toLowerCase().normalize('NFC');
    const rk = romanKey(n.name);
    return words.every((w, i) => hay.includes(w) || (keys[i].length >= 3 && rk.includes(keys[i])));
  };
}

export function filterNames(list: BabyName[], query: string, g: GenderFilter = 'all'): BabyName[] {
  const hit = matcher(query);
  return list.filter((n) => matchesGender(n, g) && hit(n));
}

// Where a search found the name (critique M33): 0 the name begins with what was typed, 1 the name holds it, 2 only its
// meaning or origin does. Any script and any roman spelling, as in the search itself.
export type Rank = 0 | 1 | 2;
export function nameRank(n: Pick<BabyName, 'name' | 'gurmukhi'>, q: string): Rank {
  const typed = q.normalize('NFC').trim(), want = fold(typed), key = romanKey(want);
  if (!want) return 0;
  const name = fold(n.name), rk = romanKey(n.name), g = n.gurmukhi.normalize('NFC');
  if (name.startsWith(want) || g.startsWith(typed) || (key.length >= 3 && rk.startsWith(key))) return 0;
  return g.includes(typed) || want.split(' ').every((w) => name.includes(w) || (romanKey(w).length >= 3 && rk.includes(romanKey(w)))) ? 1 : 2;
}
// The names of a search in those three parts, empty parts left out; the order inside each part is kept.
export const rankGroups = (list: BabyName[], q: string): { rank: Rank; names: BabyName[] }[] =>
  ([0, 1, 2] as Rank[]).map((rank) => ({ rank, names: list.filter((n) => nameRank(n, q) === rank) })).filter((g) => g.names.length);

// The other letters of the same row of the alphabet (ਘ: ਕ ਖ ਗ ਘ ਙ) that have names, for a letter that has none
// (critique M34). It is only how the alphabet is written: which letter a family may use is for their granthi to say.
export function rowLetters(letter: string, counts: Record<string, number>): string[] {
  const i = AKHAR.indexOf(letter);
  if (i < 0) return [];
  const from = Math.floor(i / 5) * 5;
  return AKHAR.slice(from, from + 5).filter((l) => l !== letter && counts[l] > 0);
}

// The same answer as GET /api/names, worked out on the phone (offline, or with no server set up). letters counts the
// names under each first letter for the current search and gender, so the letter filter can grey out empty letters.
// `rankBy`: what was typed, when `list` was already searched for it another way (useNameSearch).
export function queryNames(list: BabyName[], o: { q?: string; rankBy?: string; gender?: GenderFilter; letter?: string; offset?: number; limit?: number }): NamesPage {
  const inSearch = filterNames(list, o.q || '', o.gender || 'all');
  const letters: Record<string, number> = {};
  for (const n of inSearch) if (n.letter) letters[n.letter] = (letters[n.letter] || 0) + 1;
  const ofLetter = o.letter ? inSearch.filter((n) => n.letter === o.letter) : inSearch;
  const typed = (o.rankBy ?? o.q ?? '').trim();
  const shown = typed ? rankGroups(ofLetter, typed).flatMap((g) => g.names) : ofLetter;
  const offset = Math.max(0, o.offset || 0);
  return { total: shown.length, names: shown.slice(offset, offset + (o.limit ?? PAGE)), letters };
}

// ---------- the server's paged list ----------
export function namesUrl(base: string, o: { q?: string; gender?: GenderFilter; letter?: string; offset?: number; limit?: number; ids?: string[] }): string {
  const p = new URLSearchParams();
  if (o.ids) p.set('ids', o.ids.slice(0, 100).join(','));
  else {
    if (o.q && o.q.trim()) p.set('q', o.q.trim().slice(0, 100));
    if (o.gender && o.gender !== 'all') p.set('gender', o.gender);
    if (o.letter) p.set('letter', o.letter);
    if (o.offset) p.set('offset', String(o.offset));
    p.set('limit', String(o.limit ?? PAGE));
  }
  return `${base}/api/names?${p.toString()}`;
}
// A page from the server, checked: anything malformed gives an empty page rather than a crash.
export function parsePage(raw: unknown): NamesPage {
  const o = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const names = toNames(o.names);
  const letters: Record<string, number> = {};
  if (o.letters && typeof o.letters === 'object') {
    for (const [k, v] of Object.entries(o.letters as Record<string, unknown>)) if (AKHAR.includes(k) && typeof v === 'number' && v > 0) letters[k] = v;
  }
  const total = typeof o.total === 'number' && o.total >= names.length ? o.total : names.length;
  return { total, names, letters };
}
type Fetch = (url: string, init?: { signal?: AbortSignal }) => Promise<{ ok: boolean; status: number; json: () => Promise<unknown> }>;
export async function fetchNames(base: string, o: Parameters<typeof namesUrl>[1], doFetch: Fetch = fetch as unknown as Fetch, timeoutMs = 8000): Promise<NamesPage> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    const r = await doFetch(namesUrl(base, o), { signal: ctl.signal });
    if (!r.ok) throw new Error(String(r.status));
    return parsePage(await r.json());
  } finally { clearTimeout(timer); }
}
// Adds the next page to what is shown, skipping any name already there (the list may have changed in between).
export function appendPage(shown: NamesPage, next: NamesPage): NamesPage {
  const ids = new Set(shown.names.map((n) => n.id));
  return { total: next.total, letters: next.letters, names: [...shown.names, ...next.names.filter((n) => !ids.has(n.id))] };
}

// The A to Z heading for a name; anything that doesn't start with A-Z goes under '#'.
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
export function shortlist(byId: Map<string, BabyName> | BabyName[], favorites: string[]): BabyName[] {
  const m = Array.isArray(byId) ? new Map(byId.map((n) => [n.id, n])) : byId;
  return favorites.map(idFromFavKey).filter((id): id is string => !!id && m.has(id)).map((id) => m.get(id)!);
}
export const shortlistIds = (favorites: string[]) => favorites.map(idFromFavKey).filter((id): id is string => !!id);

// The count line above the list: "1 name", "Showing 50 of 312 names" while more pages wait, or "12 names".
export function countText(shown: number, total: number): string {
  return total === 1 ? '1 name' : shown < total ? `Showing ${shown} of ${total} names` : `${total} names`;
}

// Layout (feat_names_layout): the filters in force, one chip each, in the order search, gender, first letter. A tap on a
// chip takes that one filter away; `key` says which.
export type ActiveFilter = { key: 'query' | 'gender' | 'letter'; label: string; gurmukhi: boolean; a11y: string };
export function activeFilters(o: { query: string; gender: GenderFilter; letter: string }): ActiveFilter[] {
  const out: ActiveFilter[] = [];
  const q = o.query.trim();
  if (q) out.push({ key: 'query', label: `"${q}"`, gurmukhi: false, a11y: `Remove search ${q}` });
  const g = o.gender !== 'all' ? GENDER_FILTERS.find((x) => x.value === o.gender) : undefined;
  if (g) out.push({ key: 'gender', label: g.label, gurmukhi: false, a11y: `Remove filter ${g.label}` });
  if (o.letter) out.push({ key: 'letter', label: o.letter, gurmukhi: true, a11y: `Remove first letter ${o.letter}` });
  return out;
}

const line = (n: BabyName, lang: string) => n.name + (n.gurmukhi ? ` (${n.gurmukhi})` : '') + (meaningOf(n, lang) ? `: ${meaningOf(n, lang)}` : '');

// `say` puts the app's own words in the app language (useSaid); `lang`: the language of the meaning.
export function shareText(n: BabyName, say: (s: string) => string = (s) => s, lang = 'en'): string {
  return [line(n, lang), n.pronunciation ? say(`Say it: ${n.pronunciation}`) : '', say('Shared from Sangat Saathi')].filter(Boolean).join('\n');
}

export function shareShortlistText(list: BabyName[], say: (s: string) => string = (s) => s, lang = 'en'): string {
  return [say('Our baby name shortlist'), ...list.map((n) => `• ${line(n, lang)}`), '', say('Shared from Sangat Saathi')].join('\n');
}
