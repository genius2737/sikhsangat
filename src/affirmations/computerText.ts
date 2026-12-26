// Words of Positive affirmations on a computer (ComputerCard.tsx), in English, Punjabi and Hindi. No claim about the mind.
// EVERY PUNJABI AND HINDI LINE IS A DRAFT (26 Dec 2026) for a native reader: docs/NATIVE-READER-LIST.md. The steps of the
// Windows program are in desktop/affirmations/how-to-start.json, which the download's own START-HERE.txt is made from.
import type { L3 } from './notice.ts';

export const COMPUTER = {
  title: { en: 'On this computer', pa: 'ਇਸ ਕੰਪਿਊਟਰ ਉੱਤੇ', hi: 'इस कंप्यूटर पर' },
  introWindow: { en: 'Press Start: soft, faint words come and go in a small window that stays over your other programs while this page is open.', pa: '“ਸ਼ੁਰੂ ਕਰੋ” ਦਬਾਓ: ਨਰਮ, ਹਲਕੇ ਸ਼ਬਦ ਇੱਕ ਛੋਟੀ ਖਿੜਕੀ ਵਿੱਚ ਆਉਂਦੇ ਤੇ ਜਾਂਦੇ ਹਨ, ਜੋ ਇਹ ਪੰਨਾ ਖੁੱਲ੍ਹਾ ਰਹਿਣ ਤੱਕ ਤੁਹਾਡੇ ਹੋਰ ਪ੍ਰੋਗਰਾਮਾਂ ਦੇ ਉੱਪਰ ਰਹਿੰਦੀ ਹੈ।', hi: '“शुरू करें” दबाएँ: कोमल, हल्के शब्द एक छोटी खिड़की में आते और जाते हैं, जो यह पन्ना खुला रहने तक आपके दूसरे प्रोग्रामों के ऊपर रहती है।' },
  introPage: { en: 'Press Start: soft, faint words come and go here, in this page, while it is open. This browser cannot keep a small window over other programs; Chrome and Edge on a computer can.', pa: '“ਸ਼ੁਰੂ ਕਰੋ” ਦਬਾਓ: ਨਰਮ, ਹਲਕੇ ਸ਼ਬਦ ਇੱਥੇ, ਇਸੇ ਪੰਨੇ ਵਿੱਚ, ਇਸਦੇ ਖੁੱਲ੍ਹੇ ਰਹਿਣ ਤੱਕ ਆਉਂਦੇ ਤੇ ਜਾਂਦੇ ਹਨ। ਇਹ ਬ੍ਰਾਊਜ਼ਰ ਹੋਰ ਪ੍ਰੋਗਰਾਮਾਂ ਦੇ ਉੱਪਰ ਛੋਟੀ ਖਿੜਕੀ ਨਹੀਂ ਰੱਖ ਸਕਦਾ; ਕੰਪਿਊਟਰ ਉੱਤੇ Chrome ਅਤੇ Edge ਰੱਖ ਸਕਦੇ ਹਨ।', hi: '“शुरू करें” दबाएँ: कोमल, हल्के शब्द यहीं, इसी पन्ने में, इसके खुले रहने तक आते और जाते हैं। यह ब्राउज़र दूसरे प्रोग्रामों के ऊपर छोटी खिड़की नहीं रख सकता; कंप्यूटर पर Chrome और Edge रख सकते हैं।' },
  start: { en: 'Start', pa: 'ਸ਼ੁਰੂ ਕਰੋ', hi: 'शुरू करें' },
  stop: { en: 'Stop', pa: 'ਰੋਕੋ', hi: 'रोकें' },
  words: { en: 'Which words', pa: 'ਕਿਹੜੇ ਸ਼ਬਦ', hi: 'कौन से शब्द' },
  howClear: { en: 'How faint', pa: 'ਕਿੰਨੇ ਹਲਕੇ', hi: 'कितने हल्के' },
  onWindow: { en: 'On, in the small window: a line every {n} seconds. Keep this page open; closing it, or the small window, stops the words.', pa: 'ਛੋਟੀ ਖਿੜਕੀ ਵਿੱਚ ਚੱਲ ਰਹੇ ਹਨ: ਹਰ {n} ਸਕਿੰਟ ਬਾਅਦ ਇੱਕ ਸਤਰ। ਇਹ ਪੰਨਾ ਖੁੱਲ੍ਹਾ ਰੱਖੋ; ਇਸਨੂੰ ਜਾਂ ਛੋਟੀ ਖਿੜਕੀ ਨੂੰ ਬੰਦ ਕਰਨ ਨਾਲ ਸ਼ਬਦ ਰੁਕ ਜਾਂਦੇ ਹਨ।', hi: 'छोटी खिड़की में चल रहे हैं: हर {n} सेकंड में एक पंक्ति। यह पन्ना खुला रखें; इसे या छोटी खिड़की को बंद करने से शब्द रुक जाते हैं।' },
  onPage: { en: 'On, in this page: a line every {n} seconds.', pa: 'ਇਸ ਪੰਨੇ ਵਿੱਚ ਚੱਲ ਰਹੇ ਹਨ: ਹਰ {n} ਸਕਿੰਟ ਬਾਅਦ ਇੱਕ ਸਤਰ।', hi: 'इस पन्ने में चल रहे हैं: हर {n} सेकंड में एक पंक्ति।' },
  refused: { en: 'The small window did not open, so the words show here instead.', pa: 'ਛੋਟੀ ਖਿੜਕੀ ਨਹੀਂ ਖੁੱਲ੍ਹੀ, ਇਸ ਲਈ ਸ਼ਬਦ ਇੱਥੇ ਦਿਖਦੇ ਹਨ।', hi: 'छोटी खिड़की नहीं खुली, इसलिए शब्द यहीं दिखते हैं।' },
  resting: { en: 'Resting while Gurbani is open or playing', pa: 'ਗੁਰਬਾਣੀ ਖੁੱਲ੍ਹੀ ਜਾਂ ਚੱਲਦੀ ਹੋਣ ਕਰਕੇ ਰੁਕੇ ਹੋਏ ਹਨ', hi: 'गुरबाणी खुली या चल रही है, इसलिए रुके हुए हैं' },
  winTitle: { en: 'Program for Windows', pa: 'ਵਿੰਡੋਜ਼ ਲਈ ਪ੍ਰੋਗਰਾਮ', hi: 'विंडोज़ के लिए प्रोग्राम' },
  winIntro: { en: 'Works without the browser and without the internet, over every program, and can start with the computer.', pa: 'ਬ੍ਰਾਊਜ਼ਰ ਅਤੇ ਇੰਟਰਨੈੱਟ ਤੋਂ ਬਿਨਾਂ, ਹਰ ਪ੍ਰੋਗਰਾਮ ਦੇ ਉੱਪਰ ਚੱਲਦਾ ਹੈ, ਅਤੇ ਕੰਪਿਊਟਰ ਦੇ ਨਾਲ ਹੀ ਸ਼ੁਰੂ ਹੋ ਸਕਦਾ ਹੈ।', hi: 'ब्राउज़र और इंटरनेट के बिना, हर प्रोग्राम के ऊपर चलता है, और कंप्यूटर के साथ ही शुरू हो सकता है।' },
  download: { en: 'Download for Windows ({n} KB)', pa: 'ਵਿੰਡੋਜ਼ ਲਈ ਡਾਊਨਲੋਡ ਕਰੋ ({n} KB)', hi: 'विंडोज़ के लिए डाउनलोड करें ({n} KB)' },
  howTo: { en: 'How to start it', pa: 'ਇਸਨੂੰ ਕਿਵੇਂ ਸ਼ੁਰੂ ਕਰੀਏ', hi: 'इसे कैसे शुरू करें' },
  onPhone: { en: 'There is also a small program for Windows computers. Open this page on your computer to get it.', pa: 'ਵਿੰਡੋਜ਼ ਕੰਪਿਊਟਰਾਂ ਲਈ ਇੱਕ ਛੋਟਾ ਪ੍ਰੋਗਰਾਮ ਵੀ ਹੈ। ਉਸਨੂੰ ਲੈਣ ਲਈ ਇਹ ਪੰਨਾ ਆਪਣੇ ਕੰਪਿਊਟਰ ਉੱਤੇ ਖੋਲ੍ਹੋ।', hi: 'विंडोज़ कंप्यूटरों के लिए एक छोटा प्रोग्राम भी है। उसे लेने के लिए यह पन्ना अपने कंप्यूटर पर खोलें।' },
} as const satisfies Record<string, L3>;
