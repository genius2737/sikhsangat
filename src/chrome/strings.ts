// Words of the main screens (tab bar, Home, More, Simran, Listen) in Punjabi (Gurmukhi) and Hindi (feat_chrome_i18n,
// off by default). The English sentence is the key and stays in the screen's code, so the app reads the same as before
// until the switch is on and Punjabi or Hindi is the app language. {n}-style holes are filled by `chromeText`.
// Labels only: no Gurbani, and no meaning of any text, is written here.
// EVERY Punjabi and Hindi entry below is NEW and has NOT been read by a native speaker. They are listed in
// docs/NATIVE-READER-PACK.html (section "Main screens: tabs, Home, More, Simran and Listen (new, job 85)") for that check.
import type { Lang } from '@/onboarding/logic';
import { GAME_TEXT } from '../harmonium/gameStrings.ts';

export const NEEDS_REVIEW = true;

const D: Record<string, { pa: string; hi: string }> = {
  // tab bar
  'Home': { pa: 'ਮੁੱਖ', hi: 'होम' },
  // Home, Nitnem of the hour (feat_home_nitnem_now): needs a native check.
  'Morning Nitnem': { pa: 'ਸਵੇਰ ਦਾ ਨਿਤਨੇਮ', hi: 'सुबह का नितनेम' },
  'Evening Nitnem': { pa: 'ਸ਼ਾਮ ਦਾ ਨਿਤਨੇਮ', hi: 'शाम का नितनेम' },
  'Night Nitnem': { pa: 'ਰਾਤ ਦਾ ਨਿਤਨੇਮ', hi: 'रात का नितनेम' },
  'Read today': { pa: 'ਅੱਜ ਪੜ੍ਹੀ', hi: 'आज पढ़ी' },
  'Nitnem': { pa: 'ਨਿਤਨੇਮ', hi: 'नितनेम' },
  'Listen': { pa: 'ਸੁਣੋ', hi: 'सुनें' },
  'Simran': { pa: 'ਸਿਮਰਨ', hi: 'सिमरन' },
  'More': { pa: 'ਹੋਰ', hi: 'और' },
  // The side menu on a wide screen (feat_desktop_menu), its name for screen readers: new, needs a native check.
  'Main menu': { pa: 'ਮੁੱਖ ਮੀਨੂ', hi: 'मुख्य मेनू' },
  // My Gurdwaras (feat_gurdwara_follow, app/my-gurdwaras.tsx and the Gurdwara cards): new, needs a native check.
  'My Gurdwaras': { pa: 'ਮੇਰੇ ਗੁਰਦੁਆਰੇ', hi: 'मेरे गुरुद्वारे' },
  'Followed and visited, kept on this phone': { pa: 'ਫਾਲੋ ਕੀਤੇ ਅਤੇ ਜਾ ਚੁੱਕੇ, ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਰੱਖੇ ਗਏ', hi: 'फ़ॉलो किए और जा चुके, इस फ़ोन में रखे गए' },
  'Gurdwaras you follow or have visited. Kept on this phone only, so they work with no connection.': { pa: 'ਗੁਰਦੁਆਰੇ ਜਿਨ੍ਹਾਂ ਨੂੰ ਤੁਸੀਂ ਫਾਲੋ ਕਰਦੇ ਹੋ ਜਾਂ ਜਿੱਥੇ ਜਾ ਚੁੱਕੇ ਹੋ। ਸਿਰਫ਼ ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਰੱਖੇ ਜਾਂਦੇ ਹਨ, ਇਸ ਲਈ ਬਿਨਾਂ ਇੰਟਰਨੈੱਟ ਦੇ ਵੀ ਚੱਲਦੇ ਹਨ।', hi: 'वे गुरुद्वारे जिन्हें आप फ़ॉलो करते हैं या जहाँ जा चुके हैं। केवल इसी फ़ोन में रखे जाते हैं, इसलिए बिना इंटरनेट के भी चलते हैं।' },
  'My Gurdwaras is not switched on.': { pa: 'ਮੇਰੇ ਗੁਰਦੁਆਰੇ ਚਾਲੂ ਨਹੀਂ ਹਨ।', hi: 'मेरे गुरुद्वारे चालू नहीं हैं।' },
  'Nothing here yet. In Gurdwaras near you, tap Follow or Mark visited on a Gurdwara.': { pa: 'ਅਜੇ ਇੱਥੇ ਕੁਝ ਨਹੀਂ। ਨੇੜਲੇ ਗੁਰਦੁਆਰਿਆਂ ਵਿੱਚ ਕਿਸੇ ਗੁਰਦੁਆਰੇ ਉੱਤੇ ਫਾਲੋ ਜਾਂ ਜਾ ਚੁੱਕਾ ਦਬਾਓ।', hi: 'अभी यहाँ कुछ नहीं है। आस-पास के गुरुद्वारों में किसी गुरुद्वारे पर फ़ॉलो या जा चुका दबाएँ।' },
  'Following': { pa: 'ਫਾਲੋ ਕੀਤੇ', hi: 'फ़ॉलो किए' },
  'Visited': { pa: 'ਜਿੱਥੇ ਜਾ ਚੁੱਕੇ', hi: 'जहाँ जा चुके' },
  'You are not following any Gurdwara yet.': { pa: 'ਤੁਸੀਂ ਅਜੇ ਕਿਸੇ ਗੁਰਦੁਆਰੇ ਨੂੰ ਫਾਲੋ ਨਹੀਂ ਕਰਦੇ।', hi: 'आप अभी किसी गुरुद्वारे को फ़ॉलो नहीं करते।' },
  'You have not marked any Gurdwara as visited yet.': { pa: 'ਤੁਸੀਂ ਅਜੇ ਕਿਸੇ ਗੁਰਦੁਆਰੇ ਨੂੰ ਜਾ ਚੁੱਕਾ ਨਹੀਂ ਚੁਣਿਆ।', hi: 'आपने अभी किसी गुरुद्वारे को जा चुका नहीं चुना।' },
  'Follow': { pa: 'ਫਾਲੋ ਕਰੋ', hi: 'फ़ॉलो करें' },
  'Unfollow': { pa: 'ਫਾਲੋ ਹਟਾਓ', hi: 'फ़ॉलो हटाएँ' },
  'Mark visited': { pa: 'ਜਾ ਚੁੱਕਾ ਚੁਣੋ', hi: 'जा चुका चुनें' },
  'Unmark visited': { pa: 'ਜਾ ਚੁੱਕਾ ਹਟਾਓ', hi: 'जा चुका हटाएँ' },
  'Visited on {date}': { pa: '{date} ਨੂੰ ਗਏ', hi: '{date} को गए' },
  // Home
  'Guru Granth Sahib': { pa: 'ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ', hi: 'गुरु ग्रंथ साहिब' },
  'Continue from Ang {n}': { pa: 'ਅੰਗ {n} ਤੋਂ ਜਾਰੀ ਰੱਖੋ', hi: 'अंग {n} से जारी रखें' },
  "Today's Hukamnama": { pa: 'ਅੱਜ ਦਾ ਹੁਕਮਨਾਮਾ', hi: 'आज का हुकमनामा' },
  // Home, when the day shown is an earlier one (today's not here yet, or offline): needs a native check.
  'Hukamnama of {date}': { pa: '{date} ਦਾ ਹੁਕਮਨਾਮਾ', hi: '{date} का हुकमनामा' },
  'Begin the day with the daily message': { pa: 'ਦਿਨ ਦੀ ਸ਼ੁਰੂਆਤ ਰੋਜ਼ਾਨਾ ਸੰਦੇਸ਼ ਨਾਲ ਕਰੋ', hi: 'दिन की शुरुआत रोज़ के संदेश से करें' },
  'Read now': { pa: 'ਹੁਣੇ ਪੜ੍ਹੋ', hi: 'अभी पढ़ें' },
  'Simran today': { pa: 'ਅੱਜ ਦਾ ਸਿਮਰਨ', hi: 'आज का सिमरन' },
  '{done} of {goal}': { pa: '{goal} ਵਿੱਚੋਂ {done}', hi: '{goal} में से {done}' },
  'News': { pa: 'ਖ਼ਬਰਾਂ', hi: 'समाचार' },
  'Sikh and Punjabi headlines, and the Photo Gallery': { pa: 'ਸਿੱਖ ਅਤੇ ਪੰਜਾਬੀ ਮੁੱਖ ਖ਼ਬਰਾਂ, ਅਤੇ ਫ਼ੋਟੋ ਗੈਲਰੀ', hi: 'सिख और पंजाबी मुख्य समाचार, और फ़ोटो गैलरी' },
  'Explore': { pa: 'ਪੜਚੋਲ ਕਰੋ', hi: 'खोजें' },
  'Sakhis': { pa: 'ਸਾਖੀਆਂ', hi: 'साखियाँ' },
  'The Gurus': { pa: 'ਗੁਰੂ ਸਾਹਿਬਾਨ', hi: 'गुरु साहिबान' },
  'Sikh History': { pa: 'ਸਿੱਖ ਇਤਿਹਾਸ', hi: 'सिख इतिहास' },
  'Calendar': { pa: 'ਕੈਲੰਡਰ', hi: 'कैलेंडर' },
  'Gurdwaras': { pa: 'ਗੁਰਦੁਆਰੇ', hi: 'गुरुद्वारे' },
  'Baby names': { pa: 'ਬੱਚਿਆਂ ਦੇ ਨਾਮ', hi: 'बच्चों के नाम' },
  'Learn Harmonium': { pa: 'ਹਾਰਮੋਨੀਅਮ ਸਿੱਖੋ', hi: 'हारमोनियम सीखें' },
  'Family tree': { pa: 'ਪਰਿਵਾਰ ਦਾ ਰੁੱਖ', hi: 'परिवार का वृक्ष' },
  // Kirat (feat_kirat), the More tile: new, needs a native check (docs/KIRAT.md).
  'Kirat': { pa: 'ਕਿਰਤ', hi: 'किरत' },
  'Jobs, Businesses, Services': { pa: 'ਨੌਕਰੀਆਂ, ਕਾਰੋਬਾਰ, ਸੇਵਾਵਾਂ', hi: 'नौकरियाँ, कारोबार, सेवाएँ' },
  'Good morning': { pa: 'ਸ਼ੁਭ ਸਵੇਰ', hi: 'सुप्रभात' },
  'Good afternoon': { pa: 'ਸ਼ੁਭ ਦੁਪਹਿਰ', hi: 'शुभ दोपहर' },
  'Good evening': { pa: 'ਸ਼ੁਭ ਸ਼ਾਮ', hi: 'शुभ संध्या' },
  'Read just now': { pa: 'ਹੁਣੇ ਪੜ੍ਹਿਆ', hi: 'अभी पढ़ा' },
  'Read {n} min ago': { pa: '{n} ਮਿੰਟ ਪਹਿਲਾਂ ਪੜ੍ਹਿਆ', hi: '{n} मिनट पहले पढ़ा' },
  'Read {n} h ago': { pa: '{n} ਘੰਟੇ ਪਹਿਲਾਂ ਪੜ੍ਹਿਆ', hi: '{n} घंटे पहले पढ़ा' },
  'Read yesterday': { pa: 'ਕੱਲ੍ਹ ਪੜ੍ਹਿਆ', hi: 'कल पढ़ा' },
  'Read {n} days ago': { pa: '{n} ਦਿਨ ਪਹਿਲਾਂ ਪੜ੍ਹਿਆ', hi: '{n} दिन पहले पढ़ा' },
  'Read {date}': { pa: '{date} ਨੂੰ ਪੜ੍ਹਿਆ', hi: '{date} को पढ़ा' },
  'Continue reading': { pa: 'ਪੜ੍ਹਨਾ ਜਾਰੀ ਰੱਖੋ', hi: 'पढ़ना जारी रखें' },
  'Start reading': { pa: 'ਪੜ੍ਹਨਾ ਸ਼ੁਰੂ ਕਰੋ', hi: 'पढ़ना शुरू करें' },
  '{n}% read': { pa: '{n}% ਪੜ੍ਹਿਆ', hi: '{n}% पढ़ा' },
  // More: group titles
  'Gurbani': { pa: 'ਗੁਰਬਾਣੀ', hi: 'गुरबाणी' },
  // More: the seven sections (round 3, 21 Dec 2026). New drafts, not checked by a native reader ('Listen' is above).
  'Gurbani and reading': { pa: 'ਗੁਰਬਾਣੀ ਅਤੇ ਪਾਠ', hi: 'गुरबाणी और पाठ' },
  'Katha and videos': { pa: 'ਕਥਾ ਅਤੇ ਵੀਡੀਓ', hi: 'कथा और वीडियो' },
  'Learn': { pa: 'ਸਿੱਖੋ', hi: 'सीखें' },
  'Sikh history and life': { pa: 'ਸਿੱਖ ਇਤਿਹਾਸ ਅਤੇ ਜੀਵਨ', hi: 'सिख इतिहास और जीवन' },
  'Your things': { pa: 'ਤੁਹਾਡੀਆਂ ਚੀਜ਼ਾਂ', hi: 'आपकी चीज़ें' },
  'Help and about': { pa: 'ਮਦਦ ਅਤੇ ਜਾਣਕਾਰੀ', hi: 'मदद और जानकारी' },
  // More: tiles and their lines
  'Read by Ang': { pa: 'ਅੰਗ ਅਨੁਸਾਰ ਪੜ੍ਹੋ', hi: 'अंग के अनुसार पढ़ें' },
  'Granths': { pa: 'ਗ੍ਰੰਥ', hi: 'ग्रंथ' },
  'Guru Granth Sahib and other Granths': { pa: 'ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਅਤੇ ਹੋਰ ਗ੍ਰੰਥ', hi: 'गुरु ग्रंथ साहिब और अन्य ग्रंथ' },
  'Granths and Banis': { pa: 'ਗ੍ਰੰਥ ਅਤੇ ਬਾਣੀਆਂ', hi: 'ग्रंथ और बाणियाँ' },
  'Every BaniDB source': { pa: 'ਬਾਣੀਡੀਬੀ ਦਾ ਹਰ ਸਰੋਤ', hi: 'बाणीडीबी का हर स्रोत' },
  'Hukamnama': { pa: 'ਹੁਕਮਨਾਮਾ', hi: 'हुकमनामा' },
  "Today's message": { pa: 'ਅੱਜ ਦਾ ਸੰਦੇਸ਼', hi: 'आज का संदेश' },
  'Listen from Sri Harmandir Sahib': { pa: 'ਸ੍ਰੀ ਹਰਿਮੰਦਰ ਸਾਹਿਬ ਤੋਂ ਸੁਣੋ', hi: 'श्री हरमंदिर साहिब से सुनें' },
  'Pangti of the day': { pa: 'ਅੱਜ ਦੀ ਪੰਗਤੀ', hi: 'आज की पंक्ति' },
  'Card and wallpaper': { pa: 'ਕਾਰਡ ਅਤੇ ਵਾਲਪੇਪਰ', hi: 'कार्ड और वॉलपेपर' },
  'Status cards': { pa: 'ਸਟੇਟਸ ਕਾਰਡ', hi: 'स्टेटस कार्ड' },
  'Gurbani line cards to share': { pa: 'ਸਾਂਝੇ ਕਰਨ ਲਈ ਗੁਰਬਾਣੀ ਦੇ ਕਾਰਡ', hi: 'साझा करने के लिए गुरबाणी के कार्ड' },
  'Kirtan Pothi': { pa: 'ਕੀਰਤਨ ਪੋਥੀ', hi: 'कीर्तन पोथी' },
  'Gutkas and Pothi Sahib': { pa: 'ਗੁਟਕੇ ਅਤੇ ਪੋਥੀ ਸਾਹਿਬ', hi: 'गुटके और पोथी साहिब' },
  'Nitnem, banis, Amrit Keertan, pothis': { pa: 'ਨਿਤਨੇਮ, ਬਾਣੀਆਂ, ਅੰਮ੍ਰਿਤ ਕੀਰਤਨ, ਪੋਥੀਆਂ', hi: 'नितनेम, बाणियां, अमृत कीर्तन, पोथियां' },
  'Find a Shabad, read along': { pa: 'ਸ਼ਬਦ ਲੱਭੋ, ਨਾਲ ਪੜ੍ਹੋ', hi: 'शबद खोजें, साथ पढ़ें' },
  'Vyakhya': { pa: 'ਵਿਆਖਿਆ', hi: 'व्याख्या' },
  'Katha of each bani and Ang': { pa: 'ਹਰ ਬਾਣੀ ਅਤੇ ਅੰਗ ਦੀ ਕਥਾ', hi: 'हर बाणी और अंग की कथा' },
  'Kirtan library': { pa: 'ਕੀਰਤਨ ਲਾਇਬ੍ਰੇਰੀ', hi: 'कीर्तन लाइब्रेरी' },
  'Sing Kirtan': { pa: 'ਕੀਰਤਨ ਗਾਓ', hi: 'कीर्तन गाएँ' },
  'By raga and by ragi': { pa: 'ਰਾਗ ਅਤੇ ਰਾਗੀ ਅਨੁਸਾਰ', hi: 'राग और रागी के अनुसार' },
  'Paath audio': { pa: 'ਪਾਠ ਆਡੀਓ', hi: 'पाठ ऑडियो' },
  'Listen, and follow along on every bani': { pa: 'ਸੁਣੋ, ਅਤੇ ਹਰ ਬਾਣੀ ਨਾਲ ਪੜ੍ਹਦੇ ਜਾਓ', hi: 'सुनें, और हर बाणी के साथ पढ़ते जाएँ' },
  'Library': { pa: 'ਲਾਇਬ੍ਰੇਰੀ', hi: 'लाइब्रेरी' },
  'Kirtan, katha, dhadi': { pa: 'ਕੀਰਤਨ, ਕਥਾ, ਢਾਡੀ', hi: 'कीर्तन, कथा, ढाढ़ी' },
  'Radio': { pa: 'ਰੇਡੀਓ', hi: 'रेडियो' },
  'SikhNet and Gurdwara channels': { pa: 'SikhNet ਅਤੇ ਗੁਰਦੁਆਰਾ ਚੈਨਲ', hi: 'SikhNet और गुरुद्वारा चैनल' },
  'Amritvela Trust': { pa: 'ਅੰਮ੍ਰਿਤ ਵੇਲਾ ਟਰੱਸਟ', hi: 'अमृत वेला ट्रस्ट' },
  'Watch their live kirtan': { pa: 'ਉਨ੍ਹਾਂ ਦਾ ਲਾਈਵ ਕੀਰਤਨ ਵੇਖੋ', hi: 'उनका लाइव कीर्तन देखें' },
  'Katha': { pa: 'ਕਥਾ', hi: 'कथा' },
  'SikhNet Play': { pa: 'ਸਿੱਖਨੈੱਟ ਪਲੇ', hi: 'सिखनेट प्ले' },
  'SikhNet’s tracks, played in the app': { pa: 'ਸਿੱਖਨੈੱਟ ਦੇ ਟਰੈਕ, ਐਪ ਵਿੱਚ ਚੱਲਦੇ ਹਨ', hi: 'सिखनेट के ट्रैक, ऐप में चलते हैं' },
  'Every orator, SikhNet and SikhLive.com': { pa: 'ਹਰ ਕਥਾਵਾਚਕ, SikhNet ਅਤੇ SikhLive.com', hi: 'हर कथावाचक, SikhNet और SikhLive.com' },
  'Videos': { pa: 'ਵੀਡੀਓ', hi: 'वीडियो' },
  'Golden Temple, katha and Sikh song videos': { pa: 'ਹਰਿਮੰਦਰ ਸਾਹਿਬ, ਕਥਾ ਅਤੇ ਸਿੱਖ ਗੀਤਾਂ ਦੀਆਂ ਵੀਡੀਓ', hi: 'हरमंदिर साहिब, कथा और सिख गीतों के वीडियो' },
  'Speeches': { pa: 'ਭਾਸ਼ਣ', hi: 'भाषण' },
  'Audio and video speeches': { pa: 'ਆਡੀਓ ਅਤੇ ਵੀਡੀਓ ਭਾਸ਼ਣ', hi: 'ऑडियो और वीडियो भाषण' },
  'Dhadi Vaar and SikhSong': { pa: 'ਢਾਡੀ ਵਾਰ ਅਤੇ ਸਿੱਖ ਗੀਤ', hi: 'ढाढ़ी वार और सिख गीत' },
  'Every dhadi jatha, Sikh songs': { pa: 'ਹਰ ਢਾਡੀ ਜੱਥਾ, ਸਿੱਖ ਗੀਤ', hi: 'हर ढाढ़ी जत्था, सिख गीत' },
  'Stories to learn from': { pa: 'ਸਿੱਖਿਆ ਦੇਣ ਵਾਲੀਆਂ ਕਹਾਣੀਆਂ', hi: 'सीख देने वाली कहानियाँ' },
  'Gurus': { pa: 'ਗੁਰੂ ਸਾਹਿਬਾਨ', hi: 'गुरु साहिबान' },
  'The ten Gurus': { pa: 'ਦਸ ਗੁਰੂ ਸਾਹਿਬਾਨ', hi: 'दस गुरु साहिबान' },
  'Gurus, family, Gursikhs, Bhagats, Sikh life': { pa: 'ਗੁਰੂ, ਪਰਿਵਾਰ, ਗੁਰਸਿੱਖ, ਭਗਤ, ਸਿੱਖ ਜੀਵਨ', hi: 'गुरु, परिवार, गुरसिख, भगत, सिख जीवन' },
  'Gurpurabs and days': { pa: 'ਗੁਰਪੁਰਬ ਅਤੇ ਦਿਨ', hi: 'गुरपुरब और दिन' },
  'Find one nearby': { pa: 'ਨੇੜੇ ਦਾ ਲੱਭੋ', hi: 'पास का खोजें' },
  'Headlines from Punjabi and Sikh papers': { pa: 'ਪੰਜਾਬੀ ਅਤੇ ਸਿੱਖ ਅਖ਼ਬਾਰਾਂ ਦੀਆਂ ਸੁਰਖ਼ੀਆਂ', hi: 'पंजाबी और सिख अख़बारों की सुर्ख़ियाँ' },
  'Letters, words, reading and games': { pa: 'ਅੱਖਰ, ਸ਼ਬਦ, ਪੜ੍ਹਨਾ ਅਤੇ ਖੇਡਾਂ', hi: 'अक्षर, शब्द, पढ़ना और खेल' },
  'Keys, lessons and tunes': { pa: 'ਕੁੰਜੀਆਂ, ਸਬਕ ਅਤੇ ਧੁਨਾਂ', hi: 'कुंजियाँ, पाठ और धुनें' },
  'Sing along with the ragi, karaoke style': { pa: 'ਰਾਗੀ ਸਿੰਘਾਂ ਨਾਲ ਗਾਓ, ਕਰਾਓਕੇ ਵਾਂਗ', hi: 'रागी जी के साथ गाएँ, कराओके की तरह' },
  'Names and meanings': { pa: 'ਨਾਮ ਅਤੇ ਉਨ੍ਹਾਂ ਦੇ ਅਰਥ', hi: 'नाम और उनके अर्थ' },
  'Kept on this phone only': { pa: 'ਸਿਰਫ਼ ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਰੱਖਿਆ ਜਾਂਦਾ ਹੈ', hi: 'केवल इसी फ़ोन में रखा जाता है' },
  'Short, kind words': { pa: 'ਛੋਟੇ, ਪਿਆਰੇ ਬੋਲ', hi: 'छोटे, स्नेह भरे बोल' },
  'Ask Sangat Saathi': { pa: 'ਸੰਗਤ ਸਾਥੀ ਨੂੰ ਪੁੱਛੋ', hi: 'संगत साथी से पूछें' },
  'Answers from Gurbani, with sources': { pa: 'ਗੁਰਬਾਣੀ ਤੋਂ ਜਵਾਬ, ਹਵਾਲਿਆਂ ਸਮੇਤ', hi: 'गुरबाणी से उत्तर, स्रोतों सहित' },
  'Seva and streak': { pa: 'ਸੇਵਾ ਅਤੇ ਲਗਾਤਾਰਤਾ', hi: 'सेवा और निरंतरता' },
  'Your diya, days and sangat': { pa: 'ਤੁਹਾਡਾ ਦੀਵਾ, ਦਿਨ ਅਤੇ ਸੰਗਤ', hi: 'आपका दीया, दिन और संगत' },
  'Saved': { pa: 'ਸੰਭਾਲਿਆ', hi: 'सहेजा हुआ' },
  'Banis and Angs you saved': { pa: 'ਤੁਹਾਡੀਆਂ ਸੰਭਾਲੀਆਂ ਬਾਣੀਆਂ ਅਤੇ ਅੰਗ', hi: 'आपकी सहेजी बाणियाँ और अंग' },
  'Settings': { pa: 'ਸੈਟਿੰਗਾਂ', hi: 'सेटिंग्स' },
  'Every Gurbani source in one place': { pa: 'ਇੱਕ ਥਾਂ ਹਰ ਗੁਰਬਾਣੀ ਸਰੋਤ', hi: 'हर गुरबाणी स्रोत एक जगह' },
  "Read today's message": { pa: 'ਅੱਜ ਦਾ ਸੰਦੇਸ਼ ਪੜ੍ਹੋ', hi: 'आज का संदेश पढ़ें' },
  'Listen, from Sri Harmandir Sahib': { pa: 'ਸ੍ਰੀ ਹਰਿਮੰਦਰ ਸਾਹਿਬ ਤੋਂ ਸੁਣੋ', hi: 'श्री हरमंदिर साहिब से सुनें' },
  'Text size, language, reminders': { pa: 'ਲਿਖਤ ਦਾ ਆਕਾਰ, ਭਾਸ਼ਾ, ਯਾਦ-ਦਹਾਨੀਆਂ', hi: 'लिखावट का आकार, भाषा, रिमाइंडर' },
  'View all': { pa: 'ਸਭ ਵੇਖੋ', hi: 'सभी देखें' },
  'Credits': { pa: 'ਧੰਨਵਾਦ ਸੂਚੀ', hi: 'आभार' },
  'Pictures, fonts and text sources': { pa: 'ਤਸਵੀਰਾਂ, ਫੌਂਟ ਅਤੇ ਲਿਖਤ ਦੇ ਸਰੋਤ', hi: 'तस्वीरें, फ़ॉन्ट और पाठ के स्रोत' },
  'About': { pa: 'ਬਾਰੇ', hi: 'परिचय' },
  'Pictures, fonts, text and audio sources': { pa: 'ਤਸਵੀਰਾਂ, ਫੌਂਟ, ਲਿਖਤ ਅਤੇ ਆਡੀਓ ਦੇ ਸਰੋਤ', hi: 'तस्वीरें, फ़ॉन्ट, पाठ और ऑडियो के स्रोत' },
  'Reading, appearance, reminders': { pa: 'ਪੜ੍ਹਨਾ, ਦਿੱਖ, ਯਾਦ-ਦਹਾਨੀਆਂ', hi: 'पढ़ना, रूप-रंग, रिमाइंडर' },
  'Gentle reminders': { pa: 'ਕੋਮਲ ਯਾਦ-ਦਹਾਨੀਆਂ', hi: 'कोमल अनुस्मारक' }, // not checked by a native reader
  'Voice Tutor': { pa: 'ਵੌਇਸ ਟਿਊਟਰ', hi: 'वॉइस ट्यूटर' },
  'Lessons read aloud in Hindi': { pa: 'ਹਿੰਦੀ ਵਿੱਚ ਉੱਚੀ ਪੜ੍ਹੇ ਸਬਕ', hi: 'हिंदी में बोलकर सुनाए गए पाठ' },
  'Save my progress online': { pa: 'ਮੇਰੀ ਤਰੱਕੀ ਆਨਲਾਈਨ ਸੰਭਾਲੋ', hi: 'मेरी प्रगति ऑनलाइन सहेजें' },
  'Optional: take your lessons to a new phone': { pa: 'ਵਿਕਲਪਿਕ: ਆਪਣੇ ਸਬਕ ਨਵੇਂ ਫ਼ੋਨ ਵਿੱਚ ਲੈ ਜਾਓ', hi: 'वैकल्पिक: अपने पाठ नए फ़ोन में ले जाएँ' },
  'Send feedback': { pa: 'ਸੁਝਾਅ ਭੇਜੋ', hi: 'सुझाव भेजें' },
  'A mistake, a problem or an idea': { pa: 'ਕੋਈ ਗ਼ਲਤੀ, ਸਮੱਸਿਆ ਜਾਂ ਵਿਚਾਰ', hi: 'कोई गलती, समस्या या विचार' },
  // Simran
  "Today's goal: {goal}": { pa: 'ਅੱਜ ਦਾ ਟੀਚਾ: {goal}', hi: 'आज का लक्ष्य: {goal}' },
  '{n} day streak': { pa: '{n} ਦਿਨ ਲਗਾਤਾਰ', hi: '{n} दिन लगातार' },
  'Count, {count} of {goal}': { pa: 'ਗਿਣਤੀ, {goal} ਵਿੱਚੋਂ {count}', hi: 'गिनती, {goal} में से {count}' },
  'Adds one': { pa: 'ਇੱਕ ਜੋੜਦਾ ਹੈ', hi: 'एक जोड़ता है' },
  'tap to count': { pa: 'ਗਿਣਨ ਲਈ ਛੋਹੋ', hi: 'गिनने के लिए छुएँ' },
  'Goal reached. Waheguru.': { pa: 'ਟੀਚਾ ਪੂਰਾ ਹੋਇਆ। ਵਾਹਿਗੁਰੂ।', hi: 'लक्ष्य पूरा हुआ। वाहेगुरु।' },
  '{n} to go': { pa: '{n} ਬਾਕੀ', hi: '{n} बाकी' },
  'Undo last tap': { pa: 'ਪਿਛਲੀ ਛੋਹ ਵਾਪਸ ਕਰੋ', hi: 'पिछला स्पर्श वापस करें' },
  'Add 10': { pa: '10 ਜੋੜੋ', hi: '10 जोड़ें' },
  'Reset today': { pa: 'ਅੱਜ ਦੀ ਗਿਣਤੀ ਸਿਫ਼ਰ ਕਰੋ', hi: 'आज की गिनती शून्य करें' },
  "Reset today's count of {count} to 0?": { pa: 'ਅੱਜ ਦੀ {count} ਦੀ ਗਿਣਤੀ ਨੂੰ 0 ਕਰਨਾ ਹੈ?', hi: 'आज की {count} की गिनती को 0 करना है?' },
  'Cancel': { pa: 'ਰੱਦ ਕਰੋ', hi: 'रद्द करें' },
  'Reset': { pa: 'ਸਿਫ਼ਰ ਕਰੋ', hi: 'शून्य करें' },
  'Last 7 days': { pa: 'ਪਿਛਲੇ 7 ਦਿਨ', hi: 'पिछले 7 दिन' },
  'Reach your goal today to start a streak.': { pa: 'ਲਗਾਤਾਰਤਾ ਸ਼ੁਰੂ ਕਰਨ ਲਈ ਅੱਜ ਆਪਣਾ ਟੀਚਾ ਪੂਰਾ ਕਰੋ।', hi: 'सिलसिला शुरू करने के लिए आज अपना लक्ष्य पूरा करें।' },
  'Streak: {n} day at goal': { pa: 'ਲਗਾਤਾਰ {n} ਦਿਨ ਟੀਚਾ ਪੂਰਾ', hi: 'लक्ष्य पूरा: लगातार {n} दिन' },
  'Streak: {n} days at goal': { pa: 'ਲਗਾਤਾਰ {n} ਦਿਨ ਟੀਚਾ ਪੂਰਾ', hi: 'लक्ष्य पूरा: लगातार {n} दिन' },
  'Goal': { pa: 'ਟੀਚਾ', hi: 'लक्ष्य' },
  'Goal {n}': { pa: 'ਟੀਚਾ {n}', hi: 'लक्ष्य {n}' },
  'Custom': { pa: 'ਆਪਣਾ', hi: 'अपना' },
  'Custom {n}': { pa: 'ਆਪਣਾ {n}', hi: 'अपना {n}' },
  'Goal Custom': { pa: 'ਟੀਚਾ: ਆਪਣਾ', hi: 'लक्ष्य: अपना' },
  'Goal Custom {n}': { pa: 'ਟੀਚਾ: ਆਪਣਾ {n}', hi: 'लक्ष्य: अपना {n}' },
  'Breathing ring': { pa: 'ਸਾਹ ਵਾਲਾ ਚੱਕਰ', hi: 'साँस वाला घेरा' },
  'Off while your phone has Reduce Motion on': { pa: 'ਜਦੋਂ ਫ਼ੋਨ ਵਿੱਚ ਹਿਲਜੁਲ ਘਟਾਓ ਚਾਲੂ ਹੈ, ਬੰਦ', hi: 'जब फ़ोन में मोशन घटाएँ चालू हो, तब बंद' },
  'A slow ring to breathe with': { pa: 'ਸਾਹ ਨਾਲ ਚੱਲਣ ਵਾਲਾ ਹੌਲੀ ਚੱਕਰ', hi: 'साँस के साथ चलने वाला धीमा घेरा' },
  'e.g. Waheguru ji': { pa: 'ਜਿਵੇਂ ਵਾਹਿਗੁਰੂ ਜੀ', hi: 'जैसे वाहेगुरु जी' },
  'Your line under the count': { pa: 'ਗਿਣਤੀ ਹੇਠਾਂ ਤੁਹਾਡੀ ਸਤਰ', hi: 'गिनती के नीचे आपकी पंक्ति' },
  'Remove': { pa: 'ਹਟਾਓ', hi: 'हटाएँ' },
  'Save': { pa: 'ਸੰਭਾਲੋ', hi: 'सहेजें' },
  'Your goal': { pa: 'ਤੁਹਾਡਾ ਟੀਚਾ', hi: 'आपका लक्ष्य' },
  'Custom goal': { pa: 'ਆਪਣਾ ਟੀਚਾ', hi: 'अपना लक्ष्य' },
  'Choose a number from 1 to 100,000': { pa: '1 ਤੋਂ 100,000 ਤੱਕ ਕੋਈ ਗਿਣਤੀ ਚੁਣੋ', hi: '1 से 100,000 तक कोई संख्या चुनें' },
  'Set goal': { pa: 'ਟੀਚਾ ਤੈਅ ਕਰੋ', hi: 'लक्ष्य तय करें' },
  '{note}. Edit your line under the count': { pa: '{note}। ਗਿਣਤੀ ਹੇਠਾਂ ਆਪਣੀ ਸਤਰ ਬਦਲੋ', hi: '{note}। गिनती के नीचे अपनी पंक्ति बदलें' },
  'Add a line under the count': { pa: 'ਗਿਣਤੀ ਹੇਠਾਂ ਇੱਕ ਸਤਰ ਜੋੜੋ', hi: 'गिनती के नीचे एक पंक्ति जोड़ें' },
  // Listen
  'Search by title': { pa: 'ਸਿਰਲੇਖ ਨਾਲ ਖੋਜੋ', hi: 'शीर्षक से खोजें' },
  'Search kirtan by title': { pa: 'ਸਿਰਲੇਖ ਨਾਲ ਕੀਰਤਨ ਖੋਜੋ', hi: 'शीर्षक से कीर्तन खोजें' },
  'Each is provided by the source named under it. We are not affiliated with them.': { pa: 'ਹਰ ਇੱਕ ਆਪਣੇ ਹੇਠਾਂ ਦੱਸੇ ਸਰੋਤ ਵੱਲੋਂ ਦਿੱਤਾ ਗਿਆ ਹੈ। ਸਾਡਾ ਉਨ੍ਹਾਂ ਨਾਲ ਕੋਈ ਸੰਬੰਧ ਨਹੀਂ।', hi: 'हर एक उसके नीचे बताए स्रोत की ओर से दिया गया है। हमारा उनसे कोई संबंध नहीं है।' },
  'Those marked Plays here play in this app, straight from the broadcaster. The others open the source’s own website or player.': { pa: 'ਜਿਨ੍ਹਾਂ ਉੱਤੇ “ਇੱਥੇ ਚੱਲਦਾ ਹੈ” ਲਿਖਿਆ ਹੈ, ਉਹ ਪ੍ਰਸਾਰਕ ਤੋਂ ਸਿੱਧੇ ਇਸ ਐਪ ਵਿੱਚ ਚੱਲਦੇ ਹਨ। ਬਾਕੀ ਸਰੋਤ ਦੀ ਆਪਣੀ ਵੈੱਬਸਾਈਟ ਜਾਂ ਪਲੇਅਰ ਵਿੱਚ ਖੁੱਲ੍ਹਦੇ ਹਨ।', hi: 'जिन पर “यहाँ चलता है” लिखा है, वे प्रसारक से सीधे इसी ऐप में चलते हैं। बाकी स्रोत की अपनी वेबसाइट या प्लेयर में खुलते हैं।' },
  'These open on the source’s own website or player.': { pa: 'ਇਹ ਸਰੋਤ ਦੀ ਆਪਣੀ ਵੈੱਬਸਾਈਟ ਜਾਂ ਪਲੇਅਰ ਵਿੱਚ ਖੁੱਲ੍ਹਦੇ ਹਨ।', hi: 'ये स्रोत की अपनी वेबसाइट या प्लेयर में खुलते हैं।' },
  // Settings (job 106)
  'Reading': { pa: 'ਪੜ੍ਹਨਾ', hi: 'पढ़ना' },
  'English translation': { pa: 'ਅੰਗਰੇਜ਼ੀ ਅਨੁਵਾਦ', hi: 'अंग्रेज़ी अनुवाद' },
  'Roman transliteration': { pa: 'ਰੋਮਨ ਲਿਪੀਅੰਤਰ', hi: 'रोमन लिप्यंतरण' },
  'Keep screen on while reading': { pa: 'ਪੜ੍ਹਦੇ ਸਮੇਂ ਸਕਰੀਨ ਚਾਲੂ ਰੱਖੋ', hi: 'पढ़ते समय स्क्रीन चालू रखें' }, // needs a native check
  'Larivaar': { pa: 'ਲੜੀਵਾਰ', hi: 'लड़ीवार' },
  'Reset reading progress': { pa: 'ਪੜ੍ਹਨ ਦੀ ਪ੍ਰਗਤੀ ਮਿਟਾਓ', hi: 'पढ़ने की प्रगति मिटाएँ' },
  'Start every bani and Ang from the beginning.': { pa: 'ਹਰ ਬਾਣੀ ਅਤੇ ਅੰਗ ਸ਼ੁਰੂ ਤੋਂ ਖੋਲ੍ਹੋ।', hi: 'हर बानी और अंग शुरू से खोलें।' },
  'App language': { pa: 'ਐਪ ਦੀ ਭਾਸ਼ਾ', hi: 'ऐप की भाषा' },
  'Repeat the welcome tour': { pa: 'ਸੁਆਗਤ ਦੌਰਾ ਦੁਬਾਰਾ ਕਰੋ', hi: 'स्वागत दौरा फिर से करें' },
  'Language, text size, reminders and a short tour of the app.': { pa: 'ਭਾਸ਼ਾ, ਅੱਖਰਾਂ ਦਾ ਆਕਾਰ, ਯਾਦ-ਦਹਾਨੀਆਂ ਅਤੇ ਐਪ ਦਾ ਛੋਟਾ ਦੌਰਾ।', hi: 'भाषा, अक्षरों का आकार, याद दिलाने वाले संदेश और ऐप का छोटा दौरा।' },
  'Appearance': { pa: 'ਦਿੱਖ', hi: 'रूप' },
  'Dark mode': { pa: 'ਗੂੜ੍ਹਾ ਮੋਡ', hi: 'गहरा मोड' },
  'Typing': { pa: 'ਟਾਈਪ ਕਰਨਾ', hi: 'टाइप करना' },
  'Simran goal': { pa: 'ਸਿਮਰਨ ਦਾ ਟੀਚਾ', hi: 'सिमरन का लक्ष्य' },
  'Your progress': { pa: 'ਤੁਹਾਡੀ ਪ੍ਰਗਤੀ', hi: 'आपकी प्रगति' },
  'Optional. Carry your harmonium and Punjabi lessons to a new phone.': { pa: 'ਵਿਕਲਪਿਕ। ਹਾਰਮੋਨੀਅਮ ਅਤੇ ਪੰਜਾਬੀ ਸਬਕ ਨਵੇਂ ਫ਼ੋਨ ਵਿੱਚ ਲੈ ਜਾਓ।', hi: 'वैकल्पिक। हारमोनियम और पंजाबी पाठ नए फ़ोन में ले जाएँ।' },
  'Content': { pa: 'ਸਮੱਗਰੀ', hi: 'सामग्री' },
  'Connected. Tap to refresh.': { pa: 'ਜੁੜਿਆ ਹੋਇਆ ਹੈ। ਤਾਜ਼ਾ ਕਰਨ ਲਈ ਛੂਹੋ।', hi: 'जुड़ा हुआ है। ताज़ा करने के लिए छुएँ।' },
  'Server unreachable. Using saved content. Tap to retry.': { pa: 'ਸਰਵਰ ਨਹੀਂ ਮਿਲਿਆ। ਸੰਭਾਲੀ ਸਮੱਗਰੀ ਵਰਤੀ ਜਾ ਰਹੀ ਹੈ। ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਲਈ ਛੂਹੋ।', hi: 'सर्वर नहीं मिला। सहेजी सामग्री उपयोग हो रही है। फिर कोशिश के लिए छुएँ।' },
  'No server configured. Using built-in content.': { pa: 'ਕੋਈ ਸਰਵਰ ਨਹੀਂ ਜੋੜਿਆ। ਐਪ ਦੀ ਆਪਣੀ ਸਮੱਗਰੀ ਵਰਤੀ ਜਾ ਰਹੀ ਹੈ।', hi: 'कोई सर्वर नहीं जुड़ा। ऐप की अपनी सामग्री उपयोग हो रही है।' },
  'Gurbani text size': { pa: 'ਗੁਰਬਾਣੀ ਦੇ ਅੱਖਰਾਂ ਦਾ ਆਕਾਰ', hi: 'गुरबाणी के अक्षरों का आकार' },
  'Daily Hukamnama reminder': { pa: 'ਰੋਜ਼ਾਨਾ ਹੁਕਮਨਾਮੇ ਦੀ ਯਾਦ', hi: 'रोज़ाना हुकमनामे की याद' },
  'Amrit Vela reminder': { pa: 'ਅੰਮ੍ਰਿਤ ਵੇਲੇ ਦੀ ਯਾਦ', hi: 'अमृत वेला की याद' },
  'Send test notification': { pa: 'ਜਾਂਚ ਸੂਚਨਾ ਭੇਜੋ', hi: 'जाँच सूचना भेजें' },
  'Message': { pa: 'ਸੁਨੇਹਾ', hi: 'संदेश' },
  'Leave empty to use the message shown.': { pa: 'ਦਿਖਾਇਆ ਸੁਨੇਹਾ ਵਰਤਣ ਲਈ ਖ਼ਾਲੀ ਛੱਡੋ।', hi: 'दिखाया संदेश उपयोग करने के लिए खाली छोड़ें।' },
  'Hukamnama reminder': { pa: 'ਹੁਕਮਨਾਮੇ ਦੀ ਯਾਦ', hi: 'हुकमनामे की याद' },
  'Amrit Vela reminder message': { pa: 'ਅੰਮ੍ਰਿਤ ਵੇਲੇ ਦੀ ਯਾਦ ਦਾ ਸੁਨੇਹਾ', hi: 'अमृत वेला की याद का संदेश' },
  'More to listen': { pa: 'ਹੋਰ ਸੁਣੋ', hi: 'और सुनें' },
  // Settings > Display (job 208): all need a native check
  'Display': { pa: 'ਸਕਰੀਨ ਦੀ ਦਿੱਖ', hi: 'स्क्रीन का रूप' },
  'App text size': { pa: 'ਐਪ ਦੇ ਅੱਖਰਾਂ ਦਾ ਆਕਾਰ', hi: 'ऐप के अक्षरों का आकार' },
  'Translation size': { pa: 'ਅਨੁਵਾਦ ਦੇ ਅੱਖਰਾਂ ਦਾ ਆਕਾਰ', hi: 'अनुवाद के अक्षरों का आकार' },
  'The translation is shown like this, under each line of Gurbani.': { pa: 'ਗੁਰਬਾਣੀ ਦੀ ਹਰ ਪੰਗਤੀ ਹੇਠਾਂ ਅਨੁਵਾਦ ਇਸ ਤਰ੍ਹਾਂ ਦਿਸਦਾ ਹੈ।', hi: 'गुरबाणी की हर पंक्ति के नीचे अनुवाद इस तरह दिखता है।' },
  'Line spacing': { pa: 'ਸਤਰਾਂ ਵਿਚਲੀ ਦੂਰੀ', hi: 'पंक्तियों के बीच की दूरी' },
  'Normal': { pa: 'ਸਧਾਰਨ', hi: 'सामान्य' },
  'Relaxed': { pa: 'ਖੁੱਲ੍ਹੀ', hi: 'खुली' },
  'Wide': { pa: 'ਚੌੜੀ', hi: 'चौड़ी' },
  'Theme': { pa: 'ਰੰਗ-ਰੂਪ', hi: 'रंग-रूप' },
  'Light': { pa: 'ਹਲਕਾ', hi: 'हल्का' },
  'Dark': { pa: 'ਗੂੜ੍ਹਾ', hi: 'गहरा' },
  'Same as phone': { pa: 'ਫ਼ੋਨ ਵਾਂਗ', hi: 'फ़ोन जैसा' },
  'Reduce motion': { pa: 'ਹਿਲਜੁਲ ਘਟਾਓ', hi: 'हलचल कम करें' },
  'Layout': { pa: 'ਪੰਨੇ ਦੀ ਬਣਤਰ', hi: 'पन्ने की बनावट' },
  'Automatic': { pa: 'ਆਪਣੇ ਆਪ', hi: 'अपने आप' },
  'Phone layout': { pa: 'ਫ਼ੋਨ ਵਾਲੀ ਬਣਤਰ', hi: 'फ़ोन वाली बनावट' },
  'Wide layout': { pa: 'ਚੌੜੀ ਬਣਤਰ', hi: 'चौड़ी बनावट' },
  'Reading width': { pa: 'ਪੜ੍ਹਨ ਦੀ ਚੌੜਾਈ', hi: 'पढ़ने की चौड़ाई' },
  'Narrow': { pa: 'ਤੰਗ', hi: 'संकरी' },
  'Very wide': { pa: 'ਬਹੁਤ ਚੌੜੀ', hi: 'बहुत चौड़ी' },
  'Home page sections': { pa: 'ਮੁੱਖ ਪੰਨੇ ਦੇ ਭਾਗ', hi: 'होम पेज के भाग' },
  'Choose what Home shows, and in what order.': { pa: 'ਚੁਣੋ ਕਿ ਮੁੱਖ ਪੰਨੇ ਤੇ ਕੀ ਦਿਸੇ, ਅਤੇ ਕਿਸ ਤਰਤੀਬ ਵਿੱਚ।', hi: 'चुनें कि होम पेज पर क्या दिखे, और किस क्रम में।' },
  'Greeting and date': { pa: 'ਸ਼ੁਭਕਾਮਨਾ ਅਤੇ ਤਾਰੀਖ਼', hi: 'अभिवादन और तारीख़' },
  'Nitnem for this time of day': { pa: 'ਇਸ ਵੇਲੇ ਦਾ ਨਿਤਨੇਮ', hi: 'इस समय का नितनेम' },
  'Listening and coming days': { pa: 'ਸੁਣਨਾ ਅਤੇ ਆਉਣ ਵਾਲੇ ਦਿਨ', hi: 'सुनना और आने वाले दिन' },
  'Story of the day': { pa: 'ਅੱਜ ਦੀ ਸਾਖੀ', hi: 'आज की साखी' },
  'Move {name} up': { pa: '{name} ਉੱਪਰ ਕਰੋ', hi: '{name} ऊपर करें' },
  'Move {name} down': { pa: '{name} ਹੇਠਾਂ ਕਰੋ', hi: '{name} नीचे करें' },
  'Reset to default': { pa: 'ਪਹਿਲਾਂ ਵਰਗਾ ਕਰੋ', hi: 'पहले जैसा करें' },
  // Job 217: reused word for word from tables already in the app, so no new Punjabi or Hindi is written here.
  'Start': { pa: 'ਸ਼ੁਰੂ', hi: 'शुरू' }, // src/dailyhukamnama/logic.ts TEXT.start
  'Today': { pa: 'ਅੱਜ', hi: 'आज' }, // TEXT.today
  'Tomorrow': { pa: 'ਕੱਲ੍ਹ', hi: 'कल' }, // src/calendar/remindStrings.ts
  'All': { pa: 'ਸਾਰੀਆਂ', hi: 'सभी' }, // src/affirmations/everywhereText.ts
  // Screen names of Learn Gurmukhi / Punjabi and the Listen tab's Kirtan (status list B3). NEW: none of these has been
  // read by a native speaker yet. Drafts and notes for that check: docs/NATIVE-CHECK-SCREEN-NAMES.csv.
  'Learn Gurmukhi / Punjabi': { pa: 'ਗੁਰਮੁਖੀ / ਪੰਜਾਬੀ ਸਿੱਖੋ', hi: 'गुरमुखी / पंजाबी सीखें' }, // same words as the search page (src/search/logic.ts)
  'Alphabet and sounds': { pa: 'ਅੱਖਰ ਅਤੇ ਉਚਾਰਨ', hi: 'अक्षर और उच्चारण' },
  'The 35 letters, the vowel signs and letter practice.': { pa: '35 ਅੱਖਰ, ਲਗਾਂ-ਮਾਤਰਾਂ ਅਤੇ ਅੱਖਰਾਂ ਦਾ ਅਭਿਆਸ।', hi: '35 अक्षर, मात्राएँ और अक्षरों का अभ्यास।' },
  'Step by step from zero': { pa: 'ਬਿਲਕੁਲ ਸ਼ੁਰੂ ਤੋਂ, ਕਦਮ-ਦਰ-ਕਦਮ', hi: 'बिल्कुल शुरू से, कदम-दर-कदम' },
  'Never read Gurmukhi before? Learn it one small step at a time, from the first letter to the Mool Mantar.': { pa: 'ਕਦੇ ਗੁਰਮੁਖੀ ਨਹੀਂ ਪੜ੍ਹੀ? ਪਹਿਲੇ ਅੱਖਰ ਤੋਂ ਮੂਲ ਮੰਤਰ ਤੱਕ, ਇੱਕ-ਇੱਕ ਛੋਟਾ ਕਦਮ ਕਰਕੇ ਸਿੱਖੋ।', hi: 'कभी गुरमुखी नहीं पढ़ी? पहले अक्षर से मूल मंत्र तक, एक-एक छोटा कदम करके सीखें।' },
  'Step by step': { pa: 'ਕਦਮ-ਦਰ-ਕਦਮ', hi: 'कदम-दर-कदम' },
  'My progress': { pa: 'ਮੇਰੀ ਤਰੱਕੀ', hi: 'मेरी प्रगति' },
  'My progress in the games': { pa: 'ਖੇਡਾਂ ਵਿੱਚ ਮੇਰੀ ਤਰੱਕੀ', hi: 'खेलों में मेरी प्रगति' },
  'Kirtan': { pa: 'ਕੀਰਤਨ', hi: 'कीर्तन' }, // same words as the search page (src/search/scopes.ts)
  ...GAME_TEXT, // the falling notes game (feat_harm_game): new, needs a native check (WORKER-REPORT.md)
};

// Job 217: words shown on Home, Nitnem, Settings and Hukamnama that have no checked Punjabi or Hindi yet. They show in
// English until a native reader has read the drafts in docs/NATIVE-CHECK-217.csv; then move the line into the table above.
export const PENDING_NATIVE: readonly string[] = [
  // Home
  'Next up, {when}', 'Yesterday', 'in {n} days', '{n} days ago', 'Date to be verified', 'Starter date, not yet verified. Please check it with your Gurdwara.',
  'Now playing', 'Continue listening', 'From {time}', 'From {time} of {length}', '{n} min read', 'Learn Gurmukhi', 'Learn Punjabi',
  'Nanakshahi {date} (Bikrami: {bikrami})', 'Loading', 'Open to read it', // the Today block (src/home/TodayBlock.tsx)
  // Nitnem
  'Morning', 'Evening', 'Night', 'Morning Banis', 'Read today: {count} of {total}', 'Continue', 'Read', 'My Nitnem recordings',
  // Simran timer (src/simran/Timer.tsx)
  'Start meditating', 'Continue meditating', 'Pause',
  // Settings
  'Punjabi translation', 'Hindi translation', 'Remind me at {time}', 'Daily Nitnem reminder', 'Nitnem reminder',
  'Use the in-app keyboard on every text box',
  "English, Hindi and Punjabi keys, with Phonetic typing (English letters become Gurmukhi or Devanagari). When this is off your phone's own keyboard is used, and the globe in any text box opens the in-app keyboard.",
  'Off. Nothing is shown until you switch it on here.', 'Paused, so nothing is shown.', 'On, but the list has no lines, so nothing is shown.',
  'On, but switched off for this screen.', 'On. Faint words show behind screens, not over Gurbani.',
  'A calm voice reads your lines quietly. Start, voice, volume and Run all day.',
  'Custom goal: {n} (change it on the Simran tab)', 'Gurbani text from BaniDB. Gurdwara data © OpenStreetMap contributors.',
  // Round 3: Gurdwara cards (src/gurdwaras/PlaceCard.tsx) and Baby names (app/names.tsx). Drafts in NATIVE-CHECK-217.csv.
  'Timings', 'Langar served', 'Timings from OpenStreetMap. Please check with the Gurdwara.', 'Phone', 'Website', 'Details come from OpenStreetMap.', 'Address', 'Map', 'Directions', 'Share', 'Contact', 'Hide contact', "Use today's Hukamnama letter", "Looking up today's Hukamnama…", "No letter found in today's Hukamnama.", "Today's Hukamnama begins with the letter {letter}:", 'The Hukamnama of {date} begins with the letter {letter}:', 'Ang {n}', "Today's Hukamnama could not be loaded. Check the internet and try again.", 'No names starting with {letter} in the list yet.', 'Copy number', 'Number copied', 'Could not copy. Select the number to copy it.',
  // Hukamnama and the reader
  'Today is the Sangrand of {name}', 'Sangrand of {name}', "The month's pauri of Barah Maha Majh. {dates}", 'Nanakshahi: {a}. Bikrami: {b}.',
  '{month} (Nanakshahi)', '{month} (Bikrami)', '{month} (lunar month)', // src/review/sangrand.ts monthLabel
  'Loading…', 'Verse copied', 'Gurmukhi', 'English', 'Roman', 'Hindi meaning', 'Devanagari', 'Hindi script', 'Speed: {value}', 'Find',
  // Round 3: a Guru's page (app/guru/[id].tsx) and the drawn keyboard of Learn Harmonium (src/harmonium/tutor.tsx).
  'Gurpurabs', 'Dates from the Calendar. Tap one to open that day.', 'Last in the calendar: {date}', 'Historical Gurdwaras', 'Black keys here: {names}',
];

export const CHROME_KEYS = Object.keys(D);
export const CHROME_TEXT = D;

/** The face for words set in one style for every text (the tab bar's labels, a screen's header title), where typo()
 *  cannot look at each text. Mukta Mahee and Tiro Gurmukhi draw Gurmukhi and Latin but no Devanagari, so with Hindi
 *  chosen the words take the Hindi face of the same family (it draws Latin too, for a word still waiting for its Hindi). */
export const chromeFace = (lang: Lang, face: string, hindiFace: string) => (lang === 'hi' ? hindiFace : face);

/** The text for `en` in `lang`: English (the key itself) when the language is English, the switch is off, or no
 *  Punjabi/Hindi is written. `{name}` holes are filled from `values`. */
export function chromeText(lang: Lang, en: string, values?: Record<string, string | number>, enabled = true): string {
  const s = enabled && lang !== 'en' ? D[en]?.[lang] ?? en : en;
  return values ? s.replace(/\{(\w+)\}/g, (m, k) => (k in values ? String(values[k]) : m)) : s;
}
