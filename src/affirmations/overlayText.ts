// Words for showing positive affirmations over other apps (Android only), in English, Punjabi and Hindi.
// Plain and honest: what is asked, why, what it does not do. No claim about the mind or health anywhere (a test checks).
// The Punjabi and Hindi lines are our own first version: NEEDS CHECK by a native speaker (see docs/AFFIRMATIONS.md).
import { t3, type L3 } from './everywhereText.ts';
export { t3 };
export type { L3 };

export const O = {
  title: { en: 'Over other apps', pa: 'ਹੋਰ ਐਪਾਂ ਉੱਤੇ', hi: 'दूसरे ऐप के ऊपर' },
  androidOnly: {
    en: 'Showing words over other apps works only in the Android app. On the web and on iPhone the words show inside this app only.',
    pa: 'ਹੋਰ ਐਪਾਂ ਉੱਤੇ ਸ਼ਬਦ ਦਿਖਾਉਣਾ ਸਿਰਫ਼ ਐਂਡਰਾਇਡ ਐਪ ਵਿੱਚ ਚੱਲਦਾ ਹੈ। ਵੈੱਬ ਅਤੇ ਆਈਫ਼ੋਨ ਉੱਤੇ ਸ਼ਬਦ ਸਿਰਫ਼ ਇਸ ਐਪ ਦੇ ਅੰਦਰ ਦਿਖਦੇ ਹਨ।',
    hi: 'दूसरे ऐप के ऊपर शब्द दिखाना केवल एंड्रॉइड ऐप में चलता है। वेब और आईफ़ोन पर शब्द केवल इसी ऐप के अंदर दिखते हैं।',
  },
  noModule: {
    en: 'This needs the installed Android app, so it is not available here.',
    pa: 'ਇਸ ਲਈ ਇੰਸਟਾਲ ਕੀਤੀ ਐਂਡਰਾਇਡ ਐਪ ਚਾਹੀਦੀ ਹੈ, ਇਸ ਲਈ ਇੱਥੇ ਉਪਲਬਧ ਨਹੀਂ।',
    hi: 'इसके लिए इंस्टॉल किया हुआ एंड्रॉइड ऐप चाहिए, इसलिए यहाँ उपलब्ध नहीं है।',
  },
  notInBuild: {
    en: 'This version of the app was built without it. Update the app to get it.',
    pa: 'ਐਪ ਦਾ ਇਹ ਰੂਪ ਇਸ ਤੋਂ ਬਿਨਾਂ ਬਣਿਆ ਹੈ। ਇਸਨੂੰ ਲੈਣ ਲਈ ਐਪ ਅੱਪਡੇਟ ਕਰੋ।',
    hi: 'ऐप का यह संस्करण इसके बिना बना है। इसे पाने के लिए ऐप अपडेट करें।',
  },
  toggle: { en: 'Also show words over other apps', pa: 'ਹੋਰ ਐਪਾਂ ਉੱਤੇ ਵੀ ਸ਼ਬਦ ਦਿਖਾਓ', hi: 'दूसरे ऐप के ऊपर भी शब्द दिखाएँ' },
  toggleDetail: {
    en: 'Brief, faint words show over other apps, and carry on after you close this app, until you turn them Off.',
    pa: 'ਛੋਟੇ, ਹਲਕੇ ਸ਼ਬਦ ਹੋਰ ਐਪਾਂ ਉੱਤੇ ਦਿਖਦੇ ਹਨ, ਅਤੇ ਇਸ ਐਪ ਬੰਦ ਕਰਨ ਮਗਰੋਂ ਵੀ ਚੱਲਦੇ ਰਹਿੰਦੇ ਹਨ, ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ ਬੰਦ ਕਰੋ ਨਾ ਦਬਾਓ।',
    hi: 'छोटे, हल्के शब्द दूसरे ऐप के ऊपर दिखते हैं, और इस ऐप को बंद करने के बाद भी चलते रहते हैं, जब तक आप रोकें न दबाएँ।',
  },
  whyTitle: { en: 'Before you allow this', pa: 'ਇਜਾਜ਼ਤ ਦੇਣ ਤੋਂ ਪਹਿਲਾਂ', hi: 'अनुमति देने से पहले' },
  why: {
    en: 'To draw words over other apps, Android needs your permission, called "Display over other apps". Without it the words show only inside this app. The words are faint, one short line at a time, and never take a tap or the keyboard. This does not read anything on your screen. While it runs, a notification stays up with a Stop button, labelled Turn off. You can take the permission back in Android settings at any time.',
    pa: 'ਹੋਰ ਐਪਾਂ ਉੱਤੇ ਸ਼ਬਦ ਦਿਖਾਉਣ ਲਈ ਐਂਡਰਾਇਡ ਨੂੰ ਤੁਹਾਡੀ ਇਜਾਜ਼ਤ ਚਾਹੀਦੀ ਹੈ, ਜਿਸਨੂੰ "ਹੋਰ ਐਪਾਂ ਉੱਤੇ ਦਿਖਾਓ" ਕਹਿੰਦੇ ਹਨ। ਇਸ ਤੋਂ ਬਿਨਾਂ ਸ਼ਬਦ ਸਿਰਫ਼ ਇਸ ਐਪ ਦੇ ਅੰਦਰ ਦਿਖਦੇ ਹਨ। ਸ਼ਬਦ ਹਲਕੇ ਹਨ, ਇੱਕ ਵੇਲੇ ਇੱਕ ਛੋਟੀ ਸਤਰ, ਅਤੇ ਕਦੇ ਛੋਹ ਜਾਂ ਕੀਬੋਰਡ ਨਹੀਂ ਲੈਂਦੇ। ਇਹ ਤੁਹਾਡੀ ਸਕਰੀਨ ਉੱਤੇ ਕੁਝ ਨਹੀਂ ਪੜ੍ਹਦਾ। ਚੱਲਦੇ ਸਮੇਂ ਇੱਕ ਸੂਚਨਾ ਬੰਦ ਕਰੋ ਬਟਨ ਨਾਲ ਦਿਖਦੀ ਰਹਿੰਦੀ ਹੈ। ਤੁਸੀਂ ਕਦੇ ਵੀ ਐਂਡਰਾਇਡ ਸੈਟਿੰਗਾਂ ਵਿੱਚ ਇਜਾਜ਼ਤ ਵਾਪਸ ਲੈ ਸਕਦੇ ਹੋ।',
    hi: 'दूसरे ऐप के ऊपर शब्द दिखाने के लिए एंड्रॉइड को आपकी अनुमति चाहिए, जिसे "दूसरे ऐप के ऊपर दिखाएँ" कहते हैं। इसके बिना शब्द केवल इसी ऐप के अंदर दिखते हैं। शब्द हल्के हैं, एक समय में एक छोटी पंक्ति, और कभी टैप या कीबोर्ड नहीं लेते। यह आपकी स्क्रीन पर कुछ नहीं पढ़ता। चलते समय एक सूचना रोकें बटन के साथ दिखती रहती है। आप कभी भी एंड्रॉइड सेटिंग्स में अनुमति वापस ले सकते हैं।',
  },
  allow: { en: 'Allow in Settings', pa: 'ਸੈਟਿੰਗਾਂ ਵਿੱਚ ਇਜਾਜ਼ਤ ਦਿਓ', hi: 'सेटिंग्स में अनुमति दें' },
  notNow: { en: 'Not now', pa: 'ਹੁਣ ਨਹੀਂ', hi: 'अभी नहीं' },
  allowed: { en: 'Allowed: words can show over other apps.', pa: 'ਇਜਾਜ਼ਤ ਮਿਲ ਗਈ: ਸ਼ਬਦ ਹੋਰ ਐਪਾਂ ਉੱਤੇ ਦਿਖ ਸਕਦੇ ਹਨ।', hi: 'अनुमति मिल गई: शब्द दूसरे ऐप के ऊपर दिख सकते हैं।' },
  notAllowed: { en: 'Not allowed yet: the words show only inside this app.', pa: 'ਅਜੇ ਇਜਾਜ਼ਤ ਨਹੀਂ: ਸ਼ਬਦ ਸਿਰਫ਼ ਇਸ ਐਪ ਦੇ ਅੰਦਰ ਦਿਖਦੇ ਹਨ।', hi: 'अभी अनुमति नहीं: शब्द केवल इसी ऐप के अंदर दिखते हैं।' },
  how: {
    en: 'It runs all day while the Positive affirmations switch is On (the voice can stay off), and stops when you switch it Off in the app or press Turn off in the notification.',
    pa: 'ਇਹ ਸਾਰਾ ਦਿਨ ਚੱਲਦਾ ਹੈ ਜਦੋਂ ਤੱਕ ਸਕਾਰਾਤਮਕ ਪੁਸ਼ਟੀਆਂ ਦਾ ਸਵਿੱਚ ਚਾਲੂ ਹੈ (ਆਵਾਜ਼ ਬੰਦ ਰਹਿ ਸਕਦੀ ਹੈ), ਅਤੇ ਐਪ ਵਿੱਚ ਬੰਦ ਕਰਨ ਜਾਂ ਸੂਚਨਾ ਵਿੱਚ ਬੰਦ ਕਰੋ ਦਬਾਉਣ ਨਾਲ ਰੁਕਦਾ ਹੈ।',
    hi: 'यह पूरे दिन चलता है जब तक सकारात्मक पुष्टियों का स्विच चालू है (आवाज़ बंद रह सकती है), और ऐप में बंद करने या सूचना में बंद करें दबाने से रुकता है।',
  },
  openStart: { en: 'Open Background voice to start', pa: 'ਸ਼ੁਰੂ ਕਰਨ ਲਈ ਪਿਛੋਕੜ ਦੀ ਆਵਾਜ਼ ਖੋਲ੍ਹੋ', hi: 'शुरू करने के लिए पृष्ठभूमि की आवाज़ खोलें' },
  limits: {
    en: 'The safety limits are the same as inside the app and cannot be changed: one short line at a time, at least 4 seconds apart, faint, with soft fades and no flashing.',
    pa: 'ਸੁਰੱਖਿਆ ਹੱਦਾਂ ਐਪ ਦੇ ਅੰਦਰ ਵਾਲੀਆਂ ਹੀ ਹਨ ਅਤੇ ਬਦਲੀਆਂ ਨਹੀਂ ਜਾ ਸਕਦੀਆਂ: ਇੱਕ ਵੇਲੇ ਇੱਕ ਛੋਟੀ ਸਤਰ, ਘੱਟੋ-ਘੱਟ 4 ਸਕਿੰਟ ਦੇ ਫ਼ਰਕ ਨਾਲ, ਹਲਕੀ, ਨਰਮ ਫ਼ੇਡ ਨਾਲ, ਬਿਨਾਂ ਝਪਕੇ।',
    hi: 'सुरक्षा सीमाएँ ऐप के अंदर वाली ही हैं और बदली नहीं जा सकतीं: एक समय में एक छोटी पंक्ति, कम से कम 4 सेकंड के अंतर पर, हल्की, कोमल फ़ेड के साथ, बिना झपकी के।',
  },
} as const;
