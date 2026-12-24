// News (feat_news, off by default): the pure pieces of app/news.tsx. No imports, so `npm run test:news` runs them
// directly. The server (backend/news.js) reads the papers' feeds; this file checks what comes back, keeps the phone's
// own choices (topics, sources, alerts) and filters the list. Every item opens the paper's own page.

import { localDate } from '../chrome/dates.ts';

export type Topic = { id: string; label: string };
export type Source = { id: string; name: string; lang: string; site: string; official: boolean };
// own: the owner's own item from the dashboard (its full text in `text`; the link is optional).
export type Item = { id: string; title: string; snippet: string; link: string; source: string; sourceName: string; published: string; topic: string; own?: boolean; text?: string };
// Photo Gallery (owner request v4, part 3e): photos added in the dashboard, each with its credit or permission note.
export type Photo = { id: string; caption: string; credit: string; added: string; src: string };
export type AlertsInfo = { on: boolean; expo: boolean; web: boolean; vapidKey: string; perDay: number };
// sikh: the server is keeping only Sikh news (feat_sikh_news), and the topics are its five categories.
export type News = { sources: Source[]; topics: Topic[]; items: Item[]; fetchedAt: string; alerts: AlertsInfo; gallery: number; sikh: boolean };

// The phone's own choices, kept on the phone only (AsyncStorage), never sent to the server.
// calm: the calm view (on unless the person turned it off): party-political headlines are left out, see calmKind.
export type Prefs = { hiddenTopics: string[]; hiddenSources: string[]; alerts: boolean; calm: boolean };
export const DEFAULT_PREFS: Prefs = { hiddenTopics: [], hiddenSources: [], alerts: false, calm: true };
export const PREFS_KEY = 'sangat-saathi:news:v1';
export const CACHE_KEY = 'sangat-saathi:news-cache:v1'; // the last list that loaded, for when the phone is offline
export const CACHE_ITEMS = 60; // never an unbounded cache
export const PUSH_KEY = 'sangat-saathi:news-push:v1'; // the token this phone gave the server, so it can be deleted

const s = (v: unknown, max = 500): string => (typeof v === 'string' ? v.slice(0, max) : '');
// Only plain https links to a page open from the list (no javascript:, no app links).
export function isSafeLink(v: unknown): v is string {
  if (typeof v !== 'string' || v.length > 1000) return false;
  try { const u = new URL(v); return u.protocol === 'https:' && !!u.hostname && !u.username && !u.password; } catch { return false; }
}

// Keeps only what the screen uses, with the right types; an item without a safe link is dropped.
export function parseNews(j: unknown): News | null {
  const o = j && typeof j === 'object' ? (j as Record<string, any>) : null;
  if (!o || !Array.isArray(o.items) || !Array.isArray(o.sources)) return null;
  const sources: Source[] = o.sources.map((x: any) => ({ id: s(x?.id, 40), name: s(x?.name, 80), lang: s(x?.lang, 40), site: isSafeLink(x?.site) ? x.site : '', official: x?.official === true })).filter((x: Source) => x.id && x.name);
  const topics: Topic[] = (Array.isArray(o.topics) ? o.topics : []).map((x: any) => ({ id: s(x?.id, 20), label: s(x?.label, 40) })).filter((x: Topic) => x.id && x.label);
  const items: Item[] = o.items.map((x: any) => ({
    id: s(x?.id, 40), title: s(x?.title, 300).trim(), snippet: s(x?.snippet, 300).trim(), link: isSafeLink(x?.link) ? x.link : '',
    source: s(x?.source, 40), sourceName: s(x?.sourceName, 80), published: s(x?.published, 40), topic: s(x?.topic, 20) || 'other',
    ...(x?.own === true ? { own: true, text: s(x?.text, 4000).trim() } : {}),
  })).filter((x: Item) => x.id && x.title && (x.link || (x.own && x.text)) && x.sourceName);
  const a = o.alerts && typeof o.alerts === 'object' ? o.alerts : {};
  const alerts: AlertsInfo = { on: a.on === true, expo: a.expo === true, web: a.web === true, vapidKey: s(a.vapidKey, 200), perDay: Number.isInteger(a.perDay) ? a.perDay : 2 };
  return { sources, topics, items, fetchedAt: s(o.fetchedAt, 40), alerts, gallery: Number.isInteger(o.gallery) && o.gallery > 0 ? o.gallery : 0, sikh: o.sikh === true };
}

const ids = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x) => typeof x === 'string' && x.length <= 40).slice(0, 50) : []);
export function cleanPrefs(v: unknown): Prefs {
  const o = v && typeof v === 'object' ? (v as Record<string, unknown>) : {};
  return { hiddenTopics: [...new Set(ids(o.hiddenTopics))], hiddenSources: [...new Set(ids(o.hiddenSources))], alerts: o.alerts === true, calm: o.calm !== false };
}
export const toggle = (list: string[], id: string): string[] => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

// The last good list, kept on the phone: the newest CACHE_ITEMS headlines, with when they were saved.
export function cacheText(n: News, savedAt: number): string {
  return JSON.stringify({ savedAt, news: { ...n, items: n.items.slice(0, CACHE_ITEMS) } });
}
// Back from the phone's storage: checked again like a fresh answer, so a damaged or tampered cache shows nothing.
export function readCache(text: string | null): { news: News; savedAt: number } | null {
  try {
    const o = JSON.parse(text || 'null');
    const news = parseNews(o && o.news);
    return news && Number.isFinite(o.savedAt) ? { news, savedAt: o.savedAt } : null;
  } catch { return null; }
}

// Opening the screen: the list saved on this phone shows at once while the fresh one loads (stale-while-revalidate),
// unless the fresh list is already here. A damaged cache shows nothing.
export function savedFirst(text: string | null, freshAlready: boolean): { news: News; savedAt: number } | null {
  return freshAlready ? null : readCache(text);
}

// Whether a screen that leads to News should fetch the list before News is opened: nothing saved yet, or a saved list older
// than WARM_MS. A fresh one is left alone, so walking about the app asks for nothing.
export const WARM_MS = 3 * 3600 * 1000;
export const warmNeeded = (saved: { savedAt: number } | null, now: number): boolean => !saved || now - saved.savedAt > WARM_MS || saved.savedAt > now;

// ---------- The calm view (14 Dec review: "Sikh news mixes political headlines") ----------
// A plain word test on the headline only, no model: a headline about Sikh community life (Gurdwara, Gurpurab, seva,
// kirtan, langar, culture, heritage) is 'community'; one about parties, elections or political rhetoric is 'political'
// even if it names a Gurdwara; one that only names a political office (minister, MLA) is 'political' unless it is also
// about community life ("Minister joins langar seva on Gurpurab" stays). Everything else is 'general'. The calm view
// leaves out 'political' and 'harsh' (crime, violence, separatism); the person can show all. Words can miss: the screen says so.
// Sikh institutions (review of round 3): news of the SGPC, the Akal Takht and the other Takhts, a Jathedar, the DSGMC or
// a Gurdwara committee is Sikh community news even when it names a party or an election in passing ("SGPC elections:
// enrolment of Sikh voters opens", "Akal Takht summons Akali Dal chief", "SGPC president election"). It is
// 'political' only when the headline is about state or national politics (a Lok Sabha, Vidhan Sabha or assembly vote,
// a bypoll, seat sharing, a manifesto), or, for the SGPC and the committees, a named party fighting ("Akali Dal slams
// AAP government over SGPC polls", "SAD names candidates for SGPC polls"). A Takht's or Jathedar's statement stays
// whoever it names.
// NATIVE CHECK NEEDED: the Punjabi and Hindi words below were written without a native reader.
export type CalmKind = 'community' | 'political' | 'harsh' | 'general';
const alt = (words: string[]) => words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
const PARTY_EN = /\b(elections?|polls?|by-?polls?|bypolls?|voters?|votes?|voting|manifesto|candidates?|political|politics|bjp|congress|akali dal|shiromani akali|lok sabha|rajya sabha|vidhan sabha|slams?|hits out|lashes out|attacks? (the )?(govt|government|centre))\b/i;
const PARTY_CAPS = /\b(SAD|AAP|INC|NDA)\b/; // capitals only: "sad news" is not the party
const PARTY_IN = new RegExp(alt([
  'ਚੋਣ', 'ਵੋਟ', 'ਪਾਰਟੀ', 'ਭਾਜਪਾ', 'ਕਾਂਗਰਸ', 'ਆਮ ਆਦਮੀ ਪਾਰਟੀ', 'ਅਕਾਲੀ ਦਲ', 'ਵਿਧਾਨ ਸਭਾ', 'ਲੋਕ ਸਭਾ', 'ਰਾਜ ਸਭਾ', 'ਵਿਰੋਧੀ ਧਿਰ', 'ਸਿਆਸ',
  'चुनाव', 'वोट', 'पार्टी', 'भाजपा', 'कांग्रेस', 'आम आदमी पार्टी', 'अकाली दल', 'विधानसभा', 'लोकसभा', 'राज्यसभा', 'विपक्ष', 'सियास', 'राजनीति',
]));
const OFFICE_EN = /\b(ministers?|chief minister|mlas?|parliament|parliamentary|cabinet)\b/i;
const OFFICE_CAPS = /\b(CM|MPs?)\b/;
const OFFICE_IN = new RegExp(alt(['ਮੰਤਰੀ', 'ਵਿਧਾਇਕ', 'ਸੰਸਦ', 'मंत्री', 'विधायक', 'सांसद', 'संसद']));
const COMMUNITY_EN = /\b(gurdwaras?|gurudwaras?|gurpurab|gurpurb|prakash purab|nagar kirtan|kirtan|langar|seva|sewa|sevadars?|sewadars?|ardas|samagam|vaisakhi|baisakhi|bandi chhor|hola mohalla|anand karaj|gatka|dastar|turbans?|sangat|gurbani|akhand path|sehaj path|amrit sanchar|gurmat|heritage|history|shaheedi|sakhi|volunteers?|charity|relief|blood donation|scholarships?|youth camp|culture|cultural|festival)\b/i;
const COMMUNITY_IN = new RegExp(alt([
  'ਗੁਰਦੁਆਰ', 'ਗੁਰਪੁਰਬ', 'ਪ੍ਰਕਾਸ਼ ਪੁਰਬ', 'ਨਗਰ ਕੀਰਤਨ', 'ਕੀਰਤਨ', 'ਲੰਗਰ', 'ਸੇਵਾ', 'ਅਰਦਾਸ', 'ਸਮਾਗਮ', 'ਵਿਸਾਖੀ', 'ਬੰਦੀ ਛੋੜ', 'ਹੋਲਾ ਮਹੱਲਾ', 'ਆਨੰਦ ਕਾਰਜ', 'ਅਨੰਦ ਕਾਰਜ',
  'ਗੱਤਕਾ', 'ਦਸਤਾਰ', 'ਸੰਗਤ', 'ਗੁਰਬਾਣੀ', 'ਅਖੰਡ ਪਾਠ', 'ਸਹਿਜ ਪਾਠ', 'ਅੰਮ੍ਰਿਤ ਸੰਚਾਰ', 'ਗੁਰਮਤਿ', 'ਸ਼ਹੀਦੀ', 'ਵਿਰਾਸਤ', 'ਇਤਿਹਾਸ',
  'गुरुद्वारा', 'गुरद्वारा', 'गुरपर्व', 'प्रकाश पर्व', 'नगर कीर्तन', 'कीर्तन', 'लंगर', 'सेवा', 'अरदास', 'समागम', 'बैसाखी', 'बंदी छोड़', 'होला मोहल्ला', 'आनंद कारज',
  'गतका', 'दस्तार', 'संगत', 'गुरबाणी', 'अखंड पाठ', 'सहज पाठ', 'शहीदी', 'विरासत', 'इतिहास',
]));
// The Takhts and their Jathedars: their statements and edicts are Sikh community news, whoever they name.
const TAKHT_EN = /\b(akal takht|takhts?|jathedars?|panj pyar[ea]s?|tankhai?yas?|tankhah|hukamnamas? (issued|from)|edict)\b/i;
const TAKHT_IN = new RegExp(alt([
  'ਅਕਾਲ ਤਖ਼ਤ', 'ਅਕਾਲ ਤਖਤ', 'ਤਖ਼ਤ ਸ੍ਰੀ', 'ਤਖਤ ਸ੍ਰੀ', 'ਤਖ਼ਤ ਸਾਹਿਬ', 'ਤਖਤ ਸਾਹਿਬ', 'ਜਥੇਦਾਰ', 'ਪੰਜ ਪਿਆਰੇ', 'ਤਨਖਾਹੀਆ', 'ਤਨਖ਼ਾਹੀਆ',
  'अकाल तख्त', 'अकाल तख़्त', 'तख्त श्री', 'तख़्त श्री', 'तख्त साहिब', 'तख़्त साहिब', 'जत्थेदार', 'पंज प्यारे', 'तनखैया', 'तनखाहिया',
]));
// The bodies that run the Gurdwaras, and their own elections: the SGPC, the DSGMC and HSGMC, a Gurdwara committee.
const BODY_EN = /\b(sgpc|dsgmc|hsgmc|shiromani (gurdwara parbandhak )?committee|gurdwara (committees?|bod(y|ies)|commission|elections?|polls?|act|management)|sikh gurdwaras? (act|commission|elections?))\b/i;
const BODY_IN = new RegExp(alt([
  'ਸ਼੍ਰੋਮਣੀ ਕਮੇਟੀ', 'ਸ਼੍ਰੋਮਣੀ ਗੁਰਦੁਆਰਾ ਪ੍ਰਬੰਧਕ ਕਮੇਟੀ', 'ਐਸਜੀਪੀਸੀ', 'ਗੁਰਦੁਆਰਾ ਕਮੇਟੀ', 'ਗੁਰਦੁਆਰਾ ਚੋਣ',
  'शिरोमणि कमेटी', 'शिरोमणि गुरुद्वारा प्रबंधक कमेटी', 'एसजीपीसी', 'गुरुद्वारा कमेटी', 'गुरुद्वारा चुनाव',
]));
// State and national elections: party politics even beside a Sikh institution.
const STATE_POLL_EN = /\b(lok sabha|rajya sabha|vidhan sabha|assembly (polls?|elections?|seats?|bypolls?)|by-?polls?|seat[- ]sharing|manifesto)\b/i;
const STATE_POLL_IN = new RegExp(alt(['ਵਿਧਾਨ ਸਭਾ', 'ਲੋਕ ਸਭਾ', 'ਰਾਜ ਸਭਾ', 'ਜ਼ਿਮਨੀ ਚੋਣ', 'ਚੋਣ ਮਨੋਰਥ', 'विधानसभा', 'लोकसभा', 'राज्यसभा', 'उपचुनाव', 'घोषणापत्र']));
// A party named, and a party fighting: "Akali Dal slams AAP government over SGPC polls".
const PARTY_NAME_EN = /\b(bjp|congress|akali dal|shiromani akali|aam aadmi|party|parties)\b/i;
const PARTY_NAME_CAPS = /\b(SAD|AAP|INC|NDA)\b/;
const PARTY_NAME_IN = new RegExp(alt(['ਪਾਰਟੀ', 'ਭਾਜਪਾ', 'ਕਾਂਗਰਸ', 'ਅਕਾਲੀ ਦਲ', 'पार्टी', 'भाजपा', 'कांग्रेस', 'अकाली दल']));
const FIGHT_EN = /\b(slams?|hits? out|lash(es)? out|attacks? (the )?(govt|government|centre|party|opposition|rivals?)|trade charges|war of words|spar|alliance|candidates?)\b/i;
const FIGHT_IN = new RegExp(alt(['ਨਿਸ਼ਾਨਾ', 'ਘੇਰਿਆ', 'ਗੱਠਜੋੜ', 'ਉਮੀਦਵਾਰ', 'ਦੂਸ਼ਣਬਾਜ਼ੀ', 'निशाना', 'घेरा', 'गठबंधन', 'उम्मीदवार', 'आरोप-प्रत्यारोप']));
// Violence, crime and separatism (M36, 24 December 2026: "Khalistan Link" and "Punjab Under Siege" stood in the calm
// view). 'harsh' headlines are left out of the calm view as party politics is; the paper itself is not judged.
//   SEPARATISM  left out always, also beside a Sikh institution
//   CRIME       left out, except a Sikh institution's own word on it ("Akal Takht condemns attacks on Sikhs abroad") and a
//               remembrance ("Samagam remembers those killed in 1984")
//   TROUBLE     softer words (police, drugs, protest): left out only when the headline is not about community life
// NATIVE CHECK NEEDED for the Punjabi and Hindi words, as above.
const SEPARATISM_EN = /\b(khalistan\w*|separatis\w*|secession\w*|sikhs for justice|pannu?n|referendum|insurgen\w*)\b/i;
const SEPARATISM_CAPS = /\bSFJ\b/;
const SEPARATISM_IN = new RegExp(alt(['ਖ਼ਾਲਿਸਤਾਨ', 'ਖਾਲਿਸਤਾਨ', 'ਵੱਖਵਾਦ', 'ਰੈਫਰੈਂਡਮ', 'ਰੈਫਰੰਡਮ', 'खालिस्तान', 'ख़ालिस्तान', 'अलगाववाद', 'जनमत संग्रह', 'रेफरेंडम']));
const CRIME_EN = /\b(kill(s|ed|er|ers|ing|ings)?|murder\w*|shot dead|shoot(s|ing|ings|out)?|gun(men|man|fire|shots?|s)|opens? fire|gang(s|ster|sters|war)?|terror\w*|militan(t|ts|cy)|extremis[mt]s?|bomb(s|ed|ing|ings)?|blasts?|grenades?|explosi(on|ons|ve|ves)|stabb(ed|ing)|assault(s|ed)?|attack(s|ed|er|ers)?|riots?|violen(t|ce)|assassinat\w*|encounter|kidnap\w*|abduct\w*|extortion|rap(e|ed|ist)|lynch\w*|under siege|siege|death threats?|hate crimes?|beheaded|dead body|suicide)\b/i;
const CRIME_IN = new RegExp(alt([
  'ਕਤਲ', 'ਗੋਲੀ', 'ਗੋਲੀਆਂ', 'ਗੈਂਗਸਟਰ', 'ਅੱਤਵਾਦ', 'ਅਤਿਵਾਦ', 'ਖਾੜਕੂ', 'ਬੰਬ', 'ਧਮਾਕਾ', 'ਗ੍ਰਨੇਡ', 'ਹਮਲਾ', 'ਹਿੰਸਾ', 'ਦੰਗੇ', 'ਅਗਵਾ', 'ਫਿਰੌਤੀ', 'ਬਲਾਤਕਾਰ', 'ਐਨਕਾਊਂਟਰ', 'ਖ਼ੁਦਕੁਸ਼ੀ', 'ਖੁਦਕੁਸ਼ੀ',
  'हत्या', 'गोली', 'गोलीबारी', 'गैंगस्टर', 'आतंक', 'उग्रवाद', 'चरमपंथ', 'बम', 'धमाका', 'विस्फोट', 'ग्रेनेड', 'हमला', 'हिंसा', 'दंगा', 'दंगे', 'अपहरण', 'फिरौती', 'बलात्कार', 'दुष्कर्म', 'एनकाउंटर', 'आत्महत्या',
]).split('|').map((w) => `(?:^|[^\\p{L}\\p{M}])${w}`).join('|'), 'u'); // the start of a word: ਬੰਬ, not a part of a longer one
const TROUBLE_EN = /\b(police|arrest(s|ed)?|custody|jail(s|ed)?|prison(er|ers)?|accused|raid(s|ed)?|smuggl\w*|heroin|drugs?|weapons?|pistols?|protest(s|ers)?|clash(es|ed)?|threat(s|ens|ened)?|radical(s|ised|ized)?|conspiracy|probe|crime|criminals?|court|chargesheet)\b/i;
const TROUBLE_CAPS = /\b(FIR|NIA|ISI|UAPA|NSA|CBI)\b/;
const TROUBLE_IN = new RegExp(alt(['ਪੁਲਿਸ', 'ਪੁਲੀਸ', 'ਗ੍ਰਿਫ਼ਤਾਰ', 'ਗ੍ਰਿਫਤਾਰ', 'ਜੇਲ੍ਹ', 'ਹੈਰੋਇਨ', 'ਨਸ਼ਾ ਤਸਕਰ', 'ਤਸਕਰ', 'ਹਥਿਆਰ', 'ਧਮਕੀ', 'ਮੁਕੱਦਮਾ', 'पुलिस', 'गिरफ्तार', 'गिरफ़्तार', 'जेल', 'हेरोइन', 'तस्कर', 'हथियार', 'धमकी', 'मुकदमा']));
const REMEMBER_EN = /\b(remember\w*|remembrance|commemorat\w*|tributes?|memorials?|anniversary|martyr\w*|shaheed\w*|1984|condemn\w*|appeals?|urges?|helpline|relief)\b/i;
const REMEMBER_IN = new RegExp(alt(['ਸ਼ਰਧਾਂਜਲੀ', 'ਬਰਸੀ', 'ਯਾਦ', 'ਸ਼ਹੀਦ', 'ਨਿੰਦਾ', 'ਨਿਖੇਧੀ', 'ਅਪੀਲ', 'श्रद्धांजलि', 'बरसी', 'याद', 'शहीद', 'निंदा', 'अपील']));
const any = (t: string, ...rs: RegExp[]) => rs.some((r) => r.test(t));
// Whether a headline is about violence, crime or separatism (see the words above).
export function isHarsh(title: string): boolean {
  const t = String(title || '').normalize('NFC');
  if (any(t, SEPARATISM_EN, SEPARATISM_CAPS, SEPARATISM_IN)) return true;
  const sikhBody = any(t, TAKHT_EN, TAKHT_IN, BODY_EN, BODY_IN), community = any(t, COMMUNITY_EN, COMMUNITY_IN);
  if (any(t, CRIME_EN, CRIME_IN)) return !((sikhBody || community) && any(t, REMEMBER_EN, REMEMBER_IN));
  return any(t, TROUBLE_EN, TROUBLE_CAPS, TROUBLE_IN) && !sikhBody && !community;
}
export function calmKind(title: string): CalmKind {
  const t = String(title || '').normalize('NFC');
  if (isHarsh(t)) return 'harsh';
  // A Sikh institution: community news unless the headline is about state politics or a party fighting.
  const takht = any(t, TAKHT_EN, TAKHT_IN), body = any(t, BODY_EN, BODY_IN);
  if (takht || body) {
    if (any(t, STATE_POLL_EN, STATE_POLL_IN)) return 'political';
    if (body && !takht && any(t, PARTY_NAME_EN, PARTY_NAME_CAPS, PARTY_NAME_IN) && any(t, FIGHT_EN, FIGHT_IN)) return 'political';
    return 'community';
  }
  if (PARTY_EN.test(t) || PARTY_CAPS.test(t) || PARTY_IN.test(t)) return 'political';
  if (COMMUNITY_EN.test(t) || COMMUNITY_IN.test(t)) return 'community';
  if (OFFICE_EN.test(t) || OFFICE_CAPS.test(t) || OFFICE_IN.test(t)) return 'political';
  return 'general';
}
const leftOut = (k: CalmKind) => k === 'political' || k === 'harsh';
// By source as well (M36): a paper most of whose headlines just now are politics or crime. Its other headlines are often
// the same stories in words the lists miss, so the calm view keeps only its community news. Worked out from the headlines
// themselves each time, so no paper is marked for good; the owner's own items never count.
export const HEAVY_MIN = 4;
export function heavySources(items: Item[]): Set<string> {
  const by = new Map<string, { all: number; out: number }>();
  for (const i of items) {
    if (i.own) continue;
    const c = by.get(i.source) ?? { all: 0, out: 0 };
    c.all++; if (leftOut(calmKind(i.title))) c.out++;
    by.set(i.source, c);
  }
  return new Set([...by].filter(([, c]) => c.all >= HEAVY_MIN && c.out * 2 >= c.all).map(([id]) => id));
}
// The calm view of a list: headlines about party politics, crime, violence and separatism left out (the owner's own items
// always stay), and how many. `all`: the whole list the sources are judged by, when `items` is one topic of it.
export function calmList(items: Item[], calm: boolean, all: Item[] = items): { items: Item[]; hidden: number } {
  if (!calm) return { items, hidden: 0 };
  const heavy = heavySources(all);
  const kept = items.filter((i) => { if (i.own) return true; const k = calmKind(i.title); return !leftOut(k) && !(k === 'general' && heavy.has(i.source)); });
  return { items: kept, hidden: items.length - kept.length };
}

// The list as the person chose it: their topics and sources, and the one topic picked at the top (or all).
// The chosen topic, only while the list still offers it. When the server's topics change (Sikh news switched on or off,
// so the five categories replace the four topics) a topic chosen before would show an empty list with no tab lit.
export const shownTopic = (topic: string | null, topics: Topic[]): string | null => (topic && topics.some((x) => x.id === topic) ? topic : null);

export function visibleItems(items: Item[], prefs: Prefs, topic: string | null): Item[] {
  return items.filter((i) => !prefs.hiddenSources.includes(i.source) && !prefs.hiddenTopics.includes(i.topic) && (!topic || i.topic === topic));
}

// "5 min ago", "3 h ago", "2 days ago", or the date. Plain and neutral.
export function timeAgo(iso: string, now: number): string {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return '';
  const m = Math.max(0, Math.round((now - t) / 60000));
  if (m < 1) return 'just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  if (d < 7) return d === 1 ? 'yesterday' : `${d} days ago`;
  return new Date(t).toISOString().slice(0, 10);
}

export const hasGurmukhi = (v: string) => /[਀-੿]/.test(v);

// The date and time on a story card: "1 December 2026, 14:05" in the phone's own language and time zone.
export function storyTime(iso: string, locale?: string): string {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return '';
  const d = new Date(t);
  return `${localDate(d, locale, { day: 'numeric', month: 'long', year: 'numeric' })}, ${d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}`;
}

// The gallery list from the server: only photos with a credit and our own server's image address.
export function parseGallery(j: unknown): Photo[] {
  const list = j && typeof j === 'object' && Array.isArray((j as any).photos) ? (j as any).photos : [];
  return list.map((x: any) => ({ id: s(x?.id, 40), caption: s(x?.caption, 300), credit: s(x?.credit, 400), added: s(x?.added, 40), src: s(x?.src, 200) }))
    .filter((p: Photo) => /^[a-f0-9]{8,40}$/.test(p.id) && p.credit && p.src === `/api/news/gallery/${p.id}`);
}

// What a tap on an alert opens: the paper's link from the alert itself, only if it is a safe https link.
export function alertLink(data: unknown): string | null {
  const d = data && typeof data === 'object' ? (data as Record<string, unknown>) : {};
  return d.kind === 'sangat-saathi-news' && isSafeLink(d.url) ? (d.url as string) : null;
}

export const TEXT = {
  title: 'News',
  intro: 'Headlines from Punjabi and Sikh papers. A tap shows the paper’s own page here in the app.',
  credit: 'Headlines and links from each paper. Sangat Saathi does not copy or change their stories.',
  off: 'News is not switched on in this app.',
  noServer: 'News needs the Sangat Saathi server, which this build does not have.',
  loading: 'Loading headlines…',
  failed: 'The headlines could not be loaded. Check the connection and try again.',
  empty: 'No headlines to show. Try more topics or sources in Choose what you see.',
  all: 'All',
  choose: 'Choose what you see',
  topics: 'Topics',
  latest: 'Latest headlines',
  sources: 'Sources',
  alertsTitle: 'Alerts',
  alertsLabel: 'Important alerts',
  alertsDetail: (n: number) => `Rare: official announcements, Gurpurab or Sangrand date changes and emergencies, at most ${n} a day, never at night. Each is the paper’s own headline.`,
  alertsPrivacy: 'Your choices stay on this phone. With alerts on, only an anonymous push token is sent to the server; turning alerts off deletes it.',
  alertsUnavailable: 'Alerts are not available just now.',
  alertsDenied: 'Notifications are off for Sangat Saathi. Turn them on in the phone’s settings to get alerts.',
  alertsFailed: 'Alerts could not be changed just now. Please try again.',
  readFull: 'Read full story',
  readFullHint: (name: string) => `Opens the full story from ${name} in the app reader. If the paper does not allow that, our own card shows the headline and snippet.`,
  offlineNote: (when: string) => `No connection. Showing the headlines saved on this phone ${when}.`,
  sikhEmpty: 'No Sikh news to show just now. Try All, or check again later.',
  opensSite: (name: string) => `Shows ${name}’s page here in the app`,
  opensOwn: 'Shows the full item',
  gallery: 'Photo Gallery',
  galleryDetail: (n: number) => (n ? `${n === 1 ? '1 photo' : `${n} photos`}, each with its credit` : 'Photos added by the Sangat Saathi team'),
  galleryEmpty: 'No photos yet.',
  galleryIntro: 'Photos added by the Sangat Saathi team, each with the photographer’s credit or the permission it is used with.',
  credit_: (c: string) => `Credit: ${c}`,
  ownGone: 'This item is no longer in News.',
  updated: (when: string) => `Updated ${when}`,
  retry: 'Try again',
  refresh: 'Refresh',
  linkFailed: 'This link cannot be shown in the app.',
  refreshing: 'Checking for new headlines…',
  calmLabel: 'Calm view: leave out politics, crime and violence',
  calmDetail: 'Keeps Gurdwara, Gurpurab, seva, kirtan, SGPC, Akal Takht and community news; leaves out headlines about parties, elections, crime, violence and separatism, and keeps only community news from a paper that is mostly about these. It goes by words in the headline, so it can miss some.',
  calmHidden: (n: number) => `${n === 1 ? '1 headline about politics or crime is' : `${n} headlines about politics or crime are`} left out by the calm view.`,
  showAll: 'Show all',
  calmBack: 'Use the calm view again',
};
