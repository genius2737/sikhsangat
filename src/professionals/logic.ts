// Punjabi and Sikh Professionals (feat_professionals): the words in Punjabi, English and Hindi, and the rules the form checks
// before it sends. The server checks everything again (backend/professionals.js). No Punjabi or Hindi line was read by a native
// reader yet: every one is a draft (docs/PROFESSIONALS.md).
import { NAME, type L3, type Lang } from './name.ts';
import { asciiDigits } from '../../backend/keyboard.js';
export type { L3, Lang };
export type Profession = { id: string; en: string; pa: string; hi: string };
export type Person = { id: string; name: string; profession: string; city: string; experience: number; languages: string[]; phone?: string };
export type City = { name: string; count: number };

export const WORDS: Record<string, L3> = {
  ...NAME,
  intro: { en: 'Find an advocate, a doctor, an accountant and others in your city.', pa: 'ਆਪਣੇ ਸ਼ਹਿਰ ਵਿੱਚ ਵਕੀਲ, ਡਾਕਟਰ, ਅਕਾਊਂਟੈਂਟ ਅਤੇ ਹੋਰ ਲੱਭੋ।', hi: 'अपने शहर में वकील, डॉक्टर, अकाउंटेंट और दूसरे लोग खोजें।' },
  check: { en: 'We look at every name before it shows here, but we do not check their work or papers. Please ask them for their registration.', pa: 'ਇੱਥੇ ਦਿਖਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਅਸੀਂ ਹਰ ਨਾਂ ਵੇਖਦੇ ਹਾਂ, ਪਰ ਉਨ੍ਹਾਂ ਦੇ ਕੰਮ ਜਾਂ ਕਾਗਜ਼ਾਂ ਦੀ ਪੜਤਾਲ ਨਹੀਂ ਕਰਦੇ। ਕਿਰਪਾ ਕਰਕੇ ਉਨ੍ਹਾਂ ਤੋਂ ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਪੁੱਛ ਲਵੋ।', hi: 'यहाँ दिखाने से पहले हम हर नाम देखते हैं, पर उनके काम या कागज़ों की जाँच नहीं करते। कृपया उनसे रजिस्ट्रेशन पूछ लें।' },
  search: { en: 'Search by name, city or profession', pa: 'ਨਾਂ, ਸ਼ਹਿਰ ਜਾਂ ਪੇਸ਼ੇ ਨਾਲ ਲੱਭੋ', hi: 'नाम, शहर या पेशे से खोजें' },
  anyProfession: { en: 'All professions', pa: 'ਸਾਰੇ ਪੇਸ਼ੇ', hi: 'सभी पेशे' },
  anyCity: { en: 'All cities', pa: 'ਸਾਰੇ ਸ਼ਹਿਰ', hi: 'सभी शहर' },
  city: { en: 'City', pa: 'ਸ਼ਹਿਰ', hi: 'शहर' },
  profession: { en: 'Profession', pa: 'ਪੇਸ਼ਾ', hi: 'पेशा' },
  none: { en: 'Nobody is listed here yet.', pa: 'ਇੱਥੇ ਅਜੇ ਕੋਈ ਨਹੀਂ ਹੈ।', hi: 'यहाँ अभी कोई नहीं है।' },
  noneFound: { en: 'Nobody matches. Try other words, or choose all professions and all cities.', pa: 'ਕੋਈ ਨਹੀਂ ਮਿਲਿਆ। ਹੋਰ ਸ਼ਬਦ ਲਿਖੋ, ਜਾਂ ਸਾਰੇ ਪੇਸ਼ੇ ਅਤੇ ਸਾਰੇ ਸ਼ਹਿਰ ਚੁਣੋ।', hi: 'कोई नहीं मिला। दूसरे शब्द लिखें, या सभी पेशे और सभी शहर चुनें।' },
  clear: { en: 'Clear the search', pa: 'ਖੋਜ ਸਾਫ਼ ਕਰੋ', hi: 'खोज साफ़ करें' },
  more: { en: 'Show more', pa: 'ਹੋਰ ਦਿਖਾਓ', hi: 'और दिखाएँ' },
  moreFailed: { en: 'More names could not be loaded. Check the internet and try again.', pa: 'ਹੋਰ ਨਾਂ ਲੋਡ ਨਹੀਂ ਹੋ ਸਕੇ। ਇੰਟਰਨੈੱਟ ਵੇਖੋ ਅਤੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।', hi: 'और नाम लोड नहीं हो सके। इंटरनेट देखें और फिर से कोशिश करें।' },
  failed: { en: 'The list could not be read. Check the internet and try again.', pa: 'ਸੂਚੀ ਪੜ੍ਹੀ ਨਹੀਂ ਜਾ ਸਕੀ। ਇੰਟਰਨੈੱਟ ਵੇਖੋ ਅਤੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।', hi: 'सूची पढ़ी नहीं जा सकी। इंटरनेट देखें और फिर से कोशिश करें।' },
  retry: { en: 'Try again', pa: 'ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ', hi: 'फिर से कोशिश करें' },
  oneYear: { en: 'year of experience', pa: 'ਸਾਲ ਦਾ ਤਜਰਬਾ', hi: 'साल का अनुभव' },
  years: { en: 'years of experience', pa: 'ਸਾਲ ਦਾ ਤਜਰਬਾ', hi: 'साल का अनुभव' },
  speaks: { en: 'Languages', pa: 'ਭਾਸ਼ਾਵਾਂ', hi: 'भाषाएँ' },
  copy: { en: 'Copy the number', pa: 'ਨੰਬਰ ਕਾਪੀ ਕਰੋ', hi: 'नंबर कॉपी करें' },
  copied: { en: 'Copied', pa: 'ਕਾਪੀ ਹੋ ਗਿਆ', hi: 'कॉपी हो गया' },
  showPhone: { en: 'Show phone number', pa: 'ਫ਼ੋਨ ਨੰਬਰ ਵੇਖੋ', hi: 'फ़ोन नंबर देखें' },
  phoneFailed: { en: 'The number could not be read. Check the internet and try again.', pa: 'ਨੰਬਰ ਪੜ੍ਹਿਆ ਨਹੀਂ ਜਾ ਸਕਿਆ। ਇੰਟਰਨੈੱਟ ਵੇਖੋ ਅਤੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।', hi: 'नंबर पढ़ा नहीं जा सका। इंटरनेट देखें और फिर से कोशिश करें।' },
  phoneGone: { en: 'This person is not in the list any more.', pa: 'ਇਹ ਨਾਂ ਹੁਣ ਸੂਚੀ ਵਿੱਚ ਨਹੀਂ ਹੈ।', hi: 'यह नाम अब सूची में नहीं है।' },
  later: { en: 'Too many tries just now. Please try again a little later.', pa: 'ਇਸ ਵੇਲੇ ਬਹੁਤ ਵਾਰ ਕੋਸ਼ਿਸ਼ ਹੋ ਗਈ। ਕਿਰਪਾ ਕਰਕੇ ਥੋੜ੍ਹੀ ਦੇਰ ਬਾਅਦ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।', hi: 'अभी बहुत बार कोशिश हो चुकी है। कृपया थोड़ी देर बाद फिर से कोशिश करें।' },
  copyFailed: { en: 'It could not be copied. You can select the number and copy it yourself.', pa: 'ਕਾਪੀ ਨਹੀਂ ਹੋ ਸਕਿਆ। ਤੁਸੀਂ ਨੰਬਰ ਚੁਣ ਕੇ ਆਪ ਕਾਪੀ ਕਰ ਸਕਦੇ ਹੋ।', hi: 'कॉपी नहीं हो सका। आप नंबर चुनकर खुद कॉपी कर सकते हैं।' },
  list: { en: 'Add my name', pa: 'ਆਪਣਾ ਨਾਂ ਦਰਜ ਕਰੋ', hi: 'अपना नाम दर्ज करें' },
  registerTitle: { en: 'Add my name', pa: 'ਆਪਣਾ ਨਾਂ ਦਰਜ ਕਰੋ', hi: 'अपना नाम दर्ज करें' },
  registerIntro: { en: 'Nothing is shown until we have looked at it. Your registration number is only for us to check and is never shown to anyone.', pa: 'ਸਾਡੇ ਵੇਖਣ ਤੋਂ ਪਹਿਲਾਂ ਕੁਝ ਵੀ ਨਹੀਂ ਦਿਖਾਇਆ ਜਾਂਦਾ। ਤੁਹਾਡਾ ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਨੰਬਰ ਸਿਰਫ਼ ਸਾਡੀ ਜਾਂਚ ਲਈ ਹੈ ਅਤੇ ਕਿਸੇ ਨੂੰ ਨਹੀਂ ਦਿਖਾਇਆ ਜਾਂਦਾ।', hi: 'हमारे देखने से पहले कुछ भी नहीं दिखाया जाता। आपका रजिस्ट्रेशन नंबर केवल हमारी जाँच के लिए है और किसी को नहीं दिखाया जाता।' },
  name: { en: 'Full name', pa: 'ਪੂਰਾ ਨਾਂ', hi: 'पूरा नाम' },
  experience: { en: 'Years of experience', pa: 'ਤਜਰਬੇ ਦੇ ਸਾਲ', hi: 'अनुभव के साल' },
  phone: { en: 'Phone number', pa: 'ਫ਼ੋਨ ਨੰਬਰ', hi: 'फ़ोन नंबर' },
  registration: { en: 'Registration number (bar council, medical council, ICAI and so on)', pa: 'ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਨੰਬਰ (ਬਾਰ ਕੌਂਸਲ, ਮੈਡੀਕਲ ਕੌਂਸਲ, ICAI ਆਦਿ)', hi: 'रजिस्ट्रेशन नंबर (बार काउंसिल, मेडिकल काउंसिल, ICAI आदि)' },
  consent: { en: 'I agree that my name, profession, city, experience, languages and phone number can be seen by everyone who opens this list.', pa: 'ਮੈਂ ਮੰਨਦਾ/ਮੰਨਦੀ ਹਾਂ ਕਿ ਮੇਰਾ ਨਾਂ, ਪੇਸ਼ਾ, ਸ਼ਹਿਰ, ਤਜਰਬਾ, ਭਾਸ਼ਾਵਾਂ ਅਤੇ ਫ਼ੋਨ ਨੰਬਰ ਸਭ ਨੂੰ ਦਿਖਾਏ ਜਾਣ।', hi: 'मैं मानता/मानती हूँ कि मेरा नाम, पेशा, शहर, अनुभव, भाषाएँ और फ़ोन नंबर सबको दिखाए जाएँ।' },
  send: { en: 'Send', pa: 'ਭੇਜੋ', hi: 'भेजें' },
  sending: { en: 'Sending', pa: 'ਭੇਜ ਰਹੇ ਹਾਂ', hi: 'भेज रहे हैं' },
  needPhone: { en: 'Enter a phone number with 7 to 15 digits (a + at the start is fine).', pa: '7 ਤੋਂ 15 ਅੰਕਾਂ ਦਾ ਫ਼ੋਨ ਨੰਬਰ ਲਿਖੋ (ਸ਼ੁਰੂ ਵਿੱਚ + ਠੀਕ ਹੈ)।', hi: '7 से 15 अंकों का फ़ोन नंबर लिखें (शुरू में + ठीक है)।' },
  needExperience: { en: 'Write the years of experience as a number from 0 to 70.', pa: 'ਤਜਰਬੇ ਦੇ ਸਾਲ 0 ਤੋਂ 70 ਤੱਕ ਅੰਕ ਵਿੱਚ ਲਿਖੋ।', hi: 'अनुभव के साल 0 से 70 तक अंक में लिखें।' },
  needConsent: { en: 'Please tick the box to agree that everyone can see these details.', pa: 'ਕਿਰਪਾ ਕਰਕੇ ਖ਼ਾਨੇ ਉੱਤੇ ਨਿਸ਼ਾਨ ਲਾਓ ਕਿ ਇਹ ਜਾਣਕਾਰੀ ਸਭ ਨੂੰ ਦਿਸ ਸਕਦੀ ਹੈ।', hi: 'कृपया खाने पर निशान लगाएँ कि यह जानकारी सबको दिख सकती है।' },
  already: { en: 'You are already in the list, or waiting to be checked. To change your entry, open My entry on the phone that sent it.', pa: 'ਤੁਹਾਡਾ ਨਾਂ ਪਹਿਲਾਂ ਹੀ ਸੂਚੀ ਵਿੱਚ ਹੈ ਜਾਂ ਜਾਂਚ ਦੀ ਉਡੀਕ ਵਿੱਚ ਹੈ। ਬਦਲਣ ਲਈ ਉਸ ਫ਼ੋਨ ਉੱਤੇ ਮੇਰਾ ਨਾਂ ਖੋਲ੍ਹੋ ਜਿਸ ਤੋਂ ਭੇਜਿਆ ਸੀ।', hi: 'आपका नाम पहले से सूची में है या जाँच की प्रतीक्षा में है। बदलने के लिए उस फ़ोन पर मेरा नाम खोलें जिससे भेजा था।' },
  busy: { en: 'Too many people are waiting to be checked. Please try again in a few days.', pa: 'ਬਹੁਤ ਸਾਰੇ ਨਾਂ ਜਾਂਚ ਦੀ ਉਡੀਕ ਵਿੱਚ ਹਨ। ਕਿਰਪਾ ਕਰਕੇ ਕੁਝ ਦਿਨਾਂ ਬਾਅਦ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।', hi: 'बहुत से नाम जाँच की प्रतीक्षा में हैं। कृपया कुछ दिनों बाद फिर से कोशिश करें।' },
  // My entry: what was sent from this phone (src/professionals/mine.ts)
  mine: { en: 'My entry', pa: 'ਮੇਰਾ ਨਾਂ', hi: 'मेरा नाम' },
  mineIntro: { en: 'What you sent from this phone. You can change it or remove it here. A changed entry is checked again, and is hidden until then.', pa: 'ਜੋ ਤੁਸੀਂ ਇਸ ਫ਼ੋਨ ਤੋਂ ਭੇਜਿਆ। ਤੁਸੀਂ ਇੱਥੇ ਇਸ ਨੂੰ ਬਦਲ ਜਾਂ ਹਟਾ ਸਕਦੇ ਹੋ। ਬਦਲੀ ਹੋਈ ਜਾਣਕਾਰੀ ਮੁੜ ਜਾਂਚੀ ਜਾਂਦੀ ਹੈ, ਅਤੇ ਉਦੋਂ ਤੱਕ ਲੁਕੀ ਰਹਿੰਦੀ ਹੈ।', hi: 'जो आपने इस फ़ोन से भेजा। आप यहाँ इसे बदल या हटा सकते हैं। बदली हुई जानकारी फिर से जाँची जाती है, और तब तक छिपी रहती है।' },
  mineEmpty: { en: 'You have not added your name from this phone.', pa: 'ਤੁਸੀਂ ਇਸ ਫ਼ੋਨ ਤੋਂ ਆਪਣਾ ਨਾਂ ਦਰਜ ਨਹੀਂ ਕੀਤਾ।', hi: 'आपने इस फ़ोन से अपना नाम दर्ज नहीं किया है।' },
  mineFailed: { en: 'Your entry could not be read. Check the internet and try again.', pa: 'ਤੁਹਾਡੀ ਜਾਣਕਾਰੀ ਪੜ੍ਹੀ ਨਹੀਂ ਜਾ ਸਕੀ। ਇੰਟਰਨੈੱਟ ਵੇਖੋ ਅਤੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।', hi: 'आपकी जानकारी पढ़ी नहीं जा सकी। इंटरनेट देखें और फिर से कोशिश करें।' },
  // While Send feedback is off (feat_feedback) the two lines below do not send anyone to it.
  mineKeyOnly: { en: 'You can change or remove your entry only from this phone. If you remove the app or clear its data, it can no longer be changed or removed from here.', pa: 'ਤੁਸੀਂ ਆਪਣੀ ਜਾਣਕਾਰੀ ਸਿਰਫ਼ ਇਸੇ ਫ਼ੋਨ ਤੋਂ ਬਦਲ ਜਾਂ ਹਟਾ ਸਕਦੇ ਹੋ। ਜੇ ਤੁਸੀਂ ਐਪ ਹਟਾ ਦਿਓ ਜਾਂ ਉਸ ਦਾ ਡਾਟਾ ਮਿਟਾ ਦਿਓ, ਤਾਂ ਇਹ ਇੱਥੋਂ ਬਦਲੀ ਜਾਂ ਹਟਾਈ ਨਹੀਂ ਜਾ ਸਕੇਗੀ।', hi: 'आप अपनी जानकारी केवल इसी फ़ोन से बदल या हटा सकते हैं। यदि आप ऐप हटा दें या उसका डेटा मिटा दें, तो यह यहाँ से बदली या हटाई नहीं जा सकेगी।' },
  keyLostOnly: { en: 'This phone could not remember that the entry is yours, so it cannot be changed or removed from here later.', pa: 'ਇਹ ਫ਼ੋਨ ਯਾਦ ਨਹੀਂ ਰੱਖ ਸਕਿਆ ਕਿ ਇਹ ਜਾਣਕਾਰੀ ਤੁਹਾਡੀ ਹੈ, ਇਸ ਲਈ ਬਾਅਦ ਵਿੱਚ ਇਸ ਨੂੰ ਇੱਥੋਂ ਬਦਲਿਆ ਜਾਂ ਹਟਾਇਆ ਨਹੀਂ ਜਾ ਸਕਦਾ।', hi: 'यह फ़ोन याद नहीं रख सका कि यह जानकारी आपकी है, इसलिए बाद में इसे यहाँ से बदला या हटाया नहीं जा सकता।' },
  mineKey: { en: 'You can change or remove your entry only from this phone. If you remove the app or clear its data, ask us with Send feedback.', pa: 'ਤੁਸੀਂ ਆਪਣੀ ਜਾਣਕਾਰੀ ਸਿਰਫ਼ ਇਸੇ ਫ਼ੋਨ ਤੋਂ ਬਦਲ ਜਾਂ ਹਟਾ ਸਕਦੇ ਹੋ। ਜੇ ਤੁਸੀਂ ਐਪ ਹਟਾ ਦਿਓ ਜਾਂ ਉਸ ਦਾ ਡਾਟਾ ਮਿਟਾ ਦਿਓ, ਤਾਂ ਸੁਝਾਅ ਭੇਜੋ ਰਾਹੀਂ ਸਾਨੂੰ ਦੱਸੋ।', hi: 'आप अपनी जानकारी केवल इसी फ़ोन से बदल या हटा सकते हैं। यदि आप ऐप हटा दें या उसका डेटा मिटा दें, तो सुझाव भेजें से हमें बताएँ।' },
  keyLost: { en: 'This phone could not remember that the entry is yours. To change or remove it later, ask us with Send feedback.', pa: 'ਇਹ ਫ਼ੋਨ ਯਾਦ ਨਹੀਂ ਰੱਖ ਸਕਿਆ ਕਿ ਇਹ ਜਾਣਕਾਰੀ ਤੁਹਾਡੀ ਹੈ। ਬਾਅਦ ਵਿੱਚ ਬਦਲਣ ਜਾਂ ਹਟਾਉਣ ਲਈ ਸੁਝਾਅ ਭੇਜੋ ਰਾਹੀਂ ਸਾਨੂੰ ਦੱਸੋ।', hi: 'यह फ़ोन याद नहीं रख सका कि यह जानकारी आपकी है। बाद में बदलने या हटाने के लिए सुझाव भेजें से हमें बताएँ।' },
  waiting: { en: 'Waiting to be checked. Nobody sees it yet.', pa: 'ਜਾਂਚ ਦੀ ਉਡੀਕ ਵਿੱਚ। ਅਜੇ ਕਿਸੇ ਨੂੰ ਨਹੀਂ ਦਿਸਦਾ।', hi: 'जाँच की प्रतीक्षा में। अभी किसी को नहीं दिखता।' },
  public: { en: 'In the list. Everyone can see it.', pa: 'ਸੂਚੀ ਵਿੱਚ ਹੈ। ਸਭ ਨੂੰ ਦਿਸਦਾ ਹੈ।', hi: 'सूची में है। सबको दिखता है।' },
  hidden: { en: 'Hidden by us. Nobody sees it.', pa: 'ਅਸੀਂ ਲੁਕਾਇਆ ਹੈ। ਕਿਸੇ ਨੂੰ ਨਹੀਂ ਦਿਸਦਾ।', hi: 'हमने छिपाया है। किसी को नहीं दिखता।' },
  'not-approved': { en: 'Not approved, so it is not shown. You can change it and send it again.', pa: 'ਮਨਜ਼ੂਰ ਨਹੀਂ ਹੋਇਆ, ਇਸ ਲਈ ਨਹੀਂ ਦਿਖਾਇਆ ਜਾਂਦਾ। ਤੁਸੀਂ ਬਦਲ ਕੇ ਮੁੜ ਭੇਜ ਸਕਦੇ ਹੋ।', hi: 'मंज़ूर नहीं हुआ, इसलिए नहीं दिखाया जाता। आप बदलकर फिर भेज सकते हैं।' },
  gone: { en: 'This entry is not there any more.', pa: 'ਇਹ ਜਾਣਕਾਰੀ ਹੁਣ ਨਹੀਂ ਹੈ।', hi: 'यह जानकारी अब नहीं है।' },
  change: { en: 'Change', pa: 'ਬਦਲੋ', hi: 'बदलें' },
  remove: { en: 'Remove my entry', pa: 'ਮੇਰਾ ਨਾਂ ਹਟਾਓ', hi: 'मेरा नाम हटाएँ' },
  removeAsk: { en: 'Remove your entry for good? This cannot be undone.', pa: 'ਕੀ ਤੁਹਾਡਾ ਨਾਂ ਹਮੇਸ਼ਾ ਲਈ ਹਟਾਉਣਾ ਹੈ? ਇਹ ਵਾਪਸ ਨਹੀਂ ਹੋ ਸਕਦਾ।', hi: 'क्या आपका नाम हमेशा के लिए हटाना है? यह वापस नहीं हो सकता।' },
  removeYes: { en: 'Yes, remove it', pa: 'ਹਾਂ, ਹਟਾਓ', hi: 'हाँ, हटाएँ' },
  cancel: { en: 'Cancel', pa: 'ਰਹਿਣ ਦਿਓ', hi: 'रहने दें' },
  removed: { en: 'Your entry has been removed.', pa: 'ਤੁਹਾਡਾ ਨਾਂ ਹਟਾ ਦਿੱਤਾ ਗਿਆ ਹੈ।', hi: 'आपका नाम हटा दिया गया है।' },
  removeFailed: { en: 'It could not be removed. Check the internet and try again.', pa: 'ਹਟਾਇਆ ਨਹੀਂ ਜਾ ਸਕਿਆ। ਇੰਟਰਨੈੱਟ ਵੇਖੋ ਅਤੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।', hi: 'हटाया नहीं जा सका। इंटरनेट देखें और फिर से कोशिश करें।' },
  forget: { en: 'Take it off this screen', pa: 'ਇਸ ਸਕ੍ਰੀਨ ਤੋਂ ਹਟਾਓ', hi: 'इस स्क्रीन से हटाएँ' },
  changeTitle: { en: 'Change my entry', pa: 'ਮੇਰੀ ਜਾਣਕਾਰੀ ਬਦਲੋ', hi: 'मेरी जानकारी बदलें' },
  changed: { en: 'Your changes are with us and will be checked. Until then your entry is hidden.', pa: 'ਤੁਹਾਡੀਆਂ ਤਬਦੀਲੀਆਂ ਸਾਡੇ ਕੋਲ ਹਨ ਅਤੇ ਜਾਂਚੀਆਂ ਜਾਣਗੀਆਂ। ਉਦੋਂ ਤੱਕ ਤੁਹਾਡਾ ਨਾਂ ਲੁਕਿਆ ਰਹੇਗਾ।', hi: 'आपके बदलाव हमारे पास हैं और जाँचे जाएँगे। तब तक आपका नाम छिपा रहेगा।' },
  thanks: { en: 'Thank you. Your details are with us and will be checked before anyone sees them.', pa: 'ਧੰਨਵਾਦ। ਤੁਹਾਡੀ ਜਾਣਕਾਰੀ ਸਾਡੇ ਕੋਲ ਹੈ ਅਤੇ ਕਿਸੇ ਨੂੰ ਦਿਖਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਜਾਂਚੀ ਜਾਵੇਗੀ।', hi: 'धन्यवाद। आपकी जानकारी हमारे पास है और किसी को दिखाने से पहले जाँची जाएगी।' },
  sendFailed: { en: 'It could not be sent. Check the details and the internet, then try again.', pa: 'ਭੇਜੀ ਨਹੀਂ ਜਾ ਸਕੀ। ਜਾਣਕਾਰੀ ਅਤੇ ਇੰਟਰਨੈੱਟ ਵੇਖ ਕੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।', hi: 'भेजी नहीं जा सकी। जानकारी और इंटरनेट देखकर फिर से कोशिश करें।' },
  needAll: { en: 'Please fill in every box and choose a profession and a language.', pa: 'ਕਿਰਪਾ ਕਰਕੇ ਹਰ ਖ਼ਾਨਾ ਭਰੋ ਅਤੇ ਪੇਸ਼ਾ ਤੇ ਭਾਸ਼ਾ ਚੁਣੋ।', hi: 'कृपया हर खाना भरें और पेशा तथा भाषा चुनें।' },
  fillThis: { en: 'Please fill this in.', pa: 'ਕਿਰਪਾ ਕਰਕੇ ਇਹ ਭਰੋ।', hi: 'कृपया यह भरें।' },
  choose: { en: 'Choose', pa: 'ਚੁਣੋ', hi: 'चुनें' },
  off: { en: 'This section is not switched on yet.', pa: 'ਇਹ ਭਾਗ ਅਜੇ ਚਾਲੂ ਨਹੀਂ ਹੈ।', hi: 'यह भाग अभी चालू नहीं है।' },
  noServer: { en: 'This needs the internet.', pa: 'ਇਸ ਲਈ ਇੰਟਰਨੈੱਟ ਚਾਹੀਦਾ ਹੈ।', hi: 'इसके लिए इंटरनेट चाहिए।' },
};
export const LANGUAGES: Profession[] = [
  { id: 'pa', en: 'Punjabi', pa: 'ਪੰਜਾਬੀ', hi: 'पंजाबी' }, { id: 'en', en: 'English', pa: 'ਅੰਗਰੇਜ਼ੀ', hi: 'अंग्रेज़ी' },
  { id: 'hi', en: 'Hindi', pa: 'ਹਿੰਦੀ', hi: 'हिंदी' }, { id: 'ur', en: 'Urdu', pa: 'ਉਰਦੂ', hi: 'उर्दू' },
];
export const w = (k: keyof typeof WORDS | string, lang: Lang) => (WORDS[k] ? WORDS[k][lang] || WORDS[k].en : k);
export const nameIn = (x: L3, lang: Lang) => (lang === 'en' ? x.en : x[lang] || x.en);
export const listPath = (f: { profession?: string; city?: string; q?: string; offset?: number }) => {
  const p = new URLSearchParams();
  if (f.profession) p.set('profession', f.profession);
  if (f.city) p.set('city', f.city);
  if (f.q) p.set('q', f.q.trim().slice(0, 80));
  if (f.offset) p.set('offset', String(f.offset));
  const s = p.toString();
  return `/api/professionals/list${s ? '?' + s : ''}`;
};
export type Draft = { name: string; profession: string; city: string; experience: string; languages: string[]; phone: string; registration: string; consent: boolean };
export const emptyDraft = (): Draft => ({ name: '', profession: '', city: '', experience: '', languages: ['pa'], phone: '', registration: '', consent: false });
// The same rules as the server, so a mistake is told before sending, one at a time, by its own name. The server still checks.
export const draftProblem = (d: Draft): string => {
  if (d.name.trim().length < 2 || d.city.trim().length < 2 || !d.profession || !d.languages.length || d.registration.trim().length < 3) return 'needAll';
  const exp = Number(d.experience);
  if (d.experience.trim() === '' || !Number.isInteger(exp) || exp < 0 || exp > 70) return 'needExperience';
  if (!/^\+?\d{7,15}$/.test(asciiDigits(d.phone).replace(/[\s\-().]/g, ''))) return 'needPhone';
  return d.consent ? '' : 'needConsent';
};
// The boxes still empty, to mark each one when the form says 'needAll'.
export const missing = (d: Draft): (keyof Draft)[] => [
  ...(d.name.trim().length < 2 ? ['name' as const] : []), ...(d.profession ? [] : ['profession' as const]), ...(d.city.trim().length < 2 ? ['city' as const] : []),
  ...(d.experience.trim() ? [] : ['experience' as const]), ...(d.languages.length ? [] : ['languages' as const]), ...(d.phone.trim() ? [] : ['phone' as const]), ...(d.registration.trim().length < 3 ? ['registration' as const] : []),
];
export const payload = (d: Draft) => ({ ...d, name: d.name.trim(), city: d.city.trim(), registration: d.registration.trim(), phone: asciiDigits(d.phone), experience: Number(d.experience) });
// The box for the years takes digits only, those of the Punjabi and Hindi keys too.
export const yearsTyped = (v: string): string => asciiDigits(v).replace(/\D/g, '').slice(0, 2);
export const parseList = (j: any): { items: Person[]; total: number; cities: City[] } => ({
  items: Array.isArray(j?.items) ? j.items.filter((x: any) => x && typeof x.id === 'string' && typeof x.name === 'string').map((x: any) => ({ id: x.id, name: String(x.name), profession: String(x.profession), city: String(x.city), experience: Number(x.experience) || 0, languages: Array.isArray(x.languages) ? x.languages.map(String) : [] })) : [],
  total: Number(j?.total) || 0,
  cities: Array.isArray(j?.cities) ? j.cities.filter((c: any) => c && typeof c.name === 'string').map((c: any) => ({ name: String(c.name), count: Number(c.count) || 0 })) : [],
});
// Why the server did not take it, in the person's language. A field it names is one the form checks too.
export const failKey = (status: number, field = ''): string => (status === 429 ? 'later' : status === 409 ? 'already' : status === 503 ? 'busy' : ({ phone: 'needPhone', experience: 'needExperience', consent: 'needConsent' } as Record<string, string>)[field] || (status === 400 ? 'needAll' : 'sendFailed'));

// ---------- my own entry ----------
// The server gives a key once, when an entry is sent. This phone keeps it (src/professionals/mine.ts); with it the person can
// see, change and remove the entry. It is never shown and goes nowhere but back to our own server.
export type MineEntry = { id: string; key: string; name: string };
export type MineState = 'waiting' | 'public' | 'hidden' | 'not-approved' | 'gone';
export type MineItem = { id: string; state: MineState; entry?: Person & { registration: string } };
const STATES: MineState[] = ['waiting', 'public', 'hidden', 'not-approved', 'gone'];
export const parseMineEntries = (v: any): MineEntry[] => (Array.isArray(v) ? v : [])
  .filter((x) => x && /^pr[0-9a-f]{16}$/.test(x.id) && /^[0-9a-f]{48}$/.test(x.key)).map((x) => ({ id: x.id, key: x.key, name: String(x.name || '') })).slice(0, 10);
export const parseMineReply = (j: any): MineItem[] => (Array.isArray(j?.items) ? j.items : []).filter((x: any) => x && typeof x.id === 'string').map((x: any) => {
  const [person] = parseList({ items: [x.entry] }).items;
  return { id: x.id, state: STATES.includes(x.state) ? x.state : 'gone', ...(person ? { entry: { ...person, phone: String(x.entry.phone || ''), registration: String(x.entry.registration || '') } } : {}) };
});
// What was sent before, back in the form. The box starts empty: it is ticked again for the new words.
export const draftOf = (e: Person & { registration: string }): Draft => ({ name: e.name, profession: e.profession, city: e.city, experience: String(e.experience), languages: e.languages, phone: e.phone || '', registration: e.registration, consent: false });
