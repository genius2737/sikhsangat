// Words for changing affirmation lists and for the background layer's list, in English, Punjabi and Hindi.
// The Punjabi and Hindi lines are our own first version: NEEDS CHECK by a native speaker (see notes and docs/AFFIRMATIONS.md).
// No medical or "subliminal" claims anywhere (a test checks).
import type { L3 } from './everywhereText';

export const EDIT = {
  change: { en: 'Change this list', pa: 'ਇਹ ਸੂਚੀ ਬਦਲੋ', hi: 'यह सूची बदलें' },
  editHere: { en: 'Change any line with the pencil, or add your own below. The first change makes your own version; the original list stays safe and can be brought back.', pa: 'ਪੈਨਸਿਲ ਨਾਲ ਕੋਈ ਵੀ ਸਤਰ ਬਦਲੋ, ਜਾਂ ਹੇਠਾਂ ਆਪਣੀ ਸਤਰ ਜੋੜੋ। ਪਹਿਲੇ ਬਦਲਾਅ ਨਾਲ ਤੁਹਾਡਾ ਆਪਣਾ ਰੂਪ ਬਣਦਾ ਹੈ; ਅਸਲ ਸੂਚੀ ਸੁਰੱਖਿਅਤ ਰਹਿੰਦੀ ਹੈ ਅਤੇ ਵਾਪਸ ਲਿਆਂਦੀ ਜਾ ਸਕਦੀ ਹੈ।', hi: 'पेंसिल से कोई भी पंक्ति बदलें, या नीचे अपनी पंक्ति जोड़ें। पहले बदलाव से आपका अपना रूप बनता है; मूल सूची सुरक्षित रहती है और वापस लाई जा सकती है।' },
  changing: { en: 'This is your own version. The original list stays safe and can be brought back.', pa: 'ਇਹ ਤੁਹਾਡਾ ਆਪਣਾ ਰੂਪ ਹੈ। ਅਸਲ ਸੂਚੀ ਸੁਰੱਖਿਅਤ ਰਹਿੰਦੀ ਹੈ ਅਤੇ ਵਾਪਸ ਲਿਆਂਦੀ ਜਾ ਸਕਦੀ ਹੈ।', hi: 'यह आपका अपना रूप है। मूल सूची सुरक्षित रहती है और वापस लाई जा सकती है।' },
  reset: { en: 'Back to the original', pa: 'ਅਸਲ ਸੂਚੀ ਤੇ ਵਾਪਸ', hi: 'मूल सूची पर वापस' },
  resetSure: { en: 'Tap again to drop your changes', pa: 'ਬਦਲਾਅ ਹਟਾਉਣ ਲਈ ਦੁਬਾਰਾ ਛੋਹੋ', hi: 'बदलाव हटाने के लिए फिर से छुएँ' },
  duplicate: { en: 'Make a copy', pa: 'ਨਕਲ ਬਣਾਓ', hi: 'प्रतिलिपि बनाएँ' },
  copyOf: { en: 'Copy of', pa: 'ਨਕਲ:', hi: 'प्रतिलिपि:' },
  language: { en: 'Language of this list', pa: 'ਇਸ ਸੂਚੀ ਦੀ ਭਾਸ਼ਾ', hi: 'इस सूची की भाषा' },
  langs: {
    en: { en: 'English', pa: 'ਅੰਗਰੇਜ਼ੀ', hi: 'अंग्रेज़ी' },
    pa: { en: 'Punjabi', pa: 'ਪੰਜਾਬੀ', hi: 'पंजाबी' },
    hi: { en: 'Hindi', pa: 'ਹਿੰਦੀ', hi: 'हिंदी' },
  } as Record<'en' | 'pa' | 'hi', L3>,
  lineOn: { en: 'Show this line', pa: 'ਇਹ ਸਤਰ ਦਿਖਾਓ', hi: 'यह पंक्ति दिखाएँ' },
  editLine: { en: 'Edit', pa: 'ਬਦਲੋ', hi: 'बदलें' },
  done: { en: 'Done', pa: 'ਹੋ ਗਿਆ', hi: 'हो गया' },
  restoreLine: { en: 'Restore original', pa: 'ਅਸਲ ਵਾਪਸ ਲਿਆਓ', hi: 'मूल वापस लाएँ' },
  autosaved: { en: 'Your changes are saved as you type.', pa: 'ਤੁਹਾਡੇ ਬਦਲਾਅ ਲਿਖਦੇ ਸਾਰ ਸੰਭਾਲੇ ਜਾਂਦੇ ਹਨ।', hi: 'आपके बदलाव लिखते ही सहेज लिए जाते हैं।' },
  changedTag: { en: 'Changed by you', pa: 'ਤੁਹਾਡੇ ਵੱਲੋਂ ਬਦਲੀ', hi: 'आपने बदली' },
  seen: { en: 'Seen', pa: 'ਦਿਖੀ', hi: 'दिखी' },
  times: { en: 'times', pa: 'ਵਾਰ', hi: 'बार' },
  addMany: { en: 'Add lines. Put a semicolon or a new line between them.', pa: 'ਸਤਰਾਂ ਜੋੜੋ। ਦੋ ਸਤਰਾਂ ਵਿਚਕਾਰ ਸੈਮੀਕੋਲਨ ਜਾਂ ਨਵੀਂ ਲਾਈਨ ਪਾਓ।', hi: 'पंक्तियाँ जोड़ें। दो पंक्तियों के बीच अर्धविराम या नई लाइन रखें।' },
  limits: { en: 'Up to 100 lines in a list, 140 letters in a line, 30 lists.', pa: 'ਇੱਕ ਸੂਚੀ ਵਿੱਚ 100 ਸਤਰਾਂ ਤੱਕ, ਇੱਕ ਸਤਰ ਵਿੱਚ 140 ਅੱਖਰ, 30 ਸੂਚੀਆਂ।', hi: 'एक सूची में 100 पंक्तियाँ, एक पंक्ति में 140 अक्षर, 30 सूचियाँ।' },
  added: { en: 'added', pa: 'ਜੋੜੀਆਂ', hi: 'जोड़ी गईं' },
  skipped: { en: 'not added (empty, too long, or Gurbani)', pa: 'ਨਹੀਂ ਜੋੜੀਆਂ (ਖ਼ਾਲੀ, ਬਹੁਤ ਲੰਮੀਆਂ, ਜਾਂ ਗੁਰਬਾਣੀ)', hi: 'नहीं जोड़ी गईं (खाली, बहुत लंबी, या गुरबाणी)' },
  // The background layer's list and status
  source: { en: 'Which words', pa: 'ਕਿਹੜੇ ਸ਼ਬਦ', hi: 'कौन से शब्द' },
  ownerList: { en: 'The Sangat Saathi list', pa: 'ਸੰਗਤ ਸਾਥੀ ਦੀ ਸੂਚੀ', hi: 'संगत साथी की सूची' }, // NEEDS CHECK (job 217)
  readyPrefix: { en: 'Ready list', pa: 'ਤਿਆਰ ਸੂਚੀ', hi: 'तैयार सूची' },
  active: { en: 'Active', pa: 'ਚਾਲੂ', hi: 'चालू' },
  showing: { en: 'showing', pa: 'ਦਿਖ ਰਹੀਆਂ', hi: 'दिख रही हैं' },
  messages: { en: 'messages', pa: 'ਸਤਰਾਂ', hi: 'पंक्तियाँ' },
  every: { en: 'every', pa: 'ਹਰ', hi: 'हर' },
  seconds: { en: 'seconds', pa: 'ਸਕਿੰਟ', hi: 'सेकंड' },
  stop: { en: 'Stop', pa: 'ਬੰਦ ਕਰੋ', hi: 'रोकें' },
  perHour: { en: 'lines an hour', pa: 'ਸਤਰਾਂ ਪ੍ਰਤੀ ਘੰਟਾ', hi: 'पंक्तियाँ प्रति घंटा' },
  position: { en: 'Where on the screen', pa: 'ਸਕਰੀਨ ਤੇ ਕਿੱਥੇ', hi: 'स्क्रीन पर कहाँ' },
  places: {
    any: { en: 'Anywhere in the middle', pa: 'ਵਿਚਕਾਰਲੇ ਹਿੱਸੇ ਵਿੱਚ ਕਿਤੇ ਵੀ', hi: 'बीच के हिस्से में कहीं भी' },
    top: { en: 'Higher', pa: 'ਉੱਪਰ', hi: 'ऊपर' },
    middle: { en: 'Middle', pa: 'ਵਿਚਕਾਰ', hi: 'बीच में' },
    low: { en: 'Lower', pa: 'ਹੇਠਾਂ', hi: 'नीचे' },
  } as Record<'any' | 'top' | 'middle' | 'low', L3>,
  size: { en: 'Text size', pa: 'ਅੱਖਰਾਂ ਦਾ ਆਕਾਰ', hi: 'अक्षरों का आकार' },
  sizes: {
    small: { en: 'Small', pa: 'ਛੋਟਾ', hi: 'छोटा' },
    medium: { en: 'Medium', pa: 'ਦਰਮਿਆਨਾ', hi: 'मध्यम' },
    large: { en: 'Large', pa: 'ਵੱਡਾ', hi: 'बड़ा' },
  } as Record<'small' | 'medium' | 'large', L3>,
  strength: { en: 'How faint', pa: 'ਕਿੰਨੇ ਹਲਕੇ', hi: 'कितने हल्के' },
  strengths: {
    softer: { en: 'Fainter', pa: 'ਹੋਰ ਹਲਕੇ', hi: 'और हल्के' },
    normal: { en: 'Normal', pa: 'ਆਮ', hi: 'सामान्य' },
    clearer: { en: 'Clearer', pa: 'ਸਾਫ਼', hi: 'स्पष्ट' },
  } as Record<'softer' | 'normal' | 'clearer', L3>,
  strengthHelp: { en: 'Even the clearest setting stays faint. This limit cannot be raised.', pa: 'ਸਭ ਤੋਂ ਸਾਫ਼ ਸੈਟਿੰਗ ਵੀ ਹਲਕੀ ਹੀ ਰਹਿੰਦੀ ਹੈ। ਇਹ ਹੱਦ ਵਧਾਈ ਨਹੀਂ ਜਾ ਸਕਦੀ।', hi: 'सबसे स्पष्ट सेटिंग भी हल्की ही रहती है। यह सीमा बढ़ाई नहीं जा सकती।' },
  permTitle: { en: 'What this needs', pa: 'ਇਸ ਲਈ ਕੀ ਚਾਹੀਦਾ ਹੈ', hi: 'इसके लिए क्या चाहिए' },
  perm: { en: 'Nothing from your phone. The words show only inside this app and no permission is asked, unless you choose to show them over other apps (Android app only, below). They start again with the app while it is switched on.', pa: 'ਤੁਹਾਡੇ ਫ਼ੋਨ ਤੋਂ ਕੁਝ ਨਹੀਂ। ਸ਼ਬਦ ਸਿਰਫ਼ ਇਸ ਐਪ ਦੇ ਅੰਦਰ ਦਿਖਦੇ ਹਨ ਅਤੇ ਕੋਈ ਇਜਾਜ਼ਤ ਨਹੀਂ ਮੰਗੀ ਜਾਂਦੀ, ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ ਉਹਨਾਂ ਨੂੰ ਹੋਰ ਐਪਾਂ ਉੱਤੇ ਦਿਖਾਉਣਾ ਨਾ ਚੁਣੋ (ਸਿਰਫ਼ ਐਂਡਰਾਇਡ ਐਪ, ਹੇਠਾਂ)। ਜਦੋਂ ਤੱਕ ਇਹ ਚਾਲੂ ਹੈ, ਐਪ ਨਾਲ ਦੁਬਾਰਾ ਸ਼ੁਰੂ ਹੁੰਦੇ ਹਨ।', hi: 'आपके फ़ोन से कुछ नहीं। शब्द केवल इसी ऐप के अंदर दिखते हैं और कोई अनुमति नहीं माँगी जाती, जब तक आप उन्हें दूसरे ऐप के ऊपर दिखाना न चुनें (केवल एंड्रॉइड ऐप, नीचे)। जब तक यह चालू है, ऐप के साथ फिर शुरू होते हैं।' },
  noneOn: { en: 'No lines are switched on in this list, so nothing is shown.', pa: 'ਇਸ ਸੂਚੀ ਵਿੱਚ ਕੋਈ ਸਤਰ ਚਾਲੂ ਨਹੀਂ, ਇਸ ਲਈ ਕੁਝ ਨਹੀਂ ਦਿਸੇਗਾ।', hi: 'इस सूची में कोई पंक्ति चालू नहीं है, इसलिए कुछ नहीं दिखेगा।' },
} as const;
