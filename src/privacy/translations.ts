// The Privacy policy page in Punjabi (Gurmukhi) and Hindi. The key is the English sentence of ./policy.ts, letter for letter.
//
// EVERY LINE IS A NEW DRAFT (24 Dec 2026) that no native speaker has read, of an English text the owner has not approved
// yet. The page says so at the top in the same language, and has a button that shows the English, which is the text that
// counts (DRAFT_NOTE, app/privacy.tsx). For the native reader: docs/NATIVE-READER-LIST.md, made by scripts/audit/native-list.mjs.
//
// This page is a promise, so each line says what the English says: the same "only", "may" and "never", the same numbers and
// days, and who gets what. Names of services and web addresses stay as they are written in English. {holes} are the owner's
// details (OWNER_DETAILS in ./policy.ts): a line whose detail is still missing is never shown, in any language.
import type { Lang } from '../onboarding/logic.ts';
import { sayWord } from '../words/own.ts';

type Words = Record<string, { pa: string; hi: string }>;

export const POLICY_TEXT: Words = {
  // Above the first heading
  'Last updated {date}.': { pa: 'ਆਖ਼ਰੀ ਵਾਰ {date} ਨੂੰ ਬਦਲੀ ਗਈ।', hi: 'आख़िरी बार {date} को बदली गई।' },
  'Sangat Saathi is made by {owner}.': { pa: 'ਸੰਗਤ ਸਾਥੀ {owner} ਵੱਲੋਂ ਬਣਾਈ ਜਾਂਦੀ ਹੈ।', hi: 'संगत साथी {owner} द्वारा बनाया जाता है।' },
  'This page says what happens to your information when you use Sangat Saathi on a phone or tablet, or on our website.': {
    pa: 'ਇਹ ਪੰਨਾ ਦੱਸਦਾ ਹੈ ਕਿ ਜਦੋਂ ਤੁਸੀਂ ਫ਼ੋਨ ਜਾਂ ਟੈਬਲੇਟ ਉੱਤੇ, ਜਾਂ ਸਾਡੀ ਵੈੱਬਸਾਈਟ ਉੱਤੇ ਸੰਗਤ ਸਾਥੀ ਵਰਤਦੇ ਹੋ, ਤਾਂ ਤੁਹਾਡੀ ਜਾਣਕਾਰੀ ਦਾ ਕੀ ਹੁੰਦਾ ਹੈ।',
    hi: 'यह पन्ना बताता है कि जब आप फ़ोन या टैबलेट पर, या हमारी वेबसाइट पर संगत साथी इस्तेमाल करते हैं, तो आपकी जानकारी का क्या होता है।',
  },
  'This page says what happens to your information when you use Sangat Saathi on a phone or tablet, or on our website, {website}.': {
    pa: 'ਇਹ ਪੰਨਾ ਦੱਸਦਾ ਹੈ ਕਿ ਜਦੋਂ ਤੁਸੀਂ ਫ਼ੋਨ ਜਾਂ ਟੈਬਲੇਟ ਉੱਤੇ, ਜਾਂ ਸਾਡੀ ਵੈੱਬਸਾਈਟ {website} ਉੱਤੇ ਸੰਗਤ ਸਾਥੀ ਵਰਤਦੇ ਹੋ, ਤਾਂ ਤੁਹਾਡੀ ਜਾਣਕਾਰੀ ਦਾ ਕੀ ਹੁੰਦਾ ਹੈ।',
    hi: 'यह पन्ना बताता है कि जब आप फ़ोन या टैबलेट पर, या हमारी वेबसाइट {website} पर संगत साथी इस्तेमाल करते हैं, तो आपकी जानकारी का क्या होता है।',
  },

  // In short
  'In short': { pa: 'ਸੰਖੇਪ ਵਿੱਚ', hi: 'संक्षेप में' },
  'You do not need an account. An account is only for saving your progress online.': {
    pa: 'ਤੁਹਾਨੂੰ ਖਾਤੇ ਦੀ ਲੋੜ ਨਹੀਂ ਹੈ। ਖਾਤਾ ਸਿਰਫ਼ ਤੁਹਾਡੀ ਤਰੱਕੀ ਆਨਲਾਈਨ ਸੰਭਾਲਣ ਲਈ ਹੈ।',
    hi: 'आपको खाते की ज़रूरत नहीं है। खाता केवल आपकी प्रगति ऑनलाइन सहेजने के लिए है।',
  },
  'You do not need an account.': { pa: 'ਤੁਹਾਨੂੰ ਖਾਤੇ ਦੀ ਲੋੜ ਨਹੀਂ ਹੈ।', hi: 'आपको खाते की ज़रूरत नहीं है।' },
  'We ask for contact details only if you choose to post on Kirat, because people use them to reach you.': {
    pa: 'ਅਸੀਂ ਸੰਪਰਕ ਵੇਰਵੇ ਸਿਰਫ਼ ਉਦੋਂ ਮੰਗਦੇ ਹਾਂ ਜਦੋਂ ਤੁਸੀਂ ਆਪਣੀ ਮਰਜ਼ੀ ਨਾਲ ਕਿਰਤ ਵਿੱਚ ਪੋਸਟ ਪਾਉਂਦੇ ਹੋ, ਕਿਉਂਕਿ ਲੋਕ ਇਨ੍ਹਾਂ ਰਾਹੀਂ ਤੁਹਾਡੇ ਨਾਲ ਸੰਪਰਕ ਕਰਦੇ ਹਨ।',
    hi: 'हम संपर्क विवरण केवल तब माँगते हैं जब आप अपनी मर्ज़ी से किरत में पोस्ट डालते हैं, क्योंकि लोग इन्हीं से आपसे संपर्क करते हैं।',
  },
  'The app does not ask for your name, email address or phone number.': {
    pa: 'ਐਪ ਤੁਹਾਡਾ ਨਾਮ, ਈਮੇਲ ਪਤਾ ਜਾਂ ਫ਼ੋਨ ਨੰਬਰ ਨਹੀਂ ਮੰਗਦੀ।',
    hi: 'ऐप आपका नाम, ईमेल पता या फ़ोन नंबर नहीं माँगता।',
  },
  'Send feedback has a box for your name or contact, which you can leave empty.': {
    pa: '"ਸੁਝਾਅ ਭੇਜੋ" ਵਿੱਚ ਤੁਹਾਡੇ ਨਾਮ ਜਾਂ ਸੰਪਰਕ ਲਈ ਇੱਕ ਖ਼ਾਨਾ ਹੈ, ਜਿਸ ਨੂੰ ਤੁਸੀਂ ਖ਼ਾਲੀ ਛੱਡ ਸਕਦੇ ਹੋ।',
    hi: '"सुझाव भेजें" में आपके नाम या संपर्क के लिए एक खाना है, जिसे आप खाली छोड़ सकते हैं।',
  },
  'What you save in the app stays on your device, unless you choose one of the features described below that send it.': {
    pa: 'ਜੋ ਕੁਝ ਤੁਸੀਂ ਐਪ ਵਿੱਚ ਸੰਭਾਲਦੇ ਹੋ, ਉਹ ਤੁਹਾਡੇ ਡਿਵਾਈਸ ਵਿੱਚ ਹੀ ਰਹਿੰਦਾ ਹੈ, ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ ਹੇਠਾਂ ਦੱਸੀਆਂ ਉਨ੍ਹਾਂ ਸਹੂਲਤਾਂ ਵਿੱਚੋਂ ਕੋਈ ਨਹੀਂ ਚੁਣਦੇ ਜੋ ਇਸ ਨੂੰ ਭੇਜਦੀਆਂ ਹਨ।',
    hi: 'आप ऐप में जो कुछ सहेजते हैं, वह आपके डिवाइस में ही रहता है, जब तक आप नीचे बताई गई उन सुविधाओं में से कोई नहीं चुनते जो उसे भेजती हैं।',
  },
  'The app has no advertising, no analytics and no crash reporting, and it does not follow you across other apps or websites. We do not sell personal information.': {
    pa: 'ਐਪ ਵਿੱਚ ਨਾ ਇਸ਼ਤਿਹਾਰ ਹਨ, ਨਾ ਵਰਤੋਂ ਦਾ ਵਿਸ਼ਲੇਸ਼ਣ (ਐਨਾਲਿਟਿਕਸ) ਅਤੇ ਨਾ ਖ਼ਰਾਬੀ ਦੀਆਂ ਰਿਪੋਰਟਾਂ (ਕਰੈਸ਼ ਰਿਪੋਰਟਿੰਗ), ਅਤੇ ਇਹ ਹੋਰ ਐਪਾਂ ਜਾਂ ਵੈੱਬਸਾਈਟਾਂ ਉੱਤੇ ਤੁਹਾਡਾ ਪਿੱਛਾ ਨਹੀਂ ਕਰਦੀ। ਅਸੀਂ ਨਿੱਜੀ ਜਾਣਕਾਰੀ ਨਹੀਂ ਵੇਚਦੇ।',
    hi: 'ऐप में न विज्ञापन हैं, न इस्तेमाल का विश्लेषण (एनालिटिक्स) और न ख़राबी की रिपोर्टें (क्रैश रिपोर्टिंग), और यह दूसरे ऐप या वेबसाइटों पर आपका पीछा नहीं करता। हम निजी जानकारी नहीं बेचते।',
  },

  // What stays on your device
  'What stays on your device': { pa: 'ਤੁਹਾਡੇ ਡਿਵਾਈਸ ਵਿੱਚ ਕੀ ਰਹਿੰਦਾ ਹੈ', hi: 'आपके डिवाइस में क्या रहता है' },
  'The app keeps these in its own storage on your phone or in your browser:': {
    pa: 'ਐਪ ਇਹ ਚੀਜ਼ਾਂ ਤੁਹਾਡੇ ਫ਼ੋਨ ਜਾਂ ਤੁਹਾਡੇ ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ, ਆਪਣੀ ਸਟੋਰੇਜ ਵਿੱਚ ਰੱਖਦੀ ਹੈ:',
    hi: 'ऐप ये चीज़ें आपके फ़ोन या आपके ब्राउज़र में, अपनी स्टोरेज में रखता है:',
  },
  'settings, such as text size, language, translations and dark mode': {
    pa: 'ਸੈਟਿੰਗਾਂ, ਜਿਵੇਂ ਅੱਖਰਾਂ ਦਾ ਆਕਾਰ, ਭਾਸ਼ਾ, ਅਨੁਵਾਦ ਅਤੇ ਗੂੜ੍ਹਾ ਮੋਡ',
    hi: 'सेटिंग, जैसे अक्षरों का आकार, भाषा, अनुवाद और गहरा मोड',
  },
  'favourites, saved Hukamnamas, recent searches, and where you stopped reading or listening': {
    pa: 'ਮਨਪਸੰਦ ਚੀਜ਼ਾਂ, ਸੰਭਾਲੇ ਹੁਕਮਨਾਮੇ, ਹਾਲ ਦੀਆਂ ਖੋਜਾਂ, ਅਤੇ ਤੁਸੀਂ ਪੜ੍ਹਨਾ ਜਾਂ ਸੁਣਨਾ ਕਿੱਥੇ ਛੱਡਿਆ ਸੀ',
    hi: 'पसंदीदा चीज़ें, सहेजे गए हुकमनामे, हाल की खोजें, और आपने पढ़ना या सुनना कहाँ छोड़ा था',
  },
  'how often you open each part of the app, so that what you open most stands first in More': {
    pa: 'ਤੁਸੀਂ ਐਪ ਦਾ ਹਰ ਹਿੱਸਾ ਕਿੰਨੀ ਵਾਰ ਖੋਲ੍ਹਦੇ ਹੋ, ਤਾਂ ਜੋ ਸਭ ਤੋਂ ਵੱਧ ਖੋਲ੍ਹੇ ਪੰਨੇ “ਹੋਰ” ਵਿੱਚ ਸਭ ਤੋਂ ਪਹਿਲਾਂ ਆਉਣ',
    hi: 'आप ऐप का हर हिस्सा कितनी बार खोलते हैं, ताकि सबसे ज़्यादा खोले पेज “और” में सबसे पहले आएँ',
  },
  'Simran counts and goals, reminders and alarm times': {
    pa: 'ਸਿਮਰਨ ਦੀ ਗਿਣਤੀ ਅਤੇ ਟੀਚੇ, ਯਾਦ-ਦਹਾਨੀਆਂ ਅਤੇ ਅਲਾਰਮ ਦੇ ਸਮੇਂ',
    hi: 'सिमरन की गिनती और लक्ष्य, रिमाइंडर और अलार्म के समय',
  },
  'your progress and practice in Learn': { pa: '"ਸਿੱਖੋ" ਵਿੱਚ ਤੁਹਾਡੀ ਤਰੱਕੀ ਅਤੇ ਅਭਿਆਸ', hi: '"सीखें" में आपकी प्रगति और अभ्यास' },
  'recordings you download to listen offline, and recordings of your own voice': {
    pa: 'ਇੰਟਰਨੈੱਟ ਤੋਂ ਬਿਨਾਂ ਸੁਣਨ ਲਈ ਤੁਹਾਡੀਆਂ ਡਾਊਨਲੋਡ ਕੀਤੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ, ਅਤੇ ਤੁਹਾਡੀ ਆਪਣੀ ਆਵਾਜ਼ ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ',
    hi: 'इंटरनेट के बिना सुनने के लिए आपकी डाउनलोड की गई रिकॉर्डिंग, और आपकी अपनी आवाज़ की रिकॉर्डिंग',
  },
  'the last Gurdwaras found, and the Gurdwaras you follow or have visited (the places, never where you were)': {
    pa: 'ਪਿਛਲੀ ਵਾਰ ਲੱਭੇ ਗੁਰਦੁਆਰੇ, ਅਤੇ ਉਹ ਗੁਰਦੁਆਰੇ ਜਿਨ੍ਹਾਂ ਨੂੰ ਤੁਸੀਂ ਫਾਲੋ ਕਰਦੇ ਹੋ ਜਾਂ ਜਿੱਥੇ ਜਾ ਚੁੱਕੇ ਹੋ (ਸਿਰਫ਼ ਥਾਵਾਂ, ਇਹ ਕਦੇ ਨਹੀਂ ਕਿ ਤੁਸੀਂ ਕਿੱਥੇ ਸੀ)',
    hi: 'पिछली बार मिले गुरुद्वारे, और वे गुरुद्वारे जिन्हें आप फ़ॉलो करते हैं या जहाँ जा चुके हैं (केवल जगहें, यह कभी नहीं कि आप कहाँ थे)',
  },
  'your family tree and its photos': { pa: 'ਤੁਹਾਡੇ ਪਰਿਵਾਰ ਦਾ ਰੁੱਖ ਅਤੇ ਉਸ ਦੀਆਂ ਤਸਵੀਰਾਂ', hi: 'आपके परिवार का वृक्ष और उसकी तस्वीरें' },
  'the list of Kirat posts you sent from this device, with the key that lets you change or delete them': {
    pa: 'ਇਸ ਡਿਵਾਈਸ ਤੋਂ ਭੇਜੀਆਂ ਤੁਹਾਡੀਆਂ ਕਿਰਤ ਪੋਸਟਾਂ ਦੀ ਸੂਚੀ, ਉਸ ਕੁੰਜੀ ਸਮੇਤ ਜਿਸ ਨਾਲ ਤੁਸੀਂ ਉਨ੍ਹਾਂ ਨੂੰ ਬਦਲ ਜਾਂ ਮਿਟਾ ਸਕਦੇ ਹੋ',
    hi: 'इस डिवाइस से भेजी गई आपकी किरत पोस्टों की सूची, उस कुंजी के साथ जिससे आप उन्हें बदल या मिटा सकते हैं',
  },
  'They are removed when you uninstall the app or clear its storage. If your phone makes its own backup, for example to Google or iCloud, that backup may hold a copy, under your phone’s settings.': {
    pa: 'ਜਦੋਂ ਤੁਸੀਂ ਐਪ ਨੂੰ ਫ਼ੋਨ ਤੋਂ ਹਟਾਉਂਦੇ ਹੋ ਜਾਂ ਉਸ ਦੀ ਸਟੋਰੇਜ ਸਾਫ਼ ਕਰਦੇ ਹੋ, ਤਾਂ ਇਹ ਚੀਜ਼ਾਂ ਮਿਟ ਜਾਂਦੀਆਂ ਹਨ। ਜੇ ਤੁਹਾਡਾ ਫ਼ੋਨ ਆਪਣਾ ਬੈਕਅੱਪ ਬਣਾਉਂਦਾ ਹੈ, ਜਿਵੇਂ Google ਜਾਂ iCloud ਵਿੱਚ, ਤਾਂ ਤੁਹਾਡੇ ਫ਼ੋਨ ਦੀਆਂ ਸੈਟਿੰਗਾਂ ਅਨੁਸਾਰ ਉਸ ਬੈਕਅੱਪ ਵਿੱਚ ਇਨ੍ਹਾਂ ਦੀ ਕਾਪੀ ਹੋ ਸਕਦੀ ਹੈ।',
    hi: 'जब आप ऐप को फ़ोन से हटाते हैं या उसकी स्टोरेज साफ़ करते हैं, तो ये चीज़ें मिट जाती हैं। अगर आपका फ़ोन अपना बैकअप बनाता है, जैसे Google या iCloud में, तो आपके फ़ोन की सेटिंग के अनुसार उस बैकअप में इनकी कॉपी हो सकती है।',
  },
  'A family tree backup file is made, and shared, only when you ask for it.': {
    pa: 'ਪਰਿਵਾਰ ਦੇ ਰੁੱਖ ਦੀ ਬੈਕਅੱਪ ਫ਼ਾਈਲ ਸਿਰਫ਼ ਤੁਹਾਡੇ ਕਹਿਣ ਤੇ ਬਣਾਈ ਅਤੇ ਸਾਂਝੀ ਕੀਤੀ ਜਾਂਦੀ ਹੈ।',
    hi: 'परिवार के वृक्ष की बैकअप फ़ाइल केवल आपके कहने पर बनाई और साझा की जाती है।',
  },

  // Where the app gets its content
  'Where the app gets its content': { pa: 'ਐਪ ਆਪਣੀ ਸਮੱਗਰੀ ਕਿੱਥੋਂ ਲੈਂਦੀ ਹੈ', hi: 'ऐप अपनी सामग्री कहाँ से लेता है' },
  'To show and play content, the app asks these services for it. Like any request on the internet, each one receives your device’s IP address so that it can answer.': {
    pa: 'ਸਮੱਗਰੀ ਦਿਖਾਉਣ ਅਤੇ ਚਲਾਉਣ ਲਈ, ਐਪ ਇਨ੍ਹਾਂ ਸੇਵਾਵਾਂ ਤੋਂ ਉਹ ਮੰਗਦੀ ਹੈ। ਇੰਟਰਨੈੱਟ ਦੀ ਹਰ ਬੇਨਤੀ ਵਾਂਗ, ਹਰ ਸੇਵਾ ਨੂੰ ਤੁਹਾਡੇ ਡਿਵਾਈਸ ਦਾ IP ਪਤਾ ਮਿਲਦਾ ਹੈ, ਤਾਂ ਜੋ ਉਹ ਜਵਾਬ ਦੇ ਸਕੇ।',
    hi: 'सामग्री दिखाने और चलाने के लिए, ऐप इन सेवाओं से उसे माँगता है। इंटरनेट के हर अनुरोध की तरह, हर सेवा को आपके डिवाइस का IP पता मिलता है, ताकि वह जवाब दे सके।',
  },
  'BaniDB, for Gurbani text and translations. When you search Gurbani, the words you type are sent to BaniDB.': {
    pa: 'BaniDB, ਗੁਰਬਾਣੀ ਦੇ ਪਾਠ ਅਤੇ ਅਨੁਵਾਦਾਂ ਲਈ। ਜਦੋਂ ਤੁਸੀਂ ਗੁਰਬਾਣੀ ਖੋਜਦੇ ਹੋ, ਤਾਂ ਤੁਹਾਡੇ ਲਿਖੇ ਸ਼ਬਦ BaniDB ਨੂੰ ਭੇਜੇ ਜਾਂਦੇ ਹਨ।',
    hi: 'BaniDB, गुरबाणी के पाठ और अनुवादों के लिए। जब आप गुरबाणी खोजते हैं, तो आपके लिखे शब्द BaniDB को भेजे जाते हैं।',
  },
  'Our own server, for lists, settings and other content. When you search a list that is kept there, the words you type are sent to it. It does not keep a record of requests. To stop misuse it counts how often an IP address asks, in memory only.': {
    pa: 'ਸਾਡਾ ਆਪਣਾ ਸਰਵਰ, ਸੂਚੀਆਂ, ਸੈਟਿੰਗਾਂ ਅਤੇ ਹੋਰ ਸਮੱਗਰੀ ਲਈ। ਜਦੋਂ ਤੁਸੀਂ ਉੱਥੇ ਰੱਖੀ ਕਿਸੇ ਸੂਚੀ ਵਿੱਚ ਖੋਜਦੇ ਹੋ, ਤਾਂ ਤੁਹਾਡੇ ਲਿਖੇ ਸ਼ਬਦ ਉਸ ਨੂੰ ਭੇਜੇ ਜਾਂਦੇ ਹਨ। ਇਹ ਬੇਨਤੀਆਂ ਦਾ ਰਿਕਾਰਡ ਨਹੀਂ ਰੱਖਦਾ। ਦੁਰਵਰਤੋਂ ਰੋਕਣ ਲਈ ਇਹ ਗਿਣਦਾ ਹੈ ਕਿ ਕੋਈ IP ਪਤਾ ਕਿੰਨੀ ਵਾਰ ਮੰਗਦਾ ਹੈ, ਅਤੇ ਇਹ ਗਿਣਤੀ ਸਿਰਫ਼ ਆਰਜ਼ੀ ਮੈਮਰੀ ਵਿੱਚ ਰਹਿੰਦੀ ਹੈ।',
    hi: 'हमारा अपना सर्वर, सूचियों, सेटिंग और दूसरी सामग्री के लिए। जब आप वहाँ रखी किसी सूची में खोजते हैं, तो आपके लिखे शब्द उसे भेजे जाते हैं। यह अनुरोधों का रिकॉर्ड नहीं रखता। दुरुपयोग रोकने के लिए यह गिनता है कि कोई IP पता कितनी बार माँगता है, और यह गिनती केवल अस्थायी मेमोरी में रहती है।',
  },
  'The place that holds what you play. Audio and video come from the broadcaster, SikhLive.com, SGPC, SikhNet or our own server, or from the official YouTube, SoundCloud, Spotify or Apple Music players shown inside the app. Some pages also open inside the app. These services may use cookies under their own privacy policies.': {
    pa: 'ਉਹ ਥਾਂ ਜਿੱਥੇ ਤੁਹਾਡੀ ਚਲਾਈ ਚੀਜ਼ ਰੱਖੀ ਹੈ। ਆਡੀਓ ਅਤੇ ਵੀਡੀਓ ਪ੍ਰਸਾਰਕ, SikhLive.com, SGPC, SikhNet ਜਾਂ ਸਾਡੇ ਆਪਣੇ ਸਰਵਰ ਤੋਂ, ਜਾਂ ਐਪ ਦੇ ਅੰਦਰ ਦਿਖਾਏ YouTube, SoundCloud, Spotify ਜਾਂ Apple Music ਦੇ ਅਧਿਕਾਰਤ ਪਲੇਅਰਾਂ ਤੋਂ ਆਉਂਦੇ ਹਨ। ਕੁਝ ਪੰਨੇ ਵੀ ਐਪ ਦੇ ਅੰਦਰ ਖੁੱਲ੍ਹਦੇ ਹਨ। ਇਹ ਸੇਵਾਵਾਂ ਆਪਣੀਆਂ ਪਰਦੇਦਾਰੀ ਨੀਤੀਆਂ ਅਨੁਸਾਰ ਕੂਕੀਜ਼ ਵਰਤ ਸਕਦੀਆਂ ਹਨ।',
    hi: 'वह जगह जहाँ आपकी चलाई चीज़ रखी है। ऑडियो और वीडियो प्रसारक, SikhLive.com, SGPC, SikhNet या हमारे अपने सर्वर से, या ऐप के अंदर दिखाए गए YouTube, SoundCloud, Spotify या Apple Music के आधिकारिक प्लेयर से आते हैं। कुछ पन्ने भी ऐप के अंदर खुलते हैं। ये सेवाएँ अपनी गोपनीयता नीतियों के अनुसार कुकीज़ इस्तेमाल कर सकती हैं।',
  },
  'Google, for the map and directions you open for a Gurdwara.': {
    pa: 'Google, ਉਸ ਨਕਸ਼ੇ ਅਤੇ ਰਸਤੇ ਲਈ ਜੋ ਤੁਸੀਂ ਕਿਸੇ ਗੁਰਦੁਆਰੇ ਲਈ ਖੋਲ੍ਹਦੇ ਹੋ।',
    hi: 'Google, उस नक़्शे और रास्ते के लिए जो आप किसी गुरुद्वारे के लिए खोलते हैं।',
  },
  'OpenStreetMap, for maps and directions shown inside the app.': {
    pa: 'OpenStreetMap, ਐਪ ਦੇ ਅੰਦਰ ਦਿਖਾਏ ਨਕਸ਼ਿਆਂ ਅਤੇ ਰਸਤਿਆਂ ਲਈ।',
    hi: 'OpenStreetMap, ऐप के अंदर दिखाए गए नक़्शों और रास्तों के लिए।',
  },

  // Finding Gurdwaras near you
  'Finding Gurdwaras near you': { pa: 'ਤੁਹਾਡੇ ਨੇੜੇ ਗੁਰਦੁਆਰੇ ਲੱਭਣਾ', hi: 'आपके पास गुरुद्वारे खोजना' },
  'Only when you ask for Gurdwaras near you, and allow it, the app reads your approximate location. It rounds it to about 1 km and sends that area to our server, which asks OpenStreetMap and keeps only what the map answers for that area, never who asked. If our server does not answer, the app sends that same area to the OpenStreetMap search service at overpass-api.de, or to overpass.private.coffee, a community copy that OpenStreetMap does not run.': {
    pa: 'ਐਪ ਤੁਹਾਡੀ ਲਗਭਗ ਥਾਂ (ਲੋਕੇਸ਼ਨ) ਸਿਰਫ਼ ਉਦੋਂ ਪੜ੍ਹਦੀ ਹੈ ਜਦੋਂ ਤੁਸੀਂ ਆਪਣੇ ਨੇੜੇ ਦੇ ਗੁਰਦੁਆਰੇ ਮੰਗਦੇ ਹੋ ਅਤੇ ਇਸ ਦੀ ਇਜਾਜ਼ਤ ਦਿੰਦੇ ਹੋ। ਇਹ ਉਸ ਨੂੰ ਲਗਭਗ 1 ਕਿਲੋਮੀਟਰ ਤੱਕ ਗੋਲ ਕਰ ਕੇ ਉਹ ਇਲਾਕਾ ਸਾਡੇ ਸਰਵਰ ਨੂੰ ਭੇਜਦੀ ਹੈ, ਜੋ OpenStreetMap ਤੋਂ ਪੁੱਛਦਾ ਹੈ ਅਤੇ ਸਿਰਫ਼ ਉਹੀ ਰੱਖਦਾ ਹੈ ਜੋ ਨਕਸ਼ਾ ਉਸ ਇਲਾਕੇ ਲਈ ਦੱਸਦਾ ਹੈ, ਇਹ ਕਦੇ ਨਹੀਂ ਕਿ ਕਿਸ ਨੇ ਪੁੱਛਿਆ। ਜੇ ਸਾਡਾ ਸਰਵਰ ਜਵਾਬ ਨਾ ਦੇਵੇ, ਤਾਂ ਐਪ ਉਹੀ ਇਲਾਕਾ OpenStreetMap ਦੀ ਖੋਜ ਸੇਵਾ overpass-api.de ਨੂੰ, ਜਾਂ overpass.private.coffee ਨੂੰ ਭੇਜਦੀ ਹੈ, ਜੋ ਇੱਕ ਭਾਈਚਾਰਕ ਕਾਪੀ ਹੈ ਅਤੇ ਜਿਸ ਨੂੰ OpenStreetMap ਨਹੀਂ ਚਲਾਉਂਦਾ।',
    hi: 'ऐप आपकी लगभग लोकेशन केवल तब पढ़ता है जब आप अपने पास के गुरुद्वारे माँगते हैं और इसकी अनुमति देते हैं। यह उसे लगभग 1 किलोमीटर तक गोल करके वह इलाक़ा हमारे सर्वर को भेजता है, जो OpenStreetMap से पूछता है और केवल वही रखता है जो नक़्शा उस इलाक़े के लिए बताता है, यह कभी नहीं कि किसने पूछा। अगर हमारा सर्वर जवाब न दे, तो ऐप वही इलाक़ा OpenStreetMap की खोज सेवा overpass-api.de को, या overpass.private.coffee को भेजता है, जो एक सामुदायिक कॉपी है और जिसे OpenStreetMap नहीं चलाता।',
  },
  'If you type a town that the app does not know, its name is sent to our server, which asks OpenStreetMap’s place search, nominatim.openstreetmap.org. If our server does not answer, the app asks that search itself. Our server may keep where a town is, never who asked, and your own location is not saved.': {
    pa: 'ਜੇ ਤੁਸੀਂ ਕੋਈ ਅਜਿਹਾ ਸ਼ਹਿਰ ਲਿਖਦੇ ਹੋ ਜੋ ਐਪ ਨੂੰ ਪਤਾ ਨਹੀਂ, ਤਾਂ ਉਸ ਦਾ ਨਾਮ ਸਾਡੇ ਸਰਵਰ ਨੂੰ ਭੇਜਿਆ ਜਾਂਦਾ ਹੈ, ਜੋ OpenStreetMap ਦੀ ਥਾਵਾਂ ਦੀ ਖੋਜ nominatim.openstreetmap.org ਤੋਂ ਪੁੱਛਦਾ ਹੈ। ਜੇ ਸਾਡਾ ਸਰਵਰ ਜਵਾਬ ਨਾ ਦੇਵੇ, ਤਾਂ ਐਪ ਆਪ ਉਸ ਖੋਜ ਤੋਂ ਪੁੱਛਦੀ ਹੈ। ਸਾਡਾ ਸਰਵਰ ਇਹ ਰੱਖ ਸਕਦਾ ਹੈ ਕਿ ਕੋਈ ਸ਼ਹਿਰ ਕਿੱਥੇ ਹੈ, ਇਹ ਕਦੇ ਨਹੀਂ ਕਿ ਕਿਸ ਨੇ ਪੁੱਛਿਆ, ਅਤੇ ਤੁਹਾਡੀ ਆਪਣੀ ਥਾਂ ਸੰਭਾਲੀ ਨਹੀਂ ਜਾਂਦੀ।',
    hi: 'अगर आप कोई ऐसा शहर लिखते हैं जो ऐप को पता नहीं, तो उसका नाम हमारे सर्वर को भेजा जाता है, जो OpenStreetMap की जगहों की खोज nominatim.openstreetmap.org से पूछता है। अगर हमारा सर्वर जवाब न दे, तो ऐप ख़ुद उस खोज से पूछता है। हमारा सर्वर यह रख सकता है कि कोई शहर कहाँ है, यह कभी नहीं कि किसने पूछा, और आपकी अपनी लोकेशन सहेजी नहीं जाती।',
  },
  'When you open the Google map of a Gurdwara, a town or the area around you (rounded to about 1 km), Google receives that place and your IP address. If you ask it for directions, Google also receives the start you type, or your approximate place, rounded to about 1 km. The app says this before the first Google map, and Google handles it under its own privacy policy.': {
    pa: 'ਜਦੋਂ ਤੁਸੀਂ ਕਿਸੇ ਗੁਰਦੁਆਰੇ, ਸ਼ਹਿਰ ਜਾਂ ਆਪਣੇ ਆਲੇ-ਦੁਆਲੇ ਦੇ ਇਲਾਕੇ (ਲਗਭਗ 1 ਕਿਲੋਮੀਟਰ ਤੱਕ ਗੋਲ ਕੀਤਾ) ਦਾ Google ਨਕਸ਼ਾ ਖੋਲ੍ਹਦੇ ਹੋ, ਤਾਂ Google ਨੂੰ ਉਹ ਥਾਂ ਅਤੇ ਤੁਹਾਡਾ IP ਪਤਾ ਮਿਲਦਾ ਹੈ। ਜੇ ਤੁਸੀਂ ਉਸ ਤੋਂ ਰਸਤਾ ਪੁੱਛਦੇ ਹੋ, ਤਾਂ Google ਨੂੰ ਤੁਹਾਡੀ ਲਿਖੀ ਸ਼ੁਰੂ ਦੀ ਥਾਂ, ਜਾਂ ਤੁਹਾਡੀ ਲਗਭਗ ਥਾਂ, ਲਗਭਗ 1 ਕਿਲੋਮੀਟਰ ਤੱਕ ਗੋਲ ਕੀਤੀ, ਵੀ ਮਿਲਦੀ ਹੈ। ਐਪ ਇਹ ਪਹਿਲੇ Google ਨਕਸ਼ੇ ਤੋਂ ਪਹਿਲਾਂ ਦੱਸਦੀ ਹੈ, ਅਤੇ Google ਇਸ ਨੂੰ ਆਪਣੀ ਪਰਦੇਦਾਰੀ ਨੀਤੀ ਅਨੁਸਾਰ ਵਰਤਦਾ ਹੈ।',
    hi: 'जब आप किसी गुरुद्वारे, शहर या अपने आसपास के इलाक़े (लगभग 1 किलोमीटर तक गोल किया हुआ) का Google नक़्शा खोलते हैं, तो Google को वह जगह और आपका IP पता मिलता है। अगर आप उससे रास्ता पूछते हैं, तो Google को आपकी लिखी शुरुआत की जगह, या आपकी लगभग जगह, लगभग 1 किलोमीटर तक गोल की हुई, भी मिलती है। ऐप यह पहले Google नक़्शे से पहले बताता है, और Google इसे अपनी निजता नीति के अनुसार इस्तेमाल करता है।',
  },
  'Only when you ask for Gurdwaras near you, and allow it, the app reads your approximate location. It rounds it to about 1 km and sends that area to the OpenStreetMap search service at overpass-api.de. If that does not answer, the same search goes to overpass.private.coffee, a community copy that OpenStreetMap does not run.': {
    pa: 'ਐਪ ਤੁਹਾਡੀ ਲਗਭਗ ਥਾਂ (ਲੋਕੇਸ਼ਨ) ਸਿਰਫ਼ ਉਦੋਂ ਪੜ੍ਹਦੀ ਹੈ ਜਦੋਂ ਤੁਸੀਂ ਆਪਣੇ ਨੇੜੇ ਦੇ ਗੁਰਦੁਆਰੇ ਮੰਗਦੇ ਹੋ ਅਤੇ ਇਸ ਦੀ ਇਜਾਜ਼ਤ ਦਿੰਦੇ ਹੋ। ਇਹ ਉਸ ਨੂੰ ਲਗਭਗ 1 ਕਿਲੋਮੀਟਰ ਤੱਕ ਗੋਲ ਕਰ ਕੇ ਉਹ ਇਲਾਕਾ OpenStreetMap ਦੀ ਖੋਜ ਸੇਵਾ overpass-api.de ਨੂੰ ਭੇਜਦੀ ਹੈ। ਜੇ ਉੱਥੋਂ ਜਵਾਬ ਨਾ ਆਵੇ, ਤਾਂ ਉਹੀ ਖੋਜ overpass.private.coffee ਨੂੰ ਜਾਂਦੀ ਹੈ, ਜੋ ਇੱਕ ਭਾਈਚਾਰਕ ਕਾਪੀ ਹੈ ਅਤੇ ਜਿਸ ਨੂੰ OpenStreetMap ਨਹੀਂ ਚਲਾਉਂਦਾ।',
    hi: 'ऐप आपकी लगभग लोकेशन केवल तब पढ़ता है जब आप अपने पास के गुरुद्वारे माँगते हैं और इसकी अनुमति देते हैं। यह उसे लगभग 1 किलोमीटर तक गोल करके वह इलाक़ा OpenStreetMap की खोज सेवा overpass-api.de को भेजता है। अगर वहाँ से जवाब न आए, तो वही खोज overpass.private.coffee को जाती है, जो एक सामुदायिक कॉपी है और जिसे OpenStreetMap नहीं चलाता।',
  },
  'If you type a town instead, its name is sent to OpenStreetMap’s place search, nominatim.openstreetmap.org. Your location is not saved and is never sent to our server.': {
    pa: 'ਜੇ ਤੁਸੀਂ ਇਸ ਦੇ ਬਦਲੇ ਕਿਸੇ ਸ਼ਹਿਰ ਦਾ ਨਾਮ ਲਿਖਦੇ ਹੋ, ਤਾਂ ਉਹ ਨਾਮ OpenStreetMap ਦੀ ਥਾਵਾਂ ਦੀ ਖੋਜ nominatim.openstreetmap.org ਨੂੰ ਭੇਜਿਆ ਜਾਂਦਾ ਹੈ। ਤੁਹਾਡੀ ਥਾਂ ਸੰਭਾਲੀ ਨਹੀਂ ਜਾਂਦੀ ਅਤੇ ਸਾਡੇ ਸਰਵਰ ਨੂੰ ਕਦੇ ਨਹੀਂ ਭੇਜੀ ਜਾਂਦੀ।',
    hi: 'अगर आप इसके बदले किसी शहर का नाम लिखते हैं, तो वह नाम OpenStreetMap की जगहों की खोज nominatim.openstreetmap.org को भेजा जाता है। आपकी लोकेशन सहेजी नहीं जाती और हमारे सर्वर को कभी नहीं भेजी जाती।',
  },

  // Punjabi and Sikh Professionals
  'We ask for contact details only if you choose to post on Kirat or list yourself in Professionals, because people use them to reach you.': {
    pa: 'ਅਸੀਂ ਸੰਪਰਕ ਵੇਰਵੇ ਸਿਰਫ਼ ਉਦੋਂ ਮੰਗਦੇ ਹਾਂ ਜਦੋਂ ਤੁਸੀਂ ਆਪਣੀ ਮਰਜ਼ੀ ਨਾਲ ਕਿਰਤ ਵਿੱਚ ਪੋਸਟ ਪਾਉਂਦੇ ਹੋ ਜਾਂ ਪੇਸ਼ੇਵਰਾਂ ਵਿੱਚ ਆਪਣਾ ਨਾਂ ਦਰਜ ਕਰਦੇ ਹੋ, ਕਿਉਂਕਿ ਲੋਕ ਇਨ੍ਹਾਂ ਰਾਹੀਂ ਤੁਹਾਡੇ ਨਾਲ ਸੰਪਰਕ ਕਰਦੇ ਹਨ।',
    hi: 'हम संपर्क विवरण केवल तब माँगते हैं जब आप अपनी मर्ज़ी से किरत में पोस्ट डालते हैं या पेशेवरों में अपना नाम दर्ज करते हैं, क्योंकि लोग इन्हीं से आपसे संपर्क करते हैं।',
  },
  'We ask for contact details only if you choose to list yourself in Professionals, because people use them to reach you.': {
    pa: 'ਅਸੀਂ ਸੰਪਰਕ ਵੇਰਵੇ ਸਿਰਫ਼ ਉਦੋਂ ਮੰਗਦੇ ਹਾਂ ਜਦੋਂ ਤੁਸੀਂ ਆਪਣੀ ਮਰਜ਼ੀ ਨਾਲ ਪੇਸ਼ੇਵਰਾਂ ਵਿੱਚ ਆਪਣਾ ਨਾਂ ਦਰਜ ਕਰਦੇ ਹੋ, ਕਿਉਂਕਿ ਲੋਕ ਇਨ੍ਹਾਂ ਰਾਹੀਂ ਤੁਹਾਡੇ ਨਾਲ ਸੰਪਰਕ ਕਰਦੇ ਹਨ।',
    hi: 'हम संपर्क विवरण केवल तब माँगते हैं जब आप अपनी मर्ज़ी से पेशेवरों में अपना नाम दर्ज करते हैं, क्योंकि लोग इन्हीं से आपसे संपर्क करते हैं।',
  },
  'Punjabi and Sikh Professionals': { pa: 'ਪੰਜਾਬੀ ਅਤੇ ਸਿੱਖ ਪੇਸ਼ੇਵਰ', hi: 'पंजाबी और सिख पेशेवर' },
  'If you list yourself, your name, profession, city, years of experience, languages, phone number and registration number are sent to our server. We look at each entry first. Once it is approved, anyone using the app can see it, and can ask for its phone number, as you agree on the form. The registration number is only for us to check and is never shown.': {
    pa: 'ਜੇ ਤੁਸੀਂ ਆਪਣਾ ਨਾਂ ਦਰਜ ਕਰਦੇ ਹੋ, ਤਾਂ ਤੁਹਾਡਾ ਨਾਂ, ਪੇਸ਼ਾ, ਸ਼ਹਿਰ, ਤਜਰਬੇ ਦੇ ਸਾਲ, ਭਾਸ਼ਾਵਾਂ, ਫ਼ੋਨ ਨੰਬਰ ਅਤੇ ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਨੰਬਰ ਸਾਡੇ ਸਰਵਰ ਨੂੰ ਭੇਜੇ ਜਾਂਦੇ ਹਨ। ਅਸੀਂ ਪਹਿਲਾਂ ਹਰ ਨਾਂ ਵੇਖਦੇ ਹਾਂ। ਮਨਜ਼ੂਰ ਹੋਣ ਤੋਂ ਬਾਅਦ, ਐਪ ਵਰਤਣ ਵਾਲਾ ਹਰ ਕੋਈ ਇਸ ਨੂੰ ਵੇਖ ਸਕਦਾ ਹੈ, ਅਤੇ ਇਸ ਦਾ ਫ਼ੋਨ ਨੰਬਰ ਮੰਗ ਸਕਦਾ ਹੈ, ਜਿਵੇਂ ਤੁਸੀਂ ਫ਼ਾਰਮ ਉੱਤੇ ਸਹਿਮਤੀ ਦਿੰਦੇ ਹੋ। ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਨੰਬਰ ਸਿਰਫ਼ ਸਾਡੀ ਜਾਂਚ ਲਈ ਹੈ ਅਤੇ ਕਦੇ ਨਹੀਂ ਦਿਖਾਇਆ ਜਾਂਦਾ।',
    hi: 'अगर आप अपना नाम दर्ज करते हैं, तो आपका नाम, पेशा, शहर, अनुभव के साल, भाषाएँ, फ़ोन नंबर और रजिस्ट्रेशन नंबर हमारे सर्वर को भेजे जाते हैं। हम पहले हर नाम देखते हैं। मंज़ूर होने के बाद, ऐप इस्तेमाल करने वाला हर कोई उसे देख सकता है, और उसका फ़ोन नंबर माँग सकता है, जैसी सहमति आप फ़ॉर्म पर देते हैं। रजिस्ट्रेशन नंबर केवल हमारी जाँच के लिए है और कभी नहीं दिखाया जाता।',
  },
  'An entry stays until you, or we, delete it. One that is not approved is deleted 30 days later.': { pa: 'ਦਰਜ ਕੀਤਾ ਨਾਂ ਉਦੋਂ ਤੱਕ ਰਹਿੰਦਾ ਹੈ ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ ਜਾਂ ਅਸੀਂ ਇਸ ਨੂੰ ਮਿਟਾ ਨਹੀਂ ਦਿੰਦੇ। ਜਿਹੜਾ ਮਨਜ਼ੂਰ ਨਹੀਂ ਹੁੰਦਾ, ਉਹ 30 ਦਿਨਾਂ ਬਾਅਦ ਮਿਟਾ ਦਿੱਤਾ ਜਾਂਦਾ ਹੈ।', hi: 'दर्ज नाम तब तक रहता है जब तक आप या हम उसे मिटा नहीं देते। जो मंज़ूर नहीं होता, वह 30 दिन बाद मिटा दिया जाता है।' },
  'You can change or remove your entry at any time in My entry, on the device that sent it. A changed entry is checked again, and is hidden until then.': { pa: 'ਤੁਸੀਂ “ਮੇਰਾ ਨਾਂ” ਵਿੱਚ, ਉਸ ਡਿਵਾਈਸ ਉੱਤੇ ਜਿਸ ਤੋਂ ਭੇਜਿਆ ਸੀ, ਕਿਸੇ ਵੀ ਵੇਲੇ ਆਪਣੀ ਜਾਣਕਾਰੀ ਬਦਲ ਜਾਂ ਹਟਾ ਸਕਦੇ ਹੋ। ਬਦਲੀ ਹੋਈ ਜਾਣਕਾਰੀ ਮੁੜ ਜਾਂਚੀ ਜਾਂਦੀ ਹੈ, ਅਤੇ ਉਦੋਂ ਤੱਕ ਲੁਕੀ ਰਹਿੰਦੀ ਹੈ।', hi: 'आप “मेरा नाम” में, उस डिवाइस पर जिससे भेजा था, कभी भी अपनी जानकारी बदल या हटा सकते हैं। बदली हुई जानकारी फिर से जाँची जाती है, और तब तक छिपी रहती है।' },
  'From another device, ask us with Send feedback in the app.': { pa: 'ਕਿਸੇ ਹੋਰ ਡਿਵਾਈਸ ਤੋਂ, ਐਪ ਵਿੱਚ “ਸੁਝਾਅ ਭੇਜੋ” ਰਾਹੀਂ ਸਾਨੂੰ ਕਹੋ।', hi: 'किसी और डिवाइस से, ऐप में “सुझाव भेजें” से हमें कहें।' },
  'the entry you sent to Professionals from this device, with the key that lets you change or remove it': { pa: 'ਇਸ ਡਿਵਾਈਸ ਤੋਂ ਪੇਸ਼ੇਵਰਾਂ ਵਿੱਚ ਭੇਜਿਆ ਤੁਹਾਡਾ ਨਾਂ, ਅਤੇ ਉਹ ਕੁੰਜੀ ਜਿਸ ਨਾਲ ਤੁਸੀਂ ਇਸ ਨੂੰ ਬਦਲ ਜਾਂ ਹਟਾ ਸਕਦੇ ਹੋ', hi: 'इस डिवाइस से पेशेवरों में भेजा गया आपका नाम, और वह कुंजी जिससे आप उसे बदल या हटा सकते हैं' },

  // Kirat posts
  'Kirat posts': { pa: 'ਕਿਰਤ ਦੀਆਂ ਪੋਸਟਾਂ', hi: 'किरत की पोस्ट' },
  'If you post on Kirat, your words, town, photos and the contact details you type are sent to our server. We check each post first. Once it is approved, anyone using Kirat can see it, with your contact details, as you agree on the form. An Ardas request holds no contact details, and can have no name.': {
    pa: 'ਜੇ ਤੁਸੀਂ ਕਿਰਤ ਵਿੱਚ ਪੋਸਟ ਪਾਉਂਦੇ ਹੋ, ਤਾਂ ਤੁਹਾਡੀ ਲਿਖਤ, ਸ਼ਹਿਰ, ਤਸਵੀਰਾਂ ਅਤੇ ਤੁਹਾਡੇ ਲਿਖੇ ਸੰਪਰਕ ਵੇਰਵੇ ਸਾਡੇ ਸਰਵਰ ਨੂੰ ਭੇਜੇ ਜਾਂਦੇ ਹਨ। ਅਸੀਂ ਪਹਿਲਾਂ ਹਰ ਪੋਸਟ ਜਾਂਚਦੇ ਹਾਂ। ਮਨਜ਼ੂਰ ਹੋਣ ਤੋਂ ਬਾਅਦ, ਕਿਰਤ ਵਰਤਣ ਵਾਲਾ ਹਰ ਕੋਈ ਇਸ ਨੂੰ ਤੁਹਾਡੇ ਸੰਪਰਕ ਵੇਰਵਿਆਂ ਸਮੇਤ ਵੇਖ ਸਕਦਾ ਹੈ, ਜਿਵੇਂ ਤੁਸੀਂ ਫ਼ਾਰਮ ਉੱਤੇ ਸਹਿਮਤੀ ਦਿੰਦੇ ਹੋ। ਅਰਦਾਸ ਦੀ ਬੇਨਤੀ ਵਿੱਚ ਕੋਈ ਸੰਪਰਕ ਵੇਰਵਾ ਨਹੀਂ ਹੁੰਦਾ, ਅਤੇ ਇਹ ਨਾਮ ਤੋਂ ਬਿਨਾਂ ਵੀ ਹੋ ਸਕਦੀ ਹੈ।',
    hi: 'अगर आप किरत में पोस्ट डालते हैं, तो आपकी लिखी बात, शहर, तस्वीरें और आपके लिखे संपर्क विवरण हमारे सर्वर को भेजे जाते हैं। हम पहले हर पोस्ट जाँचते हैं। मंज़ूर होने के बाद, किरत इस्तेमाल करने वाला हर कोई उसे आपके संपर्क विवरण सहित देख सकता है, जैसी सहमति आप फ़ॉर्म पर देते हैं। अरदास की विनती में कोई संपर्क विवरण नहीं होता, और वह बिना नाम के भी हो सकती है।',
  },
  'Where a photo was taken is removed from it. Job, seva and Ardas posts end 45 days after approval, and a satsang ends after its date. An ended post, or one that was not approved, is deleted 30 days later. Other posts stay until they are deleted. You can delete your own post at any time in My posts, on the device that sent it. If you report a post, only the reason and your note are kept.': {
    pa: 'ਤਸਵੀਰ ਕਿੱਥੇ ਖਿੱਚੀ ਗਈ ਸੀ, ਇਹ ਜਾਣਕਾਰੀ ਉਸ ਵਿੱਚੋਂ ਹਟਾ ਦਿੱਤੀ ਜਾਂਦੀ ਹੈ। ਨੌਕਰੀ, ਸੇਵਾ ਅਤੇ ਅਰਦਾਸ ਦੀਆਂ ਪੋਸਟਾਂ ਮਨਜ਼ੂਰੀ ਤੋਂ 45 ਦਿਨ ਬਾਅਦ ਖ਼ਤਮ ਹੋ ਜਾਂਦੀਆਂ ਹਨ, ਅਤੇ ਸਤਸੰਗ ਦੀ ਪੋਸਟ ਉਸ ਦੀ ਤਾਰੀਖ਼ ਲੰਘਣ ਤੋਂ ਬਾਅਦ। ਜਿਹੜੀ ਪੋਸਟ ਖ਼ਤਮ ਹੋ ਗਈ ਹੋਵੇ, ਜਾਂ ਮਨਜ਼ੂਰ ਨਾ ਹੋਈ ਹੋਵੇ, ਉਹ ਉਸ ਤੋਂ 30 ਦਿਨ ਬਾਅਦ ਮਿਟਾ ਦਿੱਤੀ ਜਾਂਦੀ ਹੈ। ਬਾਕੀ ਪੋਸਟਾਂ ਮਿਟਾਏ ਜਾਣ ਤੱਕ ਰਹਿੰਦੀਆਂ ਹਨ। ਤੁਸੀਂ ਆਪਣੀ ਪੋਸਟ ਕਿਸੇ ਵੀ ਵੇਲੇ "ਮੇਰੀਆਂ ਪੋਸਟਾਂ" ਵਿੱਚ, ਉਸੇ ਡਿਵਾਈਸ ਤੋਂ ਮਿਟਾ ਸਕਦੇ ਹੋ ਜਿਸ ਤੋਂ ਭੇਜੀ ਸੀ। ਜੇ ਤੁਸੀਂ ਕਿਸੇ ਪੋਸਟ ਦੀ ਰਿਪੋਰਟ ਕਰਦੇ ਹੋ, ਤਾਂ ਸਿਰਫ਼ ਕਾਰਨ ਅਤੇ ਤੁਹਾਡਾ ਨੋਟ ਰੱਖਿਆ ਜਾਂਦਾ ਹੈ।',
    hi: 'तस्वीर कहाँ खींची गई थी, यह जानकारी उसमें से हटा दी जाती है। नौकरी, सेवा और अरदास की पोस्ट मंज़ूरी के 45 दिन बाद समाप्त हो जाती हैं, और सत्संग की पोस्ट उसकी तारीख़ बीतने के बाद। जो पोस्ट समाप्त हो गई हो, या मंज़ूर न हुई हो, वह उसके 30 दिन बाद मिटा दी जाती है। बाकी पोस्ट मिटाए जाने तक रहती हैं। आप अपनी पोस्ट किसी भी समय "मेरी पोस्ट" में, उसी डिवाइस से मिटा सकते हैं जिससे भेजी थी। अगर आप किसी पोस्ट की रिपोर्ट करते हैं, तो केवल कारण और आपका नोट रखा जाता है।',
  },

  // When something does not play
  'When something does not play': { pa: 'ਜਦੋਂ ਕੋਈ ਚੀਜ਼ ਨਾ ਚੱਲੇ', hi: 'जब कोई चीज़ न चले' },
  'If a radio station or a recording from one of the app’s lists fails to play, the app tells our server which one it was and a word for why, for example “timeout”. Nothing about you or your device is in the report. Only a count, the times and those words are kept, so that broken links can be mended.': {
    pa: 'ਜੇ ਕੋਈ ਰੇਡੀਓ ਸਟੇਸ਼ਨ ਜਾਂ ਐਪ ਦੀ ਕਿਸੇ ਸੂਚੀ ਦੀ ਰਿਕਾਰਡਿੰਗ ਨਾ ਚੱਲੇ, ਤਾਂ ਐਪ ਸਾਡੇ ਸਰਵਰ ਨੂੰ ਦੱਸਦੀ ਹੈ ਕਿ ਉਹ ਕਿਹੜੀ ਸੀ, ਅਤੇ ਇੱਕ ਸ਼ਬਦ ਵਿੱਚ ਕਾਰਨ, ਜਿਵੇਂ “timeout”। ਇਸ ਰਿਪੋਰਟ ਵਿੱਚ ਤੁਹਾਡੇ ਜਾਂ ਤੁਹਾਡੇ ਡਿਵਾਈਸ ਬਾਰੇ ਕੁਝ ਨਹੀਂ ਹੁੰਦਾ। ਸਿਰਫ਼ ਗਿਣਤੀ, ਸਮੇਂ ਅਤੇ ਉਹ ਸ਼ਬਦ ਰੱਖੇ ਜਾਂਦੇ ਹਨ, ਤਾਂ ਜੋ ਖ਼ਰਾਬ ਲਿੰਕ ਠੀਕ ਕੀਤੇ ਜਾ ਸਕਣ।',
    hi: 'अगर कोई रेडियो स्टेशन या ऐप की किसी सूची की रिकॉर्डिंग न चले, तो ऐप हमारे सर्वर को बताता है कि वह कौन सी थी, और एक शब्द में कारण, जैसे “timeout”। इस रिपोर्ट में आपके या आपके डिवाइस के बारे में कुछ नहीं होता। केवल गिनती, समय और वे शब्द रखे जाते हैं, ताकि ख़राब लिंक ठीक किए जा सकें।',
  },

  // Recording letters with a recorder code
  'Recording letters with a recorder code': { pa: 'ਰਿਕਾਰਡਰ ਕੋਡ ਨਾਲ ਅੱਖਰ ਰਿਕਾਰਡ ਕਰਨਾ', hi: 'रिकॉर्डर कोड से अक्षर रिकॉर्ड करना' },
  'A few people are given a code to help record the sounds of Gurmukhi. If you enter such a code, agree, and send a recording, it goes to our server and is played to learners in the app with the name given with your code. You can take your own recording out in the app until it is approved; after that, only if your code lets you publish. The sound file itself may stay on our server. Without a code, nothing you record is sent.': {
    pa: 'ਗੁਰਮੁਖੀ ਦੀਆਂ ਧੁਨੀਆਂ ਰਿਕਾਰਡ ਕਰਨ ਵਿੱਚ ਮਦਦ ਲਈ ਕੁਝ ਲੋਕਾਂ ਨੂੰ ਇੱਕ ਕੋਡ ਦਿੱਤਾ ਜਾਂਦਾ ਹੈ। ਜੇ ਤੁਸੀਂ ਅਜਿਹਾ ਕੋਡ ਭਰਦੇ ਹੋ, ਸਹਿਮਤੀ ਦਿੰਦੇ ਹੋ, ਅਤੇ ਰਿਕਾਰਡਿੰਗ ਭੇਜਦੇ ਹੋ, ਤਾਂ ਉਹ ਸਾਡੇ ਸਰਵਰ ਨੂੰ ਜਾਂਦੀ ਹੈ ਅਤੇ ਐਪ ਵਿੱਚ ਸਿੱਖਣ ਵਾਲਿਆਂ ਨੂੰ ਉਸ ਨਾਮ ਨਾਲ ਸੁਣਾਈ ਜਾਂਦੀ ਹੈ ਜੋ ਤੁਹਾਡੇ ਕੋਡ ਨਾਲ ਦਿੱਤਾ ਗਿਆ ਹੈ। ਮਨਜ਼ੂਰ ਹੋਣ ਤੱਕ ਤੁਸੀਂ ਆਪਣੀ ਰਿਕਾਰਡਿੰਗ ਐਪ ਵਿੱਚੋਂ ਹਟਾ ਸਕਦੇ ਹੋ; ਉਸ ਤੋਂ ਬਾਅਦ, ਸਿਰਫ਼ ਤਾਂ ਜੇ ਤੁਹਾਡਾ ਕੋਡ ਤੁਹਾਨੂੰ ਪ੍ਰਕਾਸ਼ਿਤ ਕਰਨ ਦਿੰਦਾ ਹੈ। ਆਵਾਜ਼ ਦੀ ਫ਼ਾਈਲ ਆਪ ਸਾਡੇ ਸਰਵਰ ਉੱਤੇ ਰਹਿ ਸਕਦੀ ਹੈ। ਕੋਡ ਤੋਂ ਬਿਨਾਂ, ਤੁਹਾਡਾ ਰਿਕਾਰਡ ਕੀਤਾ ਕੁਝ ਵੀ ਨਹੀਂ ਭੇਜਿਆ ਜਾਂਦਾ।',
    hi: 'गुरमुखी की ध्वनियाँ रिकॉर्ड करने में मदद के लिए कुछ लोगों को एक कोड दिया जाता है। अगर आप ऐसा कोड भरते हैं, सहमति देते हैं, और रिकॉर्डिंग भेजते हैं, तो वह हमारे सर्वर को जाती है और ऐप में सीखने वालों को उस नाम के साथ सुनाई जाती है जो आपके कोड के साथ दिया गया है। मंज़ूर होने तक आप अपनी रिकॉर्डिंग ऐप में से हटा सकते हैं; उसके बाद, केवल तब जब आपका कोड आपको प्रकाशित करने देता है। आवाज़ की फ़ाइल ख़ुद हमारे सर्वर पर रह सकती है। कोड के बिना, आपका रिकॉर्ड किया कुछ भी नहीं भेजा जाता।',
  },

  // Saving your progress online
  'Saving your progress online': { pa: 'ਆਪਣੀ ਤਰੱਕੀ ਆਨਲਾਈਨ ਸੰਭਾਲਣਾ', hi: 'अपनी प्रगति ऑनलाइन सहेजना' },
  'If you make an account, our server keeps the username you choose, your password and recovery code (only in a scrambled form that cannot be read back), and your progress in Learn.': {
    pa: 'ਜੇ ਤੁਸੀਂ ਖਾਤਾ ਬਣਾਉਂਦੇ ਹੋ, ਤਾਂ ਸਾਡਾ ਸਰਵਰ ਤੁਹਾਡਾ ਚੁਣਿਆ ਯੂਜ਼ਰਨੇਮ, ਤੁਹਾਡਾ ਪਾਸਵਰਡ ਅਤੇ ਰਿਕਵਰੀ ਕੋਡ (ਸਿਰਫ਼ ਅਜਿਹੇ ਬਦਲੇ ਹੋਏ ਰੂਪ ਵਿੱਚ ਜੋ ਵਾਪਸ ਪੜ੍ਹਿਆ ਨਹੀਂ ਜਾ ਸਕਦਾ), ਅਤੇ "ਸਿੱਖੋ" ਵਿੱਚ ਤੁਹਾਡੀ ਤਰੱਕੀ ਰੱਖਦਾ ਹੈ।',
    hi: 'अगर आप खाता बनाते हैं, तो हमारा सर्वर आपका चुना यूज़रनेम, आपका पासवर्ड और रिकवरी कोड (केवल ऐसे बदले हुए रूप में जो वापस पढ़ा नहीं जा सकता), और "सीखें" में आपकी प्रगति रखता है।',
  },
  'It also keeps your own affirmation lists.': { pa: 'ਇਹ ਸਕਾਰਾਤਮਕ ਕਥਨਾਂ ਦੀਆਂ ਤੁਹਾਡੀਆਂ ਆਪਣੀਆਂ ਸੂਚੀਆਂ ਵੀ ਰੱਖਦਾ ਹੈ।', hi: 'यह सकारात्मक कथनों की आपकी अपनी सूचियाँ भी रखता है।' },
  'It also keeps your Saved items and your Simran count for each day.': {
    pa: 'ਇਹ ਤੁਹਾਡੀਆਂ ਸੰਭਾਲੀਆਂ ਚੀਜ਼ਾਂ ਅਤੇ ਹਰ ਦਿਨ ਦੀ ਤੁਹਾਡੀ ਸਿਮਰਨ ਦੀ ਗਿਣਤੀ ਵੀ ਰੱਖਦਾ ਹੈ।',
    hi: 'यह आपकी सहेजी चीज़ें और हर दिन की आपकी सिमरन की गिनती भी रखता है।',
  },
  'We send no emails, even if your username is an email address.': {
    pa: 'ਅਸੀਂ ਕੋਈ ਈਮੇਲ ਨਹੀਂ ਭੇਜਦੇ, ਭਾਵੇਂ ਤੁਹਾਡਾ ਯੂਜ਼ਰਨੇਮ ਕੋਈ ਈਮੇਲ ਪਤਾ ਹੋਵੇ।',
    hi: 'हम कोई ईमेल नहीं भेजते, भले ही आपका यूज़रनेम कोई ईमेल पता हो।',
  },
  'If you sign in with Google or Apple, we keep only an account number made for this app, never your name, email or photo.': {
    pa: 'ਜੇ ਤੁਸੀਂ Google ਜਾਂ Apple ਨਾਲ ਸਾਈਨ ਇਨ ਕਰਦੇ ਹੋ, ਤਾਂ ਅਸੀਂ ਸਿਰਫ਼ ਇਸ ਐਪ ਲਈ ਬਣਿਆ ਇੱਕ ਖਾਤਾ ਨੰਬਰ ਰੱਖਦੇ ਹਾਂ, ਤੁਹਾਡਾ ਨਾਮ, ਈਮੇਲ ਜਾਂ ਫ਼ੋਟੋ ਕਦੇ ਨਹੀਂ।',
    hi: 'अगर आप Google या Apple से साइन इन करते हैं, तो हम केवल इस ऐप के लिए बना एक खाता नंबर रखते हैं, आपका नाम, ईमेल या फ़ोटो कभी नहीं।',
  },
  'You can download everything kept for you, or delete the account and all of it, on the same screen.': {
    pa: 'ਤੁਹਾਡੇ ਲਈ ਰੱਖਿਆ ਸਭ ਕੁਝ ਤੁਸੀਂ ਉਸੇ ਸਕਰੀਨ ਤੋਂ ਡਾਊਨਲੋਡ ਕਰ ਸਕਦੇ ਹੋ, ਜਾਂ ਖਾਤਾ ਅਤੇ ਉਹ ਸਭ ਕੁਝ ਮਿਟਾ ਸਕਦੇ ਹੋ।',
    hi: 'आपके लिए रखा सब कुछ आप उसी स्क्रीन से डाउनलोड कर सकते हैं, या खाता और वह सब कुछ मिटा सकते हैं।',
  },

  // Seva and streak
  'Seva and streak': { pa: 'ਸੇਵਾ ਅਤੇ ਲੜੀ', hi: 'सेवा और सिलसिला' },
  'Your diary of paath and simran stays on your device while you are signed out. Signed in, it is kept with your account. Other people see it only if you join the board: then they see the nickname you pick, your country if you add one, your points and your streak. You can leave the board at any time, and your entry is hidden at once.': {
    pa: 'ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ ਸਾਈਨ ਇਨ ਨਹੀਂ ਹੋ, ਪਾਠ ਅਤੇ ਸਿਮਰਨ ਦੀ ਤੁਹਾਡੀ ਡਾਇਰੀ ਤੁਹਾਡੇ ਡਿਵਾਈਸ ਵਿੱਚ ਰਹਿੰਦੀ ਹੈ। ਸਾਈਨ ਇਨ ਹੋਣ ਤੇ, ਇਹ ਤੁਹਾਡੇ ਖਾਤੇ ਨਾਲ ਰੱਖੀ ਜਾਂਦੀ ਹੈ। ਹੋਰ ਲੋਕ ਇਸ ਨੂੰ ਸਿਰਫ਼ ਉਦੋਂ ਵੇਖਦੇ ਹਨ ਜਦੋਂ ਤੁਸੀਂ ਸੰਗਤ ਸੂਚੀ ਵਿੱਚ ਸ਼ਾਮਲ ਹੁੰਦੇ ਹੋ: ਤਦ ਉਹ ਤੁਹਾਡਾ ਚੁਣਿਆ ਉਪਨਾਮ, ਜੇ ਤੁਸੀਂ ਪਾਇਆ ਹੈ ਤਾਂ ਤੁਹਾਡਾ ਦੇਸ਼, ਤੁਹਾਡੇ ਅੰਕ ਅਤੇ ਤੁਹਾਡੀ ਲੜੀ (ਲਗਾਤਾਰ ਦਿਨ) ਵੇਖਦੇ ਹਨ। ਤੁਸੀਂ ਕਿਸੇ ਵੀ ਵੇਲੇ ਸੰਗਤ ਸੂਚੀ ਛੱਡ ਸਕਦੇ ਹੋ, ਅਤੇ ਤੁਹਾਡੀ ਕਤਾਰ ਉਸੇ ਵੇਲੇ ਲੁਕਾ ਦਿੱਤੀ ਜਾਂਦੀ ਹੈ।',
    hi: 'जब तक आप साइन इन नहीं हैं, पाठ और सिमरन की आपकी डायरी आपके डिवाइस में रहती है। साइन इन होने पर, यह आपके खाते के साथ रखी जाती है। दूसरे लोग इसे केवल तब देखते हैं जब आप संगत सूची में शामिल होते हैं: तब वे आपका चुना उपनाम, अगर आपने डाला है तो आपका देश, आपके अंक और आपका सिलसिला (लगातार दिन) देखते हैं। आप किसी भी समय संगत सूची छोड़ सकते हैं, और आपकी पंक्ति उसी समय छिपा दी जाती है।',
  },

  // Send feedback
  'Send feedback': { pa: 'ਸੁਝਾਅ ਭੇਜੋ', hi: 'सुझाव भेजें' },
  'Your message, its subject, a name or contact if you add one, the screen you came from, the app version and the language are sent to our server and read there. They are kept until they are deleted.': {
    pa: 'ਤੁਹਾਡਾ ਸੁਨੇਹਾ, ਉਸ ਦਾ ਵਿਸ਼ਾ, ਜੇ ਤੁਸੀਂ ਲਿਖੋ ਤਾਂ ਨਾਮ ਜਾਂ ਸੰਪਰਕ, ਜਿਸ ਸਕਰੀਨ ਤੋਂ ਤੁਸੀਂ ਆਏ, ਐਪ ਦਾ ਵਰਜਨ ਅਤੇ ਭਾਸ਼ਾ ਸਾਡੇ ਸਰਵਰ ਨੂੰ ਭੇਜੇ ਜਾਂਦੇ ਹਨ ਅਤੇ ਉੱਥੇ ਪੜ੍ਹੇ ਜਾਂਦੇ ਹਨ। ਇਹ ਮਿਟਾਏ ਜਾਣ ਤੱਕ ਰੱਖੇ ਜਾਂਦੇ ਹਨ।',
    hi: 'आपका संदेश, उसका विषय, अगर आप लिखें तो नाम या संपर्क, जिस स्क्रीन से आप आए, ऐप का वर्शन और भाषा हमारे सर्वर को भेजे जाते हैं और वहाँ पढ़े जाते हैं। ये मिटाए जाने तक रखे जाते हैं।',
  },

  // Ask Sangat Saathi
  'Ask Sangat Saathi': { pa: 'ਸੰਗਤ ਸਾਥੀ ਨੂੰ ਪੁੱਛੋ', hi: 'संगत साथी से पूछें' },
  'The answer to your question is found on your device, in the pages of this app. The question is not sent to us and not kept. If you press Speak, the voice typing of your phone or browser (often Google’s) hears you and gives the app only your words; its maker’s own privacy policy covers that.': {
    pa: 'ਤੁਹਾਡੇ ਸਵਾਲ ਦਾ ਜਵਾਬ ਤੁਹਾਡੇ ਡਿਵਾਈਸ ਉੱਤੇ ਹੀ, ਇਸ ਐਪ ਦੇ ਪੰਨਿਆਂ ਵਿੱਚੋਂ ਲੱਭਿਆ ਜਾਂਦਾ ਹੈ। ਸਵਾਲ ਸਾਨੂੰ ਨਹੀਂ ਭੇਜਿਆ ਜਾਂਦਾ ਅਤੇ ਰੱਖਿਆ ਨਹੀਂ ਜਾਂਦਾ। ਜੇ ਤੁਸੀਂ ਬੋਲਣਾ ਦਬਾਉਂਦੇ ਹੋ, ਤਾਂ ਤੁਹਾਡੇ ਫ਼ੋਨ ਜਾਂ ਬ੍ਰਾਊਜ਼ਰ ਦੀ ਬੋਲ ਕੇ ਲਿਖਣ ਦੀ ਸਹੂਲਤ (ਅਕਸਰ Google ਦੀ) ਤੁਹਾਨੂੰ ਸੁਣਦੀ ਹੈ ਅਤੇ ਐਪ ਨੂੰ ਸਿਰਫ਼ ਤੁਹਾਡੇ ਸ਼ਬਦ ਦਿੰਦੀ ਹੈ; ਉਸ ਉੱਤੇ ਉਸ ਨੂੰ ਬਣਾਉਣ ਵਾਲੇ ਦੀ ਆਪਣੀ ਪਰਦੇਦਾਰੀ ਨੀਤੀ ਲਾਗੂ ਹੁੰਦੀ ਹੈ।',
    hi: 'आपके प्रश्न का उत्तर आपके डिवाइस पर ही, इस ऐप के पन्नों में से खोजा जाता है। प्रश्न हमें नहीं भेजा जाता और रखा नहीं जाता। अगर आप बोलना दबाते हैं, तो आपके फ़ोन या ब्राउज़र की बोलकर लिखने की सुविधा (अक्सर Google की) आपको सुनती है और ऐप को केवल आपके शब्द देती है; उस पर उसे बनाने वाले की अपनी गोपनीयता नीति लागू होती है।',
  },
  'Your question goes to our server, which looks for sources, in BaniDB too, and sends the question with them to Anthropic’s Claude, an AI service, to write the answer. We do not keep questions. If you mark an answer as wrong, that question, the answer and the names of its sources are kept in our feedback inbox so that it can be put right.': {
    pa: 'ਤੁਹਾਡਾ ਸਵਾਲ ਸਾਡੇ ਸਰਵਰ ਨੂੰ ਜਾਂਦਾ ਹੈ, ਜੋ ਸਰੋਤ ਲੱਭਦਾ ਹੈ, BaniDB ਵਿੱਚ ਵੀ, ਅਤੇ ਜਵਾਬ ਲਿਖਣ ਲਈ ਸਵਾਲ ਨੂੰ ਉਨ੍ਹਾਂ ਸਰੋਤਾਂ ਸਮੇਤ Anthropic ਦੇ Claude ਨੂੰ ਭੇਜਦਾ ਹੈ, ਜੋ ਇੱਕ AI ਸੇਵਾ ਹੈ। ਅਸੀਂ ਸਵਾਲ ਨਹੀਂ ਰੱਖਦੇ। ਜੇ ਤੁਸੀਂ ਕਿਸੇ ਜਵਾਬ ਨੂੰ ਗਲਤ ਦੱਸਦੇ ਹੋ, ਤਾਂ ਉਹ ਸਵਾਲ, ਉਹ ਜਵਾਬ ਅਤੇ ਉਸ ਦੇ ਸਰੋਤਾਂ ਦੇ ਨਾਮ ਸਾਡੇ ਸੁਝਾਵਾਂ ਦੇ ਇਨਬਾਕਸ ਵਿੱਚ ਰੱਖੇ ਜਾਂਦੇ ਹਨ, ਤਾਂ ਜੋ ਉਸ ਨੂੰ ਠੀਕ ਕੀਤਾ ਜਾ ਸਕੇ।',
    hi: 'आपका सवाल हमारे सर्वर को जाता है, जो स्रोत खोजता है, BaniDB में भी, और जवाब लिखने के लिए सवाल को उन स्रोतों सहित Anthropic के Claude को भेजता है, जो एक AI सेवा है। हम सवाल नहीं रखते। अगर आप किसी जवाब को गलत बताते हैं, तो वह सवाल, वह जवाब और उसके स्रोतों के नाम हमारे सुझावों के इनबॉक्स में रखे जाते हैं, ताकि उसे ठीक किया जा सके।',
  },

  // News and Hukamnama alerts
  'News and Hukamnama alerts': { pa: 'ਖ਼ਬਰਾਂ ਅਤੇ ਹੁਕਮਨਾਮੇ ਦੀਆਂ ਸੂਚਨਾਵਾਂ', hi: 'समाचार और हुकमनामा की सूचनाएँ' },
  'If you ask to be told of new stories or of the day’s Hukamnama, our server keeps an anonymous address for your device or browser, what you chose (the papers, and what you hide on the News page), your time zone, your language, and up to where you have been told, so that nothing comes twice. All of it is deleted when you turn the alerts off.': {
    pa: 'ਜੇ ਤੁਸੀਂ ਨਵੀਆਂ ਖ਼ਬਰਾਂ ਜਾਂ ਦਿਨ ਦੇ ਹੁਕਮਨਾਮੇ ਦੀ ਸੂਚਨਾ ਮੰਗਦੇ ਹੋ, ਤਾਂ ਸਾਡਾ ਸਰਵਰ ਤੁਹਾਡੇ ਡਿਵਾਈਸ ਜਾਂ ਬ੍ਰਾਊਜ਼ਰ ਦਾ ਇੱਕ ਬਿਨਾਂ ਨਾਮ ਦਾ ਪਤਾ, ਤੁਹਾਡੀ ਚੋਣ (ਅਖ਼ਬਾਰ, ਅਤੇ ਜੋ ਤੁਸੀਂ ਖ਼ਬਰਾਂ ਦੇ ਪੰਨੇ ਤੇ ਲੁਕਾਉਂਦੇ ਹੋ), ਤੁਹਾਡਾ ਸਮਾਂ ਖੇਤਰ, ਤੁਹਾਡੀ ਭਾਸ਼ਾ, ਅਤੇ ਤੁਹਾਨੂੰ ਕਿੱਥੋਂ ਤੱਕ ਦੱਸਿਆ ਜਾ ਚੁੱਕਾ ਹੈ ਰੱਖਦਾ ਹੈ, ਤਾਂ ਜੋ ਕੁਝ ਵੀ ਦੋ ਵਾਰ ਨਾ ਆਵੇ। ਸੂਚਨਾਵਾਂ ਬੰਦ ਕਰਨ ਤੇ ਇਹ ਸਭ ਮਿਟਾ ਦਿੱਤਾ ਜਾਂਦਾ ਹੈ।',
    hi: 'अगर आप नई ख़बरों या दिन के हुकमनामे की सूचना माँगते हैं, तो हमारा सर्वर आपके डिवाइस या ब्राउज़र का एक बिना नाम का पता, आपका चुनाव (अख़बार, और जो आप समाचार पेज पर छिपाते हैं), आपका समय क्षेत्र, आपकी भाषा, और आपको कहाँ तक बताया जा चुका है रखता है, ताकि कुछ भी दो बार न आए। सूचनाएँ बंद करने पर यह सब मिटा दिया जाता है।',
  },
  'On their way they pass through the notification service of your browser (Google, Mozilla, Microsoft or Apple), which cannot read them, or in the phone app through Expo and then Google or Apple.': {
    pa: 'ਰਸਤੇ ਵਿੱਚ ਇਹ ਤੁਹਾਡੇ ਬ੍ਰਾਊਜ਼ਰ ਦੀ ਸੂਚਨਾ ਸੇਵਾ (Google, Mozilla, Microsoft ਜਾਂ Apple) ਵਿੱਚੋਂ ਲੰਘਦੀਆਂ ਹਨ, ਜੋ ਇਨ੍ਹਾਂ ਨੂੰ ਪੜ੍ਹ ਨਹੀਂ ਸਕਦੀ, ਜਾਂ ਫ਼ੋਨ ਐਪ ਵਿੱਚ Expo ਅਤੇ ਫਿਰ Google ਜਾਂ Apple ਵਿੱਚੋਂ।',
    hi: 'रास्ते में ये आपके ब्राउज़र की सूचना सेवा (Google, Mozilla, Microsoft या Apple) से गुज़रती हैं, जो इन्हें पढ़ नहीं सकती, या फ़ोन ऐप में Expo और फिर Google या Apple से।',
  },
  // Send to TV
  'Send to TV': { pa: 'ਟੀਵੀ ਤੇ ਭੇਜੋ', hi: 'टीवी पर भेजें' },
  'If you send an affirmation list to your TV, a copy of its name and lines is kept on our server under the code your TV shows. Nothing links it to you. It is deleted 30 days after its last change.': {
    pa: 'ਜੇ ਤੁਸੀਂ ਸਕਾਰਾਤਮਕ ਕਥਨਾਂ ਦੀ ਕੋਈ ਸੂਚੀ ਆਪਣੇ ਟੀਵੀ ਤੇ ਭੇਜਦੇ ਹੋ, ਤਾਂ ਉਸ ਦੇ ਨਾਮ ਅਤੇ ਸਤਰਾਂ ਦੀ ਕਾਪੀ ਸਾਡੇ ਸਰਵਰ ਉੱਤੇ ਉਸ ਕੋਡ ਹੇਠ ਰੱਖੀ ਜਾਂਦੀ ਹੈ ਜੋ ਤੁਹਾਡਾ ਟੀਵੀ ਦਿਖਾਉਂਦਾ ਹੈ। ਕੋਈ ਵੀ ਚੀਜ਼ ਇਸ ਨੂੰ ਤੁਹਾਡੇ ਨਾਲ ਨਹੀਂ ਜੋੜਦੀ। ਇਹ ਆਪਣੀ ਆਖ਼ਰੀ ਤਬਦੀਲੀ ਤੋਂ 30 ਦਿਨ ਬਾਅਦ ਮਿਟਾ ਦਿੱਤੀ ਜਾਂਦੀ ਹੈ।',
    hi: 'अगर आप सकारात्मक कथनों की कोई सूची अपने टीवी पर भेजते हैं, तो उसके नाम और पंक्तियों की कॉपी हमारे सर्वर पर उस कोड के नीचे रखी जाती है जो आपका टीवी दिखाता है। कोई भी चीज़ इसे आपसे नहीं जोड़ती। यह अपने आख़िरी बदलाव के 30 दिन बाद मिटा दी जाती है।',
  },

  // Reminders
  'Reminders': { pa: 'ਯਾਦ-ਦਹਾਨੀਆਂ', hi: 'रिमाइंडर' },
  'In the phone app, reminders and alarms are set on your device and do not come from a server.': {
    pa: 'ਫ਼ੋਨ ਵਾਲੀ ਐਪ ਵਿੱਚ, ਯਾਦ-ਦਹਾਨੀਆਂ ਅਤੇ ਅਲਾਰਮ ਤੁਹਾਡੇ ਡਿਵਾਈਸ ਵਿੱਚ ਹੀ ਲਗਾਏ ਜਾਂਦੇ ਹਨ ਅਤੇ ਕਿਸੇ ਸਰਵਰ ਤੋਂ ਨਹੀਂ ਆਉਂਦੇ।',
    hi: 'फ़ोन वाले ऐप में, रिमाइंडर और अलार्म आपके डिवाइस में ही लगाए जाते हैं और किसी सर्वर से नहीं आते।',
  },
  'On the website, calendar reminders are sent by our server at their time, so it keeps an anonymous address for your browser, with the time and words of each reminder, until you remove them.': {
    pa: 'ਵੈੱਬਸਾਈਟ ਉੱਤੇ, ਕੈਲੰਡਰ ਦੀਆਂ ਯਾਦ-ਦਹਾਨੀਆਂ ਸਾਡਾ ਸਰਵਰ ਉਨ੍ਹਾਂ ਦੇ ਸਮੇਂ ਤੇ ਭੇਜਦਾ ਹੈ, ਇਸ ਲਈ ਇਹ ਤੁਹਾਡੇ ਬ੍ਰਾਊਜ਼ਰ ਦਾ ਇੱਕ ਗੁਮਨਾਮ ਪਤਾ, ਹਰ ਯਾਦ-ਦਹਾਨੀ ਦੇ ਸਮੇਂ ਅਤੇ ਸ਼ਬਦਾਂ ਸਮੇਤ, ਉਦੋਂ ਤੱਕ ਰੱਖਦਾ ਹੈ ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ ਉਨ੍ਹਾਂ ਨੂੰ ਹਟਾ ਨਹੀਂ ਦਿੰਦੇ।',
    hi: 'वेबसाइट पर, कैलेंडर के रिमाइंडर हमारा सर्वर उनके समय पर भेजता है, इसलिए यह आपके ब्राउज़र का एक गुमनाम पता, हर रिमाइंडर के समय और शब्दों सहित, तब तक रखता है जब तक आप उन्हें हटा नहीं देते।',
  },

  // What the app asks your phone for
  'What the app asks your phone for': { pa: 'ਐਪ ਤੁਹਾਡੇ ਫ਼ੋਨ ਤੋਂ ਕੀ ਮੰਗਦੀ ਹੈ', hi: 'ऐप आपके फ़ोन से क्या माँगता है' },
  'You can say no to any of these. The rest of the app keeps working.': {
    pa: 'ਤੁਸੀਂ ਇਨ੍ਹਾਂ ਵਿੱਚੋਂ ਕਿਸੇ ਲਈ ਵੀ ਨਾਂਹ ਕਰ ਸਕਦੇ ਹੋ। ਬਾਕੀ ਐਪ ਚੱਲਦੀ ਰਹਿੰਦੀ ਹੈ।',
    hi: 'आप इनमें से किसी के लिए भी मना कर सकते हैं। बाकी ऐप चलता रहता है।',
  },
  'Approximate location: only to find Gurdwaras near you, or the way to one, when you ask.': {
    pa: 'ਲਗਭਗ ਥਾਂ (ਲੋਕੇਸ਼ਨ): ਸਿਰਫ਼ ਤੁਹਾਡੇ ਨੇੜੇ ਦੇ ਗੁਰਦੁਆਰੇ, ਜਾਂ ਕਿਸੇ ਗੁਰਦੁਆਰੇ ਦਾ ਰਸਤਾ ਲੱਭਣ ਲਈ, ਜਦੋਂ ਤੁਸੀਂ ਕਹੋ।',
    hi: 'लगभग लोकेशन: केवल आपके पास के गुरुद्वारे, या किसी गुरुद्वारे का रास्ता खोजने के लिए, जब आप कहें।',
  },
  'Notifications and alarms: for the reminders and alerts you set.': {
    pa: 'ਸੂਚਨਾਵਾਂ ਅਤੇ ਅਲਾਰਮ: ਤੁਹਾਡੀਆਂ ਲਗਾਈਆਂ ਯਾਦ-ਦਹਾਨੀਆਂ ਅਤੇ ਤੁਹਾਡੀਆਂ ਮੰਗੀਆਂ ਸੂਚਨਾਵਾਂ ਲਈ।',
    hi: 'सूचनाएँ और अलार्म: आपके लगाए रिमाइंडर और आपकी माँगी सूचनाओं के लिए।',
  },
  'Microphone: only when you choose something that listens or records, such as Sing Kirtan or Learn. What it hears stays on your device, unless you send a recording with a recorder code.': {
    pa: 'ਮਾਈਕ੍ਰੋਫ਼ੋਨ: ਸਿਰਫ਼ ਉਦੋਂ ਜਦੋਂ ਤੁਸੀਂ ਕੋਈ ਅਜਿਹੀ ਚੀਜ਼ ਚੁਣਦੇ ਹੋ ਜੋ ਸੁਣਦੀ ਜਾਂ ਰਿਕਾਰਡ ਕਰਦੀ ਹੈ, ਜਿਵੇਂ "ਕੀਰਤਨ ਗਾਓ" ਜਾਂ "ਸਿੱਖੋ"। ਜੋ ਇਹ ਸੁਣਦਾ ਹੈ, ਉਹ ਤੁਹਾਡੇ ਡਿਵਾਈਸ ਵਿੱਚ ਰਹਿੰਦਾ ਹੈ, ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ ਰਿਕਾਰਡਰ ਕੋਡ ਨਾਲ ਕੋਈ ਰਿਕਾਰਡਿੰਗ ਨਹੀਂ ਭੇਜਦੇ।',
    hi: 'माइक्रोफ़ोन: केवल तब जब आप कोई ऐसी चीज़ चुनते हैं जो सुनती या रिकॉर्ड करती है, जैसे "कीर्तन गाएँ" या "सीखें"। जो यह सुनता है, वह आपके डिवाइस में रहता है, जब तक आप रिकॉर्डर कोड से कोई रिकॉर्डिंग नहीं भेजते।',
  },
  'Photos: only the ones you choose, for a Kirat post or your family tree.': {
    pa: 'ਤਸਵੀਰਾਂ: ਸਿਰਫ਼ ਉਹ ਜੋ ਤੁਸੀਂ ਚੁਣਦੇ ਹੋ, ਕਿਰਤ ਦੀ ਪੋਸਟ ਜਾਂ ਤੁਹਾਡੇ ਪਰਿਵਾਰ ਦੇ ਰੁੱਖ ਲਈ।',
    hi: 'तस्वीरें: केवल वे जो आप चुनते हैं, किरत की पोस्ट या आपके परिवार के वृक्ष के लिए।',
  },
  'Photos: only the ones you choose, for a Kirat post.': {
    pa: 'ਤਸਵੀਰਾਂ: ਸਿਰਫ਼ ਉਹ ਜੋ ਤੁਸੀਂ ਚੁਣਦੇ ਹੋ, ਕਿਰਤ ਦੀ ਪੋਸਟ ਲਈ।',
    hi: 'तस्वीरें: केवल वे जो आप चुनते हैं, किरत की पोस्ट के लिए।',
  },
  'Photos: only the ones you choose, for your family tree.': {
    pa: 'ਤਸਵੀਰਾਂ: ਸਿਰਫ਼ ਉਹ ਜੋ ਤੁਸੀਂ ਚੁਣਦੇ ਹੋ, ਤੁਹਾਡੇ ਪਰਿਵਾਰ ਦੇ ਰੁੱਖ ਲਈ।',
    hi: 'तस्वीरें: केवल वे जो आप चुनते हैं, आपके परिवार के वृक्ष के लिए।',
  },
  'Showing over other apps (Android): only if you switch on affirmations over other apps.': {
    pa: 'ਹੋਰ ਐਪਾਂ ਦੇ ਉੱਪਰ ਦਿਖਾਉਣਾ (Android): ਸਿਰਫ਼ ਤਾਂ ਜੇ ਤੁਸੀਂ ਹੋਰ ਐਪਾਂ ਦੇ ਉੱਪਰ ਸਕਾਰਾਤਮਕ ਕਥਨ ਚਾਲੂ ਕਰਦੇ ਹੋ।',
    hi: 'दूसरे ऐप के ऊपर दिखाना (Android): केवल तब जब आप दूसरे ऐप के ऊपर सकारात्मक कथन चालू करते हैं।',
  },

  // Children, Security
  'Children': { pa: 'ਬੱਚੇ', hi: 'बच्चे' },
  'The app has no advertising and no chat, and we do not knowingly collect personal information from children.': {
    pa: 'ਐਪ ਵਿੱਚ ਨਾ ਇਸ਼ਤਿਹਾਰ ਹਨ ਅਤੇ ਨਾ ਚੈਟ, ਅਤੇ ਅਸੀਂ ਜਾਣ-ਬੁੱਝ ਕੇ ਬੱਚਿਆਂ ਤੋਂ ਨਿੱਜੀ ਜਾਣਕਾਰੀ ਇਕੱਠੀ ਨਹੀਂ ਕਰਦੇ।',
    hi: 'ऐप में न विज्ञापन हैं और न चैट, और हम जान-बूझकर बच्चों से निजी जानकारी इकट्ठा नहीं करते।',
  },
  'Security': { pa: 'ਸੁਰੱਖਿਆ', hi: 'सुरक्षा' },
  'The app connects only over secure (https) addresses. What stays on your device is kept in the app’s own storage.': {
    pa: 'ਐਪ ਸਿਰਫ਼ ਸੁਰੱਖਿਅਤ (https) ਪਤਿਆਂ ਰਾਹੀਂ ਜੁੜਦੀ ਹੈ। ਜੋ ਤੁਹਾਡੇ ਡਿਵਾਈਸ ਵਿੱਚ ਰਹਿੰਦਾ ਹੈ, ਉਹ ਐਪ ਦੀ ਆਪਣੀ ਸਟੋਰੇਜ ਵਿੱਚ ਰੱਖਿਆ ਜਾਂਦਾ ਹੈ।',
    hi: 'ऐप केवल सुरक्षित (https) पतों से जुड़ता है। जो आपके डिवाइस में रहता है, वह ऐप की अपनी स्टोरेज में रखा जाता है।',
  },

  // Your choices
  'Your choices': { pa: 'ਤੁਹਾਡੀਆਂ ਚੋਣਾਂ', hi: 'आपके विकल्प' },
  'Clear the app’s storage, or uninstall it, to remove everything kept on your device.': {
    pa: 'ਆਪਣੇ ਡਿਵਾਈਸ ਵਿੱਚ ਰੱਖਿਆ ਸਭ ਕੁਝ ਮਿਟਾਉਣ ਲਈ, ਐਪ ਦੀ ਸਟੋਰੇਜ ਸਾਫ਼ ਕਰੋ ਜਾਂ ਐਪ ਨੂੰ ਹਟਾ ਦਿਓ।',
    hi: 'अपने डिवाइस में रखा सब कुछ मिटाने के लिए, ऐप की स्टोरेज साफ़ करें या ऐप को हटा दें।',
  },
  'You can delete an account on its own screen, and a Kirat post in My posts.': {
    pa: 'ਤੁਸੀਂ ਖਾਤਾ ਉਸ ਦੀ ਆਪਣੀ ਸਕਰੀਨ ਉੱਤੇ, ਅਤੇ ਕਿਰਤ ਦੀ ਪੋਸਟ "ਮੇਰੀਆਂ ਪੋਸਟਾਂ" ਵਿੱਚ ਮਿਟਾ ਸਕਦੇ ਹੋ।',
    hi: 'आप खाता उसकी अपनी स्क्रीन पर, और किरत की पोस्ट "मेरी पोस्ट" में मिटा सकते हैं।',
  },
  'You can delete an account on its own screen.': { pa: 'ਤੁਸੀਂ ਖਾਤਾ ਉਸ ਦੀ ਆਪਣੀ ਸਕਰੀਨ ਉੱਤੇ ਮਿਟਾ ਸਕਦੇ ਹੋ।', hi: 'आप खाता उसकी अपनी स्क्रीन पर मिटा सकते हैं।' },
  'You can delete a Kirat post in My posts.': { pa: 'ਤੁਸੀਂ ਕਿਰਤ ਦੀ ਪੋਸਟ "ਮੇਰੀਆਂ ਪੋਸਟਾਂ" ਵਿੱਚ ਮਿਟਾ ਸਕਦੇ ਹੋ।', hi: 'आप किरत की पोस्ट "मेरी पोस्ट" में मिटा सकते हैं।' },
  'When we delete something you sent us, a copy can stay on our server for up to 24 hours, so that a mistake can be put right. Then it is gone. When you delete it yourself, no copy is kept.': {
    pa: 'ਜਦੋਂ ਅਸੀਂ ਤੁਹਾਡੀ ਭੇਜੀ ਕੋਈ ਚੀਜ਼ ਮਿਟਾਉਂਦੇ ਹਾਂ, ਤਾਂ ਉਸ ਦੀ ਕਾਪੀ ਵੱਧ ਤੋਂ ਵੱਧ 24 ਘੰਟੇ ਸਾਡੇ ਸਰਵਰ ਉੱਤੇ ਰਹਿ ਸਕਦੀ ਹੈ, ਤਾਂ ਜੋ ਕੋਈ ਗਲਤੀ ਠੀਕ ਕੀਤੀ ਜਾ ਸਕੇ। ਫਿਰ ਉਹ ਖ਼ਤਮ ਹੋ ਜਾਂਦੀ ਹੈ। ਜਦੋਂ ਤੁਸੀਂ ਆਪ ਮਿਟਾਉਂਦੇ ਹੋ, ਤਾਂ ਕੋਈ ਕਾਪੀ ਨਹੀਂ ਰੱਖੀ ਜਾਂਦੀ।',
    hi: 'जब हम आपकी भेजी कोई चीज़ मिटाते हैं, तो उसकी कॉपी ज़्यादा से ज़्यादा 24 घंटे हमारे सर्वर पर रह सकती है, ताकि कोई गलती ठीक की जा सके। फिर वह ख़त्म हो जाती है। जब आप ख़ुद मिटाते हैं, तो कोई कॉपी नहीं रखी जाती।',
  },
  'To ask about your information, or to have something you sent us deleted, write to {email}.': {
    pa: 'ਆਪਣੀ ਜਾਣਕਾਰੀ ਬਾਰੇ ਪੁੱਛਣ ਲਈ, ਜਾਂ ਸਾਨੂੰ ਭੇਜੀ ਕੋਈ ਚੀਜ਼ ਮਿਟਵਾਉਣ ਲਈ, {email} ਤੇ ਲਿਖੋ।',
    hi: 'अपनी जानकारी के बारे में पूछने के लिए, या हमें भेजी कोई चीज़ मिटवाने के लिए, {email} पर लिखें।',
  },
  'To ask about your information, or to have something you sent us deleted, use Send feedback in the app.': {
    pa: 'ਆਪਣੀ ਜਾਣਕਾਰੀ ਬਾਰੇ ਪੁੱਛਣ ਲਈ, ਜਾਂ ਸਾਨੂੰ ਭੇਜੀ ਕੋਈ ਚੀਜ਼ ਮਿਟਵਾਉਣ ਲਈ, ਐਪ ਵਿੱਚ "ਸੁਝਾਅ ਭੇਜੋ" ਵਰਤੋ।',
    hi: 'अपनी जानकारी के बारे में पूछने के लिए, या हमें भेजी कोई चीज़ मिटवाने के लिए, ऐप में "सुझाव भेजें" इस्तेमाल करें।',
  },
  'We answer within {days} days.': { pa: 'ਅਸੀਂ {days} ਦਿਨਾਂ ਦੇ ਅੰਦਰ ਜਵਾਬ ਦਿੰਦੇ ਹਾਂ।', hi: 'हम {days} दिनों के अंदर जवाब देते हैं।' },

  'Changes to this policy': { pa: 'ਇਸ ਨੀਤੀ ਵਿੱਚ ਤਬਦੀਲੀਆਂ', hi: 'इस नीति में बदलाव' },
  'If the app starts to handle information in another way, this page changes with it.': {
    pa: 'ਜੇ ਐਪ ਜਾਣਕਾਰੀ ਨੂੰ ਕਿਸੇ ਹੋਰ ਤਰੀਕੇ ਨਾਲ ਵਰਤਣ ਲੱਗੇ, ਤਾਂ ਇਹ ਪੰਨਾ ਵੀ ਨਾਲ ਹੀ ਬਦਲਦਾ ਹੈ।',
    hi: 'अगर ऐप जानकारी को किसी और तरीके से इस्तेमाल करने लगे, तो यह पन्ना भी साथ ही बदलता है।',
  },
  'Contact': { pa: 'ਸੰਪਰਕ', hi: 'संपर्क' },
};

/** The sentence `en` of the policy in `lang`, with its {holes} filled. A sentence with no Punjabi or Hindi stays English
 *  (policy.test.mjs lets none through). */
export function policyLine(lang: Lang, en: string, values?: Record<string, string>): string {
  const line = sayWord(lang, en, (l, s) => (Object.hasOwn(POLICY_TEXT, s) ? POLICY_TEXT[s][l as 'pa' | 'hi'] : s));
  return values ? line.replace(/\{(\w+)\}/g, (hole, k) => values[k] ?? hole) : line;
}

/** The lines the page itself puts above a translation: what it is, which text counts, and the button to the other one. */
export const DRAFT_NOTE = {
  pa: {
    note: 'ਇਹ ਅਨੁਵਾਦ ਅਜੇ ਖਰੜਾ ਹੈ ਅਤੇ ਇਸ ਦੀ ਜਾਂਚ ਬਾਕੀ ਹੈ। ਜਾਂਚ ਹੋਣ ਤੱਕ ਅੰਗਰੇਜ਼ੀ ਲਿਖਤ ਹੀ ਮੰਨੀ ਜਾਵੇਗੀ।',
    readEnglish: 'ਇਹ ਪੰਨਾ ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ ਪੜ੍ਹੋ',
    readBack: 'ਇਹ ਪੰਨਾ ਪੰਜਾਬੀ ਵਿੱਚ ਪੜ੍ਹੋ',
  },
  hi: {
    note: 'यह अनुवाद अभी मसौदा है और इसकी जाँच बाकी है। जाँच होने तक अंग्रेज़ी पाठ ही माना जाएगा।',
    readEnglish: 'यह पन्ना अंग्रेज़ी में पढ़ें',
    readBack: 'यह पन्ना हिंदी में पढ़ें',
  },
};
