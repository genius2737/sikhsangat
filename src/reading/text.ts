// The words of the language chooser (./LanguageChooser.tsx, ./Written.tsx). DRAFTS for a native reader: Punjabi and Hindi
// were not read by a native speaker (docs/NATIVE-READER-LIST.md). Screen words only, never Gurbani or its meaning.
import type { Missing } from './choice.ts';

export const READING_TEXT = {
  meaningIn: { en: 'Meaning language', pa: 'ਅਰਥ ਦੀ ਭਾਸ਼ਾ', hi: 'अर्थ की भाषा' },
  lettersIn: { en: 'Letters', pa: 'ਅੱਖਰ', hi: 'अक्षर' },
  open: { en: 'Change the letters', pa: 'ਅੱਖਰ ਬਦਲੋ', hi: 'अक्षर बदलें' },
  letters: { en: 'Read the Gurbani in', pa: 'ਗੁਰਬਾਣੀ ਪੜ੍ਹੋ', hi: 'गुरबाणी पढ़ें' },
  meanings: { en: 'Meaning under each line', pa: 'ਹਰ ਪੰਗਤੀ ਹੇਠ ਅਰਥ', hi: 'हर पंक्ति के नीचे अर्थ' },
  gurmukhi: { en: 'Gurmukhi', pa: 'ਗੁਰਮੁਖੀ', hi: 'गुरमुखी' },
  roman: { en: 'English letters', pa: 'ਅੰਗਰੇਜ਼ੀ ਅੱਖਰ', hi: 'अंग्रेज़ी अक्षर' },
  devanagari: { en: 'Hindi letters', pa: 'ਹਿੰਦੀ ਅੱਖਰ', hi: 'हिंदी अक्षर' },
  noMeaning: { en: 'No meaning', pa: 'ਅਰਥ ਨਹੀਂ', hi: 'अर्थ नहीं' }, // the row's line when every meaning is off
  // Hiding the Gurmukhi is asked about first, so it does not happen by a slip of the finger.
  askHide: { en: 'Hide the Gurmukhi on every Gurbani page? Only the other letters you chose will show.', pa: 'ਕੀ ਗੁਰਬਾਣੀ ਦੇ ਹਰ ਪੰਨੇ ਤੋਂ ਗੁਰਮੁਖੀ ਲੁਕਾ ਦੇਈਏ? ਸਿਰਫ਼ ਤੁਹਾਡੇ ਚੁਣੇ ਹੋਰ ਅੱਖਰ ਦਿਖਣਗੇ।', hi: 'क्या गुरबाणी के हर पेज से गुरमुखी छिपा दें? केवल आपके चुने हुए दूसरे अक्षर दिखेंगे।' },
  yesHide: { en: 'Yes, hide it', pa: 'ਹਾਂ, ਲੁਕਾਓ', hi: 'हाँ, छिपाएँ' },
  no: { en: 'No', pa: 'ਨਹੀਂ', hi: 'नहीं' },
  hidden: { en: 'The Gurmukhi is hidden.', pa: 'ਗੁਰਮੁਖੀ ਲੁਕੀ ਹੋਈ ਹੈ।', hi: 'गुरमुखी छिपी हुई है।' },
  usual: { en: 'Back to the usual reading', pa: 'ਆਮ ਪਾਠ ਤੇ ਵਾਪਸ', hi: 'सामान्य पाठ पर वापस' },
  usualIs: { en: 'Gurmukhi, with the meaning in your app language.', pa: 'ਗੁਰਮੁਖੀ, ਐਪ ਦੀ ਭਾਸ਼ਾ ਵਿੱਚ ਅਰਥ ਨਾਲ।', hi: 'गुरमुखी, ऐप की भाषा में अर्थ के साथ।' },
  pa: { en: 'Punjabi', pa: 'ਪੰਜਾਬੀ', hi: 'पंजाबी' },
  hi: { en: 'Hindi', pa: 'ਹਿੰਦੀ', hi: 'हिंदी' },
  en: { en: 'English', pa: 'ਅੰਗਰੇਜ਼ੀ', hi: 'अंग्रेज़ी' },
  same: { en: 'Your choice is kept and used on every Gurbani page.', pa: 'ਤੁਹਾਡੀ ਚੋਣ ਯਾਦ ਰਹਿੰਦੀ ਹੈ ਅਤੇ ਗੁਰਬਾਣੀ ਦੇ ਹਰ ਪੰਨੇ ਤੇ ਲੱਗਦੀ ਹੈ।', hi: 'आपका चुनाव याद रहता है और गुरबाणी के हर पेज पर लागू होता है।' },
  // Said once above a text when a chosen one is not there. Never filled with a translation of ours.
  noPa: { en: 'BaniDB has no Punjabi meaning for this text.', pa: 'ਇਸ ਪਾਠ ਦਾ ਪੰਜਾਬੀ ਅਰਥ ਬਾਣੀਡੀਬੀ ਕੋਲ ਨਹੀਂ ਹੈ।', hi: 'इस पाठ का पंजाबी अर्थ बानीडीबी के पास नहीं है।' },
  noHi: { en: 'BaniDB has no Hindi meaning for this text.', pa: 'ਇਸ ਪਾਠ ਦਾ ਹਿੰਦੀ ਅਰਥ ਬਾਣੀਡੀਬੀ ਕੋਲ ਨਹੀਂ ਹੈ।', hi: 'इस पाठ का हिंदी अर्थ बानीडीबी के पास नहीं है।' },
  noEn: { en: 'BaniDB has no English meaning for this text.', pa: 'ਇਸ ਪਾਠ ਦਾ ਅੰਗਰੇਜ਼ੀ ਅਰਥ ਬਾਣੀਡੀਬੀ ਕੋਲ ਨਹੀਂ ਹੈ।', hi: 'इस पाठ का अंग्रेज़ी अर्थ बानीडीबी के पास नहीं है।' },
  // The text has this meaning, but not under every line.
  somePa: { en: 'BaniDB has no Punjabi meaning for some of these lines.', pa: 'ਇਨ੍ਹਾਂ ਵਿੱਚੋਂ ਕੁਝ ਪੰਗਤੀਆਂ ਦਾ ਪੰਜਾਬੀ ਅਰਥ ਬਾਣੀਡੀਬੀ ਕੋਲ ਨਹੀਂ ਹੈ।', hi: 'इनमें से कुछ पंक्तियों का पंजाबी अर्थ बानीडीबी के पास नहीं है।' },
  someHi: { en: 'BaniDB has no Hindi meaning for some of these lines.', pa: 'ਇਨ੍ਹਾਂ ਵਿੱਚੋਂ ਕੁਝ ਪੰਗਤੀਆਂ ਦਾ ਹਿੰਦੀ ਅਰਥ ਬਾਣੀਡੀਬੀ ਕੋਲ ਨਹੀਂ ਹੈ।', hi: 'इनमें से कुछ पंक्तियों का हिंदी अर्थ बानीडीबी के पास नहीं है।' },
  someEn: { en: 'BaniDB has no English meaning for some of these lines.', pa: 'ਇਨ੍ਹਾਂ ਵਿੱਚੋਂ ਕੁਝ ਪੰਗਤੀਆਂ ਦਾ ਅੰਗਰੇਜ਼ੀ ਅਰਥ ਬਾਣੀਡੀਬੀ ਕੋਲ ਨਹੀਂ ਹੈ।', hi: 'इनमें से कुछ पंक्तियों का अंग्रेज़ी अर्थ बानीडीबी के पास नहीं है।' },
  // The Hindi meaning is wanted but BaniDB has none: the words show in Hindi letters instead, and the page says so.
  hindiLetters: { en: 'BaniDB has no Hindi meaning for this text. The words are shown in Hindi letters instead.', pa: 'ਇਸ ਪਾਠ ਦਾ ਹਿੰਦੀ ਅਰਥ ਬਾਣੀਡੀਬੀ ਕੋਲ ਨਹੀਂ ਹੈ। ਇਸ ਦੀ ਥਾਂ ਸ਼ਬਦ ਹਿੰਦੀ ਅੱਖਰਾਂ ਵਿੱਚ ਦਿਖਾਏ ਹਨ।', hi: 'इस पाठ का हिंदी अर्थ बानीडीबी के पास नहीं है। उसकी जगह शब्द हिंदी अक्षरों में दिखाए गए हैं।' },
  noRoman: { en: 'BaniDB has no English letters for this text.', pa: 'ਇਸ ਪਾਠ ਦੇ ਅੰਗਰੇਜ਼ੀ ਅੱਖਰ ਬਾਣੀਡੀਬੀ ਕੋਲ ਨਹੀਂ ਹਨ।', hi: 'इस पाठ के अंग्रेज़ी अक्षर बानीडीबी के पास नहीं हैं।' },
  noDevanagari: { en: 'BaniDB has no Hindi letters for this text.', pa: 'ਇਸ ਪਾਠ ਦੇ ਹਿੰਦੀ ਅੱਖਰ ਬਾਣੀਡੀਬੀ ਕੋਲ ਨਹੀਂ ਹਨ।', hi: 'इस पाठ के हिंदी अक्षर बानीडीबी के पास नहीं हैं।' },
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

const NO = { pa: 'noPa', hi: 'noHi', en: 'noEn', roman: 'noRoman', devanagari: 'noDevanagari' } as const;
const SOME = { pa: 'somePa', hi: 'someHi', en: 'someEn' } as const;
export const missingLines = (m: Missing, lang: string): string[] => [
  ...m.letters.map((k) => rt(NO[k], lang)),
  ...m.meanings.map((k) => rt(k === 'hi' && m.hindiLetters ? 'hindiLetters' : NO[k], lang)),
  ...(m.some ?? []).map((k) => rt(SOME[k], lang)),
];
