// The few words of Positive affirmations that are needed before its screens are opened: the names of the two rows in Settings,
// and what the phone's notification says while the words or the voice are on (BackgroundVoice, OverlayDriver). The long tables
// (everywhereText, bgvoiceText, allDayText) load with the screens. No app imports, so node can read it.
// The Punjabi and Hindi lines are our own first version: NEEDS CHECK by a native speaker (see docs/AFFIRMATIONS.md).
export type L3 = { en: string; pa: string; hi: string };
export type Lang = keyof L3;

export const t3 = (x: L3, lang: string): string => (lang === 'pa' ? x.pa : lang === 'hi' ? x.hi : x.en);

export const EVERYWHERE = {
  title: { en: 'Positive affirmations', pa: 'ਸਕਾਰਾਤਮਕ ਕਥਨ', hi: 'सकारात्मक कथन' },
} satisfies Record<string, L3>;
export const VOICE_TITLE: L3 = { en: 'Background voice', pa: 'ਪਿਛੋਕੜ ਦੀ ਆਵਾਜ਼', hi: 'पृष्ठभूमि की आवाज़' };
export const VOICE_NOTICE: L3 = { en: 'Background voice is on', pa: 'ਪਿਛੋਕੜ ਦੀ ਆਵਾਜ਼ ਚਾਲੂ ਹੈ', hi: 'पृष्ठभूमि की आवाज़ चालू है' };

export const NOTICE = {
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
    title: L(NOTICE.notifOn), text: L(NOTICE.notifText), pause: L(NOTICE.pause), play: L(NOTICE.resume), stop: L(NOTICE.turnOff),
    offTitle: L(NOTICE.offTitle), offText: L(NOTICE.offText), turnOn: L(NOTICE.turnOn), restart: restart === true,
  };
}
