// Screen names in the top bar (app/_layout.tsx) in Punjabi (Gurmukhi) and Hindi: feat_header_i18n, OFF by default, and
// only while feat_chrome_i18n is on too. The English name is the key and stays in the layout's code, so every top bar
// reads exactly as before until both switches are on and Punjabi or Hindi is the app language.
// Screen names only: no Gurbani, and no meaning of any Gurbani, is written here.
// A name already in src/chrome/strings.ts (Home, Settings, Radio, Search, Sangrand and the rest) is taken from there. A name in
// PENDING_NATIVE there stays English, as on every other screen, until its draft is checked.
// NOT READ BY A NATIVE SPEAKER: every word below is listed in docs/NATIVE-CHECK-HEADER-TITLES.csv for that check.
import type { Lang } from '@/onboarding/logic';
import { CHROME_TEXT, PENDING_NATIVE } from './strings.ts';

type Words = Record<string, { pa: string; hi: string }>;

/** Words copied as they are from another table of the app (the file is named after each), so no new Punjabi or Hindi. */
export const HEADER_REUSED: Words = {
  // Search: now in src/chrome/strings.ts (same words), so taken from there. Background affirmations: the screen is now
  // called Positive affirmations, taken from src/chrome/strings.ts.
  // Exercises and tunes, Notation key and Harmonium: now in src/chrome/strings.ts (same words, through
  // src/harmonium/screenStrings.ts and src/listen/words.ts), so taken from there.
  'Gurbani alarm': { pa: 'ਗੁਰਬਾਣੀ ਅਲਾਰਮ', hi: 'गुरबाणी अलार्म' }, // src/alarm/strings.ts
  // Banis: now in src/chrome/learnArea.ts (the Guru pages use it too), so taken from src/chrome/strings.ts.
  'Amrit Keertan': { pa: 'ਅੰਮ੍ਰਿਤ ਕੀਰਤਨ', hi: 'अमृत कीर्तन' }, // src/search/logic.ts
};

/** New drafts written for this list (23 Dec 2026). */
export const HEADER_NEW: Words = {
  'Sangat Saathi': { pa: 'ਸੰਗਤ ਸਾਥੀ', hi: 'संगत साथी' }, // the app's name, as in 'Ask Sangat Saathi'
  'Sangat leaderboard': { pa: 'ਸੰਗਤ ਦੀ ਅੰਕ-ਸੂਚੀ', hi: 'संगत की अंक-सूची' },
  // Post to Kirat and My posts: now in src/chrome/pageStrings.ts (same words; Kirat's screens use them too), taken from strings.ts.
  // Photo Gallery: now in src/chrome/pageStrings.ts (same words; the screen uses them too), so taken from src/chrome/strings.ts.
  // Sangrand: now in src/chrome/strings.ts (same words), so taken from there.
  // 'Personalities and martyrs', 'About Sikhism', 'Record the letters' and 'Find your level' were drafted here first; the same
  // words are now in src/chrome/learnArea.ts (the screens use them too), so the top bar takes them from there.
  'Sikh terms': { pa: 'ਸਿੱਖ ਸ਼ਬਦਾਵਲੀ', hi: 'सिख शब्दावली' },
  'Page': { pa: 'ਪੰਨਾ', hi: 'पन्ना' },
  'Sehaj Paath': { pa: 'ਸਹਿਜ ਪਾਠ', hi: 'सहज पाठ' },
  'Bani folder': { pa: 'ਬਾਣੀ ਫੋਲਡਰ', hi: 'बाणी फ़ोल्डर' },
  // Words in plain English: the same words are now in src/harmonium/screenStrings.ts (the glossary screen uses them
  // too), so the top bar takes them from src/chrome/strings.ts.
  // Shabad, Artists and Saved for offline: now in src/listen/words.ts (same words), so taken from src/chrome/strings.ts.
};

export const HEADER_TEXT: Words = { ...HEADER_REUSED, ...HEADER_NEW };

/** The top bar name for `en` in `lang`. English when the language is English, either switch is off, the name waits for
 *  a native check (PENDING_NATIVE), or no Punjabi/Hindi is written. */
export function headerTitle(lang: Lang, en: string, chromeOn: boolean, headerOn: boolean): string {
  if (!chromeOn || !headerOn || lang === 'en' || PENDING_NATIVE.includes(en)) return en;
  return (HEADER_TEXT[en] ?? CHROME_TEXT[en])?.[lang] ?? en;
}
