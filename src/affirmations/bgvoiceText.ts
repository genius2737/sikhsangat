// Words for the background voice and "Run all day" (feat_bg_voice), in English, Punjabi and Hindi.
// No claim about the mind, health or "subliminal" effect anywhere (a test checks). The voice is a normal, audible voice.
// The Punjabi and Hindi lines are our own first version: NEEDS CHECK by a native speaker (see notes/120-background-voice-track.md).
import { t3, VOICE_NOTICE, VOICE_TITLE, type L3 } from './notice.ts';
export { t3 };
export type { L3 };

export const V = {
  title: VOICE_TITLE,
  off: { en: 'Background voice is switched off.', pa: 'ਪਿਛੋਕੜ ਦੀ ਆਵਾਜ਼ ਬੰਦ ਹੈ।', hi: 'पृष्ठभूमि की आवाज़ बंद है।' },
  intro: {
    en: 'A calm voice reads your own lines quietly while positive affirmations run. It is an ordinary voice at a low volume, or softer if you choose. Nothing starts until you turn it on.',
    pa: 'ਜਦੋਂ ਪਿਛੋਕੜ ਦੇ ਸ਼ਬਦ ਚੱਲਦੇ ਹਨ, ਇੱਕ ਸ਼ਾਂਤ ਆਵਾਜ਼ ਤੁਹਾਡੀਆਂ ਆਪਣੀਆਂ ਸਤਰਾਂ ਹੌਲੀ ਪੜ੍ਹਦੀ ਹੈ। ਇਹ ਆਮ ਆਵਾਜ਼ ਹੈ, ਘੱਟ, ਜਾਂ ਤੁਸੀਂ ਚੁਣੋ ਤਾਂ ਹੋਰ ਹੌਲੀ। ਤੁਹਾਡੇ ਚਾਲੂ ਕਰਨ ਤੱਕ ਕੁਝ ਨਹੀਂ ਚੱਲਦਾ।',
    hi: 'जब पृष्ठभूमि के शब्द चलते हैं, एक शांत आवाज़ आपकी अपनी पंक्तियाँ धीरे पढ़ती है। यह सामान्य आवाज़ है, धीमी, या आप चुनें तो और धीमी। आपके चालू करने तक कुछ नहीं चलता।',
  },
  sections: {
    start: { en: 'Start', pa: 'ਸ਼ੁਰੂ', hi: 'शुरू' },
    lines: { en: 'Affirmations', pa: 'ਸ਼ਬਦ', hi: 'शब्द' },
    position: { en: 'Position', pa: 'ਥਾਂ', hi: 'स्थान' },
    look: { en: 'Font and colour', pa: 'ਅੱਖਰ ਅਤੇ ਰੰਗ', hi: 'अक्षर और रंग' },
    interval: { en: 'How often', pa: 'ਕਿੰਨੀ ਵਾਰ', hi: 'कितनी बार' },
    voice: { en: 'Voice', pa: 'ਆਵਾਜ਼', hi: 'आवाज़' },
    mixer: { en: 'Volume of each sound', pa: 'ਹਰ ਆਵਾਜ਼ ਦੀ ਉੱਚਾਈ', hi: 'हर आवाज़ की ऊँचाई' },
    guide: { en: 'Help', pa: 'ਮਦਦ', hi: 'मदद' },
    allday: { en: 'Run all day', pa: 'ਸਾਰਾ ਦਿਨ ਚਲਾਓ', hi: 'पूरे दिन चलाएँ' },
  },
  menu: { en: 'Sections', pa: 'ਭਾਗ', hi: 'खंड' },
  back: { en: 'Back to sections', pa: 'ਭਾਗਾਂ ਤੇ ਵਾਪਸ', hi: 'खंडों पर वापस' },
  // Start
  start: { en: 'Start', pa: 'ਸ਼ੁਰੂ ਕਰੋ', hi: 'शुरू करें' },
  stop: { en: 'Stop', pa: 'ਬੰਦ ਕਰੋ', hi: 'रोकें' },
  minimise: { en: 'Minimise when started', pa: 'ਸ਼ੁਰੂ ਹੋਣ ਤੇ ਛੋਟਾ ਕਰੋ', hi: 'शुरू होने पर छोटा करें' },
  cantStart: {
    noLines: { en: 'Choose at least one line first.', pa: 'ਪਹਿਲਾਂ ਘੱਟੋ-ਘੱਟ ਇੱਕ ਸਤਰ ਚੁਣੋ।', hi: 'पहले कम से कम एक पंक्ति चुनें।' },
    feature: { en: 'Positive affirmations are switched off.', pa: 'ਪਿਛੋਕੜ ਦੇ ਸ਼ਬਦ ਬੰਦ ਹਨ।', hi: 'पृष्ठभूमि के शब्द बंद हैं।' },
  },
  // the status card, in pieces so every language reads naturally
  active: { en: 'Active', pa: 'ਚਾਲੂ', hi: 'चालू' },
  statusLines: { en: 'lines', pa: 'ਸਤਰਾਂ', hi: 'पंक्तियाँ' },
  statusEvery: { en: 'every', pa: 'ਹਰ', hi: 'हर' },
  statusSeconds: { en: 'seconds', pa: 'ਸਕਿੰਟ', hi: 'सेकंड' },
  voiceOnWord: { en: 'voice on', pa: 'ਆਵਾਜ਼ ਚਾਲੂ', hi: 'आवाज़ चालू' },
  voiceOffWord: { en: 'voice off', pa: 'ਆਵਾਜ਼ ਬੰਦ', hi: 'आवाज़ बंद' },
  // Affirmations
  selected: { en: 'Selected', pa: 'ਚੁਣੇ', hi: 'चुने गए' },
  searchLines: { en: 'Search lines', pa: 'ਸਤਰਾਂ ਖੋਜੋ', hi: 'पंक्तियाँ खोजें' },
  noMatch: { en: 'No line matches.', pa: 'ਕੋਈ ਸਤਰ ਨਹੀਂ ਮਿਲੀ।', hi: 'कोई पंक्ति नहीं मिली।' },
  noLines: {
    en: 'There are no lines yet. Lines come from your own list in the dashboard.',
    pa: 'ਅਜੇ ਕੋਈ ਸਤਰ ਨਹੀਂ। ਸਤਰਾਂ ਡੈਸ਼ਬੋਰਡ ਵਿੱਚ ਤੁਹਾਡੀ ਆਪਣੀ ਸੂਚੀ ਤੋਂ ਆਉਂਦੀਆਂ ਹਨ।',
    hi: 'अभी कोई पंक्ति नहीं है। पंक्तियाँ डैशबोर्ड में आपकी अपनी सूची से आती हैं।',
  },
  // Position
  positionHelp: { en: 'Where on the screen the faint line appears.', pa: 'ਹਲਕੀ ਸਤਰ ਸਕਰੀਨ ਤੇ ਕਿੱਥੇ ਦਿਖਦੀ ਹੈ।', hi: 'हल्की पंक्ति स्क्रीन पर कहाँ दिखती है।' },
  // Font and colour
  preview: { en: 'Preview', pa: 'ਝਲਕ', hi: 'पूर्वावलोकन' },
  sampleLine: { en: 'I am calm and steady.', pa: 'ਮੈਂ ਸ਼ਾਂਤ ਹਾਂ ਅਤੇ ਮੇਰਾ ਮਨ ਟਿਕਿਆ ਹੋਇਆ ਹੈ।', hi: 'मैं शांत हूँ और मेरा मन ठहरा हुआ है।' },
  size: { en: 'Text size', pa: 'ਅੱਖਰਾਂ ਦਾ ਆਕਾਰ', hi: 'अक्षरों का आकार' },
  colour: { en: 'Colour', pa: 'ਰੰਗ', hi: 'रंग' },
  colours: {
    auto: { en: 'Follows theme', pa: 'ਥੀਮ ਅਨੁਸਾਰ', hi: 'थीम के अनुसार' },
    cream: { en: 'Cream', pa: 'ਕਰੀਮ', hi: 'क्रीम' },
    navy: { en: 'Navy', pa: 'ਗੂੜ੍ਹਾ ਨੀਲਾ', hi: 'गहरा नीला' },
    gold: { en: 'Gold', pa: 'ਸੁਨਹਿਰੀ', hi: 'सुनहरा' },
  },
  transparency: { en: 'How faint the words are', pa: 'ਸ਼ਬਦ ਕਿੰਨੇ ਹਲਕੇ ਹਨ', hi: 'शब्द कितने हल्के हैं' },
  transparencyHelp: {
    en: 'It can never be stronger than 22%, so the words always stay faint.',
    pa: 'ਇਹ 22% ਤੋਂ ਵੱਧ ਗਾੜ੍ਹੀ ਨਹੀਂ ਹੋ ਸਕਦੀ, ਇਸ ਲਈ ਸ਼ਬਦ ਹਮੇਸ਼ਾ ਹਲਕੇ ਰਹਿੰਦੇ ਹਨ।',
    hi: 'यह 22% से अधिक गहरी नहीं हो सकती, इसलिए शब्द हमेशा हल्के रहते हैं।',
  },
  // Interval
  everyN: { en: 'Show a line every', pa: 'ਹਰ ਇੰਨੇ ਸਮੇਂ ਬਾਅਦ ਸਤਰ ਦਿਖਾਓ', hi: 'हर इतने समय में पंक्ति दिखाएँ' },
  secondsUnit: { en: 'seconds', pa: 'ਸਕਿੰਟ', hi: 'सेकंड' },
  shorter: { en: 'Shorter', pa: 'ਘੱਟ', hi: 'कम' },
  // for the text size and how faint the words are (read out by screen readers)
  smaller: { en: 'Smaller', pa: 'ਛੋਟਾ', hi: 'छोटा' },
  bigger: { en: 'Bigger', pa: 'ਵੱਡਾ', hi: 'बड़ा' },
  fainter: { en: 'Fainter', pa: 'ਹੋਰ ਹਲਕਾ', hi: 'और हल्का' },
  clearer: { en: 'Clearer', pa: 'ਹੋਰ ਸਾਫ਼', hi: 'और साफ़' },
  longer: { en: 'Longer', pa: 'ਵੱਧ', hi: 'ज़्यादा' },
  shownFor: { en: 'Each line stays about', pa: 'ਹਰ ਸਤਰ ਲਗਭਗ ਇੰਨੀ ਦੇਰ ਰਹਿੰਦੀ ਹੈ', hi: 'हर पंक्ति लगभग इतनी देर रहती है' },
  shownForFloor: {
    en: 'Never under half a second, and it fades in and out gently. It cannot be made shorter.',
    pa: 'ਅੱਧੇ ਸਕਿੰਟ ਤੋਂ ਘੱਟ ਕਦੇ ਨਹੀਂ, ਅਤੇ ਇਹ ਹੌਲੀ ਹੌਲੀ ਆਉਂਦੀ ਤੇ ਜਾਂਦੀ ਹੈ। ਇਸਨੂੰ ਛੋਟਾ ਨਹੀਂ ਕੀਤਾ ਜਾ ਸਕਦਾ।',
    hi: 'आधे सेकंड से कम कभी नहीं, और यह धीरे-धीरे आती-जाती है। इसे छोटा नहीं किया जा सकता।',
  },
  perHour: { en: 'per hour', pa: 'ਪ੍ਰਤੀ ਘੰਟਾ', hi: 'प्रति घंटा' },
  // Voice
  enableVoice: { en: 'Enable voice when affirmations are running', pa: 'ਸ਼ਬਦ ਚੱਲਣ ਵੇਲੇ ਆਵਾਜ਼ ਚਾਲੂ ਕਰੋ', hi: 'शब्द चलने पर आवाज़ चालू करें' },
  voiceSource: { en: 'Whose voice', pa: 'ਕਿਸ ਦੀ ਆਵਾਜ਼', hi: 'किसकी आवाज़' },
  sources: {
    device: { en: 'Computer voice', pa: 'ਕੰਪਿਊਟਰ ਦੀ ਆਵਾਜ਼', hi: 'कंप्यूटर की आवाज़' },
    phone: { en: "Phone's voice", pa: 'ਫ਼ੋਨ ਦੀ ਆਵਾਜ਼', hi: 'फ़ोन की आवाज़' }, // the same voice on a phone, which is no computer to its owner
    mine: { en: 'My own recordings', pa: 'ਮੇਰੀਆਂ ਆਪਣੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ', hi: 'मेरी अपनी रिकॉर्डिंग' },
  },
  loud: { en: 'How loud', pa: 'ਆਵਾਜ਼ ਕਿੰਨੀ', hi: 'आवाज़ कितनी' },
  louds: {
    heard: { en: 'Heard, as set', pa: 'ਸੁਣਾਈ ਦਿੰਦੀ, ਜਿਵੇਂ ਚੁਣੀ', hi: 'सुनाई देती, जैसी चुनी' },
    softer: { en: 'Very soft (30 dB lower)', pa: 'ਬਹੁਤ ਹੌਲੀ (30 dB ਘੱਟ)', hi: 'बहुत धीमी (30 dB कम)' },
    soft: { en: 'Softly', pa: 'ਹੌਲੀ', hi: 'धीमी' },
    whisper: { en: 'Whisper (40 dB lower)', pa: 'ਫੁਸਫੁਸਾਹਟ (40 dB ਘੱਟ)', hi: 'फुसफुसाहट (40 dB कम)' },
    silent: { en: 'Completely silent', pa: 'ਬਿਲਕੁਲ ਚੁੱਪ', hi: 'बिल्कुल मौन' },
  },
  silentWhat: {
    en: 'Your own line plays at a very high pitch that most adults do not hear. The bars show its voice. Children, young people, dogs and cats may hear it, pets often clearly. Keep the phone at least 1 metre from everyone, 2 metres at night, never under a pillow. Stop if anyone hears it or feels unwell. Use the speaker of the phone or computer: many Bluetooth speakers leave this sound out.',
    pa: 'ਤੁਹਾਡੀ ਆਪਣੀ ਲਾਈਨ ਬਹੁਤ ਬਰੀਕ ਆਵਾਜ਼ ਵਿੱਚ ਚੱਲਦੀ ਹੈ, ਜੋ ਜ਼ਿਆਦਾਤਰ ਵੱਡਿਆਂ ਨੂੰ ਨਹੀਂ ਸੁਣਦੀ। ਪੱਟੀਆਂ ਇਸ ਦੀ ਆਵਾਜ਼ ਦਿਖਾਉਂਦੀਆਂ ਹਨ। ਬੱਚੇ, ਨੌਜਵਾਨ, ਕੁੱਤੇ ਅਤੇ ਬਿੱਲੀਆਂ ਇਸ ਨੂੰ ਸੁਣ ਸਕਦੇ ਹਨ, ਪਾਲਤੂ ਜਾਨਵਰ ਅਕਸਰ ਸਾਫ਼। ਫ਼ੋਨ ਸਭ ਤੋਂ ਘੱਟੋ-ਘੱਟ 1 ਮੀਟਰ ਦੂਰ ਰੱਖੋ, ਰਾਤ ਨੂੰ 2 ਮੀਟਰ, ਅਤੇ ਸਿਰਹਾਣੇ ਹੇਠਾਂ ਕਦੇ ਨਾ ਰੱਖੋ। ਜੇ ਕਿਸੇ ਨੂੰ ਇਹ ਸੁਣੇ ਜਾਂ ਤਬੀਅਤ ਠੀਕ ਨਾ ਲੱਗੇ, ਤਾਂ ਬੰਦ ਕਰ ਦਿਓ। ਫ਼ੋਨ ਜਾਂ ਕੰਪਿਊਟਰ ਦਾ ਆਪਣਾ ਸਪੀਕਰ ਵਰਤੋ: ਕਈ ਬਲੂਟੁੱਥ ਸਪੀਕਰ ਇਹ ਆਵਾਜ਼ ਨਹੀਂ ਚਲਾਉਂਦੇ।',
    hi: 'आपकी अपनी लाइन बहुत बारीक आवाज़ में चलती है, जो ज़्यादातर बड़ों को सुनाई नहीं देती। पट्टियाँ इसकी आवाज़ दिखाती हैं। बच्चे, युवा, कुत्ते और बिल्लियाँ इसे सुन सकते हैं, पालतू जानवर अक्सर साफ़। फ़ोन सबसे कम से कम 1 मीटर दूर रखें, रात को 2 मीटर, और तकिए के नीचे कभी न रखें। अगर किसी को यह सुनाई दे या तबीयत ठीक न लगे, तो बंद कर दें। फ़ोन या कंप्यूटर का अपना स्पीकर इस्तेमाल करें: कई ब्लूटूथ स्पीकर यह आवाज़ नहीं चलाते।',
  },
  bars: { en: 'The voice that is playing now, as moving bars', pa: 'ਹੁਣ ਚੱਲ ਰਹੀ ਆਵਾਜ਼, ਹਿੱਲਦੀਆਂ ਪੱਟੀਆਂ ਵਿੱਚ', hi: 'अभी चल रही आवाज़, हिलती पट्टियों में' },
  behindNote: {
    en: 'At Very soft, Whisper and Completely silent the voice goes on behind kirtan, other pages and other apps, and the background sound is left out. An iPhone holds it during a call. Whether a voice that is not heard helps is not proven.',
    pa: 'ਬਹੁਤ ਹੌਲੀ, ਫੁਸਫੁਸਾਹਟ ਅਤੇ ਬਿਲਕੁਲ ਚੁੱਪ ਵਿੱਚ ਆਵਾਜ਼ ਕੀਰਤਨ, ਹੋਰ ਪੰਨਿਆਂ ਅਤੇ ਹੋਰ ਐਪਾਂ ਦੇ ਪਿੱਛੇ ਚੱਲਦੀ ਰਹਿੰਦੀ ਹੈ, ਅਤੇ ਪਿੱਛੇ ਦੀ ਧੁਨ ਨਹੀਂ ਚੱਲਦੀ। ਆਈਫ਼ੋਨ ਕਾਲ ਵੇਲੇ ਇਸਨੂੰ ਰੋਕਦਾ ਹੈ। ਜੋ ਆਵਾਜ਼ ਸੁਣਦੀ ਨਹੀਂ ਉਸਦਾ ਲਾਭ ਸਾਬਤ ਨਹੀਂ ਹੋਇਆ।',
    hi: 'बहुत धीमी, फुसफुसाहट और बिल्कुल मौन में आवाज़ कीर्तन, दूसरे पन्नों और दूसरे ऐप के पीछे चलती रहती है, और पीछे की धुन नहीं चलती। आईफ़ोन कॉल के समय इसे रोकता है। जो आवाज़ सुनाई नहीं देती उसका लाभ सिद्ध नहीं हुआ है।',
  },
  computerVoiceNote: {
    en: 'This is a voice made by your phone or computer. It is not a person.',
    pa: 'ਇਹ ਆਵਾਜ਼ ਤੁਹਾਡਾ ਫ਼ੋਨ ਜਾਂ ਕੰਪਿਊਟਰ ਬਣਾਉਂਦਾ ਹੈ। ਇਹ ਕੋਈ ਵਿਅਕਤੀ ਨਹੀਂ ਹੈ।',
    hi: 'यह आवाज़ आपका फ़ोन या कंप्यूटर बनाता है। यह कोई व्यक्ति नहीं है।',
  },
  mineNote: {
    en: 'Lines you have recorded are played in your own voice. A line with no recording is read by the phone or computer.',
    pa: 'ਜਿਹੜੀਆਂ ਸਤਰਾਂ ਤੁਸੀਂ ਰਿਕਾਰਡ ਕੀਤੀਆਂ ਹਨ ਉਹ ਤੁਹਾਡੀ ਆਪਣੀ ਆਵਾਜ਼ ਵਿੱਚ ਚੱਲਦੀਆਂ ਹਨ। ਬਿਨਾਂ ਰਿਕਾਰਡਿੰਗ ਵਾਲੀ ਸਤਰ ਫ਼ੋਨ ਜਾਂ ਕੰਪਿਊਟਰ ਪੜ੍ਹਦਾ ਹੈ।',
    hi: 'जो पंक्तियाँ आपने रिकॉर्ड की हैं वे आपकी अपनी आवाज़ में चलती हैं। बिना रिकॉर्डिंग वाली पंक्ति फ़ोन या कंप्यूटर पढ़ता है।',
  },
  chooseVoice: { en: 'Choose a voice', pa: 'ਆਵਾਜ਼ ਚੁਣੋ', hi: 'आवाज़ चुनें' },
  defaultVoice: { en: 'The usual voice', pa: 'ਆਮ ਆਵਾਜ਼', hi: 'सामान्य आवाज़' },
  voiceSpeed: { en: 'Speed', pa: 'ਰਫ਼ਤਾਰ', hi: 'गति' },
  speeds: {
    slow: { en: 'Slow', pa: 'ਹੌਲੀ', hi: 'धीमी' },
    normal: { en: 'Normal', pa: 'ਆਮ', hi: 'सामान्य' },
    quick: { en: 'Quick', pa: 'ਤੇਜ਼', hi: 'तेज़' },
  },
  testVoice: { en: 'Test voice', pa: 'ਆਵਾਜ਼ ਪਰਖੋ', hi: 'आवाज़ जाँचें' },
  testing: { en: 'Playing a short test line…', pa: 'ਛੋਟੀ ਪਰਖ ਸਤਰ ਚੱਲ ਰਹੀ ਹੈ…', hi: 'छोटी जाँच पंक्ति चल रही है…' },
  noSpeech: {
    en: 'This device has no voice available, so no voice can be played here.',
    pa: 'ਇਸ ਡਿਵਾਈਸ ਤੇ ਕੋਈ ਆਵਾਜ਼ ਉਪਲਬਧ ਨਹੀਂ, ਇਸ ਲਈ ਇੱਥੇ ਆਵਾਜ਼ ਨਹੀਂ ਚਲਾਈ ਜਾ ਸਕਦੀ।',
    hi: 'इस डिवाइस पर कोई आवाज़ उपलब्ध नहीं है, इसलिए यहाँ आवाज़ नहीं चलाई जा सकती।',
  },
  // Punjabi or Hindi lines on a phone or browser that has no voice for them (VoiceNote.tsx).
  noVoice: {
    phone: {
      pa: { en: 'This phone has no Punjabi voice. The Punjabi lines are shown, but not spoken.', pa: 'ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਪੰਜਾਬੀ ਆਵਾਜ਼ ਨਹੀਂ ਹੈ। ਪੰਜਾਬੀ ਸਤਰਾਂ ਦਿਸਦੀਆਂ ਹਨ, ਪਰ ਬੋਲੀਆਂ ਨਹੀਂ ਜਾਂਦੀਆਂ।', hi: 'इस फ़ोन में पंजाबी आवाज़ नहीं है। पंजाबी पंक्तियाँ दिखती हैं, पर बोली नहीं जातीं।' },
      hi: { en: 'This phone has no Hindi voice. The Hindi lines are shown, but not spoken.', pa: 'ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਹਿੰਦੀ ਆਵਾਜ਼ ਨਹੀਂ ਹੈ। ਹਿੰਦੀ ਸਤਰਾਂ ਦਿਸਦੀਆਂ ਹਨ, ਪਰ ਬੋਲੀਆਂ ਨਹੀਂ ਜਾਂਦੀਆਂ।', hi: 'इस फ़ोन में हिंदी आवाज़ नहीं है। हिंदी पंक्तियाँ दिखती हैं, पर बोली नहीं जातीं।' },
    },
    browser: {
      pa: { en: 'This browser has no Punjabi voice. The Punjabi lines are shown, but not spoken.', pa: 'ਇਸ ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ ਪੰਜਾਬੀ ਆਵਾਜ਼ ਨਹੀਂ ਹੈ। ਪੰਜਾਬੀ ਸਤਰਾਂ ਦਿਸਦੀਆਂ ਹਨ, ਪਰ ਬੋਲੀਆਂ ਨਹੀਂ ਜਾਂਦੀਆਂ।', hi: 'इस ब्राउज़र में पंजाबी आवाज़ नहीं है। पंजाबी पंक्तियाँ दिखती हैं, पर बोली नहीं जातीं।' },
      hi: { en: 'This browser has no Hindi voice. The Hindi lines are shown, but not spoken.', pa: 'ਇਸ ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ ਹਿੰਦੀ ਆਵਾਜ਼ ਨਹੀਂ ਹੈ। ਹਿੰਦੀ ਸਤਰਾਂ ਦਿਸਦੀਆਂ ਹਨ, ਪਰ ਬੋਲੀਆਂ ਨਹੀਂ ਜਾਂਦੀਆਂ।', hi: 'इस ब्राउज़र में हिंदी आवाज़ नहीं है। हिंदी पंक्तियाँ दिखती हैं, पर बोली नहीं जातीं।' },
    },
    addAndroid: { en: 'To add a voice: phone Settings, Text-to-speech, Speech Services by Google, Install voice data.', pa: 'ਆਵਾਜ਼ ਪਾਉਣ ਲਈ: ਫ਼ੋਨ ਦੀਆਂ ਸੈਟਿੰਗਾਂ, Text-to-speech, Speech Services by Google, Install voice data.', hi: 'आवाज़ डालने के लिए: फ़ोन की सेटिंग, Text-to-speech, Speech Services by Google, Install voice data.' },
    addIphone: { en: 'To add a Hindi voice: Settings, Accessibility, Spoken Content, Voices, Hindi.', pa: 'ਹਿੰਦੀ ਆਵਾਜ਼ ਪਾਉਣ ਲਈ: Settings, Accessibility, Spoken Content, Voices, Hindi.', hi: 'हिंदी आवाज़ डालने के लिए: Settings, Accessibility, Spoken Content, Voices, Hindi.' },
    record: { en: 'You can also record the lines in your own voice.', pa: 'ਤੁਸੀਂ ਸਤਰਾਂ ਆਪਣੀ ਆਵਾਜ਼ ਵਿੱਚ ਵੀ ਰਿਕਾਰਡ ਕਰ ਸਕਦੇ ਹੋ।', hi: 'आप पंक्तियाँ अपनी आवाज़ में भी रिकॉर्ड कर सकते हैं।' },
  },
  // Mixer
  mixVoice: { en: 'Voice volume', pa: 'ਆਵਾਜ਼ ਦੀ ਉੱਚਾਈ', hi: 'आवाज़ की ऊँचाई' },
  mixOwn: { en: 'My recordings volume', pa: 'ਮੇਰੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਦੀ ਉੱਚਾਈ', hi: 'मेरी रिकॉर्डिंग की ऊँचाई' },
  mixBg: { en: 'Background sound volume', pa: 'ਪਿਛੋਕੜ ਦੀ ਧੁਨ ਦੀ ਉੱਚਾਈ', hi: 'पृष्ठभूमि की ध्वनि की ऊँचाई' },
  mixBgNone: {
    en: 'No background sound is chosen. Choose one in the affirmation player and it plays here too.',
    pa: 'ਕੋਈ ਪਿਛੋਕੜ ਦੀ ਧੁਨ ਨਹੀਂ ਚੁਣੀ। ਅਫ਼ਰਮੇਸ਼ਨ ਪਲੇਅਰ ਵਿੱਚ ਚੁਣੋ, ਇਹ ਇੱਥੇ ਵੀ ਚੱਲੇਗੀ।',
    hi: 'कोई पृष्ठभूमि ध्वनि नहीं चुनी। अफ़र्मेशन प्लेयर में चुनें, वह यहाँ भी चलेगी।',
  },
  quieter: { en: 'Quieter', pa: 'ਘਟਾਓ', hi: 'घटाएँ' },
  louder: { en: 'Louder', pa: 'ਵਧਾਓ', hi: 'बढ़ाएँ' },
  duckNote: {
    en: 'When other sound plays (kirtan or radio in the app, or on Android another app), the voice stops. It stays stopped until you press Play. It also keeps quiet on pages with their own players, and in the lessons.',
    pa: 'ਜਦੋਂ ਹੋਰ ਆਵਾਜ਼ ਚੱਲਦੀ ਹੈ (ਐਪ ਵਿੱਚ ਕੀਰਤਨ ਜਾਂ ਰੇਡੀਓ, ਜਾਂ ਐਂਡਰਾਇਡ ਤੇ ਕੋਈ ਹੋਰ ਐਪ), ਇਹ ਆਵਾਜ਼ ਬੰਦ ਹੋ ਜਾਂਦੀ ਹੈ। ਇਹ ਉਦੋਂ ਤੱਕ ਬੰਦ ਰਹਿੰਦੀ ਹੈ ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ ਚਲਾਓ ਨਹੀਂ ਦਬਾਉਂਦੇ। ਆਪਣੇ ਪਲੇਅਰ ਵਾਲੇ ਅਤੇ ਸਿੱਖਣ ਵਾਲੇ ਪੰਨਿਆਂ ਉੱਤੇ ਵੀ ਇਹ ਚੁੱਪ ਰਹਿੰਦੀ ਹੈ।',
    hi: 'जब दूसरी आवाज़ चलती है (ऐप में कीर्तन या रेडियो, या एंड्रॉइड पर कोई दूसरा ऐप), यह आवाज़ रुक जाती है। यह तब तक रुकी रहती है जब तक आप चलाएँ न दबाएँ। अपने प्लेयर वाले और सीखने वाले पन्नों पर भी यह चुप रहती है।',
  },
  otherAppsNote: {
    en: 'An iPhone or a browser does not tell us when another app is playing. If you play kirtan in another app, press Stop here first.',
    pa: 'ਆਈਫ਼ੋਨ ਜਾਂ ਬ੍ਰਾਊਜ਼ਰ ਸਾਨੂੰ ਨਹੀਂ ਦੱਸਦਾ ਕਿ ਕੋਈ ਹੋਰ ਐਪ ਚੱਲ ਰਹੀ ਹੈ। ਜੇ ਤੁਸੀਂ ਕਿਸੇ ਹੋਰ ਐਪ ਵਿੱਚ ਕੀਰਤਨ ਸੁਣਨਾ ਹੈ, ਤਾਂ ਪਹਿਲਾਂ ਇੱਥੇ ਬੰਦ ਕਰੋ ਦਬਾਓ।',
    hi: 'आईफ़ोन या ब्राउज़र हमें नहीं बताता कि कोई दूसरा ऐप चल रहा है। अगर आप किसी दूसरे ऐप में कीर्तन सुनना चाहते हैं, तो पहले यहाँ रोकें दबाएँ।',
  },
  pausedOther: {
    en: 'Stopped, because other sound is playing. Press Play when it has finished.',
    pa: 'ਰੁਕੀ ਹੋਈ ਹੈ, ਕਿਉਂਕਿ ਹੋਰ ਆਵਾਜ਼ ਚੱਲ ਰਹੀ ਹੈ। ਉਸਦੇ ਖ਼ਤਮ ਹੋਣ ਤੇ ਚਲਾਓ ਦਬਾਓ।',
    hi: 'रुकी हुई है, क्योंकि दूसरी आवाज़ चल रही है। उसके ख़त्म होने पर चलाएँ दबाएँ।',
  },
  pausedPlain: { en: 'Paused.', pa: 'ਰੁਕੀ ਹੋਈ ਹੈ।', hi: 'रुकी हुई है।' },
  // Help
  help: {
    en: [
      'Press Start to begin. Nothing starts by itself, and Stop ends everything at once.',
      'Faint lines and the voice follow the same list and the same timing.',
      'A line stays on screen at least half a second and fades in and out gently. No more than 2 lines a second ever appear, and the words are never stronger than 22%.',
      'Nothing is played without telling you: Very soft and Whisper are the ordinary voice turned down, and Completely silent is your own line at a very high pitch that most adults do not hear, only when you choose it. This is a reading aid, not medical care, and we make no claim about what it does to the mind.',
      'If bright or moving words bother you, pause or stop. Stop if you feel unwell.',
    ],
    pa: [
      'ਸ਼ੁਰੂ ਦਬਾਓ। ਆਪਣੇ ਆਪ ਕੁਝ ਸ਼ੁਰੂ ਨਹੀਂ ਹੁੰਦਾ, ਅਤੇ ਬੰਦ ਕਰੋ ਸਭ ਕੁਝ ਇੱਕਦਮ ਰੋਕ ਦਿੰਦਾ ਹੈ।',
      'ਹਲਕੀਆਂ ਸਤਰਾਂ ਅਤੇ ਆਵਾਜ਼ ਇੱਕੋ ਸੂਚੀ ਅਤੇ ਇੱਕੋ ਸਮੇਂ ਨੂੰ ਮੰਨਦੀਆਂ ਹਨ।',
      'ਸਤਰ ਘੱਟੋ-ਘੱਟ ਅੱਧਾ ਸਕਿੰਟ ਸਕਰੀਨ ਤੇ ਰਹਿੰਦੀ ਹੈ ਅਤੇ ਹੌਲੀ ਹੌਲੀ ਆਉਂਦੀ ਤੇ ਜਾਂਦੀ ਹੈ। ਇੱਕ ਸਕਿੰਟ ਵਿੱਚ 2 ਤੋਂ ਵੱਧ ਸਤਰਾਂ ਕਦੇ ਨਹੀਂ ਆਉਂਦੀਆਂ, ਅਤੇ ਸ਼ਬਦ 22% ਤੋਂ ਵੱਧ ਗਾੜ੍ਹੇ ਨਹੀਂ ਹੁੰਦੇ।',
      'ਤੁਹਾਨੂੰ ਦੱਸੇ ਬਿਨਾਂ ਕੁਝ ਨਹੀਂ ਚੱਲਦਾ: ਬਹੁਤ ਹੌਲੀ ਅਤੇ ਫੁਸਫੁਸਾਹਟ ਵਿੱਚ ਉਹੀ ਆਮ ਆਵਾਜ਼ ਘੱਟ ਕੀਤੀ ਹੋਈ ਹੈ, ਅਤੇ ਬਿਲਕੁਲ ਚੁੱਪ ਵਿੱਚ ਤੁਹਾਡੀ ਆਪਣੀ ਸਤਰ ਬਹੁਤ ਬਰੀਕ ਆਵਾਜ਼ ਵਿੱਚ ਹੈ ਜੋ ਜ਼ਿਆਦਾਤਰ ਵੱਡਿਆਂ ਨੂੰ ਨਹੀਂ ਸੁਣਦੀ, ਸਿਰਫ਼ ਜਦੋਂ ਤੁਸੀਂ ਚੁਣੋ। ਇਹ ਪੜ੍ਹਨ ਵਿੱਚ ਸਹਾਇਤਾ ਹੈ, ਡਾਕਟਰੀ ਇਲਾਜ ਨਹੀਂ, ਅਤੇ ਮਨ ਤੇ ਅਸਰ ਬਾਰੇ ਸਾਡਾ ਕੋਈ ਦਾਅਵਾ ਨਹੀਂ।',
      'ਜੇ ਚਮਕਦੇ ਜਾਂ ਹਿਲਦੇ ਸ਼ਬਦ ਤੰਗ ਕਰਨ ਤਾਂ ਰੋਕੋ ਜਾਂ ਬੰਦ ਕਰੋ। ਠੀਕ ਨਾ ਲੱਗੇ ਤਾਂ ਬੰਦ ਕਰ ਦਿਓ।',
    ],
    hi: [
      'शुरू दबाएँ। अपने आप कुछ शुरू नहीं होता, और रोकें सब कुछ तुरंत बंद कर देता है।',
      'हल्की पंक्तियाँ और आवाज़ एक ही सूची और एक ही समय का पालन करती हैं।',
      'पंक्ति कम से कम आधा सेकंड स्क्रीन पर रहती है और धीरे-धीरे आती-जाती है। एक सेकंड में 2 से अधिक पंक्तियाँ कभी नहीं आतीं, और शब्द 22% से अधिक गहरे नहीं होते।',
      'आपको बताए बिना कुछ नहीं चलता: बहुत धीमी और फुसफुसाहट में वही सामान्य आवाज़ कम की हुई है, और बिल्कुल मौन में आपकी अपनी पंक्ति बहुत बारीक आवाज़ में है जो ज़्यादातर बड़ों को सुनाई नहीं देती, केवल जब आप चुनें। यह पढ़ने में सहायता है, चिकित्सा नहीं, और मन पर असर के बारे में हमारा कोई दावा नहीं।',
      'अगर चमकते या हिलते शब्द परेशान करें तो रोकें या बंद करें। ठीक न लगे तो बंद कर दें।',
    ],
  } as { en: string[]; pa: string[]; hi: string[] },
  // Screen off
  screenOffAndroid: {
    en: 'With the phone app, the voice keeps playing when the screen is off or the app is in the background. A notification with Pause and Stop stays up while it plays.',
    pa: 'ਫ਼ੋਨ ਐਪ ਨਾਲ, ਸਕਰੀਨ ਬੰਦ ਹੋਣ ਜਾਂ ਐਪ ਪਿੱਛੇ ਹੋਣ ਤੇ ਵੀ ਆਵਾਜ਼ ਚੱਲਦੀ ਰਹਿੰਦੀ ਹੈ। ਚੱਲਦੇ ਸਮੇਂ ਰੋਕੋ ਅਤੇ ਬੰਦ ਕਰੋ ਵਾਲੀ ਸੂਚਨਾ ਦਿਸਦੀ ਰਹਿੰਦੀ ਹੈ।',
    hi: 'फ़ोन ऐप के साथ, स्क्रीन बंद होने या ऐप पीछे होने पर भी आवाज़ चलती रहती है। चलते समय रोकें और बंद करें वाली सूचना दिखती रहती है।',
  },
  screenOffIos: {
    en: 'On iPhone the voice may keep playing with the screen off while the app is open in the background (not yet tested on a phone). It does not start by itself, and it stops when you stop it or close the app.',
    pa: 'ਆਈਫ਼ੋਨ ਤੇ ਸਕਰੀਨ ਬੰਦ ਹੋਣ ਤੇ ਵੀ ਆਵਾਜ਼ ਚੱਲ ਸਕਦੀ ਹੈ ਜਦੋਂ ਐਪ ਪਿੱਛੇ ਖੁੱਲ੍ਹੀ ਹੋਵੇ। ਇਹ ਆਪਣੇ ਆਪ ਸ਼ੁਰੂ ਨਹੀਂ ਹੁੰਦੀ, ਅਤੇ ਤੁਹਾਡੇ ਰੋਕਣ ਜਾਂ ਐਪ ਬੰਦ ਕਰਨ ਤੇ ਰੁਕ ਜਾਂਦੀ ਹੈ।',
    hi: 'आईफ़ोन पर स्क्रीन बंद होने पर भी आवाज़ चल सकती है जब ऐप पीछे खुला हो। यह अपने आप शुरू नहीं होती, और आपके रोकने या ऐप बंद करने पर रुक जाती है।',
  },
  screenOffWeb: {
    en: 'In a browser the voice can only keep going while the page is open. It may keep going with the screen off only if you installed the web app and your browser allows it. It cannot run when the tab is closed.',
    pa: 'ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ ਆਵਾਜ਼ ਸਿਰਫ਼ ਉਦੋਂ ਤੱਕ ਚੱਲ ਸਕਦੀ ਹੈ ਜਦੋਂ ਤੱਕ ਪੰਨਾ ਖੁੱਲ੍ਹਾ ਹੈ। ਸਕਰੀਨ ਬੰਦ ਹੋਣ ਤੇ ਇਹ ਤਾਂ ਹੀ ਚੱਲ ਸਕਦੀ ਹੈ ਜੇ ਤੁਸੀਂ ਵੈੱਬ ਐਪ ਇੰਸਟਾਲ ਕੀਤੀ ਹੋਵੇ ਅਤੇ ਤੁਹਾਡਾ ਬ੍ਰਾਊਜ਼ਰ ਇਜਾਜ਼ਤ ਦੇਵੇ। ਟੈਬ ਬੰਦ ਹੋਣ ਤੇ ਇਹ ਨਹੀਂ ਚੱਲ ਸਕਦੀ।',
    hi: 'ब्राउज़र में आवाज़ तभी तक चल सकती है जब तक पेज खुला है। स्क्रीन बंद होने पर यह तभी चल सकती है जब आपने वेब ऐप इंस्टॉल की हो और आपका ब्राउज़र अनुमति दे। टैब बंद होने पर यह नहीं चल सकती।',
  },
  // Run all day
  allDayTitle: { en: 'Run all day', pa: 'ਸਾਰਾ ਦਿਨ ਚਲਾਓ', hi: 'पूरे दिन चलाएँ' },
  allDayIntro: {
    en: 'For people who want it running on the phone all day. It is off until you turn it on.',
    pa: 'ਉਹਨਾਂ ਲਈ ਜੋ ਇਸਨੂੰ ਫ਼ੋਨ ਤੇ ਸਾਰਾ ਦਿਨ ਚਲਾਉਣਾ ਚਾਹੁੰਦੇ ਹਨ। ਇਹ ਤੁਹਾਡੇ ਚਾਲੂ ਕਰਨ ਤੱਕ ਬੰਦ ਹੈ।',
    hi: 'उनके लिए जो इसे फ़ोन पर पूरे दिन चलाना चाहते हैं। यह आपके चालू करने तक बंद है।',
  },
  allDayOn: { en: 'Run all day', pa: 'ਸਾਰਾ ਦਿਨ ਚਲਾਓ', hi: 'पूरे दिन चलाएँ' },
  batteryWarn: {
    en: 'Warning: running all day uses battery. A notification stays up the whole time, with a Stop button.',
    pa: 'ਚੇਤਾਵਨੀ: ਸਾਰਾ ਦਿਨ ਚੱਲਣ ਨਾਲ ਬੈਟਰੀ ਖਰਚ ਹੁੰਦੀ ਹੈ। ਸੂਚਨਾ ਸਾਰਾ ਸਮਾਂ ਦਿਸਦੀ ਰਹਿੰਦੀ ਹੈ, ਬੰਦ ਕਰੋ ਬਟਨ ਨਾਲ।',
    hi: 'चेतावनी: पूरे दिन चलने से बैटरी खर्च होती है। सूचना पूरे समय दिखती रहती है, रोकें बटन के साथ।',
  },
  permsTitle: { en: 'Permissions', pa: 'ਇਜਾਜ਼ਤਾਂ', hi: 'अनुमतियाँ' },
  perms: {
    overlay: {
      name: { en: 'Show over other apps', pa: 'ਹੋਰ ਐਪਾਂ ਉੱਤੇ ਦਿਖਾਓ', hi: 'दूसरे ऐप के ऊपर दिखाएँ' },
      why: { en: 'Needed to show the faint text over other apps.', pa: 'ਹੋਰ ਐਪਾਂ ਉੱਤੇ ਹਲਕਾ ਸ਼ਬਦ ਦਿਖਾਉਣ ਲਈ ਲੋੜੀਂਦੀ।', hi: 'दूसरे ऐप के ऊपर हल्का शब्द दिखाने के लिए ज़रूरी।' },
    },
    battery: {
      name: { en: 'Battery optimisation', pa: 'ਬੈਟਰੀ ਅਨੁਕੂਲਨ', hi: 'बैटरी ऑप्टिमाइज़ेशन' },
      why: { en: 'So the phone does not stop the app.', pa: 'ਤਾਂ ਜੋ ਫ਼ੋਨ ਐਪ ਨੂੰ ਬੰਦ ਨਾ ਕਰੇ।', hi: 'ताकि फ़ोन ऐप को बंद न करे।' },
    },
    notifications: {
      name: { en: 'Notifications', pa: 'ਸੂਚਨਾਵਾਂ', hi: 'सूचनाएँ' },
      why: { en: 'Needed to show the Stop button while it runs.', pa: 'ਚੱਲਦੇ ਸਮੇਂ ਬੰਦ ਕਰੋ ਬਟਨ ਦਿਖਾਉਣ ਲਈ ਲੋੜੀਂਦੀ।', hi: 'चलते समय रोकें बटन दिखाने के लिए ज़रूरी।' },
    },
  },
  // DRAFT, native check needed (27 Dec 2026): how the phone treats the app's battery use; it is a setting, not a permission here.
  batteryFree: { en: 'not limited', pa: 'ਕੋਈ ਰੋਕ ਨਹੀਂ', hi: 'कोई रोक नहीं' },
  batteryLimited: { en: 'the phone may limit it', pa: 'ਫ਼ੋਨ ਇਸ ਨੂੰ ਰੋਕ ਸਕਦਾ ਹੈ', hi: 'फ़ोन इसे रोक सकता है' },
  granted: { en: 'Granted', pa: 'ਮਿਲ ਗਈ', hi: 'मिल गई' },
  denied: { en: 'Denied', pa: 'ਨਹੀਂ ਮਿਲੀ', hi: 'नहीं मिली' },
  openSettings: { en: 'Open settings', pa: 'ਸੈਟਿੰਗਾਂ ਖੋਲ੍ਹੋ', hi: 'सेटिंग्स खोलें' },
  recheck: { en: 'Check again', pa: 'ਮੁੜ ਜਾਂਚੋ', hi: 'फिर जाँचें' },
  scheduleTitle: { en: 'Schedule', pa: 'ਸਮਾਂ-ਸੂਚੀ', hi: 'समय-सारणी' },
  scheduleOn: { en: 'Only between chosen hours', pa: 'ਸਿਰਫ਼ ਚੁਣੇ ਘੰਟਿਆਂ ਵਿੱਚ', hi: 'केवल चुने हुए घंटों में' },
  from: { en: 'From', pa: 'ਤੋਂ', hi: 'से' },
  to: { en: 'To', pa: 'ਤੱਕ', hi: 'तक' },
  earlier: { en: 'Earlier', pa: 'ਪਹਿਲਾਂ', hi: 'पहले' },
  later: { en: 'Later', pa: 'ਬਾਅਦ', hi: 'बाद में' },
  nightPreset: { en: 'Only at night (9 pm to 6 am)', pa: 'ਸਿਰਫ਼ ਰਾਤ ਨੂੰ (ਰਾਤ 9 ਤੋਂ ਸਵੇਰੇ 6)', hi: 'केवल रात को (रात 9 से सुबह 6)' },
  stopBelow: { en: 'Stop when the battery is below', pa: 'ਬੈਟਰੀ ਇਸ ਤੋਂ ਘੱਟ ਹੋਣ ਤੇ ਬੰਦ ਕਰੋ', hi: 'बैटरी इससे कम होने पर बंद करें' },
  noBatteryStop: { en: 'Never', pa: 'ਕਦੇ ਨਹੀਂ', hi: 'कभी नहीं' },
  stoppedBattery: { en: 'Stopped: the battery is low.', pa: 'ਬੰਦ ਕੀਤਾ: ਬੈਟਰੀ ਘੱਟ ਹੈ।', hi: 'बंद किया: बैटरी कम है।' },
  waitingSchedule: { en: 'Waiting for your chosen hours.', pa: 'ਤੁਹਾਡੇ ਚੁਣੇ ਘੰਟਿਆਂ ਦੀ ਉਡੀਕ ਹੈ।', hi: 'आपके चुने हुए घंटों की प्रतीक्षा है।' },
  webAllDay: {
    en: 'A browser cannot run in the background once the tab is closed, so "Run all day" is not available on the web. Keep the page open, or use the phone app.',
    pa: 'ਟੈਬ ਬੰਦ ਹੋਣ ਤੇ ਬ੍ਰਾਊਜ਼ਰ ਪਿਛੋਕੜ ਵਿੱਚ ਨਹੀਂ ਚੱਲ ਸਕਦਾ, ਇਸ ਲਈ ਵੈੱਬ ਤੇ "ਸਾਰਾ ਦਿਨ ਚਲਾਓ" ਉਪਲਬਧ ਨਹੀਂ। ਪੰਨਾ ਖੁੱਲ੍ਹਾ ਰੱਖੋ, ਜਾਂ ਫ਼ੋਨ ਐਪ ਵਰਤੋ।',
    hi: 'टैब बंद होने पर ब्राउज़र पृष्ठभूमि में नहीं चल सकता, इसलिए वेब पर "पूरे दिन चलाएँ" उपलब्ध नहीं है। पेज खुला रखें, या फ़ोन ऐप इस्तेमाल करें।',
  },
  iosAllDay: {
    en: 'An iPhone cannot draw over other apps, so "Run all day" and text over other apps are not possible here. Only the in-app version is offered: the words show behind this app\'s screens, and the voice can keep playing with the screen off.',
    pa: 'ਆਈਫ਼ੋਨ ਹੋਰ ਐਪਾਂ ਉੱਤੇ ਨਹੀਂ ਦਿਖਾ ਸਕਦਾ, ਇਸ ਲਈ ਇੱਥੇ "ਸਾਰਾ ਦਿਨ ਚਲਾਓ" ਅਤੇ ਹੋਰ ਐਪਾਂ ਉੱਤੇ ਸ਼ਬਦ ਸੰਭਵ ਨਹੀਂ। ਸਿਰਫ਼ ਐਪ ਦੇ ਅੰਦਰ ਵਾਲਾ ਰੂਪ ਮਿਲਦਾ ਹੈ: ਸ਼ਬਦ ਇਸ ਐਪ ਦੀਆਂ ਸਕਰੀਨਾਂ ਦੇ ਪਿੱਛੇ ਦਿਸਦੇ ਹਨ, ਅਤੇ ਸਕਰੀਨ ਬੰਦ ਹੋਣ ਤੇ ਵੀ ਆਵਾਜ਼ ਚੱਲ ਸਕਦੀ ਹੈ।',
    hi: 'आईफ़ोन दूसरे ऐप के ऊपर नहीं दिखा सकता, इसलिए यहाँ "पूरे दिन चलाएँ" और दूसरे ऐप के ऊपर शब्द संभव नहीं हैं। केवल ऐप के अंदर वाला रूप मिलता है: शब्द इस ऐप की स्क्रीन के पीछे दिखते हैं, और स्क्रीन बंद होने पर भी आवाज़ चल सकती है।',
  },
  androidNoNative: {
    en: 'This build of the app does not include the phone helper that "Run all day" needs. Install the phone app build to use it.',
    pa: 'ਐਪ ਦੇ ਇਸ ਰੂਪ ਵਿੱਚ ਉਹ ਫ਼ੋਨ ਸਹਾਇਕ ਨਹੀਂ ਜੋ "ਸਾਰਾ ਦਿਨ ਚਲਾਓ" ਨੂੰ ਚਾਹੀਦਾ ਹੈ। ਇਸਨੂੰ ਵਰਤਣ ਲਈ ਫ਼ੋਨ ਐਪ ਵਾਲਾ ਰੂਪ ਇੰਸਟਾਲ ਕਰੋ।',
    hi: 'ऐप के इस रूप में वह फ़ोन सहायक नहीं है जो "पूरे दिन चलाएँ" को चाहिए। इसे इस्तेमाल करने के लिए फ़ोन ऐप वाला रूप इंस्टॉल करें।',
  },
  // notification
  notifTitle: VOICE_NOTICE,
  pause: { en: 'Pause', pa: 'ਰੋਕੋ', hi: 'रोकें' },
  play: { en: 'Play', pa: 'ਚਲਾਓ', hi: 'चलाएँ' },
};

// "Active: 12 lines, every 10 seconds, voice on" in the chosen language.
export function statusText(n: number, sec: number, voiceOn: boolean, lang: string): string {
  const w = (x: L3) => t3(x, lang);
  return `${w(V.active)}: ${n} ${w(V.statusLines)}, ${w(V.statusEvery)} ${sec} ${w(V.statusSeconds)}, ${w(voiceOn ? V.voiceOnWord : V.voiceOffWord)}`;
}
export const helpLines = (lang: string): string[] => (lang === 'pa' ? V.help.pa : lang === 'hi' ? V.help.hi : V.help.en);
