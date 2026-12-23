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
  // Saved for offline and downloads (app/library/saved.tsx)
  '{size} used by {n} download': { pa: '{n} ਡਾਊਨਲੋਡ ਵੱਲੋਂ {size} ਵਰਤਿਆ ਗਿਆ', hi: '{n} डाउनलोड द्वारा {size} इस्तेमाल हुआ' },
  '{size} used by {n} downloads': { pa: '{n} ਡਾਊਨਲੋਡਾਂ ਵੱਲੋਂ {size} ਵਰਤਿਆ ਗਿਆ', hi: '{n} डाउनलोड द्वारा {size} इस्तेमाल हुआ' },
  'Download only on Wi-Fi': { pa: 'ਸਿਰਫ਼ Wi-Fi ਉੱਤੇ ਡਾਊਨਲੋਡ ਕਰੋ', hi: 'केवल Wi-Fi पर डाउनलोड करें' },
  'Saving waits until you are on Wi-Fi, so mobile data is not used.': { pa: 'ਸੰਭਾਲਣਾ ਉਦੋਂ ਤੱਕ ਉਡੀਕਦਾ ਹੈ ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ Wi-Fi ਉੱਤੇ ਨਹੀਂ ਹੁੰਦੇ, ਤਾਂ ਜੋ ਮੋਬਾਈਲ ਡਾਟਾ ਨਾ ਵਰਤਿਆ ਜਾਵੇ।', hi: 'सहेजना तब तक रुकता है जब तक आप Wi-Fi पर नहीं होते, ताकि मोबाइल डेटा इस्तेमाल न हो।' },
  '"{title}" is waiting for Wi-Fi. It starts by itself when this phone is on Wi-Fi.': { pa: '"{title}" Wi-Fi ਦੀ ਉਡੀਕ ਵਿੱਚ ਹੈ। ਜਦੋਂ ਇਹ ਫ਼ੋਨ Wi-Fi ਉੱਤੇ ਹੋਵੇਗਾ ਇਹ ਆਪਣੇ ਆਪ ਸ਼ੁਰੂ ਹੋ ਜਾਵੇਗਾ।', hi: '"{title}" Wi-Fi की प्रतीक्षा में है। जब यह फ़ोन Wi-Fi पर होगा, यह अपने आप शुरू हो जाएगा।' },
  '"{title}" did not download.': { pa: '"{title}" ਡਾਊਨਲੋਡ ਨਹੀਂ ਹੋ ਸਕਿਆ।', hi: '"{title}" डाउनलोड नहीं हो सका।' },
  'Try again': { pa: 'ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ', hi: 'फिर कोशिश करें' },
  'Try again to save {title}': { pa: '{title} ਨੂੰ ਸੰਭਾਲਣ ਦੀ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ', hi: '{title} को सहेजने की फिर कोशिश करें' },
  'Cancel the download of {title}': { pa: '{title} ਦਾ ਡਾਊਨਲੋਡ ਰੱਦ ਕਰੋ', hi: '{title} का डाउनलोड रद्द करें' },
  'Remove {title} from failed downloads': { pa: '{title} ਨੂੰ ਨਾਕਾਮ ਡਾਊਨਲੋਡਾਂ ਵਿੱਚੋਂ ਹਟਾਓ', hi: '{title} को असफल डाउनलोड में से हटाएँ' },
  'Delete all downloads': { pa: 'ਸਾਰੇ ਡਾਊਨਲੋਡ ਮਿਟਾਓ', hi: 'सभी डाउनलोड मिटाएँ' },
  'Delete all downloads?': { pa: 'ਸਾਰੇ ਡਾਊਨਲੋਡ ਮਿਟਾਉਣੇ ਹਨ?', hi: 'सभी डाउनलोड मिटाने हैं?' },
  'Delete all': { pa: 'ਸਭ ਮਿਟਾਓ', hi: 'सब मिटाएँ' },
  '{n} track will be removed from this phone. You can still stream them.': { pa: '{n} ਟ੍ਰੈਕ ਇਸ ਫ਼ੋਨ ਵਿੱਚੋਂ ਹਟਾ ਦਿੱਤਾ ਜਾਵੇਗਾ। ਤੁਸੀਂ ਫਿਰ ਵੀ ਇਸ ਨੂੰ ਇੰਟਰਨੈੱਟ ਤੋਂ ਸੁਣ ਸਕਦੇ ਹੋ।', hi: '{n} ट्रैक इस फ़ोन से हटा दिया जाएगा। आप फिर भी इसे इंटरनेट से सुन सकते हैं।' },
  '{n} tracks will be removed from this phone. You can still stream them.': { pa: '{n} ਟ੍ਰੈਕ ਇਸ ਫ਼ੋਨ ਵਿੱਚੋਂ ਹਟਾ ਦਿੱਤੇ ਜਾਣਗੇ। ਤੁਸੀਂ ਫਿਰ ਵੀ ਇਨ੍ਹਾਂ ਨੂੰ ਇੰਟਰਨੈੱਟ ਤੋਂ ਸੁਣ ਸਕਦੇ ਹੋ।', hi: '{n} ट्रैक इस फ़ोन से हटा दिए जाएँगे। आप फिर भी इन्हें इंटरनेट से सुन सकते हैं।' },
  'This recording was removed.': { pa: 'ਇਹ ਰਿਕਾਰਡਿੰਗ ਹਟਾ ਦਿੱਤੀ ਗਈ ਹੈ।', hi: 'यह रिकॉर्डिंग हटा दी गई है।' },
  'Delete from this phone': { pa: 'ਇਸ ਫ਼ੋਨ ਵਿੱਚੋਂ ਮਿਟਾਓ', hi: 'इस फ़ोन से मिटाएँ' },
  '{n} track on this phone. It plays without internet. Tap the bin to delete it.': { pa: 'ਇਸ ਫ਼ੋਨ ਉੱਤੇ {n} ਟ੍ਰੈਕ ਹੈ। ਇਹ ਇੰਟਰਨੈੱਟ ਤੋਂ ਬਿਨਾਂ ਚੱਲਦਾ ਹੈ। ਮਿਟਾਉਣ ਲਈ ਕੂੜੇਦਾਨ ਉੱਤੇ ਛੋਹੋ।', hi: 'इस फ़ोन पर {n} ट्रैक है। यह इंटरनेट के बिना चलता है। मिटाने के लिए कूड़ेदान को छुएँ।' },
  '{n} tracks on this phone. They play without internet. Tap the bin to delete one.': { pa: 'ਇਸ ਫ਼ੋਨ ਉੱਤੇ {n} ਟ੍ਰੈਕ ਹਨ। ਇਹ ਇੰਟਰਨੈੱਟ ਤੋਂ ਬਿਨਾਂ ਚੱਲਦੇ ਹਨ। ਇੱਕ ਮਿਟਾਉਣ ਲਈ ਕੂੜੇਦਾਨ ਉੱਤੇ ਛੋਹੋ।', hi: 'इस फ़ोन पर {n} ट्रैक हैं। ये इंटरनेट के बिना चलते हैं। एक मिटाने के लिए कूड़ेदान को छुएँ।' },
  'Nothing saved yet. Tap the download button on a track to keep it on this phone.': { pa: 'ਅਜੇ ਕੁਝ ਵੀ ਸੰਭਾਲਿਆ ਨਹੀਂ ਗਿਆ। ਕਿਸੇ ਟ੍ਰੈਕ ਨੂੰ ਇਸ ਫ਼ੋਨ ਉੱਤੇ ਰੱਖਣ ਲਈ ਉਸ ਦੇ ਡਾਊਨਲੋਡ ਬਟਨ ਉੱਤੇ ਛੋਹੋ।', hi: 'अभी कुछ भी सहेजा नहीं गया। किसी ट्रैक को इस फ़ोन पर रखने के लिए उसके डाउनलोड बटन को छुएँ।' },
  'Saving for offline works in the Android and iPhone apps.': { pa: 'ਔਫ਼ਲਾਈਨ ਲਈ ਸੰਭਾਲਣਾ Android ਅਤੇ iPhone ਐਪਾਂ ਵਿੱਚ ਕੰਮ ਕਰਦਾ ਹੈ।', hi: 'ऑफ़लाइन के लिए सहेजना Android और iPhone ऐप्स में काम करता है।' },
  // The Library's track row and states (src/library/components.tsx)
  'Not available': { pa: 'ਉਪਲਬਧ ਨਹੀਂ', hi: 'उपलब्ध नहीं' },
  'Delete offline copy?': { pa: 'ਔਫ਼ਲਾਈਨ ਕਾਪੀ ਮਿਟਾਉਣੀ ਹੈ?', hi: 'ऑफ़लाइन कॉपी मिटानी है?' },
  '"{title}" will be removed from this phone. You can still stream it.': { pa: '"{title}" ਇਸ ਫ਼ੋਨ ਵਿੱਚੋਂ ਹਟਾ ਦਿੱਤੀ ਜਾਵੇਗੀ। ਤੁਸੀਂ ਫਿਰ ਵੀ ਇਸ ਨੂੰ ਇੰਟਰਨੈੱਟ ਤੋਂ ਸੁਣ ਸਕਦੇ ਹੋ।', hi: '"{title}" इस फ़ोन से हटा दी जाएगी। आप फिर भी इसे इंटरनेट से सुन सकते हैं।' },
  'Delete': { pa: 'ਮਿਟਾਓ', hi: 'मिटाएँ' },
  'Bani: {author}': { pa: 'ਬਾਣੀ: {author}', hi: 'बाणी: {author}' },
  'bani of {author}': { pa: '{author} ਦੀ ਬਾਣੀ', hi: '{author} की बाणी' },
  'Saved for offline': { pa: 'ਬਿਨਾਂ ਇੰਟਰਨੈੱਟ ਲਈ ਸੰਭਾਲੇ', hi: 'बिना इंटरनेट के लिए सहेजे' }, // the top bar's words (docs/NATIVE-CHECK-HEADER-TITLES.csv)
  "Couldn't save": { pa: 'ਸੰਭਾਲ ਨਹੀਂ ਸਕਿਆ', hi: 'सहेज नहीं सका' },
  'Pause {title}': { pa: '{title} ਰੋਕੋ', hi: '{title} रोकें' },
  'Play {title}': { pa: '{title} ਚਲਾਓ', hi: '{title} चलाएँ' },
  'Delete offline copy of {title}': { pa: '{title} ਦੀ ਔਫ਼ਲਾਈਨ ਕਾਪੀ ਮਿਟਾਓ', hi: '{title} की ऑफ़लाइन कॉपी मिटाएँ' },
  'Save {title} for offline': { pa: '{title} ਔਫ਼ਲਾਈਨ ਲਈ ਸੰਭਾਲੋ', hi: '{title} ऑफ़लाइन के लिए सहेजें' },
  'Sing karaoke: {title}': { pa: 'ਕਰਾਓਕੇ ਨਾਲ ਗਾਓ: {title}', hi: 'कराओके के साथ गाएँ: {title}' },
  'lines light up as they are sung': { pa: 'ਗਾਉਂਦੇ ਸਮੇਂ ਸਤਰਾਂ ਰੌਸ਼ਨ ਹੁੰਦੀਆਂ ਹਨ', hi: 'गाते समय पंक्तियाँ रोशन होती हैं' },
  'words light up as they are read': { pa: 'ਪੜ੍ਹਦੇ ਸਮੇਂ ਸ਼ਬਦ ਰੌਸ਼ਨ ਹੁੰਦੇ ਹਨ', hi: 'पढ़ते समय शब्द रोशन होते हैं' },
  'Sing karaoke': { pa: 'ਕਰਾਓਕੇ ਨਾਲ ਗਾਓ', hi: 'कराओके के साथ गाएँ' },
  'Open original page for {title} on SikhLive.com': { pa: 'SikhLive.com ਉੱਤੇ {title} ਦਾ ਅਸਲ ਪੰਨਾ ਖੋਲ੍ਹੋ', hi: 'SikhLive.com पर {title} का मूल पेज खोलें' },
  'Open original page': { pa: 'ਅਸਲ ਪੰਨਾ ਖੋਲ੍ਹੋ', hi: 'मूल पेज खोलें' },
  'Clear search': { pa: 'ਖੋਜ ਸਾਫ਼ ਕਰੋ', hi: 'खोज साफ़ करें' },
  'search results': { pa: 'ਖੋਜ ਦੇ ਨਤੀਜੇ', hi: 'खोज के नतीजे' },
  'the Library': { pa: 'ਲਾਇਬ੍ਰੇਰੀ', hi: 'लाइब्रेरी' },
  'tracks': { pa: 'ਟ੍ਰੈਕ', hi: 'ट्रैक' },
  'albums': { pa: 'ਐਲਬਮਾਂ', hi: 'एल्बम' },
  'artists': { pa: 'ਕਲਾਕਾਰ', hi: 'कलाकार' },
  'Loading {what}…': { pa: '{what} ਲੋਡ ਹੋ ਰਹੇ ਹਨ…', hi: '{what} लोड हो रहे हैं…' },
  'No internet connection': { pa: 'ਇੰਟਰਨੈੱਟ ਨਹੀਂ ਹੈ', hi: 'इंटरनेट नहीं है' },
  'Connect to load {what}. Tracks saved for offline still play from Saved for offline.': { pa: '{what} ਲੋਡ ਕਰਨ ਲਈ ਇੰਟਰਨੈੱਟ ਨਾਲ ਜੁੜੋ। ਔਫ਼ਲਾਈਨ ਲਈ ਸੰਭਾਲੇ ਟ੍ਰੈਕ ਫਿਰ ਵੀ "ਔਫ਼ਲਾਈਨ ਲਈ ਸੰਭਾਲਿਆ" ਵਿੱਚੋਂ ਚੱਲਦੇ ਹਨ।', hi: '{what} लोड करने के लिए इंटरनेट से जुड़ें। ऑफ़लाइन के लिए सहेजे ट्रैक फिर भी "ऑफ़लाइन के लिए सहेजा" में से चलते हैं।' },
  "Couldn't load {what}": { pa: '{what} ਲੋਡ ਨਹੀਂ ਹੋ ਸਕੇ', hi: '{what} लोड नहीं हो सके' },
  "The server didn't answer properly. Try again in a moment.": { pa: 'ਸਰਵਰ ਨੇ ਠੀਕ ਜਵਾਬ ਨਹੀਂ ਦਿੱਤਾ। ਕੁਝ ਦੇਰ ਬਾਅਦ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ।', hi: 'सर्वर ने ठीक से जवाब नहीं दिया। थोड़ी देर बाद फिर कोशिश करें।' },
  "Couldn't load more. Check your connection.": { pa: 'ਹੋਰ ਲੋਡ ਨਹੀਂ ਹੋ ਸਕਿਆ। ਆਪਣਾ ਕਨੈਕਸ਼ਨ ਦੇਖੋ।', hi: 'और लोड नहीं हो सका। अपना कनेक्शन देखें।' },
  'Show more ({shown} of {total})': { pa: 'ਹੋਰ ਦਿਖਾਓ ({total} ਵਿੱਚੋਂ {shown})', hi: 'और दिखाएँ ({total} में से {shown})' },
  'Audio streamed from SikhLive.com with permission.': { pa: 'ਆਵਾਜ਼ SikhLive.com ਤੋਂ ਇਜਾਜ਼ਤ ਨਾਲ ਚਲਾਈ ਜਾਂਦੀ ਹੈ।', hi: 'ऑडियो SikhLive.com से अनुमति के साथ चलाया जाता है।' },
  'Library is not available': { pa: 'ਲਾਇਬ੍ਰੇਰੀ ਉਪਲਬਧ ਨਹੀਂ ਹੈ', hi: 'लाइब्रेरी उपलब्ध नहीं है' },
  'The Library is not switched on in this version of the app.': { pa: 'ਐਪ ਦੇ ਇਸ ਸੰਸਕਰਣ ਵਿੱਚ ਲਾਇਬ੍ਰੇਰੀ ਚਾਲੂ ਨਹੀਂ ਹੈ।', hi: 'ऐप के इस संस्करण में लाइब्रेरी चालू नहीं है।' },
  // The Library's own screens (app/library/*.tsx)
  '{n} track': { pa: '{n} ਟ੍ਰੈਕ', hi: '{n} ट्रैक' },
  '{n} tracks': { pa: '{n} ਟ੍ਰੈਕ', hi: '{n} ट्रैक' },
  '{n} album': { pa: '{n} ਐਲਬਮ', hi: '{n} एल्बम' },
  '{n} albums': { pa: '{n} ਐਲਬਮਾਂ', hi: '{n} एल्बम' },
  '{n} artist': { pa: '{n} ਕਲਾਕਾਰ', hi: '{n} कलाकार' },
  '{n} artists': { pa: '{n} ਕਲਾਕਾਰ', hi: '{n} कलाकार' },
  '{count} found': { pa: '{count} ਮਿਲੇ', hi: '{count} मिले' },
  'Artists': { pa: 'ਕਲਾਕਾਰ', hi: 'कलाकार' },
  'Who sings and reads': { pa: 'ਕੌਣ ਗਾਉਂਦਾ ਅਤੇ ਪੜ੍ਹਦਾ ਹੈ', hi: 'कौन गाता और पढ़ता है' },
  'Search titles, artists and albums': { pa: 'ਸਿਰਲੇਖ, ਕਲਾਕਾਰ ਅਤੇ ਐਲਬਮਾਂ ਖੋਜੋ', hi: 'शीर्षक, कलाकार और एल्बम खोजें' },
  'Nothing matches "{query}".': { pa: '"{query}" ਨਾਲ ਕੁਝ ਨਹੀਂ ਮਿਲਿਆ।', hi: '"{query}" से कुछ नहीं मिला।' },
  'Nothing in the Library yet. Recordings will appear here as they are added.': { pa: 'ਲਾਇਬ੍ਰੇਰੀ ਵਿੱਚ ਅਜੇ ਕੁਝ ਨਹੀਂ। ਰਿਕਾਰਡਿੰਗਾਂ ਜੋੜੀਆਂ ਜਾਣ ਤੇ ਇੱਥੇ ਦਿਖਾਈ ਦੇਣਗੀਆਂ।', hi: 'लाइब्रेरी में अभी कुछ नहीं। रिकॉर्डिंग जोड़े जाने पर यहाँ दिखाई देंगी।' },
  'Audio streamed from SikhLive.com with permission. Nothing is downloaded unless you tap Save for offline.': { pa: 'ਆਵਾਜ਼ SikhLive.com ਤੋਂ ਇਜਾਜ਼ਤ ਨਾਲ ਚਲਾਈ ਜਾਂਦੀ ਹੈ। ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ "ਔਫ਼ਲਾਈਨ ਲਈ ਸੰਭਾਲੋ" ਉੱਤੇ ਨਾ ਛੋਹੋ, ਕੁਝ ਡਾਊਨਲੋਡ ਨਹੀਂ ਹੁੰਦਾ।', hi: 'ऑडियो SikhLive.com से अनुमति के साथ चलाया जाता है। जब तक आप "ऑफ़लाइन के लिए सहेजें" को न छुएँ, कुछ डाउनलोड नहीं होता।' },
  'Nothing here right now.': { pa: 'ਇਸ ਵੇਲੇ ਇੱਥੇ ਕੁਝ ਨਹੀਂ।', hi: 'अभी यहाँ कुछ नहीं।' },
  'All tracks by {name}': { pa: '{name} ਦੇ ਸਾਰੇ ਟ੍ਰੈਕ', hi: '{name} के सभी ट्रैक' },
  'All tracks': { pa: 'ਸਾਰੇ ਟ੍ਰੈਕ', hi: 'सभी ट्रैक' },
  'Find an artist': { pa: 'ਕਲਾਕਾਰ ਲੱਭੋ', hi: 'कलाकार खोजें' },
  'No artist matches that name.': { pa: 'ਇਸ ਨਾਮ ਦਾ ਕੋਈ ਕਲਾਕਾਰ ਨਹੀਂ ਮਿਲਿਆ।', hi: 'इस नाम का कोई कलाकार नहीं मिला।' },
  'Karaoke': { pa: 'ਕਰਾਓਕੇ', hi: 'कराओके' },
  'The lines or words light up only on recordings with timings. The player keeps this track, so going back to the Library does not stop it.': { pa: 'ਸਤਰਾਂ ਜਾਂ ਸ਼ਬਦ ਸਿਰਫ਼ ਉਨ੍ਹਾਂ ਰਿਕਾਰਡਿੰਗਾਂ ਵਿੱਚ ਰੌਸ਼ਨ ਹੁੰਦੇ ਹਨ ਜਿਨ੍ਹਾਂ ਦਾ ਸਮਾਂ ਦਿੱਤਾ ਹੋਵੇ। ਪਲੇਅਰ ਇਸ ਟ੍ਰੈਕ ਨੂੰ ਰੱਖਦਾ ਹੈ, ਇਸ ਲਈ ਲਾਇਬ੍ਰੇਰੀ ਵਿੱਚ ਵਾਪਸ ਜਾਣ ਨਾਲ ਇਹ ਨਹੀਂ ਰੁਕਦਾ।', hi: 'पंक्तियाँ या शब्द केवल उन्हीं रिकॉर्डिंग में रोशन होते हैं जिनका समय दिया हो। प्लेयर इस ट्रैक को रखता है, इसलिए लाइब्रेरी में वापस जाने से यह नहीं रुकता।' },
  'Nothing playing': { pa: 'ਕੁਝ ਨਹੀਂ ਚੱਲ ਰਿਹਾ', hi: 'कुछ नहीं चल रहा' },
  'Open the Library and tap Sing karaoke on a track to sing or read along with it.': { pa: 'ਲਾਇਬ੍ਰੇਰੀ ਖੋਲ੍ਹੋ ਅਤੇ ਕਿਸੇ ਟ੍ਰੈਕ ਉੱਤੇ "ਕਰਾਓਕੇ ਨਾਲ ਗਾਓ" ਛੋਹੋ, ਤਾਂ ਜੋ ਉਸ ਨਾਲ ਗਾ ਜਾਂ ਪੜ੍ਹ ਸਕੋ।', hi: 'लाइब्रेरी खोलें और किसी ट्रैक पर "कराओके के साथ गाएँ" छुएँ, ताकि उसके साथ गा या पढ़ सकें।' },
  'Open the Library': { pa: 'ਲਾਇਬ੍ਰੇਰੀ ਖੋਲ੍ਹੋ', hi: 'लाइब्रेरी खोलें' },
  'Open the Kirtan library and play a recording with karaoke lines, then tap {button} on its player card.': { pa: 'ਕੀਰਤਨ ਲਾਇਬ੍ਰੇਰੀ ਖੋਲ੍ਹੋ ਅਤੇ ਕਰਾਓਕੇ ਸਤਰਾਂ ਵਾਲੀ ਰਿਕਾਰਡਿੰਗ ਚਲਾਓ, ਫਿਰ ਉਸ ਦੇ ਪਲੇਅਰ ਕਾਰਡ ਉੱਤੇ "{button}" ਛੋਹੋ।', hi: 'कीर्तन लाइब्रेरी खोलें और कराओके पंक्तियों वाली रिकॉर्डिंग चलाएँ, फिर उसके प्लेयर कार्ड पर "{button}" छुएँ।' },
  'Open the Kirtan library': { pa: 'ਕੀਰਤਨ ਲਾਇਬ੍ਰੇਰੀ ਖੋਲ੍ਹੋ', hi: 'कीर्तन लाइब्रेरी खोलें' },
  'Open karaoke': { pa: 'ਕਰਾਓਕੇ ਖੋਲ੍ਹੋ', hi: 'कराओके खोलें' },
  // Katha and Videos, and the lists of official links they share (src/officiallinks/)
  'Katha, every orator (katha vaachak) and kirtan with katha from SikhNet Play and SikhLive.com. Each name plays its recordings in the app’s own player.': { pa: 'SikhNet Play ਅਤੇ SikhLive.com ਤੋਂ ਕਥਾ, ਹਰ ਕਥਾਵਾਚਕ ਅਤੇ ਕਥਾ ਸਮੇਤ ਕੀਰਤਨ। ਹਰ ਨਾਮ ਆਪਣੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਐਪ ਦੇ ਆਪਣੇ ਪਲੇਅਰ ਵਿੱਚ ਚਲਾਉਂਦਾ ਹੈ।', hi: 'SikhNet Play और SikhLive.com से कथा, हर कथावाचक और कथा सहित कीर्तन। हर नाम अपनी रिकॉर्डिंग ऐप के अपने प्लेयर में चलाता है।' },
  'Katha is not switched on in this version of the app.': { pa: 'ਐਪ ਦੇ ਇਸ ਸੰਸਕਰਣ ਵਿੱਚ ਕਥਾ ਚਾਲੂ ਨਹੀਂ ਹੈ।', hi: 'ऐप के इस संस्करण में कथा चालू नहीं है।' },
  'Videos': { pa: 'ਵੀਡੀਓ', hi: 'वीडियो' },
  'Videos from SikhLive.com: the Golden Temple, katha video series and Sikh song videos. A video with an official player plays here, and a SikhLive.com page lists its videos and recordings to play here. Pages that cannot be shown inside a website are not listed here; the phone app shows them inside the app.': { pa: 'SikhLive.com ਤੋਂ ਵੀਡੀਓ: ਹਰਿਮੰਦਰ ਸਾਹਿਬ, ਕਥਾ ਵੀਡੀਓ ਲੜੀਆਂ ਅਤੇ ਸਿੱਖ ਗੀਤਾਂ ਦੇ ਵੀਡੀਓ। ਅਧਿਕਾਰਤ ਪਲੇਅਰ ਵਾਲਾ ਵੀਡੀਓ ਇੱਥੇ ਚੱਲਦਾ ਹੈ, ਅਤੇ SikhLive.com ਦਾ ਪੰਨਾ ਆਪਣੇ ਵੀਡੀਓ ਅਤੇ ਰਿਕਾਰਡਿੰਗਾਂ ਇੱਥੇ ਚਲਾਉਣ ਲਈ ਦਿਖਾਉਂਦਾ ਹੈ। ਜਿਹੜੇ ਪੰਨੇ ਵੈੱਬਸਾਈਟ ਦੇ ਅੰਦਰ ਨਹੀਂ ਦਿਖਾਏ ਜਾ ਸਕਦੇ, ਉਹ ਇੱਥੇ ਨਹੀਂ ਦਿੱਤੇ ਗਏ; ਫ਼ੋਨ ਐਪ ਉਨ੍ਹਾਂ ਨੂੰ ਐਪ ਦੇ ਅੰਦਰ ਦਿਖਾਉਂਦੀ ਹੈ।', hi: 'SikhLive.com से वीडियो: हरिमंदिर साहिब, कथा वीडियो श्रृंखलाएँ और सिख गीतों के वीडियो। आधिकारिक प्लेयर वाला वीडियो यहाँ चलता है, और SikhLive.com का पेज अपने वीडियो और रिकॉर्डिंग यहाँ चलाने के लिए दिखाता है। जो पेज वेबसाइट के अंदर नहीं दिखाए जा सकते, वे यहाँ नहीं दिए गए; फ़ोन ऐप उन्हें ऐप के अंदर दिखाती है।' },
  'Videos from SikhLive.com: the Golden Temple, katha video series and Sikh song videos. A video with an official player plays here; a SikhLive.com name lists its videos and recordings to play here, and any other name shows its page inside the app.': { pa: 'SikhLive.com ਤੋਂ ਵੀਡੀਓ: ਹਰਿਮੰਦਰ ਸਾਹਿਬ, ਕਥਾ ਵੀਡੀਓ ਲੜੀਆਂ ਅਤੇ ਸਿੱਖ ਗੀਤਾਂ ਦੇ ਵੀਡੀਓ। ਅਧਿਕਾਰਤ ਪਲੇਅਰ ਵਾਲਾ ਵੀਡੀਓ ਇੱਥੇ ਚੱਲਦਾ ਹੈ; SikhLive.com ਦਾ ਨਾਮ ਆਪਣੇ ਵੀਡੀਓ ਅਤੇ ਰਿਕਾਰਡਿੰਗਾਂ ਇੱਥੇ ਚਲਾਉਣ ਲਈ ਦਿਖਾਉਂਦਾ ਹੈ, ਅਤੇ ਕੋਈ ਹੋਰ ਨਾਮ ਆਪਣਾ ਪੰਨਾ ਐਪ ਦੇ ਅੰਦਰ ਦਿਖਾਉਂਦਾ ਹੈ।', hi: 'SikhLive.com से वीडियो: हरिमंदिर साहिब, कथा वीडियो श्रृंखलाएँ और सिख गीतों के वीडियो। आधिकारिक प्लेयर वाला वीडियो यहाँ चलता है; SikhLive.com का नाम अपने वीडियो और रिकॉर्डिंग यहाँ चलाने के लिए दिखाता है, और कोई दूसरा नाम अपना पेज ऐप के अंदर दिखाता है।' },
  'Videos is not switched on in this version of the app.': { pa: 'ਐਪ ਦੇ ਇਸ ਸੰਸਕਰਣ ਵਿੱਚ ਵੀਡੀਓ ਚਾਲੂ ਨਹੀਂ ਹੈ।', hi: 'ऐप के इस संस्करण में वीडियो चालू नहीं है।' },
  'Search names': { pa: 'ਨਾਮ ਖੋਜੋ', hi: 'नाम खोजें' },
  'Nothing matches.': { pa: 'ਕੁਝ ਨਹੀਂ ਮਿਲਿਆ।', hi: 'कुछ नहीं मिला।' },
  'Show all': { pa: 'ਸਭ ਦਿਖਾਓ', hi: 'सब दिखाएँ' },
  'Show less': { pa: 'ਘੱਟ ਦਿਖਾਓ', hi: 'कम दिखाएँ' },
  'The browser could not be opened on this device. You can visit this address yourself:': { pa: 'ਇਸ ਡੀਵਾਈਸ ਉੱਤੇ ਬ੍ਰਾਊਜ਼ਰ ਨਹੀਂ ਖੁੱਲ੍ਹ ਸਕਿਆ। ਤੁਸੀਂ ਇਹ ਪਤਾ ਆਪ ਖੋਲ੍ਹ ਸਕਦੇ ਹੋ:', hi: 'इस डिवाइस पर ब्राउज़र नहीं खुल सका। आप यह पता स्वयं खोल सकते हैं:' },
  'No Gatka or Turban tying videos yet. A video is added here only after its maker gives permission.': { pa: 'ਅਜੇ ਕੋਈ ਗਤਕਾ ਜਾਂ ਦਸਤਾਰ ਬੰਨ੍ਹਣ ਦੇ ਵੀਡੀਓ ਨਹੀਂ। ਵੀਡੀਓ ਇੱਥੇ ਤਾਂ ਹੀ ਜੋੜਿਆ ਜਾਂਦਾ ਹੈ ਜਦੋਂ ਉਸ ਦਾ ਬਣਾਉਣ ਵਾਲਾ ਇਜਾਜ਼ਤ ਦੇਵੇ।', hi: 'अभी कोई गतका या दस्तार बाँधने के वीडियो नहीं। वीडियो यहाँ तभी जोड़ा जाता है जब उसका बनाने वाला अनुमति दे।' },
  'Links to {list}. Each is shown inside the app, with credit. We are not affiliated with them.': { pa: '{list} ਦੇ ਲਿੰਕ। ਹਰ ਇੱਕ ਸਰੋਤ ਦੇ ਨਾਮ ਸਮੇਤ ਐਪ ਦੇ ਅੰਦਰ ਦਿਖਾਇਆ ਜਾਂਦਾ ਹੈ। ਅਸੀਂ ਉਨ੍ਹਾਂ ਨਾਲ ਜੁੜੇ ਹੋਏ ਨਹੀਂ ਹਾਂ।', hi: '{list} के लिंक। हर एक स्रोत के नाम सहित ऐप के अंदर दिखाया जाता है। हम उनसे संबद्ध नहीं हैं।' },
  // The player: the bar (src/listen/MiniPlayer.tsx) and the full card (src/listen/NowPlaying.tsx, SeekTen.tsx).
  // The words that change with the ragi (Previous Ragi, Next Ragi and their notes) and the long error sentences stay English.
  '{title}, {state}. Open player': { pa: '{title}, {state}। ਪਲੇਅਰ ਖੋਲ੍ਹੋ', hi: '{title}, {state}। प्लेयर खोलें' },
  "couldn't play, retry": { pa: 'ਚੱਲ ਨਹੀਂ ਸਕਿਆ, ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ', hi: 'चल नहीं सका, फिर कोशिश करें' },
  'paused': { pa: 'ਰੁਕਿਆ ਹੋਇਆ', hi: 'रुका हुआ' },
  'Retry': { pa: 'ਮੁੜ ਕੋਸ਼ਿਸ਼', hi: 'फिर कोशिश' },
  'Play': { pa: 'ਚਲਾਓ', hi: 'चलाएँ' },
  'Shuffle off': { pa: 'ਮਿਲਾ ਕੇ ਚਲਾਓ ਬੰਦ', hi: 'मिलाकर चलाएँ बंद' },
  'Repeat this {what} on': { pa: 'ਇਹ {what} ਦੁਹਰਾਓ ਚਾਲੂ', hi: 'यह {what} दोहराएँ चालू' },
  'Repeat this {what} off': { pa: 'ਇਹ {what} ਦੁਹਰਾਓ ਬੰਦ', hi: 'यह {what} दोहराएँ बंद' },
  'Hide the list of tracks': { pa: 'ਟ੍ਰੈਕਾਂ ਦੀ ਸੂਚੀ ਲੁਕਾਓ', hi: 'ट्रैकों की सूची छिपाएँ' },
  'Show the {n} tracks in this list to pick one': { pa: 'ਇੱਕ ਚੁਣਨ ਲਈ ਇਸ ਸੂਚੀ ਦੇ {n} ਟ੍ਰੈਕ ਦਿਖਾਓ', hi: 'एक चुनने के लिए इस सूची के {n} ट्रैक दिखाएँ' },
  'Details:': { pa: 'ਵੇਰਵਾ:', hi: 'विवरण:' },
  'Stop and close player': { pa: 'ਰੋਕੋ ਅਤੇ ਪਲੇਅਰ ਬੰਦ ਕਰੋ', hi: 'रोकें और प्लेयर बंद करें' },
  'Library': { pa: 'ਲਾਇਬ੍ਰੇਰੀ', hi: 'लाइब्रेरी' },
  'Vyakhya': { pa: 'ਵਿਆਖਿਆ', hi: 'व्याख्या' },
  'Paused by the sleep timer': { pa: 'ਨੀਂਦ ਟਾਈਮਰ ਨੇ ਰੋਕਿਆ', hi: 'नींद टाइमर ने रोका' },
  'this is taking a while. A slow connection or a busy stream.': { pa: 'ਇਸ ਵਿੱਚ ਕੁਝ ਸਮਾਂ ਲੱਗ ਰਿਹਾ ਹੈ। ਹੌਲੀ ਕਨੈਕਸ਼ਨ ਜਾਂ ਰੁੱਝੀ ਹੋਈ ਧਾਰਾ।', hi: 'इसमें कुछ समय लग रहा है। धीमा कनेक्शन या व्यस्त स्ट्रीम।' },
  'Back −10 s': { pa: 'ਪਿੱਛੇ −10 ਸਕਿੰਟ', hi: 'पीछे −10 सेकंड' },
  'Forward +10 s': { pa: 'ਅੱਗੇ +10 ਸਕਿੰਟ', hi: 'आगे +10 सेकंड' },
  'Back 10 seconds in this recording': { pa: 'ਇਸ ਰਿਕਾਰਡਿੰਗ ਵਿੱਚ 10 ਸਕਿੰਟ ਪਿੱਛੇ', hi: 'इस रिकॉर्डिंग में 10 सेकंड पीछे' },
  'Forward 10 seconds in this recording': { pa: 'ਇਸ ਰਿਕਾਰਡਿੰਗ ਵਿੱਚ 10 ਸਕਿੰਟ ਅੱਗੇ', hi: 'इस रिकॉर्डिंग में 10 सेकंड आगे' },
  'Previous Shabad': { pa: 'ਪਿਛਲਾ ਸ਼ਬਦ', hi: 'पिछला शबद' },
  'Next Shabad': { pa: 'ਅਗਲਾ ਸ਼ਬਦ', hi: 'अगला शबद' },
  'Previous track': { pa: 'ਪਿਛਲਾ ਟ੍ਰੈਕ', hi: 'पिछला ट्रैक' },
  'Next track': { pa: 'ਅਗਲਾ ਟ੍ਰੈਕ', hi: 'अगला ट्रैक' },
  'Shabad': { pa: 'ਸ਼ਬਦ', hi: 'शबद' }, // the top bar's words (docs/NATIVE-CHECK-HEADER-TITLES.csv)
  'track': { pa: 'ਟ੍ਰੈਕ', hi: 'ट्रैक' },
  'Previous and Next {what}: this was started on its own, with no list.': { pa: 'ਪਿਛਲਾ ਅਤੇ ਅਗਲਾ ({what}): ਇਹ ਇਕੱਲਾ ਸ਼ੁਰੂ ਕੀਤਾ ਗਿਆ ਸੀ, ਕਿਸੇ ਸੂਚੀ ਤੋਂ ਬਿਨਾਂ।', hi: 'पिछला और अगला ({what}): यह अकेला शुरू किया गया था, किसी सूची के बिना।' },
  'Shuffle': { pa: 'ਮਿਲਾ ਕੇ ਚਲਾਓ', hi: 'मिलाकर चलाएँ' },
  'Shuffle on': { pa: 'ਮਿਲਾ ਕੇ ਚਲਾਓ ਚਾਲੂ', hi: 'मिलाकर चलाएँ चालू' },
  'Repeat': { pa: 'ਦੁਹਰਾਓ', hi: 'दोहराएँ' },
  'Repeat on': { pa: 'ਦੁਹਰਾਓ ਚਾਲੂ', hi: 'दोहराएँ चालू' },
  'Hide queue': { pa: 'ਸੂਚੀ ਲੁਕਾਓ', hi: 'सूची छिपाएँ' },
  'Queue ({pos} of {total})': { pa: 'ਸੂਚੀ ({total} ਵਿੱਚੋਂ {pos})', hi: 'सूची ({total} में से {pos})' },
  'Queue ({total})': { pa: 'ਸੂਚੀ ({total})', hi: 'सूची ({total})' },
  'Play next track': { pa: 'ਅਗਲਾ ਟ੍ਰੈਕ ਚਲਾਓ', hi: 'अगला ट्रैक चलाएँ' },
  'When this ends': { pa: 'ਜਦੋਂ ਇਹ ਖ਼ਤਮ ਹੋਵੇ', hi: 'जब यह समाप्त हो' },
  'Play next': { pa: 'ਅਗਲਾ ਚਲਾਓ', hi: 'अगला चलाएँ' },
  'Repeat this': { pa: 'ਇਹੀ ਦੁਹਰਾਓ', hi: 'यही दोहराएँ' },
  'Repeat all': { pa: 'ਸਭ ਦੁਹਰਾਓ', hi: 'सब दोहराएँ' },
  'Stop': { pa: 'ਰੋਕੋ', hi: 'रोकें' },
  'When this ends, the next one in the list plays. The list stops at its end.': { pa: 'ਇਹ ਖ਼ਤਮ ਹੋਣ ਤੇ ਸੂਚੀ ਦਾ ਅਗਲਾ ਚੱਲਦਾ ਹੈ। ਸੂਚੀ ਆਪਣੇ ਅੰਤ ਤੇ ਰੁਕ ਜਾਂਦੀ ਹੈ।', hi: 'यह समाप्त होने पर सूची का अगला चलता है। सूची अपने अंत पर रुक जाती है।' },
  'When this ends, another one from the list plays at random. Recent ones are not picked again.': { pa: 'ਇਹ ਖ਼ਤਮ ਹੋਣ ਤੇ ਸੂਚੀ ਵਿੱਚੋਂ ਕੋਈ ਹੋਰ ਬੇਤਰਤੀਬ ਚੱਲਦਾ ਹੈ। ਹਾਲ ਹੀ ਵਿੱਚ ਚੱਲੇ ਦੁਬਾਰਾ ਨਹੀਂ ਚੁਣੇ ਜਾਂਦੇ।', hi: 'यह समाप्त होने पर सूची में से कोई और बेतरतीब चलता है। हाल में चले दोबारा नहीं चुने जाते।' },
  'This one plays again each time it ends, until you change this.': { pa: 'ਇਹ ਹਰ ਵਾਰ ਖ਼ਤਮ ਹੋਣ ਤੇ ਫਿਰ ਚੱਲਦਾ ਹੈ, ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ ਇਹ ਨਾ ਬਦਲੋ।', hi: 'यह हर बार समाप्त होने पर फिर चलता है, जब तक आप इसे न बदलें।' },
  'When this ends, the next one in the list plays. After the last one the list starts again.': { pa: 'ਇਹ ਖ਼ਤਮ ਹੋਣ ਤੇ ਸੂਚੀ ਦਾ ਅਗਲਾ ਚੱਲਦਾ ਹੈ। ਆਖ਼ਰੀ ਤੋਂ ਬਾਅਦ ਸੂਚੀ ਦੁਬਾਰਾ ਸ਼ੁਰੂ ਹੁੰਦੀ ਹੈ।', hi: 'यह समाप्त होने पर सूची का अगला चलता है। आख़िरी के बाद सूची फिर से शुरू होती है।' },
  'Playback stops when this one ends.': { pa: 'ਇਹ ਖ਼ਤਮ ਹੋਣ ਤੇ ਚੱਲਣਾ ਰੁਕ ਜਾਂਦਾ ਹੈ।', hi: 'यह समाप्त होने पर चलना रुक जाता है।' },
  'Sleep timer': { pa: 'ਨੀਂਦ ਟਾਈਮਰ', hi: 'नींद टाइमर' },
  'Stops in {time}': { pa: '{time} ਵਿੱਚ ਰੁਕੇਗਾ', hi: '{time} में रुकेगा' },
  'Stops in {n} minutes': { pa: '{n} ਮਿੰਟ ਵਿੱਚ ਰੁਕੇਗਾ', hi: '{n} मिनट में रुकेगा' },
  'Off': { pa: 'ਬੰਦ', hi: 'बंद' },
  'Sleep timer off': { pa: 'ਨੀਂਦ ਟਾਈਮਰ ਬੰਦ', hi: 'नींद टाइमर बंद' },
  '{n} min': { pa: '{n} ਮਿੰਟ', hi: '{n} मिनट' },
  'Stop playing after {n} minutes': { pa: '{n} ਮਿੰਟ ਬਾਅਦ ਚਲਾਉਣਾ ਰੋਕੋ', hi: '{n} मिनट बाद चलाना रोकें' },
  // Radio (app/radio.tsx; the English comes from src/radio/logic.ts and src/amritvela/logic.ts)
  'Gurbani kirtan, katha, live Gurdwara channels and Punjabi radio. Tap a station to listen: every station here plays inside this app.': { pa: 'ਗੁਰਬਾਣੀ ਕੀਰਤਨ, ਕਥਾ, ਲਾਈਵ ਗੁਰਦੁਆਰਾ ਚੈਨਲ ਅਤੇ ਪੰਜਾਬੀ ਰੇਡੀਓ। ਸੁਣਨ ਲਈ ਕਿਸੇ ਸਟੇਸ਼ਨ ਤੇ ਛੋਹੋ: ਇੱਥੇ ਹਰ ਸਟੇਸ਼ਨ ਇਸ ਐਪ ਦੇ ਅੰਦਰ ਹੀ ਚੱਲਦਾ ਹੈ।', hi: 'गुरबाणी कीर्तन, कथा, लाइव गुरुद्वारा चैनल और पंजाबी रेडियो। सुनने के लिए किसी स्टेशन को छुएँ: यहाँ हर स्टेशन इसी ऐप के अंदर चलता है।' },
  'Radio is not switched on in this version of the app.': { pa: 'ਐਪ ਦੇ ਇਸ ਸੰਸਕਰਣ ਵਿੱਚ ਰੇਡੀਓ ਚਾਲੂ ਨਹੀਂ ਹੈ।', hi: 'ऐप के इस संस्करण में रेडियो चालू नहीं है।' },
  'SGPC Gurbani radio': { pa: 'SGPC ਗੁਰਬਾਣੀ ਰੇਡੀਓ', hi: 'SGPC गुरबाणी रेडियो' },
  'SikhNet channels': { pa: 'SikhNet ਚੈਨਲ', hi: 'SikhNet चैनल' },
  'Live Gurdwara channels': { pa: 'ਲਾਈਵ ਗੁਰਦੁਆਰਾ ਚੈਨਲ', hi: 'लाइव गुरुद्वारा चैनल' },
  'More stations': { pa: 'ਹੋਰ ਸਟੇਸ਼ਨ', hi: 'और स्टेशन' },
  'Amritvela': { pa: 'ਅੰਮ੍ਰਿਤ ਵੇਲਾ', hi: 'अमृत वेला' },
  'Amritvela live kirtan': { pa: 'ਅੰਮ੍ਰਿਤ ਵੇਲਾ ਲਾਈਵ ਕੀਰਤਨ', hi: 'अमृत वेला लाइव कीर्तन' },
  'Opens SikhNet radio': { pa: 'SikhNet ਰੇਡੀਓ ਖੁੱਲ੍ਹਦਾ ਹੈ', hi: 'SikhNet रेडियो खुलता है' },
  'Opens the SGPC website': { pa: 'SGPC ਦੀ ਵੈੱਬਸਾਈਟ ਖੁੱਲ੍ਹਦੀ ਹੈ', hi: 'SGPC की वेबसाइट खुलती है' },
  'Opens SGPC on YouTube': { pa: 'YouTube ਉੱਤੇ SGPC ਖੁੱਲ੍ਹਦਾ ਹੈ', hi: 'YouTube पर SGPC खुलता है' },
  'Opens the station’s website': { pa: 'ਸਟੇਸ਼ਨ ਦੀ ਵੈੱਬਸਾਈਟ ਖੁੱਲ੍ਹਦੀ ਹੈ', hi: 'स्टेशन की वेबसाइट खुलती है' },
  "Couldn't play · tap to retry": { pa: 'ਚੱਲ ਨਹੀਂ ਸਕਿਆ · ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਲਈ ਛੋਹੋ', hi: 'चल नहीं सका · दोबारा कोशिश के लिए छुएँ' },
  'Pauses the station': { pa: 'ਸਟੇਸ਼ਨ ਨੂੰ ਰੋਕਦਾ ਹੈ', hi: 'स्टेशन को रोकता है' },
  'Plays the station in this app': { pa: 'ਸਟੇਸ਼ਨ ਇਸ ਐਪ ਵਿੱਚ ਚਲਾਉਂਦਾ ਹੈ', hi: 'स्टेशन इसी ऐप में चलाता है' },
  'Saved stations': { pa: 'ਸੰਭਾਲੇ ਸਟੇਸ਼ਨ', hi: 'सहेजे हुए स्टेशन' },
  'Recently played': { pa: 'ਹਾਲ ਹੀ ਵਿੱਚ ਚਲਾਏ', hi: 'हाल में चलाए गए' },
  'Kind': { pa: 'ਕਿਸਮ', hi: 'प्रकार' },
  'No stations of this kind yet.': { pa: 'ਇਸ ਕਿਸਮ ਦਾ ਅਜੇ ਕੋਈ ਸਟੇਸ਼ਨ ਨਹੀਂ।', hi: 'इस प्रकार का अभी कोई स्टेशन नहीं।' },
  'Remove from Saved': { pa: 'ਸੰਭਾਲੇ ਵਿੱਚੋਂ ਹਟਾਓ', hi: 'सहेजे हुए में से हटाएँ' },
  'India': { pa: 'ਭਾਰਤ', hi: 'भारत' },
  'Canada': { pa: 'ਕੈਨੇਡਾ', hi: 'कनाडा' },
  'UK': { pa: 'ਯੂ.ਕੇ.', hi: 'यू.के.' },
  'USA': { pa: 'ਅਮਰੀਕਾ', hi: 'अमेरिका' },
  'Australia': { pa: 'ਆਸਟ੍ਰੇਲੀਆ', hi: 'ऑस्ट्रेलिया' },
  'Worldwide': { pa: 'ਸੰਸਾਰ ਭਰ ਵਿੱਚ', hi: 'दुनिया भर में' },
  'Radio is provided by {list}. We are not affiliated with them.': { pa: '{list} ਵੱਲੋਂ ਰੇਡੀਓ ਮੁਹੱਈਆ ਕੀਤਾ ਜਾਂਦਾ ਹੈ। ਅਸੀਂ ਉਨ੍ਹਾਂ ਨਾਲ ਜੁੜੇ ਹੋਏ ਨਹੀਂ ਹਾਂ।', hi: '{list} की ओर से रेडियो उपलब्ध कराया जाता है। हम उनसे संबद्ध नहीं हैं।' },
  'Radio is provided by SikhNet and Amritvela Trust. We are not affiliated with them.': { pa: 'ਰੇਡੀਓ SikhNet ਅਤੇ ਅੰਮ੍ਰਿਤ ਵੇਲਾ ਟਰੱਸਟ ਵੱਲੋਂ ਮੁਹੱਈਆ ਕੀਤਾ ਜਾਂਦਾ ਹੈ। ਅਸੀਂ ਉਨ੍ਹਾਂ ਨਾਲ ਜੁੜੇ ਹੋਏ ਨਹੀਂ ਹਾਂ।', hi: 'रेडियो SikhNet और अमृत वेला ट्रस्ट की ओर से उपलब्ध कराया जाता है। हम उनसे संबद्ध नहीं हैं।' },
  'the SGPC (Shiromani Gurdwara Parbandhak Committee)': { pa: 'SGPC (ਸ਼੍ਰੋਮਣੀ ਗੁਰਦੁਆਰਾ ਪ੍ਰਬੰਧਕ ਕਮੇਟੀ)', hi: 'SGPC (शिरोमणि गुरुद्वारा प्रबंधक कमेटी)' },
  'the stations named on each row': { pa: 'ਹਰ ਸਤਰ ਵਿੱਚ ਨਾਮ ਦਿੱਤੇ ਸਟੇਸ਼ਨ', hi: 'हर पंक्ति में नामित स्टेशन' },
  '{a} and {b}': { pa: '{a} ਅਤੇ {b}', hi: '{a} और {b}' },
  '{n} sound qualities': { pa: '{n} ਆਵਾਜ਼ ਗੁਣਵੱਤਾਵਾਂ', hi: '{n} आवाज़ गुणवत्ताएँ' },
};

// Radio rows are built in src/radio/logic.ts in English. These two read the fixed phrase at the end of a row's line
// ("Amritsar · Plays here", "Station. Plays here. 3 sound qualities") and leave a name or place as it was.
export function trDetail(detail: string, tr: Tr): string {
  const i = detail.lastIndexOf(' · ');
  return i < 0 ? tr(detail) : `${detail.slice(0, i)} · ${tr(detail.slice(i + 3))}`;
}
// The credit line of creditText() (src/radio/logic.ts): the fixed sentence, with the names it lists kept as they are.
export function trCredit(credit: string, tr: Tr): string {
  const whole = tr(credit); // the fixed SikhNet and Amritvela Trust sentence is written whole
  const m = /^Radio is provided by (.+)\. We are not affiliated with them\.$/.exec(credit);
  if (!m || whole !== credit) return whole;
  const parts = m[1].split(/, | and (?=[^,]*$)/).map((p) => tr(p));
  const list = parts.length > 1 ? tr('{a} and {b}', { a: parts.slice(0, -1).join(', '), b: parts[parts.length - 1] }) : parts[0];
  return tr('Radio is provided by {list}. We are not affiliated with them.', { list });
}
export function trSpoken(label: string, tr: Tr): string {
  return label.split('. ').map((p) => { const q = /^(\d+) sound qualities$/.exec(p); return q ? tr('{n} sound qualities', { n: q[1] }) : tr(p); }).join('. ');
}

// The credit line of creditLine() (src/officiallinks/logic.ts): the fixed sentence; the sites named in it stay as they are.
export function trLinks(line: string, tr: Tr): string {
  const m = /^Links to (.+)\. Each is shown inside the app, with credit\. We are not affiliated with them\.$/.exec(line);
  if (!m) return tr(line);
  const parts = m[1].split(/, | and (?=[^,]*$)/);
  const list = parts.length > 1 ? tr('{a} and {b}', { a: parts.slice(0, -1).join(', '), b: parts[parts.length - 1] }) : parts[0];
  return tr('Links to {list}. Each is shown inside the app, with credit. We are not affiliated with them.', { list });
}
// "5 tracks" / "1 track" in the app language; the same words as plural() in src/library/logic.ts in English.
export const trCount = (tr: Tr, n: number, unit: 'track' | 'album' | 'artist') => tr(n === 1 ? `{n} ${unit}` : `{n} ${unit}s`, { n: n.toLocaleString() });
