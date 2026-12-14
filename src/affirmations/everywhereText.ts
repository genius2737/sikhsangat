// Words for background affirmations, in English, Punjabi and Hindi. No medical or "subliminal" claims anywhere (a test checks).
// The Punjabi and Hindi lines are our own first version: NEEDS CHECK by a native speaker (see docs/AFFIRMATIONS.md).
import type { ScreenGroup, Speed } from './everywhere';

export type L3 = { en: string; pa: string; hi: string };
export type Lang = keyof L3;

export const TEXT = {
  title: { en: 'Background affirmations', pa: 'ਪਿਛੋਕੜ ਦੇ ਸ਼ਬਦ', hi: 'पृष्ठभूमि के सकारात्मक शब्द' },
  intro: {
    en: 'Short, kind words from your own list come and go faintly behind every screen. They never block a tap.',
    pa: 'ਤੁਹਾਡੀ ਆਪਣੀ ਸੂਚੀ ਦੇ ਛੋਟੇ, ਸ਼ੁਭ ਸ਼ਬਦ ਹਰ ਸਕਰੀਨ ਦੇ ਪਿੱਛੇ ਹਲਕੇ ਜਿਹੇ ਆਉਂਦੇ ਤੇ ਜਾਂਦੇ ਹਨ। ਇਹ ਕਦੇ ਛੋਹ ਨੂੰ ਨਹੀਂ ਰੋਕਦੇ।',
    hi: 'आपकी अपनी सूची के छोटे, अच्छे शब्द हर स्क्रीन के पीछे हल्के से आते और जाते हैं। ये कभी टैप को नहीं रोकते।',
  },
  on: { en: 'Show background affirmations', pa: 'ਪਿਛੋਕੜ ਦੇ ਸ਼ਬਦ ਦਿਖਾਓ', hi: 'पृष्ठभूमि के शब्द दिखाएँ' },
  pause: { en: 'Pause affirmations', pa: 'ਸ਼ਬਦ ਰੋਕੋ', hi: 'शब्द रोकें' },
  pauseHelp: { en: 'Stops them at once. Switch it off to carry on.', pa: 'ਇਕਦਮ ਰੋਕਦਾ ਹੈ। ਜਾਰੀ ਰੱਖਣ ਲਈ ਇਸਨੂੰ ਬੰਦ ਕਰੋ।', hi: 'तुरंत रोकता है। जारी रखने के लिए इसे बंद करें।' },
  speed: { en: 'Speed', pa: 'ਰਫ਼ਤਾਰ', hi: 'गति' },
  speeds: {
    slow: { en: 'Slow', pa: 'ਹੌਲੀ', hi: 'धीमी' },
    normal: { en: 'Normal', pa: 'ਆਮ', hi: 'सामान्य' },
    quick: { en: 'Quick', pa: 'ਤੇਜ਼', hi: 'तेज़' },
  } as Record<Speed, L3>,
  speedHelp: { en: 'Even the quick speed shows at most one line every 4 seconds. The safety limits cannot be changed.', pa: 'ਤੇਜ਼ ਰਫ਼ਤਾਰ ਵਿੱਚ ਵੀ 4 ਸਕਿੰਟ ਵਿੱਚ ਇੱਕ ਤੋਂ ਵੱਧ ਸਤਰ ਨਹੀਂ ਆਉਂਦੀ। ਸੁਰੱਖਿਆ ਹੱਦਾਂ ਬਦਲੀਆਂ ਨਹੀਂ ਜਾ ਸਕਦੀਆਂ।', hi: 'तेज़ गति में भी 4 सेकंड में एक से ज़्यादा पंक्ति नहीं आती। सुरक्षा सीमाएँ बदली नहीं जा सकतीं।' },
  list: { en: 'Which list', pa: 'ਕਿਹੜੀ ਸੂਚੀ', hi: 'कौन सी सूची' },
  all: { en: 'All', pa: 'ਸਾਰੀਆਂ', hi: 'सभी' },
  noLines: { en: 'No lines yet. They are added in the dashboard, so nothing is shown.', pa: 'ਅਜੇ ਕੋਈ ਸਤਰ ਨਹੀਂ। ਇਹ ਡੈਸ਼ਬੋਰਡ ਵਿੱਚ ਜੋੜੀਆਂ ਜਾਂਦੀਆਂ ਹਨ, ਇਸ ਲਈ ਕੁਝ ਨਹੀਂ ਦਿਸੇਗਾ।', hi: 'अभी कोई पंक्ति नहीं। ये डैशबोर्ड में जोड़ी जाती हैं, इसलिए कुछ नहीं दिखेगा।' },
  exclude: { en: 'Do not show on these screens', pa: 'ਇਹਨਾਂ ਸਕਰੀਨਾਂ ਉੱਤੇ ਨਾ ਦਿਖਾਓ', hi: 'इन स्क्रीनों पर न दिखाएँ' },
  groups: {
    home: { en: 'Home', pa: 'ਮੁੱਖ ਪੰਨਾ', hi: 'होम' },
    listen: { en: 'Listen and radio', pa: 'ਸੁਣੋ ਤੇ ਰੇਡੀਓ', hi: 'सुनें और रेडियो' },
    library: { en: 'Library', pa: 'ਲਾਇਬ੍ਰੇਰੀ', hi: 'लाइब्रेरी' },
    learn: { en: 'Learn', pa: 'ਸਿੱਖੋ', hi: 'सीखें' },
    harmonium: { en: 'Harmonium', pa: 'ਹਾਰਮੋਨੀਅਮ', hi: 'हारमोनियम' },
    more: { en: 'More', pa: 'ਹੋਰ', hi: 'और' },
    settings: { en: 'Settings', pa: 'ਸੈਟਿੰਗਾਂ', hi: 'सेटिंग्स' },
    other: { en: 'Other screens', pa: 'ਹੋਰ ਸਕਰੀਨਾਂ', hi: 'अन्य स्क्रीन' },
  } as Record<ScreenGroup, L3>,
  over: { en: 'Also over reading and while audio plays', pa: 'ਪੜ੍ਹਨ ਵੇਲੇ ਤੇ ਆਡੀਓ ਚੱਲਣ ਵੇਲੇ ਵੀ', hi: 'पढ़ते समय और ऑडियो चलते समय भी' },
  overHelp: { en: 'Off by default. Normally nothing is drawn over Gurbani text, kirtan, text boxes or while audio plays.', pa: 'ਮੂਲ ਰੂਪ ਵਿੱਚ ਬੰਦ। ਆਮ ਤੌਰ ਤੇ ਗੁਰਬਾਣੀ ਦੇ ਪਾਠ, ਕੀਰਤਨ, ਲਿਖਣ ਵਾਲੇ ਡੱਬਿਆਂ ਜਾਂ ਆਡੀਓ ਚੱਲਣ ਵੇਲੇ ਕੁਝ ਨਹੀਂ ਦਿਖਦਾ।', hi: 'डिफ़ॉल्ट रूप से बंद। सामान्यतः गुरबाणी के पाठ, कीर्तन, टेक्स्ट बॉक्स या ऑडियो चलते समय कुछ नहीं दिखता।' },
  noticeTitle: { en: 'Before you start: moving words', pa: 'ਸ਼ੁਰੂ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ: ਹਿਲਦੇ ਸ਼ਬਦ', hi: 'शुरू करने से पहले: हिलते शब्द' },
  notice: {
    en: 'Faint words will fade in and out on your screen. They are slow and soft, never flashing, and never more than one line at a time. If you have photosensitive epilepsy or find moving images uncomfortable, please do not use this. You can pause or switch it off at any time. It is a gentle reminder, not a treatment, and nothing in the app claims it changes your mind.',
    pa: 'ਹਲਕੇ ਸ਼ਬਦ ਤੁਹਾਡੀ ਸਕਰੀਨ ਉੱਤੇ ਹੌਲੀ-ਹੌਲੀ ਆਉਣਗੇ ਤੇ ਜਾਣਗੇ। ਇਹ ਨਰਮ ਹਨ, ਕਦੇ ਝਪਕਦੇ ਨਹੀਂ, ਤੇ ਇੱਕ ਵੇਲੇ ਇੱਕ ਹੀ ਸਤਰ ਹੁੰਦੀ ਹੈ। ਜੇ ਤੁਹਾਨੂੰ ਰੌਸ਼ਨੀ ਨਾਲ ਦੌਰੇ ਪੈਂਦੇ ਹਨ ਜਾਂ ਹਿਲਦੀਆਂ ਤਸਵੀਰਾਂ ਤੋਂ ਬੇਆਰਾਮੀ ਹੁੰਦੀ ਹੈ, ਤਾਂ ਇਸਨੂੰ ਨਾ ਵਰਤੋ। ਤੁਸੀਂ ਕਦੇ ਵੀ ਰੋਕ ਜਾਂ ਬੰਦ ਕਰ ਸਕਦੇ ਹੋ। ਇਹ ਇੱਕ ਨਰਮ ਯਾਦ-ਦਹਾਨੀ ਹੈ, ਇਲਾਜ ਨਹੀਂ।',
    hi: 'हल्के शब्द आपकी स्क्रीन पर धीरे-धीरे आएँगे और जाएँगे। ये कोमल हैं, कभी झपकते नहीं, और एक समय में केवल एक पंक्ति होती है। यदि आपको रोशनी से दौरे पड़ते हैं या हिलती तस्वीरें असहज करती हैं, तो इसे न चलाएँ। आप कभी भी रोक या बंद कर सकते हैं। यह एक कोमल याद दिलाने वाली सुविधा है, इलाज नहीं।',
  },
  accept: { en: 'I understand, start', pa: 'ਮੈਂ ਸਮਝ ਗਿਆ/ਗਈ, ਸ਼ੁਰੂ ਕਰੋ', hi: 'मैं समझ गया/गई, शुरू करें' },
  cancel: { en: 'Not now', pa: 'ਹੁਣ ਨਹੀਂ', hi: 'अभी नहीं' },
  off: { en: 'Background affirmations are not switched on yet.', pa: 'ਪਿਛੋਕੜ ਦੇ ਸ਼ਬਦ ਅਜੇ ਚਾਲੂ ਨਹੀਂ ਕੀਤੇ ਗਏ।', hi: 'पृष्ठभूमि के शब्द अभी चालू नहीं किए गए हैं।' },
  reducedMotion: { en: 'Your device asks for less motion, so a single steady faint line is shown and it changes slowly.', pa: 'ਤੁਹਾਡਾ ਯੰਤਰ ਘੱਟ ਹਿਲਜੁਲ ਮੰਗਦਾ ਹੈ, ਇਸ ਲਈ ਇੱਕ ਟਿਕੀ ਹੋਈ ਹਲਕੀ ਸਤਰ ਦਿਖਦੀ ਹੈ ਜੋ ਹੌਲੀ ਬਦਲਦੀ ਹੈ।', hi: 'आपका उपकरण कम गति माँगता है, इसलिए एक स्थिर हल्की पंक्ति दिखती है जो धीरे बदलती है।' },
} as const;

export const t3 = (x: L3, lang: string): string => (lang === 'pa' ? x.pa : lang === 'hi' ? x.hi : x.en);
