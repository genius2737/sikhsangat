// Kirtan library (feat_kirtan_library): recorded kirtan by raga and by ragi, from GET /api/kirtan-library.
// Plain TypeScript with no React Native imports, so `npm run test:kirtan-library` can load it in Node.
// The raga table and the words in Punjabi, English and Hindi are copies of RAGAS and LABELS in backend/kirtanlibrary.js
// (the test checks they match). Ang ranges: BaniDB /v2/raags, cross-checked with Shabad OS (see docs/KIRTAN-LIBRARY.md).
// Nothing here downloads, stores or proxies audio: an entry either opens its source's own page or streams its own link.
import { UNKNOWN_RAGI, cleanName, splitPerformer } from '../raginame/logic.ts';
import { steadyAddress } from '../library/logic.ts';
import { linesIdOf } from '../library/kirtansync.ts';
import { filterRows } from '../../backend/searchkey.js';

// The 31 ragas of Sri Guru Granth Sahib in SGGS order.
export const RAGAS = [
  { n: 1, id: 'sri', en: 'Sri Raag', pa: 'ਸਿਰੀ ਰਾਗੁ', hi: 'सिरी राग', start: 14, end: 93 },
  { n: 2, id: 'majh', en: 'Majh', pa: 'ਰਾਗੁ ਮਾਝ', hi: 'राग माझ', start: 94, end: 150 },
  { n: 3, id: 'gauri', en: 'Gauri', pa: 'ਰਾਗੁ ਗਉੜੀ', hi: 'राग गउड़ी', start: 151, end: 346 },
  { n: 4, id: 'asa', en: 'Asa', pa: 'ਰਾਗੁ ਆਸਾ', hi: 'राग आसा', start: 347, end: 488 },
  { n: 5, id: 'gujri', en: 'Gujri', pa: 'ਰਾਗੁ ਗੂਜਰੀ', hi: 'राग गूजरी', start: 489, end: 526 },
  { n: 6, id: 'devgandhari', en: 'Devgandhari', pa: 'ਰਾਗੁ ਦੇਵਗੰਧਾਰੀ', hi: 'राग देवगंधारी', start: 527, end: 536 },
  { n: 7, id: 'bihagra', en: 'Bihagra', pa: 'ਰਾਗੁ ਬਿਹਾਗੜਾ', hi: 'राग बिहागड़ा', start: 537, end: 556 },
  { n: 8, id: 'vadhans', en: 'Vadhans', pa: 'ਰਾਗੁ ਵਡਹੰਸੁ', hi: 'राग वडहंस', start: 557, end: 594 },
  { n: 9, id: 'sorath', en: 'Sorath', pa: 'ਰਾਗੁ ਸੋਰਠਿ', hi: 'राग सोरठि', start: 595, end: 659 },
  { n: 10, id: 'dhanasri', en: 'Dhanasri', pa: 'ਰਾਗੁ ਧਨਾਸਰੀ', hi: 'राग धनासरी', start: 660, end: 695 },
  { n: 11, id: 'jaitsri', en: 'Jaitsri', pa: 'ਰਾਗੁ ਜੈਤਸਰੀ', hi: 'राग जैतसरी', start: 696, end: 710 },
  { n: 12, id: 'todi', en: 'Todi', pa: 'ਰਾਗੁ ਟੋਡੀ', hi: 'राग टोडी', start: 711, end: 718 },
  { n: 13, id: 'bairari', en: 'Bairari', pa: 'ਰਾਗੁ ਬੈਰਾੜੀ', hi: 'राग बैराड़ी', start: 719, end: 720 },
  { n: 14, id: 'tilang', en: 'Tilang', pa: 'ਰਾਗੁ ਤਿਲੰਗ', hi: 'राग तिलंग', start: 721, end: 727 },
  { n: 15, id: 'suhi', en: 'Suhi', pa: 'ਰਾਗੁ ਸੂਹੀ', hi: 'राग सूही', start: 728, end: 794 },
  { n: 16, id: 'bilaval', en: 'Bilaval', pa: 'ਰਾਗੁ ਬਿਲਾਵਲ', hi: 'राग बिलावल', start: 795, end: 858 },
  { n: 17, id: 'gond', en: 'Gond', pa: 'ਰਾਗੁ ਗੋਂਡ', hi: 'राग गोंड', start: 859, end: 875 },
  { n: 18, id: 'ramkali', en: 'Ramkali', pa: 'ਰਾਗੁ ਰਾਮਕਲੀ', hi: 'राग रामकली', start: 876, end: 974 },
  { n: 19, id: 'nat-narayan', en: 'Nat Narayan', pa: 'ਰਾਗੁ ਨਟ ਨਾਰਾਇਨ', hi: 'राग नट नारायन', start: 975, end: 983 },
  { n: 20, id: 'mali-gaura', en: 'Mali Gaura', pa: 'ਰਾਗੁ ਮਾਲੀ ਗਉੜਾ', hi: 'राग माली गउड़ा', start: 984, end: 988 },
  { n: 21, id: 'maru', en: 'Maru', pa: 'ਰਾਗੁ ਮਾਰੂ', hi: 'राग मारू', start: 989, end: 1106 },
  { n: 22, id: 'tukhari', en: 'Tukhari', pa: 'ਰਾਗੁ ਤੁਖਾਰੀ', hi: 'राग तुखारी', start: 1107, end: 1117 },
  { n: 23, id: 'kedara', en: 'Kedara', pa: 'ਰਾਗੁ ਕੇਦਾਰਾ', hi: 'राग केदारा', start: 1118, end: 1124 },
  { n: 24, id: 'bhairo', en: 'Bhairo', pa: 'ਰਾਗੁ ਭੈਰਉ', hi: 'राग भैरउ', start: 1125, end: 1167 },
  { n: 25, id: 'basant', en: 'Basant', pa: 'ਰਾਗੁ ਬਸੰਤ', hi: 'राग बसंत', start: 1168, end: 1196 },
  { n: 26, id: 'sarang', en: 'Sarang', pa: 'ਰਾਗੁ ਸਾਰੰਗ', hi: 'राग सारंग', start: 1197, end: 1253 },
  { n: 27, id: 'malar', en: 'Malar', pa: 'ਰਾਗੁ ਮਲਾਰ', hi: 'राग मलार', start: 1254, end: 1293 },
  { n: 28, id: 'kanara', en: 'Kanara', pa: 'ਰਾਗੁ ਕਾਨੜਾ', hi: 'राग कानड़ा', start: 1294, end: 1318 },
  { n: 29, id: 'kalyan', en: 'Kalyan', pa: 'ਰਾਗੁ ਕਲਿਆਨ', hi: 'राग कलिआन', start: 1319, end: 1326 },
  { n: 30, id: 'parbhati', en: 'Parbhati', pa: 'ਰਾਗੁ ਪ੍ਰਭਾਤੀ', hi: 'राग प्रभाती', start: 1327, end: 1351 },
  { n: 31, id: 'jaijavanti', en: 'Jaijavanti', pa: 'ਰਾਗੁ ਜੈਜਾਵੰਤੀ', hi: 'राग जैजावंती', start: 1352, end: 1353 },
] as const;
export type Raga = (typeof RAGAS)[number];
export const RAGA_BY_ID: Map<string, Raga> = new Map(RAGAS.map((r) => [r.id, r]));

// Our own words, in the three languages.
export const LABELS = {
  en: {
    title: 'Kirtan library',
    byRaga: 'By raga',
    byRagi: 'Kirtaniye / Ragi Jathe',
    all: 'All',
    allRagas: 'All ragas',
    allRagis: 'All ragis',
    unknownRaga: 'Raga not known yet',
    search: 'Search title, ragi or raga',
    ang: 'Ang',
    angs: 'Angs',
    recordings: 'recordings',
    ragi: 'Ragi or jatha',
    raga: 'Raga',
    source: 'Source',
    open: 'Open the source',
    play: 'Play',
    noResults: 'Nothing matches.',
    intro: 'Kirtan recordings to play at any time. Choose a Kirtaniya or Ragi Jatha, or a raga, or search. Live kirtan is in Radio.',
    more: 'Show more',
    offline: 'You are offline. The saved list is shown.',
    off: 'The Kirtan library is not switched on in this version of the app.',
    error: 'The list could not be loaded. Please try again later.',
    retry: 'Try again',
    linkError: 'The browser could not be opened on this device. You can visit this address yourself:',
    loading: 'Loading…',
    opensNote: 'Opens on the source’s own website.',
    creditNote: 'Each recording is credited to its source. We are not affiliated with them.',
    back: 'Back',
    karaoke: 'Sing along',
    karaokeOnly: 'Only those to sing along',
    karaokeNote: 'The lines light up as they are sung.',
    portals: 'More kirtan collections',
    opensPlayer: 'Opens official player',
    bySource: 'By source',
    allSources: 'All sources',
    allRecordings: 'Kirtan and Shabads',
    notNow: 'Not available now',
    recording: 'recording',
    noKaraoke: 'None of these to sing along with. Show all kirtan?',
    showAllKirtan: 'Show all kirtan',
    order: 'Order',
    orderListed: 'As listed',
    orderTitle: 'A to Z',
    orderRagi: 'Ragi A to Z',
  },
  pa: {
    title: 'ਕੀਰਤਨ ਲਾਇਬ੍ਰੇਰੀ',
    byRaga: 'ਰਾਗ ਅਨੁਸਾਰ',
    byRagi: 'ਕੀਰਤਨੀਏ / ਰਾਗੀ ਜਥੇ',
    all: 'ਸਾਰੇ',
    allRagas: 'ਸਾਰੇ ਰਾਗ',
    allRagis: 'ਸਾਰੇ ਰਾਗੀ',
    unknownRaga: 'ਰਾਗ ਹਾਲੇ ਪਤਾ ਨਹੀਂ',
    search: 'ਸਿਰਲੇਖ, ਰਾਗੀ ਜਾਂ ਰਾਗ ਲੱਭੋ',
    ang: 'ਅੰਗ',
    angs: 'ਅੰਗ',
    recordings: 'ਰਿਕਾਰਡਿੰਗਾਂ',
    ragi: 'ਰਾਗੀ ਜਾਂ ਜਥਾ',
    raga: 'ਰਾਗ',
    source: 'ਸਰੋਤ',
    open: 'ਸਰੋਤ ਖੋਲ੍ਹੋ',
    play: 'ਚਲਾਓ',
    noResults: 'ਕੁਝ ਨਹੀਂ ਮਿਲਿਆ।',
    intro: 'ਕੀਰਤਨ ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ, ਜਦੋਂ ਚਾਹੋ ਸੁਣੋ। ਰਾਗੀ ਜਾਂ ਰਾਗ ਚੁਣੋ, ਜਾਂ ਲੱਭੋ। ਸਿੱਧਾ ਕੀਰਤਨ ਰੇਡੀਓ ਵਿੱਚ ਹੈ।',
    more: 'ਹੋਰ ਵੇਖੋ',
    offline: 'ਤੁਸੀਂ ਆਫ਼ਲਾਈਨ ਹੋ। ਸੰਭਾਲੀ ਸੂਚੀ ਵਿਖਾਈ ਗਈ ਹੈ।',
    off: 'ਇਸ ਐਪ ਵਿੱਚ ਕੀਰਤਨ ਲਾਇਬ੍ਰੇਰੀ ਹਾਲੇ ਚਾਲੂ ਨਹੀਂ ਹੈ।',
    error: 'ਸੂਚੀ ਨਹੀਂ ਖੁੱਲ੍ਹ ਸਕੀ। ਕਿਰਪਾ ਕਰਕੇ ਬਾਅਦ ਵਿੱਚ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
    retry: 'ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ', // needs-review (Punjabi): the same words as the Granths screens' Try again (src/sources/strings.ts)
    linkError: 'ਇਸ ਡੀਵਾਈਸ ਉੱਤੇ ਬ੍ਰਾਊਜ਼ਰ ਨਹੀਂ ਖੁੱਲ੍ਹ ਸਕਿਆ। ਤੁਸੀਂ ਇਹ ਪਤਾ ਆਪ ਖੋਲ੍ਹ ਸਕਦੇ ਹੋ:',
    loading: 'ਖੁੱਲ੍ਹ ਰਿਹਾ ਹੈ…',
    opensNote: 'ਸਰੋਤ ਦੀ ਆਪਣੀ ਵੈੱਬਸਾਈਟ ਉੱਤੇ ਖੁੱਲ੍ਹਦਾ ਹੈ।',
    creditNote: 'ਹਰ ਰਿਕਾਰਡਿੰਗ ਉਸ ਦੇ ਸਰੋਤ ਦੇ ਨਾਂ ਨਾਲ ਹੈ। ਸਾਡਾ ਉਹਨਾਂ ਨਾਲ ਕੋਈ ਸੰਬੰਧ ਨਹੀਂ।',
    back: 'ਪਿੱਛੇ',
    karaoke: 'ਨਾਲ ਗਾਓ',
    karaokeOnly: 'ਸਿਰਫ਼ ਨਾਲ ਗਾਉਣ ਵਾਲੇ',
    karaokeNote: 'ਗਾਈ ਜਾ ਰਹੀ ਪੰਗਤੀ ਨਾਲ-ਨਾਲ ਚਮਕਦੀ ਹੈ।',
    portals: 'ਕੀਰਤਨ ਦੇ ਹੋਰ ਸੰਗ੍ਰਹਿ',
    opensPlayer: 'ਅਧਿਕਾਰਤ ਪਲੇਅਰ ਖੋਲ੍ਹਦਾ ਹੈ',
    bySource: 'ਸਰੋਤ ਅਨੁਸਾਰ',
    allSources: 'ਸਾਰੇ ਸਰੋਤ',
    allRecordings: 'ਕੀਰਤਨ ਅਤੇ ਸ਼ਬਦ',
    notNow: 'ਹੁਣ ਉਪਲਬਧ ਨਹੀਂ',
    recording: 'ਰਿਕਾਰਡਿੰਗ',
    noKaraoke: 'ਨਾਲ ਗਾਉਣ ਵਾਲਾ ਕੋਈ ਨਹੀਂ ਮਿਲਿਆ। ਸਾਰਾ ਕੀਰਤਨ ਦਿਖਾਈਏ?',
    showAllKirtan: 'ਸਾਰਾ ਕੀਰਤਨ ਦਿਖਾਓ',
    order: 'ਤਰਤੀਬ',
    orderListed: 'ਸੂਚੀ ਅਨੁਸਾਰ',
    orderTitle: 'ਸਿਰਲੇਖ ਅਨੁਸਾਰ',
    orderRagi: 'ਰਾਗੀ ਦੇ ਨਾਂ ਅਨੁਸਾਰ',
  },
  hi: {
    title: 'कीर्तन लाइब्रेरी',
    byRaga: 'राग के अनुसार',
    byRagi: 'कीर्तनिये / रागी जत्थे',
    all: 'सभी',
    allRagas: 'सभी राग',
    allRagis: 'सभी रागी',
    unknownRaga: 'राग अभी पता नहीं',
    search: 'शीर्षक, रागी या राग खोजें',
    ang: 'अंग',
    angs: 'अंग',
    recordings: 'रिकॉर्डिंग',
    ragi: 'रागी या जत्था',
    raga: 'राग',
    source: 'स्रोत',
    open: 'स्रोत खोलें',
    play: 'चलाएँ',
    noResults: 'कुछ नहीं मिला।',
    intro: 'कीर्तन की रिकॉर्डिंग, जब चाहें सुनें। रागी या राग चुनें, या खोजें। सीधा कीर्तन रेडियो में है।',
    more: 'और देखें',
    offline: 'आप ऑफ़लाइन हैं। सहेजी गई सूची दिखाई गई है।',
    off: 'इस ऐप में कीर्तन लाइब्रेरी अभी चालू नहीं है।',
    error: 'सूची नहीं खुल सकी। कृपया बाद में फिर से कोशिश करें।',
    retry: 'फिर से कोशिश करें', // needs-review (Hindi): the same words as the Granths screens' Try again (src/sources/strings.ts)
    linkError: 'इस डिवाइस पर ब्राउज़र नहीं खुल सका। आप यह पता स्वयं खोल सकते हैं:',
    loading: 'खुल रहा है…',
    opensNote: 'स्रोत की अपनी वेबसाइट पर खुलता है।',
    creditNote: 'हर रिकॉर्डिंग उसके स्रोत के नाम के साथ है। हमारा उनसे कोई संबंध नहीं।',
    back: 'वापस',
    karaoke: 'साथ गाएँ',
    karaokeOnly: 'सिर्फ़ साथ गाने वाले',
    karaokeNote: 'गाई जा रही पंक्ति साथ-साथ चमकती है।',
    portals: 'कीर्तन के और संग्रह',
    opensPlayer: 'आधिकारिक प्लेयर खोलता है',
    bySource: 'स्रोत के अनुसार',
    allSources: 'सभी स्रोत',
    allRecordings: 'कीर्तन और शबद',
    notNow: 'अभी उपलब्ध नहीं',
    recording: 'रिकॉर्डिंग',
    noKaraoke: 'साथ गाने वाला कोई नहीं मिला। सारा कीर्तन दिखाएँ?',
    showAllKirtan: 'सारा कीर्तन दिखाएँ',
    order: 'क्रम',
    orderListed: 'सूची के अनुसार',
    orderTitle: 'शीर्षक के अनुसार',
    orderRagi: 'रागी के नाम के अनुसार',
  },
} as const;

export type Lang = keyof typeof LABELS;
export const LANGS: { id: Lang; label: string }[] = [{ id: 'pa', label: 'ਪੰਜਾਬੀ' }, { id: 'en', label: 'English' }, { id: 'hi', label: 'हिंदी' }];
// '1 recording', '2 recordings'.
export const recordingCount = (n: number, lang: Lang) => `${n.toLocaleString()} ${n === 1 ? LABELS[lang].recording : LABELS[lang].recordings}`;
// The order of a list: as the server lists it (raga order, or best match first for a search), by title, or by ragi.
export const ORDERS = ['', 'title', 'ragi'] as const;
export type Order = (typeof ORDERS)[number];
export const orderLabel = (o: Order, lang: Lang) => LABELS[lang][o === 'title' ? 'orderTitle' : o === 'ragi' ? 'orderRagi' : 'orderListed'];
export const UNKNOWN = 'unknown';
export const PAGE = 50;

// One entry as GET /api/kirtan-library sends it (backend/kirtanlibrary.js publicEntry).
export type KirtanEntry = {
  id: string; from: 'list' | 'library'; title: string; gurmukhi?: string; ragi: string; ragiGurmukhi?: string;
  raga: string; via: '' | 'owner' | 'ang' | 'title' | 'list'; ang?: number; shabadId?: number; source: string; credit: string;
  url: string; opens: 'official page' | 'in-app player'; audio?: string; trackId?: string; album?: string;
  // 'bar': plays in our own player bar from its official direct audio address; 'official': only an official page or
  // player exists, so the button says Opens official player (never a claim of in-app play).
  play: 'bar' | 'official';
  // 'A' or 'B': a Library track, or one of our own recordings, with graded kirtan line timings; it plays with its lines lit (the existing karaoke view).
  karaoke?: 'A' | 'B';
  // Sing Kirtan: a karaoke entry whose tune guide (the ragi's own notes, feat_sing_guide) is ready to load.
  tune?: true;
  // Sing Kirtan: a karaoke entry with a music-only track (feat_sing_backing).
  backing?: true;
};
export type RagaCount = { id: string; n: number; en: string; pa: string; hi: string; start: number; end: number; count: number };
export type RagiCount = { name: string; gurmukhi: string; count: number; ragas: number };
export type SourceCount = { name: string; count: number };
export type PlayCounts = { bar: number; official: number; none: number };
export type KirtanPage = {
  ragas: RagaCount[]; unknownRaga: number; karaoke: number; tune: number; backing: number; ragis: RagiCount[]; sources: SourceCount[]; play: PlayCounts;
  // sing: how many of these rows (the ragi, raga or words asked for) can be sung along with; karaoke is the whole library's.
  total: number; sing: number; offset: number; limit: number; items: KirtanEntry[];
  // The Kirtan library list rows (official portals and playlists), sent with the first page only.
  portals: KirtanEntry[];
};

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : undefined);
const isHttps = (u: string) => /^https:\/\/\S+$/i.test(u);
// Our own kirtan copies (feat_kirtan_local) come as a path on our own server, which plays them: their address is the
// server's own (http on a home network, https through the tunnel). Any other path is left out.
const OWN = /^\/api\/kirtan-local\/[0-9a-f]{16}$/;
const ownAddress = (u: string, server: string) => (server && OWN.test(u) ? server.replace(/\/+$/, '') + u : '');
const isOwn = (u: string, server: string) => !!server && /^https?:\/\//i.test(server) && u.startsWith(server.replace(/\/+$/, '')) && OWN.test(u.slice(server.replace(/\/+$/, '').length));

// The id an entry's lines are kept under: a Library track's (12 letters) or that of one of our own recordings (16), else ''.
export const singId = (e: Pick<KirtanEntry, 'id' | 'from' | 'trackId'>): string => linesIdOf({ kind: e.from === 'library' ? 'library' : 'kirtan', id: e.from === 'library' ? e.trackId || '' : e.id }) || '';

function cleanEntry(x: unknown, server = ''): KirtanEntry | null {
  if (!x || typeof x !== 'object') return null;
  const e = x as Record<string, unknown>;
  const url = ownAddress(str(e.url), server) || steadyAddress(str(e.url), server), title = str(e.title);
  if (!title || !(isHttps(url) || isOwn(url, server))) return null;
  const audio = ownAddress(str(e.audio), server) || steadyAddress(str(e.audio), server);
  // Play in the bar only with an https audio address (or our own server's copy); anything else opens the official page or player.
  const bar = (isHttps(audio) || isOwn(audio, server)) && (e.play === 'bar' || (e.play === undefined && e.opens !== 'official page'));
  return {
    id: str(e.id), from: e.from === 'library' ? 'library' : 'list', title, ragi: str(e.ragi), raga: RAGA_BY_ID.has(str(e.raga)) ? str(e.raga) : '',
    via: (['owner', 'ang', 'title', 'list'] as const).find((v) => v === e.via) ?? '', source: str(e.source), credit: str(e.credit), url,
    opens: bar ? 'in-app player' : 'official page', play: bar ? 'bar' : 'official',
    ...(str(e.gurmukhi) ? { gurmukhi: str(e.gurmukhi) } : {}), ...(str(e.ragiGurmukhi) ? { ragiGurmukhi: str(e.ragiGurmukhi) } : {}),
    ...(num(e.ang) ? { ang: num(e.ang) } : {}), ...(num(e.shabadId) ? { shabadId: num(e.shabadId) } : {}),
    ...(bar ? { audio } : {}), ...(str(e.trackId) ? { trackId: str(e.trackId) } : {}), ...(str(e.album) ? { album: str(e.album) } : {}),
    ...(bar && singId({ id: str(e.id), from: e.from === 'library' ? 'library' : 'list', trackId: str(e.trackId) }) && (e.karaoke === 'A' || e.karaoke === 'B') ? { karaoke: e.karaoke as 'A' | 'B', ...(e.tune === true ? { tune: true as const } : {}), ...(e.backing === true ? { backing: true as const } : {}) } : {}),
  };
}
const cleanList = (v: unknown, server = '') => (Array.isArray(v) ? v : []).map((x) => cleanEntry(x, server)).filter((x): x is KirtanEntry => !!x);

// The answer cleaned: unknown fields dropped, entries without a title or an https link left out. server: the app's own
// server (API_URL), whose kirtan copies play from it; without it those entries are left out.
export function cleanPage(raw: unknown, server = ''): KirtanPage | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const counts = new Map((Array.isArray(r.ragas) ? r.ragas : []).map((x: any) => [str(x && x.id), Number(x && x.count) || 0]));
  const ragis = (Array.isArray(r.ragis) ? r.ragis : []).filter((x: any) => x && typeof x === 'object')
    .map((x: any) => ({ name: str(x.name), gurmukhi: str(x.gurmukhi), count: Number(x.count) || 0, ragas: Number(x.ragas) || 0 }));
  const sources = (Array.isArray(r.sources) ? r.sources : []).filter((x: any) => x && typeof x === 'object' && str(x.name))
    .map((x: any) => ({ name: str(x.name), count: Number(x.count) || 0 }));
  const pl = (r.play && typeof r.play === 'object' ? r.play : {}) as Record<string, unknown>;
  return {
    ragas: RAGAS.map((g) => ({ ...g, count: counts.get(g.id) ?? 0 })), unknownRaga: Number(r.unknownRaga) || 0, karaoke: Number(r.karaoke) || 0, tune: Number(r.tune) || 0, backing: Number(r.backing) || 0, ragis, sources,
    play: { bar: Number(pl.bar) || 0, official: Number(pl.official) || 0, none: Number(pl.none) || 0 },
    total: Number(r.total) || 0, sing: Number(r.sing ?? r.karaoke) || 0, offset: Number(r.offset) || 0, limit: Number(r.limit) || PAGE, items: cleanList(r.items, server), portals: cleanList(r.portals, server),
  };
}

// The address of one page: GET /api/kirtan-library?raga=&ragi=&source=&q=&karaoke=1&offset=&limit=
// Which question a page of rows answers. Rows are shown only while it matches the filters on screen, so one ragi's (or
// source's, or raga's) recordings are never left under another's name while loading or after a failed load.
export const filterKey = (f: { raga?: string; ragi?: string; source?: string; q?: string; karaoke?: boolean; tune?: boolean; sort?: string }) =>
  JSON.stringify([f.raga || '', f.ragi || '', f.source || '', (f.q || '').trim(), !!f.karaoke, ...(f.tune ? [true] : []), ...(f.sort ? [f.sort] : [])]);

// web: the website asks for only the entries it can play or show inside the app (owner, 20 Dec 2026).
export function pageUrl(base: string, f: { raga?: string; ragi?: string; source?: string; q?: string; karaoke?: boolean; tune?: boolean; sort?: string; offset?: number }, version = 0, web = false) {
  const p = new URLSearchParams();
  if (web) p.set('web', '1');
  if (f.raga) p.set('raga', f.raga);
  if (f.ragi) p.set('ragi', f.ragi);
  if (f.source) p.set('source', f.source);
  if (f.karaoke) p.set('karaoke', '1');
  if (f.tune) p.set('tune', '1');
  if (f.q && f.q.trim()) p.set('q', f.q.trim());
  if (f.sort) p.set('sort', f.sort);
  if (f.offset) p.set('offset', String(f.offset));
  p.set('limit', String(PAGE));
  p.set('v', String(version));
  return `${base}/api/kirtan-library?${p.toString()}`;
}

// Words in the chosen language. Raga names: the language's own script (Gurmukhi, Devanagari or roman).
export const t = (lang: Lang) => LABELS[lang] ?? LABELS.en;
export function ragaName(id: string, lang: Lang) {
  const r = RAGA_BY_ID.get(id);
  if (!r) return t(lang).unknownRaga;
  return lang === 'pa' ? r.pa : lang === 'hi' ? r.hi : r.en;
}
// "Ang 347–488" in the chosen language.
export const angRange = (r: { start: number; end: number }, lang: Lang) => `${t(lang).angs} ${r.start}${r.end !== r.start ? `–${r.end}` : ''}`;
// clean (feat_clean_names): one display name, title kept, Unknown ragi when blank; the form in the chosen language when
// there is one, else the one that exists, never translated.
export const ragiName = (e: { ragi: string; ragiGurmukhi?: string }, lang: Lang, clean = false) => {
  if (!clean) return lang === 'pa' && e.ragiGurmukhi ? e.ragiGurmukhi : e.ragi;
  const who = splitPerformer(e.ragi).performer;
  return lang === 'pa' && e.ragiGurmukhi ? cleanName(e.ragiGurmukhi, 'pa') : cleanName(who, lang);
};

// The line under an entry's title: ragi, then raga with the Ang. The sources are named at the end of the page, and the
// player names the source of what plays.
export function entryDetail(e: KirtanEntry, lang: Lang, clean = false) {
  const L = t(lang);
  const raga = e.raga ? `${ragaName(e.raga, lang)}${e.ang ? ` · ${L.ang} ${e.ang}` : ''}` : '';
  // Clean names: what was sung (a bani in the artist field) is its own piece, never part of the name.
  const sung = clean ? splitPerformer(e.ragi).sung : '';
  const who = ragiName(e, lang, clean);
  return [who === UNKNOWN_RAGI[lang] ? '' : who, sung, raga].filter(Boolean).join(' · ');
}
// A ragi can have ten recordings called "Part 02", or the same Shabad on three albums: such a row says its album too.
const BARE = /^(?:part|track|side|cd)?[ .-]*\d{1,3}$/i;
const twinKey = (e: KirtanEntry) => `${e.title.toLowerCase()}|${e.ragi}`;
export function twinTitles(entries: KirtanEntry[]): Set<string> {
  const seen = new Set<string>(), twins = new Set<string>();
  for (const e of entries) { const k = twinKey(e); if (seen.has(k)) twins.add(k); seen.add(k); }
  return twins;
}
export const albumToSay = (e: KirtanEntry, twins?: ReadonlySet<string>) =>
  (e.album && e.album.toLowerCase() !== e.title.toLowerCase() && (BARE.test(e.title) || !!twins?.has(twinKey(e))) ? e.album : '');
// Every credit of the rows on screen, each once and as the source asks to be named ("SikhNet Play (play.sikhnet.com)"), for the
// line at the end of the page. A row with no credit of its own is named by its source.
export const creditNames = (entries: Pick<KirtanEntry, 'credit' | 'source'>[]): string[] =>
  [...new Set(entries.map((e) => (e.credit || e.source || '').replace(/^Source:\s*/, '').replace(/\.\s*$/, '').trim()).filter(Boolean))];
// What a tap does: a direct link the phone may stream (a Library track, or a stream the owner has written permission
// for) plays in the app's player; everything else opens the source's own page in the browser.
export const tapAction = (e: KirtanEntry): 'play' | 'open' => (e.play === 'bar' && e.audio ? 'play' : 'open');
// The words on an entry's button: Play (our own player bar) or Opens official player.
export const buttonLabel = (e: KirtanEntry, lang: Lang) => (tapAction(e) === 'play' ? t(lang).play : t(lang).opensPlayer);

// Karaoke: a Library track or one of our own recordings with kirtan line timings graded A or B. Its badge plays the track and opens the karaoke
// screen (app/kirtan-karaoke.tsx): the player card, where the existing karaoke view (src/library/KirtanLines.tsx) lights
// each line as it is sung. It works while the Library screen (feat_library) is off.
export const hasKaraoke = (e: KirtanEntry) => !!singId(e) && !!e.audio && (e.karaoke === 'A' || e.karaoke === 'B');
export const KARAOKE_ROUTE = '/kirtan-karaoke';

// The player's item for an entry that plays. The link is the source's own (streamed, never downloaded or stored).
export function toPlayerItem(e: KirtanEntry, lang: Lang = 'en') {
  const library = e.from === 'library' && !!e.trackId;
  return {
    key: library ? `library:${e.trackId}` : `kirtan:${e.id}`, id: library ? String(e.trackId) : e.id, kind: (library ? 'library' : 'kirtan') as 'library' | 'kirtan',
    title: e.title, artist: e.ragi, theme: e.raga ? ragaName(e.raga, lang) : albumToSay(e), note: '', url: String(e.audio || ''), license: '',
    page: e.url, credit: e.credit, ...(e.ragiGurmukhi ? { artistGurmukhi: e.ragiGurmukhi } : {}),
  };
}

// The search inside the ragi and raga boxes: by the sound of the name, whichever script it is typed in ("harjindr",
// ਹਰਜਿੰਦਰ and हरजिंदर all find Bhai Harjinder Singh), as in the page's own search. The names in the other scripts are in keywords.
export const findChoice = <C extends { label: string; keywords?: string }>(choices: C[], q: string): C[] => filterRows(choices, q, (c: C) => `${c.label} ${c.keywords ?? ''}`);
export const ragaNames = (id: string) => { const r = RAGA_BY_ID.get(id); return r ? `${r.en} ${r.pa} ${r.hi}` : ''; };

// Groups for the "By raga" list: every raga that has recordings, in SGGS order with its count, then "not known yet" when
// there are any. A raga with none is left out until it has one (critique H15).
export function ragaGroups(page: KirtanPage | null, lang: Lang) {
  if (!page) return [];
  const out = page.ragas.filter((r) => r.count > 0).map((r) => ({ id: r.id, title: ragaName(r.id, lang), detail: angRange(r, lang), count: r.count, n: r.n }));
  if (page.unknownRaga) out.push({ id: UNKNOWN, title: t(lang).unknownRaga, detail: '', count: page.unknownRaga, n: 99 });
  return out;
}
