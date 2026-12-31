// Two search modes (feat_search_scopes, off by default): everywhere, or only in one section. This file says what the
// sections are, which words of a row each one searches, and what the words on screen are. The section's own box and the
// Search screen both read these, so "See all 12 in Sakhis" opens a list of the same 12.
// Plain TypeScript (types only from ./logic), so `npm run test:search-scopes` loads it in Node.
import type { L, Lang } from './logic';

export const SCOPES_FLAG = 'search_scopes';

export type ScopeId = 'banis' | 'granths' | 'kirtan' | 'library' | 'katha' | 'sakhis' | 'gurus' | 'learn' | 'calendar' | 'gurdwaras' | 'names' | 'radio' | 'other';

export type Scope = {
  id: ScopeId;
  label: L;
  flags: string[]; // shown while one of these switches is on ([] always)
  href: string | null; // the section's own list, for "See all"; null: nothing to open
};

// In the order the Search screen shows them. Punjabi and Hindi words are our own: a native reader has to check them.
export const SCOPES: Scope[] = [
  { id: 'banis', label: { en: 'Banis', pa: 'ਬਾਣੀਆਂ', hi: 'बाणियाँ' }, flags: [], href: '/granths/banis' },
  { id: 'granths', label: { en: 'Granths', pa: 'ਗ੍ਰੰਥ', hi: 'ग्रंथ' }, flags: [], href: '/granths' },
  { id: 'kirtan', label: { en: 'Kirtan', pa: 'ਕੀਰਤਨ', hi: 'कीर्तन' }, flags: ['kirtan_library'], href: '/kirtan-library' },
  { id: 'library', label: { en: 'Library', pa: 'ਲਾਇਬ੍ਰੇਰੀ', hi: 'लाइब्रेरी' }, flags: ['library'], href: '/library' },
  { id: 'katha', label: { en: 'Katha', pa: 'ਕਥਾ', hi: 'कथा' }, flags: ['katha'], href: '/katha' },
  { id: 'sakhis', label: { en: 'Sakhis', pa: 'ਸਾਖੀਆਂ', hi: 'साखियाँ' }, flags: ['sakhis'], href: '/sakhis' },
  { id: 'gurus', label: { en: 'Gurus', pa: 'ਗੁਰੂ ਸਾਹਿਬਾਨ', hi: 'गुरु साहिबान' }, flags: ['gurus'], href: '/gurus' },
  { id: 'learn', label: { en: 'Learn', pa: 'ਸਿੱਖੋ', hi: 'सीखें' }, flags: ['games'], href: '/learn' },
  { id: 'calendar', label: { en: 'Calendar', pa: 'ਕੈਲੰਡਰ', hi: 'कैलेंडर' }, flags: ['calendar'], href: '/calendar' },
  { id: 'gurdwaras', label: { en: 'Gurdwaras', pa: 'ਗੁਰਦੁਆਰੇ', hi: 'गुरुद्वारे' }, flags: ['historic_gurdwaras'], href: '/historic-gurdwaras' },
  { id: 'names', label: { en: 'Baby names', pa: 'ਬੱਚਿਆਂ ਦੇ ਨਾਮ', hi: 'बच्चों के नाम' }, flags: ['names'], href: '/names' },
  { id: 'radio', label: { en: 'Radio', pa: 'ਰੇਡੀਓ', hi: 'रेडियो' }, flags: ['radio'], href: '/radio' },
  { id: 'other', label: { en: 'App pages', pa: 'ਐਪ ਦੇ ਪੰਨੇ', hi: 'ऐप के पन्ने' }, flags: [], href: null },
];
export const scopeById = (id: string) => SCOPES.find((s) => s.id === id) ?? null;

// ---------- what the chips do (used by app/search.tsx and SectionResults; tested in chips.test.mjs) ----------

// The chips under which "Gurbani from" (a BaniDB source) means something.
export const GURBANI_SCOPES: (ScopeId | 'all')[] = ['all', 'banis', 'granths'];
// The sections listed for the chosen scope chip and source chip: one section, or every shown one; with a source
// chosen only the Gurbani sections stay, since nothing else comes from a BaniDB source.
export const sectionsFor = <T extends { id: ScopeId }>(shown: T[], scope: ScopeId | 'all', source: string): T[] =>
  shown.filter((s) => (scope === 'all' || s.id === scope) && (source === 'all' || GURBANI_SCOPES.includes(s.id)));
// Picking a section that holds no Gurbani lets go of the source chip: it could only show nothing.
export const sourceAfterScope = <S extends string>(scope: ScopeId | 'all', source: S | 'all'): S | 'all' =>
  (GURBANI_SCOPES.includes(scope) ? source : 'all');

// The section a screen belongs to, for the search button in its top bar.
const PATHS: [RegExp, ScopeId][] = [
  [/^\/(bani\/|granths\/banis|nitnem)/, 'banis'], [/^\/(granths|sggs|sehaj-paath)/, 'granths'], [/^\/(kirtan-library|kirtan-karaoke|listen)/, 'kirtan'],
  [/^\/library/, 'library'], [/^\/katha/, 'katha'], [/^\/sakhis?(\/|$)/, 'sakhis'], [/^\/gurus?(\/|$)/, 'gurus'], [/^\/learn/, 'learn'], [/^\/calendar/, 'calendar'],
  [/^\/(gurdwaras|historic-gurdwaras)/, 'gurdwaras'], [/^\/names/, 'names'], [/^\/radio/, 'radio'],
];
export const scopeOfPath = (path: string): ScopeId | null => PATHS.find(([re]) => re.test(path))?.[1] ?? null;

// ---------- what is searched, row by row ----------

const join = (...v: unknown[]) => v.filter((x) => typeof x === 'string' && x).join(' ');

export const TEXT_OF = {
  bani: (b: { gurmukhi?: string; en?: string; hi?: string; token?: string; translit?: string; also?: string[] }) => join(b.gurmukhi, b.en, b.hi, b.token, b.translit, ...(b.also ?? [])),
  name: (n: { name?: string; gurmukhi?: string; meaning?: string; origin?: string }) => join(n.name, n.gurmukhi, n.meaning, n.origin),
  sakhi: (s: { title?: string; guru?: string; summary?: string; lesson?: string; body?: string; extra?: object }) => join(s.title, s.guru, s.summary, s.lesson, s.body, ...Object.values(s.extra ?? {})),
  guru: (g: { name?: string; years?: string; place?: string; essence?: string }) => join(g.name, g.years, g.place, g.essence),
  step: (s: { title?: string; summary?: string; gurmukhi?: string }) => join(s.title, s.summary, s.gurmukhi),
  word: (w: { gurmukhi?: string; roman?: string; english?: string; theme?: string }) => join(w.gurmukhi, w.roman, w.english, w.theme),
  event: (e: { title?: string; gurmukhi?: string; category?: string }) => join(e.title, e.gurmukhi, e.category),
  gurdwara: (g: { name?: string; gurmukhi?: string; place?: string; country?: string; guru?: string; history?: string }) => join(g.name, g.gurmukhi, g.place, g.country, g.guru, g.history),
  place: (p: { name?: string; altName?: string; address?: string }) => join(p.name, p.altName, p.address),
  person: (p: { name?: string; gurmukhi?: string; kind?: string; years?: string; summary?: string; body?: string }) => join(p.name, p.gurmukhi, p.kind, p.years, p.summary, p.body),
  radio: (r: { label?: string; gurmukhi?: string; detail?: string; credit?: string; region?: string; about?: string }) => join(r.label, r.gurmukhi, r.detail, r.credit, r.region, r.about),
  link: (r: { title?: string; group?: string; section?: string; site?: string; event?: string }) => join(r.title, r.group, r.section, r.site, r.event),
  artist: (a: { name?: string; gurmukhi?: string }) => join(a.name || 'Unknown artist', a.gurmukhi),
  album: (a: { name?: string }) => join(a.name),
  track: (t: { title?: string; artist?: string; album?: string; heading?: string; theme?: string }) => join(t.title, t.artist, t.album, t.heading, t.theme),
  news: (n: { title?: string; snippet?: string; sourceName?: string }) => join(n.title, n.snippet, n.sourceName),
  topic: (t: { title?: string; detail?: string }) => join(t.title, t.detail),
  shabad: (r: { first?: string; label?: string; ang?: number | null; writer?: string; raag?: string }) => join(r.first, r.label, r.writer, r.raag, r.ang ? `Ang ${r.ang}` : ''),
};
// A name's Punjabi and Hindi meanings: searched only as they are written (filterRows' fourth value).
export const nameMeanings = (n: { meaningPa?: string; meaningHi?: string }) => join(n.meaningPa, n.meaningHi);

// ---------- words ----------

// "Check the spelling" says nothing to somebody who typed 9999, in any of the three scripts' figures.
export const noneHint = (query: string, lang: 'en' | 'pa' | 'hi') => SS[/^[\d੦-੯०-९\s]+$/.test(query) ? 'numberHint' : 'noneHint'][lang];
export const SS = {
  inSection: { en: 'Search in', pa: 'ਇਸ ਵਿੱਚ ਖੋਜੋ:', hi: 'इसमें खोजें:' },
  only: { en: 'Only here', pa: 'ਸਿਰਫ਼ ਇੱਥੇ', hi: 'सिर्फ़ यहाँ' },
  all: { en: 'All', pa: 'ਸਭ', hi: 'सभी' },
  everywhere: { en: 'Search everywhere', pa: 'ਹਰ ਥਾਂ ਖੋਜੋ', hi: 'हर जगह खोजें' },
  clear: { en: 'Clear search', pa: 'ਖੋਜ ਮਿਟਾਓ', hi: 'खोज मिटाएँ' },
  one: { en: '1 result', pa: '1 ਨਤੀਜਾ', hi: '1 नतीजा' },
  many: { en: 'results', pa: 'ਨਤੀਜੇ', hi: 'नतीजे' },
  searching: { en: 'Searching…', pa: 'ਖੋਜ ਹੋ ਰਹੀ ਹੈ…', hi: 'खोज रहे हैं…' },
  none: { en: 'No results', pa: 'ਕੋਈ ਨਤੀਜਾ ਨਹੀਂ', hi: 'कोई नतीजा नहीं' },
  noneHint: {
    en: 'Check the spelling or try fewer words. Gurmukhi, English letters and Hindi all work.',
    pa: 'ਸ਼ਬਦ-ਜੋੜ ਦੇਖੋ ਜਾਂ ਘੱਟ ਸ਼ਬਦ ਲਿਖੋ। ਗੁਰਮੁਖੀ, ਅੰਗਰੇਜ਼ੀ ਅੱਖਰ ਅਤੇ ਹਿੰਦੀ ਸਭ ਚੱਲਦੇ ਹਨ।',
    hi: 'वर्तनी देखें या कम शब्द लिखें। गुरमुखी, अंग्रेज़ी अक्षर और हिंदी सब चलते हैं।',
  },
  numberHint: { en: 'Check the number and try again.', pa: 'ਨੰਬਰ ਵੇਖੋ ਅਤੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।', hi: 'नंबर देखें और फिर से कोशिश करें।' }, // only a number was typed
  offline: { en: 'No internet. This search needs a connection.', pa: 'ਇੰਟਰਨੈੱਟ ਨਹੀਂ। ਇਸ ਖੋਜ ਲਈ ਇੰਟਰਨੈੱਟ ਚਾਹੀਦਾ ਹੈ।', hi: 'इंटरनेट नहीं। इस खोज के लिए इंटरनेट चाहिए।' },
  error: { en: 'The search could not be done just now.', pa: 'ਇਸ ਵੇਲੇ ਖੋਜ ਨਹੀਂ ਹੋ ਸਕੀ।', hi: 'अभी खोज नहीं हो सकी।' },
  retry: { en: 'Try again', pa: 'ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ', hi: 'फिर से कोशिश करें' },
  openIn: { en: 'See all in', pa: 'ਸਾਰੇ ਵੇਖੋ:', hi: 'सभी देखें:' },
  words: { en: 'Words', pa: 'ਸ਼ਬਦ', hi: 'शब्द' },
  lessons: { en: 'Lessons', pa: 'ਪਾਠ', hi: 'पाठ' },
  chips: { en: 'Where to search', pa: 'ਕਿੱਥੇ ਖੋਜਣਾ ਹੈ', hi: 'कहाँ खोजना है' },
} satisfies Record<string, L>;

export const resultCount = (n: number, lang: Lang) => (n === 1 ? SS.one[lang] : `${n.toLocaleString('en-IN')} ${SS.many[lang]}`);
export const searchIn = (label: L, lang: Lang) => `${SS.inSection[lang]} ${label[lang]}`;
export const seeAll = (n: number, label: L, lang: Lang) => {
  const total = n.toLocaleString('en-IN');
  return lang === 'pa' ? `${label.pa} ਵਿੱਚ ਸਾਰੇ ${total} ਵੇਖੋ` : lang === 'hi' ? `${label.hi} में सभी ${total} देखें` : `See all ${total} in ${label.en}`;
};
