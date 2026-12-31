// The Hukamnama page's day, recordings and earlier days (feat_daily_hukamnama, off by default): pure helpers, no React Native imports, so
// `npm run test:daily-hukamnama` runs them under plain Node.
//
// The server (backend/dailyhukamnama.js) keeps one record per date: the text from BaniDB (Gurmukhi, transliteration,
// English, Punjabi, Hindi), the Ang, and the Hukamnama Audio and Katha Audio links read from the SGPC page. The app
// plays SGPC's own link (never a copy) with SGPC named, and shows the text alone when it fails. Lines light in time
// when the day has line timings graded A or B (made on the owner's PC); otherwise Follow along at a reading pace.

import { isHukamHeading } from '../names/logic.ts';
import { networkOrSaved } from '../offline/load.ts';
import { dateIn, type Parts } from '../chrome/dates.ts';

export type Lang = 'pa' | 'en' | 'hi';
export const LANGS: Lang[] = ['pa', 'en', 'hi'];
export const isLang = (v: unknown): v is Lang => v === 'pa' || v === 'en' || v === 'hi';
export const LANG_NAMES: Record<Lang, string> = { pa: 'ਪੰਜਾਬੀ', en: 'English', hi: 'हिंदी' };

// Screen words in Punjabi, English and Hindi (the Punjabi and Hindi ones are marked needs review in docs/DAILY-HUKAMNAMA.md).
export const TEXT = {
  title: { pa: 'ਅੱਜ ਦਾ ਹੁਕਮਨਾਮਾ', en: "Today's Hukamnama", hi: 'आज का हुकमनामा' },
  place: { pa: 'ਸੱਚਖੰਡ ਸ੍ਰੀ ਹਰਿਮੰਦਰ ਸਾਹਿਬ, ਸ੍ਰੀ ਅੰਮ੍ਰਿਤਸਰ', en: 'Sachkhand Sri Harmandir Sahib, Sri Amritsar', hi: 'सचखंड श्री हरिमंदर साहिब, श्री अमृतसर' },
  ang: { pa: 'ਅੰਗ', en: 'Ang', hi: 'अंग' },
  play: { pa: 'ਸੁਣੋ', en: 'Listen', hi: 'सुनें' },
  pause: { pa: 'ਰੋਕੋ', en: 'Pause', hi: 'रोकें' },
  katha: { pa: 'ਕਥਾ', en: 'Katha', hi: 'कथा' },
  loadingAudio: { pa: 'ਆਡੀਓ ਆ ਰਿਹਾ ਹੈ…', en: 'Loading the audio…', hi: 'ऑडियो आ रहा है…' },
  audioFailed: { pa: 'ਆਡੀਓ ਨਹੀਂ ਚੱਲਿਆ। ਪਾਠ ਹੇਠਾਂ ਹੈ।', en: 'The audio could not play. The text is below.', hi: 'ऑडियो नहीं चला। पाठ नीचे है।' },
  noAudio: { pa: 'ਇਸ ਦਿਨ ਦੀ ਰਿਕਾਰਡਿੰਗ ਅਜੇ ਨਹੀਂ ਹੈ।', en: 'There is no recording for this day yet.', hi: 'इस दिन की रिकॉर्डिंग अभी नहीं है।' },
  // DRAFT, native check needed (24 Dec 2026): shown in place of Katha until its file is there (src/dailyhukamnama/audioReady.ts).
  kathaLater: { pa: 'ਅੱਜ ਦੀ ਕਥਾ ਆਮ ਤੌਰ ’ਤੇ ਬਾਅਦ ਵਿੱਚ ਆਉਂਦੀ ਹੈ।', en: 'Today’s katha usually comes later.', hi: 'आज की कथा आम तौर पर बाद में आती है।' },
  kathaMissing: { pa: 'ਇਸ ਦਿਨ ਦੀ ਕਥਾ ਨਹੀਂ ਮਿਲੀ।', en: 'The katha of this day was not found.', hi: 'इस दिन की कथा नहीं मिली।' },
  credit: { pa: 'ਆਡੀਓ: ਸ਼੍ਰੋਮਣੀ ਕਮੇਟੀ (SGPC), ਸ੍ਰੀ ਹਰਿਮੰਦਰ ਸਾਹਿਬ', en: 'Audio: SGPC, Sri Harmandir Sahib', hi: 'ऑडियो: एसजीपीसी, श्री हरिमंदर साहिब' },
  openSgpc: { pa: 'SGPC ਦਾ ਪੰਨਾ ਖੋਲ੍ਹੋ', en: 'Open the SGPC page', hi: 'एसजीपीसी का पेज खोलें' },
  karaoke: { pa: 'ਆਡੀਓ ਨਾਲ ਪੰਕਤੀਆਂ ਜਗਦੀਆਂ ਹਨ', en: 'Lines light with the audio', hi: 'ऑडियो के साथ पंक्तियाँ जगती हैं' },
  follow: { pa: 'ਨਾਲ ਪੜ੍ਹੋ', en: 'Follow along', hi: 'साथ पढ़ें' },
  followHint: { pa: 'ਪੜ੍ਹਨ ਦੀ ਰਫ਼ਤਾਰ, ਆਡੀਓ ਨਾਲ ਜੁੜੀ ਨਹੀਂ', en: 'Reading pace, not linked to the audio', hi: 'पढ़ने की गति, ऑडियो से जुड़ी नहीं' },
  // DRAFT, native check needed (round 3, 21 Dec 2026): shown while the Hukamnama Audio plays without line timings.
  rough: { pa: 'ਪੰਕਤੀ ਆਡੀਓ ਦੇ ਨਾਲ ਚੱਲਦੀ ਹੈ (ਅੰਦਾਜ਼ਾ)', en: 'The line moves with the audio (an estimate)', hi: 'पंक्ति ऑडियो के साथ चलती है (अनुमान)' },
  roughHint: { pa: 'ਆਡੀਓ ਕਿੰਨੀ ਚੱਲੀ ਹੈ, ਉਸ ਤੋਂ ਅੰਦਾਜ਼ਾ; ਇੱਕ-ਦੋ ਪੰਕਤੀਆਂ ਦਾ ਫ਼ਰਕ ਹੋ ਸਕਦਾ ਹੈ', en: 'Worked out from how far the audio has played, so it can be a line or two out', hi: 'ऑडियो कितना चला है, उससे अनुमान; एक-दो पंक्तियों का फ़र्क हो सकता है' },
  stop: { pa: 'ਰੋਕੋ', en: 'Stop', hi: 'रोकें' },
  wpm: { pa: 'ਸ਼ਬਦ ਪ੍ਰਤੀ ਮਿੰਟ', en: 'words a minute', hi: 'शब्द प्रति मिनट' },
  archive: { pa: 'ਪਿਛਲੇ ਹੁਕਮਨਾਮੇ', en: 'Earlier Hukamnamas', hi: 'पिछले हुकमनामे' },
  today: { pa: 'ਅੱਜ', en: 'Today', hi: 'आज' },
  // DRAFT, native check needed (24 Dec 2026): the days the archive does not have.
  gapDay: { pa: '{from}: ਇਸ ਸੂਚੀ ਵਿੱਚ ਨਹੀਂ', en: '{from}: not in this list', hi: '{from}: इस सूची में नहीं' },
  gapDays: { pa: '{from} ਤੋਂ {to}: ਇਸ ਸੂਚੀ ਵਿੱਚ ਨਹੀਂ', en: '{from} to {to}: not in this list', hi: '{from} से {to}: इस सूची में नहीं' },
  backToToday: { pa: 'ਅੱਜ ਦੇ ਹੁਕਮਨਾਮੇ ਤੇ ਵਾਪਸ', en: "Back to today's", hi: 'आज के हुकमनामे पर वापस' },
  offline: { pa: 'ਆਫ਼ਲਾਈਨ: ਆਖ਼ਰੀ ਸੰਭਾਲਿਆ ਹੁਕਮਨਾਮਾ।', en: 'Offline: showing the last saved Hukamnama.', hi: 'ऑफ़लाइन: आख़िरी सहेजा हुकमनामा।' },
  notYet: { pa: 'ਅੱਜ ਦਾ ਹੁਕਮਨਾਮਾ ਅਜੇ ਨਹੀਂ ਆਇਆ। ਸਵੇਰੇ 6 ਵਜੇ (ਭਾਰਤ) ਤੋਂ ਬਾਅਦ ਦੇਖੋ।', en: "Today's Hukamnama is not here yet. Look again after 6 am India time.", hi: 'आज का हुकमनामा अभी नहीं आया। सुबह 6 बजे (भारत) के बाद देखें।' },
  retry: { pa: 'ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ', en: 'Try again', hi: 'फिर से कोशिश करें' },
  loadFailed: { pa: 'ਹੁਕਮਨਾਮਾ ਨਹੀਂ ਆਇਆ। ਇੰਟਰਨੈੱਟ ਦੇਖ ਕੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।', en: 'The Hukamnama could not load. Check the connection and try again.', hi: 'हुकमनामा नहीं आया। इंटरनेट देखकर फिर से कोशिश करें।' },
  // DRAFT, native check needed (job 214): shown when the Hukamnama on screen is from an earlier day.
  older: { pa: 'ਅੱਜ ਦਾ ਹੁਕਮਨਾਮਾ ਅਜੇ ਇੱਥੇ ਨਹੀਂ ਆਇਆ। ਇਹ ਉੱਪਰ ਲਿਖੀ ਤਾਰੀਖ਼ ਦਾ ਹੈ।', en: 'Today’s Hukamnama is not here yet. This one is from the date above.', hi: 'आज का हुकमनामा अभी यहाँ नहीं आया। यह ऊपर लिखी तारीख़ का है।' },
  // DRAFT, native check needed (job 122): the next four are new in the Duet states.
  bringing: { pa: 'ਹੁਕਮਨਾਮਾ ਲਿਆ ਰਹੇ ਹਾਂ…', en: 'Bringing the Hukamnama, one moment.', hi: 'हुकमनामा ला रहे हैं…' },
  yesterday: { pa: 'ਕੱਲ੍ਹ ਦਾ ਹੁਕਮਨਾਮਾ ਪੜ੍ਹੋ', en: "Read yesterday's Hukamnama", hi: 'कल का हुकमनामा पढ़ें' },
  // DRAFT, native check needed (24 Dec 2026, old-items): the button turns on the daily Hukamnama reminder at the time
  // saved in Settings. It used to say "when it arrives", but nothing watches for the Hukamnama arriving. {time} is HH:MM.
  remind: { pa: 'ਹਰ ਰੋਜ਼ {time} ਵਜੇ ਯਾਦ ਕਰਾਓ', en: 'Remind me every day at {time}', hi: 'हर दिन {time} बजे याद दिलाएँ' },
  remindOn: { pa: 'ਰੋਜ਼ ਦੀ ਯਾਦ-ਦਹਾਨੀ {time} ਵਜੇ ਚਾਲੂ ਹੈ।', en: 'The daily reminder is on, at {time}.', hi: 'रोज़ याद दिलाना {time} बजे चालू है।' },
  // DRAFT, native check needed (24 Dec 2026): the spoken labels of the buttons, for screen readers. {label}, {date} and {n} are filled in.
  hukamAudioLabel: { pa: '{label}: SGPC ਵੱਲੋਂ ਹੁਕਮਨਾਮੇ ਦੀ ਆਡੀਓ', en: '{label}: Hukamnama audio from SGPC', hi: '{label}: एसजीपीसी की ओर से हुकमनामे का ऑडियो' },
  kathaAudioLabel: { pa: '{label}: SGPC ਵੱਲੋਂ ਕਥਾ ਦੀ ਆਡੀਓ', en: '{label}: Katha audio from SGPC', hi: '{label}: एसजीपीसी की ओर से कथा का ऑडियो' },
  angLabel: { pa: 'ਅੰਗ {n}', en: 'Ang {n}', hi: 'अंग {n}' },
} as const;
export type TextKey = keyof typeof TEXT;
export const tr = (k: TextKey, lang: Lang, values?: Record<string, string | number>) => {
  const s: string = TEXT[k][lang];
  return values ? s.replace(/\{(\w+)\}/g, (m, key) => (key in values ? String(values[key]) : m)) : s;
};

// ---------- the day's record ----------
export type HukamLine = {
  id: number; ang: number | null; gurmukhi: string; heading: boolean;
  translit: string; translitHi: string; english: string; punjabi: string; hindi: string;
};
export type HukamDay = {
  date: string; ang: number | null; time: string | null; lines: HukamLine[];
  audio: { hukamnama: string | null; katha: string | null };
  credit: { text: string; audio: string; page: string };
  timings: unknown; // the raw kirtan-format timings (checked again by parseKirtanLines in src/library/kirtansync.ts)
};
export const SGPC_PAGE = 'https://hs.sgpc.net/index.php';
const DEFAULT_CREDIT = { text: 'Gurbani, transliteration and translations: BaniDB (api.banidb.com)', audio: 'Audio: SGPC, Sachkhand Sri Harmandir Sahib, Sri Amritsar (hs.sgpc.net)', page: SGPC_PAGE };
export const timingsId = (date: string) => `hukamnama-${date}`;

const str = (v: unknown, max = 4000) => (typeof v === 'string' ? v.normalize('NFC').trim().slice(0, max) : '');
const int = (v: unknown) => (typeof v === 'number' && Number.isInteger(v) ? v : null);
export const isDate = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v + 'T00:00:00Z'));
// The app plays only https links on SGPC's own site (the server checks this too).
export function isSgpcAudio(u: unknown): u is string {
  if (typeof u !== 'string' || !/^https:\/\/[^\s]+$/i.test(u) || u.length > 500) return false;
  const host = /^https:\/\/([^/?#:]+)/i.exec(u)?.[1]?.toLowerCase() ?? '';
  return host === 'sgpc.net' || host.endsWith('.sgpc.net');
}

// A heading line ("ਗੂਜਰੀ ਮਹਲਾ ੧ ॥", "ੴ ਸਤਿਗੁਰ ਪ੍ਰਸਾਦਿ ॥") is shown smaller; it has no meaning line of its own. BaniDB marks
// one in two ways: a bani's lines carry `header` (0 is Gurbani), and a Hukamnama's heading is the line for which Prof.
// Sahib Singh gives no Punjabi meaning (`meant` false) while the lines around it have theirs. A line with its own meaning
// is Gurbani, whatever words it holds; one short Gurbani line with ਘਰੁ or ਸਲੋਕ in it used to be shown as a heading.
// Where BaniDB leaves out a Gurbani line's meaning too, or the copy is older than these marks, the shape of the line
// decides (isHukamHeading: a line that opens as a raag, mahalla or salok title does, checked against BaniDB's own marks).
export { isHukamHeading as isHeading };
export function headingFrom(l: { gurmukhi: string; header?: number | null; meant?: boolean | null }): boolean {
  if (l.gurmukhi.startsWith('ੴ')) return true;
  if (typeof l.header === 'number') return l.header !== 0;
  return l.meant === true ? false : isHukamHeading(l.gurmukhi);
}

// The server's answer -> a day the screen can show, or null. Anything odd is dropped, so a damaged cache or a bad
// answer never breaks the screen.
export function cleanDay(raw: unknown): HukamDay | null {
  const r: any = raw && typeof raw === 'object' ? raw : null;
  if (!r || !isDate(r.date) || !Array.isArray(r.lines)) return null;
  const lines: HukamLine[] = r.lines.slice(0, 300).flatMap((l: any) => {
    const gurmukhi = str(l?.gurmukhi, 1000), id = int(l?.id);
    if (!gurmukhi || id == null) return [];
    const translitHi = str(l?.translitHi);
    return [{ id, ang: int(l?.ang), gurmukhi, heading: headingFrom({ gurmukhi, header: int(l?.header), meant: typeof l?.meant === 'boolean' ? l.meant : null }), translit: str(l?.translit), translitHi: /[ऀ-ॿ]/.test(translitHi) ? translitHi : '',
      english: str(l?.english), punjabi: str(l?.punjabi), hindi: str(l?.hindi) }];
  });
  if (!lines.length) return null;
  const ang = int(r.ang);
  const c = r.credit && typeof r.credit === 'object' ? r.credit : {};
  return {
    date: r.date, ang: ang && ang >= 1 && ang <= 1430 ? ang : null, time: typeof r.time === 'string' && /^\d{2}:\d{2}$/.test(r.time) ? r.time : null, lines,
    audio: { hukamnama: isSgpcAudio(r.audio?.hukamnama) ? r.audio.hukamnama : null, katha: isSgpcAudio(r.audio?.katha) ? r.audio.katha : null },
    credit: { text: str(c.text, 300) || DEFAULT_CREDIT.text, audio: str(c.audio, 300) || DEFAULT_CREDIT.audio, page: /^https:\/\//.test(str(c.page)) ? str(c.page) : SGPC_PAGE },
    timings: r.timings && typeof r.timings === 'object' ? r.timings : null,
  };
}

export type ArchiveItem = { date: string; ang: number | null; audio: boolean; katha: boolean; karaoke: '' | 'A' | 'B' };
export function cleanArchive(raw: unknown): ArchiveItem[] {
  const items = raw && typeof raw === 'object' && Array.isArray((raw as any).items) ? (raw as any).items : [];
  const seen = new Set<string>();
  return items.flatMap((x: any) => {
    if (!isDate(x?.date) || seen.has(x.date)) return [];
    seen.add(x.date);
    const ang = int(x.ang);
    return [{ date: x.date, ang: ang && ang >= 1 && ang <= 1430 ? ang : null, audio: x.audio === true, katha: x.katha === true, karaoke: x.karaoke === 'A' || x.karaoke === 'B' ? x.karaoke : '' }];
  }).sort((a: ArchiveItem, b: ArchiveItem) => (a.date < b.date ? 1 : -1));
}

// The page's title: today's Hukamnama by name, an earlier day by its date. Null means today's own title.
export const titleDate = (shown: string | null | undefined, now = new Date()): string | null => (shown && isStale(shown, now) ? shown : null);

// The archive with its holes said: the days between two saved ones that the server has no record of. A gap is told as
// "not saved", so 5 December does not look like the day before 23 December. Newest first; nothing before the oldest day.
export type ArchiveRow = { item: ArchiveItem } | { from: string; to: string; days: number };
export function archiveRows(items: ArchiveItem[], today = indiaDate()): ArchiveRow[] {
  const out: ArchiveRow[] = [];
  const gap = (from: string, to: string) => {
    const days = Math.round((Date.parse(to + 'T00:00:00Z') - Date.parse(from + 'T00:00:00Z')) / 86400000) + 1;
    if (days > 0) out.push({ from, to, days });
  };
  const next = (d: string) => new Date(Date.parse(d + 'T00:00:00Z') + 86400000).toISOString().slice(0, 10);
  items.forEach((item, i) => {
    // Above the newest saved day: up to yesterday, since today's may simply not be here yet.
    gap(next(item.date), previousDate(i ? items[i - 1].date : today));
    out.push({ item });
  });
  return out;
}

// What shows under each Gurmukhi line for the chosen language: a transliteration (English letters for English, Devanagari
// for Hindi; Punjabi readers have the Gurmukhi) and the meaning. A language BaniDB has no meaning for falls back to English.
export function aidsFor(l: HukamLine, lang: Lang): { translit: string; meaning: string; meaningLang: Lang } {
  if (l.heading) return { translit: '', meaning: '', meaningLang: lang };
  const own = lang === 'pa' ? l.punjabi : lang === 'hi' ? l.hindi : l.english;
  return {
    translit: lang === 'en' ? l.translit : lang === 'hi' ? l.translitHi || l.translit : '',
    meaning: own || l.english,
    meaningLang: own ? lang : 'en',
  };
}

// "Wednesday, 25 November 2026" from 'YYYY-MM-DD', in the locale's language (src/chrome/dates.ts); `parts` for less of it.
export function dayLabel(date: string, locale?: string, parts: Parts = { weekday: true, year: true }): string {
  const [y, m, d] = date.split('-').map(Number);
  try { return dateIn({ y, m, d }, locale, parts); }
  catch { return date; }
}
// The recording's name in the player and on Continue listening: "Hukamnama, 24 December, Ang 616" (critique M23).
const RECORDING_NAME = { en: 'Hukamnama', pa: 'ਹੁਕਮਨਾਮਾ', hi: 'हुकमनामा' };
// "Hukamnama, 24 December 2026": an earlier day's, by its date.
export const hukamOf = (date: string, lang: Lang, locale?: string) => `${RECORDING_NAME[lang]}, ${dayLabel(date, locale, { year: true })}`;
export function recordingTitle(kind: 'hukamnama' | 'katha', day: { date: string; ang?: number | null }, lang: Lang, locale?: string): string {
  return [kind === 'katha' ? TEXT.katha[lang] : '', RECORDING_NAME[lang], dayLabel(day.date, locale, {}), day.ang ? `${TEXT.ang[lang]} ${day.ang}` : ''].filter(Boolean).join(', ');
}
// The date in India now (the Hukamnama changes at Amritvela in Amritsar, not at the phone's midnight).
export function indiaDate(now = new Date()): string {
  const d = new Date(now.getTime() + 330 * 60000);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
}

// The day before a 'YYYY-MM-DD' date, as 'YYYY-MM-DD'.
export function previousDate(date: string): string {
  const [y, m, d] = date.split('-').map(Number);
  const p = new Date(Date.UTC(y, m - 1, d - 1));
  return `${p.getUTCFullYear()}-${String(p.getUTCMonth() + 1).padStart(2, '0')}-${String(p.getUTCDate()).padStart(2, '0')}`;
}

// The day after an earlier day, when that is an earlier day too (null from yesterday on: "Back to today's" leads there).
export function nextDate(date: string, today = indiaDate()): string | null {
  const [y, m, d] = date.split('-').map(Number);
  const next = new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10);
  return next < today ? next : null;
}

// The earlier day a page address asks for; null for today's: also for today's own date, a day still to come and a date that
// is none (30 February), which showed another day's shabad under a wrong date.
export function askedDay(date: unknown, today = indiaDate()): string | null {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) || date >= today) return null;
  const d = new Date(date + 'T00:00:00Z');
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === date ? date : null;
}

// The saved reminder time as HH:MM for the remind / remindOn words; an unusable value falls back to the default 06:00.
export function reminderTime(hour: unknown, minute: unknown): string {
  const whole = (v: unknown, max: number, d: number) => (typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= max ? v : d);
  return `${String(whole(hour, 23, 6)).padStart(2, '0')}:${String(whole(minute, 59, 0)).padStart(2, '0')}`;
}

// Index in `lines` of each BaniDB line id, for lighting the line a timing occurrence names.
export function lineIndex(lines: HukamLine[]): Map<number, number> {
  return new Map(lines.map((l, i) => [l.id, i]));
}
// The lines Follow along steps through: headings are skipped (they are not read as a line of the shabad).
export const followLines = (lines: HukamLine[]) => lines.map((l, i) => ({ i, l })).filter((x) => !x.l.heading);

// Which way the lines move: 'timed' needs grade A or B timings for the day AND its Hukamnama Audio playing in the app.
// 'rough' (14 Dec review: Follow along "moves at a reading pace that is not tied to the audio"): the Hukamnama Audio
// plays here without timings but its length is known, so the line is estimated from how far the recording has played,
// counted in letters (src/library/roughFollow.ts, as for untimed bani recordings). It is shown as an estimate, never
// lit as "being read". Otherwise 'follow': the reading-pace clock, labelled as not tied to the audio.
export type Mode = 'timed' | 'rough' | 'follow';
export const karaokeMode = (hasTimings: boolean, playingHukamnama: boolean, audioLength = 0): Mode =>
  playingHukamnama && hasTimings ? 'timed' : playingHukamnama && audioLength > 0 ? 'rough' : 'follow';

// Where the page scrolls so the line being sung or followed sits in the middle of the screen, or null when it is there
// already (its middle is in the middle third) or nothing has been measured. A line taller than the screen starts near the top.
export const USER_SCROLL_PAUSE_MS = 5000; // a hand scroll is left alone this long, as in the shared reader (src/Reader.tsx)
export function scrollForLine(line: { y: number; h: number } | undefined, view: { y: number; h: number; content: number }): number | null {
  if (!line || !(view.h > 0)) return null;
  const mid = line.y + line.h / 2 - view.y;
  if (line.h < view.h && mid >= view.h / 3 && mid <= (view.h * 2) / 3) return null;
  const want = line.h >= view.h * 0.8 ? line.y - view.h * 0.1 : line.y + line.h / 2 - view.h / 2;
  const to = Math.round(Math.max(0, Math.min(want, view.content - view.h)));
  return Math.abs(to - view.y) < 2 ? null : to;
}

// Saved choice (label and meaning language), checked: a bad value falls back to Punjabi.
export function cleanPrefs(raw: unknown): { lang: Lang } {
  let r: any = raw;
  if (typeof raw === 'string') { try { r = JSON.parse(raw); } catch { r = null; } }
  return { lang: isLang(r?.lang) ? r.lang : 'pa' };
}

// ---------- one Hukamnama for every screen (src/dailyhukamnama/current.ts) ----------
// A day made from BaniDB's own /hukamnamas/today: the text only, no audio and no time of issue.
export function dayFromVerses(m: { date: string | null; ang: number | null; verses: { id: string; header?: number; gurmukhi: string; english: string; translit: string; ang?: number; punjabi?: string; hindi?: string; hindiTranslit?: string; meant?: boolean }[] }): HukamDay | null {
  return cleanDay({
    date: m.date, ang: m.ang,
    // Prof. Sahib Singh's Punjabi meaning is the mark; the app's own mapper (src/api/banidb.ts) says when it is somebody else's.
    lines: m.verses.map((v) => ({ id: Number(v.id), header: v.header, meant: v.meant ?? !!v.punjabi, ang: v.ang, gurmukhi: v.gurmukhi, translit: v.translit, translitHi: v.hindiTranslit, english: v.english, punjabi: v.punjabi, hindi: v.hindi })),
  });
}
// A saved day (its own kept copy) with what the server's record adds to it: the audio, the time of issue and the line
// timings, only when both are the same shabad. The kept lines stay as they are.
export function withRecord(own: HukamDay, record: HukamDay): HukamDay {
  const ids = new Set(record.lines.map((l) => l.id));
  if (own.date !== record.date || !own.lines.some((l) => ids.has(l.id))) return own;
  return { ...own, ang: own.ang ?? record.ang, time: record.time, audio: record.audio, credit: record.credit, timings: record.timings };
}
// The newer of the server's record and BaniDB's. On the same day the server's wins: it has the audio and the time.
export function pickCurrent<T extends { day: { date: string } }>(server: T | null, banidb: T | null): T | null {
  if (!server || !banidb) return server ?? banidb;
  return banidb.day.date > server.day.date ? banidb : server;
}
// The saved copy first, the network behind it. A saved copy that is still right (`good`: today's own Hukamnama, or the
// very day asked for) is returned at once. An older one waits for the network a moment (SAVED_GRACE_MS, src/offline/load.ts),
// so an earlier day does not flash up each morning, and is then shown with its own date. Either way the network's answer,
// when it comes and says something else, goes to `onFresh`. With no saved copy the network's answer or error is returned.
export async function savedFirst<T extends { day: unknown }>(
  saved: () => Promise<T | null>, network: () => Promise<T>, opts: { good: (kept: T) => boolean; onFresh?: (fresh: T) => void; graceMs?: number },
): Promise<T> {
  const kept = await saved().catch(() => null);
  const net = network();
  if (!kept) return net;
  const later = () => {
    // After the caller has the saved copy in hand, never before it.
    net.then((v) => { if (JSON.stringify(v.day) !== JSON.stringify(kept.day)) setTimeout(() => opts.onFresh?.(v), 0); }, () => {});
    return kept;
  };
  if (opts.good(kept)) return later();
  const r = await networkOrSaved(() => net, async () => kept, opts.graceMs == null ? {} : { graceMs: opts.graceMs });
  return r.fromSaved ? later() : r.value;
}
// Older than today in India: shown with its date and said to be old, never as today's.
export const isStale = (date: string, now = new Date()) => date < indiaDate(now);
