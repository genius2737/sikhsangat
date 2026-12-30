// Paath audio (feat_paath_audio, on by default since 21 Dec 2026): pure helpers. Its imports (the bani names, the ragi names) are plain too, so `npm run test:paath` runs them directly.
//
// Listen: each bani links to approved recordings on their owner's official page or player (SikhNet, Amritvela Trust,
// official channels), with the reciter and source named. The app opens the link: audio is NEVER downloaded, stored or
// proxied by the app or our server. Rows come from the dashboard list Paath audio (backend/paathaudio.js), approved only.
//
// Karaoke, in this order:
//   1. word sync: where a Library recording of this bani has word timings the reader already lights word by word
//      (graded A or B timings only, src/library/ReaderAudio.tsx); Follow along then stays out of the way.
//   2. timed: an approved recording with its own line times, one per line of the text in the reader. The person starts
//      it together with the official player; it is a clock, not linked to the audio.
//   3. follow along: a line highlight that moves at a speed the person sets (words a minute). No audio needed.
import { MORE_BANI_NAMES } from './baniNames.ts';
import { ownBani } from '../words/own.ts';
import { parseName } from '../raginame/logic.ts';
import { filterRows } from '../../backend/searchkey.js';
import type { Choice } from '../dropdown/logic.ts';

// The search box of the reciter drop-downs: a name is found by its sound, typed in Gurmukhi, Hindi or English letters, as in every
// other search of the app (the names themselves come in English letters).
export const findReciters = (all: Choice<string>[], query: string): Choice<string>[] => filterRows(all, query, (c) => `${c.label} ${c.keywords ?? ''}`);

// ---------- banis and folders ----------
// Folders follow the bani sources work (feature/bani-sources, src/sources/logic.ts buildFolders): Nitnem first in the
// usual daily order, then Sukhmani Sahib, Dasam Bani, Vaaran, Baarah Maha, then the rest in BaniDB's own id order.
// The ids are BaniDB's (GET https://api.banidb.com/v2/banis, checked there on 2026-11-20).
export type FolderId = 'nitnem' | 'sukhmani' | 'dasam' | 'vaaran' | 'baarahmaha' | 'other' | 'saloks' | 'raags' | 'savaiye';
export const NITNEM_IDS = [2, 4, 6, 9, 10, 21, 23];
export const DASAM_IDS = [4, 6, 7, 8, 9, 12, 13, 19, 25, 26, 29, 53, 3, 5];
export const SUKHMANI = 31;
export const FIXED_ORDER: FolderId[] = ['nitnem', 'sukhmani', 'dasam', 'vaaran', 'baarahmaha'];

// The one folder a bani is listed under here. Nitnem wins over Dasam Bani (Jaap, Savaiye, Chaupai), as on the Nitnem tab.
export function folderOf(id: number): FolderId {
  if (NITNEM_IDS.includes(id)) return 'nitnem';
  if (id === SUKHMANI) return 'sukhmani';
  if (DASAM_IDS.includes(id)) return 'dasam';
  if ([50, 51].includes(id) || (id >= 86 && id <= 107)) return 'vaaran';
  if (id === 27 || id === 28) return 'baarahmaha';
  if ([30, 77, 78].includes(id)) return 'saloks';
  if (id >= 79 && id <= 85) return 'savaiye';
  if (id >= 55 && id <= 76) return 'raags';
  return 'other';
}

// Names of the banis, as the bani sources work and the Nitnem tab show them (English); unknown ids show "Bani <id>".
export const BANI_NAMES: Record<number, string> = {
  2: 'Japji Sahib', 4: 'Jaap Sahib', 6: 'Tav-Prasad Savaiye', 9: 'Chaupai Sahib', 10: 'Anand Sahib', 21: 'Rehras Sahib', 23: 'Kirtan Sohila',
  31: 'Sukhmani Sahib', 36: 'Dukh Bhanjani', 13: 'Chandi di Vaar', 12: 'Chandi Charitar', 8: 'Akal Ustat (Chaupai)', 29: 'Akal Ustat',
  3: 'Shabad Hazare', 5: 'Shabad Hazare Patshahi 10', 7: 'Savaiye (Deenan)', 19: 'Shastar Naam Mala', 25: 'Bhagauti Astotar',
  26: 'Bhagauti Astotar (Hazoor Sahib)', 53: 'Ugardanti', 27: 'Baarah Maha', 28: 'Baarah Maha Savaiye', 30: 'Salok Mahalla 9',
  22: 'Aarti', 24: 'Ardas', 34: 'Sidh Gosht', 38: 'Raagmala', 90: 'Asa di Vaar', 11: 'Laavan', 1: 'Gur Mantar',
  ...MORE_BANI_NAMES, // the other 74 banis BaniDB lists (src/paath/baniNames.ts)
};
export const baniName = (id: number) => ownBani('en', id) ?? BANI_NAMES[id] ?? `Bani ${id}`; // the owner's name first (dashboard, App words)
// BaniDB's ASCII transliteration ("baa(n)Te", "ana(n)dh saahib || 1 ||") as plain reading text for a title or a search
// result: "(n)" (tippi or bindi) is written n, the capitals BaniDB uses for some sounds (T, D, N, R, O) become small
// letters, "^" goes, and the verse marks (|| and ॥, with the numbers between them, also chained as "|| 4 || 1 ||") go,
// with a comma or semicolon left hanging before them. Sentence case. Only for titles and result rows: the reader's own
// transliteration line keeps BaniDB's spelling, which is there to help pronounce, and Gurmukhi is never passed here.
const MARK = '[|॥।]';
const VERSE_MARKS = new RegExp(`${MARK}(?:[\\s0-9०-९੦-੯]*${MARK})*`, 'g');
export function plainRoman(raw: unknown): string {
  const s = String(raw ?? '').replace(/\(n\)/gi, 'n').replace(/\^/g, '')
    .replace(VERSE_MARKS, ' ').replace(/\s+([,;:])/g, '$1').replace(/\s+/g, ' ').trim().replace(/[\s,;:]+$/, '').toLowerCase();
  return s ? s[0].toUpperCase() + s.slice(1) : '';
}
// The same, with every word capitalised: for a name ("Baante").
export const plainTitle = (raw: unknown) => plainRoman(raw).replace(/(^|\s)(\p{Ll})/gu, (_, a: string, c: string) => a + c.toUpperCase());

// The name a list or header shows: ours where there is one (every bani BaniDB lists has one). BaniDB's spelling
// ("aradhaas", "ana(n)dh saahib") is for typing, not a title; for an id we do not know it is shown as plain words.
export const baniTitle = (id: number, translit: string) => ownBani('en', id) ?? BANI_NAMES[id] ?? plainTitle(translit);

// The header of the bani reader (app/bani/[id].tsx): the bani's own name, else the title the link gave (the first, if the
// link gave it twice). Gutkas and some saved links open a bani with no title, and the header said only "Bani".
export function readerTitle(param: unknown, id: unknown): string {
  const given = Array.isArray(param) ? param[0] : param;
  const n = Number(Array.isArray(id) ? id[0] : id);
  const own = ownBani('en', n);
  if (own) return own; // a link made before the owner changed the name still says the old one
  // The bani's own name before the link's: /bani/23?title=Anand Sahib was headed Anand Sahib over the text of Sohila.
  if (Number.isInteger(n) && n > 0 && BANI_NAMES[n]) return BANI_NAMES[n];
  return typeof given === 'string' && given.trim() ? given.trim() : 'Bani';
}

// ---------- languages ----------
export type Lang = 'pa' | 'en' | 'hi';
export const LANGS: Lang[] = ['pa', 'en', 'hi'];
export const isLang = (v: unknown): v is Lang => v === 'pa' || v === 'en' || v === 'hi';
export const LANG_NAMES: Record<Lang, string> = { pa: 'ਪੰਜਾਬੀ', en: 'English', hi: 'हिन्दी' };

// Labels in Punjabi, English and Hindi (the Punjabi and Hindi ones are marked needs review in docs/PAATH-AUDIO.md).
export const TEXT = {
  // Needs a native-speaker check (Punjabi and Hindi): shown on a bani page that has no recording yet (feat_bani_audio_fix).
  baniNoAudioYet: { pa: 'ਇਸ ਬਾਣੀ ਦਾ ਆਡੀਓ ਅਜੇ ਸ਼ਾਮਲ ਨਹੀਂ ਕੀਤਾ ਗਿਆ। "ਸਕ੍ਰੋਲ" ਨਾਲ ਪੜ੍ਹ ਸਕਦੇ ਹੋ।', en: 'Audio for this bani is not added yet. You can still read it with auto-scroll.', hi: 'इस बाणी का ऑडियो अभी जोड़ा नहीं गया है। आप "स्क्रोल" के साथ पढ़ सकते हैं।' },
  listen: { pa: 'ਸੁਣੋ', en: 'Listen', hi: 'सुनें' },
  // The same words the older "no official recording" line used for Library recordings.
  // Needs a native-speaker check (Punjabi and Hindi): the reciter picker of Paath audio and a bani's folder.
  byReciter: { pa: 'ਰਾਗੀ ਜਾਂ ਪਾਠੀ ਅਨੁਸਾਰ', en: 'By ragi or reciter', hi: 'रागी या पाठी अनुसार' },
  chooseReciter: { pa: 'ਰਾਗੀ ਜਾਂ ਪਾਠੀ ਚੁਣੋ', en: 'Choose a ragi or reciter', hi: 'रागी या पाठी चुनें' },
  allReciters: { pa: 'ਸਾਰੇ', en: 'All', hi: 'सभी' },
  notHereYet: { pa: 'ਅਜੇ ਇੱਥੇ ਨਹੀਂ', en: 'Not here yet', hi: 'अभी यहाँ नहीं' },
  libraryRecordings: { pa: 'ਲਾਇਬ੍ਰੇਰੀ ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ', en: 'Library recordings', hi: 'लाइब्रेरी की रिकॉर्डिंग' },
  listenTitle: { pa: 'ਪਾਠ ਸੁਣੋ', en: 'Listen to the paath', hi: 'पाठ सुनें' },
  opensOfficial: { pa: 'ਅਧਿਕਾਰਤ ਪਲੇਅਰ ਵਿੱਚ ਖੁੱਲ੍ਹਦਾ ਹੈ', en: 'Opens in the official player', hi: 'आधिकारिक प्लेयर में खुलता है' },
  follow: { pa: 'ਨਾਲ ਪੜ੍ਹੋ', en: 'Follow along', hi: 'साथ पढ़ें' },
  start: { pa: 'ਸ਼ੁਰੂ', en: 'Start', hi: 'शुरू' },
  pause: { pa: 'ਰੋਕੋ', en: 'Pause', hi: 'रोकें' },
  resume: { pa: 'ਜਾਰੀ ਰੱਖੋ', en: 'Resume', hi: 'जारी रखें' },
  restart: { pa: 'ਮੁੜ ਸ਼ੁਰੂ', en: 'From the start', hi: 'फिर से शुरू' },
  slower: { pa: 'ਹੌਲੀ', en: 'Slower', hi: 'धीमा' },
  faster: { pa: 'ਤੇਜ਼', en: 'Faster', hi: 'तेज़' },
  wpm: { pa: 'ਸ਼ਬਦ ਪ੍ਰਤੀ ਮਿੰਟ', en: 'words a minute', hi: 'शब्द प्रति मिनट' },
  pace: { pa: 'ਪੜ੍ਹਨ ਦੀ ਰਫ਼ਤਾਰ, ਆਡੀਓ ਨਾਲ ਜੁੜੀ ਨਹੀਂ', en: 'Reading pace, not linked to any audio', hi: 'पढ़ने की गति, किसी ऑडियो से जुड़ी नहीं' },
  timed: { pa: 'ਇਸ ਰਿਕਾਰਡਿੰਗ ਦਾ ਸਮਾਂ', en: "This recording's timing", hi: 'इस रिकॉर्डिंग का समय' },
  timedHint: { pa: 'ਪਲੇਅਰ ਅਤੇ ਇਸਨੂੰ ਇੱਕੋ ਵੇਲੇ ਸ਼ੁਰੂ ਕਰੋ। ਇਹ ਆਡੀਓ ਨਾਲ ਜੁੜਿਆ ਨਹੀਂ।', en: 'Start this and the player at the same time. It is not linked to the audio.', hi: 'प्लेयर और इसे एक साथ शुरू करें। यह ऑडियो से जुड़ा नहीं है।' },
  byPace: { pa: 'ਮੇਰੀ ਰਫ਼ਤਾਰ', en: 'My pace', hi: 'मेरी गति' },
  wordSync: { pa: 'ਹੇਠਾਂ ਦਿੱਤੀ ਰਿਕਾਰਡਿੰਗ ਸ਼ਬਦ-ਸ਼ਬਦ ਨਾਲ ਚਲਦੀ ਹੈ।', en: 'The recording below lights the text word by word.', hi: 'नीचे दी गई रिकॉर्डिंग शब्द-दर-शब्द साथ चलती है।' },
  barAuto: { pa: 'ਸਕ੍ਰੋਲ', en: 'Auto-scroll', hi: 'स्क्रोल' },
  barStop: { pa: 'ਸਕ੍ਰੋਲ ਰੋਕੋ', en: 'Stop scroll', hi: 'स्क्रोल रोकें' },
  barSize: { pa: 'ਆਕਾਰ', en: 'Text size', hi: 'आकार' }, // one short word under the T: the full words are the button's spoken name
  barSave: { pa: 'ਸੰਭਾਲੋ', en: 'Save', hi: 'सहेजें' },
  barSaved: { pa: 'ਸੰਭਾਲਿਆ', en: 'Saved', hi: 'सहेजा' },
  paathAudio: { pa: 'ਪਾਠ ਆਡੀਓ', en: 'Paath audio', hi: 'पाठ ऑडियो' },
  read: { pa: 'ਪੜ੍ਹੋ', en: 'Read', hi: 'पढ़ें' },
  recordings: { pa: 'ਰਿਕਾਰਡਿੰਗਾਂ', en: 'recordings', hi: 'रिकॉर्डिंग' },
  empty: { pa: 'ਅਜੇ ਕੋਈ ਪ੍ਰਵਾਨਿਤ ਰਿਕਾਰਡਿੰਗ ਨਹੀਂ। ਹਰ ਬਾਣੀ ਵਿੱਚ ਨਾਲ ਪੜ੍ਹੋ ਮਿਲਦਾ ਹੈ।', en: 'No approved recordings yet. Follow along works in every bani.', hi: 'अभी कोई स्वीकृत रिकॉर्डिंग नहीं। हर बाणी में साथ पढ़ें उपलब्ध है।' },
  // Needs a native-speaker check (Punjabi and Hindi): while the Library's recordings load, or when they could not be loaded.
  loadingRecordings: { pa: 'ਰਿਕਾਰਡਿੰਗਾਂ ਲੋਡ ਹੋ ਰਹੀਆਂ ਹਨ…', en: 'Loading the recordings…', hi: 'रिकॉर्डिंग लोड हो रही हैं…' },
  loadFailed: { pa: 'ਰਿਕਾਰਡਿੰਗਾਂ ਲੋਡ ਨਹੀਂ ਹੋ ਸਕੀਆਂ', en: "Couldn't load the recordings", hi: 'रिकॉर्डिंग लोड नहीं हो सकीं' },
  loadFailedBody: { pa: 'ਸਰਵਰ ਨੇ ਠੀਕ ਜਵਾਬ ਨਹੀਂ ਦਿੱਤਾ। ਥੋੜ੍ਹੀ ਦੇਰ ਬਾਅਦ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।', en: "The server didn't answer properly. Try again in a moment.", hi: 'सर्वर ने ठीक से जवाब नहीं दिया। थोड़ी देर बाद फिर से कोशिश करें।' },
  offlineTitle: { pa: 'ਇੰਟਰਨੈੱਟ ਨਾਲ ਨਹੀਂ ਜੁੜਿਆ', en: 'No internet connection', hi: 'इंटरनेट कनेक्शन नहीं है' },
  offlineBody: { pa: 'ਸਾਰੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਵੇਖਣ ਲਈ ਇੰਟਰਨੈੱਟ ਨਾਲ ਜੁੜੋ। ਆਫ਼ਲਾਈਨ ਲਈ ਸੰਭਾਲੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਇੱਥੇ ਦਿਖਦੀਆਂ ਅਤੇ ਚਲਦੀਆਂ ਹਨ।', en: 'Connect to see every recording. Recordings saved for offline are shown here and still play.', hi: 'सभी रिकॉर्डिंग देखने के लिए इंटरनेट से जुड़ें। ऑफ़लाइन के लिए सहेजी गई रिकॉर्डिंग यहाँ दिखती हैं और चलती हैं।' },
  offlineWebBody: { pa: 'ਰਿਕਾਰਡਿੰਗਾਂ ਵੇਖਣ ਅਤੇ ਸੁਣਨ ਲਈ ਇੰਟਰਨੈੱਟ ਨਾਲ ਜੁੜੋ।', en: 'Connect to see and hear the recordings.', hi: 'रिकॉर्डिंग देखने और सुनने के लिए इंटरनेट से जुड़ें।' }, // the website keeps no recordings
  tryAgain: { pa: 'ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ', en: 'Try again', hi: 'फिर से कोशिश करें' },
  linksOnly: { pa: 'ਸਿਰਫ਼ ਲਿੰਕ: ਆਡੀਓ ਮਾਲਕ ਦੀ ਆਪਣੀ ਸਾਈਟ ਤੋਂ ਚਲਦਾ ਹੈ।', en: "Links only: the audio plays on its owner's own site.", hi: 'केवल लिंक: ऑडियो उसके मालिक की अपनी साइट से चलता है।' },
  // NATIVE CHECK (job 74): the Punjabi and Hindi of the lines below are not yet read by a native speaker.
  barOptions: { pa: 'ਪੜ੍ਹਨ ਦੀਆਂ ਚੋਣਾਂ', en: 'Reading options', hi: 'पढ़ने के विकल्प' },
  vyakhya: { pa: 'ਵਿਆਖਿਆ', en: 'Vyakhya', hi: 'व्याख्या' },
  meaningPa: { pa: 'ਪੰਜਾਬੀ', en: 'Punjabi', hi: 'पंजाबी' },
  meaningEn: { pa: 'ਅੰਗਰੇਜ਼ੀ', en: 'English', hi: 'अंग्रेज़ी' },
  meaningHi: { pa: 'ਹਿੰਦੀ', en: 'Hindi', hi: 'हिन्दी' },
  rowGurmukhi: { pa: 'ਗੁਰਮੁਖੀ', en: 'Gurmukhi', hi: 'गुरमुखी' },
  rowDevanagari: { pa: 'ਹਿੰਦੀ ਸ਼ਬਦ', en: 'Hindi words', hi: 'हिन्दी शब्द' },
  rowRoman: { pa: 'ਅੰਗਰੇਜ਼ੀ ਅੱਖਰ', en: 'English letters', hi: 'अंग्रेज़ी अक्षर' },
  rowPa: { pa: 'ਪੰਜਾਬੀ ਅਰਥ', en: 'Punjabi meaning', hi: 'पंजाबी अर्थ' },
  rowEn: { pa: 'ਅੰਗਰੇਜ਼ੀ ਅਰਥ', en: 'English meaning', hi: 'अंग्रेज़ी अर्थ' },
  rowHi: { pa: 'ਹਿੰਦੀ ਅਰਥ', en: 'Hindi meaning', hi: 'हिन्दी अर्थ' },
} as const;
export type TextKey = keyof typeof TEXT;
export const tr = (k: TextKey, lang: Lang) => TEXT[k][lang];

export const FOLDER_NAMES: Record<FolderId, Record<Lang, string>> = {
  nitnem: { pa: 'ਨਿਤਨੇਮ', en: 'Nitnem', hi: 'नितनेम' },
  sukhmani: { pa: 'ਸੁਖਮਨੀ ਸਾਹਿਬ', en: 'Sukhmani Sahib', hi: 'सुखमनी साहिब' },
  dasam: { pa: 'ਦਸਮ ਬਾਣੀ', en: 'Dasam Bani', hi: 'दसम बाणी' },
  vaaran: { pa: 'ਵਾਰਾਂ', en: 'Vaaran', hi: 'वारां' },
  baarahmaha: { pa: 'ਬਾਰਹ ਮਾਹਾ', en: 'Baarah Maha', hi: 'बारह माहा' },
  other: { pa: 'ਹੋਰ ਬਾਣੀਆਂ', en: 'Other banis', hi: 'अन्य बाणियाँ' },
  saloks: { pa: 'ਸਲੋਕ', en: 'Saloks', hi: 'सलोक' },
  raags: { pa: 'ਰਾਗਾਂ ਅਨੁਸਾਰ ਬਾਣੀਆਂ', en: 'Banis by raag', hi: 'रागों अनुसार बाणियाँ' },
  savaiye: { pa: 'ਸਵੱਯੇ', en: 'Savaiye', hi: 'सवैये' },
};

// ---------- items from the server ----------
export type PaathItem = { id: string; baniId: number; title: string; artist: string; language: Lang; url: string; credit: string; lineTimes: number[] };
const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const isHttps = (u: string) => /^https:\/\/[^\s]+$/i.test(u);

// What the server sends (backend/paathaudio.js publicView) -> rows the app can show. Anything odd is left out, so a
// damaged cache or a bad row never breaks the bani screen. The server already sends approved rows only.
export function cleanItems(raw: unknown): PaathItem[] {
  return (Array.isArray(raw) ? raw : []).flatMap((r: any) => {
    const baniId = Number(r?.baniId);
    const url = str(r?.url), title = str(r?.title);
    if (!Number.isInteger(baniId) || baniId < 1 || !isHttps(url) || !title) return [];
    if (r?.permission != null && r.permission !== 'approved') return [];
    const times = Array.isArray(r?.lineTimes) ? r.lineTimes.filter((t: unknown) => typeof t === 'number' && Number.isFinite(t) && t >= 0) : [];
    const ascending = times.every((t: number, i: number) => i === 0 || t > times[i - 1]);
    return [{ id: str(r?.id) || `${baniId}:${url}`, baniId, title, artist: str(r?.artist), language: isLang(r?.language) ? r.language : 'pa',
      url, credit: str(r?.credit), lineTimes: ascending ? times : [] }];
  });
}
export const itemsFor = (items: PaathItem[], baniId: number) => items.filter((x) => x.baniId === baniId);

export type FolderGroup = { id: FolderId; banis: { baniId: number; items: PaathItem[] }[] };
// The Paath audio screen: folders in the sources' order, banis in Nitnem order or BaniDB's id order, recordings in the
// dashboard's own order (it can reorder them).
// `also`: banis that only have Library recordings; they get a place with no official rows.
export function groupByFolder(items: PaathItem[], also: number[] = []): FolderGroup[] {
  const byBani = new Map<number, PaathItem[]>(also.map((id) => [id, []]));
  for (const x of items) { if (!byBani.has(x.baniId)) byBani.set(x.baniId, []); byBani.get(x.baniId)!.push(x); }
  const rank = (id: number) => (NITNEM_IDS.includes(id) ? NITNEM_IDS.indexOf(id) - 1000 : id);
  const ids = [...byBani.keys()].sort((a, b) => rank(a) - rank(b));
  const groups = new Map<FolderId, FolderGroup>();
  for (const id of ids) {
    const f = folderOf(id);
    if (!groups.has(f)) groups.set(f, { id: f, banis: [] });
    groups.get(f)!.banis.push({ baniId: id, items: byBani.get(id)! });
  }
  const rest = [...groups.keys()].filter((f) => !FIXED_ORDER.includes(f)).sort((a, b) => groups.get(a)!.banis[0].baniId - groups.get(b)!.banis[0].baniId);
  return [...FIXED_ORDER, ...rest].filter((f) => groups.has(f)).map((f) => groups.get(f)!);
}

// ---------- one folder per bani (feat_bani_folders) ----------
// Every bani is its own folder, even with one reciter. The folder holds every version, grouped by reciter. The seven
// Nitnem banis always have a folder (with a note while empty); any other bani gets one once it has a recording.
export type Reciter = { name: string; versions: PaathItem[] };
export type BaniFolder = { baniId: number; folder: FolderId; reciters: Reciter[]; count: number };
const reciterKey = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
// `library`: how many Library recordings each bani has, counted with the official ones.
export function baniFolders(items: PaathItem[], library: Record<number, number> = {}): BaniFolder[] {
  const byBani = new Map<number, PaathItem[]>([...NITNEM_IDS, ...Object.keys(library).map(Number)].map((id) => [id, []]));
  for (const x of items) { if (!byBani.has(x.baniId)) byBani.set(x.baniId, []); byBani.get(x.baniId)!.push(x); }
  const rank = (id: number) => (NITNEM_IDS.includes(id) ? NITNEM_IDS.indexOf(id) - 1000 : id);
  const folderRank = (f: FolderId) => { const i = FIXED_ORDER.indexOf(f); return i < 0 ? FIXED_ORDER.length : i; };
  return [...byBani.keys()].map((baniId) => {
    const reciters: Reciter[] = [];
    for (const x of byBani.get(baniId)!) {
      const name = x.artist || 'Unknown reciter';
      const hit = reciters.find((r) => reciterKey(r.name) === reciterKey(name));
      if (hit) hit.versions.push(x); else reciters.push({ name, versions: [x] });
    }
    return { baniId, folder: folderOf(baniId), reciters, count: byBani.get(baniId)!.length + (library[baniId] ?? 0) };
  }).sort((a, b) => folderRank(a.folder) - folderRank(b.folder) || rank(a.baniId) - rank(b.baniId));
}
// The tiles the Paath audio screen shows: every folder once the Library's recordings are in (an empty Nitnem bani says
// "0 recordings" truthfully then), and while they load or could not be loaded only the folders that already have one,
// so no tile says "0 recordings" for a bani whose recordings simply have not arrived.
export const shownFolders = (folders: BaniFolder[], settled: boolean) => (settled ? folders : folders.filter((f) => f.count > 0));
export const folderFor = (items: PaathItem[], baniId: number, library?: Record<number, number>): BaniFolder | null => baniFolders(items, library).find((f) => f.baniId === baniId) ?? null;
export const versionsText = (n: number, lang: Lang) => (lang === 'pa' ? (n === 1 ? '1 ਰਿਕਾਰਡਿੰਗ' : `${n} ਰਿਕਾਰਡਿੰਗਾਂ`) : lang === 'hi' ? `${n} रिकॉर्डिंग` : `${n} ${n === 1 ? 'recording' : 'recordings'}`);

// "7 parts" on a ragi's drop-down, and "Part 3" on its rows. Punjabi and Hindi need a native-speaker check.
export const partsText = (n: number, lang: Lang) => (lang === 'pa' ? `${n} ਭਾਗ` : lang === 'hi' ? `${n} भाग` : `${n} parts`);
export const partText = (n: number, lang: Lang) => `${lang === 'pa' ? 'ਭਾਗ' : lang === 'hi' ? 'भाग' : 'Part'} ${n}`;

// ---------- by reciter ----------
// The Library's recordings of banis, by who reads or sings them: one entry a person, with his recordings of each bani. The
// ones with the most Nitnem banis come first, then by name; recordings that name nobody are left out of this list (they
// stay in each bani's own folder). `banis` holds the Nitnem banis in daily order, then the others by id.
export type ReciterSet<T> = { key: string; name: string; nitnem: number; banis: { baniId: number; tracks: T[] }[] };
export function reciterSets<T extends { artist: string }>(library: Record<number, T[]>): ReciterSet<T>[] {
  const by = new Map<string, { name: string; banis: Map<number, T[]> }>();
  for (const [id, tracks] of Object.entries(library)) {
    for (const x of tracks) {
      const p = parseName(x.artist);
      if (p.unknown) continue;
      const key = `${p.key}|${p.placeKey}` === '|' ? reciterKey(x.artist) : `${p.key}|${p.placeKey}`; // "Bhai X" and "X" are one person
      const r = by.get(key) ?? { name: x.artist, banis: new Map<number, T[]>() };
      r.banis.set(Number(id), [...(r.banis.get(Number(id)) ?? []), x]);
      by.set(key, r);
    }
  }
  const rank = (id: number) => (NITNEM_IDS.includes(id) ? NITNEM_IDS.indexOf(id) - 1000 : id);
  return [...by.entries()].map(([key, r]) => ({
    key, name: r.name, nitnem: NITNEM_IDS.filter((id) => r.banis.has(id)).length,
    banis: [...r.banis.entries()].sort((a, b) => rank(a[0]) - rank(b[0])).map(([baniId, tracks]) => ({ baniId, tracks })),
  })).sort((a, b) => b.nitnem - a.nitnem || a.name.localeCompare(b.name));
}
// The Nitnem banis a reciter has no recording of here, in daily order: said plainly under his list.
export const missingNitnem = (set: ReciterSet<unknown>): number[] => (set.nitnem ? NITNEM_IDS.filter((id) => !set.banis.some((b) => b.baniId === id)) : []);
// "Nitnem 5/7" beside a reciter's name: he has five of the seven banis here. Short, or it cuts the name off on a phone.
export const nitnemCount = (n: number, lang: Lang) => (lang === 'pa' ? `ਨਿਤਨੇਮ ${n}/7` : lang === 'hi' ? `नितनेम ${n}/7` : `Nitnem ${n}/7`);

// ---------- my Nitnem (feat_my_nitnem) ----------
// The person's own daily list: any bani, by any reciter, one chosen recording per entry. Kept on the phone as ids only
// (the recording's id and bani id); names and links come from the approved list each time, so a recording that is
// later withdrawn simply drops out of the list.
export type MyNitnemEntry = { baniId: number; itemId: string };
export const MY_NITNEM_MAX = 60;
export function cleanMyNitnem(raw: unknown): MyNitnemEntry[] {
  const seen = new Set<string>();
  const out: MyNitnemEntry[] = [];
  for (const r of Array.isArray(raw) ? raw : []) {
    const baniId = Number((r as any)?.baniId); const itemId = str((r as any)?.itemId);
    if (!Number.isInteger(baniId) || baniId <= 0 || !itemId || seen.has(itemId)) continue;
    seen.add(itemId); out.push({ baniId, itemId });
    if (out.length >= MY_NITNEM_MAX) break;
  }
  return out;
}
export const inMyNitnem = (list: MyNitnemEntry[], itemId: string) => list.some((e) => e.itemId === itemId);
export const addToMyNitnem = (list: MyNitnemEntry[], item: Pick<PaathItem, 'id' | 'baniId'>): MyNitnemEntry[] =>
  inMyNitnem(list, item.id) ? list : cleanMyNitnem([...list, { baniId: item.baniId, itemId: item.id }]);
export const removeFromMyNitnem = (list: MyNitnemEntry[], itemId: string): MyNitnemEntry[] => list.filter((e) => e.itemId !== itemId);
// The list as the screen shows it: one block per bani in the order the person added the bani, each with the chosen
// reciters (grouped, same reciter spelled alike counts once). Entries whose recording is no longer approved are left out.
export type MyNitnemBani = { baniId: number; reciters: Reciter[] };
export function myNitnemView(list: MyNitnemEntry[], items: PaathItem[]): MyNitnemBani[] {
  const byId = new Map(items.map((x) => [x.id, x]));
  const out: MyNitnemBani[] = [];
  for (const e of list) {
    const x = byId.get(e.itemId);
    if (!x) continue;
    let b = out.find((o) => o.baniId === x.baniId);
    if (!b) { b = { baniId: x.baniId, reciters: [] }; out.push(b); }
    const name = x.artist || 'Unknown reciter';
    const hit = b.reciters.find((r) => reciterKey(r.name) === reciterKey(name));
    if (hit) hit.versions.push(x); else b.reciters.push({ name, versions: [x] });
  }
  return out;
}
// The Library's recordings in the person's list (by id, in their order): from the banis' recordings already loaded, else from
// what was asked for one by one. `ask`: the ids still to ask for; null in the list: not there (yet, or no longer).
export function mineFrom<T extends { id: string }>(ids: readonly string[], library: Record<number, T[]>, asked: Record<string, T | null>): { tracks: (T | null)[]; ask: string[] } {
  const byId = new Map(Object.values(library).flat().map((x) => [x.id, x]));
  return { tracks: ids.map((id) => byId.get(id) ?? asked[id] ?? null), ask: ids.filter((id) => !byId.has(id) && !(id in asked)) };
}
export const MY_TEXT = {
  add: { pa: 'ਮੇਰੀਆਂ ਨਿਤਨੇਮ ਰਿਕਾਰਡਿੰਗਾਂ ਵਿੱਚ ਜੋੜੋ', en: 'Add to my Nitnem recordings', hi: 'मेरी नितनेम रिकॉर्डिंग में जोड़ें' },
  remove: { pa: 'ਮੇਰੀਆਂ ਨਿਤਨੇਮ ਰਿਕਾਰਡਿੰਗਾਂ ਵਿੱਚੋਂ ਹਟਾਓ', en: 'Remove from my Nitnem recordings', hi: 'मेरी नितनेम रिकॉर्डिंग से हटाएं' },
  title: { pa: 'ਮੇਰੀਆਂ ਨਿਤਨੇਮ ਰਿਕਾਰਡਿੰਗਾਂ', en: 'My Nitnem recordings', hi: 'मेरी नितनेम रिकॉर्डिंग' },
  empty: { pa: 'ਅਜੇ ਕੁਝ ਨਹੀਂ ਜੋੜਿਆ। ਕਿਸੇ ਬਾਣੀ ਦੇ ਫੋਲਡਰ ਵਿੱਚ ਕੋਈ ਰਿਕਾਰਡਿੰਗ ਚਲਾਓ, ਫਿਰ ਉਸ ਦੇ ਹੇਠਾਂ "ਮੇਰੀਆਂ ਨਿਤਨੇਮ ਰਿਕਾਰਡਿੰਗਾਂ ਵਿੱਚ ਜੋੜੋ" ਦਬਾਓ।', en: 'Nothing added yet. Play a recording in any bani folder, then press "Add to my Nitnem recordings" under it.', hi: 'अभी कुछ नहीं जोड़ा। किसी बाणी के फोल्डर में कोई रिकॉर्डिंग चलाएँ, फिर उसके नीचे "मेरी नितनेम रिकॉर्डिंग में जोड़ें" दबाएँ।' },
} as const;

// A YouTube video link -> its video id (same rule as youtubeEmbed in backend/adminplay.js), else ''.
export function youtubeId(url: string): string {
  const m = /^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:[^#\s]*&)?v=|live\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})(?:[?&#][^\s]*)?$/.exec(str(url));
  return m ? m[1] : '';
}
// Who reads. Where it comes from is on the Credits page (owner, 29 Dec 2026).
export const creditLine = (x: { artist: string; credit: string; url: string }): string => x.artist;

// ---------- karaoke ----------
export type Mode = 'wordsync' | 'timed' | 'follow';
// Line times can be used only when they give one start for each line of the text in the reader.
export const timesFit = (times: number[], lines: number) => lines > 0 && times.length === lines;
export function karaokeMode(wordSync: boolean, timed: PaathItem | null, lines: number): Mode {
  if (wordSync) return 'wordsync';
  if (timed && timesFit(timed.lineTimes, lines)) return 'timed';
  return 'follow';
}

export const MIN_WPM = 20, MAX_WPM = 150, WPM_STEP = 10, DEFAULT_WPM = 60;
export const clampWpm = (n: number) => (Number.isFinite(n) ? Math.min(MAX_WPM, Math.max(MIN_WPM, Math.round(n / WPM_STEP) * WPM_STEP)) : DEFAULT_WPM);
export const MIN_LINE_MS = 1500;
// Words in a line, leaving out verse numbers and the ॥ । marks.
export const wordCount = (line: string) => String(line || '').split(/\s+/).filter((w) => w && !/^[॥।੦-੯\d]+$/.test(w)).length;
export const lineMs = (line: string, wpm: number) => Math.max(MIN_LINE_MS, Math.round((Math.max(1, wordCount(line)) * 60000) / clampWpm(wpm)));

// When each line starts, in ms from the start: by reading pace, or from the recording's own line times (seconds).
export function paceSchedule(lines: string[], wpm: number): number[] {
  const out: number[] = [];
  let at = 0;
  for (const l of lines) { out.push(at); at += lineMs(l, wpm); }
  return out;
}
export const timedSchedule = (times: number[]) => times.map((t) => Math.round(t * 1000));
// The end of the last line: pace adds that line's length; timed holds it for MIN_LINE_MS * 2.
export function totalMs(schedule: number[], lines: string[], wpm: number, timed: boolean): number {
  if (!schedule.length) return 0;
  const last = schedule.length - 1;
  return schedule[last] + (timed ? MIN_LINE_MS * 2 : lineMs(lines[last] ?? '', wpm));
}
// The line lit at `ms` (binary search), or -1 before the first starts.
export function lineAt(schedule: number[], ms: number): number {
  let lo = 0, hi = schedule.length - 1, k = -1;
  while (lo <= hi) { const mid = (lo + hi) >> 1; if (schedule[mid] <= ms) { k = mid; lo = mid + 1; } else hi = mid - 1; }
  return k;
}
// A speed change keeps the same line lit: the clock moves to that line's start in the new schedule.
export function rescale(oldSchedule: number[], newSchedule: number[], ms: number): number {
  const i = lineAt(oldSchedule, ms);
  if (i < 0) return 0;
  const into = Math.max(0, ms - oldSchedule[i]);
  const oldLen = (oldSchedule[i + 1] ?? oldSchedule[i] + MIN_LINE_MS) - oldSchedule[i];
  const newLen = (newSchedule[i + 1] ?? newSchedule[i] + MIN_LINE_MS) - newSchedule[i];
  return newSchedule[i] + Math.round((into / Math.max(1, oldLen)) * newLen);
}
