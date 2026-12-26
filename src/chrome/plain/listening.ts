// Plainer words for Listen, kirtan, katha, videos and the player (the ease-of-use pass of 27 Dec 2026), in Punjabi (Gurmukhi) and
// Hindi. The English sentence is the key, as in src/chrome/strings.ts. EVERY Punjabi and Hindi entry is a NEW DRAFT and has
// NOT been read by a native speaker (docs/NATIVE-READER-LIST.md). Labels and sentences only: no Gurbani, no person's name.
import type { DraftGroup } from '../shellStrings.ts';

export const LISTENING_GROUPS: DraftGroup[] = [
  {
    where: "app/(tabs)/listen.tsx, app/player.tsx, src/listen/PageLanguage.tsx (Listen, the player's page, the language of one page)",
    text: {
      'Show all {n} stations': { pa: 'ਸਾਰੇ {n} ਸਟੇਸ਼ਨ ਦਿਖਾਓ', hi: 'सभी {n} स्टेशन दिखाएँ' },
      'Japji Sahib, Sukhmani Sahib and other banis, read aloud': { pa: 'ਜਪੁਜੀ ਸਾਹਿਬ, ਸੁਖਮਨੀ ਸਾਹਿਬ ਅਤੇ ਹੋਰ ਬਾਣੀਆਂ ਦਾ ਪਾਠ', hi: 'जपुजी साहिब, सुखमनी साहिब और दूसरी बाणियों का पाठ' },
      'Thousands of kirtan recordings, by ragi and by kind': { pa: 'ਕੀਰਤਨ ਦੀਆਂ ਹਜ਼ਾਰਾਂ ਰਿਕਾਰਡਿੰਗਾਂ, ਰਾਗੀ ਅਤੇ ਕਿਸਮ ਅਨੁਸਾਰ', hi: 'कीर्तन की हज़ारों रिकॉर्डिंग, रागी और किस्म के अनुसार' },
      'Gurbani explained, by many speakers': { pa: 'ਗੁਰਬਾਣੀ ਦੀ ਵਿਆਖਿਆ, ਕਈ ਕਥਾਵਾਚਕਾਂ ਵੱਲੋਂ', hi: 'गुरबाणी की व्याख्या, कई कथावाचकों से' },
      'Sing along: the words fill as the ragi sings': { pa: 'ਨਾਲ ਗਾਓ: ਰਾਗੀ ਦੇ ਗਾਉਂਦਿਆਂ ਸ਼ਬਦ ਰੰਗੇ ਜਾਂਦੇ ਹਨ', hi: 'साथ गाएँ: रागी के गाते हुए शब्द रंगते जाते हैं' },
      'Recordings by singer and album': { pa: 'ਗਾਇਕ ਅਤੇ ਐਲਬਮ ਅਨੁਸਾਰ ਰਿਕਾਰਡਿੰਗਾਂ', hi: 'गायक और एल्बम के अनुसार रिकॉर्डिंग' },
      'Choose a recording or a station in Listen and it plays here.': { pa: '‘ਸੁਣੋ’ ਵਿੱਚ ਕੋਈ ਰਿਕਾਰਡਿੰਗ ਜਾਂ ਸਟੇਸ਼ਨ ਚੁਣੋ, ਉਹ ਇੱਥੇ ਚੱਲੇਗਾ।', hi: '‘सुनें’ में कोई रिकॉर्डिंग या स्टेशन चुनें, वह यहाँ चलेगा।' },
      'Open Listen': { pa: '‘ਸੁਣੋ’ ਖੋਲ੍ਹੋ', hi: '‘सुनें’ खोलें' },
      'Language of this page': { pa: 'ਇਸ ਪੰਨੇ ਦੀ ਭਾਸ਼ਾ', hi: 'इस पेज की भाषा' },
    },
  },
  {
    where: 'src/radio/LiveKirtan.tsx, src/radio/QualityChoice.tsx, src/radio/quality.ts (live kirtan and the sound quality of a station)',
    text: {
      'Live kirtan from Sri Harmandir Sahib': { pa: 'ਸ੍ਰੀ ਹਰਿਮੰਦਰ ਸਾਹਿਬ ਤੋਂ ਸਿੱਧਾ ਕੀਰਤਨ', hi: 'श्री हरिमंदर साहिब से सीधा कीर्तन' },
      'Straight from Amritsar': { pa: 'ਸਿੱਧਾ ਅੰਮ੍ਰਿਤਸਰ ਤੋਂ', hi: 'सीधे अमृतसर से' },
      'Listen live': { pa: 'ਹੁਣੇ ਸੁਣੋ', hi: 'अभी सुनें' },
      'Sound: {name}': { pa: 'ਆਵਾਜ਼: {name}', hi: 'आवाज़: {name}' },
      'Best sound': { pa: 'ਸਭ ਤੋਂ ਸਾਫ਼', hi: 'सबसे साफ़' },
      'Uses less internet': { pa: 'ਘੱਟ ਇੰਟਰਨੈੱਟ ਲੱਗਦਾ ਹੈ', hi: 'कम इंटरनेट लगता है' },
      'Uses the least internet': { pa: 'ਸਭ ਤੋਂ ਘੱਟ ਇੰਟਰਨੈੱਟ ਲੱਗਦਾ ਹੈ', hi: 'सबसे कम इंटरनेट लगता है' },
    },
  },
  {
    where: 'src/listen/NowPlaying.tsx, src/listen/queue.ts, src/listen/say.ts (the player)',
    text: {
      'It stops by itself after the time you choose.': { pa: 'ਤੁਹਾਡੇ ਚੁਣੇ ਸਮੇਂ ਤੋਂ ਬਾਅਦ ਇਹ ਆਪਣੇ ਆਪ ਬੰਦ ਹੋ ਜਾਵੇਗਾ।', hi: 'आपके चुने समय के बाद यह अपने आप बंद हो जाएगा।' },
      'Fewer options': { pa: 'ਘੱਟ ਚੋਣਾਂ', hi: 'कम विकल्प' },
      'Hide the list': { pa: 'ਸੂਚੀ ਬੰਦ ਕਰੋ', hi: 'सूची बंद करें' },
      'See the list ({pos} of {total})': { pa: 'ਸੂਚੀ ਦੇਖੋ ({total} ਵਿੱਚੋਂ {pos})', hi: 'सूची देखें ({total} में से {pos})' },
      'See the list ({total})': { pa: 'ਸੂਚੀ ਦੇਖੋ ({total})', hi: 'सूची देखें ({total})' },
      'Back 10 sec': { pa: 'ਪਿੱਛੇ 10 ਸਕਿੰਟ', hi: 'पीछे 10 सेकंड' },
      'Forward 10 sec': { pa: 'ਅੱਗੇ 10 ਸਕਿੰਟ', hi: 'आगे 10 सेकंड' },
      'It stops when this one ends.': { pa: 'ਇਹ ਖ਼ਤਮ ਹੋਣ ਤੇ ਆਵਾਜ਼ ਬੰਦ ਹੋ ਜਾਵੇਗੀ।', hi: 'यह ख़त्म होने पर आवाज़ बंद हो जाएगी।' },
      'End of the list.': { pa: 'ਸੂਚੀ ਖ਼ਤਮ ਹੋ ਗਈ।', hi: 'सूची ख़त्म हो गई।' },
      'Skipped a track that would not play.': { pa: 'ਇੱਕ ਰਿਕਾਰਡਿੰਗ ਨਹੀਂ ਚੱਲੀ, ਉਹ ਛੱਡ ਦਿੱਤੀ।', hi: 'एक रिकॉर्डिंग नहीं चली, उसे छोड़ दिया।' },
      'Skipped {n} tracks that would not play.': { pa: '{n} ਰਿਕਾਰਡਿੰਗਾਂ ਨਹੀਂ ਚੱਲੀਆਂ, ਉਹ ਛੱਡ ਦਿੱਤੀਆਂ।', hi: '{n} रिकॉर्डिंग नहीं चलीं, उन्हें छोड़ दिया।' },
      '3 tracks in a row would not play, so playback stopped. Check your connection, or pick another track.': { pa: 'ਲਗਾਤਾਰ 3 ਰਿਕਾਰਡਿੰਗਾਂ ਨਹੀਂ ਚੱਲੀਆਂ, ਇਸ ਲਈ ਆਵਾਜ਼ ਰੋਕ ਦਿੱਤੀ। ਆਪਣਾ ਇੰਟਰਨੈੱਟ ਦੇਖੋ ਜਾਂ ਕੋਈ ਹੋਰ ਚੁਣੋ।', hi: 'लगातार 3 रिकॉर्डिंग नहीं चलीं, इसलिए आवाज़ रोक दी। अपना इंटरनेट देखें या कोई और चुनें।' },
    },
  },
  {
    where: 'src/listen/logic.ts, src/listen/EmbedCard.tsx (when something does not play)',
    text: {
      'Press play in the picture below.': { pa: 'ਹੇਠਾਂ ਤਸਵੀਰ ਵਿੱਚ ਚਲਾਉਣ ਵਾਲਾ ਬਟਨ ਦਬਾਓ।', hi: 'नीचे तस्वीर में चलाने वाला बटन दबाएँ।' },
      "To make it louder, use your phone's own buttons.": { pa: 'ਆਵਾਜ਼ ਵਧਾਉਣ ਲਈ ਆਪਣੇ ਫ਼ੋਨ ਦੇ ਬਟਨ ਵਰਤੋ।', hi: 'आवाज़ बढ़ाने के लिए अपने फ़ोन के बटन दबाएँ।' },
      'This station did not open. Check your internet and try again.': { pa: 'ਇਹ ਸਟੇਸ਼ਨ ਨਹੀਂ ਖੁੱਲ੍ਹਿਆ। ਆਪਣਾ ਇੰਟਰਨੈੱਟ ਦੇਖੋ ਅਤੇ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।', hi: 'यह स्टेशन नहीं खुला। अपना इंटरनेट देखें और फिर कोशिश करें।' },
      'This station is not playing right now. We tried again for you. Choose another station, or try this one again in a little while.': { pa: 'ਇਹ ਸਟੇਸ਼ਨ ਇਸ ਵੇਲੇ ਨਹੀਂ ਚੱਲ ਰਿਹਾ। ਅਸੀਂ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕੀਤੀ। ਕੋਈ ਹੋਰ ਸਟੇਸ਼ਨ ਚੁਣੋ, ਜਾਂ ਥੋੜ੍ਹੀ ਦੇਰ ਬਾਅਦ ਇਹੀ ਫਿਰ ਚਲਾਓ।', hi: 'यह स्टेशन इस समय नहीं चल रहा। हमने दोबारा कोशिश की। कोई और स्टेशन चुनें, या थोड़ी देर बाद इसे फिर चलाएँ।' },
      "This stream didn't start. Try again, or play another one.": { pa: 'ਇਹ ਸਟੇਸ਼ਨ ਸ਼ੁਰੂ ਨਹੀਂ ਹੋਇਆ। ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ ਜਾਂ ਕੋਈ ਹੋਰ ਚਲਾਓ।', hi: 'यह स्टेशन शुरू नहीं हुआ। फिर कोशिश करें या कोई और चलाएँ।' },
      "This stream couldn't be reached. Check your internet connection and try again.": { pa: 'ਇਹ ਸਟੇਸ਼ਨ ਨਹੀਂ ਮਿਲ ਸਕਿਆ। ਆਪਣਾ ਇੰਟਰਨੈੱਟ ਦੇਖੋ ਅਤੇ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।', hi: 'यह स्टेशन नहीं मिल सका। अपना इंटरनेट देखें और फिर कोशिश करें।' },
      'This stream cannot be played just now. Try again later.': { pa: 'ਇਹ ਸਟੇਸ਼ਨ ਇਸ ਵੇਲੇ ਨਹੀਂ ਚੱਲ ਸਕਦਾ। ਬਾਅਦ ਵਿੱਚ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।', hi: 'यह स्टेशन इस समय नहीं चल सकता। बाद में फिर कोशिश करें।' },
      'This stream was not found. Play another one, or try again later.': { pa: 'ਇਹ ਸਟੇਸ਼ਨ ਨਹੀਂ ਲੱਭਿਆ। ਕੋਈ ਹੋਰ ਚਲਾਓ, ਜਾਂ ਬਾਅਦ ਵਿੱਚ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।', hi: 'यह स्टेशन नहीं मिला। कोई और चलाएँ, या बाद में फिर कोशिश करें।' },
      'This stream cannot be played on this phone. Play another one.': { pa: 'ਇਹ ਸਟੇਸ਼ਨ ਇਸ ਫ਼ੋਨ ਤੇ ਨਹੀਂ ਚੱਲ ਸਕਦਾ। ਕੋਈ ਹੋਰ ਚਲਾਓ।', hi: 'यह स्टेशन इस फ़ोन पर नहीं चल सकता। कोई और चलाएँ।' },
      "This stream couldn't be played. Try again later.": { pa: 'ਇਹ ਸਟੇਸ਼ਨ ਨਹੀਂ ਚੱਲ ਸਕਿਆ। ਬਾਅਦ ਵਿੱਚ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।', hi: 'यह स्टेशन नहीं चल सका। बाद में फिर कोशिश करें।' },
      "This recording didn't start. Try again, or play another one.": { pa: 'ਇਹ ਰਿਕਾਰਡਿੰਗ ਸ਼ੁਰੂ ਨਹੀਂ ਹੋਈ। ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ ਜਾਂ ਕੋਈ ਹੋਰ ਚਲਾਓ।', hi: 'यह रिकॉर्डिंग शुरू नहीं हुई। फिर कोशिश करें या कोई और चलाएँ।' },
      "This recording couldn't be reached. Check your internet connection and try again.": { pa: 'ਇਹ ਰਿਕਾਰਡਿੰਗ ਨਹੀਂ ਮਿਲ ਸਕੀ। ਆਪਣਾ ਇੰਟਰਨੈੱਟ ਦੇਖੋ ਅਤੇ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।', hi: 'यह रिकॉर्डिंग नहीं मिल सकी। अपना इंटरनेट देखें और फिर कोशिश करें।' },
      'This recording cannot be played just now. Try again later.': { pa: 'ਇਹ ਰਿਕਾਰਡਿੰਗ ਇਸ ਵੇਲੇ ਨਹੀਂ ਚੱਲ ਸਕਦੀ। ਬਾਅਦ ਵਿੱਚ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।', hi: 'यह रिकॉर्डिंग इस समय नहीं चल सकती। बाद में फिर कोशिश करें।' },
      'This recording was not found. Play another one, or try again later.': { pa: 'ਇਹ ਰਿਕਾਰਡਿੰਗ ਨਹੀਂ ਲੱਭੀ। ਕੋਈ ਹੋਰ ਚਲਾਓ, ਜਾਂ ਬਾਅਦ ਵਿੱਚ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।', hi: 'यह रिकॉर्डिंग नहीं मिली। कोई और चलाएँ, या बाद में फिर कोशिश करें।' },
      'This recording cannot be played on this phone. Play another one.': { pa: 'ਇਹ ਰਿਕਾਰਡਿੰਗ ਇਸ ਫ਼ੋਨ ਤੇ ਨਹੀਂ ਚੱਲ ਸਕਦੀ। ਕੋਈ ਹੋਰ ਚਲਾਓ।', hi: 'यह रिकॉर्डिंग इस फ़ोन पर नहीं चल सकती। कोई और चलाएँ।' },
      "This recording couldn't be played. Try again later.": { pa: 'ਇਹ ਰਿਕਾਰਡਿੰਗ ਨਹੀਂ ਚੱਲ ਸਕੀ। ਬਾਅਦ ਵਿੱਚ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।', hi: 'यह रिकॉर्डिंग नहीं चल सकी। बाद में फिर कोशिश करें।' },
      'This track is not responding. Try again, or play another one.': { pa: 'ਇਹ ਰਿਕਾਰਡਿੰਗ ਸ਼ੁਰੂ ਨਹੀਂ ਹੋ ਰਹੀ। ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ ਜਾਂ ਕੋਈ ਹੋਰ ਚਲਾਓ।', hi: 'यह रिकॉर्डिंग शुरू नहीं हो रही। फिर कोशिश करें या कोई और चलाएँ।' },
      'This track is not available just now. Try again later, or play another one.': { pa: 'ਇਹ ਰਿਕਾਰਡਿੰਗ ਇਸ ਵੇਲੇ ਨਹੀਂ ਮਿਲ ਰਹੀ। ਬਾਅਦ ਵਿੱਚ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ, ਜਾਂ ਕੋਈ ਹੋਰ ਚਲਾਓ।', hi: 'यह रिकॉर्डिंग इस समय नहीं मिल रही। बाद में फिर कोशिश करें, या कोई और चलाएँ।' },
      "You're offline or the connection dropped. Check your internet and try again. Tracks saved for offline still play.": { pa: 'ਇੰਟਰਨੈੱਟ ਨਹੀਂ ਚੱਲ ਰਿਹਾ। ਉਸ ਨੂੰ ਦੇਖ ਕੇ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ। ਫ਼ੋਨ ਤੇ ਸੰਭਾਲੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਹੁਣ ਵੀ ਚੱਲਦੀਆਂ ਹਨ।', hi: 'इंटरनेट नहीं चल रहा। उसे देखकर फिर कोशिश करें। फ़ोन पर सहेजी रिकॉर्डिंग अब भी चलती हैं।' },
    },
  },
  {
    where: 'src/listen/volume.ts, src/listen/VolumeControl.tsx (the volume panel)',
    text: {
      'More sound settings': { pa: 'ਆਵਾਜ਼ ਦੀਆਂ ਹੋਰ ਸੈਟਿੰਗਾਂ', hi: 'आवाज़ की और सेटिंग' },
      'Unmute': { pa: 'ਆਵਾਜ਼ ਚਾਲੂ ਕਰੋ', hi: 'आवाज़ चालू करें' },
      "Makes the recordings in this app louder or softer. Your phone's own volume stays as it is.": { pa: 'ਇਸ ਐਪ ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਦੀ ਆਵਾਜ਼ ਉੱਚੀ ਜਾਂ ਹੌਲੀ ਕਰਦਾ ਹੈ। ਫ਼ੋਨ ਦੀ ਆਪਣੀ ਆਵਾਜ਼ ਉਹੀ ਰਹਿੰਦੀ ਹੈ।', hi: 'इस ऐप की रिकॉर्डिंग की आवाज़ तेज़ या धीमी करता है। फ़ोन की अपनी आवाज़ वैसी ही रहती है।' },
      'Every recording plays about as loud as the next one.': { pa: 'ਸਾਰੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਲਗਭਗ ਇੱਕੋ ਜਿੰਨੀ ਉੱਚੀ ਚੱਲਦੀਆਂ ਹਨ।', hi: 'सभी रिकॉर्डिंग लगभग एक जैसी आवाज़ में चलती हैं।' },
      'Makes a soft recording louder. Background noise gets louder too, so start with your volume low.': { pa: 'ਹੌਲੀ ਰਿਕਾਰਡਿੰਗ ਨੂੰ ਉੱਚੀ ਕਰਦਾ ਹੈ। ਪਿੱਛੇ ਦਾ ਸ਼ੋਰ ਵੀ ਵਧਦਾ ਹੈ, ਇਸ ਲਈ ਪਹਿਲਾਂ ਆਵਾਜ਼ ਘੱਟ ਰੱਖੋ।', hi: 'धीमी रिकॉर्डिंग को तेज़ करता है। पीछे का शोर भी बढ़ता है, इसलिए पहले आवाज़ कम रखें।' },
    },
  },
  {
    where: 'src/kirtanlibrary/KirtanLibraryView.tsx (Kirtan library)',
    text: {
      'Look for “{q}” in SikhNet Play': { pa: '“{q}” ਨੂੰ SikhNet Play ਵਿੱਚ ਲੱਭੋ', hi: '“{q}” को SikhNet Play में खोजें' },
      'Choose a raga': { pa: 'ਰਾਗ ਚੁਣੋ', hi: 'राग चुनें' },
      'Choose a ragi': { pa: 'ਰਾਗੀ ਚੁਣੋ', hi: 'रागी चुनें' },
      'Choose a source': { pa: 'ਸਰੋਤ ਚੁਣੋ', hi: 'स्रोत चुनें' },
      'See all recordings': { pa: 'ਸਾਰੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਦੇਖੋ', hi: 'सभी रिकॉर्डिंग देखें' },
    },
  },
];
