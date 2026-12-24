// Words of the listening screens (Listen tab, Radio, Kirtan library, Library and downloads, Katha, Videos, SikhNet Play,
// the player bar and Now playing, Sing) in Punjabi (Gurmukhi) and Hindi. The English sentence is the key, as in
// src/chrome/strings.ts, where this table is joined to the main one: they show only while Punjabi or Hindi is the app
// language and feat_chrome_i18n is on. Labels and sentences only: no Gurbani, no BaniDB text, no meaning of any Gurbani
// and no person's name is written here (ragis, kathavachaks, station and site names stay as they are).
// EVERY Punjabi and Hindi entry below is a NEW DRAFT and has NOT been read by a native speaker. They are listed in
// docs/NATIVE-READER-LIST.md, section "Listening screens: drafts for a native reader" (scripts/audit/native-list.mjs).
import { localDate } from '../chrome/dates.ts';

export type Tr = (en: string, values?: Record<string, string | number>) => string;
/** English as written, with {name} holes filled: the default for logic called without the app's ct(). */
export const sameTr: Tr = (en, values) => (values ? en.replace(/\{(\w+)\}/g, (m, k) => (k in values ? String(values[k]) : m)) : en);

// A word whose Punjabi or Hindi differs from the same English word elsewhere in the app ("Theme" in Settings is the
// colour theme; a kirtan's theme is its subject). Read with the app language, not through ct().
export const LISTEN_IN_CONTEXT: Record<string, { pa: string; hi: string }> = {
  'Theme': { pa: 'ਵਿਸ਼ਾ', hi: 'विषय' },
  'Harmonium': { pa: 'ਹਾਰਮੋਨੀਅਮ', hi: 'हारमोनियम' }, // the same word as the top bar's (src/chrome/headerTitles.ts), which ct() does not read
};

export const LISTEN_TEXT: Record<string, { pa: string; hi: string }> = {
  // Where Continue listening leads for a katha, dhadi, speech or SikhNet recording (src/listen/continueTarget.ts)
  'its own page': { pa: 'ਇਸ ਦਾ ਆਪਣਾ ਪੰਨਾ', hi: 'इसका अपना पेज' },
  // A row that keeps failing, and a live station off the air (src/listen/unavailable.ts, EmbedCard.tsx)
  'Not available now': { pa: 'ਹੁਣ ਉਪਲਬਧ ਨਹੀਂ', hi: 'अभी उपलब्ध नहीं' },
  'This station is not live right now. It is offered again in an hour.': { pa: 'ਇਹ ਸਟੇਸ਼ਨ ਇਸ ਵੇਲੇ ਲਾਈਵ ਨਹੀਂ ਹੈ। ਇੱਕ ਘੰਟੇ ਬਾਅਦ ਇਹ ਫਿਰ ਦਿਖਾਇਆ ਜਾਵੇਗਾ।', hi: 'यह स्टेशन अभी लाइव नहीं है। एक घंटे बाद यह फिर दिखाया जाएगा।' },
  // The player card's More (src/listen/NowPlaying.tsx)
  'Less': { pa: 'ਘੱਟ', hi: 'कम' },
  'More player controls': { pa: 'ਪਲੇਅਰ ਦੇ ਹੋਰ ਕੰਟਰੋਲ', hi: 'प्लेयर के और नियंत्रण' },
  'Fewer player controls': { pa: 'ਪਲੇਅਰ ਦੇ ਘੱਟ ਕੰਟਰੋਲ', hi: 'प्लेयर के कम नियंत्रण' },
  'Open the page it came from': { pa: 'ਉਹ ਪੰਨਾ ਖੋਲ੍ਹੋ ਜਿੱਥੋਂ ਇਹ ਚਲਾਇਆ', hi: 'वह पेज खोलें जहाँ से यह चलाया' },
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
  'Katha recordings': { pa: 'ਕਥਾ ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ', hi: 'कथा की रिकॉर्डिंग' },
  'Show all {n} parts': { pa: 'ਸਾਰੇ {n} ਭਾਗ ਦਿਖਾਓ', hi: 'सभी {n} भाग दिखाएँ' },
  'Parts listed here: {n}. The source may have more.': { pa: 'ਇੱਥੇ ਦਿੱਤੇ ਭਾਗ: {n}। ਸਰੋਤ ਕੋਲ ਹੋਰ ਵੀ ਹੋ ਸਕਦੇ ਹਨ।', hi: 'यहाँ दिए गए भाग: {n}। स्रोत के पास और भी हो सकते हैं।' },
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
  // The station's official player card (src/listen/EmbedCard.tsx). The credit is a name and stays as written.
  'Official player': { pa: 'ਅਧਿਕਾਰਤ ਪਲੇਅਰ', hi: 'आधिकारिक प्लेयर' },
  "Close the station's player": { pa: 'ਸਟੇਸ਼ਨ ਦਾ ਪਲੇਅਰ ਬੰਦ ਕਰੋ', hi: 'स्टेशन का प्लेयर बंद करें' },
  'Source: {credit}': { pa: 'ਸਰੋਤ: {credit}', hi: 'स्रोत: {credit}' },
  "Sets YouTube's own player volume for this station. Not your phone's volume.": { pa: 'ਇਸ ਸਟੇਸ਼ਨ ਲਈ YouTube ਦੇ ਆਪਣੇ ਪਲੇਅਰ ਦੀ ਆਵਾਜ਼ ਤੈਅ ਕਰਦਾ ਹੈ। ਤੁਹਾਡੇ ਫ਼ੋਨ ਦੀ ਆਵਾਜ਼ ਨਹੀਂ।', hi: 'इस स्टेशन के लिए YouTube के अपने प्लेयर की आवाज़ तय करता है। आपके फ़ोन की आवाज़ नहीं।' },
  "Volume: use the station player's own control or your phone's buttons. The app's Volume button does not reach this player.": { pa: 'ਆਵਾਜ਼: ਸਟੇਸ਼ਨ ਪਲੇਅਰ ਦਾ ਆਪਣਾ ਕੰਟਰੋਲ ਜਾਂ ਆਪਣੇ ਫ਼ੋਨ ਦੇ ਬਟਨ ਵਰਤੋ। ਐਪ ਦਾ ਆਵਾਜ਼ ਬਟਨ ਇਸ ਪਲੇਅਰ ਤੱਕ ਨਹੀਂ ਪਹੁੰਚਦਾ।', hi: 'आवाज़: स्टेशन प्लेयर का अपना नियंत्रण या अपने फ़ोन के बटन इस्तेमाल करें। ऐप का आवाज़ बटन इस प्लेयर तक नहीं पहुँचता।' },
  "This station's player has its own volume control. The app's Volume does not reach it here: use the player's control or your phone's buttons.": { pa: 'ਇਸ ਸਟੇਸ਼ਨ ਦੇ ਪਲੇਅਰ ਦਾ ਆਪਣਾ ਆਵਾਜ਼ ਕੰਟਰੋਲ ਹੈ। ਐਪ ਦੀ ਆਵਾਜ਼ ਇੱਥੇ ਇਸ ਤੱਕ ਨਹੀਂ ਪਹੁੰਚਦੀ: ਪਲੇਅਰ ਦਾ ਕੰਟਰੋਲ ਜਾਂ ਆਪਣੇ ਫ਼ੋਨ ਦੇ ਬਟਨ ਵਰਤੋ।', hi: 'इस स्टेशन के प्लेयर का अपना आवाज़ नियंत्रण है। ऐप की आवाज़ यहाँ इस तक नहीं पहुँचती: प्लेयर का नियंत्रण या अपने फ़ोन के बटन इस्तेमाल करें।' },
  // The Volume button and panel (src/listen/VolumeControl.tsx; the English comes from src/listen/volume.ts). YouTube,
  // SoundCloud and LUFS stay as written.
  'Volume': { pa: 'ਆਵਾਜ਼', hi: 'आवाज़' },
  'Position': { pa: 'ਥਾਂ', hi: 'स्थान' }, // the seek bar (src/listen/SeekBar.tsx), for screen readers
  'Mute': { pa: 'ਚੁੱਪ', hi: 'म्यूट' },
  'Muted': { pa: 'ਚੁੱਪ ਹੈ', hi: 'म्यूट है' },
  'Phone buttons': { pa: 'ਫ਼ੋਨ ਦੇ ਬਟਨ', hi: 'फ़ोन के बटन' },
  'Hide volume controls': { pa: 'ਆਵਾਜ਼ ਕੰਟਰੋਲ ਲੁਕਾਓ', hi: 'आवाज़ नियंत्रण छिपाएँ' },
  'Show volume controls': { pa: 'ਆਵਾਜ਼ ਕੰਟਰੋਲ ਦਿਖਾਓ', hi: 'आवाज़ नियंत्रण दिखाएँ' },
  'Mute. On: press to hear it again at {level}': { pa: 'ਚੁੱਪ। ਚਾਲੂ: {level} ਤੇ ਫਿਰ ਸੁਣਨ ਲਈ ਦਬਾਓ', hi: 'म्यूट। चालू: {level} पर फिर सुनने के लिए दबाएँ' },
  'Quieter, now {level}': { pa: 'ਹੌਲੀ, ਹੁਣ {level}', hi: 'धीमा, अभी {level}' },
  'Louder, now {level}': { pa: 'ਉੱਚੀ, ਹੁਣ {level}', hi: 'तेज़, अभी {level}' },
  "Sets the recordings this app plays (Listen, Library, Paath, Katha, karaoke, Learn clips), not your phone's volume. The harmonium and Affirmations keep their own sound settings; spoken voices follow the phone's volume.": { pa: 'ਇਹ ਐਪ ਜੋ ਰਿਕਾਰਡਿੰਗਾਂ ਚਲਾਉਂਦੀ ਹੈ (ਸੁਣੋ, ਲਾਇਬ੍ਰੇਰੀ, ਪਾਠ, ਕਥਾ, ਕਰਾਓਕੇ, ਸਿੱਖਣ ਦੀਆਂ ਕਲਿੱਪਾਂ) ਉਨ੍ਹਾਂ ਦੀ ਆਵਾਜ਼ ਤੈਅ ਕਰਦਾ ਹੈ, ਤੁਹਾਡੇ ਫ਼ੋਨ ਦੀ ਆਵਾਜ਼ ਨਹੀਂ। ਹਾਰਮੋਨੀਅਮ ਅਤੇ ਅਫ਼ਰਮੇਸ਼ਨਾਂ ਦੀਆਂ ਆਪਣੀਆਂ ਆਵਾਜ਼ ਸੈਟਿੰਗਾਂ ਹਨ; ਬੋਲੀਆਂ ਆਵਾਜ਼ਾਂ ਫ਼ੋਨ ਦੀ ਆਵਾਜ਼ ਮੁਤਾਬਕ ਚੱਲਦੀਆਂ ਹਨ।', hi: 'यह ऐप जो रिकॉर्डिंग चलाता है (सुनें, लाइब्रेरी, पाठ, कथा, कराओके, सीखने की क्लिप) उनकी आवाज़ तय करता है, आपके फ़ोन की आवाज़ नहीं। हारमोनियम और अफ़र्मेशन की अपनी आवाज़ सेटिंग हैं; बोली गई आवाज़ें फ़ोन की आवाज़ के अनुसार चलती हैं।' },
  "On iPhone and iPad the browser uses only the phone's side buttons for volume, so this page cannot set a level. Mute works.": { pa: 'iPhone ਅਤੇ iPad ਉੱਤੇ ਬ੍ਰਾਊਜ਼ਰ ਆਵਾਜ਼ ਲਈ ਸਿਰਫ਼ ਫ਼ੋਨ ਦੇ ਪਾਸੇ ਵਾਲੇ ਬਟਨ ਵਰਤਦਾ ਹੈ, ਇਸ ਲਈ ਇਹ ਪੰਨਾ ਪੱਧਰ ਤੈਅ ਨਹੀਂ ਕਰ ਸਕਦਾ। ਚੁੱਪ ਕੰਮ ਕਰਦਾ ਹੈ।', hi: 'iPhone और iPad पर ब्राउज़र आवाज़ के लिए केवल फ़ोन के किनारे वाले बटन इस्तेमाल करता है, इसलिए यह पेज स्तर तय नहीं कर सकता। म्यूट काम करता है।' },
  "On iPhone and iPad, YouTube's player ignores a volume level set by an app: use the phone's side buttons. The app's Mute works.": { pa: 'iPhone ਅਤੇ iPad ਉੱਤੇ YouTube ਦਾ ਪਲੇਅਰ ਕਿਸੇ ਐਪ ਵੱਲੋਂ ਤੈਅ ਆਵਾਜ਼ ਨਹੀਂ ਮੰਨਦਾ: ਫ਼ੋਨ ਦੇ ਪਾਸੇ ਵਾਲੇ ਬਟਨ ਵਰਤੋ। ਐਪ ਦਾ ਚੁੱਪ ਕੰਮ ਕਰਦਾ ਹੈ।', hi: 'iPhone और iPad पर YouTube का प्लेयर किसी ऐप की तय की गई आवाज़ नहीं मानता: फ़ोन के किनारे वाले बटन इस्तेमाल करें। ऐप का म्यूट काम करता है।' },
  "On iPhone and iPad, SoundCloud's player ignores volume set by an app: use its own controls or the phone's side buttons.": { pa: 'iPhone ਅਤੇ iPad ਉੱਤੇ SoundCloud ਦਾ ਪਲੇਅਰ ਕਿਸੇ ਐਪ ਵੱਲੋਂ ਤੈਅ ਆਵਾਜ਼ ਨਹੀਂ ਮੰਨਦਾ: ਇਸ ਦੇ ਆਪਣੇ ਕੰਟਰੋਲ ਜਾਂ ਫ਼ੋਨ ਦੇ ਪਾਸੇ ਵਾਲੇ ਬਟਨ ਵਰਤੋ।', hi: 'iPhone और iPad पर SoundCloud का प्लेयर किसी ऐप की तय की गई आवाज़ नहीं मानता: इसके अपने नियंत्रण या फ़ोन के किनारे वाले बटन इस्तेमाल करें।' },
  'Step {n}%.': { pa: 'ਕਦਮ {n}%।', hi: 'कदम {n}%।' },
  'Even volume': { pa: 'ਇੱਕਸਾਰ ਆਵਾਜ਼', hi: 'एक समान आवाज़' },
  'Even volume on': { pa: 'ਇੱਕਸਾਰ ਆਵਾਜ਼ ਚਾਲੂ', hi: 'एक समान आवाज़ चालू' },
  'Even volume off': { pa: 'ਇੱਕਸਾਰ ਆਵਾਜ਼ ਬੰਦ', hi: 'एक समान आवाज़ बंद' },
  'Turns louder recordings down to match the others. It cannot make a quiet one louder.': { pa: 'ਉੱਚੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਨੂੰ ਬਾਕੀਆਂ ਦੇ ਬਰਾਬਰ ਹੌਲੀ ਕਰਦਾ ਹੈ। ਇਹ ਹੌਲੀ ਰਿਕਾਰਡਿੰਗ ਨੂੰ ਉੱਚੀ ਨਹੀਂ ਕਰ ਸਕਦਾ।', hi: 'तेज़ रिकॉर्डिंग को बाकियों के बराबर धीमा करता है। यह धीमी रिकॉर्डिंग को तेज़ नहीं कर सकता।' },
  'Louder boost': { pa: 'ਵਾਧੂ ਉੱਚੀ ਆਵਾਜ਼', hi: 'अतिरिक्त तेज़ आवाज़' },
  'Louder boost on': { pa: 'ਵਾਧੂ ਉੱਚੀ ਆਵਾਜ਼ ਚਾਲੂ', hi: 'अतिरिक्त तेज़ आवाज़ चालू' },
  'Louder boost off': { pa: 'ਵਾਧੂ ਉੱਚੀ ਆਵਾਜ਼ ਬੰਦ', hi: 'अतिरिक्त तेज़ आवाज़ बंद' },
  'Makes quiet recordings louder, with a limiter so loud parts do not distort badly. Background noise gets louder too. Start with your volume low.': { pa: 'ਹੌਲੀ ਰਿਕਾਰਡਿੰਗਾਂ ਨੂੰ ਉੱਚਾ ਕਰਦਾ ਹੈ, ਇੱਕ ਹੱਦਬੰਦੀ ਨਾਲ ਤਾਂ ਜੋ ਉੱਚੇ ਹਿੱਸੇ ਬਹੁਤ ਨਾ ਵਿਗੜਨ। ਪਿੱਛੇ ਦਾ ਸ਼ੋਰ ਵੀ ਉੱਚਾ ਹੁੰਦਾ ਹੈ। ਆਵਾਜ਼ ਘੱਟ ਰੱਖ ਕੇ ਸ਼ੁਰੂ ਕਰੋ।', hi: 'धीमी रिकॉर्डिंग को तेज़ करता है, एक सीमक के साथ ताकि तेज़ हिस्से बहुत न बिगड़ें। पीछे का शोर भी तेज़ होता है। आवाज़ कम रखकर शुरू करें।' },
  'This recording cannot be boosted here, so it plays at its normal level.': { pa: 'ਇਹ ਰਿਕਾਰਡਿੰਗ ਇੱਥੇ ਉੱਚੀ ਨਹੀਂ ਕੀਤੀ ਜਾ ਸਕਦੀ, ਇਸ ਲਈ ਇਹ ਆਪਣੇ ਆਮ ਪੱਧਰ ਤੇ ਚੱਲਦੀ ਹੈ।', hi: 'यह रिकॉर्डिंग यहाँ तेज़ नहीं की जा सकती, इसलिए यह अपने सामान्य स्तर पर चलती है।' },
  'Off: this recording plays at its own level.': { pa: 'ਬੰਦ: ਇਹ ਰਿਕਾਰਡਿੰਗ ਆਪਣੇ ਪੱਧਰ ਤੇ ਚੱਲਦੀ ਹੈ।', hi: 'बंद: यह रिकॉर्डिंग अपने स्तर पर चलती है।' },
  'Not applied on this browser: it ignores volume settings.': { pa: 'ਇਸ ਬ੍ਰਾਊਜ਼ਰ ਉੱਤੇ ਲਾਗੂ ਨਹੀਂ: ਇਹ ਆਵਾਜ਼ ਸੈਟਿੰਗਾਂ ਨਹੀਂ ਮੰਨਦਾ।', hi: 'इस ब्राउज़र पर लागू नहीं: यह आवाज़ सेटिंग नहीं मानता।' },
  'Only Library recordings are measured. This one plays at its own level.': { pa: 'ਸਿਰਫ਼ ਲਾਇਬ੍ਰੇਰੀ ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਮਾਪੀਆਂ ਜਾਂਦੀਆਂ ਹਨ। ਇਹ ਆਪਣੇ ਪੱਧਰ ਤੇ ਚੱਲਦੀ ਹੈ।', hi: 'केवल लाइब्रेरी की रिकॉर्डिंग मापी जाती हैं। यह अपने स्तर पर चलती है।' },
  'Checking this recording…': { pa: 'ਇਹ ਰਿਕਾਰਡਿੰਗ ਜਾਂਚੀ ਜਾ ਰਹੀ ਹੈ…', hi: 'यह रिकॉर्डिंग जाँची जा रही है…' },
  'Its numbers could not be fetched (offline or no answer), so it plays at its own level.': { pa: 'ਇਸ ਦੇ ਅੰਕੜੇ ਨਹੀਂ ਮਿਲ ਸਕੇ (ਔਫ਼ਲਾਈਨ ਜਾਂ ਕੋਈ ਜਵਾਬ ਨਹੀਂ), ਇਸ ਲਈ ਇਹ ਆਪਣੇ ਪੱਧਰ ਤੇ ਚੱਲਦੀ ਹੈ।', hi: 'इसके आँकड़े नहीं मिल सके (ऑफ़लाइन या कोई जवाब नहीं), इसलिए यह अपने स्तर पर चलती है।' },
  'This recording has not been measured yet, so it plays at its own level.': { pa: 'ਇਹ ਰਿਕਾਰਡਿੰਗ ਅਜੇ ਮਾਪੀ ਨਹੀਂ ਗਈ, ਇਸ ਲਈ ਇਹ ਆਪਣੇ ਪੱਧਰ ਤੇ ਚੱਲਦੀ ਹੈ।', hi: 'यह रिकॉर्डिंग अभी मापी नहीं गई, इसलिए यह अपने स्तर पर चलती है।' },
  'Measured at {lv}: turned down to {pct}% to match the others ({target} LUFS).': { pa: '{lv} ਮਾਪੀ ਗਈ: ਬਾਕੀਆਂ ਦੇ ਬਰਾਬਰ ਕਰਨ ਲਈ {pct}% ਤੱਕ ਹੌਲੀ ਕੀਤੀ ({target} LUFS)।', hi: '{lv} मापी गई: बाकियों के बराबर करने के लिए {pct}% तक धीमी की गई ({target} LUFS)।' },
  'Measured at {lv}: quieter than the others ({target} LUFS). It cannot be made louder here.': { pa: '{lv} ਮਾਪੀ ਗਈ: ਬਾਕੀਆਂ ਨਾਲੋਂ ਹੌਲੀ ({target} LUFS)। ਇਸ ਨੂੰ ਇੱਥੇ ਉੱਚਾ ਨਹੀਂ ਕੀਤਾ ਜਾ ਸਕਦਾ।', hi: '{lv} मापी गई: बाकियों से धीमी ({target} LUFS)। इसे यहाँ तेज़ नहीं किया जा सकता।' },
  'Measured at {lv}: already at the common level.': { pa: '{lv} ਮਾਪੀ ਗਈ: ਪਹਿਲਾਂ ਹੀ ਸਾਂਝੇ ਪੱਧਰ ਤੇ ਹੈ।', hi: '{lv} मापी गई: पहले से ही साझा स्तर पर है।' },
  "{who}'s player has its own volume here.": { pa: '{who} ਦੇ ਪਲੇਅਰ ਦੀ ਇੱਥੇ ਆਪਣੀ ਆਵਾਜ਼ ਹੈ।', hi: '{who} के प्लेयर की यहाँ अपनी आवाज़ है।' },
  "Sets {who}'s own player volume.": { pa: '{who} ਦੇ ਆਪਣੇ ਪਲੇਅਰ ਦੀ ਆਵਾਜ਼ ਤੈਅ ਕਰਦਾ ਹੈ।', hi: '{who} के अपने प्लेयर की आवाज़ तय करता है।' },
  "Uses {who}'s own volume control. The volume inside {who}'s player can still be changed there. Not your phone's volume.": { pa: '{who} ਦਾ ਆਪਣਾ ਆਵਾਜ਼ ਕੰਟਰੋਲ ਵਰਤਦਾ ਹੈ। {who} ਦੇ ਪਲੇਅਰ ਦੇ ਅੰਦਰ ਦੀ ਆਵਾਜ਼ ਉੱਥੇ ਅਜੇ ਵੀ ਬਦਲੀ ਜਾ ਸਕਦੀ ਹੈ। ਤੁਹਾਡੇ ਫ਼ੋਨ ਦੀ ਆਵਾਜ਼ ਨਹੀਂ।', hi: '{who} का अपना आवाज़ नियंत्रण इस्तेमाल करता है। {who} के प्लेयर के अंदर की आवाज़ वहाँ अब भी बदली जा सकती है। आपके फ़ोन की आवाज़ नहीं।' },
  // Karaoke card tools, first group: Ragi's voice (src/library/KirtanBacking.tsx), Harmonium (KirtanHarmonium.tsx),
  // Your practice (KirtanLog.tsx) and Practice speed (KirtanSpeed.tsx). Sa is the note's name and stays Sa.
  "Ragi's voice": { pa: 'ਰਾਗੀ ਦੀ ਆਵਾਜ਼', hi: 'रागी की आवाज़' },
  'With the ragi': { pa: 'ਰਾਗੀ ਨਾਲ', hi: 'रागी के साथ' },
  'Play the recording with the ragi singing': { pa: 'ਰਾਗੀ ਦੇ ਗਾਇਨ ਨਾਲ ਰਿਕਾਰਡਿੰਗ ਚਲਾਓ', hi: 'रागी के गायन के साथ रिकॉर्डिंग चलाएँ' },
  'Music only': { pa: 'ਸਿਰਫ਼ ਸੰਗੀਤ', hi: 'केवल संगीत' },
  "Play only the music, without the ragi's voice, so you lead the singing": { pa: 'ਸਿਰਫ਼ ਸੰਗੀਤ ਚਲਾਓ, ਰਾਗੀ ਦੀ ਆਵਾਜ਼ ਤੋਂ ਬਿਨਾਂ, ਤਾਂ ਜੋ ਗਾਇਨ ਤੁਸੀਂ ਕਰੋ', hi: 'केवल संगीत चलाएँ, रागी की आवाज़ के बिना, ताकि गायन आप करें' },
  'The recording with the ragi could not be loaded just now. Check the connection and try again.': { pa: 'ਰਾਗੀ ਵਾਲੀ ਰਿਕਾਰਡਿੰਗ ਹੁਣੇ ਲੋਡ ਨਹੀਂ ਹੋ ਸਕੀ। ਕੁਨੈਕਸ਼ਨ ਜਾਂਚੋ ਅਤੇ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।', hi: 'रागी वाली रिकॉर्डिंग अभी लोड नहीं हो सकी। कनेक्शन जाँचें और फिर कोशिश करें।' },
  'The voice can be switched once the take is done.': { pa: 'ਟੇਕ ਪੂਰਾ ਹੋਣ ਤੇ ਆਵਾਜ਼ ਬਦਲੀ ਜਾ ਸਕਦੀ ਹੈ।', hi: 'टेक पूरा होने पर आवाज़ बदली जा सकती है।' },
  'Music only keeps the harmonium, tabla and the rest. The voice was taken out by a computer, so a little of it may still be heard.': { pa: 'ਸਿਰਫ਼ ਸੰਗੀਤ ਵਿੱਚ ਹਾਰਮੋਨੀਅਮ, ਤਬਲਾ ਅਤੇ ਬਾਕੀ ਸਾਜ਼ ਰਹਿੰਦੇ ਹਨ। ਆਵਾਜ਼ ਕੰਪਿਊਟਰ ਨੇ ਕੱਢੀ ਹੈ, ਇਸ ਲਈ ਉਸ ਦਾ ਥੋੜ੍ਹਾ ਹਿੱਸਾ ਅਜੇ ਵੀ ਸੁਣਾਈ ਦੇ ਸਕਦਾ ਹੈ।', hi: 'केवल संगीत में हारमोनियम, तबला और बाकी साज़ रहते हैं। आवाज़ कंप्यूटर ने निकाली है, इसलिए उसका थोड़ा हिस्सा अब भी सुनाई दे सकता है।' },
  'Play harmonium along': { pa: 'ਨਾਲ ਹਾਰਮੋਨੀਅਮ ਵਜਾਓ', hi: 'साथ में हारमोनियम बजाएँ' },
  'The kirtan keeps playing': { pa: 'ਕੀਰਤਨ ਚੱਲਦਾ ਰਹਿੰਦਾ ਹੈ', hi: 'कीर्तन चलता रहता है' },
  'Play by ear here. This recording is also a shabad in Learn Harmonium, with its notes worked out line by line: open it to hear each line and practise it.': { pa: 'ਇੱਥੇ ਕੰਨ ਨਾਲ ਵਜਾਓ। ਇਹ ਰਿਕਾਰਡਿੰਗ ਹਾਰਮੋਨੀਅਮ ਸਿੱਖੋ ਵਿੱਚ ਵੀ ਇੱਕ ਸ਼ਬਦ ਹੈ, ਜਿਸ ਦੇ ਸੁਰ ਲਾਈਨ ਦਰ ਲਾਈਨ ਲਿਖੇ ਹਨ: ਇਸ ਨੂੰ ਖੋਲ੍ਹ ਕੇ ਹਰ ਲਾਈਨ ਸੁਣੋ ਅਤੇ ਅਭਿਆਸ ਕਰੋ।', hi: 'यहाँ कान से बजाएँ। यह रिकॉर्डिंग हारमोनियम सीखें में भी एक शबद है, जिसके सुर पंक्ति दर पंक्ति लिखे हैं: इसे खोलकर हर पंक्ति सुनें और अभ्यास करें।' },
  "No notes are mapped to this recording, so there is no tutor guidance here: play by ear. Set Sa to the ragi's key by ear (it is the same Sa as in Learn Harmonium). Learn Harmonium has lessons with notation, and scores your playing there.": { pa: 'ਇਸ ਰਿਕਾਰਡਿੰਗ ਦੇ ਸੁਰ ਲਿਖੇ ਨਹੀਂ ਗਏ, ਇਸ ਲਈ ਇੱਥੇ ਸਿਖਾਉਣ ਵਾਲੀ ਅਗਵਾਈ ਨਹੀਂ: ਕੰਨ ਨਾਲ ਵਜਾਓ। ਸਾ ਨੂੰ ਕੰਨ ਨਾਲ ਰਾਗੀ ਦੀ ਸੁਰ ਤੇ ਲਗਾਓ (ਇਹ ਉਹੀ ਸਾ ਹੈ ਜੋ ਹਾਰਮੋਨੀਅਮ ਸਿੱਖੋ ਵਿੱਚ ਹੈ)। ਹਾਰਮੋਨੀਅਮ ਸਿੱਖੋ ਵਿੱਚ ਸੁਰ-ਲਿਪੀ ਵਾਲੇ ਪਾਠ ਹਨ ਅਤੇ ਉੱਥੇ ਤੁਹਾਡੇ ਵਜਾਉਣ ਦੇ ਅੰਕ ਦਿੱਤੇ ਜਾਂਦੇ ਹਨ।', hi: 'इस रिकॉर्डिंग के सुर लिखे नहीं गए हैं, इसलिए यहाँ सिखाने वाला मार्गदर्शन नहीं है: कान से बजाएँ। सा को कान से रागी के सुर पर लगाएँ (यह वही सा है जो हारमोनियम सीखें में है)। हारमोनियम सीखें में सुर-लिपि वाले पाठ हैं और वहाँ आपके बजाने के अंक दिए जाते हैं।' },
  "Open the shabad's notes": { pa: 'ਸ਼ਬਦ ਦੇ ਸੁਰ ਖੋਲ੍ਹੋ', hi: 'शबद के सुर खोलें' },
  'Open this shabad in Learn Harmonium': { pa: 'ਇਹ ਸ਼ਬਦ ਹਾਰਮੋਨੀਅਮ ਸਿੱਖੋ ਵਿੱਚ ਖੋਲ੍ਹੋ', hi: 'यह शबद हारमोनियम सीखें में खोलें' },
  'Sa: {name}': { pa: 'ਸਾ: {name}', hi: 'सा: {name}' },
  'Lower': { pa: 'ਨੀਵਾਂ', hi: 'नीचा' },
  'Higher': { pa: 'ਉੱਚਾ', hi: 'ऊँचा' },
  'Sa lower, now {name}': { pa: 'ਸਾ ਨੀਵਾਂ, ਹੁਣ {name}', hi: 'सा नीचा, अभी {name}' },
  'Sa higher, now {name}': { pa: 'ਸਾ ਉੱਚਾ, ਹੁਣ {name}', hi: 'सा ऊँचा, अभी {name}' },
  'Harmonium: {level}': { pa: 'ਹਾਰਮੋਨੀਅਮ: {level}', hi: 'हारमोनियम: {level}' },
  'Quieter': { pa: 'ਹੌਲੀ', hi: 'धीमा' },
  'Louder': { pa: 'ਉੱਚੀ', hi: 'तेज़' },
  'Harmonium quieter, now {level}': { pa: 'ਹਾਰਮੋਨੀਅਮ ਹੌਲੀ, ਹੁਣ {level}', hi: 'हारमोनियम धीमा, अभी {level}' },
  'Harmonium louder, now {level}': { pa: 'ਹਾਰਮੋਨੀਅਮ ਉੱਚਾ, ਹੁਣ {level}', hi: 'हारमोनियम तेज़, अभी {level}' },
  'The keys you play during a take are kept with it: in a browser, Export recording can mix them in cleanly. On a phone the export is your voice only, so the take holds the harmonium only if the microphone heard it.': { pa: 'ਟੇਕ ਦੌਰਾਨ ਤੁਸੀਂ ਜੋ ਸੁਰਾਂ ਵਜਾਉਂਦੇ ਹੋ ਉਹ ਟੇਕ ਨਾਲ ਸਾਂਭੀਆਂ ਜਾਂਦੀਆਂ ਹਨ: ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ ਰਿਕਾਰਡਿੰਗ ਐਕਸਪੋਰਟ ਉਨ੍ਹਾਂ ਨੂੰ ਸਾਫ਼ ਮਿਲਾ ਸਕਦਾ ਹੈ। ਫ਼ੋਨ ਉੱਤੇ ਐਕਸਪੋਰਟ ਸਿਰਫ਼ ਤੁਹਾਡੀ ਆਵਾਜ਼ ਹੁੰਦੀ ਹੈ, ਇਸ ਲਈ ਟੇਕ ਵਿੱਚ ਹਾਰਮੋਨੀਅਮ ਤਾਂ ਹੀ ਹੁੰਦਾ ਹੈ ਜੇ ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਨੇ ਉਸ ਨੂੰ ਸੁਣਿਆ ਹੋਵੇ।', hi: 'टेक के दौरान आप जो सुर बजाते हैं वे टेक के साथ सहेजे जाते हैं: ब्राउज़र में रिकॉर्डिंग एक्सपोर्ट उन्हें साफ़ मिला सकता है। फ़ोन पर एक्सपोर्ट केवल आपकी आवाज़ होती है, इसलिए टेक में हारमोनियम तभी होता है जब माइक्रोफ़ोन ने उसे सुना हो।' },
  'Your practice': { pa: 'ਤੁਹਾਡਾ ਅਭਿਆਸ', hi: 'आपका अभ्यास' },
  'Last 7 days, all recordings: {sessions} on {days}.': { pa: 'ਪਿਛਲੇ 7 ਦਿਨ, ਸਾਰੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ: {days} ਵਿੱਚ {sessions}।', hi: 'पिछले 7 दिन, सभी रिकॉर्डिंग: {days} में {sessions}।' },
  '{n} session': { pa: '{n} ਅਭਿਆਸ-ਸੈਸ਼ਨ', hi: '{n} अभ्यास सत्र' },
  '{n} sessions': { pa: '{n} ਅਭਿਆਸ-ਸੈਸ਼ਨ', hi: '{n} अभ्यास सत्र' },
  '{n} day': { pa: '{n} ਦਿਨ', hi: '{n} दिन' },
  '{n} days': { pa: '{n} ਦਿਨ', hi: '{n} दिन' },
  '{n} line': { pa: '{n} ਲਾਈਨ', hi: '{n} पंक्ति' },
  '{n} lines': { pa: '{n} ਲਾਈਨਾਂ', hi: '{n} पंक्तियाँ' },
  '{when}, tune guide: {score}% on the tune over {lines}': { pa: '{when}, ਸੁਰ ਗਾਈਡ: {lines} ਵਿੱਚ ਸੁਰ ਤੇ {score}%', hi: '{when}, सुर गाइड: {lines} में सुर पर {score}%' },
  '{when}, tune guide: too little heard to say over {lines}': { pa: '{when}, ਸੁਰ ਗਾਈਡ: {lines} ਵਿੱਚ ਕਹਿਣ ਜੋਗਾ ਸੁਣਿਆ ਨਹੀਂ ਗਿਆ', hi: '{when}, सुर गाइड: {lines} में कहने लायक सुना नहीं गया' },
  '{when}, sang after the ragi: {lines}': { pa: '{when}, ਰਾਗੀ ਦੇ ਪਿੱਛੇ ਗਾਇਆ: {lines}', hi: '{when}, रागी के पीछे गाया: {lines}' },
  'No practice on this recording yet.': { pa: 'ਇਸ ਰਿਕਾਰਡਿੰਗ ਤੇ ਅਜੇ ਕੋਈ ਅਭਿਆਸ ਨਹੀਂ।', hi: 'इस रिकॉर्डिंग पर अभी कोई अभ्यास नहीं।' },
  'Kept on this phone only.': { pa: 'ਸਿਰਫ਼ ਇਸ ਫ਼ੋਨ ਤੇ ਸਾਂਭਿਆ ਹੈ।', hi: 'केवल इस फ़ोन पर सहेजा है।' },
  'Yes, clear the whole practice log': { pa: 'ਹਾਂ, ਪੂਰਾ ਅਭਿਆਸ ਲੌਗ ਸਾਫ਼ ਕਰੋ', hi: 'हाँ, पूरा अभ्यास लॉग साफ़ करें' },
  'Clear the practice log': { pa: 'ਅਭਿਆਸ ਲੌਗ ਸਾਫ਼ ਕਰੋ', hi: 'अभ्यास लॉग साफ़ करें' },
  'Yes, clear all': { pa: 'ਹਾਂ, ਸਭ ਸਾਫ਼ ਕਰੋ', hi: 'हाँ, सब साफ़ करें' },
  'Clear log': { pa: 'ਲੌਗ ਸਾਫ਼ ਕਰੋ', hi: 'लॉग साफ़ करें' },
  'Keep the practice log': { pa: 'ਅਭਿਆਸ ਲੌਗ ਰੱਖੋ', hi: 'अभ्यास लॉग रखें' },
  'Keep it': { pa: 'ਰੱਖੋ', hi: 'रखें' },
  'Practice speed': { pa: 'ਅਭਿਆਸ ਦੀ ਰਫ਼ਤਾਰ', hi: 'अभ्यास की गति' },
  'Normal speed': { pa: 'ਆਮ ਰਫ਼ਤਾਰ', hi: 'सामान्य गति' },
  'A take is recorded and played back at normal speed.': { pa: 'ਟੇਕ ਆਮ ਰਫ਼ਤਾਰ ਤੇ ਰਿਕਾਰਡ ਹੁੰਦਾ ਹੈ ਅਤੇ ਚਲਾਇਆ ਜਾਂਦਾ ਹੈ।', hi: 'टेक सामान्य गति पर रिकॉर्ड होता है और चलाया जाता है।' },
  'Slower keeps the same pitch, so you can learn the tune. A take is always recorded at normal speed.': { pa: 'ਹੌਲੀ ਰਫ਼ਤਾਰ ਵਿੱਚ ਸੁਰ ਉਹੀ ਰਹਿੰਦੀ ਹੈ, ਇਸ ਲਈ ਤੁਸੀਂ ਧੁਨ ਸਿੱਖ ਸਕਦੇ ਹੋ। ਟੇਕ ਹਮੇਸ਼ਾ ਆਮ ਰਫ਼ਤਾਰ ਤੇ ਰਿਕਾਰਡ ਹੁੰਦਾ ਹੈ।', hi: 'धीमी गति में सुर वही रहता है, इसलिए आप धुन सीख सकते हैं। टेक हमेशा सामान्य गति पर रिकॉर्ड होता है।' },
  '{speed} speed, pitch kept': { pa: '{speed} ਰਫ਼ਤਾਰ, ਸੁਰ ਉਹੀ ਰਹਿੰਦੀ ਹੈ', hi: '{speed} गति, सुर वही रहता है' },
  // Karaoke card, lines and reading rows (src/library/KirtanLines.tsx, ThreeLanguageRows.tsx). BaniDB and the
  // translators' names stay as written; the Gurbani lines themselves are never put through this table.
  'Show lines': { pa: 'ਲਾਈਨਾਂ ਦਿਖਾਓ', hi: 'पंक्तियाँ दिखाएँ' },
  'The Gurbani line being sung, and the next one. Text: BaniDB.': { pa: 'ਜੋ ਗੁਰਬਾਣੀ ਦੀ ਪੰਕਤੀ ਗਾਈ ਜਾ ਰਹੀ ਹੈ, ਅਤੇ ਅਗਲੀ। ਪਾਠ: BaniDB।', hi: 'जो गुरबाणी की पंक्ति गाई जा रही है, और अगली। पाठ: BaniDB।' },
  'Text size': { pa: 'ਲਿਖਤ ਦਾ ਆਕਾਰ', hi: 'पाठ का आकार' },
  'Smaller Gurbani text': { pa: 'ਗੁਰਬਾਣੀ ਦੀ ਲਿਖਤ ਛੋਟੀ', hi: 'गुरबाणी का पाठ छोटा' },
  'Larger Gurbani text': { pa: 'ਗੁਰਬਾਣੀ ਦੀ ਲਿਖਤ ਵੱਡੀ', hi: 'गुरबाणी का पाठ बड़ा' },
  'Rows under each Gurmukhi line (each on or off)': { pa: 'ਹਰ ਗੁਰਮੁਖੀ ਲਾਈਨ ਹੇਠਾਂ ਕਤਾਰਾਂ (ਹਰ ਇੱਕ ਚਾਲੂ ਜਾਂ ਬੰਦ)', hi: 'हर गुरमुखी पंक्ति के नीचे की कतारें (हर एक चालू या बंद)' },
  'Read in (one or more)': { pa: 'ਇਨ੍ਹਾਂ ਵਿੱਚ ਪੜ੍ਹੋ (ਇੱਕ ਜਾਂ ਵੱਧ)', hi: 'इनमें पढ़ें (एक या अधिक)' },
  'Meaning (none, one, two or all three)': { pa: 'ਅਰਥ (ਕੋਈ ਨਹੀਂ, ਇੱਕ, ਦੋ ਜਾਂ ਤਿੰਨੋਂ)', hi: 'अर्थ (कोई नहीं, एक, दो या तीनों)' },
  'No meanings': { pa: 'ਕੋਈ ਅਰਥ ਨਹੀਂ', hi: 'कोई अर्थ नहीं' },
  'At least one reading script stays on': { pa: 'ਘੱਟੋ-ਘੱਟ ਇੱਕ ਪੜ੍ਹਨ ਦੀ ਲਿਪੀ ਚਾਲੂ ਰਹਿੰਦੀ ਹੈ', hi: 'कम से कम एक पढ़ने की लिपि चालू रहती है' },
  'Gurmukhi, the original': { pa: 'ਗੁਰਮੁਖੀ, ਅਸਲ', hi: 'गुरमुखी, मूल' },
  'English transliteration in Roman letters': { pa: 'ਰੋਮਨ ਅੱਖਰਾਂ ਵਿੱਚ ਅੰਗਰੇਜ਼ੀ ਲਿਪੀਅੰਤਰ', hi: 'रोमन अक्षरों में अंग्रेज़ी लिप्यंतरण' },
  'Hindi transliteration in Devanagari': { pa: 'ਦੇਵਨਾਗਰੀ ਵਿੱਚ ਹਿੰਦੀ ਲਿਪੀਅੰਤਰ', hi: 'देवनागरी में हिन्दी लिप्यंतरण' },
  'Punjabi meaning': { pa: 'ਪੰਜਾਬੀ ਅਰਥ', hi: 'पंजाबी अर्थ' },
  'English meaning': { pa: 'ਅੰਗਰੇਜ਼ੀ ਅਰਥ', hi: 'अंग्रेज़ी अर्थ' },
  'Gurmukhi, always shown': { pa: 'ਗੁਰਮੁਖੀ, ਹਮੇਸ਼ਾ ਦਿਖਾਈ ਜਾਂਦੀ', hi: 'गुरमुखी, हमेशा दिखाई जाती है' },
  'Hindi words in Devanagari': { pa: 'ਦੇਵਨਾਗਰੀ ਵਿੱਚ ਹਿੰਦੀ ਸ਼ਬਦ', hi: 'देवनागरी में हिन्दी शब्द' },
  'Words in Roman letters': { pa: 'ਰੋਮਨ ਅੱਖਰਾਂ ਵਿੱਚ ਸ਼ਬਦ', hi: 'रोमन अक्षरों में शब्द' },
  '{label}, shown': { pa: '{label}, ਦਿਖਾਇਆ ਜਾ ਰਿਹਾ', hi: '{label}, दिखाया जा रहा है' },
  '{label}, hidden': { pa: '{label}, ਲੁਕਾਇਆ ਹੋਇਆ', hi: '{label}, छिपा हुआ' },
  'not available': { pa: 'ਉਪਲਬਧ ਨਹੀਂ', hi: 'उपलब्ध नहीं' },
  'Being sung: {rows}': { pa: 'ਗਾਈ ਜਾ ਰਹੀ: {rows}', hi: 'गाई जा रही: {rows}' },
  'Last sung: {rows}': { pa: 'ਆਖ਼ਰੀ ਗਾਈ ਗਈ: {rows}', hi: 'आख़िरी गाई गई: {rows}' },
  'Next: {line}': { pa: 'ਅਗਲੀ: {line}', hi: 'अगली: {line}' },
  'Next line: {line}': { pa: 'ਅਗਲੀ ਪੰਕਤੀ: {line}', hi: 'अगली पंक्ति: {line}' },
  'Gurbani lines': { pa: 'ਗੁਰਬਾਣੀ ਦੀਆਂ ਪੰਕਤੀਆਂ', hi: 'गुरबाणी की पंक्तियाँ' },
  'Loading the transliteration and meanings…': { pa: 'ਲਿਪੀਅੰਤਰ ਅਤੇ ਅਰਥ ਲੋਡ ਹੋ ਰਹੇ ਹਨ…', hi: 'लिप्यंतरण और अर्थ लोड हो रहे हैं…' },
  'The transliteration and meanings need the internet the first time. The Gurmukhi is shown.': { pa: 'ਲਿਪੀਅੰਤਰ ਅਤੇ ਅਰਥਾਂ ਲਈ ਪਹਿਲੀ ਵਾਰ ਇੰਟਰਨੈੱਟ ਚਾਹੀਦਾ ਹੈ। ਗੁਰਮੁਖੀ ਦਿਖਾਈ ਜਾ ਰਹੀ ਹੈ।', hi: 'लिप्यंतरण और अर्थ के लिए पहली बार इंटरनेट चाहिए। गुरमुखी दिखाई जा रही है।' },
  'Not available for this line: {list}.': { pa: 'ਇਸ ਲਾਈਨ ਲਈ ਉਪਲਬਧ ਨਹੀਂ: {list}।', hi: 'इस पंक्ति के लिए उपलब्ध नहीं: {list}।' },
  'Transliteration: BaniDB': { pa: 'ਲਿਪੀਅੰਤਰ: BaniDB', hi: 'लिप्यंतरण: BaniDB' },
  'Meanings: {names} (via BaniDB)': { pa: 'ਅਰਥ: {names} (BaniDB ਰਾਹੀਂ)', hi: 'अर्थ: {names} (BaniDB के माध्यम से)' },
  'Text and meanings: BaniDB': { pa: 'ਪਾਠ ਅਤੇ ਅਰਥ: BaniDB', hi: 'पाठ और अर्थ: BaniDB' },
  'Text and meanings: BaniDB ({keys})': { pa: 'ਪਾਠ ਅਤੇ ਅਰਥ: BaniDB ({keys})', hi: 'पाठ और अर्थ: BaniDB ({keys})' },
  'None': { pa: 'ਕੋਈ ਨਹੀਂ', hi: 'कोई नहीं' },
  // Karaoke card, practise a part and Shabad jumps (src/library/KirtanPractice.tsx)
  'This recording sings {n} Shabads in turn{where}.': { pa: 'ਇਹ ਰਿਕਾਰਡਿੰਗ {n} ਸ਼ਬਦ ਵਾਰੀ-ਵਾਰੀ ਗਾਉਂਦੀ ਹੈ{where}।', hi: 'यह रिकॉर्डिंग {n} शबद बारी-बारी से गाती है{where}।' },
  'This recording sings {n} Shabads, in {parts} parts{where}.': { pa: 'ਇਹ ਰਿਕਾਰਡਿੰਗ {n} ਸ਼ਬਦ ਗਾਉਂਦੀ ਹੈ, {parts} ਹਿੱਸਿਆਂ ਵਿੱਚ{where}।', hi: 'यह रिकॉर्डिंग {n} शबद गाती है, {parts} भागों में{where}।' },
  '; now part {i} of {total}': { pa: '; ਹੁਣ ਹਿੱਸਾ {i} / {total}', hi: '; अभी भाग {i} / {total}' },
  '(this Shabad, time {nth} of {times})': { pa: '(ਇਹ ਸ਼ਬਦ, ਵਾਰ {nth} / {times})', hi: '(यह शबद, बार {nth} / {times})' },
  'Shabad jumps are off while recording.': { pa: 'ਰਿਕਾਰਡਿੰਗ ਦੌਰਾਨ ਸ਼ਬਦ ਤੇ ਛਾਲ ਬੰਦ ਹੈ।', hi: 'रिकॉर्डिंग के दौरान शबद पर छलाँग बंद है।' },
  'Go to the previous Shabad in this recording': { pa: 'ਇਸ ਰਿਕਾਰਡਿੰਗ ਵਿੱਚ ਪਿਛਲੇ ਸ਼ਬਦ ਤੇ ਜਾਓ', hi: 'इस रिकॉर्डिंग में पिछले शबद पर जाएँ' },
  'Go to the next Shabad in this recording': { pa: 'ਇਸ ਰਿਕਾਰਡਿੰਗ ਵਿੱਚ ਅਗਲੇ ਸ਼ਬਦ ਤੇ ਜਾਓ', hi: 'इस रिकॉर्डिंग में अगले शबद पर जाएँ' },
  'Practise a part': { pa: 'ਇੱਕ ਹਿੱਸੇ ਦਾ ਅਭਿਆਸ ਕਰੋ', hi: 'एक भाग का अभ्यास करें' },
  'Repeating line {n} of {total} sung ({from} to {to}).': { pa: 'ਗਾਈਆਂ {total} ਲਾਈਨਾਂ ਵਿੱਚੋਂ ਲਾਈਨ {n} ਦੁਹਰਾਈ ਜਾ ਰਹੀ ਹੈ ({from} ਤੋਂ {to})।', hi: 'गाई गई {total} पंक्तियों में से पंक्ति {n} दोहराई जा रही है ({from} से {to})।' },
  'Repeating lines {a} to {b} of {total} sung ({from} to {to}).': { pa: 'ਗਾਈਆਂ {total} ਲਾਈਨਾਂ ਵਿੱਚੋਂ ਲਾਈਨ {a} ਤੋਂ {b} ਦੁਹਰਾਈਆਂ ਜਾ ਰਹੀਆਂ ਹਨ ({from} ਤੋਂ {to})।', hi: 'गाई गई {total} पंक्तियों में से पंक्ति {a} से {b} दोहराई जा रही हैं ({from} से {to})।' },
  'Stop repeating': { pa: 'ਦੁਹਰਾਉਣਾ ਰੋਕੋ', hi: 'दोहराना रोकें' },
  'Stop repeating this part and play on': { pa: 'ਇਸ ਹਿੱਸੇ ਨੂੰ ਦੁਹਰਾਉਣਾ ਰੋਕੋ ਅਤੇ ਅੱਗੇ ਚਲਾਓ', hi: 'इस भाग को दोहराना रोकें और आगे चलाएँ' },
  'Repeat this line': { pa: 'ਇਹ ਲਾਈਨ ਦੁਹਰਾਓ', hi: 'यह पंक्ति दोहराएँ' },
  'Repeat the line being sung until you stop it': { pa: 'ਗਾਈ ਜਾ ਰਹੀ ਲਾਈਨ ਨੂੰ ਉਦੋਂ ਤੱਕ ਦੁਹਰਾਓ ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ ਰੋਕੋ', hi: 'गाई जा रही पंक्ति को तब तक दोहराएँ जब तक आप रोकें' },
  'Choose a part': { pa: 'ਹਿੱਸਾ ਚੁਣੋ', hi: 'भाग चुनें' },
  'Cancel choosing a part': { pa: 'ਹਿੱਸਾ ਚੁਣਨਾ ਰੱਦ ਕਰੋ', hi: 'भाग चुनना रद्द करें' },
  'Choose the first and last sung line of a part to repeat': { pa: 'ਦੁਹਰਾਉਣ ਲਈ ਹਿੱਸੇ ਦੀ ਪਹਿਲੀ ਅਤੇ ਆਖ਼ਰੀ ਗਾਈ ਲਾਈਨ ਚੁਣੋ', hi: 'दोहराने के लिए भाग की पहली और आख़िरी गाई गई पंक्ति चुनें' },
  'Part practice is off while recording.': { pa: 'ਰਿਕਾਰਡਿੰਗ ਦੌਰਾਨ ਹਿੱਸੇ ਦਾ ਅਭਿਆਸ ਬੰਦ ਹੈ।', hi: 'रिकॉर्डिंग के दौरान भाग का अभ्यास बंद है।' },
  'Tap the first line of the part.': { pa: 'ਹਿੱਸੇ ਦੀ ਪਹਿਲੀ ਲਾਈਨ ਤੇ ਛੋਹੋ।', hi: 'भाग की पहली पंक्ति को छुएँ।' },
  'Now tap the last line of the part.': { pa: 'ਹੁਣ ਹਿੱਸੇ ਦੀ ਆਖ਼ਰੀ ਲਾਈਨ ਤੇ ਛੋਹੋ।', hi: 'अब भाग की आख़िरी पंक्ति को छुएँ।' },
  'Line {n} at {time}: {text}': { pa: 'ਲਾਈਨ {n}, {time} ਤੇ: {text}', hi: 'पंक्ति {n}, {time} पर: {text}' },
  'Chosen as the first line': { pa: 'ਪਹਿਲੀ ਲਾਈਨ ਵਜੋਂ ਚੁਣੀ ਗਈ', hi: 'पहली पंक्ति के रूप में चुनी गई' },
  // Next and Previous ragi, the ragi list and the queue's reading labels (src/listen/ragi.ts, useRagi.ts, NowPlaying.tsx).
  // The word is ragi, reader or artist; the names of people stay as written.
  'ragi': { pa: 'ਰਾਗੀ', hi: 'रागी' },
  'reader': { pa: 'ਪਾਠੀ', hi: 'पाठी' },
  'artist': { pa: 'ਕਲਾਕਾਰ', hi: 'कलाकार' },
  'Previous {cap}': { pa: 'ਪਿਛਲਾ {cap}', hi: 'पिछला {cap}' },
  'Next {cap}': { pa: 'ਅਗਲਾ {cap}', hi: 'अगला {cap}' },
  'Previous {word}: play the {word} before this one in the list': { pa: 'ਪਿਛਲਾ {word}: ਸੂਚੀ ਵਿੱਚ ਇਸ ਤੋਂ ਪਹਿਲਾਂ ਵਾਲਾ {word} ਚਲਾਓ', hi: 'पिछला {word}: सूची में इससे पहले वाला {word} चलाएँ' },
  'Previous {word}: play the {word} heard before': { pa: 'ਪਿਛਲਾ {word}: ਪਹਿਲਾਂ ਸੁਣਿਆ {word} ਚਲਾਓ', hi: 'पिछला {word}: पहले सुना हुआ {word} चलाएँ' },
  'Next {word}: play a different {word}, picked at random': { pa: 'ਅਗਲਾ {word}: ਕੋਈ ਹੋਰ {word} ਚਲਾਓ, ਬੇਤਰਤੀਬ ਚੁਣਿਆ', hi: 'अगला {word}: कोई दूसरा {word} चलाएँ, यादृच्छिक चुना हुआ' },
  'Next {word}: play a different {word}, next in the list': { pa: 'ਅਗਲਾ {word}: ਕੋਈ ਹੋਰ {word} ਚਲਾਓ, ਸੂਚੀ ਵਿੱਚ ਅਗਲਾ', hi: 'अगला {word}: कोई दूसरा {word} चलाएँ, सूची में अगला' },
  'Loading the {word}’s recordings…': { pa: '{word} ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਲੋਡ ਹੋ ਰਹੀਆਂ ਹਨ…', hi: '{word} की रिकॉर्डिंग लोड हो रही हैं…' },
  'Only one {word} in this collection, so there is no other to move to.': { pa: 'ਇਸ ਸੰਗ੍ਰਹਿ ਵਿੱਚ ਸਿਰਫ਼ ਇੱਕ {word} ਹੈ, ਇਸ ਲਈ ਜਾਣ ਲਈ ਕੋਈ ਹੋਰ ਨਹੀਂ।', hi: 'इस संग्रह में केवल एक {word} है, इसलिए जाने के लिए कोई और नहीं।' },
  'No {word} list for this recording.': { pa: 'ਇਸ ਰਿਕਾਰਡਿੰਗ ਲਈ ਕੋਈ {word} ਸੂਚੀ ਨਹੀਂ।', hi: 'इस रिकॉर्डिंग के लिए कोई {word} सूची नहीं।' },
  'The {word} list could not be loaded.': { pa: '{word} ਸੂਚੀ ਲੋਡ ਨਹੀਂ ਹੋ ਸਕੀ।', hi: '{word} सूची लोड नहीं हो सकी।' },
  'This recording has no known {word}, so Next {cap} is not offered.': { pa: 'ਇਸ ਰਿਕਾਰਡਿੰਗ ਦਾ ਕੋਈ {word} ਪਤਾ ਨਹੀਂ, ਇਸ ਲਈ ਅਗਲਾ {cap} ਨਹੀਂ ਦਿੱਤਾ ਜਾਂਦਾ।', hi: 'इस रिकॉर्डिंग का कोई {word} ज्ञात नहीं, इसलिए अगला {cap} नहीं दिया जाता।' },
  'Previous {cap}: no earlier {word} heard yet.': { pa: 'ਪਿਛਲਾ {cap}: ਅਜੇ ਤੱਕ ਕੋਈ ਪਹਿਲਾਂ ਦਾ {word} ਨਹੀਂ ਸੁਣਿਆ।', hi: 'पिछला {cap}: अभी तक कोई पहले का {word} नहीं सुना।' },
  'No earlier {word} heard yet.': { pa: 'ਅਜੇ ਤੱਕ ਕੋਈ ਪਹਿਲਾਂ ਦਾ {word} ਨਹੀਂ ਸੁਣਿਆ।', hi: 'अभी तक कोई पहले का {word} नहीं सुना।' },
  'No recordings of {name} can be played right now.': { pa: '{name} ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਹੁਣੇ ਨਹੀਂ ਚੱਲ ਸਕਦੀਆਂ।', hi: '{name} की रिकॉर्डिंग अभी नहीं चल सकतीं।' },
  'The recordings of {name} could not be loaded. Check the connection and try again.': { pa: '{name} ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਲੋਡ ਨਹੀਂ ਹੋ ਸਕੀਆਂ। ਕੁਨੈਕਸ਼ਨ ਜਾਂਚੋ ਅਤੇ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।', hi: '{name} की रिकॉर्डिंग लोड नहीं हो सकीं। कनेक्शन जाँचें और फिर कोशिश करें।' },
  'Search {n} {word}': { pa: 'ਇਨ੍ਹਾਂ {n} ਵਿੱਚ ਖੋਜੋ ({word})', hi: 'इन {n} में खोजें ({word})' },
  'Search the {word} list': { pa: '{word} ਸੂਚੀ ਵਿੱਚ ਖੋਜੋ', hi: '{word} सूची में खोजें' },
  'No {word} matches “{q}”.': { pa: 'ਕੋਈ {word} “{q}” ਨਾਲ ਮੇਲ ਨਹੀਂ ਖਾਂਦਾ।', hi: 'कोई {word} “{q}” से मेल नहीं खाता।' },
  'Playing now: {name}': { pa: 'ਹੁਣ ਚੱਲ ਰਿਹਾ: {name}', hi: 'अभी चल रहा: {name}' },
  'Play {name}': { pa: '{name} ਚਲਾਓ', hi: '{name} चलाएँ' },
  '{n} recording': { pa: '{n} ਰਿਕਾਰਡਿੰਗ', hi: '{n} रिकॉर्डिंग' },
  'Show all {n} tracks': { pa: 'ਸਾਰੇ {n} ਟਰੈਕ ਦਿਖਾਓ', hi: 'सभी {n} ट्रैक दिखाएँ' },
  'Show all {n}': { pa: 'ਸਾਰੇ {n} ਦਿਖਾਓ', hi: 'सभी {n} दिखाएँ' },
  'Continue listening: {title}': { pa: 'ਸੁਣਨਾ ਜਾਰੀ ਰੱਖੋ: {title}', hi: 'सुनना जारी रखें: {title}' },
  ', from {time}': { pa: ', {time} ਤੋਂ', hi: ', {time} से' },
  '. Open {name}': { pa: '। {name} ਖੋਲ੍ਹੋ', hi: '। {name} खोलें' },
  'Listen along': { pa: 'ਨਾਲ ਸੁਣੋ', hi: 'साथ सुनें' },
  'Paused at {time}': { pa: '{time} ਤੇ ਰੁਕਿਆ', hi: '{time} पर रुका' },
  "Couldn't play. Tap to try again.": { pa: 'ਚੱਲ ਨਹੀਂ ਸਕਿਆ। ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਲਈ ਛੋਹੋ।', hi: 'चल नहीं सका। दोबारा कोशिश के लिए छुएँ।' },
  'Recording: {title}, {artist}': { pa: 'ਰਿਕਾਰਡਿੰਗ: {title}, {artist}', hi: 'रिकॉर्डिंग: {title}, {artist}' },
  'recording {n}': { pa: 'ਰਿਕਾਰਡਿੰਗ {n}', hi: 'रिकॉर्डिंग {n}' },
  'Try playing {name} again': { pa: '{name} ਫਿਰ ਚਲਾ ਕੇ ਵੇਖੋ', hi: '{name} फिर चलाकर देखें' },
  'Pause {name}': { pa: '{name} ਰੋਕੋ', hi: '{name} रोकें' },
  'Show the whole player': { pa: 'ਪੂਰਾ ਪਲੇਅਰ ਦਿਖਾਓ', hi: 'पूरा प्लेयर दिखाएँ' },
  'Make the player smaller': { pa: 'ਪਲੇਅਰ ਛੋਟਾ ਕਰੋ', hi: 'प्लेयर छोटा करें' },
  'The text moves along with this recording by its length. Sections jump the recording to the part you pick.': { pa: 'ਲਿਖਤ ਇਸ ਰਿਕਾਰਡਿੰਗ ਦੀ ਲੰਬਾਈ ਮੁਤਾਬਕ ਇਸ ਦੇ ਨਾਲ ਚੱਲਦੀ ਹੈ। ਭਾਗਾਂ ਤੇ ਛੋਹਣ ਨਾਲ ਰਿਕਾਰਡਿੰਗ ਤੁਹਾਡੇ ਚੁਣੇ ਹਿੱਸੇ ਤੇ ਪਹੁੰਚ ਜਾਂਦੀ ਹੈ।', hi: 'पाठ इस रिकॉर्डिंग की लंबाई के अनुसार इसके साथ चलता है। भागों को छूने से रिकॉर्डिंग आपके चुने हिस्से पर पहुँच जाती है।' },
  'This recording is a part of the bani or a sung one, so the text does not move with it: scroll yourself, or turn Auto-scroll on.': { pa: 'ਇਹ ਰਿਕਾਰਡਿੰਗ ਬਾਣੀ ਦਾ ਇੱਕ ਹਿੱਸਾ ਹੈ ਜਾਂ ਗਾਈ ਹੋਈ ਹੈ, ਇਸ ਲਈ ਲਿਖਤ ਇਸ ਦੇ ਨਾਲ ਨਹੀਂ ਚੱਲਦੀ: ਆਪ ਸਕ੍ਰੌਲ ਕਰੋ, ਜਾਂ ਆਪਣੇ-ਆਪ ਸਕ੍ਰੌਲ ਚਾਲੂ ਕਰੋ।', hi: 'यह रिकॉर्डिंग बाणी का एक हिस्सा है या गाई हुई है, इसलिए पाठ इसके साथ नहीं चलता: खुद स्क्रॉल करें, या ऑटो-स्क्रॉल चालू करें।' },
  'Gurbani text: {text}': { pa: 'ਗੁਰਬਾਣੀ ਦਾ ਪਾਠ: {text}', hi: 'गुरबाणी का पाठ: {text}' },
  // Karaoke card, sing and record (src/library/KirtanSing.tsx; the feedback lines come from feedbackOf in singing.ts).
  // The file name "Sangat Saathi practice" is written by the app and stays as it is.
  'Sing and record': { pa: 'ਗਾਓ ਅਤੇ ਰਿਕਾਰਡ ਕਰੋ', hi: 'गाएँ और रिकॉर्ड करें' },
  'Use headphones, so the microphone hears only you. Your voice stays on this device until you export it.': { pa: 'ਹੈੱਡਫ਼ੋਨ ਲਗਾਓ, ਤਾਂ ਜੋ ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਸਿਰਫ਼ ਤੁਹਾਨੂੰ ਸੁਣੇ। ਤੁਹਾਡੀ ਆਵਾਜ਼ ਇਸ ਡਿਵਾਈਸ ਤੇ ਹੀ ਰਹਿੰਦੀ ਹੈ ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ ਇਸ ਨੂੰ ਐਕਸਪੋਰਟ ਨਹੀਂ ਕਰਦੇ।', hi: 'हेडफ़ोन लगाएँ, ताकि माइक्रोफ़ोन केवल आपको सुने। आपकी आवाज़ इसी डिवाइस पर रहती है जब तक आप उसे एक्सपोर्ट नहीं करते।' },
  'This recording is listed as instrumental: there is no voice in it to follow, only the lines lit on screen.': { pa: 'ਇਹ ਰਿਕਾਰਡਿੰਗ ਸਾਜ਼ਾਂ ਵਾਲੀ ਵਜੋਂ ਦਰਜ ਹੈ: ਇਸ ਵਿੱਚ ਪਿੱਛੇ ਚੱਲਣ ਲਈ ਕੋਈ ਆਵਾਜ਼ ਨਹੀਂ, ਸਿਰਫ਼ ਸਕ੍ਰੀਨ ਤੇ ਜਗਦੀਆਂ ਲਾਈਨਾਂ ਹਨ।', hi: 'यह रिकॉर्डिंग साज़ वाली के रूप में दर्ज है: इसमें पीछे चलने के लिए कोई आवाज़ नहीं, केवल स्क्रीन पर जगती पंक्तियाँ हैं।' },
  "You sing over the ragi's own recording, their voice included: turn the Track down to hear yourself. There is no backing track without the voice, and the app does not separate voices.": { pa: 'ਤੁਸੀਂ ਰਾਗੀ ਦੀ ਆਪਣੀ ਰਿਕਾਰਡਿੰਗ ਉੱਤੇ ਗਾਉਂਦੇ ਹੋ, ਉਨ੍ਹਾਂ ਦੀ ਆਵਾਜ਼ ਸਮੇਤ: ਆਪਣੇ ਆਪ ਨੂੰ ਸੁਣਨ ਲਈ ਟਰੈਕ ਹੌਲੀ ਕਰੋ। ਆਵਾਜ਼ ਤੋਂ ਬਿਨਾਂ ਕੋਈ ਬੈਕਿੰਗ ਟਰੈਕ ਨਹੀਂ ਹੈ, ਅਤੇ ਐਪ ਆਵਾਜ਼ਾਂ ਨੂੰ ਵੱਖ ਨਹੀਂ ਕਰਦੀ।', hi: 'आप रागी की अपनी रिकॉर्डिंग पर गाते हैं, उनकी आवाज़ समेत: खुद को सुनने के लिए ट्रैक धीमा करें। आवाज़ के बिना कोई बैकिंग ट्रैक नहीं है, और ऐप आवाज़ें अलग नहीं करता।' },
  'Track': { pa: 'ਟਰੈਕ', hi: 'ट्रैक' },
  'My voice': { pa: 'ਮੇਰੀ ਆਵਾਜ਼', hi: 'मेरी आवाज़' },
  '{what} quieter, now {level}': { pa: '{what} ਹੌਲੀ, ਹੁਣ {level}', hi: '{what} धीमा, अभी {level}' },
  '{what} louder, now {level}': { pa: '{what} ਉੱਚੀ, ਹੁਣ {level}', hi: '{what} तेज़, अभी {level}' },
  'On iPhone and iPad browsers the Track and My voice levels cannot be changed: both play at full. Use headphones, or the app on the phone.': { pa: 'iPhone ਅਤੇ iPad ਦੇ ਬ੍ਰਾਊਜ਼ਰਾਂ ਵਿੱਚ ਟਰੈਕ ਅਤੇ ਮੇਰੀ ਆਵਾਜ਼ ਦੇ ਪੱਧਰ ਨਹੀਂ ਬਦਲੇ ਜਾ ਸਕਦੇ: ਦੋਵੇਂ ਪੂਰੀ ਆਵਾਜ਼ ਤੇ ਚੱਲਦੇ ਹਨ। ਹੈੱਡਫ਼ੋਨ ਵਰਤੋ, ਜਾਂ ਫ਼ੋਨ ਤੇ ਐਪ।', hi: 'iPhone और iPad के ब्राउज़र में ट्रैक और मेरी आवाज़ के स्तर नहीं बदले जा सकते: दोनों पूरी आवाज़ पर चलते हैं। हेडफ़ोन इस्तेमाल करें, या फ़ोन पर ऐप।' },
  'Stop recording': { pa: 'ਰਿਕਾਰਡਿੰਗ ਰੋਕੋ', hi: 'रिकॉर्डिंग रोकें' },
  'Stop recording your voice': { pa: 'ਆਪਣੀ ਆਵਾਜ਼ ਦੀ ਰਿਕਾਰਡਿੰਗ ਰੋਕੋ', hi: 'अपनी आवाज़ की रिकॉर्डिंग रोकें' },
  'Record again': { pa: 'ਫਿਰ ਰਿਕਾਰਡ ਕਰੋ', hi: 'फिर रिकॉर्ड करें' },
  'Record my voice': { pa: 'ਮੇਰੀ ਆਵਾਜ਼ ਰਿਕਾਰਡ ਕਰੋ', hi: 'मेरी आवाज़ रिकॉर्ड करें' },
  'Record a new take; the last one is replaced': { pa: 'ਨਵਾਂ ਟੇਕ ਰਿਕਾਰਡ ਕਰੋ; ਪਿਛਲਾ ਬਦਲ ਦਿੱਤਾ ਜਾਵੇਗਾ', hi: 'नया टेक रिकॉर्ड करें; पिछला बदल दिया जाएगा' },
  'Record your voice while the track plays from the line being sung': { pa: 'ਟਰੈਕ ਗਾਈ ਜਾ ਰਹੀ ਲਾਈਨ ਤੋਂ ਚੱਲਦੇ ਸਮੇਂ ਆਪਣੀ ਆਵਾਜ਼ ਰਿਕਾਰਡ ਕਰੋ', hi: 'ट्रैक के गाई जा रही पंक्ति से चलते समय अपनी आवाज़ रिकॉर्ड करें' },
  'Stop hearing the take': { pa: 'ਟੇਕ ਸੁਣਨਾ ਰੋਕੋ', hi: 'टेक सुनना रोकें' },
  'Hear my take': { pa: 'ਮੇਰਾ ਟੇਕ ਸੁਣੋ', hi: 'मेरा टेक सुनें' },
  'Hear your take over the track': { pa: 'ਟਰੈਕ ਦੇ ਨਾਲ ਆਪਣਾ ਟੇਕ ਸੁਣੋ', hi: 'ट्रैक के साथ अपना टेक सुनें' },
  'Export recording': { pa: 'ਰਿਕਾਰਡਿੰਗ ਐਕਸਪੋਰਟ ਕਰੋ', hi: 'रिकॉर्डिंग एक्सपोर्ट करें' },
  'Export recording: your voice, as a file named {file}': { pa: 'ਰਿਕਾਰਡਿੰਗ ਐਕਸਪੋਰਟ ਕਰੋ: ਤੁਹਾਡੀ ਆਵਾਜ਼, {file} ਨਾਂ ਦੀ ਫ਼ਾਈਲ ਵਜੋਂ', hi: 'रिकॉर्डिंग एक्सपोर्ट करें: आपकी आवाज़, {file} नाम की फ़ाइल के रूप में' },
  'Export recording: your voice and the harmonium you played, as a file named {file}': { pa: 'ਰਿਕਾਰਡਿੰਗ ਐਕਸਪੋਰਟ ਕਰੋ: ਤੁਹਾਡੀ ਆਵਾਜ਼ ਅਤੇ ਤੁਹਾਡਾ ਵਜਾਇਆ ਹਾਰਮੋਨੀਅਮ, {file} ਨਾਂ ਦੀ ਫ਼ਾਈਲ ਵਜੋਂ', hi: 'रिकॉर्डिंग एक्सपोर्ट करें: आपकी आवाज़ और आपका बजाया हारमोनियम, {file} नाम की फ़ाइल के रूप में' },
  'Recording from {time}. Sing along with the lit line.': { pa: '{time} ਤੋਂ ਰਿਕਾਰਡਿੰਗ। ਜਗਦੀ ਲਾਈਨ ਨਾਲ ਗਾਓ।', hi: '{time} से रिकॉर्डिंग। जगती पंक्ति के साथ गाएँ।' },
  'The microphone is not allowed. Allow it for this app (on a phone: Settings), then try again.': { pa: 'ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਦੀ ਇਜਾਜ਼ਤ ਨਹੀਂ। ਇਸ ਐਪ ਲਈ ਇਜਾਜ਼ਤ ਦਿਓ (ਫ਼ੋਨ ਤੇ: ਸੈਟਿੰਗਾਂ), ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।', hi: 'माइक्रोफ़ोन की अनुमति नहीं है। इस ऐप के लिए अनुमति दें (फ़ोन पर: सेटिंग), फिर कोशिश करें।' },
  'Recording could not start on this device. The karaoke still works without it.': { pa: 'ਇਸ ਡਿਵਾਈਸ ਤੇ ਰਿਕਾਰਡਿੰਗ ਸ਼ੁਰੂ ਨਹੀਂ ਹੋ ਸਕੀ। ਕਰਾਓਕੇ ਇਸ ਤੋਂ ਬਿਨਾਂ ਵੀ ਚੱਲਦਾ ਹੈ।', hi: 'इस डिवाइस पर रिकॉर्डिंग शुरू नहीं हो सकी। कराओके इसके बिना भी चलता है।' },
  'Nothing was recorded. Try again.': { pa: 'ਕੁਝ ਵੀ ਰਿਕਾਰਡ ਨਹੀਂ ਹੋਇਆ। ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।', hi: 'कुछ भी रिकॉर्ड नहीं हुआ। फिर कोशिश करें।' },
  'The take could not be played.': { pa: 'ਟੇਕ ਚਲਾਇਆ ਨਹੀਂ ਜਾ ਸਕਿਆ।', hi: 'टेक चलाया नहीं जा सका।' },
  'The recording could not be exported on this device.': { pa: 'ਇਸ ਡਿਵਾਈਸ ਤੇ ਰਿਕਾਰਡਿੰਗ ਐਕਸਪੋਰਟ ਨਹੀਂ ਹੋ ਸਕੀ।', hi: 'इस डिवाइस पर रिकॉर्डिंग एक्सपोर्ट नहीं हो सकी।' },
  "{name} (without the Sangat Saathi tags: this phone's file type is not one the app can tag)": { pa: '{name} (ਸੰਗਤ ਸਾਥੀ ਟੈਗਾਂ ਤੋਂ ਬਿਨਾਂ: ਇਸ ਫ਼ੋਨ ਦੀ ਫ਼ਾਈਲ ਕਿਸਮ ਉੱਤੇ ਐਪ ਟੈਗ ਨਹੀਂ ਲਗਾ ਸਕਦੀ)', hi: '{name} (संगत साथी टैग के बिना: इस फ़ोन की फ़ाइल किस्म पर ऐप टैग नहीं लगा सकता)' },
  'Exported: {name}': { pa: 'ਐਕਸਪੋਰਟ ਹੋਈ: {name}', hi: 'एक्सपोर्ट हुई: {name}' },
  'Feedback on your take': { pa: 'ਤੁਹਾਡੇ ਟੇਕ ਬਾਰੇ ਫੀਡਬੈਕ', hi: 'आपके टेक पर फ़ीडबैक' },
  'Take: {from} to {to}': { pa: 'ਟੇਕ: {from} ਤੋਂ {to}', hi: 'टेक: {from} से {to}' },
  'Timing: not scored: the microphone heard the track or the room': { pa: 'ਸਮਾਂ: ਅੰਕ ਨਹੀਂ ਦਿੱਤੇ: ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਨੇ ਟਰੈਕ ਜਾਂ ਕਮਰੇ ਦੀ ਆਵਾਜ਼ ਸੁਣੀ', hi: 'समय: अंक नहीं दिए गए: माइक्रोफ़ोन ने ट्रैक या कमरे की आवाज़ सुनी' },
  'Timing: not scored': { pa: 'ਸਮਾਂ: ਅੰਕ ਨਹੀਂ ਦਿੱਤੇ', hi: 'समय: अंक नहीं दिए गए' },
  'Timing: {score} / 100 ({sung} of {total} lines sung along)': { pa: 'ਸਮਾਂ: {score} / 100 ({total} ਵਿੱਚੋਂ {sung} ਲਾਈਨਾਂ ਨਾਲ ਗਾਈਆਂ)', hi: 'समय: {score} / 100 ({total} में से {sung} पंक्तियाँ साथ गाईं)' },
  'Words: not checked on this device.': { pa: 'ਸ਼ਬਦ: ਇਸ ਡਿਵਾਈਸ ਤੇ ਜਾਂਚੇ ਨਹੀਂ ਗਏ।', hi: 'शब्द: इस डिवाइस पर जाँचे नहीं गए।' },
  'No overall score: the words were not checked on this device, and the score is led by the words.': { pa: 'ਕੋਈ ਕੁੱਲ ਅੰਕ ਨਹੀਂ: ਇਸ ਡਿਵਾਈਸ ਤੇ ਸ਼ਬਦ ਜਾਂਚੇ ਨਹੀਂ ਗਏ, ਅਤੇ ਅੰਕ ਸ਼ਬਦਾਂ ਉੱਤੇ ਨਿਰਭਰ ਹੈ।', hi: 'कोई कुल अंक नहीं: इस डिवाइस पर शब्द जाँचे नहीं गए, और अंक शब्दों पर निर्भर है।' },
  'Words and timing (no pitch heard).': { pa: 'ਸ਼ਬਦ ਅਤੇ ਸਮਾਂ (ਕੋਈ ਸੁਰ ਨਹੀਂ ਸੁਣੀ)।', hi: 'शब्द और समय (कोई सुर नहीं सुनी)।' },
  'Words, timing and pitch.': { pa: 'ਸ਼ਬਦ, ਸਮਾਂ ਅਤੇ ਸੁਰ।', hi: 'शब्द, समय और सुर।' },
  'No sung line was inside this take. Record while a line is being sung.': { pa: 'ਇਸ ਟੇਕ ਵਿੱਚ ਕੋਈ ਗਾਈ ਲਾਈਨ ਨਹੀਂ ਸੀ। ਲਾਈਨ ਗਾਈ ਜਾਣ ਵੇਲੇ ਰਿਕਾਰਡ ਕਰੋ।', hi: 'इस टेक में कोई गाई गई पंक्ति नहीं थी। पंक्ति गाई जाते समय रिकॉर्ड करें।' },
  "The microphone heard sound between the lines as much as during them: most likely the track through the speaker, or a noisy room. Use headphones and record again: until then the timing is not scored, because the ragi's own voice could count as yours.": { pa: 'ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਨੇ ਲਾਈਨਾਂ ਦੇ ਵਿਚਕਾਰ ਵੀ ਓਨੀ ਹੀ ਆਵਾਜ਼ ਸੁਣੀ ਜਿੰਨੀ ਲਾਈਨਾਂ ਦੌਰਾਨ: ਸ਼ਾਇਦ ਸਪੀਕਰ ਰਾਹੀਂ ਟਰੈਕ, ਜਾਂ ਰੌਲੇ ਵਾਲਾ ਕਮਰਾ। ਹੈੱਡਫ਼ੋਨ ਲਗਾ ਕੇ ਫਿਰ ਰਿਕਾਰਡ ਕਰੋ: ਉਦੋਂ ਤੱਕ ਸਮੇਂ ਦੇ ਅੰਕ ਨਹੀਂ ਦਿੱਤੇ ਜਾਂਦੇ, ਕਿਉਂਕਿ ਰਾਗੀ ਦੀ ਆਪਣੀ ਆਵਾਜ਼ ਤੁਹਾਡੀ ਗਿਣੀ ਜਾ ਸਕਦੀ ਹੈ।', hi: 'माइक्रोफ़ोन ने पंक्तियों के बीच भी उतनी ही आवाज़ सुनी जितनी पंक्तियों के दौरान: शायद स्पीकर से ट्रैक, या शोर वाला कमरा। हेडफ़ोन लगाकर फिर रिकॉर्ड करें: तब तक समय के अंक नहीं दिए जाते, क्योंकि रागी की अपनी आवाज़ आपकी गिनी जा सकती है।' },
  'You sang along with all {n} lines.': { pa: 'ਤੁਸੀਂ ਸਾਰੀਆਂ {n} ਲਾਈਨਾਂ ਨਾਲ ਗਾਇਆ।', hi: 'आपने सभी {n} पंक्तियों के साथ गाया।' },
  'Your voice was not heard during the lines. Sing closer to the microphone, or check it is allowed.': { pa: 'ਲਾਈਨਾਂ ਦੌਰਾਨ ਤੁਹਾਡੀ ਆਵਾਜ਼ ਨਹੀਂ ਸੁਣੀ ਗਈ। ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਦੇ ਨੇੜੇ ਗਾਓ, ਜਾਂ ਜਾਂਚੋ ਕਿ ਇਸ ਦੀ ਇਜਾਜ਼ਤ ਹੈ।', hi: 'पंक्तियों के दौरान आपकी आवाज़ नहीं सुनी गई। माइक्रोफ़ोन के पास गाएँ, या जाँचें कि उसकी अनुमति है।' },
  'You sang along with {a} of {b} lines.': { pa: 'ਤੁਸੀਂ {b} ਵਿੱਚੋਂ {a} ਲਾਈਨਾਂ ਨਾਲ ਗਾਇਆ।', hi: 'आपने {b} में से {a} पंक्तियों के साथ गाया।' },
  'Practise again from {time}: your voice was not heard there.': { pa: '{time} ਤੋਂ ਫਿਰ ਅਭਿਆਸ ਕਰੋ: ਉੱਥੇ ਤੁਹਾਡੀ ਆਵਾਜ਼ ਨਹੀਂ ਸੁਣੀ ਗਈ।', hi: '{time} से फिर अभ्यास करें: वहाँ आपकी आवाज़ नहीं सुनी गई।' },
  'Much of your singing was where no line is sung. Follow the lit line to come in on time.': { pa: 'ਤੁਹਾਡਾ ਬਹੁਤਾ ਗਾਇਨ ਉੱਥੇ ਸੀ ਜਿੱਥੇ ਕੋਈ ਲਾਈਨ ਨਹੀਂ ਗਾਈ ਜਾਂਦੀ। ਸਮੇਂ ਸਿਰ ਆਉਣ ਲਈ ਜਗਦੀ ਲਾਈਨ ਦੇ ਪਿੱਛੇ ਚੱਲੋ।', hi: 'आपका अधिकतर गायन वहाँ था जहाँ कोई पंक्ति नहीं गाई जाती। समय पर आने के लिए जगती पंक्ति का अनुसरण करें।' },
  'My voice in step: {x}': { pa: 'ਮੇਰੀ ਆਵਾਜ਼ ਤਾਲ ਵਿੱਚ: {x}', hi: 'मेरी आवाज़ ताल में: {x}' },
  '{n} s earlier': { pa: '{n} ਸਕਿੰਟ ਪਹਿਲਾਂ', hi: '{n} सेकंड पहले' },
  'as recorded': { pa: 'ਜਿਵੇਂ ਰਿਕਾਰਡ ਹੋਈ', hi: 'जैसी रिकॉर्ड हुई' },
  'Voice earlier': { pa: 'ਆਵਾਜ਼ ਪਹਿਲਾਂ', hi: 'आवाज़ पहले' },
  'Voice later': { pa: 'ਆਵਾਜ਼ ਬਾਅਦ ਵਿੱਚ', hi: 'आवाज़ बाद में' },
  'Move my voice earlier against the track, now {n} seconds': { pa: 'ਮੇਰੀ ਆਵਾਜ਼ ਨੂੰ ਟਰੈਕ ਦੇ ਮੁਕਾਬਲੇ ਪਹਿਲਾਂ ਕਰੋ, ਹੁਣ {n} ਸਕਿੰਟ', hi: 'मेरी आवाज़ को ट्रैक के मुकाबले पहले करें, अभी {n} सेकंड' },
  'Move my voice later against the track, now {n} seconds': { pa: 'ਮੇਰੀ ਆਵਾਜ਼ ਨੂੰ ਟਰੈਕ ਦੇ ਮੁਕਾਬਲੇ ਬਾਅਦ ਵਿੱਚ ਕਰੋ, ਹੁਣ {n} ਸਕਿੰਟ', hi: 'मेरी आवाज़ को ट्रैक के मुकाबले बाद में करें, अभी {n} सेकंड' },
  'In the exported file:': { pa: 'ਐਕਸਪੋਰਟ ਕੀਤੀ ਫ਼ਾਈਲ ਵਿੱਚ:', hi: 'एक्सपोर्ट की गई फ़ाइल में:' },
  'My voice and harmonium': { pa: 'ਮੇਰੀ ਆਵਾਜ਼ ਅਤੇ ਹਾਰਮੋਨੀਅਮ', hi: 'मेरी आवाज़ और हारमोनियम' },
  'No harmonium was played during this take. ': { pa: 'ਇਸ ਟੇਕ ਦੌਰਾਨ ਹਾਰਮੋਨੀਅਮ ਨਹੀਂ ਵਜਾਇਆ ਗਿਆ। ', hi: 'इस टेक के दौरान हारमोनियम नहीं बजाया गया। ' },
  'On a phone the harmonium cannot be mixed in (no audio encoder in the app here). ': { pa: 'ਫ਼ੋਨ ਤੇ ਹਾਰਮੋਨੀਅਮ ਮਿਲਾਇਆ ਨਹੀਂ ਜਾ ਸਕਦਾ (ਇੱਥੇ ਐਪ ਵਿੱਚ ਕੋਈ ਆਡੀਓ ਏਨਕੋਡਰ ਨਹੀਂ)। ', hi: 'फ़ोन पर हारमोनियम मिलाया नहीं जा सकता (यहाँ ऐप में कोई ऑडियो एनकोडर नहीं)। ' },
  "The microphone heard the track, so this take may hold the ragi's recording: record again with headphones before you share it. ": { pa: 'ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਨੇ ਟਰੈਕ ਸੁਣਿਆ, ਇਸ ਲਈ ਇਸ ਟੇਕ ਵਿੱਚ ਰਾਗੀ ਦੀ ਰਿਕਾਰਡਿੰਗ ਹੋ ਸਕਦੀ ਹੈ: ਸਾਂਝਾ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ ਹੈੱਡਫ਼ੋਨ ਨਾਲ ਫਿਰ ਰਿਕਾਰਡ ਕਰੋ। ', hi: 'माइक्रोफ़ोन ने ट्रैक सुना, इसलिए इस टेक में रागी की रिकॉर्डिंग हो सकती है: साझा करने से पहले हेडफ़ोन के साथ फिर रिकॉर्ड करें। ' },
  "The kirtan recording is never mixed in: it is the artist's. The file carries the name Sangat Saathi in its details{extra}.": { pa: 'ਕੀਰਤਨ ਦੀ ਰਿਕਾਰਡਿੰਗ ਕਦੇ ਨਹੀਂ ਮਿਲਾਈ ਜਾਂਦੀ: ਉਹ ਕਲਾਕਾਰ ਦੀ ਹੈ। ਫ਼ਾਈਲ ਦੇ ਵੇਰਵੇ ਵਿੱਚ ਸੰਗਤ ਸਾਥੀ ਦਾ ਨਾਂ ਹੁੰਦਾ ਹੈ{extra}।', hi: 'कीर्तन की रिकॉर्डिंग कभी नहीं मिलाई जाती: वह कलाकार की है। फ़ाइल के विवरण में संगत साथी का नाम होता है{extra}।' },
  ' (a {format} file: no cover picture in this format)': { pa: ' ({format} ਫ਼ਾਈਲ: ਇਸ ਫ਼ਾਰਮੈਟ ਵਿੱਚ ਕਵਰ ਤਸਵੀਰ ਨਹੀਂ)', hi: ' ({format} फ़ाइल: इस फ़ॉर्मैट में कवर तस्वीर नहीं)' },
  ', with the app picture as cover': { pa: ', ਐਪ ਦੀ ਤਸਵੀਰ ਕਵਰ ਵਜੋਂ', hi: ', ऐप की तस्वीर कवर के रूप में' },
  // Karaoke card, tune guide (src/library/KirtanTune.tsx; the result lines come from tuneFeedback in singGuide.ts)
  'Tune guide': { pa: 'ਸੁਰ ਗਾਈਡ', hi: 'सुर गाइड' },
  'Tune guide: not measured for this recording yet. The lines, turns, speed and recording all work.': { pa: 'ਸੁਰ ਗਾਈਡ: ਇਸ ਰਿਕਾਰਡਿੰਗ ਲਈ ਅਜੇ ਮਾਪੀ ਨਹੀਂ ਗਈ। ਲਾਈਨਾਂ, ਵਾਰੀਆਂ, ਰਫ਼ਤਾਰ ਅਤੇ ਰਿਕਾਰਡਿੰਗ ਸਭ ਕੰਮ ਕਰਦੇ ਹਨ।', hi: 'सुर गाइड: इस रिकॉर्डिंग के लिए अभी मापी नहीं गई। पंक्तियाँ, बारियाँ, गति और रिकॉर्डिंग सब काम करते हैं।' },
  "The ragi's tune for this line": { pa: 'ਇਸ ਲਾਈਨ ਲਈ ਰਾਗੀ ਦੀ ਸੁਰ', hi: 'इस पंक्ति के लिए रागी की सुर' },
  'you are on the tune': { pa: 'ਤੁਸੀਂ ਸੁਰ ਤੇ ਹੋ', hi: 'आप सुर पर हैं' },
  'you are below the tune': { pa: 'ਤੁਸੀਂ ਸੁਰ ਤੋਂ ਹੇਠਾਂ ਹੋ', hi: 'आप सुर से नीचे हैं' },
  'you are above the tune': { pa: 'ਤੁਸੀਂ ਸੁਰ ਤੋਂ ਉੱਪਰ ਹੋ', hi: 'आप सुर से ऊपर हैं' },
  'No tune for this line': { pa: 'ਇਸ ਲਾਈਨ ਲਈ ਕੋਈ ਸੁਰ ਨਹੀਂ', hi: 'इस पंक्ति के लिए कोई सुर नहीं' },
  'The tune shows when a line is sung.': { pa: 'ਲਾਈਨ ਗਾਈ ਜਾਣ ਤੇ ਸੁਰ ਦਿਸਦੀ ਹੈ।', hi: 'पंक्ति गाई जाने पर सुर दिखती है।' },
  'No tune measured for this line.': { pa: 'ਇਸ ਲਾਈਨ ਲਈ ਕੋਈ ਸੁਰ ਮਾਪੀ ਨਹੀਂ ਗਈ।', hi: 'इस पंक्ति के लिए कोई सुर मापी नहीं गई।' },
  'Listening… the recording is paused; play it to sing along.': { pa: 'ਸੁਣ ਰਿਹਾ ਹੈ… ਰਿਕਾਰਡਿੰਗ ਰੁਕੀ ਹੈ; ਨਾਲ ਗਾਉਣ ਲਈ ਇਸ ਨੂੰ ਚਲਾਓ।', hi: 'सुन रहा है… रिकॉर्डिंग रुकी है; साथ गाने के लिए इसे चलाएँ।' },
  'Listening… sing with the ragi.': { pa: 'ਸੁਣ ਰਿਹਾ ਹੈ… ਰਾਗੀ ਨਾਲ ਗਾਓ।', hi: 'सुन रहा है… रागी के साथ गाएँ।' },
  'Listening… waiting for the next line.': { pa: 'ਸੁਣ ਰਿਹਾ ਹੈ… ਅਗਲੀ ਲਾਈਨ ਦੀ ਉਡੀਕ।', hi: 'सुन रहा है… अगली पंक्ति की प्रतीक्षा।' },
  'On the tune.': { pa: 'ਸੁਰ ਤੇ।', hi: 'सुर पर।' },
  'A little low.': { pa: 'ਥੋੜ੍ਹਾ ਨੀਵਾਂ।', hi: 'थोड़ा नीचा।' },
  'A little high.': { pa: 'ਥੋੜ੍ਹਾ ਉੱਚਾ।', hi: 'थोड़ा ऊँचा।' },
  'Stop listening': { pa: 'ਸੁਣਨਾ ਬੰਦ ਕਰੋ', hi: 'सुनना बंद करें' },
  'Stop listening and show how close to the tune you were': { pa: 'ਸੁਣਨਾ ਬੰਦ ਕਰੋ ਅਤੇ ਦਿਖਾਓ ਕਿ ਤੁਸੀਂ ਸੁਰ ਦੇ ਕਿੰਨੇ ਨੇੜੇ ਸੀ', hi: 'सुनना बंद करें और दिखाएँ कि आप सुर के कितने करीब थे' },
  'Listen to me': { pa: 'ਮੈਨੂੰ ਸੁਣੋ', hi: 'मुझे सुनें' },
  "Listen to my singing and show my note against the ragi's tune": { pa: 'ਮੇਰਾ ਗਾਇਨ ਸੁਣੋ ਅਤੇ ਮੇਰੀ ਸੁਰ ਰਾਗੀ ਦੀ ਸੁਰ ਨਾਲ ਦਿਖਾਓ', hi: 'मेरा गायन सुनें और मेरी सुर रागी की सुर के साथ दिखाएँ' },
  'Listen to me is off while a take is recorded or played back.': { pa: 'ਟੇਕ ਰਿਕਾਰਡ ਹੋਣ ਜਾਂ ਚੱਲਣ ਦੌਰਾਨ ਮੈਨੂੰ ਸੁਣੋ ਬੰਦ ਰਹਿੰਦਾ ਹੈ।', hi: 'टेक रिकॉर्ड होने या चलने के दौरान मुझे सुनें बंद रहता है।' },
  "The microphone is not on. Press Listen to me to try again, or allow the microphone in the phone's settings. The guide line still shows.": { pa: 'ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਚਾਲੂ ਨਹੀਂ। ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਲਈ ਮੈਨੂੰ ਸੁਣੋ ਦਬਾਓ, ਜਾਂ ਫ਼ੋਨ ਦੀਆਂ ਸੈਟਿੰਗਾਂ ਵਿੱਚ ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਦੀ ਇਜਾਜ਼ਤ ਦਿਓ। ਗਾਈਡ ਲਾਈਨ ਫਿਰ ਵੀ ਦਿਸਦੀ ਹੈ।', hi: 'माइक्रोफ़ोन चालू नहीं है। दोबारा कोशिश के लिए मुझे सुनें दबाएँ, या फ़ोन की सेटिंग में माइक्रोफ़ोन की अनुमति दें। गाइड लाइन फिर भी दिखती है।' },
  'The microphone could not be used here. The guide line still shows.': { pa: 'ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਇੱਥੇ ਵਰਤਿਆ ਨਹੀਂ ਜਾ ਸਕਿਆ। ਗਾਈਡ ਲਾਈਨ ਫਿਰ ਵੀ ਦਿਸਦੀ ਹੈ।', hi: 'माइक्रोफ़ोन यहाँ इस्तेमाल नहीं हो सका। गाइड लाइन फिर भी दिखती है।' },
  'Play that line': { pa: 'ਉਹ ਲਾਈਨ ਚਲਾਓ', hi: 'वह पंक्ति चलाएँ' },
  'Play the line to practise again from its start': { pa: 'ਅਭਿਆਸ ਲਈ ਲਾਈਨ ਨੂੰ ਇਸ ਦੇ ਸ਼ੁਰੂ ਤੋਂ ਫਿਰ ਚਲਾਓ', hi: 'अभ्यास के लिए पंक्ति को उसके शुरू से फिर चलाएँ' },
  "The tune is measured by a computer from the ragi's own singing; it can be off where the instruments are loud. Your note counts in any octave. Use headphones so the microphone hears only you. Nothing is recorded.": { pa: 'ਸੁਰ ਕੰਪਿਊਟਰ ਨੇ ਰਾਗੀ ਦੇ ਆਪਣੇ ਗਾਇਨ ਤੋਂ ਮਾਪੀ ਹੈ; ਜਿੱਥੇ ਸਾਜ਼ ਉੱਚੇ ਹੋਣ ਉੱਥੇ ਇਹ ਗ਼ਲਤ ਹੋ ਸਕਦੀ ਹੈ। ਤੁਹਾਡੀ ਸੁਰ ਕਿਸੇ ਵੀ ਸਪਤਕ ਵਿੱਚ ਗਿਣੀ ਜਾਂਦੀ ਹੈ। ਹੈੱਡਫ਼ੋਨ ਲਗਾਓ ਤਾਂ ਜੋ ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਸਿਰਫ਼ ਤੁਹਾਨੂੰ ਸੁਣੇ। ਕੁਝ ਵੀ ਰਿਕਾਰਡ ਨਹੀਂ ਹੁੰਦਾ।', hi: 'सुर कंप्यूटर ने रागी के अपने गायन से मापी है; जहाँ साज़ तेज़ हों वहाँ यह गलत हो सकती है। आपकी सुर किसी भी सप्तक में गिनी जाती है। हेडफ़ोन लगाएँ ताकि माइक्रोफ़ोन केवल आपको सुने। कुछ भी रिकॉर्ड नहीं होता।' },
  " The ragi's resting note sounds like {sa} (a guess; set Sa by ear).": { pa: ' ਰਾਗੀ ਦਾ ਟਿਕਾਅ ਵਾਲਾ ਸੁਰ {sa} ਵਰਗਾ ਲੱਗਦਾ ਹੈ (ਅੰਦਾਜ਼ਾ; ਸਾ ਕੰਨ ਨਾਲ ਲਗਾਓ)।', hi: ' रागी का ठहराव वाला सुर {sa} जैसा लगता है (अंदाज़ा; सा कान से लगाएँ)।' },
  'No note was heard while a line with a tune was sung. Sing closer to the microphone, with headphones on.': { pa: 'ਸੁਰ ਵਾਲੀ ਲਾਈਨ ਗਾਈ ਜਾਣ ਦੌਰਾਨ ਕੋਈ ਸੁਰ ਨਹੀਂ ਸੁਣੀ ਗਈ। ਹੈੱਡਫ਼ੋਨ ਲਗਾ ਕੇ ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਦੇ ਨੇੜੇ ਗਾਓ।', hi: 'सुर वाली पंक्ति गाए जाने के दौरान कोई सुर नहीं सुनी गई। हेडफ़ोन लगाकर माइक्रोफ़ोन के पास गाएँ।' },
  'Too little singing was heard to say how close to the tune it was.': { pa: 'ਇਹ ਕਹਿਣ ਲਈ ਬਹੁਤ ਘੱਟ ਗਾਇਨ ਸੁਣਿਆ ਗਿਆ ਕਿ ਇਹ ਸੁਰ ਦੇ ਕਿੰਨੇ ਨੇੜੇ ਸੀ।', hi: 'यह कहने के लिए बहुत कम गायन सुना गया कि वह सुर के कितने करीब था।' },
  'On the tune: {n}% of the time your voice was heard.': { pa: 'ਸੁਰ ਤੇ: ਜਦੋਂ ਤੁਹਾਡੀ ਆਵਾਜ਼ ਸੁਣੀ ਗਈ ਉਸ ਦੇ {n}% ਸਮੇਂ।', hi: 'सुर पर: जब आपकी आवाज़ सुनी गई उसके {n}% समय।' },
  'Practise the line at {time} again: {n}% on the tune.': { pa: '{time} ਵਾਲੀ ਲਾਈਨ ਦਾ ਫਿਰ ਅਭਿਆਸ ਕਰੋ: ਸੁਰ ਤੇ {n}%।', hi: '{time} वाली पंक्ति का फिर अभ्यास करें: सुर पर {n}%।' },
  // Karaoke card, sing after the ragi (src/library/KirtanTurns.tsx)
  'Sing after the ragi': { pa: 'ਰਾਗੀ ਦੇ ਪਿੱਛੇ ਗਾਓ', hi: 'रागी के पीछे गाएँ' },
  'Line {n} of {total}: listen to the ragi.': { pa: 'ਲਾਈਨ {n} / {total}: ਰਾਗੀ ਨੂੰ ਸੁਣੋ।', hi: 'पंक्ति {n} / {total}: रागी को सुनें।' },
  'Line {n} of {total}: your turn, {s} s.': { pa: 'ਲਾਈਨ {n} / {total}: ਤੁਹਾਡੀ ਵਾਰੀ, {s} ਸਕਿੰਟ।', hi: 'पंक्ति {n} / {total}: आपकी बारी, {s} सेकंड।' },
  'The recording stopped playing. Press Stop, then play the recording again to start the turns once more.': { pa: 'ਰਿਕਾਰਡਿੰਗ ਚੱਲਣੋਂ ਰੁਕ ਗਈ। ਰੋਕੋ ਦਬਾਓ, ਫਿਰ ਵਾਰੀਆਂ ਦੁਬਾਰਾ ਸ਼ੁਰੂ ਕਰਨ ਲਈ ਰਿਕਾਰਡਿੰਗ ਫਿਰ ਚਲਾਓ।', hi: 'रिकॉर्डिंग चलना बंद हो गई। रोकें दबाएँ, फिर बारियाँ दोबारा शुरू करने के लिए रिकॉर्डिंग फिर चलाएँ।' },
  'Again': { pa: 'ਫਿਰ', hi: 'फिर' },
  'Hear the ragi sing this line again': { pa: 'ਰਾਗੀ ਨੂੰ ਇਹ ਲਾਈਨ ਫਿਰ ਗਾਉਂਦੇ ਸੁਣੋ', hi: 'रागी को यह पंक्ति फिर गाते सुनें' },
  'Next': { pa: 'ਅਗਲੀ', hi: 'अगली' },
  'Go on to the next sung line': { pa: 'ਅਗਲੀ ਗਾਈ ਜਾਣ ਵਾਲੀ ਲਾਈਨ ਤੇ ਜਾਓ', hi: 'अगली गाई जाने वाली पंक्ति पर जाएँ' },
  'Stop singing after the ragi': { pa: 'ਰਾਗੀ ਦੇ ਪਿੱਛੇ ਗਾਉਣਾ ਰੋਕੋ', hi: 'रागी के पीछे गाना रोकें' },
  'The ragi sings a line, the recording waits while you sing it back, then the next line plays.': { pa: 'ਰਾਗੀ ਇੱਕ ਲਾਈਨ ਗਾਉਂਦਾ ਹੈ, ਤੁਹਾਡੇ ਉਹ ਲਾਈਨ ਦੁਹਰਾਉਣ ਤੱਕ ਰਿਕਾਰਡਿੰਗ ਉਡੀਕਦੀ ਹੈ, ਫਿਰ ਅਗਲੀ ਲਾਈਨ ਚੱਲਦੀ ਹੈ।', hi: 'रागी एक पंक्ति गाते हैं, आपके उसे दोहराने तक रिकॉर्डिंग रुकी रहती है, फिर अगली पंक्ति चलती है।' },
  'Start turns': { pa: 'ਵਾਰੀਆਂ ਸ਼ੁਰੂ ਕਰੋ', hi: 'बारियाँ शुरू करें' },
  'Start singing each line after the ragi': { pa: 'ਰਾਗੀ ਦੇ ਪਿੱਛੇ ਹਰ ਲਾਈਨ ਗਾਉਣਾ ਸ਼ੁਰੂ ਕਰੋ', hi: 'रागी के पीछे हर पंक्ति गाना शुरू करें' },
  'Turns are off while a take is recorded or played back.': { pa: 'ਟੇਕ ਰਿਕਾਰਡ ਹੋਣ ਜਾਂ ਚੱਲਣ ਦੌਰਾਨ ਵਾਰੀਆਂ ਬੰਦ ਰਹਿੰਦੀਆਂ ਹਨ।', hi: 'टेक रिकॉर्ड होने या चलने के दौरान बारियाँ बंद रहती हैं।' },
  // Sing Kirtan list (app/kirtan-karaoke.tsx)
  'Recordings with karaoke lines': { pa: 'ਕਰਾਓਕੇ ਲਾਈਨਾਂ ਵਾਲੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ', hi: 'कराओके पंक्तियों वाली रिकॉर्डिंग' },
  'The list of karaoke recordings could not be loaded. Check the connection, then tap {button}.': { pa: 'ਕਰਾਓਕੇ ਰਿਕਾਰਡਿੰਗਾਂ ਦੀ ਸੂਚੀ ਲੋਡ ਨਹੀਂ ਹੋ ਸਕੀ। ਕੁਨੈਕਸ਼ਨ ਜਾਂਚੋ, ਫਿਰ {button} ਤੇ ਛੋਹੋ।', hi: 'कराओके रिकॉर्डिंग की सूची लोड नहीं हो सकी। कनेक्शन जाँचें, फिर {button} को छुएँ।' },
  'No recording has karaoke lines yet.': { pa: 'ਅਜੇ ਕਿਸੇ ਰਿਕਾਰਡਿੰਗ ਵਿੱਚ ਕਰਾਓਕੇ ਲਾਈਨਾਂ ਨਹੀਂ ਹਨ।', hi: 'अभी किसी रिकॉर्डिंग में कराओके पंक्तियाँ नहीं हैं।' },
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

// The credit line under the karaoke lines (aidsCredit in src/library/kirtanText.ts, rowsCredit in rowsLogic.ts). The
// translators' names and BaniDB's keys stay as they are.
export function trKaraokeCredit(tr: Tr, line: string): string {
  const rows = /^Text and meanings: BaniDB(?: \((.+)\))?$/.exec(line);
  if (rows) return rows[1] ? tr('Text and meanings: BaniDB ({keys})', { keys: rows[1] }) : tr('Text and meanings: BaniDB');
  const m = /^(Transliteration: BaniDB)?(?:\. )?(?:Meanings: (.+) \(via BaniDB\))?$/.exec(line);
  if (!m) return line;
  return [m[1] ? tr('Transliteration: BaniDB') : '', m[2] ? tr('Meanings: {names} (via BaniDB)', { names: m[2] }) : ''].filter(Boolean).join('. ');
}

// The reasons and messages of the Next / Previous ragi buttons (src/listen/ragi.ts, useRagi.ts). `word` is the English word
// (ragi, reader or artist); the name of a person in a message stays as it is.
export function trRagiLine(tr: Tr, line: string): string {
  const W = (w: string) => tr(w.toLowerCase());
  let m = /^Only one (\w+) in this collection, so there is no other to move to\.$/.exec(line);
  if (m) return tr('Only one {word} in this collection, so there is no other to move to.', { word: W(m[1]) });
  m = /^No (\w+) list for this recording\.$/.exec(line);
  if (m) return tr('No {word} list for this recording.', { word: W(m[1]) });
  m = /^The (\w+) list could not be loaded\.$/.exec(line);
  if (m) return tr('The {word} list could not be loaded.', { word: W(m[1]) });
  m = /^This recording has no known (\w+), so Next (\w+) is not offered\.$/.exec(line);
  if (m) return tr('This recording has no known {word}, so Next {cap} is not offered.', { word: W(m[1]), cap: W(m[2]) });
  m = /^Previous (\w+): no earlier (\w+) heard yet\.$/.exec(line);
  if (m) return tr('Previous {cap}: no earlier {word} heard yet.', { cap: W(m[1]), word: W(m[2]) });
  m = /^No earlier (\w+) heard yet\.$/.exec(line);
  if (m) return tr('No earlier {word} heard yet.', { word: W(m[1]) });
  m = /^No recordings of (.+) can be played right now\.$/.exec(line);
  if (m) return tr('No recordings of {name} can be played right now.', { name: m[1] });
  m = /^The recordings of (.+) could not be loaded\. Check the connection and try again\.$/.exec(line);
  if (m) return tr('The recordings of {name} could not be loaded. Check the connection and try again.', { name: m[1] });
  return tr(line);
}

// The lines of feedbackOf() and Overall.why (src/library/singing.ts), in the app language.
export function trTakeFeedback(tr: Tr, line: string): string {
  let m = /^You sang along with all (\d+) lines\.$/.exec(line);
  if (m) return tr('You sang along with all {n} lines.', { n: m[1] });
  m = /^You sang along with (\d+) of (\d+) lines\.$/.exec(line);
  if (m) return tr('You sang along with {a} of {b} lines.', { a: m[1], b: m[2] });
  m = /^Practise again from (\S+): your voice was not heard there\.$/.exec(line);
  if (m) return tr('Practise again from {time}: your voice was not heard there.', { time: m[1] });
  return tr(line);
}

// The result lines of tuneFeedback() (src/library/singGuide.ts), in the app language.
export function trTuneFeedback(tr: Tr, line: string): string {
  let m = /^On the tune: (\d+)% of the time your voice was heard\.$/.exec(line);
  if (m) return tr('On the tune: {n}% of the time your voice was heard.', { n: m[1] });
  m = /^Practise the line at (\S+) again: (\d+)% on the tune\.$/.exec(line);
  if (m) return tr('Practise the line at {time} again: {n}% on the tune.', { time: m[1], n: m[2] });
  return tr(line);
}

// The practice log (src/library/practiceLog.ts): the same sentences as weekSummary() and entryText(), in the app language.
const trN = (tr: Tr, n: number, one: string, many: string) => tr(n === 1 ? one : many, { n });
export const trWeek = (tr: Tr, w: { sessions: number; days: number }) =>
  tr('Last 7 days, all recordings: {sessions} on {days}.', { sessions: trN(tr, w.sessions, '{n} session', '{n} sessions'), days: trN(tr, w.days, '{n} day', '{n} days') });
export function trEntry(tr: Tr, e: { at: number; kind: 'tune' | 'turns'; lines: number; score: number | null }, locale?: string): string {
  const when = localDate(new Date(e.at), locale, { day: 'numeric', month: 'short' });
  const lines = trN(tr, e.lines, '{n} line', '{n} lines');
  if (e.kind === 'turns') return tr('{when}, sang after the ragi: {lines}', { when, lines });
  return e.score == null ? tr('{when}, tune guide: too little heard to say over {lines}', { when, lines })
    : tr('{when}, tune guide: {score}% on the tune over {lines}', { when, score: e.score, lines });
}
