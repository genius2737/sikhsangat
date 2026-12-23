// Words of the listening screens (Listen tab, Radio, Kirtan library, Library and downloads, Katha, Videos, SikhNet Play,
// the player bar and Now playing, Sing) in Punjabi (Gurmukhi) and Hindi. The English sentence is the key, as in
// src/chrome/strings.ts, where this table is joined to the main one: they show only while Punjabi or Hindi is the app
// language and feat_chrome_i18n is on. Labels and sentences only: no Gurbani, no BaniDB text, no meaning of any Gurbani
// and no person's name is written here (ragis, kathavachaks, station and site names stay as they are).
// EVERY Punjabi and Hindi entry below is a NEW DRAFT and has NOT been read by a native speaker. They are listed in
// docs/NATIVE-READER-LIST.md, section "Listening screens: drafts for a native reader" (scripts/audit/native-list.mjs).
export type Tr = (en: string, values?: Record<string, string | number>) => string;
/** English as written, with {name} holes filled: the default for logic called without the app's ct(). */
export const sameTr: Tr = (en, values) => (values ? en.replace(/\{(\w+)\}/g, (m, k) => (k in values ? String(values[k]) : m)) : en);

// A word whose Punjabi or Hindi differs from the same English word elsewhere in the app ("Theme" in Settings is the
// colour theme; a kirtan's theme is its subject). Read with the app language, not through ct().
export const LISTEN_IN_CONTEXT: Record<string, { pa: string; hi: string }> = {
  'Theme': { pa: 'ਵਿਸ਼ਾ', hi: 'विषय' },
};

export const LISTEN_TEXT: Record<string, { pa: string; hi: string }> = {
  // The Listen tab (app/(tabs)/listen.tsx) and the words of the player rows (src/listen/logic.ts)
  "Couldn't play": { pa: 'ਚੱਲ ਨਹੀਂ ਸਕਿਆ', hi: 'चल नहीं सका' },
  'Connecting…': { pa: 'ਜੁੜ ਰਿਹਾ ਹੈ…', hi: 'जुड़ रहा है…' },
  'Playing': { pa: 'ਚੱਲ ਰਿਹਾ ਹੈ', hi: 'चल रहा है' },
  'Buffering…': { pa: 'ਲੋਡ ਹੋ ਰਿਹਾ ਹੈ…', hi: 'लोड हो रहा है…' },
  'Paused': { pa: 'ਰੁਕਿਆ ਹੋਇਆ', hi: 'रुका हुआ' },
  "Opens the source's own page": { pa: 'ਸਰੋਤ ਦਾ ਆਪਣਾ ਪੰਨਾ ਖੁੱਲ੍ਹਦਾ ਹੈ', hi: 'स्रोत का अपना पेज खुलता है' },
  'Standard': { pa: 'ਆਮ', hi: 'सामान्य' },
  '{title}, sound quality {quality}': { pa: '{title}, ਆਵਾਜ਼ ਦੀ ਗੁਣਵੱਤਾ {quality}', hi: '{title}, आवाज़ की गुणवत्ता {quality}' },
  'No radio stations yet': { pa: 'ਅਜੇ ਕੋਈ ਰੇਡੀਓ ਸਟੇਸ਼ਨ ਨਹੀਂ', hi: 'अभी कोई रेडियो स्टेशन नहीं' },
  'No kirtan yet': { pa: 'ਅਜੇ ਕੋਈ ਕੀਰਤਨ ਨਹੀਂ', hi: 'अभी कोई कीर्तन नहीं' },
  'Radio stations will be shown here when they are added. Please check again soon.': { pa: 'ਰੇਡੀਓ ਸਟੇਸ਼ਨ ਜੋੜੇ ਜਾਣ ਤੇ ਇੱਥੇ ਦਿਖਾਏ ਜਾਣਗੇ। ਕਿਰਪਾ ਕਰਕੇ ਜਲਦੀ ਫਿਰ ਦੇਖੋ।', hi: 'रेडियो स्टेशन जोड़े जाने पर यहाँ दिखाए जाएँगे। कृपया जल्दी फिर देखें।' },
  'Kirtan recordings will be shown here when they are added. Please check again soon.': { pa: 'ਕੀਰਤਨ ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਜੋੜੀਆਂ ਜਾਣ ਤੇ ਇੱਥੇ ਦਿਖਾਈਆਂ ਜਾਣਗੀਆਂ। ਕਿਰਪਾ ਕਰਕੇ ਜਲਦੀ ਫਿਰ ਦੇਖੋ।', hi: 'कीर्तन की रिकॉर्डिंग जोड़े जाने पर यहाँ दिखाई जाएँगी। कृपया जल्दी फिर देखें।' },
  'Artist': { pa: 'ਕਲਾਕਾਰ', hi: 'कलाकार' },
  '{n} of {total}': { pa: '{total} ਵਿੱਚੋਂ {n}', hi: '{total} में से {n}' },
  '{n} recordings': { pa: '{n} ਰਿਕਾਰਡਿੰਗਾਂ', hi: '{n} रिकॉर्डिंग' },
  'Nothing matches these filters.': { pa: 'ਇਹਨਾਂ ਚੋਣਾਂ ਨਾਲ ਕੁਝ ਨਹੀਂ ਮਿਲਿਆ।', hi: 'इन चुनावों से कुछ नहीं मिला।' },
  'Clear filters': { pa: 'ਚੋਣਾਂ ਹਟਾਓ', hi: 'चुनाव हटाएँ' },
  'Stations from their broadcasters': { pa: 'ਆਪਣੇ ਪ੍ਰਸਾਰਕਾਂ ਵੱਲੋਂ ਸਟੇਸ਼ਨ', hi: 'अपने प्रसारकों की ओर से स्टेशन' },
  'Stations on their own sites': { pa: 'ਆਪਣੀਆਂ ਸਾਈਟਾਂ ਉੱਤੇ ਸਟੇਸ਼ਨ', hi: 'अपनी साइटों पर स्टेशन' },
  'Kirtan on official sites': { pa: 'ਅਧਿਕਾਰਤ ਸਾਈਟਾਂ ਉੱਤੇ ਕੀਰਤਨ', hi: 'आधिकारिक साइटों पर कीर्तन' },
  'This link could not be opened in the app. You can visit {host} yourself.': { pa: 'ਇਹ ਲਿੰਕ ਐਪ ਵਿੱਚ ਨਹੀਂ ਖੁੱਲ੍ਹ ਸਕਿਆ। ਤੁਸੀਂ ਆਪ {host} ਉੱਤੇ ਜਾ ਸਕਦੇ ਹੋ।', hi: 'यह लिंक ऐप में नहीं खुल सका। आप स्वयं {host} पर जा सकते हैं।' },
  'Opens the Amritvela screen': { pa: 'ਅੰਮ੍ਰਿਤ ਵੇਲਾ ਸਕਰੀਨ ਖੁੱਲ੍ਹਦੀ ਹੈ', hi: 'अमृत वेला स्क्रीन खुलती है' },
  'Opens {host}': { pa: '{host} ਖੁੱਲ੍ਹਦਾ ਹੈ', hi: '{host} खुलता है' },
  'Plays here': { pa: 'ਇੱਥੇ ਚੱਲਦਾ ਹੈ', hi: 'यहीं चलता है' },
  'Official player here': { pa: 'ਅਧਿਕਾਰਤ ਪਲੇਅਰ ਇੱਥੇ', hi: 'आधिकारिक प्लेयर यहीं' },
  'Read the page here': { pa: 'ਪੰਨਾ ਇੱਥੇ ਪੜ੍ਹੋ', hi: 'पेज यहीं पढ़ें' },
  'Open on site': { pa: 'ਸਾਈਟ ਉੱਤੇ ਖੋਲ੍ਹੋ', hi: 'साइट पर खोलें' },
  "This is the station's own player. Press its play button to listen.": { pa: 'ਇਹ ਸਟੇਸ਼ਨ ਦਾ ਆਪਣਾ ਪਲੇਅਰ ਹੈ। ਸੁਣਨ ਲਈ ਇਸ ਦਾ ਚਲਾਓ ਬਟਨ ਦਬਾਓ।', hi: 'यह स्टेशन का अपना प्लेयर है। सुनने के लिए इसका चलाएँ बटन दबाएँ।' },
  "The station's player did not load here. Check the connection and try again.": { pa: 'ਸਟੇਸ਼ਨ ਦਾ ਪਲੇਅਰ ਇੱਥੇ ਲੋਡ ਨਹੀਂ ਹੋਇਆ। ਕਨੈਕਸ਼ਨ ਦੇਖੋ ਅਤੇ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।', hi: 'स्टेशन का प्लेयर यहाँ लोड नहीं हुआ। कनेक्शन देखें और फिर कोशिश करें।' },
  'This station is not playing right now. We tried again for you. It may be off air; try again in a little while.': { pa: 'ਇਹ ਸਟੇਸ਼ਨ ਇਸ ਵੇਲੇ ਨਹੀਂ ਚੱਲ ਰਿਹਾ। ਅਸੀਂ ਤੁਹਾਡੇ ਲਈ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕੀਤੀ। ਹੋ ਸਕਦਾ ਹੈ ਪ੍ਰਸਾਰਣ ਬੰਦ ਹੋਵੇ; ਥੋੜ੍ਹੀ ਦੇਰ ਬਾਅਦ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।', hi: 'यह स्टेशन अभी नहीं चल रहा। हमने आपके लिए फिर कोशिश की। हो सकता है प्रसारण बंद हो; थोड़ी देर बाद फिर कोशिश करें।' },
  'This station is not playing right now. Trying again…': { pa: 'ਇਹ ਸਟੇਸ਼ਨ ਇਸ ਵੇਲੇ ਨਹੀਂ ਚੱਲ ਰਿਹਾ। ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰ ਰਹੇ ਹਾਂ…', hi: 'यह स्टेशन अभी नहीं चल रहा। फिर कोशिश कर रहे हैं…' },
  'Live radio': { pa: 'ਲਾਈਵ ਰੇਡੀਓ', hi: 'लाइव रेडियो' },
  'Unknown artist': { pa: 'ਅਣਜਾਣ ਕਲਾਕਾਰ', hi: 'अज्ञात कलाकार' },
};
