// Search (feat_search): one search box for the whole app. Plain TypeScript (its only import is the shared matcher), so
// `npm run test:search` can load it in Node. The screen (app/search.tsx) and the hooks (src/search/hooks.ts) hand in
// the content; nothing in this file reads the network or the phone's storage.
//
// How matching works. Every searchable name is turned into a "key": lower case, accents removed, Gurmukhi and
// Devanagari letters written in plain roman letters, and the usual spelling differences of roman Punjabi folded
// together (aa/a, ee/i, oo/u, w/v, z/j, dh/d, bh/b, kh/k, sh/s, doubled letters). A second, looser "skeleton" keeps
// only the consonants, so ਚੰਡੀ ਦੀ ਵਾਰ, चंडी दी वार, "chandi di vaar" and BaniDB's "cha(n)ddee dhee vaar" all meet.
// Small typing mistakes (one letter wrong, missing, extra or swapped; two in long words) still match, scored lower.
//
// History (recent searches and recently opened screens) is kept only on the phone; see src/search/hooks.ts.

// ---------- languages and labels ----------

export type Lang = 'en' | 'pa' | 'hi';
export const LANGS: Lang[] = ['en', 'pa', 'hi'];
export type L = Record<Lang, string>;

// The phone's language decides the first choice; the person can change it on the Search screen.
export function langOf(locale: string | null | undefined): Lang {
  const s = String(locale || '').toLowerCase();
  return s.startsWith('pa') ? 'pa' : s.startsWith('hi') ? 'hi' : 'en';
}

// Every word the Search screen shows. The Punjabi and Hindi lines are our own and are marked needs review until
// a Punjabi and a Hindi speaker have read them (docs/SEARCH.md).
export const S = {
  title: { en: 'Search', pa: 'ਖੋਜ', hi: 'खोज' },
  open: { en: 'Search', pa: 'ਖੋਜੋ', hi: 'खोजें' },
  // Short enough to show whole in the box on a narrow phone (14 Dec review: it was cut off); the hint under the box
  // still names everything that can be searched. Punjabi and Hindi: DRAFT, native check needed (round 3).
  placeholder: { en: 'Search banis, sakhis, names…', pa: 'ਬਾਣੀ, ਸਾਖੀ, ਨਾਮ ਖੋਜੋ…', hi: 'बाणी, साखी, नाम खोजें…' },
  inputLabel: { en: 'Search the whole app', pa: 'ਸਾਰੀ ਐਪ ਵਿੱਚ ਖੋਜੋ', hi: 'पूरे ऐप में खोजें' },
  clear: { en: 'Clear search', pa: 'ਖੋਜ ਮਿਟਾਓ', hi: 'खोज मिटाएँ' },
  hint: {
    en: 'Type a screen, a bani, a name, a sakhi or a few words of Gurbani. Gurmukhi, English letters and Hindi all work.',
    pa: 'ਕੋਈ ਸਕਰੀਨ, ਬਾਣੀ, ਨਾਮ, ਸਾਖੀ ਜਾਂ ਗੁਰਬਾਣੀ ਦੇ ਕੁਝ ਸ਼ਬਦ ਲਿਖੋ। ਗੁਰਮੁਖੀ, ਅੰਗਰੇਜ਼ੀ ਅੱਖਰ ਅਤੇ ਹਿੰਦੀ ਸਭ ਚੱਲਦੇ ਹਨ।',
    hi: 'कोई स्क्रीन, बाणी, नाम, साखी या गुरबाणी के कुछ शब्द लिखें। गुरमुखी, अंग्रेज़ी अक्षर और हिंदी सब चलते हैं।',
  },
  jump: { en: 'Best match', pa: 'ਸਭ ਤੋਂ ਨੇੜਲਾ ਨਤੀਜਾ', hi: 'सबसे सही नतीजा' },
  options: { en: 'More search options', pa: 'ਖੋਜ ਦੇ ਹੋਰ ਵਿਕਲਪ', hi: 'खोज के और विकल्प' },
  searching: { en: 'Searching…', pa: 'ਖੋਜ ਹੋ ਰਹੀ ਹੈ…', hi: 'खोज रहे हैं…' },
  none: {
    en: 'Nothing found. Check the spelling or try fewer words.',
    pa: 'ਕੁਝ ਨਹੀਂ ਮਿਲਿਆ। ਸ਼ਬਦ-ਜੋੜ ਦੇਖੋ ਜਾਂ ਘੱਟ ਸ਼ਬਦ ਲਿਖੋ।',
    hi: 'कुछ नहीं मिला। वर्तनी देखें या कम शब्द लिखें।',
  },
  offline: {
    en: 'No internet: showing what is on this phone. Gurbani lines and Library tracks need the internet.',
    pa: 'ਇੰਟਰਨੈੱਟ ਨਹੀਂ: ਜੋ ਇਸ ਫ਼ੋਨ ਉੱਤੇ ਹੈ ਉਹ ਦਿਖਾ ਰਹੇ ਹਾਂ। ਗੁਰਬਾਣੀ ਦੀਆਂ ਪੰਗਤੀਆਂ ਅਤੇ ਲਾਇਬ੍ਰੇਰੀ ਲਈ ਇੰਟਰਨੈੱਟ ਚਾਹੀਦਾ ਹੈ।',
    hi: 'इंटरनेट नहीं: जो इस फ़ोन पर है वह दिखा रहे हैं। गुरबाणी की पंक्तियों और लाइब्रेरी के लिए इंटरनेट चाहिए।',
  },
  error: {
    en: 'BaniDB could not search just now. The rest of the results are below.',
    pa: 'BaniDB ਇਸ ਵੇਲੇ ਖੋਜ ਨਹੀਂ ਕਰ ਸਕਿਆ। ਬਾਕੀ ਨਤੀਜੇ ਹੇਠਾਂ ਹਨ।',
    hi: 'BaniDB अभी खोज नहीं कर सका। बाकी नतीजे नीचे हैं।',
  },
  retry: { en: 'Try again', pa: 'ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ', hi: 'फिर से कोशिश करें' },
  more: { en: 'Show more', pa: 'ਹੋਰ ਦਿਖਾਓ', hi: 'और दिखाएँ' },
  less: { en: 'Show fewer', pa: 'ਘੱਟ ਦਿਖਾਓ', hi: 'कम दिखाएँ' },
  recent: { en: 'Recent searches', pa: 'ਹਾਲੀਆ ਖੋਜਾਂ', hi: 'हाल की खोजें' },
  opened: { en: 'Recently opened', pa: 'ਹਾਲ ਹੀ ਵਿੱਚ ਖੋਲ੍ਹੇ', hi: 'हाल में खोले गए' },
  continue: { en: 'Continue where you left off', pa: 'ਜਿੱਥੇ ਛੱਡਿਆ ਸੀ ਉੱਥੋਂ ਜਾਰੀ ਰੱਖੋ', hi: 'जहाँ छोड़ा था वहीं से जारी रखें' },
  remove: { en: 'Remove', pa: 'ਹਟਾਓ', hi: 'हटाएँ' },
  removeFrom: { en: 'Remove from history:', pa: 'ਇਤਿਹਾਸ ਵਿੱਚੋਂ ਹਟਾਓ:', hi: 'इतिहास से हटाएँ:' },
  clearAll: { en: 'Clear all', pa: 'ਸਭ ਮਿਟਾਓ', hi: 'सब मिटाएँ' },
  cleared: { en: 'Your searches and opened screens were cleared.', pa: 'ਤੁਹਾਡੀਆਂ ਖੋਜਾਂ ਅਤੇ ਖੋਲ੍ਹੀਆਂ ਸਕਰੀਨਾਂ ਮਿਟਾਈਆਂ ਗਈਆਂ।', hi: 'आपकी खोजें और खोली गई स्क्रीनें मिटा दी गईं।' }, // DRAFT
  undo: { en: 'Undo', pa: 'ਵਾਪਸ ਲਿਆਓ', hi: 'वापस लाएँ' },
  noHistory: {
    en: 'Your searches and the screens you open will show here.',
    pa: 'ਤੁਹਾਡੀਆਂ ਖੋਜਾਂ ਅਤੇ ਖੋਲ੍ਹੀਆਂ ਸਕਰੀਨਾਂ ਇੱਥੇ ਦਿਸਣਗੀਆਂ।',
    hi: 'आपकी खोजें और खोली गई स्क्रीनें यहाँ दिखेंगी।',
  },
  privacy: {
    en: 'Your searches and history stay on this phone only and are never sent to our server. Words you search in Gurbani are sent to BaniDB to find the lines.',
    pa: 'ਤੁਹਾਡੀਆਂ ਖੋਜਾਂ ਅਤੇ ਇਤਿਹਾਸ ਸਿਰਫ਼ ਇਸ ਫ਼ੋਨ ਉੱਤੇ ਰਹਿੰਦੇ ਹਨ, ਸਾਡੇ ਸਰਵਰ ਨੂੰ ਕਦੇ ਨਹੀਂ ਭੇਜੇ ਜਾਂਦੇ। ਗੁਰਬਾਣੀ ਵਿੱਚ ਖੋਜੇ ਸ਼ਬਦ ਪੰਗਤੀਆਂ ਲੱਭਣ ਲਈ BaniDB ਨੂੰ ਭੇਜੇ ਜਾਂਦੇ ਹਨ।',
    hi: 'आपकी खोजें और इतिहास केवल इस फ़ोन पर रहते हैं, हमारे सर्वर को कभी नहीं भेजे जाते। गुरबाणी में खोजे गए शब्द पंक्तियाँ ढूँढने के लिए BaniDB को भेजे जाते हैं।',
  },
  language: { en: 'Language', pa: 'ਭਾਸ਼ਾ', hi: 'भाषा' },
  // Drafts for a native reader to check (docs/NATIVE-READER-LIST.md, 24 Dec 2026).
  clearFilter: { en: 'Clear filter', pa: 'ਫਿਲਟਰ ਹਟਾਓ', hi: 'फ़िल्टर हटाएँ' },
  // A source with no list of banis here, before anything is typed. Draft, 30 Dec 2026.
  sourceHint: { en: 'Type a few words of a line to look in these writings.', pa: 'ਇਨ੍ਹਾਂ ਲਿਖਤਾਂ ਵਿੱਚ ਖੋਜਣ ਲਈ ਕਿਸੇ ਪੰਗਤੀ ਦੇ ਕੁਝ ਸ਼ਬਦ ਲਿਖੋ।', hi: 'इन लिखतों में खोजने के लिए किसी पंक्ति के कुछ शब्द लिखें।' },
  sourceFilter: { en: 'Gurbani from', pa: 'ਗੁਰਬਾਣੀ ਸਰੋਤ', hi: 'गुरबाणी स्रोत' },
  credit: { en: 'Gurbani text from BaniDB.', pa: 'ਗੁਰਬਾਣੀ ਪਾਠ BaniDB ਤੋਂ।', hi: 'गुरबाणी पाठ BaniDB से।' },
  off: { en: 'Search is not switched on in this version of the app.', pa: 'ਇਸ ਐਪ ਵਿੱਚ ਖੋਜ ਹਾਲੇ ਚਾਲੂ ਨਹੀਂ ਹੈ।', hi: 'इस ऐप में खोज अभी चालू नहीं है।' },
  unsure: { en: 'Date to be confirmed', pa: 'ਤਾਰੀਖ਼ ਦੀ ਪੁਸ਼ਟੀ ਬਾਕੀ', hi: 'तारीख़ की पुष्टि बाकी' },
  ang: { en: 'Ang', pa: 'ਅੰਗ', hi: 'अंग' },
  noOpen: {
    en: 'This line opens in Kirtan Pothi, which is not switched on yet.',
    pa: 'ਇਹ ਪੰਗਤੀ ਕੀਰਤਨ ਪੋਥੀ ਵਿੱਚ ਖੁੱਲ੍ਹਦੀ ਹੈ, ਜੋ ਹਾਲੇ ਚਾਲੂ ਨਹੀਂ।',
    hi: 'यह पंक्ति कीर्तन पोथी में खुलती है, जो अभी चालू नहीं है।',
  },
} satisfies Record<string, L>;

export const t = (l: L, lang: Lang) => l[lang] || l.en;

export type Kind = 'go' | 'bani' | 'line' | 'track' | 'name' | 'sakhi' | 'guru' | 'person' | 'event' | 'vyakhya' | 'radio';
export const KINDS: Kind[] = ['go', 'bani', 'line', 'track', 'name', 'sakhi', 'guru', 'person', 'event', 'vyakhya', 'radio'];
export const GROUP: Record<Kind, L> = {
  go: { en: 'App pages', pa: 'ਐਪ ਦੇ ਪੰਨੇ', hi: 'ऐप के पन्ने' }, // not "Screens" (review 14 Dec): plain words
  bani: { en: 'Banis', pa: 'ਬਾਣੀਆਂ', hi: 'बाणियाँ' },
  line: { en: 'Gurbani lines', pa: 'ਗੁਰਬਾਣੀ ਪੰਗਤੀਆਂ', hi: 'गुरबाणी पंक्तियाँ' },
  track: { en: 'Library', pa: 'ਲਾਇਬ੍ਰੇਰੀ', hi: 'लाइब्रेरी' },
  name: { en: 'Baby names', pa: 'ਬੱਚਿਆਂ ਦੇ ਨਾਮ', hi: 'बच्चों के नाम' },
  sakhi: { en: 'Sakhis', pa: 'ਸਾਖੀਆਂ', hi: 'साखियाँ' },
  guru: { en: 'Gurus', pa: 'ਗੁਰੂ ਸਾਹਿਬਾਨ', hi: 'गुरु साहिबान' },
  person: { en: 'Sikh personalities', pa: 'ਸਿੱਖ ਸ਼ਖ਼ਸੀਅਤਾਂ', hi: 'सिख व्यक्तित्व' },
  event: { en: 'Calendar', pa: 'ਕੈਲੰਡਰ', hi: 'कैलेंडर' },
  vyakhya: { en: 'Vyakhya', pa: 'ਵਿਆਖਿਆ', hi: 'व्याख्या' },
  radio: { en: 'Radio', pa: 'ਰੇਡੀਓ', hi: 'रेडियो' },
};

// BaniDB sources (GET /v2/search ...&source=). Neutral labels only, as BaniDB names them.
export type SourceId = 'G' | 'D' | 'B' | 'S' | 'N' | 'A' | 'R';
export type SourceFilter = 'all' | SourceId;
export const SOURCES: SourceId[] = ['G', 'D', 'B', 'S', 'N', 'A', 'R'];
export const SOURCE_LABEL: Record<SourceId | 'mixed' | 'all', L> = {
  all: { en: 'All', pa: 'ਸਭ', hi: 'सभी' },
  G: { en: 'Sri Guru Granth Sahib Ji', pa: 'ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ', hi: 'श्री गुरु ग्रंथ साहिब जी' },
  D: { en: 'Dasam Bani', pa: 'ਦਸਮ ਬਾਣੀ', hi: 'दसम बाणी' },
  B: { en: 'Bhai Gurdas Ji Vaaran', pa: 'ਭਾਈ ਗੁਰਦਾਸ ਜੀ ਵਾਰਾਂ', hi: 'भाई गुरदास जी वारां' },
  S: { en: 'Bhai Gurdas Singh Ji Vaaran', pa: 'ਭਾਈ ਗੁਰਦਾਸ ਸਿੰਘ ਜੀ ਵਾਰਾਂ', hi: 'भाई गुरदास सिंह जी वारां' },
  N: { en: 'Bhai Nand Lal Ji', pa: 'ਭਾਈ ਨੰਦ ਲਾਲ ਜੀ', hi: 'भाई नंद लाल जी' },
  A: { en: 'Amrit Keertan', pa: 'ਅੰਮ੍ਰਿਤ ਕੀਰਤਨ', hi: 'अमृत कीर्तन' },
  R: { en: 'Rehitnamas and other Panthic writings', pa: 'ਰਹਿਤਨਾਮੇ ਅਤੇ ਹੋਰ ਪੰਥਕ ਲਿਖਤਾਂ', hi: 'रहितनामे और अन्य पंथक लिखतें' },
  // BaniDB gives no single source for compiled banis (Rehras Sahib, Ardas and a few others).
  mixed: { en: 'More than one source', pa: 'ਇੱਕ ਤੋਂ ਵੱਧ ਸਰੋਤ', hi: 'एक से अधिक स्रोत' },
};
export const isSource = (v: unknown): v is SourceId => typeof v === 'string' && (SOURCES as string[]).includes(v);

// ---------- text keys ----------

// The matcher itself lives in backend/searchkey.js, the one copy the app and the server share.
import { asWritten, devanagariToGurmukhi, distance, fold, gurmukhiToRoman, hasDevanagari, hasGurmukhiText, keyOf, matchScore, phonetic, skeleton } from '../../backend/searchkey.js';
import type { Key } from '../../backend/searchkey.js';
export { devanagariToGurmukhi, distance, fold, gurmukhiToRoman, hasDevanagari, hasGurmukhiText, keyOf, matchScore, phonetic, skeleton, findRows, filterRows, closestFirst } from '../../backend/searchkey.js';
export type { Key } from '../../backend/searchkey.js';
// English bani names and the plain form of BaniDB's transliteration: no title shows "aradhaas" or "baa(n)Te".
import { otherAids, type AidLine } from '../reading/choice.ts';
import { BANI_NAMES as EN_BANI_NAMES, plainRoman, plainTitle } from '../paath/logic.ts';
import { firstWords, ownBani, ownBaniNames } from '../words/own.ts';

// ---------- items ----------

export type Target =
  | { pathname: string; params?: Record<string, string> }
  | { source: SourceId }; // shows that source's banis on the Search screen itself
export type Item = {
  id: string;
  kind: Kind;
  title: string;
  label?: L; // titles of screens, in the three languages
  gurmukhi?: string;
  hindi?: string;
  own?: { pa?: string; hi?: string }; // our own words for the title in those languages (a story's)
  detail?: string;
  detailOwn?: { pa?: string; hi?: string }; // our own words for the detail in those languages (a name's meaning); searched as they are written
  source?: SourceId | 'mixed';
  unsure?: boolean; // a calendar day that is not confirmed yet
  target: Target | null; // null: shown, but there is nothing to open
  aids?: AidLine; // a Gurbani line: its letters and meanings, shown as chosen (src/reading/choice.ts)
  names: string[]; // what is searched, best first
  extra?: string[]; // searched too, but a match counts for less (artist, meaning, a sakhi's summary)
};
type Prepared = Item & { keys: Key[]; extraKeys: Key[] };
export type Hit = { item: Item; score: number };

const KIND_WEIGHT: Record<Kind, number> = { go: 1.04, bani: 1.02, line: 0.96, track: 0.97, name: 0.95, sakhi: 0.97, guru: 0.98, person: 0.97, event: 0.96, vyakhya: 0.95, radio: 0.94 };

export const titleOf = (it: Item, lang: Lang) => (it.label ? t(it.label, lang) : lang !== 'en' && it.own?.[lang] ? it.own[lang]! : lang === 'pa' && it.gurmukhi ? it.gurmukhi : lang === 'hi' && it.hindi ? it.hindi : it.title);

// ---------- screens (direct jump) ----------

// `about`: one line under the name in the results, for a name that needs it (words in src/chrome/strings.ts).
type Dest = { id: string; label: L; about?: string; href: string; params?: Record<string, string>; flag: string | null; list?: string; alsoFlag?: string; server?: boolean; source?: SourceId; within?: string; withSources?: { href: string; params?: Record<string, string> }; words: string[] };
// `list` is the list the page shows: with nothing published in it the page is not offered (as on Sikh History).
// `flag` is the switch the screen needs (feat_<flag>); `server` means it also needs EXPO_PUBLIC_API_URL in this build.
// `withSources` is where the row opens instead while Granths and Banis (feat_sources) is on.
// `within`: the row whose page this one is too; while that row shows, it answers to these names as well and there is no second row.
// `words` are other names people use, in English, Punjabi and Hindi (and roman Punjabi).
export const DESTINATIONS: Dest[] = [
  { id: 'home', href: '/', flag: null, label: { en: 'Home', pa: 'ਮੁੱਖ ਪੰਨਾ', hi: 'होम' }, words: ['start', 'main', 'ghar', 'mukh panna', 'ਘਰ', 'मुख्य पृष्ठ'] },
  { id: 'nitnem', href: '/nitnem', flag: 'nitnem', label: { en: 'Nitnem', pa: 'ਨਿਤਨੇਮ', hi: 'नितनेम' }, words: ['daily banis', 'daily prayers', 'nitname', 'gutka', 'paath', 'path', 'ਪਾਠ', 'ਗੁਟਕਾ', 'पाठ', 'गुटका'] },
  { id: 'hukamnama', href: '/hukamnama', flag: 'hukamnama', label: { en: 'Hukamnama', pa: 'ਹੁਕਮਨਾਮਾ', hi: 'हुकमनामा' }, words: ['hukam', 'mukhvak', 'mukhwak', 'vaak', 'todays hukamnama', 'daily hukamnama', 'ਮੁੱਖਵਾਕ', 'ਹੁਕਮ', 'मुखवाक', 'हुकम'] },
  { id: 'sggs', href: '/sggs', flag: 'sggs', label: { en: 'Sri Guru Granth Sahib Ji', pa: 'ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ', hi: 'श्री गुरु ग्रंथ साहिब जी' }, words: ['guru granth sahib', 'sggs', 'granth sahib', 'adi granth', 'ang', 'angs', 'ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ', 'ਆਦਿ ਗ੍ਰੰਥ', 'गुरु ग्रंथ साहिब'] },
  { id: 'dasam', href: '/search', params: { source: 'D' }, source: 'D', withSources: { href: '/granths/source', params: { src: 'D' } }, flag: null, label: { en: 'Dasam Granth (Dasam Bani)', pa: 'ਦਸਮ ਗ੍ਰੰਥ (ਦਸਮ ਬਾਣੀ)', hi: 'दसम ग्रंथ (दसम बाणी)' }, words: ['dasam granth', 'dasam bani', 'dasam', 'sri dasam granth', 'ਦਸਮ ਗ੍ਰੰਥ', 'ਦਸਮ ਬਾਣੀ', 'दसम ग्रंथ', 'दसम बाणी'] },
  // Granths and Banis (feat_sources): its list and each source's own entry, with BaniDB's source names.
  { id: 'granths', href: '/granths', flag: 'sources', label: { en: 'Granths and Banis', pa: 'ਗ੍ਰੰਥ ਅਤੇ ਬਾਣੀਆਂ', hi: 'ग्रंथ और बाणियाँ' }, words: ['granths', 'granth', 'sources', 'ਗ੍ਰੰਥ', 'ग्रंथ'] },
  { id: 'banis', href: '/granths/banis', flag: 'sources', label: { en: 'Banis (all, in folders)', pa: 'ਬਾਣੀਆਂ (ਸਾਰੀਆਂ, ਫੋਲਡਰਾਂ ਵਿੱਚ)', hi: 'बाणियाँ (सभी, फ़ोल्डरों में)' }, words: ['banis', 'bani list', 'all banis', 'ਬਾਣੀਆਂ', 'बाणियाँ'] },
  { id: 'bhaigurdas', href: '/granths/source', params: { src: 'B' }, flag: 'sources', label: { en: 'Bhai Gurdas Ji Vaaran', pa: 'ਭਾਈ ਗੁਰਦਾਸ ਜੀ ਵਾਰਾਂ', hi: 'भाई गुरदास जी वारां' }, words: ['bhai gurdas', 'bhai gurdas vaaran', 'vaaran bhai gurdas', 'ਭਾਈ ਗੁਰਦਾਸ', 'भाई गुरदास'] },
  { id: 'bhaigurdassingh', href: '/granths/source', params: { src: 'S' }, flag: 'sources', label: { en: 'Bhai Gurdas Singh Ji Vaaran', pa: 'ਭਾਈ ਗੁਰਦਾਸ ਸਿੰਘ ਜੀ ਵਾਰਾਂ', hi: 'भाई गुरदास सिंह जी वारां' }, words: ['bhai gurdas singh', 'gurdas singh', 'ਭਾਈ ਗੁਰਦਾਸ ਸਿੰਘ', 'भाई गुरदास सिंह'] },
  { id: 'nandlal', href: '/granths/source', params: { src: 'N' }, flag: 'sources', label: { en: 'Bhai Nand Lal Ji', pa: 'ਭਾਈ ਨੰਦ ਲਾਲ ਜੀ', hi: 'भाई नंद लाल जी' }, words: ['bhai nand lal', 'nand lal', 'ਭਾਈ ਨੰਦ ਲਾਲ', 'भाई नंद लाल'] },
  { id: 'amritkeertan', href: '/granths/keertan', flag: 'sources', label: { en: 'Amrit Keertan', pa: 'ਅੰਮ੍ਰਿਤ ਕੀਰਤਨ', hi: 'अमृत कीर्तन' }, words: ['amrit kirtan', 'ਅੰਮ੍ਰਿਤ ਕੀਰਤਨ', 'अमृत कीर्तन'] },
  { id: 'rehit', href: '/granths/source', params: { src: 'R' }, flag: 'sources', label: { en: 'Rehitnamas and Rehat Maryada', pa: 'ਰਹਿਤਨਾਮੇ ਅਤੇ ਰਹਿਤ ਮਰਯਾਦਾ', hi: 'रहितनामे और रहित मर्यादा' }, words: ['rehitnama', 'rehatnama', 'rehat maryada', 'rehit maryada', 'ਰਹਿਤਨਾਮਾ', 'ਰਹਿਤ ਮਰਯਾਦਾ', 'रहितनामा', 'रहित मर्यादा'] },
  { id: 'simran', href: '/simran', flag: 'simran', label: { en: 'Simran', pa: 'ਸਿਮਰਨ', hi: 'सिमरन' }, words: ['naam simran', 'naam jaap', 'counter', 'mala', 'jaap counter', 'ਨਾਮ ਸਿਮਰਨ', 'ਮਾਲਾ', 'नाम सिमरन', 'माला'] },
  { id: 'sakhis', href: '/sakhis', flag: 'sakhis', label: { en: 'Sakhis', pa: 'ਸਾਖੀਆਂ', hi: 'साखियाँ' }, words: ['sakhi', 'stories', 'story', 'saakhi', 'ਸਾਖੀ', 'ਕਹਾਣੀਆਂ', 'साखी', 'कहानियाँ'] },
  { id: 'gurus', href: '/gurus', flag: 'gurus', label: { en: 'The Ten Gurus', pa: 'ਦਸ ਗੁਰੂ ਸਾਹਿਬਾਨ', hi: 'दस गुरु साहिबान' }, words: ['the gurus', 'ਗੁਰੂ ਸਾਹਿਬਾਨ', 'गुरु साहिबान', 'gurus', 'ten gurus', 'das guru', 'guru sahiban', 'ਦਸ ਗੁਰੂ', 'दस गुरु'] },
  { id: 'calendar', href: '/calendar', flag: 'calendar', label: { en: 'Calendar', pa: 'ਕੈਲੰਡਰ', hi: 'कैलेंडर' }, words: ['gurpurab', 'gurpurabs', 'nanakshahi', 'jantri', 'sangrand', 'dates', 'ਜੰਤਰੀ', 'ਗੁਰਪੁਰਬ', 'ਨਾਨਕਸ਼ਾਹੀ', 'जंत्री', 'गुरपुरब'] },
  { id: 'radio', href: '/radio', flag: 'radio', label: { en: 'Radio', pa: 'ਰੇਡੀਓ', hi: 'रेडियो' }, words: ['live kirtan', 'sikhnet', 'live radio', 'ਲਾਈਵ ਕੀਰਤਨ', 'लाइव कीर्तन'] },
  { id: 'amritvela', href: '/amritvela', flag: 'amritvela', label: { en: 'Amritvela Trust', pa: 'ਅੰਮ੍ਰਿਤ ਵੇਲਾ ਟਰੱਸਟ', hi: 'अमृत वेला ट्रस्ट' }, words: ['amritvela', 'amrit vela', 'ਅੰਮ੍ਰਿਤ ਵੇਲਾ', 'अमृत वेला', 'अमृतवेला'] },
  { id: 'rakhya', href: '/rakhya', flag: 'rakhya', label: { en: 'Sankat Mochan Shabad', pa: 'ਸੰਕਟ ਮੋਚਨ ਸ਼ਬਦ', hi: 'संकट मोचन शबद' }, words: ['sankat mochan', 'sankatmochan', 'gur shabad sidhi', 'shardha puran', 'sharda pooran', 'dukh bhanjani', 'vidhi', 'mahatam', 'rakhya', 'rakhiya', 'rakhia', 'rakhya de shabad', 'rakhiya ke shabad', 'raksha', 'protection', 'tati vao', 'taati vao', '108 times', 'ਸੰਕਟ ਮੋਚਨ', 'ਵਿਧੀ', 'ਰੱਖਿਆ', 'ਰਖਿਆ', 'संकट मोचन', 'विधि', 'रक्षा'] },
  { id: 'meditative', href: '/meditative', flag: 'meditative', label: { en: 'Meditative Gurbani', pa: 'ਧਿਆਨ ਲਈ ਗੁਰਬਾਣੀ', hi: 'ध्यान के लिए गुरबाणी' }, words: ['meditative', 'meditation', 'meditate', 'dhyan', 'calm', 'peaceful', 'sleep', 'relax', 'waheguru simran', 'ਧਿਆਨ', 'ਸ਼ਾਂਤ', 'ध्यान', 'शांत'] },
  { id: 'names', href: '/names', flag: 'names', label: { en: 'Baby names', pa: 'ਬੱਚਿਆਂ ਦੇ ਨਾਮ', hi: 'बच्चों के नाम' }, words: ['names', 'naam karan', 'naamkaran', 'sikh names', 'punjabi names', 'ਨਾਮ', 'ਨਾਮਕਰਨ', 'नाम', 'नामकरण'] },
  { id: 'learn', href: '/learn', flag: 'games', alsoFlag: 'gurmukhi', label: { en: 'Learn Gurmukhi / Punjabi', pa: 'ਗੁਰਮੁਖੀ / ਪੰਜਾਬੀ ਸਿੱਖੋ', hi: 'गुरमुखी / पंजाबी सीखें' }, words: ['learn', 'games', 'game', 'kids', 'children', 'bachche', 'ਬੱਚੇ', 'बच्चे', 'learn punjabi', 'learn gurmukhi', 'punjabi games', 'bubble games', 'sikho', 'gurmukhi', 'punjabi', 'painti', 'alphabet', 'letters', 'akhar', 'ਖੇਡਾਂ', 'ਸਿੱਖੋ', 'ਪੈਂਤੀ', 'ਗੁਰਮੁਖੀ', 'ਅੱਖਰ', 'खेल', 'सीखें', 'गुरमुखी', 'पैंती'] },
  { id: 'painti', href: '/learn/barakhadi', flag: 'barakhadi', label: { en: 'Painti Akhri', pa: 'ਪੈਂਤੀ ਅੱਖਰੀ', hi: 'पैंती अक्खरी' }, about: 'Letters with vowel signs', words: ['painti akhri', 'painti', 'penti akhri', 'painti akhari', 'letters with vowel signs', 'barakhadi', 'barakhari', 'baarakhadi', 'laga matra', 'ਪੈਂਤੀ', 'ਪੈਂਤੀ ਅੱਖਰੀ', 'ਬਾਰਾਖੜੀ', 'ਬਾਰਾਂਖੜੀ', 'पैंती', 'बारहखड़ी', 'बाराखड़ी'] },
  { id: 'harmonium', href: '/harmonium', flag: 'harmonium', label: { en: 'Learn Harmonium', pa: 'ਹਾਰਮੋਨੀਅਮ ਸਿੱਖੋ', hi: 'हारमोनियम सीखें' }, words: ['harmonium', 'ਹਾਰਮੋਨੀਅਮ', 'हारमोनियम', 'baaja', 'vaja', 'peti', 'harmonium keys', 'harmonium notes', 'sargam', 'ਵਾਜਾ', 'ਬਾਜਾ', 'बाजा', 'पेटी'] },
  { id: 'library', href: '/library', flag: 'library', server: true, label: { en: 'Library', pa: 'ਲਾਇਬ੍ਰੇਰੀ', hi: 'लाइब्रेरी' }, words: ['audio', 'albums', 'recordings', 'sikhlive', 'downloads', 'ਰਿਕਾਰਡਿੰਗ', 'रिकॉर्डिंग'] },
  { id: 'pothi', href: '/pothi', flag: 'pothi', label: { en: 'Kirtan Pothi', pa: 'ਕੀਰਤਨ ਪੋਥੀ', hi: 'कीर्तन पोथी' }, words: ['pothi', 'find a shabad', 'shabad', 'my gutka', 'ਪੋਥੀ', 'ਸ਼ਬਦ', 'पोथी', 'शबद'] },
  { id: 'vyakhya', href: '/vyakhya', flag: 'vyakhya', label: { en: 'Vyakhya', pa: 'ਵਿਆਖਿਆ', hi: 'व्याख्या' }, words: ['viakhia', 'vyakhia', 'katha of bani', 'explanation', 'arth', 'meanings', 'ਅਰਥ', 'अर्थ'] },
  { id: 'affirmations', href: '/affirmations', flag: 'affirmations', label: { en: 'Positive affirmations', pa: 'ਸਕਾਰਾਤਮਕ ਕਥਨ', hi: 'सकारात्मक कथन' }, words: ['affirmation', 'affirmations', 'subliminal', 'positive words', 'chardi kala', 'ਚੜ੍ਹਦੀ ਕਲਾ', 'चढ़दी कला'] },
  { id: 'gurdwaras', href: '/gurdwaras', flag: 'gurdwaras', label: { en: 'Gurdwaras', pa: 'ਗੁਰਦੁਆਰੇ', hi: 'गुरुद्वारे' }, words: ['gurdwaras near me', 'ਮੇਰੇ ਨੇੜੇ ਦੇ ਗੁਰਦੁਆਰੇ', 'मेरे पास के गुरुद्वारे', 'gurdwara', 'gurudwara', 'find gurdwara', 'ਗੁਰਦੁਆਰਾ', 'ਗੁਰਦੁਆਰੇ', 'गुरुद्वारा', 'गुरुद्वारे'] },
  { id: 'familytree', href: '/familytree', flag: 'familytree', label: { en: 'Family tree', pa: 'ਪਰਿਵਾਰ ਦਾ ਰੁੱਖ', hi: 'परिवार का वृक्ष' }, words: ['family', 'vansh', 'ancestors', 'parivar', 'ਪਰਿਵਾਰ', 'ਵੰਸ਼', 'परिवार', 'वंश'] },
  { id: 'feedback', href: '/feedback', params: { from: 'search' }, flag: 'feedback', server: true, label: { en: 'Send feedback', pa: 'ਸੁਝਾਅ ਭੇਜੋ', hi: 'सुझाव भेजें' }, words: ['feedback', 'report a mistake', 'suggestion', 'mistake', 'ਸੁਝਾਅ', 'ਗਲਤੀ', 'सुझाव', 'गलती'] },
  { id: 'settings', href: '/settings', flag: null, label: { en: 'Settings', pa: 'ਸੈਟਿੰਗਾਂ', hi: 'सेटिंग्स' }, words: ['options', 'preferences', 'ਸੈਟਿੰਗ', 'सेटिंग'] },
  { id: 'listen', href: '/listen', flag: 'listen', label: { en: 'Listen', pa: 'ਸੁਣੋ', hi: 'सुनें' }, words: ['kirtan player', 'player', 'ਸੁਣੋ', 'सुनें'] },
  { id: 'saved', href: '/favorites', flag: null, label: { en: 'Saved', pa: 'ਸੰਭਾਲੇ ਹੋਏ', hi: 'सहेजे गए' }, words: ['favourites', 'favorites', 'bookmarks', 'saved banis', 'ਸੰਭਾਲੇ', 'सहेजे'] },
  { id: 'voice', href: '/voice', flag: 'voice', label: { en: 'Hear your lessons', pa: 'ਆਪਣੇ ਸਬਕ ਸੁਣੋ', hi: 'अपने सबक सुनें' }, about: 'Punjabi and Harmonium lessons, read aloud', words: ['voice tutor', 'read aloud', 'voice', 'tutor', 'listen to lessons', 'ਵੌਇਸ ਟਿਊਟਰ', 'ਆਵਾਜ਼ ਅਧਿਆਪਕ', 'ਅਧਿਆਪਕ', 'वॉइस ट्यूटर', 'शिक्षक'] },
  { id: 'account', href: '/account', flag: 'accounts', server: true, label: { en: 'Save my progress online', pa: 'ਮੇਰੀ ਤਰੱਕੀ ਆਨਲਾਈਨ ਸੰਭਾਲੋ', hi: 'मेरी प्रगति ऑनलाइन सहेजें' }, words: ['account', 'sign in', 'login', 'backup', 'ਅਕਾਊਂਟ', 'अकाउंट'] },
  // The rest of More's tiles, and the pages people look for by an everyday word (H35, 24 December 2026). Each label is the
  // one its own screen or tile shows; test: src/search/pages.test.mjs keeps every tile of More in this list.
  { id: 'dailyhukamnama', href: '/daily-hukamnama', flag: 'daily_hukamnama', server: true, within: 'hukamnama', label: { en: "Today's Hukamnama", pa: 'ਅੱਜ ਦਾ ਹੁਕਮਨਾਮਾ', hi: 'आज का हुकमनामा' }, words: ['hukamnama audio', 'listen to hukamnama', 'harmandir sahib hukamnama', 'golden temple hukamnama', 'darbar sahib hukamnama', 'ਦਰਬਾਰ ਸਾਹਿਬ ਹੁਕਮਨਾਮਾ', 'दरबार साहिब हुकमनामा'] },
  { id: 'dailyquote', href: '/daily-quote', flag: 'daily_quote', label: { en: 'Pangti of the day', pa: 'ਅੱਜ ਦੀ ਪੰਗਤੀ', hi: 'आज की पंक्ति' }, words: ['pangti', 'quote', 'daily quote', 'line of the day', 'wallpaper', 'ਪੰਗਤੀ', 'ਵਾਲਪੇਪਰ', 'पंक्ति', 'वॉलपेपर'] },
  { id: 'statuscards', href: '/status-cards', flag: 'status_cards', label: { en: 'Status cards', pa: 'ਸਟੇਟਸ ਕਾਰਡ', hi: 'स्टेटस कार्ड' }, words: ['status', 'whatsapp status', 'share card', 'cards', 'greeting', 'ਸਟੇਟਸ', 'स्टेटस'] },
  { id: 'gutkas', href: '/gutkas', flag: 'gutkas_pothi', label: { en: 'Gutkas and Pothi Sahib', pa: 'ਗੁਟਕੇ ਅਤੇ ਪੋਥੀ ਸਾਹਿਬ', hi: 'गुटके और पोथी साहिब' }, words: ['gutkas', 'pothi sahib', 'pothis', 'prayer book', 'ਗੁਟਕੇ', 'ਪੋਥੀਆਂ', 'गुटके', 'पोथियाँ'] },
  { id: 'kirtanlibrary', href: '/kirtan-library', flag: 'kirtan_library', server: true, label: { en: 'Kirtan library', pa: 'ਕੀਰਤਨ ਲਾਇਬ੍ਰੇਰੀ', hi: 'कीर्तन लाइब्रेरी' }, words: ['kirtan', 'keertan', 'raag', 'raga', 'ragi', 'ragis', 'shabad kirtan', 'gurbani music', 'ਕੀਰਤਨ', 'ਰਾਗ', 'ਰਾਗੀ', 'कीर्तन', 'राग', 'रागी'] },
  { id: 'singkirtan', href: '/kirtan-karaoke', flag: 'kirtan_library', server: true, label: { en: 'Sing Kirtan', pa: 'ਕੀਰਤਨ ਗਾਓ', hi: 'कीर्तन गाएँ' }, words: ['karaoke', 'kirtan karaoke', 'sing', 'sing along', 'gaana', 'ਕਰਾਓਕੇ', 'ਗਾਓ', 'कराओके', 'गाएँ'] },
  { id: 'paath', href: '/paath', flag: 'paath_audio', label: { en: 'Paath audio', pa: 'ਪਾਠ ਆਡੀਓ', hi: 'पाठ ऑडियो' }, words: ['paath recording', 'listen to paath', 'bani audio', 'nitnem audio', 'path audio', 'ਪਾਠ ਸੁਣੋ', 'पाठ सुनें'] },
  { id: 'nitnempaths', href: '/library/artists', params: { heading: 'Nitnem and Paths' }, flag: 'library', server: true, label: { en: 'Nitnem and Paths', pa: 'ਨਿਤਨੇਮ ਅਤੇ ਪਾਠ', hi: 'नितनेम और पाठ' }, words: ['nitnem recordings', 'path recordings', 'paath by reciter', 'whole paath', 'ਪਾਠ ਰਿਕਾਰਡਿੰਗ', 'पाठ रिकॉर्डिंग'] },
  { id: 'sikhnetplay', href: '/sikhnet-play', flag: 'sikhnet_links', label: { en: 'SikhNet Play', pa: 'ਸਿੱਖਨੈੱਟ ਪਲੇ', hi: 'सिखनेट प्ले' }, words: ['sikhnet tracks', 'sikhnet music', 'ਸਿੱਖਨੈੱਟ', 'सिखनेट'] },
  { id: 'katha', href: '/katha', flag: 'katha', label: { en: 'Katha', pa: 'ਕਥਾ', hi: 'कथा' }, words: ['kathavachak', 'kathakar', 'discourse', 'giani', 'ਕਥਾਵਾਚਕ', 'ਗਿਆਨੀ', 'कथावाचक', 'ज्ञानी'] },
  { id: 'dhadi', href: '/dhadi', flag: 'dhadi', label: { en: 'Dhadi Vaar and SikhSong', pa: 'ਢਾਡੀ ਵਾਰ ਅਤੇ ਸਿੱਖ ਗੀਤ', hi: 'ढाडी वार और सिख गीत' }, words: ['dhadi', 'dhadi jatha', 'kavishari', 'sikh songs', 'religious songs', 'ਢਾਡੀ', 'ਕਵੀਸ਼ਰੀ', 'ਧਾਰਮਿਕ ਗੀਤ', 'ढाडी', 'ढाडी', 'धार्मिक गीत'] },
  { id: 'speeches', href: '/speeches', flag: 'speeches', label: { en: 'Speeches', pa: 'ਭਾਸ਼ਣ', hi: 'भाषण' }, words: ['speech', 'lecture', 'lectures', 'talks', 'ਲੈਕਚਰ', 'लेक्चर'] },
  { id: 'videos', href: '/videos', flag: 'videos', label: { en: 'Videos', pa: 'ਵੀਡੀਓ', hi: 'वीडियो' }, words: ['video', 'watch', 'youtube', 'live from golden temple', 'live darbar sahib', 'darbar sahib', 'golden temple', 'ਦਰਬਾਰ ਸਾਹਿਬ', 'दरबार साहिब', 'स्वर्ण मंदिर'] },
  { id: 'ask', href: '/ask', flag: 'ask_pages', label: { en: 'Ask Sangat Saathi', pa: 'ਸੰਗਤ ਸਾਥੀ ਨੂੰ ਪੁੱਛੋ', hi: 'संगत साथी से पूछें' }, words: ['ask', 'question', 'questions', 'help', 'answers', 'ai', 'ਸਵਾਲ', 'ਪੁੱਛੋ', 'सवाल', 'पूछें'] },
  { id: 'history', href: '/history', flag: 'history', label: { en: 'Sikh History', pa: 'ਸਿੱਖ ਇਤਿਹਾਸ', hi: 'सिख इतिहास' }, words: ['history', 'itihas', 'bhagats', 'gursikhs', 'sahibzade', 'ਇਤਿਹਾਸ', 'ਭਗਤ', 'इतिहास', 'भगत'] },
  { id: 'news', href: '/news', flag: 'news', server: true, label: { en: 'News', pa: 'ਖ਼ਬਰਾਂ', hi: 'समाचार' }, words: ['khabran', 'khabar', 'headlines', 'newspaper', 'akhbar', 'ਖਬਰਾਂ', 'ਅਖ਼ਬਾਰ', 'खबरें', 'ख़बरें', 'अख़बार'] },
  { id: 'kirat', href: '/kirat', flag: 'kirat', server: true, label: { en: 'Kirat Kamai', pa: 'ਕਿਰਤ ਕਮਾਈ', hi: 'किरत कमाई' }, words: ['kirat', 'kamai', 'jobs', 'job', 'work', 'business', 'businesses', 'services', 'kaam', 'naukri', 'ਕੰਮ', 'ਨੌਕਰੀ', 'ਕਾਰੋਬਾਰ', 'काम', 'नौकरी', 'कारोबार'] },
  { id: 'professionals', href: '/professionals', flag: 'professionals', server: true, label: { en: 'Punjabi and Sikh Professionals', pa: 'ਪੰਜਾਬੀ ਅਤੇ ਸਿੱਖ ਪੇਸ਼ੇਵਰ', hi: 'पंजाबी और सिख पेशेवर' }, words: ['ਪੇਸ਼ੇਵਰ', 'पेशेवर', 'professionals', 'advocate', 'lawyer', 'doctor', 'accountant', 'vakil', 'ਵਕੀਲ', 'ਡਾਕਟਰ', 'ਪੇਸ਼ਾ', 'वकील', 'डॉक्टर', 'पेशा'] },
  { id: 'seva', href: '/seva', flag: 'points', label: { en: 'Seva and streak', pa: 'ਸੇਵਾ ਅਤੇ ਲੜੀ', hi: 'सेवा और सिलसिला' }, words: ['seva', 'sewa', 'streak', 'diya', 'points', 'my days', 'ਸੇਵਾ', 'ਦੀਵਾ', 'सेवा', 'दीया'] },
  { id: 'credits', href: '/credits', flag: 'credits_page', label: { en: 'Credits', pa: 'ਧੰਨਵਾਦ ਸੂਚੀ', hi: 'आभार' }, words: ['sources of the app', 'licences', 'licenses', 'fonts', 'thanks', 'ਧੰਨਵਾਦ', 'धन्यवाद'] },
  // Pages inside Settings and other sections.
  { id: 'privacy', href: '/privacy', flag: null, label: { en: 'Privacy policy', pa: 'ਪਰਦੇਦਾਰੀ ਨੀਤੀ', hi: 'गोपनीयता नीति' }, words: ['privacy', 'my data', 'policy', 'ਪਰਦੇਦਾਰੀ', 'गोपनीयता'] },
  { id: 'speak', href: '/learn/speak', flag: 'speak', label: { en: 'Speak Punjabi', pa: 'ਪੰਜਾਬੀ ਬੋਲੋ', hi: 'पंजाबी बोलिए' }, words: ['speak', 'speaking', 'spoken punjabi', 'talk in punjabi', 'conversation', 'bolna', 'ਬੋਲਣਾ', 'ਬੋਲੋ', 'बोलना', 'बोलिए', 'पंजाबी बोलें'] },
  { id: 'mygurdwaras', href: '/my-gurdwaras', flag: 'gurdwara_follow', label: { en: 'My Gurdwaras', pa: 'ਮੇਰੇ ਗੁਰਦੁਆਰੇ', hi: 'मेरे गुरुद्वारे' }, words: ['followed gurdwaras', 'visited gurdwaras', 'saved gurdwaras'] },
  { id: 'alarm', href: '/settings', params: { page: 'reminders' }, flag: 'kirtan_alarm', label: { en: 'Gurbani alarm', pa: 'ਗੁਰਬਾਣੀ ਅਲਾਰਮ', hi: 'गुरबाणी अलार्म' }, words: ['alarm', 'alarm clock', 'wake up', 'wake me up', 'ਅਲਾਰਮ', 'अलार्म'] },
  { id: 'reminders', href: '/settings', params: { page: 'reminders' }, flag: null, label: { en: 'Reminders and alarm', pa: 'ਯਾਦ-ਦਹਾਨੀਆਂ ਅਤੇ ਅਲਾਰਮ', hi: 'रिमाइंडर और अलार्म' }, words: ['reminders', 'reminder', 'notifications', 'notification', 'ਯਾਦ-ਦਹਾਨੀਆਂ', 'ਸੂਚਨਾਵਾਂ', 'रिमाइंडर', 'सूचनाएँ'] },
  { id: 'keyboard', href: '/settings', params: { page: 'language' }, flag: 'keyboard', label: { en: 'Language and typing', pa: 'ਭਾਸ਼ਾ ਅਤੇ ਟਾਈਪ ਕਰਨਾ', hi: 'भाषा और टाइप करना' }, words: ['keyboard', 'punjabi keyboard', 'gurmukhi keyboard', 'hindi keyboard', 'typing', 'language', 'app language', 'bhasha', 'ਕੀਬੋਰਡ', 'ਭਾਸ਼ਾ', 'कीबोर्ड', 'भाषा'] },
  { id: 'letters', href: '/settings', params: { page: 'reading' }, flag: null, label: { en: 'Letters and meanings', pa: 'ਅੱਖਰ ਅਤੇ ਅਰਥ', hi: 'अक्षर और अर्थ' }, words: ['english letters', 'hindi letters', 'roman', 'roman letters', 'transliteration', 'meaning', 'translation', 'ਅੰਗਰੇਜ਼ੀ ਅੱਖਰ', 'ਹਿੰਦੀ ਅੱਖਰ', 'ਰੋਮਨ', 'अंग्रेज़ी अक्षर', 'हिंदी अक्षर', 'रोमन'] },
  { id: 'display', href: '/settings', params: { page: 'display' }, flag: null, label: { en: 'Text size and appearance', pa: 'ਅੱਖਰਾਂ ਦਾ ਆਕਾਰ ਅਤੇ ਦਿੱਖ', hi: 'अक्षरों का आकार और रूप-रंग' }, words: ['text size', 'font size', 'theme', 'colour', 'color', 'bigger letters', 'dark mode', 'night mode', 'appearance', 'ਗੂੜ੍ਹਾ ਮੋਡ', 'ਵੱਡੇ ਅੱਖਰ', 'गहरा मोड', 'बड़े अक्षर', 'थीम', 'ਥੀਮ'] },
  { id: 'routine', href: '/amritvela-routine', flag: 'amritvela_routine', label: { en: 'Amritvela routine', pa: 'ਅੰਮ੍ਰਿਤ ਵੇਲੇ ਦਾ ਨੇਮ', hi: 'अमृत वेले का नियम' }, words: ['morning routine', 'my morning nitnem', 'ਸਵੇਰ ਦਾ ਨਿਤਨੇਮ', 'सुबह का नितनेम'] },
  { id: 'sehajpaath', href: '/sehaj-paath', flag: 'sehaj', label: { en: 'Sehaj Paath', pa: 'ਸਹਿਜ ਪਾਠ', hi: 'सहज पाठ' }, words: ['sahaj paath', 'sehaj path', 'whole granth audio'] },
  { id: 'terms', list: 'sikh_terms', href: '/terms', flag: 'sikh_terms', label: { en: 'Sikh terms and meanings', pa: 'ਸਿੱਖ ਸ਼ਬਦਾਵਲੀ ਅਤੇ ਅਰਥ', hi: 'सिख शब्दावली और अर्थ' }, words: ['terms', 'glossary', 'dictionary', 'meaning of words', 'ਸ਼ਬਦਾਵਲੀ', 'शब्दावली'] },
  { id: 'personalities', list: 'personalities', href: '/personalities', flag: 'personalities', label: { en: 'Sikh personalities and martyrs', pa: 'ਸਿੱਖ ਸ਼ਖ਼ਸੀਅਤਾਂ ਅਤੇ ਸ਼ਹੀਦ', hi: 'सिख व्यक्तित्व और शहीद' }, words: ['martyrs', 'shaheed', 'shahid', 'great sikhs', 'personalities', 'ਸ਼ਹੀਦ', 'शहीद'] },
  { id: 'topics', list: 'topics', href: '/topics', flag: 'topics', label: { en: 'Know Sikhi', pa: 'ਸਿੱਖੀ ਨੂੰ ਜਾਣੋ', hi: 'सिखी को जानें' }, words: ['know sikhi', 'encyclopedia', 'bhagat', 'takht', 'beliefs', 'ਭਗਤ', 'भगत'] },
  { id: 'questions', list: 'questions', href: '/questions', flag: 'questions', label: { en: 'Common questions', pa: 'ਆਮ ਸਵਾਲ', hi: 'आम सवाल' }, words: ['questions', 'faq', 'answers', 'five ks', 'why turban', 'what is langar', 'ਸਵਾਲ', 'सवाल'] },
  { id: 'journeys', list: 'journeys', href: '/journeys', flag: 'journeys', label: { en: 'Journeys of Guru Nanak Dev Ji', pa: 'ਗੁਰੂ ਨਾਨਕ ਦੇਵ ਜੀ ਦੀਆਂ ਉਦਾਸੀਆਂ', hi: 'गुरु नानक देव जी की उदासियाँ' }, words: ['udasi', 'udasis', 'udasiyan', 'journeys', 'travels', 'ਉਦਾਸੀਆਂ', 'उदासियाँ'] },
  { id: 'pictures', list: 'pictures', href: '/pictures', flag: 'pictures', label: { en: 'Pictures', pa: 'ਤਸਵੀਰਾਂ', hi: 'तस्वीरें' }, words: ['photos', 'pictures', 'images', 'paintings', 'guru photo', 'ਤਸਵੀਰ', 'तस्वीर', 'फोटो'] },
  { id: 'aboutsikhism', list: 'about_sikhism', href: '/about-sikhism', flag: 'about_sikhism', label: { en: 'About Sikhism', pa: 'ਸਿੱਖ ਧਰਮ ਬਾਰੇ', hi: 'सिख धर्म के बारे में' }, words: ['sikhism', 'sikhi', 'what is sikhism', 'ਸਿੱਖੀ', 'सिखी'] },
  { id: 'historicgurdwaras', list: 'historic_gurdwaras', href: '/historic-gurdwaras', flag: 'historic_gurdwaras', label: { en: 'Historical Gurdwaras', pa: 'ਇਤਿਹਾਸਕ ਗੁਰਦੁਆਰੇ', hi: 'ऐतिहासिक गुरुद्वारे' }, words: ['historic gurdwaras', 'takht', 'takhts', 'panj takht', 'akal takht', 'ਤਖ਼ਤ', 'तख़्त'] },
];

export function destinationItems(on: (flag: string) => boolean, hasServer: boolean, filled: (list: string) => boolean = () => true): Item[] {
  const sources = on('sources');
  const regroup = on('granths_regroup') && sources && on('gutkas_pothi'); // then "Granths and Banis" is "Granths"
  const shown = DESTINATIONS.filter((d) => (!d.flag || on(d.flag) || (!!d.alsoFlag && on(d.alsoFlag))) && (!d.server || hasServer) && (!d.list || filled(d.list)));
  return shown.filter((d) => !d.within || !shown.some((x) => x.id === d.within)).map((d) => {
    const inside = DESTINATIONS.filter((x) => x.within === d.id).flatMap((x) => [x.label.en, x.label.pa, x.label.hi, ...x.words]);
    const label = regroup && d.id === 'granths' ? { en: 'Granths', pa: 'ਗ੍ਰੰਥ', hi: 'ग्रंथ' } : d.label;
    const w = sources ? d.withSources : undefined;
    const target: Target = w ? { pathname: w.href, ...(w.params ? { params: w.params } : {}) }
      : d.source ? { source: d.source } : { pathname: d.href, ...(d.params ? { params: d.params } : {}) };
    return { id: 'go:' + d.id, kind: 'go' as const, title: label.en, label, ...(d.about ? { detail: d.about } : {}), target, names: [...new Set([label.en, label.pa, label.hi, ...firstWords(label), ...(label === d.label ? [] : [d.label.en, d.label.pa, d.label.hi]), ...d.words, ...inside])] };
  });
}

// ---------- banis (every bani BaniDB lists, from src/search/banis.json) ----------

export type BaniRow = { id: number; token: string; gurmukhi: string; en: string; hi: string; source: string | null };
// The names people usually type, for banis whose BaniDB transliteration reads differently. Our own words.
export const BANI_NAMES: Record<number, string[]> = {
  1: ['Gur Mantar'], 2: ['Japji Sahib', 'Japuji'], 3: ['Shabad Hazare'], 4: ['Jaap Sahib'], 5: ['Shabad Hazare Patshahi 10'],
  6: ['Tav Prasad Savaiye', 'Sudha Savaiye', 'Swaiye'], 7: ['Tav Prasad Savaiye (Deenan Ki)'], 8: ['Akal Ustat Chaupai'], 9: ['Chaupai Sahib', 'Benti Chaupai'],
  10: ['Anand Sahib'], 11: ['Laavan', 'Lavan', 'Anand Karaj'], 12: ['Chandi Charitar'], 13: ['Chandi di Vaar', 'Vaar Sri Bhagauti Ji Ki', 'Var Durga Ki'],
  19: ['Shastar Naam Mala'], 21: ['Rehras Sahib', 'Rehraas'], 22: ['Aarti'], 23: ['Kirtan Sohila', 'Sohila'], 24: ['Ardas'],
  25: ['Bhagauti Astotar (Panth Prakash)'], 26: ['Bhagauti Astotar (Sri Hazur Sahib)'], 27: ['Barah Maha Majh', 'Baramaha'], 28: ['Barah Maha Savaiya'],
  29: ['Akal Ustat'], 30: ['Salok Mahalla 9'], 31: ['Sukhmani Sahib'], 32: ['Sukhmana Sahib'], 33: ['Bavan Akhri'], 34: ['Sidh Gosht'],
  35: ['Dakhni Oankar'], 36: ['Dukh Bhanjani Sahib'], 38: ['Raag Mala', 'Ragmala'], 53: ['Ugardanti'], 90: ['Asa di Vaar'],
};
// The English name a bani is shown by: the name people type, else the bani lists' own English name (every bani BaniDB
// lists has one, src/paath/baniNames.ts), else BaniDB's spelling as plain words. Never BaniDB's typing spelling.
export const baniTitleOf = (b: { id: number; en?: string; token?: string }) => ownBani('en', b.id) ?? BANI_NAMES[b.id]?.[0] ?? EN_BANI_NAMES[b.id] ?? plainTitle(b.en || b.token || '');

export function baniItems(rows: BaniRow[]): Item[] {
  return rows.filter((b) => Number.isInteger(b.id) && b.gurmukhi).map((b) => {
    const known = BANI_NAMES[b.id] ?? [];
    const title = baniTitleOf(b);
    return {
      id: 'bani:' + b.id,
      kind: 'bani' as const,
      title,
      gurmukhi: ownBani('pa', b.id) ?? b.gurmukhi,
      hindi: ownBani('hi', b.id) ?? (b.hi || undefined),
      source: isSource(b.source) ? b.source : 'mixed',
      target: { pathname: '/bani/[id]', params: { id: String(b.id), title } },
      names: [...known, ...(known.length || !EN_BANI_NAMES[b.id] ? [] : [EN_BANI_NAMES[b.id]]), b.gurmukhi, b.en, b.hi, b.token, ...ownBaniNames(b.id)].filter(Boolean),
    };
  });
}

// ---------- the app's own content ----------

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const rows = (v: unknown): any[] => (Array.isArray(v) ? v : []);

export const sakhiItems = (list: unknown): Item[] => rows(list).filter((s) => str(s?.id) && str(s?.title)).map((s) => ({
  id: 'sakhi:' + s.id, kind: 'sakhi' as const, title: str(s.title), detail: str(s.guru),
  own: { pa: str(s.titlePa ?? s.extra?.titlePa), hi: str(s.titleHi ?? s.extra?.titleHi) },
  target: { pathname: '/sakhi/[id]', params: { id: str(s.id) } }, names: [str(s.title)], extra: [str(s.guru), str(s.summary)].filter(Boolean),
}));

export const guruItems = (list: unknown): Item[] => rows(list).filter((g) => str(g?.id) && str(g?.name)).map((g) => ({
  id: 'guru:' + g.id, kind: 'guru' as const, title: str(g.name), detail: str(g.years),
  target: { pathname: '/guru/[id]', params: { id: str(g.id) } }, names: [str(g.name), str(g.name).replace(/^Guru /, '')], extra: [str(g.place), str(g.essence)].filter(Boolean),
}));

// Sikh personalities and martyrs (feat_personalities): the page lists them; the name goes with the link, so it opens at that person.
export const personItems = (list: unknown): Item[] => rows(list).filter((p) => str(p?.id) && str(p?.name) && str(p?.body)).map((p) => ({
  id: 'person:' + p.id, kind: 'person' as const, title: str(p.name), gurmukhi: str(p.gurmukhi) || undefined, detail: [str(p.kind), str(p.years)].filter(Boolean).join(' · '),
  target: { pathname: '/personalities', params: { q: str(p.name) } }, names: [str(p.name), str(p.gurmukhi)].filter(Boolean), extra: [str(p.summary)].filter(Boolean),
}));

export const nameItems = (list: unknown): Item[] => rows(list).filter((n) => str(n?.id) && str(n?.name)).map((n) => ({
  id: 'name:' + n.id, kind: 'name' as const, title: str(n.name), gurmukhi: str(n.gurmukhi) || undefined, detail: str(n.meaning), detailOwn: { pa: str(n.meaningPa), hi: str(n.meaningHi) },
  target: { pathname: '/names', params: { q: str(n.name), open: String(n.id) } }, names: [str(n.name), str(n.gurmukhi)].filter(Boolean), extra: [str(n.meaning)].filter(Boolean),
}));

// Other spellings people type for a day whose own title is written one way (Vaisakhi is ਵੈਸਾਖੀ in the calendar's rows).
const EVENT_WORDS: [RegExp, string[]][] = [
  [/^Vaisakhi/, ['Vaisakhi', 'Baisakhi', 'ਵਿਸਾਖੀ', 'ਵੈਸਾਖੀ', 'वैसाखी', 'बैसाखी']],
  [/^Bandi Chhor/, ['Bandi Chhor', 'Diwali', 'ਦੀਵਾਲੀ', 'दिवाली', 'बंदी छोड़ दिवस']],
  [/^Hola Mohalla/, ['Hola Mahalla', 'Hola', 'होला मोहल्ला']],
  [/^Maghi/, ['Maghi', 'Mela Maghi', 'माघी']],
];
const two = (n: number) => String(n).padStart(2, '0');
// The day an event is found at, as YYYY-MM-DD: its own date, or for one that comes every year (MM-DD) the next time it comes.
export function eventDay(date: string, now: Date): string | null {
  if (/^\d{4}-\d{2}-\d{2}$/.test(date)) return date;
  const m = /^(\d{2})-(\d{2})$/.exec(date);
  if (!m) return null;
  const today = `${two(now.getMonth() + 1)}-${two(now.getDate())}`;
  for (let y = now.getFullYear() + (date < today ? 1 : 0), i = 0; i < 8; y++, i++) {
    if (new Date(y, Number(m[1]) - 1, Number(m[2])).getMonth() === Number(m[1]) - 1) return `${y}-${date}`; // 29 February: a leap year
  }
  return null;
}
// The calendar's days, the next one first. A day that has passed is left out while the same day comes again, so
// "vaisakhi" shows the coming one. Each opens the calendar at its own day (M55), with a word when it is not confirmed.
export const eventItems = (list: unknown, now = new Date()): Item[] => {
  const today = `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
  const all = rows(list).filter((e) => str(e?.id) && str(e?.title)).map((e) => ({ e, day: eventDay(str(e.date), now) }));
  const coming = new Set(all.filter((x) => x.day && x.day >= today).map((x) => str(x.e.title)));
  return all.filter((x) => !x.day || x.day >= today || !coming.has(str(x.e.title)))
    .sort((a, b) => Number((a.day ?? '') < today) - Number((b.day ?? '') < today) || (a.day ?? '').localeCompare(b.day ?? ''))
    .map(({ e, day }): Item => ({
      id: 'event:' + e.id, kind: 'event', title: str(e.title), gurmukhi: str(e.gurmukhi) || undefined, detail: day ?? str(e.date),
      ...(e.needsReview === true || e.checked === false || str(e.review) === 'needs review' || str(e.checked) === 'no' ? { unsure: true } : {}),
      target: day ? { pathname: '/calendar', params: { date: day } } : { pathname: '/calendar' },
      names: [str(e.title), str(e.gurmukhi), ...(EVENT_WORDS.find(([re]) => re.test(str(e.title)))?.[1] ?? [])].filter(Boolean), extra: [str(e.category)].filter(Boolean),
    }));
};

// Vyakhya: its topics (Nitnem banis and Ang ranges) and the speakers of its items.
export function vyakhyaItems(topics: { key: string; title: string; detail: string }[], items: { id: string; title: string; speaker: string; source: string; baniId: number | null; angFrom: number | null; angTo: number | null }[]): Item[] {
  const out: Item[] = topics.map((tp) => ({ id: 'vyakhya:' + tp.key, kind: 'vyakhya' as const, title: tp.title, detail: tp.detail, target: { pathname: '/vyakhya/topic', params: { key: tp.key } }, names: [tp.title], extra: ['katha ' + tp.title] }));
  for (const it of items) {
    const key = it.baniId != null ? `bani:${it.baniId}` : it.angFrom != null ? `ang:${it.angFrom}-${it.angTo ?? it.angFrom}` : '';
    if (!key || !it.title) continue;
    out.push({ id: 'vyakhya-item:' + it.id, kind: 'vyakhya', title: it.title, detail: it.speaker || it.source, target: { pathname: '/vyakhya/topic', params: { key } }, names: [it.title], extra: [it.speaker, it.source].filter(Boolean) });
  }
  return out;
}

// A station opens Radio with that station alone; the Amritvela row opens the Amritvela screen, as it says.
export const radioItems = (groups: { title: string; rows: { id: string; label: string; target?: string }[] }[]): Item[] =>
  groups.flatMap((g) => g.rows.map((r) => ({ id: 'radio:' + r.id, kind: 'radio' as const, title: r.label, detail: g.title, target: r.target === 'amritvela' ? { pathname: '/amritvela' } : { pathname: '/radio', params: { q: r.label } }, names: [r.label], extra: [g.title] })));

export type TrackLike = { id: string; title: string; artist: string; artistId: string; album: string; heading: string };
export const trackItems = (list: TrackLike[]): Item[] => list.filter((x) => x?.id && x?.title).map((x) => ({
  id: 'track:' + x.id, kind: 'track' as const, title: x.title, detail: [x.artist, x.album].filter(Boolean).join(' · '),
  target: { pathname: '/library/album', params: { artist: x.artistId, name: x.artist, album: x.album, heading: x.heading } },
  names: [x.title], extra: [x.artist, x.album, x.heading].filter(Boolean),
}));

// ---------- the index ----------

export type Index = { items: Prepared[] };
const prep = (it: Item): Prepared => ({ ...it, keys: it.names.filter(Boolean).map(keyOf), extraKeys: (it.extra ?? []).filter(Boolean).map(keyOf) });
// Building keys is the slow part, so it happens once per list, when the person first types.
export const buildIndex = (items: Item[]): Index => ({ items: items.map(prep) });

export function scoreItem(q: Key, it: Prepared, typed = ''): number {
  let s = 0;
  for (let i = 0; i < it.keys.length && s < 1; i++) s = Math.max(s, matchScore(q, it.keys[i]) * (i === 0 ? 1 : 0.97));
  if (s < 0.6) for (const k of it.extraKeys) s = Math.max(s, matchScore(q, k) * 0.62);
  if (s < 0.6 && it.detailOwn && (asWritten(typed, it.detailOwn.pa) || asWritten(typed, it.detailOwn.hi))) s = Math.max(s, 0.58);
  return s * KIND_WEIGHT[it.kind];
}

export const MIN_SCORE = 0.42;
export function searchIndex(idx: Index, query: string, o: { source?: SourceFilter; limit?: number } = {}): Hit[] {
  const q = keyOf(query);
  if (!q.key) return [];
  const out: Hit[] = [];
  for (const it of idx.items) {
    if (o.source && o.source !== 'all' && (it.kind === 'bani' || it.kind === 'line') && it.source !== o.source) continue;
    const score = scoreItem(q, it, query);
    if (score >= MIN_SCORE) out.push({ item: it, score });
  }
  return out.sort(byScore).slice(0, o.limit ?? 400);
}
const byScore = (a: Hit, b: Hit) => b.score - a.score || (a.item.kind === 'event' && b.item.kind === 'event' ? (a.item.detail ?? '').localeCompare(b.item.detail ?? '') : 0) || a.item.title.length - b.item.title.length || a.item.title.localeCompare(b.item.title);

// Ranks items found elsewhere (BaniDB lines, Library tracks from the server) with the same scorer. Hits the server
// found by something we do not index keep a low score, so they stay in the list.
export function rankFound(query: string, items: Item[], floor = 0.4): Hit[] {
  const q = keyOf(query);
  return items.map((it) => ({ item: it, score: Math.max(floor, q.key ? scoreItem(q, prep(it), query) : 0) })).sort(byScore);
}

// ---------- groups and the direct jump ----------

export type Group = { kind: Kind; hits: Hit[] };
// One group per kind, the group with the best hit first.
export function groupHits(hits: Hit[]): Group[] {
  const by = new Map<Kind, Hit[]>();
  for (const h of hits) { const g = by.get(h.item.kind) ?? []; g.push(h); by.set(h.item.kind, g); }
  return [...by.entries()].map(([kind, list]) => ({ kind, hits: list.sort(byScore) }))
    .sort((a, b) => b.hits[0].score - a.hits[0].score || KINDS.indexOf(a.kind) - KINDS.indexOf(b.kind));
}

// When the text clearly names a screen or a bani, that is the first result and Enter opens it.
export const JUMP_SCORE = 0.85;
// A clear match names the whole thing, or its first whole words ("japji" for Japji Sahib), or is the same word
// with a small slip (the same consonants). Half a word ("nanak" in "nanakshahi") is not clear.
function clearly(q: Key, it: Item): boolean {
  return it.names.filter(Boolean).map(keyOf).some((k) => k.key === q.key || k.key.startsWith(q.key + ' ') || (q.skel.length >= 3 && q.skel === k.skel));
}
export function jumpOf(hits: Hit[], query: string): Hit | null {
  const q = keyOf(query);
  if (q.key.replace(/ /g, '').length < 3) return null;
  const top = hits.filter((h) => (h.item.kind === 'go' || h.item.kind === 'bani') && h.item.target).sort(byScore)[0];
  if (!top || top.score < JUMP_SCORE || !clearly(q, top.item)) return null;
  // Two screens that fit equally well are not a clear answer.
  const rival = hits.find((h) => h !== top && (h.item.kind === 'go' || h.item.kind === 'bani') && h.score >= top.score - 0.005);
  return rival ? null : top;
}

// Gurbani is what was looked for: the text names a bani, or finds a bani or a Gurbani line that fits it well.
export const GURBANI_HIT = 0.8;
export const isGurbani = (it: Item) => it.kind === 'bani' || it.kind === 'line';
export const gurbaniFound = (hits: Hit[], jump: Hit | null = null): boolean =>
  jump?.item.kind === 'bani' || hits.some((h) => isGurbani(h.item) && h.score >= GURBANI_HIT);
// A baby name is a result on a real name match: the name itself begins with what was typed ("jap" keeps Japjot).
// Names that only sound alike ("Jagjeet" for "Japji") or whose meaning matched are clutter when Gurbani was found.
export const nameMatches = (it: Item, query: string): boolean => {
  const q = keyOf(query).key;
  return !!q && it.names.some((n) => { const k = keyOf(n).key; return k === q || k.startsWith(q); });
};
export function withoutStrayNames(hits: Hit[], query: string, gurbani: boolean): Hit[] {
  if (!gurbani) return hits;
  return hits.filter((h) => h.item.kind !== 'name' || nameMatches(h.item, query));
}

// The same thing reached two ways (a track saved on the phone and the server's copy, a line BaniDB returns twice, a
// bani from two lists) is one row: the same id. A Gurbani line is also the same when its Gurmukhi and the Ang or Shabad
// it opens are the same. Nothing else is matched by its title: two recordings of one shabad (by different ragis, or in
// one album), two Gurdwaras or Sangrand in two months share a title and a screen, and are still two results.
// The best-scored copy stays. The line's own verse id (params.line, where in the Ang it opens) is left out of the match:
// the same words on the same Ang are one row, whichever of the two places it opens at.
const openTarget = (t: Target) => ('params' in t && t.params && 'line' in t.params ? { ...t, params: Object.fromEntries(Object.entries(t.params).filter(([k]) => k !== 'line')) } : t);
const sameLine = (it: Item) => (it.kind === 'line' && it.target ? `${(it.gurmukhi || it.title).replace(/\s+/g, ' ').trim()}|${JSON.stringify(openTarget(it.target))}` : null);
export function dedupe(hits: Hit[]): Hit[] {
  const ids = new Set<string>(), lines = new Set<string>();
  return [...hits].sort(byScore).filter((h) => {
    const line = sameLine(h.item);
    if (ids.has(h.item.id) || (line && lines.has(line))) return false;
    ids.add(h.item.id); if (line) lines.add(line);
    return true;
  });
}
// A list shown under the jump row does not repeat it.
export const belowJump = (hits: Hit[], jump: Hit | null): Hit[] => (jump ? hits.filter((h) => h.item.id !== jump.item.id) : hits);

// Where a group stands (H35, 24 December 2026: "vaisakhi" must show the day and "nanak" the Guru before any verse).
//   0  a page, a person, a day or a bani that the text names in whole words, best match first
//   1  a sakhi named in whole words
//   2  a page, a person, a day or a bani that the text only begins or nearly spells ("nanak" in Nanakshahi)
//   3  other banis, 4 Gurbani lines, 5 everything else (recordings, baby names, radio, weak matches)
const LEADING: Kind[] = ['go', 'guru', 'person', 'event', 'bani'];
export const NEAR_SCORE = 0.7;
export function groupRank(q: Key, kind: Kind, hits: Hit[]): number {
  if (kind === 'line') return 4;
  const top = hits.filter((h) => h.item.kind === kind).sort(byScore)[0];
  const lead = LEADING.includes(kind);
  if (top && (lead || kind === 'sakhi')) {
    if (top.score >= NEAR_SCORE && clearly(q, top.item)) return lead ? 0 : 1;
    if (top.score >= NEAR_SCORE) return 2;
  }
  return kind === 'bani' ? 3 : 5;
}

// The groups to show, in the order of groupRank; baby names never above Gurbani. With a jump, its group comes first of all and the jump is its first row. Each thing is shown once.
export function arrange(hits: Hit[], query: string): { jump: Hit | null; groups: Group[] } {
  const all = dedupe(hits);
  const jump = jumpOf(all, query);
  const groups0 = groupHits(withoutStrayNames(all, query, gurbaniFound(all, jump)));
  const q = keyOf(query);
  const rank = new Map(groups0.map((g) => [g.kind, groupRank(q, g.kind, g.hits)]));
  let groups = [...groups0].sort((a, b) => rank.get(a.kind)! - rank.get(b.kind)!); // sort is stable: the best hit first inside a rank
  if (jump) {
    const g = groups.find((x) => x.kind === jump.item.kind)!;
    g.hits = [jump, ...g.hits.filter((h) => h !== jump)];
    groups = [g, ...groups.filter((x) => x !== g)];
  }
  return { jump, groups };
}

// ---------- filter chips ----------

// "Gurbani from": with a source chosen, only Gurbani from that source (banis and lines) stays in the results.
export const fromSource = (hits: Hit[], source: SourceFilter): Hit[] =>
  source === 'all' ? hits : hits.filter((h) => (h.item.kind === 'bani' || h.item.kind === 'line') && h.item.source === source);
// A second press on the chosen chip clears it.
export const pickChip = <T extends string>(now: T | 'all', pressed: T | 'all'): T | 'all' => (now === pressed ? 'all' : pressed);

// ---------- BaniDB (Gurbani lines, online) ----------

const BANIDB = 'https://api.banidb.com/v2';
const FIRST_LETTERS = /^[ੳਅੲਸਹਕਖਗਘਙਚਛਜਝਞਟਠਡਢਣਤਥਦਧਨਪਫਬਭਮਯਰਲਵੜਸ਼ਖ਼ਗ਼ਜ਼ਫ਼ਲ਼਼]+$/;
// Which BaniDB search fits what was typed: Gurmukhi (or Hindi, written in Gurmukhi) letters without vowel signs
// are first letters (searchtype 1), other Gurmukhi is whole words (2), roman letters search the English meaning (3).
export function baniDbPlan(query: string, source: SourceFilter = 'all'): { url: string; type: 1 | 2 | 3; q: string } | null {
  let q = query.trim().replace(/\s+/g, ' ');
  if (hasDevanagari(q)) q = devanagariToGurmukhi(q).trim();
  let type: 1 | 2 | 3;
  if (hasGurmukhiText(q)) {
    q = q.replace(/[^਀-੿ ]/g, '').trim();
    if (!q) return null;
    type = !q.includes(' ') && FIRST_LETTERS.test(q) ? 1 : 2;
    if ([...q.replace(/ /g, '')].length < 2) return null;
  } else {
    q = q.replace(/[^\p{L}\p{N} ']/gu, ' ').replace(/\s+/g, ' ').trim();
    if (q.length < 3) return null;
    type = 3;
  }
  return { url: `${BANIDB}/search/${encodeURIComponent(q)}?searchtype=${type}&source=${source}&results=20`, type, q };
}

export type BaniLine = { id: string; gurmukhi: string; english: string; translit: string; hindi: string; aids: AidLine; source: SourceId | null; ang: number | null; shabadId: number | null; writer: string };
export function parseBaniDbLines(j: any): BaniLine[] {
  return rows(j?.verses).map((v: any, i: number) => {
    const src = v?.source?.sourceId ?? v?.source?.id;
    const tl = v?.transliteration ?? {};
    const en = v?.translation?.en ?? {};
    return {
      id: String(v?.verseId ?? i),
      gurmukhi: str(v?.verse?.unicode),
      english: str(en.bdb) || str(en.ssk) || str(en.ms),
      translit: str(tl.en) || str(tl.english),
      hindi: str(tl.hi) || str(tl.hindi),
      aids: { translit: str(tl.en) || str(tl.english), english: str(en.bdb) || str(en.ssk) || str(en.ms), ...otherAids(v) },
      source: isSource(src) ? src : null,
      ang: Number.isInteger(v?.pageNo) ? v.pageNo : null,
      shabadId: Number.isInteger(v?.shabadId) ? v.shabadId : null,
      writer: str(v?.writer?.english),
    };
  }).filter((l: BaniLine) => l.gurmukhi);
}

// A line opens at its Ang in the Guru Granth Sahib reader, at that line (app/sggs.tsx reads `line`); other sources open their Shabad in Kirtan Pothi, which
// reads any BaniDB Shabad. With Kirtan Pothi off such a line is shown but has nothing to open.
export function lineItems(lines: BaniLine[], o: { pothi: boolean; sggs: boolean }): Item[] {
  return lines.map((l) => {
    const target: Target | null = l.source === 'G' && l.ang && o.sggs ? { pathname: '/sggs', params: { ang: String(l.ang), line: l.id } }
      : l.shabadId && o.pothi ? { pathname: '/pothi/shabad', params: { id: String(l.shabadId) } } : null;
    return {
      // BaniDB's transliteration as plain words ("baa(n)Te" reads "baante"); the raw spelling is still searched.
      id: 'line:' + l.id, kind: 'line' as const, title: plainRoman(l.translit) || l.gurmukhi, gurmukhi: l.gurmukhi, hindi: l.hindi || undefined,
      detail: l.english, aids: l.aids, source: l.source ?? 'mixed', target, names: [l.gurmukhi, l.translit, l.hindi].filter(Boolean), extra: [l.english].filter(Boolean),
    };
  });
}

// ---------- history (kept on the phone only) ----------

export type Opened = { key: string; title: string; label?: L; kind: Kind; pathname: string; params?: Record<string, string>; at: number };
export type History = { recent: string[]; opened: Opened[]; lang: Lang | null };
export const EMPTY_HISTORY: History = { recent: [], opened: [], lang: null };
export const MAX_RECENT = 12;
export const MAX_OPENED = 20;
export const HISTORY_KEY = 'sangat-saathi:search:v1';

const cleanParams = (p: unknown): Record<string, string> | undefined => {
  if (!p || typeof p !== 'object' || Array.isArray(p)) return undefined;
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(p)) if (typeof v === 'string' && v.length <= 200) out[k] = v;
  return Object.keys(out).length ? out : undefined;
};
const cleanL = (v: any): L | undefined => (v && typeof v.en === 'string' ? { en: v.en, pa: str(v.pa) || v.en, hi: str(v.hi) || v.en } : undefined);

// Saved history of any shape; anything malformed is dropped rather than crashing the screen.
// Two learning sections became one (Learn Gurmukhi / Punjabi): what was saved about either now points to it.
function oneLearnSection(o: any) {
  if (o?.key !== 'go:gurmukhi' && o?.key !== 'go:learn') return o;
  const d = DESTINATIONS.find((x) => x.id === 'learn')!;
  return { ...o, key: 'go:learn', title: d.label.en, label: d.label, pathname: d.href };
}
export function parseHistory(raw: string | null): History {
  let j: any = null;
  try { j = raw ? JSON.parse(raw) : null; } catch { j = null; }
  if (!j || typeof j !== 'object') return { ...EMPTY_HISTORY, recent: [], opened: [] };
  const recent = rows(j.recent).filter((s) => typeof s === 'string' && s.trim()).map((s: string) => s.trim().slice(0, 100)).slice(0, MAX_RECENT);
  const opened: Opened[] = rows(j.opened)
    .map(oneLearnSection)
    .filter((o) => o && typeof o.key === 'string' && typeof o.title === 'string' && typeof o.pathname === 'string' && o.pathname.startsWith('/') && Number.isFinite(o.at) && KINDS.includes(o.kind))
    .map((o) => ({ key: o.key, title: o.title.slice(0, 200), kind: o.kind, pathname: o.pathname, at: o.at, ...(cleanParams(o.params) ? { params: cleanParams(o.params) } : {}), ...(cleanL(o.label) ? { label: cleanL(o.label) } : {}) }))
    .filter((o, i, all) => all.findIndex((x) => x.key === o.key) === i)
    .slice(0, MAX_OPENED);
  return { recent, opened, lang: LANGS.includes(j.lang) ? j.lang : null };
}

export function addRecent(h: History, query: string): History {
  const q = query.trim().replace(/\s+/g, ' ').slice(0, 100);
  if (keyOf(q).key.length < 2) return h;
  const k = fold(q);
  return { ...h, recent: [q, ...h.recent.filter((r) => fold(r) !== k)].slice(0, MAX_RECENT) };
}
export const removeRecent = (h: History, query: string): History => ({ ...h, recent: h.recent.filter((r) => r !== query) });
export function addOpened(h: History, o: Opened): History {
  return { ...h, opened: [o, ...h.opened.filter((x) => x.key !== o.key)].slice(0, MAX_OPENED) };
}
// BaniDB's typing spelling, as an older version saved it: with "(n)", a capital inside a word, verse marks, or all in
// small Latin letters. A title in Gurmukhi or Hindi (a Punjabi or Hindi name) is never one.
export const isBaniDbSpelling = (s: string) => /^[\x20-\x7e]+$/.test(s) && (/\(n\)|[a-z][A-Z]|\|/.test(s) || s === s.toLowerCase());
// "Recently opened" banis by their clean name: an older version saved some under BaniDB's spelling ("aradhaas"), and
// Gurbani lines with BaniDB's raw spelling ("har gun baa(n)Te ||"), now shown as plain words.
export function retitleBanis(h: History, nameOf: (id: number) => string | null, spellingsOf: (id: number) => string[] = () => []): History {
  let changed = false;
  const opened = h.opened.map((o) => {
    if (o.kind === 'line' && /^line:/.test(o.key) && o.title && isBaniDbSpelling(o.title) && /\(n\)|[a-z][A-Z]|\||\^/.test(o.title)) {
      const title = plainRoman(o.title);
      if (!title || title === o.title) return o;
      changed = true;
      return { ...o, title };
    }
    const m = /^bani:(\d{1,4})$/.exec(o.key);
    const id = m && o.kind === 'bani' ? Number(m[1]) : null;
    const name = id != null ? nameOf(id) : null;
    if (id == null || !name || (o.title === name && (o.params?.title ?? name) === name)) return o;
    // Only a title that is BaniDB's spelling (also as an older version capitalised it, "Raag Basantu") or empty is
    // replaced; a name given elsewhere in the app, in any language, stays.
    const same = (a: string, b: string) => plainRoman(a).toLowerCase() === plainRoman(b).toLowerCase();
    const old = !o.title || isBaniDbSpelling(o.title) || spellingsOf(id).some((sp) => sp && same(o.title, sp));
    if (!old) return o;
    changed = true;
    return { ...o, title: name, params: { ...(o.params ?? {}), title: name } };
  });
  return changed ? { ...h, opened } : h;
}
export const removeOpened = (h: History, key: string): History => ({ ...h, opened: h.opened.filter((x) => x.key !== key) });
export const clearHistory = (h: History): History => ({ ...h, recent: [], opened: [] });
// Undo of Clear all: the old rows come back, after any added since.
export const restoreHistory = (h: History, old: History): History => ({
  ...h,
  recent: [...h.recent, ...old.recent.filter((r) => !h.recent.some((x) => fold(x) === fold(r)))].slice(0, MAX_RECENT),
  opened: [...h.opened, ...old.opened.filter((o) => !h.opened.some((x) => x.key === o.key))].slice(0, MAX_OPENED),
});

// The row on top of an empty Search screen: the last thing opened that has a place to come back to.
export const continueOf = (h: History): Opened | null => h.opened.find((o) => o.kind !== 'go' || o.pathname !== '/') ?? null;

// What a screen address is, for "Recently opened". Lookups give titles for ids (banis, sakhis, gurus).
export function describeRoute(
  pathname: string,
  params: Record<string, string | string[] | undefined>,
  look: { bani?: (id: number) => string | null; sakhi?: (id: string) => string | null; guru?: (id: string) => string | null },
  now = Date.now(),
): Opened | null {
  const p = (k: string) => { const v = params[k]; return typeof v === 'string' ? v : Array.isArray(v) ? v[0] ?? '' : ''; };
  let m: RegExpExecArray | null;
  if ((m = /^\/bani\/(\d{1,4})$/.exec(pathname))) {
    const id = Number(m[1]);
    const title = p('title') || look.bani?.(id) || '';
    return title ? { key: 'bani:' + id, kind: 'bani', title, pathname: '/bani/[id]', params: { id: String(id), title }, at: now } : null;
  }
  if ((m = /^\/sakhi\/([\w-]{1,40})$/.exec(pathname))) {
    const title = look.sakhi?.(m[1]); return title ? { key: 'sakhi:' + m[1], kind: 'sakhi', title, pathname: '/sakhi/[id]', params: { id: m[1] }, at: now } : null;
  }
  if ((m = /^\/guru\/([\w-]{1,40})$/.exec(pathname))) {
    const title = look.guru?.(m[1]); return title ? { key: 'guru:' + m[1], kind: 'guru', title, pathname: '/guru/[id]', params: { id: m[1] }, at: now } : null;
  }
  if (pathname === '/sggs') {
    const ang = /^\d{1,4}$/.test(p('ang')) ? p('ang') : '';
    const label = ang ? { en: `Sri Guru Granth Sahib Ji, Ang ${ang}`, pa: `ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ, ਅੰਗ ${ang}`, hi: `श्री गुरु ग्रंथ साहिब जी, अंग ${ang}` } : DESTINATIONS.find((d) => d.id === 'sggs')!.label;
    return { key: 'go:sggs', kind: 'go', title: label.en, label, pathname: '/sggs', ...(ang ? { params: { ang } } : {}), at: now };
  }
  if (pathname === '/' || pathname === '/search') return null;
  // Screens told apart by a parameter (the Granths and Banis sources, src=B, S, N, R, D) must match it; `from` is ignored.
  const fits = (q?: Record<string, string>) => Object.entries(q ?? {}).every(([k, v]) => k === 'from' || p(k) === v);
  for (const x of DESTINATIONS) {
    const w = x.withSources;
    if (w && w.href === pathname && fits(w.params)) return { key: 'go:' + x.id, kind: 'go', title: x.label.en, label: x.label, pathname: w.href, ...(w.params ? { params: w.params } : {}), at: now };
    if (x.href === pathname && !x.source && fits(x.params)) return { key: 'go:' + x.id, kind: 'go', title: x.label.en, label: x.label, pathname: x.href, ...(x.params ? { params: x.params } : {}), at: now };
  }
  return null;
}

// The name of a thing opened before, in the language of the page: a story by its own title there (`stories`: content.sakhis), a Guru by
// the word tables (`say`), a bani as everywhere (`bani`); anything else by the title kept when it was opened.
export function openedTitle(o: Opened, lang: Lang, look: { stories: unknown; say: (en: string) => string; lesson: (en: string) => string; bani: (id: string, title: string) => string }): string {
  if (o.label) return t(o.label, lang);
  if (o.key.startsWith('step:')) return look.lesson(o.title); // a lesson, as Learn names it
  const [, kind, id] = /^(bani|sakhi|guru):(.+)$/.exec(o.key) ?? [];
  if (kind === 'bani') return look.bani(id, o.title);
  const story = kind === 'sakhi' && lang !== 'en' ? sakhiItems(rows(look.stories).filter((s) => str(s?.id) === id))[0] : undefined;
  return story ? titleOf(story, lang) : kind === 'guru' || o.kind === 'person' ? look.say(o.title) : o.title;
}

export const openedOf = (it: Item, now = Date.now()): Opened | null => {
  if (!it.target || 'source' in it.target) return null;
  return { key: it.id.replace(/^vyakhya-item:/, 'vyakhya:'), kind: it.kind, title: it.title, ...(it.label ? { label: it.label } : {}), pathname: it.target.pathname, ...(it.target.params ? { params: it.target.params } : {}), at: now };
};
