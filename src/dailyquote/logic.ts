// Daily Gurbani quote and wallpaper (feat_daily_quote, on by default since 20 Dec 2026): one Pangti of the day, taken from the day's
// Hukamnama (src/dailyhukamnama). The Gurmukhi is used exactly as BaniDB gives it. The meaning comes from the same
// data in the chosen language (Punjabi, English or Hindi). Pure functions, no network.
import { aidsFor, isLang, type HukamDay, type HukamLine, type Lang } from '../dailyhukamnama/logic.ts';
import type { AidLine } from '../reading/choice.ts';
import type { CardVerse } from '../sharecard/logic.ts';
import { NO_RULE, aloneLines, type Rule } from './alone.ts';
import { meaningsOf, quoteMeaning, type Meanings, type QuoteMeaning } from './meaning.ts';

export const PREFS_KEY = 'sangat-saathi:daily-quote:v1'; // the Pangti screen's language and reminder (cleanPrefs)

export const REMINDER_ID = 'daily-quote-reminder';
export const MAX_GURMUKHI = 130; // longer lines do not fit the card, so they are not chosen
export const DEFAULT_HOUR = 7;
export const DEFAULT_MINUTE = 0;

export type Reminder = { enabled: boolean; hour: number; minute: number };
// own: the language was chosen on the page; without it the page follows the app language, whatever else is saved.
export type Prefs = { lang: Lang; own: boolean; reminder: Reminder };
export const DEFAULT_PREFS: Prefs = { lang: 'en', own: false, reminder: { enabled: false, hour: DEFAULT_HOUR, minute: DEFAULT_MINUTE } };

const clamp = (v: unknown, min: number, max: number, d: number) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : d;

// Saved prefs -> safe prefs. Anything odd falls back to the defaults.
export function cleanPrefs(raw: unknown): Prefs {
  let r: any = raw;
  if (typeof raw === 'string') { try { r = JSON.parse(raw); } catch { r = null; } }
  return {
    lang: isLang(r?.lang) ? r.lang : DEFAULT_PREFS.lang, own: r?.own === true && isLang(r?.lang),
    reminder: { enabled: r?.reminder?.enabled === true, hour: clamp(r?.reminder?.hour, 0, 23, DEFAULT_HOUR), minute: clamp(r?.reminder?.minute, 0, 59, DEFAULT_MINUTE) },
  };
}

// Small stable number from the date, so everyone sees the same Pangti on the same day.
const dateSeed = (date: string) => [...date].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);

// The lines that can be the Pangti: not a heading, not empty, short enough for the card.
export function candidates(day: HukamDay): HukamLine[] {
  return day.lines.filter((l) => l.gurmukhi.trim() && !l.heading && l.gurmukhi.length <= MAX_GURMUKHI);
}

// `meanings` keeps the line's three meanings as the data has them, for Saved quotes; `aids` the same with its letters, for the
// chooser on the page (src/reading).
export type Pangti = { gurmukhi: string; meaning: string; meaningLang: Lang; ang: number | null; date: string; lineId: number; meanings: Meanings; aids: AidLine };

// null when the day has no line that may stand alone (src/dailyquote/alone.ts: the granthi's list, else the block); the
// screen then says so and links to the full shabad. `pref` is the meaning choice (src/dailyquote/meaning.ts);
// 'same', the default, is the screen language's meaning with English where it is missing, as before.
export function pickPangti(day: HukamDay | null, lang: Lang, pref: QuoteMeaning = 'same', rule: Rule = NO_RULE): Pangti | null {
  if (!day) return null;
  const c = aloneLines(candidates(day), rule);
  if (!c.length) return null;
  const l = c[dateSeed(day.date) % c.length];
  const meanings = meaningsOf(l);
  const a = pref === 'same' ? aidsFor(l, lang) : quoteMeaning(meanings, pref, lang);
  return { gurmukhi: l.gurmukhi, meaning: a.meaning, meaningLang: a.meaningLang, ang: l.ang ?? day.ang, date: day.date, lineId: l.id, meanings,
    aids: { translit: l.translit, hindiTranslit: l.translitHi, punjabi: l.punjabi, hindi: l.hindi, english: l.english } };
}

export const toCardVerse = (p: Pangti, lang: Lang = 'en'): CardVerse => ({ gurmukhi: p.gurmukhi, english: p.meaning || undefined, ang: p.ang ?? undefined, angWord: TEXT.ang[lang] });

export const TEXT = {
  title: { pa: 'ਅੱਜ ਦੀ ਪੰਗਤੀ', en: 'Pangti of the day', hi: 'आज की पंक्ति' },
  ang: { pa: 'ਅੰਗ', en: 'Ang', hi: 'अंग' },
  card: { pa: 'ਕਾਰਡ', en: 'Card', hi: 'कार्ड' },
  wallpaper: { pa: 'ਵਾਲਪੇਪਰ', en: 'Wallpaper', hi: 'वॉलपेपर' },
  save: { pa: 'ਤਸਵੀਰ ਸੰਭਾਲੋ', en: 'Save image', hi: 'तस्वीर सहेजें' },
  share: { pa: 'ਸਾਂਝਾ ਕਰੋ', en: 'Share', hi: 'साझा करें' },
  // DRAFT for a native reader (Punjabi, Hindi): the one button on a phone, which opens the share sheet (save or send).
  saveShare: { pa: 'ਸੰਭਾਲੋ ਜਾਂ ਸਾਂਝਾ ਕਰੋ', en: 'Save or share', hi: 'सहेजें या साझा करें' },
  language: { pa: 'ਅਰਥ ਦੀ ਭਾਸ਼ਾ', en: 'Meaning language', hi: 'अर्थ की भाषा' },
  loading: { pa: 'ਪੰਗਤੀ ਆ ਰਹੀ ਹੈ…', en: 'Loading today’s Pangti…', hi: 'पंक्ति आ रही है…' },
  retry: { pa: 'ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ', en: 'Try again', hi: 'फिर से कोशिश करें' },
  offline: { pa: 'ਇੰਟਰਨੈੱਟ ਨਹੀਂ ਹੈ। ਪਿਛਲੀ ਸੰਭਾਲੀ ਪੰਗਤੀ ਦਿਖਾਈ ਗਈ ਹੈ।', en: 'You are offline. Showing the last saved Pangti.', hi: 'इंटरनेट नहीं है। पिछली सहेजी पंक्ति दिखाई गई है।' },
  // DRAFT for a native reader (Punjabi, Hindi): shown when the day's Hukamnama is not here yet and an earlier day's is.
  older: { pa: 'ਇਹ ਅੱਜ ਦੀ ਪੰਗਤੀ ਨਹੀਂ ਹੈ। ਇਹ ਉੱਪਰ ਲਿਖੀ ਤਾਰੀਖ਼ ਦੇ ਹੁਕਮਨਾਮੇ ਵਿੱਚੋਂ ਹੈ।', en: 'This is not today’s Pangti. It is from the Hukamnama of the date shown.', hi: 'यह आज की पंक्ति नहीं है। यह ऊपर लिखी तारीख़ के हुकमनामे से है।' },
  needsServer: { pa: 'ਅੱਜ ਦੀ ਪੰਗਤੀ ਲਈ ਇੰਟਰਨੈੱਟ ਚਾਹੀਦਾ ਹੈ।', en: 'The Pangti of the day needs an internet connection.', hi: 'आज की पंक्ति के लिए इंटरनेट चाहिए।' },
  notYet: { pa: 'ਅੱਜ ਦਾ ਹੁਕਮਨਾਮਾ ਅਜੇ ਨਹੀਂ ਆਇਆ। ਥੋੜ੍ਹੀ ਦੇਰ ਬਾਅਦ ਵੇਖੋ।', en: 'Today’s Hukamnama is not here yet. Please check again later.', hi: 'आज का हुकमनामा अभी नहीं आया। थोड़ी देर बाद देखें।' },
  failed: { pa: 'ਪੰਗਤੀ ਨਹੀਂ ਆ ਸਕੀ।', en: 'Could not load the Pangti.', hi: 'पंक्ति नहीं आ सकी।' },
  empty: { pa: 'ਅੱਜ ਦੇ ਹੁਕਮਨਾਮੇ ਵਿੱਚ ਕੋਈ ਪੰਗਤੀ ਨਹੀਂ ਮਿਲੀ।', en: 'No Pangti could be chosen from today’s Hukamnama.', hi: 'आज के हुकमनामे में कोई पंक्ति नहीं मिली।' },
  // DRAFT for a native reader (Punjabi, Hindi), 24 Dec 2026: the link under every card, and the words when no line of the day is offered alone.
  fullShabad: { pa: 'ਪੂਰਾ ਸ਼ਬਦ ਪੜ੍ਹੋ', en: 'Read the full shabad', hi: 'पूरा शबद पढ़ें' },
  held: { pa: 'ਇਸ ਹੁਕਮਨਾਮੇ ਦੀ ਕੋਈ ਪੰਗਤੀ ਇਕੱਲੀ ਨਹੀਂ ਦਿਖਾਈ ਜਾ ਰਹੀ। ਕਿਰਪਾ ਕਰਕੇ ਪੂਰਾ ਸ਼ਬਦ ਪੜ੍ਹੋ।', en: 'No line of this Hukamnama is offered alone. Please read the full shabad.', hi: 'इस हुकमनामे की कोई पंक्ति अकेली नहीं दिखाई जा रही। कृपया पूरा शबद पढ़ें।' },
  imageFailed: { pa: 'ਤਸਵੀਰ ਨਹੀਂ ਬਣ ਸਕੀ।', en: 'Could not make the picture.', hi: 'तस्वीर नहीं बन सकी।' },
  reminder: { pa: 'ਰੋਜ਼ ਯਾਦ ਦਿਵਾਓ', en: 'Daily reminder', hi: 'रोज़ याद दिलाएँ' },
  earlier: { pa: '15 ਮਿੰਟ ਪਹਿਲਾਂ', en: '15 minutes earlier', hi: '15 मिनट पहले' },
  later: { pa: '15 ਮਿੰਟ ਬਾਅਦ', en: '15 minutes later', hi: '15 मिनट बाद' },
  blocked: { pa: 'ਯਾਦ-ਦਿਹਾਨੀ ਲਈ ਇਜਾਜ਼ਤ ਚਾਹੀਦੀ ਹੈ।', en: 'Reminders need notification permission.', hi: 'याद दिलाने के लिए अनुमति चाहिए।' },
  // DRAFT for a native reader (Punjabi, Hindi), 24 Dec 2026: in a browser, in place of the reminder's controls.
  reminderPhone: { pa: 'ਇਹ ਯਾਦ-ਦਿਹਾਨੀ ਸਿਰਫ਼ ਫ਼ੋਨ ਦੀ ਐਪ ਵਿੱਚ ਚੱਲਦੀ ਹੈ।', en: 'This reminder works only in the phone app.', hi: 'यह याद दिलाना केवल फ़ोन के ऐप में चलता है।' },
  reminderTitle: { pa: 'ਅੱਜ ਦੀ ਪੰਗਤੀ', en: 'Pangti of the day', hi: 'आज की पंक्ति' },
  reminderBody: { pa: 'ਅੱਜ ਦੀ ਪੰਗਤੀ ਤਿਆਰ ਹੈ।', en: 'Today’s Pangti is ready.', hi: 'आज की पंक्ति तैयार है।' },
  source: { pa: 'ਗੁਰਬਾਣੀ: BaniDB (api.banidb.com)', en: 'Gurbani: BaniDB (api.banidb.com)', hi: 'गुरबाणी: BaniDB (api.banidb.com)' },
  off: { pa: 'ਅੱਜ ਦੀ ਪੰਗਤੀ ਹਾਲੇ ਚਾਲੂ ਨਹੀਂ ਹੈ।', en: 'Pangti of the day is not switched on.', hi: 'आज की पंक्ति अभी चालू नहीं है।' },
  // DRAFT for a native reader (Punjabi, Hindi), docs/NEEDS-HUMAN-gapsB.md: the words below are screen words, never
  // Gurbani or its meaning.
  // feat_quote_meaning_toggle: the top row then sets only the screen's words, the pills on the card set the meaning.
  screenLanguage: { pa: 'ਸਕ੍ਰੀਨ ਦੀ ਭਾਸ਼ਾ', en: 'Screen language', hi: 'स्क्रीन की भाषा' },
  meaningMissing: { pa: 'ਇਸ ਪੰਗਤੀ ਦਾ ਇਸ ਭਾਸ਼ਾ ਵਿੱਚ ਅਰਥ ਨਹੀਂ ਹੈ।', en: 'This Pangti has no meaning in that language.', hi: 'इस पंक्ति का इस भाषा में अर्थ नहीं है।' },
  // feat_saved_quotes
  saveQuote: { pa: 'ਪੰਗਤੀ ਸੰਭਾਲੋ', en: 'Save Pangti', hi: 'पंक्ति सहेजें' },
  savedQuote: { pa: 'ਸੰਭਾਲੀ ਹੋਈ', en: 'Saved', hi: 'सहेजी गई' },
} as const;
export type TextKey = keyof typeof TEXT;
export const tr = (k: TextKey, lang: Lang) => TEXT[k][lang];
