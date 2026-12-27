// The words of the language chooser (./LanguageChooser.tsx, ./Written.tsx). DRAFTS for a native reader: Punjabi and Hindi
// were not read by a native speaker (docs/NATIVE-READER-LIST.md). Screen words only, never Gurbani or its meaning.
import type { Missing } from './choice.ts';

export const READING_TEXT = {
  title: { en: 'Letters and meanings', pa: 'ਅੱਖਰ ਅਤੇ ਅਰਥ', hi: 'अक्षर और अर्थ' },
  open: { en: 'Change the letters and meanings', pa: 'ਅੱਖਰ ਅਤੇ ਅਰਥ ਬਦਲੋ', hi: 'अक्षर और अर्थ बदलें' },
  letters: { en: 'Read the Gurbani in', pa: 'ਗੁਰਬਾਣੀ ਪੜ੍ਹੋ', hi: 'गुरबाणी पढ़ें' },
  meanings: { en: 'Meaning under each line', pa: 'ਹਰ ਪੰਗਤੀ ਹੇਠ ਅਰਥ', hi: 'हर पंक्ति के नीचे अर्थ' },
  gurmukhi: { en: 'Gurmukhi', pa: 'ਗੁਰਮੁਖੀ', hi: 'गुरमुखी' },
  roman: { en: 'Roman', pa: 'ਰੋਮਨ', hi: 'रोमन' },
  devanagari: { en: 'Hindi letters', pa: 'ਹਿੰਦੀ ਅੱਖਰ', hi: 'हिंदी अक्षर' },
  shahmukhi: { en: 'Shahmukhi', pa: 'ਸ਼ਾਹਮੁਖੀ', hi: 'शाहमुखी' },
  pa: { en: 'Punjabi', pa: 'ਪੰਜਾਬੀ', hi: 'पंजाबी' },
  hi: { en: 'Hindi', pa: 'ਹਿੰਦੀ', hi: 'हिंदी' },
  en: { en: 'English', pa: 'ਅੰਗਰੇਜ਼ੀ', hi: 'अंग्रेज़ी' },
  all: { en: 'All three', pa: 'ਤਿੰਨੇ', hi: 'तीनों' },
  none: { en: 'None', pa: 'ਕੋਈ ਨਹੀਂ', hi: 'कोई नहीं' },
  lastLetter: { en: 'One of these always stays on.', pa: 'ਇਨ੍ਹਾਂ ਵਿੱਚੋਂ ਇੱਕ ਹਮੇਸ਼ਾ ਚਾਲੂ ਰਹਿੰਦਾ ਹੈ।', hi: 'इनमें से एक हमेशा चालू रहता है।' },
  same: { en: 'Your choice is kept and used on every Gurbani page.', pa: 'ਤੁਹਾਡੀ ਚੋਣ ਯਾਦ ਰਹਿੰਦੀ ਹੈ ਅਤੇ ਗੁਰਬਾਣੀ ਦੇ ਹਰ ਪੰਨੇ ਤੇ ਲੱਗਦੀ ਹੈ।', hi: 'आपका चुनाव याद रहता है और गुरबाणी के हर पेज पर लागू होता है।' },
  summary: { en: '{letters}. Meaning: {meanings}', pa: '{letters}। ਅਰਥ: {meanings}', hi: '{letters}। अर्थ: {meanings}' },
  // Said once above a text when a chosen one is not there. Never filled with a translation of ours.
  noPa: { en: 'BaniDB has no Punjabi meaning for this text.', pa: 'ਇਸ ਪਾਠ ਦਾ ਪੰਜਾਬੀ ਅਰਥ ਬਾਣੀਡੀਬੀ ਕੋਲ ਨਹੀਂ ਹੈ।', hi: 'इस पाठ का पंजाबी अर्थ बानीडीबी के पास नहीं है।' },
  noHi: { en: 'BaniDB has no Hindi meaning for this text.', pa: 'ਇਸ ਪਾਠ ਦਾ ਹਿੰਦੀ ਅਰਥ ਬਾਣੀਡੀਬੀ ਕੋਲ ਨਹੀਂ ਹੈ।', hi: 'इस पाठ का हिंदी अर्थ बानीडीबी के पास नहीं है।' },
  noEn: { en: 'BaniDB has no English meaning for this text.', pa: 'ਇਸ ਪਾਠ ਦਾ ਅੰਗਰੇਜ਼ੀ ਅਰਥ ਬਾਣੀਡੀਬੀ ਕੋਲ ਨਹੀਂ ਹੈ।', hi: 'इस पाठ का अंग्रेज़ी अर्थ बानीडीबी के पास नहीं है।' },
  // The Hindi meaning is wanted but BaniDB has none: the words show in Hindi letters instead, and the page says so.
  hindiLetters: { en: 'BaniDB has no Hindi meaning for this text. The words are shown in Hindi letters instead.', pa: 'ਇਸ ਪਾਠ ਦਾ ਹਿੰਦੀ ਅਰਥ ਬਾਣੀਡੀਬੀ ਕੋਲ ਨਹੀਂ ਹੈ। ਇਸ ਦੀ ਥਾਂ ਸ਼ਬਦ ਹਿੰਦੀ ਅੱਖਰਾਂ ਵਿੱਚ ਦਿਖਾਏ ਹਨ।', hi: 'इस पाठ का हिंदी अर्थ बानीडीबी के पास नहीं है। उसकी जगह शब्द हिंदी अक्षरों में दिखाए गए हैं।' },
  noRoman: { en: 'BaniDB has no Roman letters for this text.', pa: 'ਇਸ ਪਾਠ ਦੇ ਰੋਮਨ ਅੱਖਰ ਬਾਣੀਡੀਬੀ ਕੋਲ ਨਹੀਂ ਹਨ।', hi: 'इस पाठ के रोमन अक्षर बानीडीबी के पास नहीं हैं।' },
  noDevanagari: { en: 'BaniDB has no Hindi letters for this text.', pa: 'ਇਸ ਪਾਠ ਦੇ ਹਿੰਦੀ ਅੱਖਰ ਬਾਣੀਡੀਬੀ ਕੋਲ ਨਹੀਂ ਹਨ।', hi: 'इस पाठ के हिंदी अक्षर बानीडीबी के पास नहीं हैं।' },
  noShahmukhi: { en: 'This text is not here in Shahmukhi letters.', pa: 'ਇਹ ਪਾਠ ਇੱਥੇ ਸ਼ਾਹਮੁਖੀ ਅੱਖਰਾਂ ਵਿੱਚ ਨਹੀਂ ਹੈ।', hi: 'यह पाठ यहाँ शाहमुखी अक्षरों में नहीं है।' },
  // Pages of our own words.
  readIn: { en: 'Read in', pa: 'ਇਸ ਭਾਸ਼ਾ ਵਿੱਚ ਪੜ੍ਹੋ', hi: 'इस भाषा में पढ़ें' },
  readInHint: { en: 'Choose one, two or all three.', pa: 'ਇੱਕ, ਦੋ ਜਾਂ ਤਿੰਨੇ ਚੁਣੋ।', hi: 'एक, दो या तीनों चुनें।' },
  notYetPa: { en: 'Not written in Punjabi yet.', pa: 'ਅਜੇ ਪੰਜਾਬੀ ਵਿੱਚ ਨਹੀਂ ਲਿਖਿਆ ਗਿਆ।', hi: 'अभी पंजाबी में नहीं लिखा गया।' },
  notYetHi: { en: 'Not written in Hindi yet.', pa: 'ਅਜੇ ਹਿੰਦੀ ਵਿੱਚ ਨਹੀਂ ਲਿਖਿਆ ਗਿਆ।', hi: 'अभी हिंदी में नहीं लिखा गया।' },
  notYetEn: { en: 'Not written in English yet.', pa: 'ਅਜੇ ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ ਨਹੀਂ ਲਿਖਿਆ ਗਿਆ।', hi: 'अभी अंग्रेज़ी में नहीं लिखा गया।' },
} as const;
export type ReadingWord = keyof typeof READING_TEXT;
export const rt = (k: ReadingWord, lang: string, v: Record<string, string> = {}): string =>
  Object.entries(v).reduce((s, [n, x]) => s.replace(`{${n}}`, x), (READING_TEXT[k] as Record<string, string>)[lang] ?? READING_TEXT[k].en);

const NO = { pa: 'noPa', hi: 'noHi', en: 'noEn', roman: 'noRoman', devanagari: 'noDevanagari', shahmukhi: 'noShahmukhi' } as const;
export const missingLines = (m: Missing, lang: string): string[] => [
  ...m.letters.map((k) => rt(NO[k], lang)),
  ...m.meanings.map((k) => rt(k === 'hi' && m.hindiLetters ? 'hindiLetters' : NO[k], lang)),
];
