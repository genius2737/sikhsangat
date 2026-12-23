// Screen names in the top bar (app/_layout.tsx) in Punjabi (Gurmukhi) and Hindi: feat_header_i18n, OFF by default, and
// only while feat_chrome_i18n is on too. The English name is the key and stays in the layout's code, so every top bar
// reads exactly as before until both switches are on and Punjabi or Hindi is the app language.
// Screen names only: no Gurbani, and no meaning of any Gurbani, is written here.
// A name already in src/chrome/strings.ts (Home, Settings, Radio and the rest) is taken from there. A name in
// PENDING_NATIVE there stays English, as on every other screen, until its draft is checked.
// NOT READ BY A NATIVE SPEAKER: every word below is listed in docs/NATIVE-CHECK-HEADER-TITLES.csv for that check.
import type { Lang } from '@/onboarding/logic';
import { CHROME_TEXT, PENDING_NATIVE } from './strings.ts';

type Words = Record<string, { pa: string; hi: string }>;

/** Words copied as they are from another table of the app (the file is named after each), so no new Punjabi or Hindi. */
export const HEADER_REUSED: Words = {
  'Search': { pa: 'ਖੋਜ', hi: 'खोज' }, // src/search/logic.ts, title
  'Background affirmations': { pa: 'ਪਿਛੋਕੜ ਦੇ ਸ਼ਬਦ', hi: 'पृष्ठभूमि के सकारात्मक शब्द' }, // src/affirmations/everywhereText.ts
  'Gurbani alarm': { pa: 'ਗੁਰਬਾਣੀ ਅਲਾਰਮ', hi: 'गुरबाणी अलार्म' }, // src/alarm/strings.ts
  'Exercises and tunes': { pa: 'ਅਭਿਆਸ ਅਤੇ ਧੁਨਾਂ', hi: 'अभ्यास और धुनें' }, // src/harmhome/strings.ts
  'Notation key': { pa: 'ਸੰਕੇਤਾਂ ਦੀ ਕੁੰਜੀ', hi: 'संकेतों की कुंजी' }, // src/harmhome/strings.ts
  'Harmonium': { pa: 'ਹਾਰਮੋਨੀਅਮ', hi: 'हारमोनियम' }, // src/search/logic.ts
  'Banis': { pa: 'ਬਾਣੀਆਂ', hi: 'बाणियाँ' }, // src/search/scopes.ts
  'Amrit Keertan': { pa: 'ਅੰਮ੍ਰਿਤ ਕੀਰਤਨ', hi: 'अमृत कीर्तन' }, // src/search/logic.ts
};

/** New drafts written for this list (23 Dec 2026). */
export const HEADER_NEW: Words = {
  'Sangat Saathi': { pa: 'ਸੰਗਤ ਸਾਥੀ', hi: 'संगत साथी' }, // the app's name, as in 'Ask Sangat Saathi'
  'Sangat leaderboard': { pa: 'ਸੰਗਤ ਦੀ ਅੰਕ-ਸੂਚੀ', hi: 'संगत की अंक-सूची' },
  'My progress online': { pa: 'ਮੇਰੀ ਤਰੱਕੀ ਆਨਲਾਈਨ', hi: 'मेरी प्रगति ऑनलाइन' },
  'Post to Kirat': { pa: 'ਕਿਰਤ ਵਿੱਚ ਪਾਓ', hi: 'किरत में डालें' },
  'My posts': { pa: 'ਮੇਰੀਆਂ ਪੋਸਟਾਂ', hi: 'मेरी पोस्ट' },
  'Photo Gallery': { pa: 'ਫ਼ੋਟੋ ਗੈਲਰੀ', hi: 'फ़ोटो गैलरी' },
  'Sangrand': { pa: 'ਸੰਗਰਾਂਦ', hi: 'संगरांद' },
  'Personalities and martyrs': { pa: 'ਸ਼ਖ਼ਸੀਅਤਾਂ ਅਤੇ ਸ਼ਹੀਦ', hi: 'व्यक्तित्व और शहीद' },
  'Sikh terms': { pa: 'ਸਿੱਖ ਸ਼ਬਦਾਵਲੀ', hi: 'सिख शब्दावली' },
  'About Sikhism': { pa: 'ਸਿੱਖ ਧਰਮ ਬਾਰੇ', hi: 'सिख धर्म के बारे में' },
  'Page': { pa: 'ਪੰਨਾ', hi: 'पन्ना' },
  'Sehaj Paath': { pa: 'ਸਹਿਜ ਪਾਠ', hi: 'सहज पाठ' },
  'Bani folder': { pa: 'ਬਾਣੀ ਫੋਲਡਰ', hi: 'बाणी फ़ोल्डर' },
  'Record the letters': { pa: 'ਅੱਖਰ ਰਿਕਾਰਡ ਕਰੋ', hi: 'अक्षर रिकॉर्ड करें' },
  'Find your level': { pa: 'ਆਪਣਾ ਪੱਧਰ ਲੱਭੋ', hi: 'अपना स्तर जानें' },
  'Words in plain English': { pa: 'ਸਾਦੀ ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ ਸ਼ਬਦ', hi: 'सादी अंग्रेज़ी में शब्द' }, // the glossary itself is in English
  'Shabad': { pa: 'ਸ਼ਬਦ', hi: 'शबद' },
  'Artists': { pa: 'ਕਲਾਕਾਰ', hi: 'कलाकार' },
  'Saved for offline': { pa: 'ਬਿਨਾਂ ਇੰਟਰਨੈੱਟ ਲਈ ਸੰਭਾਲੇ', hi: 'बिना इंटरनेट के लिए सहेजे' },
};

export const HEADER_TEXT: Words = { ...HEADER_REUSED, ...HEADER_NEW };

/** The top bar name for `en` in `lang`. English when the language is English, either switch is off, the name waits for
 *  a native check (PENDING_NATIVE), or no Punjabi/Hindi is written. */
export function headerTitle(lang: Lang, en: string, chromeOn: boolean, headerOn: boolean): string {
  if (!chromeOn || !headerOn || lang === 'en' || PENDING_NATIVE.includes(en)) return en;
  return (HEADER_TEXT[en] ?? CHROME_TEXT[en])?.[lang] ?? en;
}
