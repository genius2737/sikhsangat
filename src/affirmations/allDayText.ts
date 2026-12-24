// Words for the one On/Off of Positive affirmations, all day over other apps (Android), in English, Punjabi and Hindi, and
// what the Android notification says. Plain and honest: no claim about the mind or health anywhere (a test checks).
// The Punjabi and Hindi lines are our own first version: NEEDS CHECK by a native speaker (see docs/AFFIRMATIONS.md).
import { t3, type L3 } from './everywhereText.ts';
export { t3 };

export const A = {
  switchLabel: { en: 'Positive affirmations', pa: 'ਸਕਾਰਾਤਮਕ ਪੁਸ਼ਟੀਆਂ', hi: 'सकारात्मक पुष्टियाँ' },
  onDetail: {
    en: 'On: faint words show on every screen, also over other apps and after you close this app, all day until you turn them Off here or in the notification.',
    pa: 'ਚਾਲੂ: ਹਲਕੇ ਸ਼ਬਦ ਹਰ ਸਕਰੀਨ ਉੱਤੇ ਦਿਖਦੇ ਹਨ, ਹੋਰ ਐਪਾਂ ਉੱਤੇ ਵੀ ਅਤੇ ਇਹ ਐਪ ਬੰਦ ਕਰਨ ਮਗਰੋਂ ਵੀ, ਸਾਰਾ ਦਿਨ, ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ ਇੱਥੇ ਜਾਂ ਸੂਚਨਾ ਵਿੱਚ ਬੰਦ ਨਾ ਕਰੋ।',
    hi: 'चालू: हल्के शब्द हर स्क्रीन पर दिखते हैं, दूसरे ऐप के ऊपर भी और यह ऐप बंद करने के बाद भी, पूरे दिन, जब तक आप यहाँ या सूचना में बंद न करें।',
  },
  offDetail: { en: 'Off: nothing shows and nothing runs.', pa: 'ਬੰਦ: ਕੁਝ ਨਹੀਂ ਦਿਖਦਾ ਅਤੇ ਕੁਝ ਨਹੀਂ ਚੱਲਦਾ।', hi: 'बंद: कुछ नहीं दिखता और कुछ नहीं चलता।' },
  needsAndroid: {
    en: 'Words on every screen all day, over other apps and after the app is closed, need the Android app. On the web and on iPhone the words show only inside this app while it is open.',
    pa: 'ਸਾਰਾ ਦਿਨ ਹਰ ਸਕਰੀਨ ਉੱਤੇ, ਹੋਰ ਐਪਾਂ ਉੱਤੇ ਅਤੇ ਐਪ ਬੰਦ ਹੋਣ ਮਗਰੋਂ ਸ਼ਬਦਾਂ ਲਈ ਐਂਡਰਾਇਡ ਐਪ ਚਾਹੀਦੀ ਹੈ। ਵੈੱਬ ਅਤੇ ਆਈਫ਼ੋਨ ਉੱਤੇ ਸ਼ਬਦ ਸਿਰਫ਼ ਇਸ ਐਪ ਦੇ ਅੰਦਰ ਦਿਖਦੇ ਹਨ, ਜਦੋਂ ਤੱਕ ਇਹ ਖੁੱਲ੍ਹੀ ਹੈ।',
    hi: 'पूरे दिन हर स्क्रीन पर, दूसरे ऐप के ऊपर और ऐप बंद होने के बाद शब्दों के लिए एंड्रॉइड ऐप चाहिए। वेब और आईफ़ोन पर शब्द केवल इसी ऐप के अंदर दिखते हैं, जब तक यह खुला है।',
  },
  noHelper: {
    en: 'This copy of the app has no Android helper (for example Expo Go), so the words show only inside this app. Install the Android app for words over other apps all day.',
    pa: 'ਐਪ ਦੀ ਇਸ ਕਾਪੀ ਵਿੱਚ ਐਂਡਰਾਇਡ ਸਹਾਇਕ ਨਹੀਂ (ਜਿਵੇਂ Expo Go), ਇਸ ਲਈ ਸ਼ਬਦ ਸਿਰਫ਼ ਇਸ ਐਪ ਦੇ ਅੰਦਰ ਦਿਖਦੇ ਹਨ। ਸਾਰਾ ਦਿਨ ਹੋਰ ਐਪਾਂ ਉੱਤੇ ਸ਼ਬਦਾਂ ਲਈ ਐਂਡਰਾਇਡ ਐਪ ਇੰਸਟਾਲ ਕਰੋ।',
    hi: 'ऐप की इस कॉपी में एंड्रॉइड सहायक नहीं है (जैसे Expo Go), इसलिए शब्द केवल इसी ऐप के अंदर दिखते हैं। पूरे दिन दूसरे ऐप के ऊपर शब्दों के लिए एंड्रॉइड ऐप इंस्टॉल करें।',
  },
  overNeeded: {
    en: 'To see them over other apps too, switch on "Also show words over other apps" below and allow it.',
    pa: 'ਇਹਨਾਂ ਨੂੰ ਹੋਰ ਐਪਾਂ ਉੱਤੇ ਵੀ ਦੇਖਣ ਲਈ, ਹੇਠਾਂ "ਹੋਰ ਐਪਾਂ ਉੱਤੇ ਵੀ ਸ਼ਬਦ ਦਿਖਾਓ" ਚਾਲੂ ਕਰੋ ਅਤੇ ਇਜਾਜ਼ਤ ਦਿਓ।',
    hi: 'इन्हें दूसरे ऐप के ऊपर भी देखने के लिए, नीचे "दूसरे ऐप के ऊपर भी शब्द दिखाएँ" चालू करें और अनुमति दें।',
  },
  restart: { en: 'Start again after the phone restarts', pa: 'ਫ਼ੋਨ ਮੁੜ ਚਾਲੂ ਹੋਣ ਮਗਰੋਂ ਫਿਰ ਸ਼ੁਰੂ ਕਰੋ', hi: 'फ़ोन फिर से चालू होने के बाद दोबारा शुरू करें' },
  restartDetail: {
    en: 'If the words were On when the phone turned off, they come back On by themselves, with the notification and its Turn off button. If you turned them Off, they stay Off.',
    pa: 'ਜੇ ਫ਼ੋਨ ਬੰਦ ਹੋਣ ਵੇਲੇ ਸ਼ਬਦ ਚਾਲੂ ਸਨ, ਤਾਂ ਉਹ ਆਪੇ ਫਿਰ ਚਾਲੂ ਹੋ ਜਾਂਦੇ ਹਨ, ਸੂਚਨਾ ਅਤੇ ਉਸਦੇ ਬੰਦ ਕਰੋ ਬਟਨ ਨਾਲ। ਜੇ ਤੁਸੀਂ ਬੰਦ ਕੀਤੇ ਸਨ, ਤਾਂ ਉਹ ਬੰਦ ਹੀ ਰਹਿੰਦੇ ਹਨ।',
    hi: 'अगर फ़ोन बंद होते समय शब्द चालू थे, तो वे अपने आप फिर चालू हो जाते हैं, सूचना और उसके बंद करें बटन के साथ। अगर आपने बंद किए थे, तो वे बंद ही रहते हैं।',
  },
  batteryTitle: { en: 'Let it run all day', pa: 'ਇਸਨੂੰ ਸਾਰਾ ਦਿਨ ਚੱਲਣ ਦਿਓ', hi: 'इसे पूरे दिन चलने दें' },
  batteryWhy: {
    en: 'Some phones stop apps in the background to save battery, which would cut the words off. Android will ask you whether to stop optimising battery for this app; you answer, and you can change it back in Android settings at any time.',
    pa: 'ਕੁਝ ਫ਼ੋਨ ਬੈਟਰੀ ਬਚਾਉਣ ਲਈ ਪਿਛੋਕੜ ਵਿੱਚ ਐਪਾਂ ਬੰਦ ਕਰ ਦਿੰਦੇ ਹਨ, ਜਿਸ ਨਾਲ ਸ਼ਬਦ ਰੁਕ ਜਾਣਗੇ। ਐਂਡਰਾਇਡ ਤੁਹਾਨੂੰ ਪੁੱਛੇਗਾ ਕਿ ਕੀ ਇਸ ਐਪ ਲਈ ਬੈਟਰੀ ਅਨੁਕੂਲਨ ਬੰਦ ਕਰਨਾ ਹੈ; ਜਵਾਬ ਤੁਸੀਂ ਦਿੰਦੇ ਹੋ, ਅਤੇ ਕਦੇ ਵੀ ਐਂਡਰਾਇਡ ਸੈਟਿੰਗਾਂ ਵਿੱਚ ਵਾਪਸ ਬਦਲ ਸਕਦੇ ਹੋ।',
    hi: 'कुछ फ़ोन बैटरी बचाने के लिए पृष्ठभूमि में ऐप बंद कर देते हैं, जिससे शब्द रुक जाएँगे। एंड्रॉइड आपसे पूछेगा कि क्या इस ऐप के लिए बैटरी ऑप्टिमाइज़ेशन बंद करना है; जवाब आप देते हैं, और कभी भी एंड्रॉइड सेटिंग्स में वापस बदल सकते हैं।',
  },
  batteryButton: { en: 'Ask Android', pa: 'ਐਂਡਰਾਇਡ ਤੋਂ ਪੁੱਛੋ', hi: 'एंड्रॉइड से पूछें' },
  batteryDone: {
    en: 'Battery optimisation is off for this app, so it can run all day.',
    pa: 'ਇਸ ਐਪ ਲਈ ਬੈਟਰੀ ਅਨੁਕੂਲਨ ਬੰਦ ਹੈ, ਇਸ ਲਈ ਇਹ ਸਾਰਾ ਦਿਨ ਚੱਲ ਸਕਦੀ ਹੈ।',
    hi: 'इस ऐप के लिए बैटरी ऑप्टिमाइज़ेशन बंद है, इसलिए यह पूरे दिन चल सकता है।',
  },
  ownKept: {
    en: 'The lines you chose, your own included, are the ones that show. A copy stays on this phone only, so they carry on after the app is closed or the phone restarts.',
    pa: 'ਤੁਹਾਡੀਆਂ ਚੁਣੀਆਂ ਸਤਰਾਂ, ਆਪਣੀਆਂ ਸਮੇਤ, ਉਹੀ ਦਿਖਦੀਆਂ ਹਨ। ਇੱਕ ਕਾਪੀ ਸਿਰਫ਼ ਇਸ ਫ਼ੋਨ ਉੱਤੇ ਰਹਿੰਦੀ ਹੈ, ਤਾਂ ਜੋ ਐਪ ਬੰਦ ਹੋਣ ਜਾਂ ਫ਼ੋਨ ਮੁੜ ਚਾਲੂ ਹੋਣ ਮਗਰੋਂ ਵੀ ਚੱਲਦੀਆਂ ਰਹਿਣ।',
    hi: 'आपकी चुनी पंक्तियाँ, आपकी अपनी भी, वही दिखती हैं। एक कॉपी केवल इसी फ़ोन पर रहती है, ताकि ऐप बंद होने या फ़ोन फिर से चालू होने के बाद भी चलती रहें।',
  },
  // The Android notification.
  notifOn: { en: 'Positive affirmations are on', pa: 'ਸਕਾਰਾਤਮਕ ਪੁਸ਼ਟੀਆਂ ਚਾਲੂ ਹਨ', hi: 'सकारात्मक पुष्टियाँ चालू हैं' },
  notifText: {
    en: 'Faint words show until you turn them off.',
    pa: 'ਹਲਕੇ ਸ਼ਬਦ ਤਦ ਤੱਕ ਦਿਖਦੇ ਹਨ ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ ਬੰਦ ਨਾ ਕਰੋ।',
    hi: 'हल्के शब्द तब तक दिखते हैं जब तक आप बंद न करें।',
  },
  pause: { en: 'Pause', pa: 'ਰੋਕੋ', hi: 'रोकें' },
  resume: { en: 'Resume', pa: 'ਫਿਰ ਚਲਾਓ', hi: 'फिर चलाएँ' },
  turnOff: { en: 'Turn off', pa: 'ਬੰਦ ਕਰੋ', hi: 'बंद करें' },
  offTitle: { en: 'Positive affirmations are off', pa: 'ਸਕਾਰਾਤਮਕ ਪੁਸ਼ਟੀਆਂ ਬੰਦ ਹਨ', hi: 'सकारात्मक पुष्टियाँ बंद हैं' },
  offText: {
    en: 'Nothing is showing. Tap Turn on to start them again.',
    pa: 'ਕੁਝ ਨਹੀਂ ਦਿਖ ਰਿਹਾ। ਫਿਰ ਸ਼ੁਰੂ ਕਰਨ ਲਈ ਚਾਲੂ ਕਰੋ ਦਬਾਓ।',
    hi: 'कुछ नहीं दिख रहा। फिर शुरू करने के लिए चालू करें दबाएँ।',
  },
  turnOn: { en: 'Turn on', pa: 'ਚਾਲੂ ਕਰੋ', hi: 'चालू करें' },
} satisfies Record<string, L3>;

// What the Android helper is told for its notifications and the restart choice (BgVoiceService.setup and start).
export type NotificationWords = { title: string; text: string; pause: string; play: string; stop: string; offTitle: string; offText: string; turnOn: string; restart: boolean };
export function notificationWords(lang: string, restart: boolean): NotificationWords {
  const L = (x: L3) => t3(x, lang);
  return {
    title: L(A.notifOn), text: L(A.notifText), pause: L(A.pause), play: L(A.resume), stop: L(A.turnOff),
    offTitle: L(A.offTitle), offText: L(A.offText), turnOn: L(A.turnOn), restart: restart === true,
  };
}
