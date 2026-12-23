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
  jump: { en: 'Press Enter to open', pa: 'ਖੋਲ੍ਹਣ ਲਈ Enter ਦਬਾਓ', hi: 'खोलने के लिए Enter दबाएँ' },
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
  retry: { en: 'Try again', pa: 'ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ', hi: 'फिर कोशिश करें' },
  more: { en: 'Show more', pa: 'ਹੋਰ ਦਿਖਾਓ', hi: 'और दिखाएँ' },
  less: { en: 'Show fewer', pa: 'ਘੱਟ ਦਿਖਾਓ', hi: 'कम दिखाएँ' },
  recent: { en: 'Recent searches', pa: 'ਹਾਲੀਆ ਖੋਜਾਂ', hi: 'हाल की खोजें' },
  opened: { en: 'Recently opened', pa: 'ਹਾਲ ਹੀ ਵਿੱਚ ਖੋਲ੍ਹੇ', hi: 'हाल में खोले गए' },
  continue: { en: 'Continue where you left off', pa: 'ਜਿੱਥੇ ਛੱਡਿਆ ਸੀ ਉੱਥੋਂ ਜਾਰੀ ਰੱਖੋ', hi: 'जहाँ छोड़ा था वहीं से जारी रखें' },
  remove: { en: 'Remove', pa: 'ਹਟਾਓ', hi: 'हटाएँ' },
  removeFrom: { en: 'Remove from history:', pa: 'ਇਤਿਹਾਸ ਵਿੱਚੋਂ ਹਟਾਓ:', hi: 'इतिहास से हटाएँ:' },
  clearAll: { en: 'Clear all', pa: 'ਸਭ ਮਿਟਾਓ', hi: 'सब मिटाएँ' },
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
  sourceFilter: { en: 'Gurbani from', pa: 'ਗੁਰਬਾਣੀ ਸਰੋਤ', hi: 'गुरबाणी स्रोत' },
  credit: { en: 'Gurbani text from BaniDB.', pa: 'ਗੁਰਬਾਣੀ ਪਾਠ BaniDB ਤੋਂ।', hi: 'गुरबाणी पाठ BaniDB से।' },
  off: { en: 'Search is not switched on in this version of the app.', pa: 'ਇਸ ਐਪ ਵਿੱਚ ਖੋਜ ਹਾਲੇ ਚਾਲੂ ਨਹੀਂ ਹੈ।', hi: 'इस ऐप में खोज अभी चालू नहीं है।' },
  ang: { en: 'Ang', pa: 'ਅੰਗ', hi: 'अंग' },
  noOpen: {
    en: 'This line opens in Kirtan Pothi, which is not switched on yet.',
    pa: 'ਇਹ ਪੰਗਤੀ ਕੀਰਤਨ ਪੋਥੀ ਵਿੱਚ ਖੁੱਲ੍ਹਦੀ ਹੈ, ਜੋ ਹਾਲੇ ਚਾਲੂ ਨਹੀਂ।',
    hi: 'यह पंक्ति कीर्तन पोथी में खुलती है, जो अभी चालू नहीं है।',
  },
} satisfies Record<string, L>;

export const t = (l: L, lang: Lang) => l[lang] || l.en;

export type Kind = 'go' | 'bani' | 'line' | 'track' | 'name' | 'sakhi' | 'guru' | 'event' | 'vyakhya' | 'radio';
export const KINDS: Kind[] = ['go', 'bani', 'line', 'track', 'name', 'sakhi', 'guru', 'event', 'vyakhya', 'radio'];
export const GROUP: Record<Kind, L> = {
  go: { en: 'App pages', pa: 'ਐਪ ਦੇ ਪੰਨੇ', hi: 'ऐप के पन्ने' }, // not "Screens" (review 14 Dec): plain words
  bani: { en: 'Banis', pa: 'ਬਾਣੀਆਂ', hi: 'बाणियाँ' },
  line: { en: 'Gurbani lines', pa: 'ਗੁਰਬਾਣੀ ਪੰਗਤੀਆਂ', hi: 'गुरबाणी पंक्तियाँ' },
  track: { en: 'Library', pa: 'ਲਾਇਬ੍ਰੇਰੀ', hi: 'लाइब्रेरी' },
  name: { en: 'Baby names', pa: 'ਬੱਚਿਆਂ ਦੇ ਨਾਮ', hi: 'बच्चों के नाम' },
  sakhi: { en: 'Sakhis', pa: 'ਸਾਖੀਆਂ', hi: 'साखियाँ' },
  guru: { en: 'Gurus', pa: 'ਗੁਰੂ ਸਾਹਿਬਾਨ', hi: 'गुरु साहिबान' },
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
  R: { en: 'Rehitnamas and Panthic writings', pa: 'ਰਹਿਤਨਾਮੇ ਅਤੇ ਪੰਥਕ ਲਿਖਤਾਂ', hi: 'रहितनामे और पंथक लिखतें' },
  // BaniDB gives no single source for compiled banis (Rehras Sahib, Ardas and a few others).
  mixed: { en: 'More than one source', pa: 'ਇੱਕ ਤੋਂ ਵੱਧ ਸਰੋਤ', hi: 'एक से अधिक स्रोत' },
};
export const isSource = (v: unknown): v is SourceId => typeof v === 'string' && (SOURCES as string[]).includes(v);

// ---------- text keys ----------

// The matcher itself lives in backend/searchkey.js, the one copy the app and the server share.
import { devanagariToGurmukhi, distance, fold, gurmukhiToRoman, hasDevanagari, hasGurmukhiText, keyOf, matchScore, phonetic, skeleton } from '../../backend/searchkey.js';
import type { Key } from '../../backend/searchkey.js';
export { devanagariToGurmukhi, distance, fold, gurmukhiToRoman, hasDevanagari, hasGurmukhiText, keyOf, matchScore, phonetic, skeleton, filterRows } from '../../backend/searchkey.js';
export type { Key } from '../../backend/searchkey.js';
// English bani names and the plain form of BaniDB's transliteration: no title shows "aradhaas" or "baa(n)Te".
import { BANI_NAMES as EN_BANI_NAMES, plainRoman, plainTitle } from '../paath/logic.ts';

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
  detail?: string;
  source?: SourceId | 'mixed';
  target: Target | null; // null: shown, but there is nothing to open
  names: string[]; // what is searched, best first
  extra?: string[]; // searched too, but a match counts for less (artist, meaning, a sakhi's summary)
};
type Prepared = Item & { keys: Key[]; extraKeys: Key[] };
export type Hit = { item: Item; score: number };

const KIND_WEIGHT: Record<Kind, number> = { go: 1.04, bani: 1.02, line: 0.96, track: 0.97, name: 0.95, sakhi: 0.97, guru: 0.98, event: 0.96, vyakhya: 0.95, radio: 0.94 };

export const titleOf = (it: Item, lang: Lang) => (it.label ? t(it.label, lang) : lang === 'pa' && it.gurmukhi ? it.gurmukhi : lang === 'hi' && it.hindi ? it.hindi : it.title);

// ---------- screens (direct jump) ----------

type Dest = { id: string; label: L; href: string; params?: Record<string, string>; flag: string | null; alsoFlag?: string; server?: boolean; source?: SourceId; withSources?: { href: string; params?: Record<string, string> }; words: string[] };
// `flag` is the switch the screen needs (feat_<flag>); `server` means it also needs EXPO_PUBLIC_API_URL in this build.
// `withSources` is where the row opens instead while Granths and Banis (feat_sources) is on.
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
  { id: 'bhaigurdas', href: '/granths/source', params: { src: 'B' }, flag: 'sources', label: { en: 'Bhai Gurdas Ji Vaaran', pa: 'ਭਾਈ ਗੁਰਦਾਸ ਜੀ ਦੀਆਂ ਵਾਰਾਂ', hi: 'भाई गुरदास जी की वारां' }, words: ['bhai gurdas', 'bhai gurdas vaaran', 'vaaran bhai gurdas', 'ਭਾਈ ਗੁਰਦਾਸ', 'भाई गुरदास'] },
  { id: 'bhaigurdassingh', href: '/granths/source', params: { src: 'S' }, flag: 'sources', label: { en: 'Bhai Gurdas Singh Ji Vaaran', pa: 'ਭਾਈ ਗੁਰਦਾਸ ਸਿੰਘ ਜੀ ਦੀਆਂ ਵਾਰਾਂ', hi: 'भाई गुरदास सिंह जी की वारां' }, words: ['bhai gurdas singh', 'gurdas singh', 'ਭਾਈ ਗੁਰਦਾਸ ਸਿੰਘ', 'भाई गुरदास सिंह'] },
  { id: 'nandlal', href: '/granths/source', params: { src: 'N' }, flag: 'sources', label: { en: 'Bhai Nand Lal Ji', pa: 'ਭਾਈ ਨੰਦ ਲਾਲ ਜੀ', hi: 'भाई नंद लाल जी' }, words: ['bhai nand lal', 'nand lal', 'ਭਾਈ ਨੰਦ ਲਾਲ', 'भाई नंद लाल'] },
  { id: 'amritkeertan', href: '/granths/keertan', flag: 'sources', label: { en: 'Amrit Keertan', pa: 'ਅੰਮ੍ਰਿਤ ਕੀਰਤਨ', hi: 'अमृत कीर्तन' }, words: ['amrit kirtan', 'ਅੰਮ੍ਰਿਤ ਕੀਰਤਨ', 'अमृत कीर्तन'] },
  { id: 'rehit', href: '/granths/source', params: { src: 'R' }, flag: 'sources', label: { en: 'Rehitnamas and Rehat Maryada', pa: 'ਰਹਿਤਨਾਮੇ ਅਤੇ ਰਹਿਤ ਮਰਯਾਦਾ', hi: 'रहितनामे और रहित मर्यादा' }, words: ['rehitnama', 'rehatnama', 'rehat maryada', 'rehit maryada', 'ਰਹਿਤਨਾਮਾ', 'ਰਹਿਤ ਮਰਯਾਦਾ', 'रहितनामा', 'रहित मर्यादा'] },
  { id: 'simran', href: '/simran', flag: 'simran', label: { en: 'Simran', pa: 'ਸਿਮਰਨ', hi: 'सिमरन' }, words: ['naam simran', 'naam jaap', 'counter', 'mala', 'jaap counter', 'ਨਾਮ ਸਿਮਰਨ', 'ਮਾਲਾ', 'नाम सिमरन', 'माला'] },
  { id: 'sakhis', href: '/sakhis', flag: 'sakhis', label: { en: 'Sakhis', pa: 'ਸਾਖੀਆਂ', hi: 'साखियाँ' }, words: ['sakhi', 'stories', 'story', 'saakhi', 'ਸਾਖੀ', 'ਕਹਾਣੀਆਂ', 'साखी', 'कहानियाँ'] },
  { id: 'gurus', href: '/gurus', flag: 'gurus', label: { en: 'The Gurus', pa: 'ਗੁਰੂ ਸਾਹਿਬਾਨ', hi: 'गुरु साहिबान' }, words: ['gurus', 'ten gurus', 'das guru', 'guru sahiban', 'ਦਸ ਗੁਰੂ', 'दस गुरु'] },
  { id: 'calendar', href: '/calendar', flag: 'calendar', label: { en: 'Calendar', pa: 'ਕੈਲੰਡਰ', hi: 'कैलेंडर' }, words: ['gurpurab', 'gurpurabs', 'nanakshahi', 'jantri', 'sangrand', 'dates', 'ਜੰਤਰੀ', 'ਗੁਰਪੁਰਬ', 'ਨਾਨਕਸ਼ਾਹੀ', 'जंत्री', 'गुरपुरब'] },
  { id: 'radio', href: '/radio', flag: 'radio', label: { en: 'Radio', pa: 'ਰੇਡੀਓ', hi: 'रेडियो' }, words: ['live kirtan', 'sikhnet', 'live radio', 'ਲਾਈਵ ਕੀਰਤਨ', 'लाइव कीर्तन'] },
  { id: 'amritvela', href: '/amritvela', flag: 'amritvela', label: { en: 'Amritvela Trust', pa: 'ਅੰਮ੍ਰਿਤ ਵੇਲਾ ਟਰੱਸਟ', hi: 'अमृत वेला ट्रस्ट' }, words: ['amritvela', 'amrit vela', 'ਅੰਮ੍ਰਿਤ ਵੇਲਾ', 'अमृत वेला', 'अमृतवेला'] },
  { id: 'names', href: '/names', flag: 'names', label: { en: 'Baby names', pa: 'ਬੱਚਿਆਂ ਦੇ ਨਾਮ', hi: 'बच्चों के नाम' }, words: ['names', 'naam karan', 'naamkaran', 'sikh names', 'punjabi names', 'ਨਾਮ', 'ਨਾਮਕਰਨ', 'नाम', 'नामकरण'] },
  { id: 'learn', href: '/learn', flag: 'games', alsoFlag: 'gurmukhi', label: { en: 'Learn Gurmukhi / Punjabi', pa: 'ਗੁਰਮੁਖੀ / ਪੰਜਾਬੀ ਸਿੱਖੋ', hi: 'गुरमुखी / पंजाबी सीखें' }, words: ['learn', 'games', 'game', 'learn punjabi', 'learn gurmukhi', 'punjabi games', 'bubble games', 'sikho', 'gurmukhi', 'punjabi', 'painti', 'alphabet', 'letters', 'akhar', 'ਖੇਡਾਂ', 'ਸਿੱਖੋ', 'ਪੈਂਤੀ', 'ਗੁਰਮੁਖੀ', 'ਅੱਖਰ', 'खेल', 'सीखें', 'गुरमुखी', 'पैंती'] },
  { id: 'harmonium', href: '/harmonium', flag: 'harmonium', label: { en: 'Harmonium', pa: 'ਹਾਰਮੋਨੀਅਮ', hi: 'हारमोनियम' }, words: ['learn harmonium', 'baaja', 'vaja', 'peti', 'keyboard', 'ਵਾਜਾ', 'ਬਾਜਾ', 'बाजा', 'पेटी'] },
  { id: 'library', href: '/library', flag: 'library', server: true, label: { en: 'Library', pa: 'ਲਾਇਬ੍ਰੇਰੀ', hi: 'लाइब्रेरी' }, words: ['kirtan', 'katha', 'dhadi', 'audio', 'sikhlive', 'ਕੀਰਤਨ', 'ਕਥਾ', 'ਢਾਡੀ', 'कीर्तन', 'कथा'] },
  { id: 'pothi', href: '/pothi', flag: 'pothi', label: { en: 'Kirtan Pothi', pa: 'ਕੀਰਤਨ ਪੋਥੀ', hi: 'कीर्तन पोथी' }, words: ['pothi', 'find a shabad', 'shabad', 'my gutka', 'ਪੋਥੀ', 'ਸ਼ਬਦ', 'पोथी', 'शबद'] },
  { id: 'vyakhya', href: '/vyakhya', flag: 'vyakhya', label: { en: 'Vyakhya', pa: 'ਵਿਆਖਿਆ', hi: 'व्याख्या' }, words: ['viakhia', 'vyakhia', 'katha of bani', 'arth', 'meanings', 'ਕਥਾ', 'ਅਰਥ', 'कथा', 'अर्थ'] },
  { id: 'affirmations', href: '/affirmations', flag: 'affirmations', label: { en: 'Positive affirmations', pa: 'ਸਕਾਰਾਤਮਕ ਕਥਨ', hi: 'सकारात्मक कथन' }, words: ['affirmation', 'affirmations', 'subliminal', 'positive words', 'chardi kala', 'ਚੜ੍ਹਦੀ ਕਲਾ', 'चढ़दी कला'] },
  { id: 'gurdwaras', href: '/gurdwaras', flag: 'gurdwaras', label: { en: 'Gurdwaras near me', pa: 'ਨੇੜੇ ਗੁਰਦੁਆਰੇ', hi: 'पास के गुरुद्वारे' }, words: ['gurdwaras', 'gurdwara', 'gurudwara', 'find gurdwara', 'ਗੁਰਦੁਆਰਾ', 'ਗੁਰਦੁਆਰੇ', 'गुरुद्वारा', 'गुरुद्वारे'] },
  { id: 'familytree', href: '/familytree', flag: 'familytree', label: { en: 'Family tree', pa: 'ਪਰਿਵਾਰ ਦਾ ਰੁੱਖ', hi: 'वंश वृक्ष' }, words: ['family', 'vansh', 'ancestors', 'parivar', 'ਪਰਿਵਾਰ', 'ਵੰਸ਼', 'परिवार', 'वंश'] },
  { id: 'feedback', href: '/feedback', params: { from: 'search' }, flag: 'feedback', server: true, label: { en: 'Send feedback', pa: 'ਸੁਝਾਅ ਭੇਜੋ', hi: 'सुझाव भेजें' }, words: ['feedback', 'report a mistake', 'suggestion', 'mistake', 'ਸੁਝਾਅ', 'ਗਲਤੀ', 'सुझाव', 'गलती'] },
  { id: 'settings', href: '/settings', flag: null, label: { en: 'Settings', pa: 'ਸੈਟਿੰਗਾਂ', hi: 'सेटिंग्स' }, words: ['options', 'preferences', 'dark mode', 'text size', 'reminders', 'ਸੈਟਿੰਗ', 'सेटिंग'] },
  { id: 'listen', href: '/listen', flag: 'listen', label: { en: 'Listen', pa: 'ਸੁਣੋ', hi: 'सुनें' }, words: ['kirtan player', 'player', 'ਸੁਣੋ', 'सुनें'] },
  { id: 'saved', href: '/favorites', flag: null, label: { en: 'Saved', pa: 'ਸੰਭਾਲੇ ਹੋਏ', hi: 'सहेजे गए' }, words: ['favourites', 'favorites', 'bookmarks', 'saved banis', 'ਸੰਭਾਲੇ', 'सहेजे'] },
  { id: 'voice', href: '/voice', flag: 'voice', label: { en: 'Voice Tutor', pa: 'ਆਵਾਜ਼ ਅਧਿਆਪਕ', hi: 'वॉइस ट्यूटर' }, words: ['read aloud', 'voice', 'tutor'] },
  { id: 'account', href: '/account', flag: 'accounts', server: true, label: { en: 'Save my progress online', pa: 'ਮੇਰੀ ਤਰੱਕੀ ਆਨਲਾਈਨ ਸੰਭਾਲੋ', hi: 'मेरी प्रगति ऑनलाइन सहेजें' }, words: ['account', 'sign in', 'login', 'backup'] },
];

export function destinationItems(on: (flag: string) => boolean, hasServer: boolean): Item[] {
  const sources = on('sources');
  const regroup = on('granths_regroup') && sources && on('gutkas_pothi'); // then "Granths and Banis" is "Granths"
  return DESTINATIONS.filter((d) => (!d.flag || on(d.flag) || (!!d.alsoFlag && on(d.alsoFlag))) && (!d.server || hasServer)).map((d) => {
    const label = regroup && d.id === 'granths' ? { en: 'Granths', pa: 'ਗ੍ਰੰਥ', hi: 'ग्रंथ' } : d.label;
    const w = sources ? d.withSources : undefined;
    const target: Target = w ? { pathname: w.href, ...(w.params ? { params: w.params } : {}) }
      : d.source ? { source: d.source } : { pathname: d.href, ...(d.params ? { params: d.params } : {}) };
    return { id: 'go:' + d.id, kind: 'go' as const, title: label.en, label, target, names: [label.en, label.pa, label.hi, ...(label === d.label ? [] : [d.label.en, d.label.pa, d.label.hi]), ...d.words] };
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
export const baniTitleOf = (b: { id: number; en?: string; token?: string }) => BANI_NAMES[b.id]?.[0] ?? EN_BANI_NAMES[b.id] ?? plainTitle(b.en || b.token || '');

export function baniItems(rows: BaniRow[]): Item[] {
  return rows.filter((b) => Number.isInteger(b.id) && b.gurmukhi).map((b) => {
    const known = BANI_NAMES[b.id] ?? [];
    const title = baniTitleOf(b);
    return {
      id: 'bani:' + b.id,
      kind: 'bani' as const,
      title,
      gurmukhi: b.gurmukhi,
      hindi: b.hi || undefined,
      source: isSource(b.source) ? b.source : 'mixed',
      target: { pathname: '/bani/[id]', params: { id: String(b.id), title } },
      names: [...known, ...(known.length || !EN_BANI_NAMES[b.id] ? [] : [EN_BANI_NAMES[b.id]]), b.gurmukhi, b.en, b.hi, b.token].filter(Boolean),
    };
  });
}

// ---------- the app's own content ----------

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const rows = (v: unknown): any[] => (Array.isArray(v) ? v : []);

export const sakhiItems = (list: unknown): Item[] => rows(list).filter((s) => str(s?.id) && str(s?.title)).map((s) => ({
  id: 'sakhi:' + s.id, kind: 'sakhi' as const, title: str(s.title), detail: str(s.guru),
  target: { pathname: '/sakhi/[id]', params: { id: str(s.id) } }, names: [str(s.title)], extra: [str(s.guru), str(s.summary)].filter(Boolean),
}));

export const guruItems = (list: unknown): Item[] => rows(list).filter((g) => str(g?.id) && str(g?.name)).map((g) => ({
  id: 'guru:' + g.id, kind: 'guru' as const, title: str(g.name), detail: str(g.years),
  target: { pathname: '/guru/[id]', params: { id: str(g.id) } }, names: [str(g.name), str(g.name).replace(/^Guru /, '')], extra: [str(g.place), str(g.essence)].filter(Boolean),
}));

export const nameItems = (list: unknown): Item[] => rows(list).filter((n) => str(n?.id) && str(n?.name)).map((n) => ({
  id: 'name:' + n.id, kind: 'name' as const, title: str(n.name), gurmukhi: str(n.gurmukhi) || undefined, detail: str(n.meaning),
  target: { pathname: '/names' }, names: [str(n.name), str(n.gurmukhi)].filter(Boolean), extra: [str(n.meaning)].filter(Boolean),
}));

export const eventItems = (list: unknown): Item[] => rows(list).filter((e) => str(e?.id) && str(e?.title)).map((e) => ({
  id: 'event:' + e.id, kind: 'event' as const, title: str(e.title), gurmukhi: str(e.gurmukhi) || undefined, detail: str(e.date),
  target: { pathname: '/calendar' }, names: [str(e.title), str(e.gurmukhi)].filter(Boolean), extra: [str(e.category)].filter(Boolean),
}));

// Vyakhya: its topics (Nitnem banis and Ang ranges) and the speakers of its items.
export function vyakhyaItems(topics: { key: string; title: string; detail: string }[], items: { id: string; title: string; speaker: string; source: string; baniId: number | null; angFrom: number | null; angTo: number | null }[]): Item[] {
  const out: Item[] = topics.map((tp) => ({ id: 'vyakhya:' + tp.key, kind: 'vyakhya' as const, title: tp.title, detail: tp.detail, target: { pathname: '/vyakhya/topic', params: { key: tp.key } }, names: [tp.title], extra: ['katha ' + tp.title] }));
  for (const it of items) {
    const key = it.baniId != null ? `bani:${it.baniId}` : it.angFrom != null ? `ang:${it.angFrom}-${it.angTo ?? it.angFrom}` : '';
    if (!key || !it.title) continue;
    out.push({ id: 'vyakhya-item:' + it.id, kind: 'vyakhya', title: it.title, detail: [it.speaker, it.source].filter(Boolean).join(' · '), target: { pathname: '/vyakhya/topic', params: { key } }, names: [it.title], extra: [it.speaker, it.source].filter(Boolean) });
  }
  return out;
}

export const radioItems = (groups: { title: string; rows: { id: string; label: string }[] }[]): Item[] =>
  groups.flatMap((g) => g.rows.map((r) => ({ id: 'radio:' + r.id, kind: 'radio' as const, title: r.label, detail: g.title, target: { pathname: '/radio' }, names: [r.label], extra: [g.title] })));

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

export function scoreItem(q: Key, it: Prepared): number {
  let s = 0;
  for (let i = 0; i < it.keys.length && s < 1; i++) s = Math.max(s, matchScore(q, it.keys[i]) * (i === 0 ? 1 : 0.97));
  if (s < 0.6) for (const k of it.extraKeys) s = Math.max(s, matchScore(q, k) * 0.62);
  return s * KIND_WEIGHT[it.kind];
}

export const MIN_SCORE = 0.42;
export function searchIndex(idx: Index, query: string, o: { source?: SourceFilter; limit?: number } = {}): Hit[] {
  const q = keyOf(query);
  if (!q.key) return [];
  const out: Hit[] = [];
  for (const it of idx.items) {
    if (o.source && o.source !== 'all' && (it.kind === 'bani' || it.kind === 'line') && it.source !== o.source) continue;
    const score = scoreItem(q, it);
    if (score >= MIN_SCORE) out.push({ item: it, score });
  }
  return out.sort(byScore).slice(0, o.limit ?? 400);
}
const byScore = (a: Hit, b: Hit) => b.score - a.score || a.item.title.length - b.item.title.length || a.item.title.localeCompare(b.item.title);

// Ranks items found elsewhere (BaniDB lines, Library tracks from the server) with the same scorer. Hits the server
// found by something we do not index keep a low score, so they stay in the list.
export function rankFound(query: string, items: Item[], floor = 0.4): Hit[] {
  const q = keyOf(query);
  return items.map((it) => ({ item: it, score: Math.max(floor, q.key ? scoreItem(q, prep(it)) : 0) })).sort(byScore);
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

// The groups to show: Gurbani first (banis, then Gurbani lines), the rest by their best hit; baby names never above
// Gurbani. With a jump, its group comes first of all and the jump is its first row. Each thing is shown once.
export function arrange(hits: Hit[], query: string): { jump: Hit | null; groups: Group[] } {
  const all = dedupe(hits);
  const jump = jumpOf(all, query);
  let groups = groupHits(withoutStrayNames(all, query, gurbaniFound(all, jump)));
  groups = [...groups.filter((x) => x.kind === 'bani'), ...groups.filter((x) => x.kind === 'line'), ...groups.filter((x) => x.kind !== 'bani' && x.kind !== 'line')];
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

export type BaniLine = { id: string; gurmukhi: string; english: string; translit: string; hindi: string; source: SourceId | null; ang: number | null; shabadId: number | null; writer: string };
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
      detail: l.english, source: l.source ?? 'mixed', target, names: [l.gurmukhi, l.translit, l.hindi].filter(Boolean), extra: [l.english].filter(Boolean),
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

export const openedOf = (it: Item, now = Date.now()): Opened | null => {
  if (!it.target || 'source' in it.target) return null;
  return { key: it.id.replace(/^vyakhya-item:/, 'vyakhya:'), kind: it.kind, title: it.title, ...(it.label ? { label: it.label } : {}), pathname: it.target.pathname, ...(it.target.params ? { params: it.target.params } : {}), at: now };
};
