// Send feedback in Punjabi (Gurmukhi) and Hindi. English stays in ./logic.ts (TEXT, CATEGORIES, SCREENS, draftError):
// the screens take these only while feat_chrome_i18n is on and the app language is Punjabi or Hindi (useFeedbackText.ts).
// EVERY Punjabi and Hindi line below is a NEW DRAFT that has NOT been read by a native speaker; they are listed in
// docs/NATIVE-READER-LIST.md ("Family tree, accounts, settings, onboarding and feedback: drafts to check").
// No Gurbani here. What is sent to the server (category id, screen id, version, language) never changes with the language.
import { CATEGORY_LABELS, SCREENS, TEXT, type Draft } from './logic.ts';
import { LINK } from './linkText.ts';

type Lang = 'en' | 'pa' | 'hi';

export type FeedbackWords = {
  title: string; intro: string; off: string; noServer: string; category: string; text: string; textHint: string; contact: string;
  contactHint: string; send: string; sending: string; thanks: string; again: string; failed: string; limited: string; link: string;
  done: string;
  privacy: (screen: string, version: string, language: string) => string;
  errChoose: string; errEmpty: string; errAtMost: (n: number) => string;
  categories: Record<string, string>;
  screens: Record<string, string>;
};

const EN: FeedbackWords = {
  ...TEXT,
  done: 'Done',
  errChoose: 'Choose what your feedback is about.', errEmpty: 'Write a few words first.', errAtMost: (n) => `At most ${n} characters, please.`,
  categories: CATEGORY_LABELS,
  screens: SCREENS,
};

const PA: FeedbackWords = {
  title: 'ਸੁਝਾਅ ਭੇਜੋ',
  intro: 'ਗੁਰਬਾਣੀ ਜਾਂ ਅਨੁਵਾਦ ਵਿੱਚ ਕੋਈ ਗ਼ਲਤੀ ਦਿਸੀ, ਕੋਈ ਕੀਰਤਨ ਨਹੀਂ ਚੱਲਦਾ, ਜਾਂ ਕੋਈ ਵਿਚਾਰ ਹੈ? ਇੱਥੇ ਦੱਸੋ। ਹਰ ਸੁਨੇਹਾ ਪੜ੍ਹਿਆ ਜਾਂਦਾ ਹੈ।',
  off: 'ਸੁਝਾਅ ਭੇਜਣਾ ਅਜੇ ਉਪਲਬਧ ਨਹੀਂ ਹੈ।',
  noServer: 'ਸੁਝਾਅ ਭੇਜਣ ਲਈ ਐਪ ਦਾ ਆਪਣੇ ਸਰਵਰ ਨਾਲ ਜੁੜਿਆ ਹੋਣਾ ਲੋੜੀਂਦਾ ਹੈ, ਜੋ ਇਸ ਵਰਜਨ ਵਿੱਚ ਨਹੀਂ ਹੈ।',
  category: 'ਇਹ ਕਿਸ ਬਾਰੇ ਹੈ?',
  text: 'ਤੁਹਾਡਾ ਸੁਨੇਹਾ',
  textHint: 'ਜੇ ਇਹ ਕਿਸੇ ਬਾਣੀ, ਅੰਗ, ਸ਼ਬਦ ਜਾਂ ਪੰਕਤੀ ਬਾਰੇ ਹੈ ਤਾਂ ਕਿਰਪਾ ਕਰਕੇ ਦੱਸੋ ਕਿ ਕਿਹੜੀ।',
  contact: 'ਤੁਹਾਡਾ ਨਾਮ ਜਾਂ ਸੰਪਰਕ (ਜ਼ਰੂਰੀ ਨਹੀਂ)',
  contactHint: 'ਸਿਰਫ਼ ਜੇ ਤੁਸੀਂ ਜਵਾਬ ਚਾਹੁੰਦੇ ਹੋ। ਗੁਮਨਾਮ ਰਹਿਣ ਲਈ ਖ਼ਾਲੀ ਛੱਡੋ।',
  send: 'ਸੁਝਾਅ ਭੇਜੋ',
  sending: 'ਭੇਜਿਆ ਜਾ ਰਿਹਾ ਹੈ…',
  thanks: 'ਧੰਨਵਾਦ। ਤੁਹਾਡਾ ਸੁਝਾਅ ਭੇਜ ਦਿੱਤਾ ਗਿਆ ਹੈ ਅਤੇ ਧਿਆਨ ਨਾਲ ਪੜ੍ਹਿਆ ਜਾਵੇਗਾ।',
  again: 'ਇੱਕ ਹੋਰ ਭੇਜੋ',
  failed: 'ਭੇਜਿਆ ਨਹੀਂ ਜਾ ਸਕਿਆ। ਕਿਰਪਾ ਕਰਕੇ ਆਪਣਾ ਇੰਟਰਨੈੱਟ ਜਾਂਚ ਕੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
  limited: 'ਤੁਸੀਂ ਥੋੜ੍ਹੇ ਸਮੇਂ ਵਿੱਚ ਬਹੁਤ ਸੁਝਾਅ ਭੇਜ ਦਿੱਤੇ ਹਨ। ਕਿਰਪਾ ਕਰਕੇ ਥੋੜ੍ਹੀ ਦੇਰ ਬਾਅਦ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
  privacy: (screen, version, language) =>
    `ਜੋ ਭੇਜਿਆ ਜਾਂਦਾ ਹੈ: ਉੱਪਰ ਤੁਹਾਡੀ ਚੋਣ, ਤੁਹਾਡਾ ਸੁਨੇਹਾ, ਅਤੇ ਜੇ ਤੁਸੀਂ ਲਿਖੋ ਤਾਂ ਨਾਮ ਜਾਂ ਸੰਪਰਕ। ਐਪ ਸਿਰਫ਼ ਇਹ ਜੋੜਦੀ ਹੈ: ਜਿਸ ਪੰਨੇ ਤੋਂ ਤੁਸੀਂ ਆਏ (${screen}), ਐਪ ਦਾ ਵਰਜਨ (${version}) ਅਤੇ ਤੁਹਾਡੇ ਫ਼ੋਨ ਦੀ ਭਾਸ਼ਾ (${language})। ਕੋਈ ਡਿਵਾਈਸ ਪਛਾਣ, ਥਾਂ ਜਾਂ ਖਾਤੇ ਦੀ ਜਾਣਕਾਰੀ ਨਹੀਂ ਭੇਜੀ ਜਾਂਦੀ, ਅਤੇ ਤੁਹਾਡਾ ਇੰਟਰਨੈੱਟ ਪਤਾ ਇਸ ਦੇ ਨਾਲ ਸੰਭਾਲਿਆ ਨਹੀਂ ਜਾਂਦਾ।`,
  link: LINK.pa,
  done: 'ਹੋ ਗਿਆ',
  errChoose: 'ਚੁਣੋ ਕਿ ਤੁਹਾਡਾ ਸੁਝਾਅ ਕਿਸ ਬਾਰੇ ਹੈ।',
  errEmpty: 'ਪਹਿਲਾਂ ਕੁਝ ਸ਼ਬਦ ਲਿਖੋ।',
  errAtMost: (n) => `ਕਿਰਪਾ ਕਰਕੇ ਵੱਧ ਤੋਂ ਵੱਧ ${n} ਅੱਖਰ।`,
  categories: { gurbani: 'ਗੁਰਬਾਣੀ ਜਾਂ ਲਿਖਤ ਦੀ ਗ਼ਲਤੀ', audio: 'ਕੀਰਤਨ ਜਾਂ ਆਵਾਜ਼ ਦੀ ਸਮੱਸਿਆ', translation: 'ਅਨੁਵਾਦ ਜਾਂ ਅਰਥ', bug: 'ਐਪ ਵਿੱਚ ਨੁਕਸ', idea: 'ਵਿਚਾਰ' },
  screens: {
    home: 'ਮੁੱਖ', nitnem: 'ਨਿਤਨੇਮ', bani: 'ਬਾਣੀ ਪੜ੍ਹਨ ਵਾਲਾ ਪੰਨਾ', listen: 'ਸੁਣੋ', simran: 'ਸਿਮਰਨ', more: 'ਹੋਰ',
    hukamnama: 'ਹੁਕਮਨਾਮਾ', sggs: 'ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ', ang: 'ਅੰਗ ਪੜ੍ਹਨ ਵਾਲਾ ਪੰਨਾ', sakhis: 'ਸਾਖੀਆਂ', gurus: 'ਗੁਰੂ ਸਾਹਿਬਾਨ', other: 'ਹੋਰ',
  },
};

const HI: FeedbackWords = {
  title: 'सुझाव भेजें',
  intro: 'गुरबाणी या अनुवाद में कोई गलती दिखी, कोई कीर्तन नहीं चलता, या कोई विचार है? यहाँ बताएँ। हर संदेश पढ़ा जाता है।',
  off: 'सुझाव भेजना अभी उपलब्ध नहीं है।',
  noServer: 'सुझाव भेजने के लिए ऐप का अपने सर्वर से जुड़ा होना ज़रूरी है, जो इस वर्शन में नहीं है।',
  category: 'यह किस बारे में है?',
  text: 'आपका संदेश',
  textHint: 'अगर यह किसी बाणी, अंग, शब्द या पंक्ति के बारे में है तो कृपया बताएँ कि कौन सी।',
  contact: 'आपका नाम या संपर्क (ज़रूरी नहीं)',
  contactHint: 'केवल अगर आप जवाब चाहते हैं। गुमनाम रहने के लिए खाली छोड़ें।',
  send: 'सुझाव भेजें',
  sending: 'भेजा जा रहा है…',
  thanks: 'धन्यवाद। आपका सुझाव भेज दिया गया है और ध्यान से पढ़ा जाएगा।',
  again: 'एक और भेजें',
  failed: 'भेजा नहीं जा सका। कृपया अपना इंटरनेट जाँचकर फिर से कोशिश करें।',
  limited: 'आपने थोड़े समय में बहुत सुझाव भेज दिए हैं। कृपया थोड़ी देर बाद फिर से कोशिश करें।',
  privacy: (screen, version, language) =>
    `जो भेजा जाता है: ऊपर आपकी चुनी हुई बात, आपका संदेश, और अगर आप लिखें तो नाम या संपर्क। ऐप केवल यह जोड़ती है: जिस पन्ने से आप आए (${screen}), ऐप का वर्शन (${version}) और आपके फ़ोन की भाषा (${language})। कोई डिवाइस पहचान, स्थान या खाते की जानकारी नहीं भेजी जाती, और आपका इंटरनेट पता इसके साथ सहेजा नहीं जाता।`,
  link: LINK.hi,
  done: 'हो गया',
  errChoose: 'चुनें कि आपका सुझाव किस बारे में है।',
  errEmpty: 'पहले कुछ शब्द लिखें।',
  errAtMost: (n) => `कृपया अधिकतम ${n} अक्षर।`,
  categories: { gurbani: 'गुरबाणी या लिखावट की गलती', audio: 'कीर्तन या आवाज़ की समस्या', translation: 'अनुवाद या अर्थ', bug: 'ऐप में खराबी', idea: 'विचार' },
  screens: {
    home: 'होम', nitnem: 'नितनेम', bani: 'बाणी पढ़ने वाला पन्ना', listen: 'सुनें', simran: 'सिमरन', more: 'और',
    hukamnama: 'हुकमनामा', sggs: 'गुरु ग्रंथ साहिब', ang: 'अंग पढ़ने वाला पन्ना', sakhis: 'साखियाँ', gurus: 'गुरु साहिबान', other: 'अन्य',
  },
};

const FEEDBACK: Record<Lang, FeedbackWords> = { en: EN, pa: PA, hi: HI };
export const feedbackWords = (lang: Lang): FeedbackWords => FEEDBACK[lang] ?? EN;
export const FEEDBACK_PA = PA;
export const FEEDBACK_HI = HI;

// The message of a draft problem (from draftError in ./logic.ts) in the app language.
export function draftErrorText(e: { field: string; msg: string }, d: Draft, w: FeedbackWords, max: { text: number; contact: number }): string {
  if (e.field === 'category') return w.errChoose;
  if (e.field === 'text') return d.text.length > max.text ? w.errAtMost(max.text) : w.errEmpty;
  return w.errAtMost(max.contact);
}
