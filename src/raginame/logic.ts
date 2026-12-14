// Clean ragi names (feat_clean_names, off by default). Pure (no React, no native modules): runs under plain Node tests
// (src/raginame/logic.test.mjs).
//
// The scheme, in one place, for every screen that shows who sang or read something:
//  1. One display name per person: "Bhai Avtar Singh" (title kept, "Ji" and "Sahib" suffixes dropped). Spellings that
//     differ only in case, spaces, punctuation, doubled or long vowels (Avtar / Aavtar, Singh / Sing), v/w, e/i or a
//     missing title are one person (merged). A conflicting title (Bhai X / Giani X) or another place (Srinagar Wale)
//     is never merged; it is listed for the owner (reviewRows).
//  2. What was sung or read (a bani, shabad or series) is a separate field (splitPerformer), never part of the name.
//     "Indira Prasad Sawaiya" is a bani: the performer stays "Unknown ragi", the bani is kept in `sung`.
//  3. People are grouped with a count (groupPeople); a person's page lists every recording of every merged spelling.
//  4. The Gurmukhi and Hindi forms of a name are kept exactly as given, never translated. A language without its own
//     form shows the form that exists, unchanged.
//  5. Sorting and searching ignore titles (sortKey, matchName).
//  6. Unknown, other, various or blank shows as "Unknown ragi" (never blank).
// Nothing here edits a source file or BaniDB text; it only changes how a name is shown and grouped.
export type Lang = 'en' | 'pa' | 'hi';

// Title -> display form and the spellings that mean it (Roman, Gurmukhi, Devanagari).
const TITLES: { id: string; show: string; words: string[] }[] = [
  { id: 'bhai', show: 'Bhai', words: ['bhai', 'bhaee', 'bhayi', 'bhaiji', 'bhaisahib', 'bhai sahib', 'ਭਾਈ', 'ਭਾਈ ਸਾਹਿਬ', 'भाई', 'भाई साहिब'] },
  { id: 'giani', show: 'Giani', words: ['giani', 'gyani', 'gaini', 'gianee', 'ਗਿਆਨੀ', 'ज्ञानी', 'ग्यानी'] },
  { id: 'sant', show: 'Sant', words: ['sant', 'santji', 'ਸੰਤ', 'संत', 'सन्त'] },
  { id: 'baba', show: 'Baba', words: ['baba', 'ਬਾਬਾ', 'बाबा'] },
  { id: 'bibi', show: 'Bibi', words: ['bibi', 'bibiji', 'bibi ji', 'ਬੀਬੀ', 'बीबी'] },
  { id: 'dr', show: 'Dr.', words: ['dr', 'dr.', 'doctor', 'ਡਾ', 'ਡਾ.', 'ਡਾਕਟਰ', 'डॉ', 'डॉ.', 'डा.', 'डॉक्टर'] },
  { id: 'prof', show: 'Prof.', words: ['prof', 'prof.', 'professor', 'ਪ੍ਰੋ', 'ਪ੍ਰੋ.', 'ਪ੍ਰੋਫੈਸਰ', 'प्रो', 'प्रो.', 'प्रोफेसर'] },
  { id: 'jathedar', show: 'Jathedar', words: ['jathedar', 'jathedaar', 'ਜਥੇਦਾਰ', 'जत्थेदार'] },
  { id: 'sardar', show: 'Sardar', words: ['sardar', 'ਸਰਦਾਰ', 'सरदार'] },
  { id: 'sardarni', show: 'Sardarni', words: ['sardarni', 'ਸਰਦਾਰਨੀ', 'सरदारनी'] },
];
const SUFFIXES = new Set(['ji', 'jee', 'sahib', 'saheb', 'ਜੀ', 'ਸਾਹਿਬ', 'जी', 'साहिब']);
const PLACE_WORDS = new Set(['wale', 'wala', 'vale', 'vala', 'waale', 'walay', 'waley', 'ਵਾਲੇ', 'ਵਾਲਾ', 'वाले', 'वाला']);
const GROUP_WORDS = new Set(['and', 'party', 'jatha', 'jathe', 'ragi', 'ragis', 'raagi', 'ਜਥਾ', 'ਰਾਗੀ', 'जत्था', 'रागी']);

const UNKNOWN_WORDS = new Set(['', 'unknown', 'unknown artist', 'unknown ragi', 'other', 'others', 'various', 'various artists', 'many ragis', 'n a', 'na', 'none', 'not known', 'anonymous', 'artist',
  'ਅਣਜਾਣ', 'ਹੋਰ', 'ਕੋਈ ਨਹੀਂ', 'अज्ञात', 'अन्य', 'अनजान']);
export const UNKNOWN_RAGI: Record<Lang, string> = { en: 'Unknown ragi', pa: 'ਅਣਜਾਣ ਰਾਗੀ', hi: 'अज्ञात रागी' };

// Words that name a bani, shabad or series, not a person.
const BANI_WORDS = /\b(japji|jaap|tav prasad|tavprasad|prasad|sawaiya|sawaiye|savaiya|savaiye|swaiya|swaiye|svaiye|chaupai|chaupaee|anand|sukhmani|rehras|rehraas|sohila|kirtan sohila|asa di var|asa ki var|sidh gosht|barah maha|bavan akhri|dukh bhanjani|shabad hazare|shabad|shabads|sabad|ardas|lavan|salok|sloka|paath|path sahib|katha|series|part|simran|benti|aarti|arti|nitnem|bani|gurbani)\b|ਸਵੱਈਏ|ਸਵੈਯੇ|ਚੌਪਈ|ਜਾਪੁ|ਸੁਖਮਨੀ|ਰਹਿਰਾਸ|ਸੋਹਿਲਾ|ਆਨੰਦ ਸਾਹਿਬ|ਸ਼ਬਦ|ਸਵैये|चौपई|जाप|सुखमनी|रहिरास|सोहिला|शबद/i;
const PERSON_MARK = /\b(singh|sing|kaur|kour|bhai|bibi|giani|gyani|sant|baba|dr|prof|jathedar|sardar|sardarni|jatha|ragi)\b|ਸਿੰਘ|ਕੌਰ|ਭਾਈ|ਬੀਬੀ|ਗਿਆਨੀ|ਸੰਤ|ਬਾਬਾ|सिंह|कौर|भाई|बीबी|ज्ञानी|संत|बाबा/i;

const GURMUKHI = /[਀-੿]/, DEVANAGARI = /[ऀ-ॿ]/, LATIN = /[A-Za-z]/;
export type Script = 'latin' | 'gurmukhi' | 'devanagari';
const scriptOf = (w: string): Script | null => (GURMUKHI.test(w) ? 'gurmukhi' : DEVANAGARI.test(w) ? 'devanagari' : LATIN.test(w) ? 'latin' : null);

const squash = (s: unknown) => String(s ?? '').replace(/[ \s]+/g, ' ').trim();
const words = (s: string) => squash(s).replace(/[()[\]{}"“”.,;:|/\\_]+/g, ' ').replace(/[-–—]+/g, ' ').replace(/&/g, ' and ').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
const titleById = new Map(TITLES.map((t) => [t.id, t]));
const titleOfWord = new Map<string, string>();
for (const t of TITLES) for (const w of t.words) titleOfWord.set(w.toLowerCase(), t.id);

// Latin spelling folded to a comparison form: Avtar / Aavtar / Awtar, Singh / Sing, Harjinder / Harjender are one.
export function foldLatin(w: string): string {
  let s = w.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  s = s.replace(/^(sin?g?h?a?)$/, 'singh').replace(/^sngh$/, 'singh').replace(/^(kaur|kour|kaor|kor)$/, 'kaur');
  s = s.replace(/ee|ii/g, 'i').replace(/oo|uu/g, 'u').replace(/aa/g, 'a').replace(/w/g, 'v').replace(/e/g, 'i');
  s = s.replace(/([bcdfghjklmnpqrstvxyz])\1+/g, '$1').replace(/([bcdgjkpt])h/g, '$1');
  return s;
}
const foldWord = (w: string) => (scriptOf(w) === 'latin' ? foldLatin(w) : w.normalize('NFC'));

export type Parsed = {
  raw: string; unknown: boolean;
  title: string; titleShown: string; // 'bhai' / 'Bhai' (as written when not Latin)
  core: string[]; place: string[]; // name words without the title; words after Wale/Wala (the place)
  group: boolean; // a jatha / party / more than one person
  script: Script | null;
  key: string; // folded name without title: the person's identity
  placeKey: string;
};

export function parseName(raw: unknown): Parsed {
  const text = squash(raw);
  const empty: Parsed = { raw: text, unknown: true, title: '', titleShown: '', core: [], place: [], group: false, script: null, key: '', placeKey: '' };
  if (UNKNOWN_WORDS.has(words(text).join(' ').toLowerCase())) return empty;
  let ws = words(text);
  let title = '', titleShown = '';
  for (let n = 2; n >= 1 && !title; n--) {
    const id = titleOfWord.get(ws.slice(0, n).join(' ').toLowerCase());
    if (id) { title = id; titleShown = n === 2 ? ws.slice(0, 2).join(' ') : ws[0]; ws = ws.slice(n); }
  }
  // A "Sahib"/"Ji" right after the title (Bhai Sahib Ji ...) belongs to the title, and a trailing one is dropped.
  while (ws.length && SUFFIXES.has(ws[0].toLowerCase()) && ws.length > 1) ws = ws.slice(1);
  while (ws.length && SUFFIXES.has(ws[ws.length - 1].toLowerCase())) ws = ws.slice(0, -1);
  let group = false;
  const pi = ws.findIndex((w) => PLACE_WORDS.has(w.toLowerCase()));
  let place: string[] = [];
  // "Harjinder Singh Srinagar Wale": the place is the word(s) after Singh/Kaur and up to Wale.
  const si = ws.findIndex((w) => /^(singh|sing|kaur|ਸਿੰਘ|ਕੌਰ|सिंह|कौर)$/i.test(w));
  if (pi >= 0 && si >= 0 && si < pi) place = ws.slice(si + 1, pi);
  const coreWords = pi >= 0 && si >= 0 && si < pi ? ws.slice(0, si + 1) : pi >= 0 ? ws.slice(0, pi) : ws;
  const rest = pi >= 0 ? ws.slice(pi + 1) : [];
  const cleaned = coreWords.filter((w) => { const g = GROUP_WORDS.has(w.toLowerCase()); if (g) group = true; return !g; });
  if (rest.some((w) => !GROUP_WORDS.has(w.toLowerCase()))) place = [...place, ...rest.filter((w) => !GROUP_WORDS.has(w.toLowerCase()))];
  if (!cleaned.length) return { ...empty, raw: text };
  const script = scriptOf(cleaned.join(' '));
  return {
    raw: text, unknown: false, title, titleShown, core: cleaned, place, group, script,
    key: cleaned.map(foldWord).join(' '), placeKey: place.map(foldWord).join(' '),
  };
}

const capital = (w: string) => (scriptOf(w) === 'latin' ? w.charAt(0).toUpperCase() + w.slice(1).toLowerCase() : w);

// The one display form: "Bhai Avtar Singh". Latin names get the standard title spelling and capital letters; Gurmukhi
// and Devanagari names keep their own letters and title exactly as given (never translated).
export function cleanName(raw: unknown, lang: Lang = 'en'): string {
  const p = parseName(raw);
  if (p.unknown) return UNKNOWN_RAGI[lang];
  const latin = p.script === 'latin';
  const t = p.title ? (latin ? titleById.get(p.title)!.show : p.titleShown) : '';
  const place = p.place.length ? ` (${p.place.map(capital).join(' ')} Wale)` : '';
  return `${[t, ...p.core.map(capital)].filter(Boolean).join(' ')}${latin ? place : place.replace('Wale', p.script === 'gurmukhi' ? 'ਵਾਲੇ' : 'वाले')}`;
}

// Sort and search key: the name without its title, folded. Unknown sorts last.
export const sortKey = (raw: unknown) => { const p = parseName(raw); return p.unknown ? '￿' : `${p.key} ${p.placeKey}`.trim(); };
// Search: every typed word must start a word of the name; titles are ignored on both sides.
export function matchName(raw: unknown, q: string): boolean {
  const qs = words(q).map((w) => w.toLowerCase()).filter((w) => !titleOfWord.has(w) && !SUFFIXES.has(w));
  if (!qs.length) return true;
  const p = parseName(raw);
  const hay = [...p.core, ...p.place].map((w) => w.toLowerCase());
  const folded = [...p.core, ...p.place].map(foldWord);
  return qs.every((w) => hay.some((h) => h.startsWith(w)) || (scriptOf(w) === 'latin' && folded.some((f) => f.startsWith(foldLatin(w)))));
}

// Who and what: "Bhai Harjinder Singh - Sukhmani Sahib" -> performer + sung. A name that is only a bani leaves the
// performer unknown. Order is kept: the performer is the part that looks like a person.
export function splitPerformer(raw: unknown): { performer: string; sung: string } {
  const text = squash(raw);
  const parts = text.split(/\s+[-–—|:]\s+|\s*[|:]\s*/).map(squash).filter(Boolean);
  const isBani = (s: string) => BANI_WORDS.test(s) && !PERSON_MARK.test(s);
  if (parts.length > 1) {
    const who = parts.filter((s) => !isBani(s)), what = parts.filter(isBani);
    if (who.length && what.length) return { performer: who.join(' '), sung: what.join(' - ') };
  }
  return isBani(text) ? { performer: '', sung: text } : { performer: text, sung: '' };
}

// Mixed scripts in one string ("Bhai Avtar Singh ਭਾਈ ਅਵਤਾਰ ਸਿੰਘ") -> one form per script, each untouched.
export function splitScripts(raw: unknown): Partial<Record<Script, string>> {
  const out: Record<string, string[]> = {};
  for (const w of squash(raw).replace(/[()[\]]/g, ' ').split(' ').filter(Boolean)) { const s = scriptOf(w); if (s) (out[s] ??= []).push(w); }
  return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v.join(' ')]));
}

export type Item = { name: string; gurmukhi?: string; hindi?: string; count?: number; id?: string };
export type Person = {
  id: string; // stable: the first folded key
  name: string; gurmukhi: string; hindi: string; // display forms as given, titled
  title: string; unknown: boolean; count: number;
  names: string[]; // every original spelling merged (used to find the person's tracks)
  aliases: string[]; // the original spellings other than the display form
};
const pick = (a: string[]) => { const c = new Map<string, number>(); for (const x of a) c.set(x, (c.get(x) ?? 0) + 1); return [...c.entries()].sort((x, y) => y[1] - x[1] || y[0].length - x[0].length)[0]?.[0] ?? ''; };

// People from a list of names with counts. Two items are one person when their folded names match and their titles
// do not conflict (one may lack a title) and their places match (or one has none... never: a place must match
// exactly, so Srinagar and Delhi Wale stay apart). Items that carry both a Roman and a Gurmukhi/Hindi form tie those
// forms to the same person.
export function groupPeople(items: Item[]): Person[] {
  type G = { keys: Set<string>; titles: Map<string, number>; items: Item[]; parsed: Parsed[] };
  const groups: G[] = [];
  const by = new Map<string, G>(); // folded identity -> group
  const ident = (p: Parsed) => `${p.key}|${p.placeKey}`;
  const merge = (a: G, b: G) => { if (a === b) return a; for (const k of b.keys) { a.keys.add(k); by.set(k, a); } for (const [t, n] of b.titles) a.titles.set(t, (a.titles.get(t) ?? 0) + n); a.items.push(...b.items); a.parsed.push(...b.parsed); groups.splice(groups.indexOf(b), 1); return a; };
  const unknownItems: Item[] = [];
  for (const it of items) {
    const p = parseName(it.name), pg = parseName(it.gurmukhi), ph = parseName(it.hindi);
    const forms = [p, pg, ph].filter((x) => !x.unknown);
    if (!forms.length) { unknownItems.push(it); continue; }
    // A title conflict stops a merge on the same folded name: Bhai X and Giani X stay two people (listed for the owner).
    let g: G | undefined;
    for (const f of forms) {
      const k = ident(f), hit = by.get(k);
      const conflict = hit && f.title && [...hit.titles.keys()].some((t) => t && t !== f.title);
      const target = hit && !conflict ? hit : undefined;
      if (!g) {
        g = target ?? (() => { const n: G = { keys: new Set(), titles: new Map(), items: [], parsed: [] }; groups.push(n); return n; })();
      } else if (target) g = merge(g, target);
      g.keys.add(conflict ? `${k}#${f.title}` : k); by.set(conflict ? `${k}#${f.title}` : k, g);
      if (!conflict) by.set(k, g);
    }
    g!.items.push(it); g!.parsed.push(...forms);
    for (const f of forms) if (f.title) g!.titles.set(f.title, (g!.titles.get(f.title) ?? 0) + 1);
  }
  const people: Person[] = groups.map((g) => {
    const pick1 = (s: Script) => pick(g.parsed.filter((x) => x.script === s).map((x) => cleanNameFromParsed(x, g)));
    const title = [...g.titles.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? '';
    const roman = pick1('latin'), pa = pick1('gurmukhi'), hi = pick1('devanagari');
    const names = [...new Set(g.items.map((i) => i.name).filter(Boolean))];
    const display = roman || pa || hi;
    return {
      id: [...g.keys][0], name: roman || pa || hi, gurmukhi: pa || (g.items.map((i) => i.gurmukhi).find(Boolean) ? cleanName(g.items.map((i) => i.gurmukhi).find(Boolean)) : ''),
      hindi: hi || (g.items.map((i) => i.hindi).find(Boolean) ? cleanName(g.items.map((i) => i.hindi).find(Boolean)) : ''), title, unknown: false,
      count: g.items.reduce((n, i) => n + (i.count ?? 1), 0), names, aliases: names.filter((n) => n !== display),
    };
  });
  people.sort((a, b) => sortKey(a.name || a.gurmukhi || a.hindi).localeCompare(sortKey(b.name || b.gurmukhi || b.hindi)) || b.count - a.count);
  if (unknownItems.length) people.push({ id: 'unknown-ragi', name: UNKNOWN_RAGI.en, gurmukhi: UNKNOWN_RAGI.pa, hindi: UNKNOWN_RAGI.hi, title: '', unknown: true, count: unknownItems.reduce((n, i) => n + (i.count ?? 1), 0), names: [...new Set(unknownItems.map((i) => i.name))], aliases: [] });
  return people;
}
// The group's agreed title applied to one spelling, so every spelling of Bhai Avtar Singh shows with the title.
function cleanNameFromParsed(p: Parsed, g: { titles: Map<string, number> }): string {
  const best = [...g.titles.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? '';
  const shown = p.title ? cleanName(p.raw) : best && p.script === 'latin' ? `${titleById.get(best)!.show} ${cleanName(p.raw)}` : cleanName(p.raw);
  return shown;
}

export const personName = (p: Person, lang: Lang): string =>
  p.unknown ? UNKNOWN_RAGI[lang] : lang === 'pa' ? p.gurmukhi || p.name || p.hindi : lang === 'hi' ? p.hindi || p.name || p.gurmukhi : p.name || p.gurmukhi || p.hindi;
export const filterPeople = (people: Person[], q: string): Person[] => people.filter((p) => matchName(p.name, q) || matchName(p.gurmukhi, q) || matchName(p.hindi, q) || p.aliases.some((a) => matchName(a, q)));

// The review rows for the owner. merges: every spelling that was folded into a display name. unsure: names that were
// kept apart or flagged, with the reason.
export type MergeRow = { from: string; to: string; count: number; why: string };
export type UnsureRow = { name: string; count: number; reason: string; other: string };
export function reviewRows(items: Item[]): { merges: MergeRow[]; unsure: UnsureRow[] } {
  const people = groupPeople(items);
  const merges: MergeRow[] = [], unsure: UnsureRow[] = [];
  const count = new Map<string, number>();
  for (const i of items) count.set(i.name, (count.get(i.name) ?? 0) + (i.count ?? 1));
  for (const p of people) {
    if (p.unknown) {
      for (const n of p.names) unsure.push({ name: n, count: count.get(n) ?? 0, reason: 'shown as Unknown ragi (blank, other or various)', other: '' });
      continue;
    }
    for (const n of p.names) {
      const to = p.name;
      if (n === to) continue;
      const a = parseName(n), b = parseName(to);
      const why = a.title !== b.title ? 'title added/kept' : squash(a.core.join(' ')).toLowerCase() === squash(b.core.join(' ')).toLowerCase() ? 'case, spacing, punctuation or Ji/Sahib' : 'spelling variant (same sound)';
      merges.push({ from: n, to, count: count.get(n) ?? 0, why });
    }
  }
  const named = people.filter((p) => !p.unknown);
  for (const p of named) for (const n of p.names) { const sp = splitPerformer(n); if (sp.sung) unsure.push({ name: n, count: count.get(n) ?? 0, reason: 'contains a bani/shabad name: kept as "sung", performer ' + (sp.performer ? `"${sp.performer}"` : 'Unknown ragi'), other: sp.sung }); }
  for (let i = 0; i < named.length; i++) for (let j = i + 1; j < named.length; j++) {
    const a = parseName(named[i].name), b = parseName(named[j].name);
    if (!a.key || !b.key) continue;
    if (a.key === b.key && a.placeKey === b.placeKey && a.title !== b.title && a.title && b.title) unsure.push({ name: named[i].name, count: named[i].count, reason: 'same name, different title: kept apart', other: named[j].name });
    else if (a.key === b.key && a.placeKey !== b.placeKey) unsure.push({ name: named[i].name, count: named[i].count, reason: 'same name, different place: kept apart', other: named[j].name });
    else if (Math.min(a.key.length, b.key.length) > 6 && a.key !== b.key && levenshtein(a.key, b.key) <= 2 && a.placeKey === b.placeKey) unsure.push({ name: named[i].name, count: named[i].count, reason: 'one or two letters apart: kept apart', other: named[j].name });
  }
  return { merges, unsure };
}
export function levenshtein(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
export const csvCell = (v: unknown) => { const s = String(v ?? ''); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
