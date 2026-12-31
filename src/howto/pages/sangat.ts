// "How this works": More, Search, Settings, account and help, Saved, Seva, Easy Home, News, Kirat and Professionals.
// Punjabi and Hindi are drafts until a native reader has checked them.
import { guide, s, w } from '../make.ts';

const PRO = w('Punjabi and Sikh Professionals', 'ਪੰਜਾਬੀ ਅਤੇ ਸਿੱਖ ਪੇਸ਼ੇਵਰ', 'पंजाबी और सिख पेशेवर');
const EASY = w('Easy mode', 'ਸੌਖਾ ਮੋਡ', 'आसान मोड');
const VOICE = w('Background voice', 'ਪਿੱਛੇ ਦੀ ਆਵਾਜ਼', 'पीछे की आवाज़');
const ADD_NAME = w('Add my name', 'ਆਪਣਾ ਨਾਂ ਦਰਜ ਕਰੋ', 'अपना नाम दर्ज करें');
const MY_ENTRY = w('My entry', 'ਮੇਰਾ ਨਾਂ', 'मेरा नाम');
const PROFESSION = w('Profession', 'ਪੇਸ਼ਾ', 'पेशा');
const BOARD = w('Sangat leaderboard', 'ਸੰਗਤ ਲਿਸਟ', 'संगत लिस्ट');
const JAPJI = w('Japji Sahib', 'ਜਪੁਜੀ ਸਾਹਿਬ', 'जपुजी साहिब');
const WEEK = w('This week', 'ਇਸ ਹਫ਼ਤੇ', 'इस हफ़्ते');
const MONTH = w('This month', 'ਇਸ ਮਹੀਨੇ', 'इस महीने');
const EVER = w('All time', 'ਸਾਰੇ ਸਮੇਂ', 'कुल समय');
const DOCTOR = w('Doctor', 'ਡਾਕਟਰ', 'डॉक्टर');
const ADVOCATE = w('Advocate', 'ਵਕੀਲ', 'वकील');
const COOK = w('Cook needed', 'ਰਸੋਈਏ ਦੀ ਲੋੜ ਹੈ', 'रसोइए की ज़रूरत है');
const THANKS = w('Thank you', 'ਧੰਨਵਾਦ', 'धन्यवाद');
const ASKS = w('It asks you first', 'ਇਹ ਪਹਿਲਾਂ ਪੁੱਛਦਾ ਹੈ', 'यह पहले पूछता है');
const ALARM = w('Gurbani alarm', 'ਗੁਰਬਾਣੀ ਅਲਾਰਮ', 'गुरबाणी अलार्म');
const PAGE_LANG = s('Language of this page', { k: 'pills', items: ['English', 'Punjabi', 'Hindi'], pick: 1 }, w(
  'Read this page in Punjabi, Hindi or English. Press here and choose.',
  'ਇਹ ਪੇਜ ਪੰਜਾਬੀ, ਹਿੰਦੀ ਜਾਂ ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ ਪੜ੍ਹੋ। ਇੱਥੇ ਦਬਾਓ ਅਤੇ ਚੁਣੋ।',
  'यह पेज पंजाबी, हिंदी या अंग्रेज़ी में पढ़ें। यहाँ दबाएँ और चुनें।'), { at: 'end' });

export default [
  guide('more', 'More', 'grid', w(
    'Every page of the app is here, in groups. Press a tile to open its page.',
    'ਐਪ ਦਾ ਹਰ ਪੇਜ ਇੱਥੇ ਹੈ, ਹਿੱਸਿਆਂ ਵਿੱਚ ਵੰਡਿਆ ਹੋਇਆ। ਪੇਜ ਖੋਲ੍ਹਣ ਲਈ ਉਸਦਾ ਖਾਨਾ ਦਬਾਓ।',
    'ऐप का हर पेज यहाँ है, हिस्सों में बँटा हुआ। पेज खोलने के लिए उसका खाना दबाएँ।'), [
    s('You open most', { k: 'tiles', items: [['mic', 'Katha'], ['vaja', 'Learn Harmonium'], ['reader', 'Gutkas and Pothi Sahib']], pick: 0 }, w(
      'What you open most comes to the top by itself, so it is quick to find next time. Only this phone counts it; nobody else sees it.',
      'ਜੋ ਤੁਸੀਂ ਸਭ ਤੋਂ ਵੱਧ ਖੋਲ੍ਹਦੇ ਹੋ, ਉਹ ਆਪੇ ਸਭ ਤੋਂ ਉੱਪਰ ਆ ਜਾਂਦਾ ਹੈ, ਤਾਂ ਜੋ ਅਗਲੀ ਵਾਰ ਛੇਤੀ ਮਿਲੇ। ਗਿਣਤੀ ਸਿਰਫ਼ ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਰਹਿੰਦੀ ਹੈ; ਹੋਰ ਕੋਈ ਨਹੀਂ ਵੇਖਦਾ।',
      'जो आप सबसे ज़्यादा खोलते हैं, वह अपने आप सबसे ऊपर आ जाता है, ताकि अगली बार जल्दी मिले। गिनती सिर्फ़ इस फ़ोन में रहती है; और कोई नहीं देखता।'), { at: 'top', on: ['more_used'] }),
    s('Gurbani and reading', { k: 'tiles', items: [['sunny', 'Hukamnama'], ['reader', 'Gutkas and Pothi Sahib'], ['shield-checkmark', 'Sankat Mochan Shabad'], ['albums', 'Granths'], ['paath-audio', 'Paath audio'], ['share-outline', 'Status cards']] }, w(
      'Read the day’s Hukamnama, banis, gutkas, shabads for a need and the Granths. Hear paath by different voices, and send cards with a line to others.',
      'ਅੱਜ ਦਾ ਹੁਕਮਨਾਮਾ, ਬਾਣੀਆਂ, ਗੁਟਕੇ, ਲੋੜ ਦੇ ਹਿਸਾਬ ਨਾਲ ਸ਼ਬਦ ਅਤੇ ਗ੍ਰੰਥ ਪੜ੍ਹੋ। ਵੱਖ-ਵੱਖ ਆਵਾਜ਼ਾਂ ਵਿੱਚ ਪਾਠ ਸੁਣੋ, ਅਤੇ ਪੰਗਤੀ ਵਾਲੇ ਕਾਰਡ ਦੂਜਿਆਂ ਨੂੰ ਭੇਜੋ।',
      'आज का हुकमनामा, बाणियाँ, गुटके, ज़रूरत के हिसाब से शबद और ग्रंथ पढ़ें। अलग-अलग आवाज़ों में पाठ सुनें, और लाइन वाले कार्ड दूसरों को भेजें।'), { at: 'top' }),
    s('Listen', { k: 'tiles', items: [['radio', 'Radio'], ['sunrise', 'Amritvela Trust'], ['flower', 'Meditative Gurbani'], ['tanpura', 'Kirtan library'], ['recording', 'Sing Kirtan']], pick: 3 }, w(
      'Live kirtan on Radio and Amritvela Trust, calm simran, and shabads by ragi or raag. Sing Kirtan shows the words while you sing.',
      'ਰੇਡੀਓ ਅਤੇ ਅੰਮ੍ਰਿਤ ਵੇਲਾ ਟਰੱਸਟ ਦਾ ਲਾਈਵ ਕੀਰਤਨ, ਸ਼ਾਂਤ ਸਿਮਰਨ, ਅਤੇ ਰਾਗੀ ਜਾਂ ਰਾਗ ਦੇ ਹਿਸਾਬ ਨਾਲ ਸ਼ਬਦ। “ਕੀਰਤਨ ਗਾਓ” ਵਿੱਚ ਗਾਉਂਦੇ ਸਮੇਂ ਬੋਲ ਸਾਹਮਣੇ ਦਿਸਦੇ ਹਨ।',
      'रेडियो और अमृत वेला ट्रस्ट का लाइव कीर्तन, शांत सिमरन, और रागी या राग के हिसाब से शबद। “कीर्तन गाएँ” में गाते समय बोल सामने दिखते हैं।'), { at: 'top' }),
    s('Katha and videos', { k: 'tiles', items: [['mic', 'Katha'], ['videocam', 'Videos'], ['musical-note', 'Dhadi Vaar and SikhSong'], ['megaphone', 'Speeches']] }, w(
      'Hear Gurbani explained by a speaker or for one bani. Watch videos, and hear dhadi vaars, Sikh songs and speeches.',
      'ਕਥਾਵਾਚਕ ਜਾਂ ਬਾਣੀ ਦੇ ਹਿਸਾਬ ਨਾਲ ਗੁਰਬਾਣੀ ਦੀ ਕਥਾ ਸੁਣੋ। ਵੀਡੀਓ ਵੇਖੋ, ਅਤੇ ਢਾਡੀ ਵਾਰਾਂ, ਸਿੱਖ ਗੀਤ ਅਤੇ ਭਾਸ਼ਣ ਸੁਣੋ।',
      'कथावाचक या बाणी के हिसाब से गुरबाणी की कथा सुनें। वीडियो देखें, और ढाडी वारें, सिख गीत और भाषण सुनें।'), { at: 'middle' }),
    s('Learn', { k: 'tiles', items: [['text', 'Learn Gurmukhi / Punjabi'], ['vaja', 'Learn Harmonium'], ['ear', 'Hear your lessons'], ['help-circle', 'Ask Sangat Saathi']] }, w(
      'Learn to read and speak Punjabi, and to play the harmonium. Lessons can be read aloud. Ask a question and get an answer.',
      'ਪੰਜਾਬੀ ਪੜ੍ਹਨਾ ਤੇ ਬੋਲਣਾ, ਅਤੇ ਹਾਰਮੋਨੀਅਮ ਵਜਾਉਣਾ ਸਿੱਖੋ। ਲੈਸਨ ਬੋਲ ਕੇ ਵੀ ਸੁਣਾਏ ਜਾਂਦੇ ਹਨ। ਸਵਾਲ ਪੁੱਛੋ ਅਤੇ ਜਵਾਬ ਪਾਓ।',
      'पंजाबी पढ़ना और बोलना, और हारमोनियम बजाना सीखें। लेसन बोलकर भी सुनाए जाते हैं। सवाल पूछें और जवाब पाएँ।'), { at: 'middle' }),
    s('History and Gurdwaras', { k: 'tiles', items: [['time', 'Sikh History'], ['location', 'Gurdwaras']] }, w(
      'Sikh History holds the Guru Sahiban, their families, sakhis, Gursikhs and Bhagats. Gurdwaras finds one near you.',
      '“ਸਿੱਖ ਇਤਿਹਾਸ” ਵਿੱਚ ਗੁਰੂ ਸਾਹਿਬਾਨ, ਉਨ੍ਹਾਂ ਦੇ ਪਰਿਵਾਰ, ਸਾਖੀਆਂ, ਗੁਰਸਿੱਖ ਅਤੇ ਭਗਤ ਹਨ। “ਗੁਰਦੁਆਰੇ” ਤੁਹਾਡੇ ਨੇੜੇ ਦਾ ਗੁਰਦੁਆਰਾ ਲੱਭਦਾ ਹੈ।',
      '“सिख इतिहास” में गुरु साहिबान, उनके परिवार, साखियाँ, गुरसिख और भगत हैं। “गुरुद्वारे” आपके पास का गुरुद्वारा खोजता है।'), { at: 'middle' }),
    s('Calendar and news', { k: 'tiles', items: [['calendar', 'Calendar'], ['newspaper', 'News']] }, w(
      'See the dates of Gurpurabs and special days, and read headlines from Punjabi and Sikh papers.',
      'ਗੁਰਪੁਰਬਾਂ ਅਤੇ ਖ਼ਾਸ ਦਿਨਾਂ ਦੀਆਂ ਤਾਰੀਖ਼ਾਂ ਵੇਖੋ, ਅਤੇ ਪੰਜਾਬੀ ਤੇ ਸਿੱਖ ਅਖ਼ਬਾਰਾਂ ਦੀਆਂ ਹੈੱਡਲਾਈਨਾਂ ਪੜ੍ਹੋ।',
      'गुरपुरब और ख़ास दिनों की तारीख़ें देखें, और पंजाबी और सिख अख़बारों की हेडलाइनें पढ़ें।'), { at: 'middle' }),
    s('Sangat', { k: 'tiles', items: [['business', 'Kirat Kamai'], ['person-add', PRO], ['happy', 'Baby names']] }, w(
      'Find work, a service or seva in Kirat Kamai, and a doctor or advocate in the list of professionals. Baby names gives names with meanings.',
      '“ਕਿਰਤ ਕਮਾਈ” ਵਿੱਚ ਕੰਮ, ਸਰਵਿਸ ਜਾਂ ਸੇਵਾ ਲੱਭੋ, ਅਤੇ ਪ੍ਰੋਫ਼ੈਸ਼ਨਲ ਲੋਕਾਂ ਦੀ ਲਿਸਟ ਵਿੱਚ ਡਾਕਟਰ ਜਾਂ ਵਕੀਲ। “ਬੱਚਿਆਂ ਦੇ ਨਾਮ” ਵਿੱਚ ਨਾਮ ਅਰਥਾਂ ਸਮੇਤ ਹਨ।',
      '“किरत कमाई” में काम, सर्विस या सेवा खोजें, और प्रोफ़ेशनल लोगों की लिस्ट में डॉक्टर या वकील। “बच्चों के नाम” में नाम अर्थ के साथ हैं।'), { at: 'end' }),
    s('Your things', { k: 'tiles', items: [['heart', 'Saved'], ['diya', 'Seva and streak'], ['leaf', 'Positive affirmations'], ['git-network', 'Family tree'], ['cloud-upload', 'Save my progress online']] }, w(
      'What you saved, the days you did paath, kind words for the day, and your family tree. You can also keep your lessons online for a new phone.',
      'ਤੁਹਾਡੀਆਂ ਸੇਵ ਕੀਤੀਆਂ ਚੀਜ਼ਾਂ, ਪਾਠ ਦੇ ਦਿਨ, ਦਿਨ ਲਈ ਚੰਗੇ ਬੋਲ, ਅਤੇ ਫ਼ੈਮਿਲੀ ਟ੍ਰੀ। ਨਵੇਂ ਫ਼ੋਨ ਲਈ ਲੈਸਨ ਆਨਲਾਈਨ ਵੀ ਰੱਖ ਸਕਦੇ ਹੋ।',
      'आपकी सेव की हुई चीज़ें, पाठ के दिन, दिन के लिए अच्छे बोल, और फ़ैमिली ट्री। नए फ़ोन के लिए लेसन ऑनलाइन भी रख सकते हैं।'), { at: 'end' }),
    s('Settings and help', { k: 'tiles', items: [['settings', 'Settings'], ['chatbox-ellipses', 'Send feedback'], ['information-circle', 'Credits']] }, w(
      'Change the language and the size of the letters, tell us about a mistake, and see whose text, kirtan and pictures the app uses.',
      'ਭਾਸ਼ਾ ਅਤੇ ਅੱਖਰਾਂ ਦਾ ਸਾਈਜ਼ ਬਦਲੋ, ਕੋਈ ਗ਼ਲਤੀ ਸਾਨੂੰ ਦੱਸੋ, ਅਤੇ ਵੇਖੋ ਕਿ ਪਾਠ, ਕੀਰਤਨ ਅਤੇ ਤਸਵੀਰਾਂ ਕਿਨ੍ਹਾਂ ਦੀਆਂ ਹਨ।',
      'भाषा और अक्षरों का साइज़ बदलें, कोई गलती हमें बताएँ, और देखें कि पाठ, कीर्तन और तस्वीरें किनकी हैं।'), { at: 'end' }),
  ], ['Gurbani and reading', 'Listen', 'Learn']),

  guide('search', 'Search', 'search', w(
    'Find anything in the app from one box: a page, a bani, a shabad, a sakhi or a name.',
    'ਇੱਕੋ ਡੱਬੇ ਤੋਂ ਐਪ ਵਿੱਚ ਕੁਝ ਵੀ ਲੱਭੋ: ਪੇਜ, ਬਾਣੀ, ਸ਼ਬਦ, ਸਾਖੀ ਜਾਂ ਨਾਮ।',
    'एक ही डिब्बे से ऐप में कुछ भी खोजें: पेज, बाणी, शबद, साखी या नाम।'), [
    s(w('Type what you want', 'ਜੋ ਚਾਹੀਦਾ ਹੈ ਲਿਖੋ', 'जो चाहिए वह लिखें'), { k: 'search', typed: 'Japji', found: [JAPJI, 'Katha'] }, w(
      'Type in Punjabi, Hindi or English letters. The results come while you type, and the best one stands first. Press it to open it.',
      'ਪੰਜਾਬੀ, ਹਿੰਦੀ ਜਾਂ ਅੰਗਰੇਜ਼ੀ ਅੱਖਰਾਂ ਵਿੱਚ ਲਿਖੋ। ਲਿਖਦੇ-ਲਿਖਦੇ ਨਤੀਜੇ ਆਉਂਦੇ ਹਨ, ਸਭ ਤੋਂ ਨੇੜਲਾ ਪਹਿਲਾਂ। ਖੋਲ੍ਹਣ ਲਈ ਉਸਨੂੰ ਦਬਾਓ।',
      'पंजाबी, हिंदी या अंग्रेज़ी अक्षरों में लिखें। लिखते-लिखते नतीजे आते हैं, सबसे सही पहले। खोलने के लिए उसे दबाएँ।'), { at: 'top' }),
    s(w('In-app keyboard', 'ਐਪ ਦਾ ਕੀਬੋਰਡ', 'ऐप का कीबोर्ड'), { k: 'icon', icon: 'globe', then: w('Punjabi letters open', 'ਪੰਜਾਬੀ ਅੱਖਰ ਖੁੱਲ੍ਹਦੇ ਹਨ', 'पंजाबी अक्षर खुलते हैं') }, w(
      'No Punjabi letters on your phone? Press the globe in the box, and the app shows Punjabi, Hindi and English keys.',
      'ਫ਼ੋਨ ਵਿੱਚ ਪੰਜਾਬੀ ਅੱਖਰ ਨਹੀਂ? ਡੱਬੇ ਵਿੱਚ ਗਲੋਬ ਦਬਾਓ, ਐਪ ਪੰਜਾਬੀ, ਹਿੰਦੀ ਅਤੇ ਅੰਗਰੇਜ਼ੀ ਅੱਖਰ ਵਿਖਾਏਗੀ।',
      'फ़ोन में पंजाबी अक्षर नहीं हैं? डिब्बे में ग्लोब दबाएँ, ऐप पंजाबी, हिंदी और अंग्रेज़ी अक्षर दिखाएगा।'), { at: 'top', on: ['keyboard'] }),
    s(w('Where to search', 'ਕਿੱਥੇ ਖੋਜਣਾ ਹੈ', 'कहाँ खोजना है'), { k: 'dropdown', label: w('Where to search', 'ਕਿੱਥੇ ਖੋਜਣਾ ਹੈ', 'कहाँ खोजना है'), items: ['All', 'Banis', 'Kirtan', 'Sakhis'], pick: 2 }, w(
      'Press this to look in one part only, like Kirtan or Sakhis. All looks everywhere.',
      'ਸਿਰਫ਼ ਇੱਕ ਹਿੱਸੇ ਵਿੱਚ ਲੱਭਣ ਲਈ ਇਹ ਦਬਾਓ, ਜਿਵੇਂ ਕੀਰਤਨ ਜਾਂ ਸਾਖੀਆਂ। “ਸਭ” ਹਰ ਥਾਂ ਲੱਭਦਾ ਹੈ।',
      'सिर्फ़ एक हिस्से में खोजने के लिए इसे दबाएँ, जैसे कीर्तन या साखियाँ। “सभी” हर जगह खोजता है।'), { at: 'top', on: ['search_scopes'] }),
    s(w('More search options', 'ਖੋਜ ਦੇ ਹੋਰ ਵਿਕਲਪ', 'खोज के और विकल्प'), { k: 'pills', items: ['English', 'Punjabi', 'Hindi'], pick: 1 }, w(
      'It opens three choices: the language of this page, which Granth the Gurbani comes from, and the letters and meanings shown under each line.',
      'ਇਹ ਤਿੰਨ ਆਪਸ਼ਨਾਂ ਖੋਲ੍ਹਦਾ ਹੈ: ਇਸ ਪੇਜ ਦੀ ਭਾਸ਼ਾ, ਗੁਰਬਾਣੀ ਕਿਸ ਗ੍ਰੰਥ ਵਿੱਚੋਂ, ਅਤੇ ਹਰ ਪੰਗਤੀ ਦੇ ਅੱਖਰ ਤੇ ਅਰਥ।',
      'यह तीन ऑप्शन खोलता है: इस पेज की भाषा, गुरबाणी किस ग्रंथ से, और हर लाइन के अक्षर और अर्थ।'), { at: 'top' }),
    s(w('See all', 'ਸਾਰੇ ਵੇਖੋ', 'सभी देखें'), { k: 'rows', items: ['Granths', 'Katha', 'Sakhis'], pick: 1 }, w(
      'The results stand in groups. Under each group, See all opens every result of that kind.',
      'ਨਤੀਜੇ ਹਿੱਸਿਆਂ ਵਿੱਚ ਹੁੰਦੇ ਹਨ। ਹਰ ਹਿੱਸੇ ਹੇਠਾਂ “ਸਾਰੇ ਵੇਖੋ” ਉਸ ਕਿਸਮ ਦੇ ਸਾਰੇ ਨਤੀਜੇ ਖੋਲ੍ਹਦਾ ਹੈ।',
      'नतीजे हिस्सों में होते हैं। हर हिस्से के नीचे “सभी देखें” उस तरह के सभी नतीजे खोलता है।'), { at: 'middle', on: ['search_scopes'] }),
    s(w('Continue where you left off', 'ਜਿੱਥੇ ਛੱਡਿਆ ਸੀ ਉੱਥੋਂ ਜਾਰੀ ਰੱਖੋ', 'जहाँ छोड़ा था वहीं से जारी रखें'), { k: 'button', icon: 'arrow-forward' }, w(
      'With nothing typed, the last page you opened stands here. One press takes you back to it.',
      'ਜਦੋਂ ਕੁਝ ਨਾ ਲਿਖਿਆ ਹੋਵੇ, ਤੁਹਾਡਾ ਆਖ਼ਰੀ ਖੋਲ੍ਹਿਆ ਪੇਜ ਇੱਥੇ ਹੁੰਦਾ ਹੈ। ਇੱਕ ਵਾਰ ਦਬਾ ਕੇ ਵਾਪਸ ਜਾਓ।',
      'जब कुछ न लिखा हो, आपका आख़िरी खोला हुआ पेज यहाँ होता है। एक बार दबाकर वापस जाएँ।'), { at: 'middle' }),
    s(w('Recent searches', 'ਹਾਲੀਆ ਖੋਜਾਂ', 'हाल की खोजें'), { k: 'rows', items: [JAPJI, 'Kirtan'], icon: 'time' }, w(
      'Your last searches and the pages you opened wait here. Press one to use it again, or the cross beside it to take it away.',
      'ਤੁਹਾਡੀਆਂ ਪਿਛਲੀਆਂ ਸਰਚਾਂ ਅਤੇ ਖੋਲ੍ਹੇ ਪੇਜ ਇੱਥੇ ਰਹਿੰਦੇ ਹਨ। ਫਿਰ ਵਰਤਣ ਲਈ ਦਬਾਓ, ਜਾਂ ਹਟਾਉਣ ਲਈ ਨਾਲ ਵਾਲਾ ਕਾਟਾ ਦਬਾਓ।',
      'आपकी पिछली खोजें और खोले हुए पेज यहाँ रहते हैं। फिर इस्तेमाल के लिए दबाएँ, या हटाने के लिए पास का क्रॉस दबाएँ।'), { at: 'middle' }),
    s(w('Clear all', 'ਸਭ ਮਿਟਾਓ', 'सब मिटाएँ'), { k: 'button', icon: 'trash', tone: 'ghost', then: w('Undo brings them back', '“ਵਾਪਸ ਲਿਆਓ” ਨਾਲ ਮੁੜ ਆਉਂਦੇ ਹਨ', '“वापस लाएँ” से लौट आते हैं') }, w(
      'It clears your whole history at once. Pressed by mistake? Press Undo right away. Your history stays on this phone only.',
      'ਇਹ ਸਾਰੀ ਹਿਸਟਰੀ ਇੱਕੋ ਵਾਰ ਮਿਟਾਉਂਦਾ ਹੈ। ਗ਼ਲਤੀ ਨਾਲ ਦਬਿਆ? ਤੁਰੰਤ “ਵਾਪਸ ਲਿਆਓ” ਦਬਾਓ। ਹਿਸਟਰੀ ਸਿਰਫ਼ ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਰਹਿੰਦੀ ਹੈ।',
      'यह सारी हिस्ट्री एक साथ मिटा देता है। गलती से दब गया? तुरंत “वापस लाएँ” दबाएँ। हिस्ट्री सिर्फ़ इसी फ़ोन में रहती है।'), { at: 'end' }),
  ], ['Banis', 'Kirtan', 'Sakhis']),

  guide('settings', 'Settings', 'settings', w(
    'Make the app the way you like it. Press a row to open its page.',
    'ਐਪ ਨੂੰ ਆਪਣੀ ਪਸੰਦ ਦੇ ਹਿਸਾਬ ਨਾਲ ਬਣਾਓ। ਪੇਜ ਖੋਲ੍ਹਣ ਲਈ ਕਤਾਰ ਦਬਾਓ।',
    'ऐप को अपनी पसंद के हिसाब से बनाएँ। पेज खोलने के लिए लाइन दबाएँ।'), [
    s('Text size and appearance', { k: 'rows', items: ['Text size and appearance', 'Reading and Simran', 'Language and typing'], icon: 'brush' }, w(
      'Here you make the words and the Gurbani bigger, choose a light or dark screen, and switch on Easy mode.',
      'ਇੱਥੇ ਐਪ ਅਤੇ ਗੁਰਬਾਣੀ ਦੇ ਅੱਖਰ ਵੱਡੇ ਕਰੋ, ਲਾਈਟ ਜਾਂ ਡਾਰਕ ਸਕਰੀਨ ਚੁਣੋ, ਅਤੇ ਸੌਖਾ ਮੋਡ ਚਾਲੂ ਕਰੋ।',
      'यहाँ ऐप और गुरबाणी के अक्षर बड़े करें, लाइट या डार्क स्क्रीन चुनें, और आसान मोड चालू करें।'), { at: 'top' }),
    s('Reading and Simran', { k: 'rows', items: ['Text size and appearance', 'Reading and Simran', 'Language and typing'], pick: 1, icon: 'book' }, w(
      'Choose the letters and meanings of the Gurbani, and how much simran you want to do each day.',
      'ਗੁਰਬਾਣੀ ਦੇ ਅੱਖਰ ਅਤੇ ਅਰਥ ਚੁਣੋ, ਅਤੇ ਇਹ ਕਿ ਤੁਸੀਂ ਹਰ ਦਿਨ ਕਿੰਨਾ ਸਿਮਰਨ ਕਰਨਾ ਹੈ।',
      'गुरबाणी के अक्षर और अर्थ चुनें, और यह भी कि आपको हर दिन कितना सिमरन करना है।'), { at: 'top' }),
    s('Language and typing', { k: 'rows', items: ['Reading and Simran', 'Language and typing', 'Reminders and alarm'], pick: 1, icon: 'language' }, w(
      'Change the whole app to Punjabi, Hindi or English, and choose the keyboard you type with.',
      'ਸਾਰੀ ਐਪ ਪੰਜਾਬੀ, ਹਿੰਦੀ ਜਾਂ ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ ਕਰੋ, ਅਤੇ ਲਿਖਣ ਲਈ ਕੀਬੋਰਡ ਚੁਣੋ।',
      'पूरे ऐप को पंजाबी, हिंदी या अंग्रेज़ी में करें, और लिखने का कीबोर्ड चुनें।'), { at: 'top' }),
    s('Reminders and alarm', { k: 'rows', items: ['Language and typing', 'Reminders and alarm', 'About the app'], pick: 1, icon: 'notifications' }, w(
      'Let the app remind you of the Hukamnama, Amrit Vela and Nitnem at the time you choose.',
      'ਐਪ ਤੁਹਾਨੂੰ ਹੁਕਮਨਾਮੇ, ਅੰਮ੍ਰਿਤ ਵੇਲੇ ਅਤੇ ਨਿਤਨੇਮ ਦੀ ਯਾਦ ਤੁਹਾਡੇ ਚੁਣੇ ਸਮੇਂ ’ਤੇ ਕਰਵਾਏਗੀ।',
      'ऐप आपको हुकमनामे, अमृत वेले और नितनेम की याद आपके चुने समय पर दिलाएगा।'), { at: 'middle' }),
    s('About the app', { k: 'rows', items: ['Reminders and alarm', 'About the app'], pick: 1, icon: 'information-circle' }, w(
      'Read the privacy policy, see who the text and pictures belong to, and look for new content.',
      'ਪ੍ਰਾਈਵੇਸੀ ਪਾਲਿਸੀ ਪੜ੍ਹੋ, ਵੇਖੋ ਕਿ ਪਾਠ ਅਤੇ ਤਸਵੀਰਾਂ ਕਿਨ੍ਹਾਂ ਦੀਆਂ ਹਨ, ਅਤੇ ਨਵੀਆਂ ਚੀਜ਼ਾਂ ਦੇਖੋ।',
      'प्राइवेसी पॉलिसी पढ़ें, देखें कि पाठ और तस्वीरें किनकी हैं, और नई चीज़ें देखें।'), { at: 'middle' }),
    s('Positive affirmations', { k: 'rows', items: ['Positive affirmations', VOICE], icon: 'leaf' }, w(
      'Short, kind words can show on the screen now and then. Press here to switch them on and to choose them.',
      'ਛੋਟੇ, ਚੰਗੇ ਬੋਲ ਕਦੇ-ਕਦੇ ਸਕਰੀਨ ’ਤੇ ਦਿਸ ਸਕਦੇ ਹਨ। ਚਾਲੂ ਕਰਨ ਅਤੇ ਚੁਣਨ ਲਈ ਇੱਥੇ ਦਬਾਓ।',
      'छोटे, अच्छे बोल बीच-बीच में स्क्रीन पर दिख सकते हैं। चालू करने और चुनने के लिए यहाँ दबाएँ।'), { at: 'middle', on: ['affirm_everywhere'] }),
    s(VOICE, { k: 'rows', items: ['Positive affirmations', VOICE], pick: 1, icon: 'volume-low' }, w(
      'A calm voice reads your lines quietly. Press here to start it and to choose the voice and how loud it is.',
      'ਇੱਕ ਸ਼ਾਂਤ ਆਵਾਜ਼ ਤੁਹਾਡੇ ਬੋਲ ਹੌਲੀ ਜਿਹੀ ਪੜ੍ਹਦੀ ਹੈ। ਸ਼ੁਰੂ ਕਰਨ ਅਤੇ ਆਵਾਜ਼ ਚੁਣਨ ਲਈ ਇੱਥੇ ਦਬਾਓ।',
      'एक शांत आवाज़ आपके बोल धीरे-धीरे पढ़ती है। शुरू करने और आवाज़ चुनने के लिए यहाँ दबाएँ।'), { at: 'middle', on: ['affirm_everywhere', 'bg_voice'] }),
    s('Save my progress online', { k: 'rows', items: ['Save my progress online'], icon: 'cloud-upload' }, w(
      'If you like, make an account here. Your harmonium and Punjabi lessons then come along to a new phone.',
      'ਜੇ ਚਾਹੋ, ਇੱਥੇ ਖਾਤਾ ਬਣਾਓ। ਫਿਰ ਤੁਹਾਡੇ ਹਾਰਮੋਨੀਅਮ ਅਤੇ ਪੰਜਾਬੀ ਦੇ ਲੈਸਨ ਨਵੇਂ ਫ਼ੋਨ ਵਿੱਚ ਵੀ ਮਿਲਣਗੇ।',
      'चाहें तो यहाँ खाता बनाएँ। फिर आपके हारमोनियम और पंजाबी के लेसन नए फ़ोन में भी मिलेंगे।'), { at: 'end', on: ['accounts'] }),
    s('My private library', { k: 'rows', items: ['My private library'], icon: 'musical-notes' }, w(
      'This row is only for the owner of the app, for their own recordings. Everyone else can leave it alone.',
      'ਇਹ ਕਤਾਰ ਸਿਰਫ਼ ਐਪ ਦੇ ਮਾਲਕ ਲਈ ਹੈ, ਉਨ੍ਹਾਂ ਦੀਆਂ ਆਪਣੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਲਈ। ਬਾਕੀ ਸਭ ਇਸਨੂੰ ਛੱਡ ਸਕਦੇ ਹਨ।',
      'यह लाइन सिर्फ़ ऐप के मालिक के लिए है, उनकी अपनी रिकॉर्डिंग के लिए। बाकी सब इसे छोड़ सकते हैं।'), { at: 'end', on: ['local_library'] }),
  ]),

  guide('settings?page=display', 'Text size and appearance', 'brush', w(
    'Make everything easier to see. Each change shows at once and is kept on this phone.',
    'ਸਭ ਕੁਝ ਵੇਖਣਾ ਸੌਖਾ ਕਰੋ। ਹਰ ਤਬਦੀਲੀ ਤੁਰੰਤ ਦਿਸਦੀ ਹੈ ਅਤੇ ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਯਾਦ ਰਹਿੰਦੀ ਹੈ।',
    'सब कुछ देखना आसान करें। हर बदलाव तुरंत दिखता है और इसी फ़ोन में याद रहता है।'), [
    s(EASY, { k: 'switch', label: EASY }, w(
      'Switch it on and Home becomes short, with a few big buttons. You can switch it off here at any time.',
      'ਇਸਨੂੰ ਚਾਲੂ ਕਰੋ, ਮੁੱਖ ਪੇਜ ਛੋਟਾ ਹੋ ਜਾਵੇਗਾ, ਕੁਝ ਵੱਡੇ ਬਟਨਾਂ ਨਾਲ। ਜਦੋਂ ਚਾਹੋ ਇੱਥੋਂ ਬੰਦ ਕਰੋ।',
      'इसे चालू करें, होम पेज छोटा हो जाएगा, कुछ बड़े बटनों के साथ। जब चाहें यहीं से बंद करें।'), { at: 'top' }),
    s('Size of the words in the app', { k: 'pills', items: ['Normal', 'Large', 'Larger', 'Very large'], pick: 2 }, w(
      'Choose how big the buttons, names and all the words of the app are. There are five sizes.',
      'ਚੁਣੋ ਕਿ ਬਟਨ, ਨਾਮ ਅਤੇ ਐਪ ਦੇ ਸਾਰੇ ਸ਼ਬਦ ਕਿੰਨੇ ਵੱਡੇ ਹੋਣ। ਪੰਜ ਸਾਈਜ਼ ਹਨ।',
      'चुनें कि बटन, नाम और ऐप के सभी शब्द कितने बड़े हों। पाँच साइज़ हैं।'), { at: 'top', on: ['display_settings'] }),
    s('Gurbani text size', { k: 'reading', does: 'bigger' }, w(
      'Press A+ for bigger Gurbani letters and A− for smaller ones. The word in the box shows the size.',
      'ਗੁਰਬਾਣੀ ਦੇ ਵੱਡੇ ਅੱਖਰਾਂ ਲਈ A+ ਅਤੇ ਛੋਟਿਆਂ ਲਈ A− ਦਬਾਓ। ਡੱਬੇ ਵਿਚਲਾ ਸ਼ਬਦ ਸਾਈਜ਼ ਵਿਖਾਉਂਦਾ ਹੈ।',
      'गुरबाणी के बड़े अक्षरों के लिए A+ और छोटे के लिए A− दबाएँ। डिब्बे में लिखा शब्द साइज़ दिखाता है।'), { at: 'middle' }),
    s('Light or dark', { k: 'pills', items: ['Light', 'Dark', 'Same as phone'], pick: 1 }, w(
      'Dark is easier on the eyes at night. Same as phone follows what your phone does.',
      'ਰਾਤ ਨੂੰ “ਗੂੜ੍ਹਾ” ਅੱਖਾਂ ਲਈ ਸੌਖਾ ਹੈ। “ਫ਼ੋਨ ਵਾਂਗ” ਤੁਹਾਡੇ ਫ਼ੋਨ ਦੇ ਨਾਲ ਚੱਲਦਾ ਹੈ।',
      'रात को “गहरा” आँखों के लिए आसान है। “फ़ोन जैसा” आपके फ़ोन के साथ चलता है।'), { at: 'middle', on: ['display_settings'] }),
    s('Dark mode', { k: 'switch', label: 'Dark mode' }, w(
      'Switch it on for a dark screen, which is easier on the eyes at night.',
      'ਡਾਰਕ ਸਕਰੀਨ ਲਈ ਇਸਨੂੰ ਚਾਲੂ ਕਰੋ। ਰਾਤ ਨੂੰ ਇਹ ਅੱਖਾਂ ਲਈ ਸੌਖੀ ਹੈ।',
      'डार्क स्क्रीन के लिए इसे चालू करें। रात को यह आँखों के लिए आसान है।'), { at: 'middle', off: ['display_settings'] }),
    s('Size of the meanings', { k: 'pills', items: ['Normal', 'Large', 'Larger'], pick: 1 }, w(
      'Under More options. Make the meaning under each line bigger, and with Line spacing put more room between the lines.',
      '“ਹੋਰ ਚੋਣਾਂ” ਹੇਠਾਂ। ਹਰ ਪੰਗਤੀ ਹੇਠਲਾ ਅਰਥ ਵੱਡਾ ਕਰੋ, ਅਤੇ “ਸਤਰਾਂ ਵਿਚਲੀ ਦੂਰੀ” ਨਾਲ ਪੰਗਤੀਆਂ ਵਿਚਕਾਰ ਥਾਂ ਵਧਾਓ।',
      '“और विकल्प” के नीचे। हर लाइन के नीचे का अर्थ बड़ा करें, और “पंक्तियों के बीच की दूरी” से जगह बढ़ाएँ।'), { at: 'middle', on: ['display_settings'] }),
    s('Less movement on the screen', { k: 'switch', label: 'Less movement on the screen' }, w(
      'Also under More options. If moving things on the screen trouble you, switch this on and they stay calm.',
      'ਇਹ ਵੀ “ਹੋਰ ਚੋਣਾਂ” ਹੇਠਾਂ। ਜੇ ਸਕਰੀਨ ’ਤੇ ਹਿੱਲਦੀਆਂ ਚੀਜ਼ਾਂ ਤੰਗ ਕਰਦੀਆਂ ਹਨ, ਤਾਂ ਇਸਨੂੰ ਚਾਲੂ ਕਰੋ।',
      'यह भी “और विकल्प” के नीचे। अगर स्क्रीन पर हिलती चीज़ें परेशान करती हैं, तो इसे चालू करें।'), { at: 'middle', on: ['display_settings'] }),
    s('Layout', { k: 'pills', items: ['Automatic', 'Phone layout', 'Wide layout'], pick: 2 }, w(
      'Only on a tablet or a computer, under More options. Choose a narrow or a wide page, and how wide the lines you read are.',
      'ਸਿਰਫ਼ ਟੈਬਲੇਟ ਜਾਂ ਕੰਪਿਊਟਰ ’ਤੇ, “ਹੋਰ ਚੋਣਾਂ” ਹੇਠਾਂ। ਤੰਗ ਜਾਂ ਚੌੜਾ ਪੇਜ ਚੁਣੋ, ਅਤੇ ਪੜ੍ਹਨ ਦੀ ਚੌੜਾਈ ਵੀ।',
      'सिर्फ़ टैबलेट या कंप्यूटर पर, “और विकल्प” के नीचे। तंग या चौड़ा पेज चुनें, और पढ़ने की चौड़ाई भी।'), { at: 'middle', on: ['display_settings'] }),
    s('Home page sections', { k: 'switch', label: 'News', off: true }, w(
      'Switch off what you do not want on Home. The arrows beside each part move it up or down.',
      'ਮੁੱਖ ਪੇਜ ’ਤੇ ਜੋ ਨਹੀਂ ਚਾਹੀਦਾ, ਉਹ ਬੰਦ ਕਰੋ। ਹਰ ਭਾਗ ਨਾਲ ਵਾਲੇ ਤੀਰ ਉਸਨੂੰ ਉੱਪਰ ਜਾਂ ਹੇਠਾਂ ਕਰਦੇ ਹਨ।',
      'होम पेज पर जो नहीं चाहिए, उसे बंद करें। हर भाग के पास के तीर उसे ऊपर या नीचे करते हैं।'), { at: 'end', on: ['display_settings'] }),
    s('Reset to default', { k: 'button', icon: 'refresh', tone: 'ghost', then: ASKS }, w(
      'Everything on this page goes back to how it was at the start. The app asks you first.',
      'ਇਸ ਪੇਜ ਦਾ ਸਭ ਕੁਝ ਉਵੇਂ ਹੋ ਜਾਂਦਾ ਹੈ ਜਿਵੇਂ ਸ਼ੁਰੂ ਵਿੱਚ ਸੀ। ਐਪ ਪਹਿਲਾਂ ਤੁਹਾਨੂੰ ਪੁੱਛਦੀ ਹੈ।',
      'इस पेज का सब कुछ वैसा हो जाता है जैसा शुरू में था। ऐप पहले आपसे पूछता है।'), { at: 'end', on: ['display_settings'] }),
    s('Put More back in its usual order', { k: 'rows', items: ['Put More back in its usual order'], icon: 'grid', right: 'none', then: ASKS }, w(
      'The pages at the top of More go back to their usual places, and the counting starts again.',
      '“ਹੋਰ” ਦੇ ਸਭ ਤੋਂ ਉੱਪਰਲੇ ਪੰਨੇ ਆਪਣੀ ਆਮ ਥਾਂ ’ਤੇ ਚਲੇ ਜਾਂਦੇ ਹਨ, ਅਤੇ ਗਿਣਤੀ ਨਵੇਂ ਸਿਰੇ ਤੋਂ ਸ਼ੁਰੂ ਹੁੰਦੀ ਹੈ।',
      '“और” के सबसे ऊपर वाले पेज अपनी आम जगह पर चले जाते हैं, और गिनती नए सिरे से शुरू होती है।'), { at: 'end', on: ['more_used'] }),
  ]),

  guide('settings?page=reading', 'Reading and Simran', 'book', w(
    'Choose how Gurbani looks on every page, and your goal for simran.',
    'ਚੁਣੋ ਕਿ ਹਰ ਪੇਜ ’ਤੇ ਗੁਰਬਾਣੀ ਕਿਵੇਂ ਦਿਸੇ, ਅਤੇ ਸਿਮਰਨ ਦਾ ਟੀਚਾ ਕਿੰਨਾ ਹੋਵੇ।',
    'चुनें कि हर पेज पर गुरबाणी कैसे दिखे, और सिमरन का लक्ष्य कितना हो।'), [
    s(w('Read the Gurbani in', 'ਗੁਰਬਾਣੀ ਪੜ੍ਹੋ', 'गुरबाणी पढ़ें'), { k: 'pills', items: ['Gurmukhi', w('Hindi letters', 'ਹਿੰਦੀ ਅੱਖਰ', 'हिंदी अक्षर'), w('English letters', 'ਅੰਗਰੇਜ਼ੀ ਅੱਖਰ', 'अंग्रेज़ी अक्षर')], pick: 1 }, w(
      'Choose the letters you can read. You can have more than one at the same time. It works on every Gurbani page.',
      'ਉਹ ਅੱਖਰ ਚੁਣੋ ਜੋ ਤੁਸੀਂ ਪੜ੍ਹ ਸਕਦੇ ਹੋ। ਇੱਕ ਤੋਂ ਵੱਧ ਵੀ ਚੁਣ ਸਕਦੇ ਹੋ। ਇਹ ਗੁਰਬਾਣੀ ਦੇ ਹਰ ਪੇਜ ’ਤੇ ਲੱਗਦਾ ਹੈ।',
      'वे अक्षर चुनें जो आप पढ़ सकते हैं। एक से ज़्यादा भी चुन सकते हैं। यह गुरबाणी के हर पेज पर लागू होता है।'), { at: 'top' }),
    s(w('Meaning under each line', 'ਹਰ ਪੰਗਤੀ ਹੇਠ ਅਰਥ', 'हर पंक्ति के नीचे अर्थ'), { k: 'reading', does: 'meaning' }, w(
      'Choose the meaning in Punjabi, Hindi or English: one, two, all three or none.',
      'ਅਰਥ ਪੰਜਾਬੀ, ਹਿੰਦੀ ਜਾਂ ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ ਚੁਣੋ: ਇੱਕ, ਦੋ, ਤਿੰਨੇ ਜਾਂ ਕੋਈ ਨਹੀਂ।',
      'अर्थ पंजाबी, हिंदी या अंग्रेज़ी में चुनें: एक, दो, तीनों या कोई नहीं।'), { at: 'top' }),
    s('Larivaar', { k: 'reading', does: 'join' }, w(
      'Switch it on and the words of a line are written joined together, with no space between them.',
      'ਇਸਨੂੰ ਚਾਲੂ ਕਰੋ, ਤਾਂ ਪੰਗਤੀ ਦੇ ਸ਼ਬਦ ਬਿਨਾਂ ਥਾਂ ਛੱਡੇ, ਜੁੜੇ ਹੋਏ ਲਿਖੇ ਜਾਂਦੇ ਹਨ।',
      'इसे चालू करें, तो लाइन के शब्द बिना जगह छोड़े, जुड़े हुए लिखे जाते हैं।'), { at: 'middle' }),
    s('Keep screen on while reading', { k: 'switch', label: 'Keep screen on while reading' }, w(
      'The screen does not go dark by itself in the middle of your paath.',
      'ਪਾਠ ਦੇ ਵਿਚਕਾਰ ਸਕਰੀਨ ਆਪੇ ਬੰਦ ਨਹੀਂ ਹੁੰਦੀ।',
      'पाठ के बीच में स्क्रीन अपने आप बंद नहीं होती।'), { at: 'middle', on: ['keep_awake'] }),
    s('Reset reading progress', { k: 'rows', items: ['Reset reading progress'], icon: 'refresh', right: 'none', then: ASKS }, w(
      'Every bani and Ang opens from the beginning again. What you saved and your simran counts stay as they are.',
      'ਹਰ ਬਾਣੀ ਅਤੇ ਅੰਗ ਫਿਰ ਸ਼ੁਰੂ ਤੋਂ ਖੁੱਲ੍ਹਦੇ ਹਨ। ਸੇਵ ਕੀਤੀਆਂ ਚੀਜ਼ਾਂ ਅਤੇ ਸਿਮਰਨ ਦੀ ਗਿਣਤੀ ਉਵੇਂ ਹੀ ਰਹਿੰਦੀ ਹੈ।',
      'हर बाणी और अंग फिर शुरू से खुलते हैं। सेव की हुई चीज़ें और सिमरन की गिनती वैसी ही रहती है।'), { at: 'middle' }),
    s(w('Meaning language by section', 'ਹਰ ਹਿੱਸੇ ਲਈ ਅਰਥ ਦੀ ਭਾਸ਼ਾ', 'हर हिस्से के लिए अर्थ की भाषा'), { k: 'rows', items: [w('Pangti of the day', 'ਅੱਜ ਦੀ ਪੰਗਤੀ', 'आज की पंक्ति'), 'Nitnem'], right: 'chevron-down', pick: 1 }, w(
      'Do you want another meaning only in Nitnem, or only for the Pangti of the day? Open this and choose it.',
      'ਕੀ ਸਿਰਫ਼ ਨਿਤਨੇਮ ਵਿੱਚ, ਜਾਂ ਸਿਰਫ਼ ਅੱਜ ਦੀ ਪੰਗਤੀ ਲਈ ਵੱਖਰਾ ਅਰਥ ਚਾਹੀਦਾ ਹੈ? ਇਹ ਖੋਲ੍ਹੋ ਅਤੇ ਚੁਣੋ।',
      'क्या सिर्फ़ नितनेम में, या सिर्फ़ आज की लाइन के लिए अलग अर्थ चाहिए? इसे खोलें और चुनें।'), { at: 'middle', on: ['meaning_by_section'] }),
    s('Simran goal', { k: 'dropdown', label: 'Usual goals', items: ['11', '108', '324', '1008'], pick: 1 }, w(
      'Type how many times you want to do simran in a day and press Set goal, or choose a number from Usual goals.',
      'ਲਿਖੋ ਕਿ ਦਿਨ ਵਿੱਚ ਕਿੰਨੀ ਵਾਰ ਸਿਮਰਨ ਕਰਨਾ ਹੈ ਅਤੇ “ਟੀਚਾ ਤੈਅ ਕਰੋ” ਦਬਾਓ, ਜਾਂ “ਆਮ ਟੀਚੇ” ਵਿੱਚੋਂ ਚੁਣੋ।',
      'लिखें कि दिन में कितनी बार सिमरन करना है और “लक्ष्य तय करें” दबाएँ, या “आम लक्ष्य” में से चुनें।'), { at: 'end' }),
  ]),

  guide('settings?page=language', 'Language and typing', 'language', w(
    'Choose the language of the app and the keyboard you write with.',
    'ਐਪ ਦੀ ਭਾਸ਼ਾ ਅਤੇ ਲਿਖਣ ਵਾਲਾ ਕੀਬੋਰਡ ਚੁਣੋ।',
    'ऐप की भाषा और लिखने का कीबोर्ड चुनें।'), [
    s('App language', { k: 'pills', items: ['English', 'Punjabi', 'Hindi'], pick: 1 }, w(
      'Press Punjabi, Hindi or English. All the words of the app change at once.',
      'ਪੰਜਾਬੀ, ਹਿੰਦੀ ਜਾਂ ਅੰਗਰੇਜ਼ੀ ਦਬਾਓ। ਐਪ ਦੇ ਸਾਰੇ ਸ਼ਬਦ ਤੁਰੰਤ ਬਦਲ ਜਾਂਦੇ ਹਨ।',
      'पंजाबी, हिंदी या अंग्रेज़ी दबाएँ। ऐप के सारे शब्द तुरंत बदल जाते हैं।'), { at: 'top', on: ['onboarding'] }),
    s('Repeat the welcome tour', { k: 'rows', items: ['Repeat the welcome tour'], icon: 'repeat' }, w(
      'The first pages you saw when the app was new come again: language, text size, reminders and a short tour.',
      'ਐਪ ਪਹਿਲੀ ਵਾਰ ਖੋਲ੍ਹਣ ’ਤੇ ਜੋ ਪੇਜ ਆਏ ਸਨ, ਉਹ ਫਿਰ ਆਉਂਦੇ ਹਨ: ਭਾਸ਼ਾ, ਅੱਖਰਾਂ ਦਾ ਸਾਈਜ਼, ਰਿਮਾਈਂਡਰ ਅਤੇ ਛੋਟਾ ਟੂਰ।',
      'पहली बार ऐप खोलने पर जो पेज आए थे, वे फिर आते हैं: भाषा, अक्षरों का साइज़, रिमाइंडर और छोटा टूर।'), { at: 'top', on: ['onboarding'] }),
    s('Use the in-app keyboard on every text box', { k: 'switch', label: 'Typing' }, w(
      'Switched on, the app’s own Punjabi, Hindi and English keys open wherever you type. Switched off, press the globe in a box to use them.',
      'ਚਾਲੂ ਹੋਵੇ ਤਾਂ ਜਿੱਥੇ ਵੀ ਲਿਖੋ, ਐਪ ਦੇ ਪੰਜਾਬੀ, ਹਿੰਦੀ ਅਤੇ ਅੰਗਰੇਜ਼ੀ ਅੱਖਰ ਖੁੱਲ੍ਹਦੇ ਹਨ। ਬੰਦ ਹੋਵੇ ਤਾਂ ਡੱਬੇ ਵਿੱਚ ਗਲੋਬ ਦਬਾਓ।',
      'चालू हो तो जहाँ भी लिखें, ऐप के पंजाबी, हिंदी और अंग्रेज़ी अक्षर खुलते हैं। बंद हो तो डिब्बे में ग्लोब दबाएँ।'), { at: 'middle', on: ['keyboard'] }),
  ]),

  guide('settings?page=reminders', 'Reminders and alarm', 'notifications', w(
    'Let the phone remind you of paath and the Hukamnama, at the time you want.',
    'ਫ਼ੋਨ ਤੁਹਾਨੂੰ ਪਾਠ ਅਤੇ ਹੁਕਮਨਾਮੇ ਦੀ ਯਾਦ ਕਰਵਾਏ, ਜਿਸ ਸਮੇਂ ਤੁਸੀਂ ਚਾਹੋ।',
    'फ़ोन आपको पाठ और हुकमनामे की याद दिलाए, जिस समय आप चाहें।'), [
    s(ALARM, { k: 'switch', label: ALARM }, w(
      'Set the time and switch it on. At that time a notice comes on the phone. Press it and your kirtan starts.',
      'ਸਮਾਂ ਚੁਣੋ ਅਤੇ ਚਾਲੂ ਕਰੋ। ਉਸ ਸਮੇਂ ਫ਼ੋਨ ’ਤੇ ਨੋਟੀਫ਼ਿਕੇਸ਼ਨ ਆਉਂਦੀ ਹੈ। ਉਸਨੂੰ ਦਬਾਓ, ਤੁਹਾਡਾ ਕੀਰਤਨ ਸ਼ੁਰੂ ਹੋ ਜਾਵੇਗਾ।',
      'समय चुनें और चालू करें। उस समय फ़ोन पर नोटिफ़िकेशन आती है। उसे दबाएँ, आपका कीर्तन शुरू हो जाएगा।'), { at: 'top', on: ['kirtan_alarm'], only: 'phone' }),
    s(w('Days of the alarm', 'ਅਲਾਰਮ ਦੇ ਦਿਨ', 'अलार्म के दिन'), { k: 'pills', items: [w('Mon', 'ਸੋਮ', 'सोम'), w('Tue', 'ਮੰਗਲ', 'मंगल'), w('Wed', 'ਬੁੱਧ', 'बुध')], pick: 2 }, w(
      'Press the days on which the alarm should come. Press a day again to leave it out.',
      'ਜਿਸ-ਜਿਸ ਦਿਨ ਅਲਾਰਮ ਚਾਹੀਦਾ ਹੈ, ਉਹ ਦਿਨ ਦਬਾਓ। ਕਿਸੇ ਦਿਨ ਨੂੰ ਕੱਢਣ ਲਈ ਫਿਰ ਦਬਾਓ।',
      'वे दिन दबाएँ जिन पर अलार्म आना चाहिए। किसी दिन को निकालने के लिए उसे फिर दबाएँ।'), { at: 'top', on: ['kirtan_alarm'], only: 'phone' }),
    s(w('Choose a kirtan', 'ਕੀਰਤਨ ਚੁਣੋ', 'कीर्तन चुनें'), { k: 'button', icon: 'musical-notes', tone: 'ghost' }, w(
      'Choose the kirtan or radio station you want to wake up to. Type its name to find it.',
      'ਉਹ ਕੀਰਤਨ ਜਾਂ ਰੇਡੀਓ ਸਟੇਸ਼ਨ ਚੁਣੋ ਜਿਸ ਨਾਲ ਤੁਸੀਂ ਜਾਗਣਾ ਚਾਹੁੰਦੇ ਹੋ। ਲੱਭਣ ਲਈ ਨਾਮ ਲਿਖੋ।',
      'वह कीर्तन या रेडियो स्टेशन चुनें जिससे आप जागना चाहते हैं। खोजने के लिए नाम लिखें।'), { at: 'top', on: ['kirtan_alarm'], only: 'phone' }),
    s(w('Open my Amritvela routine', 'ਮੇਰਾ ਅੰਮ੍ਰਿਤ ਵੇਲੇ ਦਾ ਨੇਮ ਖੋਲ੍ਹੋ', 'मेरा अमृत वेले का नियम खोलें'), { k: 'switch', label: w('Amritvela routine', 'ਅੰਮ੍ਰਿਤ ਵੇਲੇ ਦਾ ਨੇਮ', 'अमृत वेले का नियम') }, w(
      'Switch this on and the alarm also leads to your morning banis. The button under it lets you change them.',
      'ਇਸਨੂੰ ਚਾਲੂ ਕਰੋ, ਤਾਂ ਅਲਾਰਮ ਤੁਹਾਨੂੰ ਸਵੇਰ ਦੀਆਂ ਬਾਣੀਆਂ ਤੱਕ ਵੀ ਲੈ ਜਾਂਦਾ ਹੈ। ਹੇਠਲੇ ਬਟਨ ਨਾਲ ਉਹ ਬਦਲੋ।',
      'इसे चालू करें, तो अलार्म आपको सुबह की बाणियों तक भी ले जाता है। नीचे के बटन से उन्हें बदलें।'), { at: 'top', on: ['kirtan_alarm', 'amritvela_routine'], only: 'phone' }),
    s(w('Snooze', 'ਸਨੂਜ਼', 'स्नूज़'), { k: 'button', label: w('Test the alarm', 'ਅਲਾਰਮ ਪਰਖੋ', 'अलार्म जाँचें'), icon: 'notifications', tone: 'ghost' }, w(
      'Snooze is after how many minutes the alarm comes again: 5, 10 or 15. Press Test the alarm to see one in about 5 seconds.',
      'ਸਨੂਜ਼ ਦੱਸਦਾ ਹੈ ਕਿ ਅਲਾਰਮ ਕਿੰਨੇ ਮਿੰਟਾਂ ਬਾਅਦ ਫਿਰ ਆਵੇ: 5, 10 ਜਾਂ 15। “ਅਲਾਰਮ ਪਰਖੋ” ਦਬਾਓ, 5 ਕੁ ਸਕਿੰਟਾਂ ਵਿੱਚ ਇੱਕ ਆਵੇਗਾ।',
      'स्नूज़ बताता है कि अलार्म कितने मिनट बाद फिर आए: 5, 10 या 15। “अलार्म जाँचें” दबाएँ, करीब 5 सेकंड में एक आएगा।'), { at: 'top', on: ['kirtan_alarm'], only: 'phone' }),
    s('Turn on again', { k: 'button', icon: 'notifications' }, w(
      'If the phone stopped the app’s notices, a card here says so. Allow them in the phone, then press this.',
      'ਜੇ ਫ਼ੋਨ ਨੇ ਐਪ ਦੀਆਂ ਨੋਟੀਫ਼ਿਕੇਸ਼ਨਾਂ ਰੋਕ ਦਿੱਤੀਆਂ, ਤਾਂ ਇੱਥੇ ਇੱਕ ਕਾਰਡ ਦੱਸਦਾ ਹੈ। ਫ਼ੋਨ ਵਿੱਚ ਇਜਾਜ਼ਤ ਦਿਓ, ਫਿਰ ਇਹ ਦਬਾਓ।',
      'अगर फ़ोन ने ऐप की नोटिफ़िकेशन रोक दीं, तो यहाँ एक कार्ड बताता है। फ़ोन में परमिशन दें, फिर इसे दबाएँ।'), { at: 'top' }),
    s('Daily Hukamnama reminder', { k: 'switch', label: 'Hukamnama' }, w(
      'Switch it on and the app reminds you every day to read the Hukamnama.',
      'ਇਸਨੂੰ ਚਾਲੂ ਕਰੋ, ਐਪ ਹਰ ਰੋਜ਼ ਤੁਹਾਨੂੰ ਹੁਕਮਨਾਮਾ ਪੜ੍ਹਨ ਦੀ ਯਾਦ ਕਰਵਾਏਗੀ।',
      'इसे चालू करें, ऐप हर रोज़ आपको हुकमनामा पढ़ने की याद दिलाएगा।'), { at: 'middle' }),
    s('Amrit Vela reminder', { k: 'form', fields: ['Message'] }, w(
      'A reminder for the early morning. Under Change the time you can write the words you want to see in it.',
      'ਸਵੇਰੇ ਉੱਠਣ ਦੀ ਯਾਦ। “ਸਮਾਂ ਬਦਲੋ” ਹੇਠਾਂ ਤੁਸੀਂ ਆਪਣੀ ਪਸੰਦ ਦਾ ਮੈਸੇਜ ਵੀ ਲਿਖ ਸਕਦੇ ਹੋ।',
      'सुबह उठने की याद। “समय बदलें” के नीचे आप अपनी पसंद का मैसेज भी लिख सकते हैं।'), { at: 'middle' }),
    s('Daily Nitnem reminder', { k: 'switch', label: 'Nitnem' }, w(
      'Switch it on and the app reminds you of your Nitnem every day.',
      'ਇਸਨੂੰ ਚਾਲੂ ਕਰੋ, ਐਪ ਹਰ ਰੋਜ਼ ਨਿਤਨੇਮ ਦੀ ਯਾਦ ਕਰਵਾਏਗੀ।',
      'इसे चालू करें, ऐप हर रोज़ नितनेम की याद दिलाएगा।'), { at: 'middle', on: ['reminders_fix'] }),
    s('Change the time', { k: 'stepper', from: '6:00', to: '6:30' }, w(
      'It stands under each reminder. Open it and set the hour and the minutes.',
      'ਇਹ ਹਰ ਰਿਮਾਈਂਡਰ ਦੇ ਹੇਠਾਂ ਹੈ। ਇਸਨੂੰ ਖੋਲ੍ਹੋ ਅਤੇ ਘੰਟਾ ਤੇ ਮਿੰਟ ਚੁਣੋ।',
      'यह हर रिमाइंडर के नीचे है। इसे खोलें और घंटा और मिनट चुनें।'), { at: 'middle' }),
    s('Send test notification', { k: 'button', icon: 'notifications', tone: 'ghost', then: w('One comes in about 5 seconds', '5 ਕੁ ਸਕਿੰਟਾਂ ਵਿੱਚ ਇੱਕ ਆਉਂਦੀ ਹੈ', 'करीब 5 सेकंड में एक आती है') }, w(
      'Press it to see whether reminders reach your phone. If they are not allowed, the app tells you what to do.',
      'ਇਹ ਵੇਖਣ ਲਈ ਦਬਾਓ ਕਿ ਨੋਟੀਫ਼ਿਕੇਸ਼ਨਾਂ ਫ਼ੋਨ ਤੱਕ ਪਹੁੰਚਦੀਆਂ ਹਨ। ਜੇ ਇਜਾਜ਼ਤ ਨਹੀਂ, ਤਾਂ ਐਪ ਦੱਸਦੀ ਹੈ ਕਿ ਕੀ ਕਰਨਾ ਹੈ।',
      'यह देखने के लिए दबाएँ कि नोटिफ़िकेशन फ़ोन तक पहुँचती हैं। परमिशन न हो, तो ऐप बताता है कि क्या करना है।'), { at: 'middle' }),
    s('When something new comes', { k: 'switch', label: 'Hukamnama' }, w(
      'The app can tell you when today’s Hukamnama comes. For News alerts, press its row and choose the papers.',
      'ਅੱਜ ਦਾ ਹੁਕਮਨਾਮਾ ਆਉਣ ’ਤੇ ਐਪ ਦੱਸ ਸਕਦੀ ਹੈ। “ਖ਼ਬਰਾਂ ਦੀਆਂ ਸੂਚਨਾਵਾਂ” ਲਈ ਉਸਦੀ ਕਤਾਰ ਦਬਾਓ ਅਤੇ ਅਖ਼ਬਾਰ ਚੁਣੋ।',
      'आज का हुकमनामा आने पर ऐप बता सकता है। “समाचार सूचनाएँ” के लिए उसकी लाइन दबाएँ और अख़बार चुनें।'), { at: 'end', on: ['hukamnama_alert'] }),
    s('Quiet at night', { k: 'switch', label: 'Quiet at night' }, w(
      'With one of these alerts on, this row shows too. Switch it on and no alert comes from 10 at night to 6 in the morning.',
      'ਜਦੋਂ ਇਹਨਾਂ ਵਿੱਚੋਂ ਕੋਈ ਨੋਟੀਫ਼ਿਕੇਸ਼ਨ ਚਾਲੂ ਹੋਵੇ, ਇਹ ਕਤਾਰ ਵੀ ਦਿਸਦੀ ਹੈ। ਇਸ ਨਾਲ ਰਾਤ 10 ਤੋਂ ਸਵੇਰੇ 6 ਵਜੇ ਤੱਕ ਨੋਟੀਫ਼ਿਕੇਸ਼ਨ ਨਹੀਂ ਆਉਂਦੀ।',
      'जब इनमें से कोई नोटिफ़िकेशन चालू हो, यह लाइन भी दिखती है। इससे रात 10 से सुबह 6 बजे तक नोटिफ़िकेशन नहीं आती।'), { at: 'end', on: ['hukamnama_alert'] }),
  ]),

  guide('settings?page=about', 'About the app', 'information-circle', w(
    'What the app does with your information, whose work it uses, and which version you have.',
    'ਐਪ ਤੁਹਾਡੀ ਜਾਣਕਾਰੀ ਨਾਲ ਕੀ ਕਰਦੀ ਹੈ, ਕਿਨ੍ਹਾਂ ਦਾ ਕੰਮ ਵਰਤਦੀ ਹੈ, ਅਤੇ ਤੁਹਾਡੇ ਕੋਲ ਕਿਹੜਾ ਵਰਜਨ ਹੈ।',
    'ऐप आपकी जानकारी के साथ क्या करता है, किनका काम इस्तेमाल करता है, और आपके पास कौन-सा वर्शन है।'), [
    s('App version', { k: 'rows', items: ['App version'], icon: 'information-circle', right: 'none' }, w(
      'This row shows which version you have. In the phone app, the row under it looks for a newer one.',
      'ਇੱਥੇ ਲਿਖਿਆ ਹੈ ਕਿ ਤੁਹਾਡੇ ਕੋਲ ਕਿਹੜਾ ਵਰਜਨ ਹੈ। ਫ਼ੋਨ ਵਾਲੀ ਐਪ ਵਿੱਚ, ਇਸਦੇ ਹੇਠਲੀ ਲਾਈਨ ਨਵਾਂ ਵਰਜਨ ਲੱਭਦੀ ਹੈ।',
      'यहाँ लिखा है कि आपके पास कौन-सा वर्शन है। फ़ोन वाले ऐप में, इसके नीचे की लाइन नया वर्शन खोजती है।'), { at: 'top' }),
    s('Privacy policy', { k: 'rows', items: ['Privacy policy'], icon: 'lock-closed' }, w(
      'Press it to read what stays on your phone and what is sent.',
      'ਇਹ ਪੜ੍ਹਨ ਲਈ ਦਬਾਓ ਕਿ ਤੁਹਾਡੇ ਫ਼ੋਨ ਵਿੱਚ ਕੀ ਰਹਿੰਦਾ ਹੈ ਅਤੇ ਕੀ ਭੇਜਿਆ ਜਾਂਦਾ ਹੈ।',
      'यह पढ़ने के लिए दबाएँ कि आपके फ़ोन में क्या रहता है और क्या भेजा जाता है।'), { at: 'top' }),
    s('Credits', { k: 'rows', items: ['Credits'], icon: 'information-circle' }, w(
      'Press it to see who the text, kirtan, pictures and fonts come from.',
      'ਇਹ ਵੇਖਣ ਲਈ ਦਬਾਓ ਕਿ ਪਾਠ, ਕੀਰਤਨ, ਤਸਵੀਰਾਂ ਅਤੇ ਫੌਂਟ ਕਿਨ੍ਹਾਂ ਤੋਂ ਹਨ।',
      'यह देखने के लिए दबाएँ कि पाठ, कीर्तन, तस्वीरें और फ़ॉन्ट किनके हैं।'), { at: 'top', on: ['credits_page'] }),
    s('Check for new content', { k: 'rows', items: ['Check for new content'], icon: 'refresh', right: 'none' }, w(
      'Press it to get the newest content now, such as new kirtan and news.',
      'ਨਵੀਆਂ ਚੀਜ਼ਾਂ, ਜਿਵੇਂ ਨਵਾਂ ਕੀਰਤਨ ਅਤੇ ਖ਼ਬਰਾਂ, ਹੁਣੇ ਲੈਣ ਲਈ ਇਹ ਦਬਾਓ।',
      'नई चीज़ें, जैसे नया कीर्तन और ख़बरें, अभी लेने के लिए इसे दबाएँ।'), { at: 'middle' }),
  ]),

  guide('account', 'Save my progress online', 'cloud-upload', w(
    'An account is only if you want it. It takes your lessons to a new phone. The app works fully without one.',
    'ਖਾਤਾ ਸਿਰਫ਼ ਤੁਹਾਡੀ ਮਰਜ਼ੀ ਹੈ। ਇਹ ਤੁਹਾਡੇ ਲੈਸਨ ਨਵੇਂ ਫ਼ੋਨ ਵਿੱਚ ਲੈ ਜਾਂਦਾ ਹੈ। ਐਪ ਇਸ ਤੋਂ ਬਿਨਾਂ ਵੀ ਪੂਰੀ ਚੱਲਦੀ ਹੈ।',
    'खाता सिर्फ़ आपकी मर्ज़ी है। यह आपके लेसन नए फ़ोन में ले जाता है। ऐप इसके बिना भी पूरा चलता है।'), [
    s(w('Make an account', 'ਖਾਤਾ ਬਣਾਓ', 'खाता बनाएँ'), { k: 'form', fields: [w('Username or email', 'ਯੂਜ਼ਰਨੇਮ ਜਾਂ ਈਮੇਲ', 'यूज़रनेम या ईमेल'), w('Password', 'ਪਾਸਵਰਡ', 'पासवर्ड')], send: w('Make my account', 'ਮੇਰਾ ਖਾਤਾ ਬਣਾਓ', 'मेरा खाता बनाएँ') }, w(
      'Choose a name and a password of at least 8 letters, and type the password twice. Press Show to see what you typed.',
      'ਇੱਕ ਨਾਮ ਅਤੇ ਘੱਟੋ-ਘੱਟ 8 ਅੱਖਰਾਂ ਦਾ ਪਾਸਵਰਡ ਚੁਣੋ, ਅਤੇ ਪਾਸਵਰਡ ਦੋ ਵਾਰ ਲਿਖੋ। ਲਿਖਿਆ ਵੇਖਣ ਲਈ “ਦਿਖਾਓ” ਦਬਾਓ।',
      'एक नाम और कम से कम 8 अक्षरों का पासवर्ड चुनें, और पासवर्ड दो बार लिखें। लिखा हुआ देखने के लिए “दिखाएँ” दबाएँ।'), { at: 'top', on: ['accounts'] }),
    s(w('I have read this', 'ਮੈਂ ਇਹ ਪੜ੍ਹ ਲਿਆ ਹੈ', 'मैंने यह पढ़ लिया है'), { k: 'icon', icon: 'square', after: 'checkbox' }, w(
      'A card says what is kept online and what is not. Read it, then press this small box. Without it no account is made.',
      'ਇੱਕ ਕਾਰਡ ਦੱਸਦਾ ਹੈ ਕਿ ਆਨਲਾਈਨ ਕੀ ਰੱਖਿਆ ਜਾਂਦਾ ਹੈ ਅਤੇ ਕੀ ਨਹੀਂ। ਪੜ੍ਹੋ, ਫਿਰ ਇਹ ਛੋਟਾ ਖਾਨਾ ਦਬਾਓ। ਇਸ ਤੋਂ ਬਿਨਾਂ ਖਾਤਾ ਨਹੀਂ ਬਣਦਾ।',
      'एक कार्ड बताता है कि ऑनलाइन क्या रखा जाता है और क्या नहीं। पढ़ें, फिर यह छोटा खाना दबाएँ। इसके बिना खाता नहीं बनता।'), { at: 'top', on: ['accounts'] }),
    s(w('Your recovery code', 'ਤੁਹਾਡਾ ਰਿਕਵਰੀ ਕੋਡ', 'आपका रिकवरी कोड'), { k: 'button', label: w('Copy the code', 'ਕੋਡ ਕਾਪੀ ਕਰੋ', 'कोड कॉपी करें'), icon: 'copy', tone: 'ghost' }, w(
      'After making the account you see a code, once only. Copy it or write it on paper. You need it if you forget the password.',
      'ਖਾਤਾ ਬਣਨ ਤੋਂ ਬਾਅਦ ਇੱਕ ਕੋਡ ਸਿਰਫ਼ ਇੱਕ ਵਾਰ ਦਿਸਦਾ ਹੈ। ਕਾਪੀ ਕਰੋ ਜਾਂ ਕਾਗਜ਼ ’ਤੇ ਲਿਖੋ। ਪਾਸਵਰਡ ਭੁੱਲਣ ’ਤੇ ਇਹ ਕੰਮ ਆਉਂਦਾ ਹੈ।',
      'खाता बनने के बाद एक कोड सिर्फ़ एक बार दिखता है। कॉपी करें या काग़ज़ पर लिखें। पासवर्ड भूलने पर यह काम आता है।'), { at: 'middle', on: ['accounts'] }),
    s(w('I already have an account', 'ਮੇਰਾ ਖਾਤਾ ਪਹਿਲਾਂ ਹੀ ਹੈ', 'मेरा खाता पहले से है'), { k: 'button', icon: 'log-in', tone: 'ghost' }, w(
      'On a new phone press this, type your name and password, and press Sign in. Your progress comes to this phone.',
      'ਨਵੇਂ ਫ਼ੋਨ ’ਤੇ ਇਹ ਦਬਾਓ, ਆਪਣਾ ਨਾਮ ਤੇ ਪਾਸਵਰਡ ਲਿਖੋ, ਅਤੇ “ਸਾਈਨ ਇਨ ਕਰੋ” ਦਬਾਓ। ਤੁਹਾਡੀ ਤਰੱਕੀ ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਆ ਜਾਂਦੀ ਹੈ।',
      'नए फ़ोन पर इसे दबाएँ, अपना नाम और पासवर्ड लिखें, और “साइन इन करें” दबाएँ। आपकी प्रोग्रेस इस फ़ोन में आ जाती है।'), { at: 'top' }),
    s(w('I forgot my password', 'ਮੈਂ ਪਾਸਵਰਡ ਭੁੱਲ ਗਿਆ', 'मैं पासवर्ड भूल गया'), { k: 'form', fields: [w('Recovery code', 'ਰਿਕਵਰੀ ਕੋਡ', 'रिकवरी कोड'), w('New password', 'ਨਵਾਂ ਪਾਸਵਰਡ', 'नया पासवर्ड')] }, w(
      'On the sign in page. Type the code you kept and choose a new password.',
      'ਸਾਈਨ ਇਨ ਵਾਲੇ ਪੇਜ ’ਤੇ। ਆਪਣਾ ਸੇਵ ਕੀਤਾ ਕੋਡ ਲਿਖੋ ਅਤੇ ਨਵਾਂ ਪਾਸਵਰਡ ਚੁਣੋ।',
      'साइन इन वाले पेज पर। अपना सेव किया हुआ कोड लिखें और नया पासवर्ड चुनें।'), { at: 'end' }),
    s(w('Save now', 'ਹੁਣੇ ਸੰਭਾਲੋ', 'अभी सहेजें'), { k: 'button', icon: 'cloud-upload' }, w(
      'Once you are signed in, your progress is saved by itself. Press this to save it at once. The time of the last saving stands above.',
      'ਸਾਈਨ ਇਨ ਹੋਣ ਤੋਂ ਬਾਅਦ ਤਰੱਕੀ ਆਪੇ ਸੇਵ ਹੋ ਜਾਂਦੀ ਹੈ। ਤੁਰੰਤ ਸੇਵ ਕਰਨ ਲਈ ਇਹ ਦਬਾਓ। ਪਿਛਲੀ ਵਾਰ ਦਾ ਸਮਾਂ ਉੱਪਰ ਲਿਖਿਆ ਹੈ।',
      'साइन इन होने के बाद प्रोग्रेस अपने आप सेव हो जाती है। तुरंत सेव करने के लिए इसे दबाएँ। पिछली बार का समय ऊपर लिखा है।'), { at: 'top', on: ['accounts'] }),
    s(w('Download my data', 'ਮੇਰਾ ਡੇਟਾ ਡਾਊਨਲੋਡ ਕਰੋ', 'मेरा डेटा डाउनलोड करें'), { k: 'rows', items: [w('Download my data', 'ਮੇਰਾ ਡੇਟਾ ਡਾਊਨਲੋਡ ਕਰੋ', 'मेरा डेटा डाउनलोड करें')], icon: 'download' }, w(
      'It gives you a file with everything kept online for you.',
      'ਇਹ ਤੁਹਾਨੂੰ ਇੱਕ ਫ਼ਾਈਲ ਦਿੰਦਾ ਹੈ ਜਿਸ ਵਿੱਚ ਤੁਹਾਡਾ ਆਨਲਾਈਨ ਸੇਵ ਕੀਤਾ ਸਭ ਕੁਝ ਹੈ।',
      'यह आपको एक फ़ाइल देता है जिसमें आपका ऑनलाइन सेव किया हुआ सब कुछ है।'), { at: 'middle' }),
    s(w('Sign out on this phone', 'ਇਸ ਫ਼ੋਨ ਤੇ ਸਾਈਨ ਆਊਟ ਕਰੋ', 'इस फ़ोन पर साइन आउट करें'), { k: 'rows', items: [w('Sign out on this phone', 'ਇਸ ਫ਼ੋਨ ਤੇ ਸਾਈਨ ਆਊਟ ਕਰੋ', 'इस फ़ोन पर साइन आउट करें')], icon: 'arrow-forward' }, w(
      'It leaves the account on this phone. Your lessons stay here, and you can sign in again later.',
      'ਇਹ ਇਸ ਫ਼ੋਨ ’ਤੇ ਖਾਤੇ ਵਿੱਚੋਂ ਬਾਹਰ ਕਰਦਾ ਹੈ। ਤੁਹਾਡੇ ਲੈਸਨ ਇੱਥੇ ਹੀ ਰਹਿੰਦੇ ਹਨ, ਅਤੇ ਤੁਸੀਂ ਫਿਰ ਸਾਈਨ ਇਨ ਕਰ ਸਕਦੇ ਹੋ।',
      'यह इस फ़ोन पर खाते से बाहर करता है। आपके लेसन यहीं रहते हैं, और आप फिर साइन इन कर सकते हैं।'), { at: 'end' }),
    s(w('Delete my account', 'ਮੇਰਾ ਖਾਤਾ ਮਿਟਾਓ', 'मेरा खाता हटाएँ'), { k: 'rows', items: [w('Delete my account', 'ਮੇਰਾ ਖਾਤਾ ਮਿਟਾਓ', 'मेरा खाता हटाएँ')], icon: 'trash' }, w(
      'It takes away the account and everything kept online, for good. It asks for your password first. What is on this phone stays.',
      'ਇਹ ਖਾਤਾ ਅਤੇ ਆਨਲਾਈਨ ਸੇਵ ਕੀਤਾ ਸਭ ਕੁਝ ਹਮੇਸ਼ਾ ਲਈ ਮਿਟਾਉਂਦਾ ਹੈ। ਪਹਿਲਾਂ ਪਾਸਵਰਡ ਪੁੱਛਦਾ ਹੈ। ਇਸ ਫ਼ੋਨ ਵਾਲਾ ਸਭ ਰਹਿੰਦਾ ਹੈ।',
      'यह खाता और ऑनलाइन सेव किया हुआ सब कुछ हमेशा के लिए मिटा देता है। पहले पासवर्ड पूछता है। इस फ़ोन का सब कुछ रहता है।'), { at: 'end' }),
  ]),

  guide('feedback', 'Send feedback', 'chatbox-ellipses', w(
    'Tell us about a mistake, something that does not work, or an idea. Every message is read.',
    'ਕੋਈ ਗ਼ਲਤੀ, ਕੋਈ ਚੀਜ਼ ਜੋ ਨਹੀਂ ਚੱਲਦੀ, ਜਾਂ ਕੋਈ ਸੁਝਾਅ ਸਾਨੂੰ ਦੱਸੋ। ਹਰ ਮੈਸੇਜ ਪੜ੍ਹਿਆ ਜਾਂਦਾ ਹੈ।',
    'कोई गलती, कोई चीज़ जो नहीं चलती, या कोई सुझाव हमें बताएँ। हर मैसेज पढ़ा जाता है।'), [
    s(w('What is it about?', 'ਇਹ ਕਿਸ ਬਾਰੇ ਹੈ?', 'यह किस बारे में है?'), { k: 'dropdown', label: w('What is it about?', 'ਇਹ ਕਿਸ ਬਾਰੇ ਹੈ?', 'यह किस बारे में है?'), items: [w('Gurbani or text mistake', 'ਗੁਰਬਾਣੀ ਜਾਂ ਲਿਖਤ ਦੀ ਗ਼ਲਤੀ', 'गुरबाणी या लिखावट की गलती'), w('Kirtan or audio problem', 'ਕੀਰਤਨ ਜਾਂ ਆਵਾਜ਼ ਦੀ ਸਮੱਸਿਆ', 'कीर्तन या आवाज़ की समस्या'), w('Idea', 'ਵਿਚਾਰ', 'विचार')] }, w(
      'Press here first and choose: a mistake in the text, a sound problem, an app problem or an idea.',
      'ਪਹਿਲਾਂ ਇੱਥੇ ਦਬਾਓ ਅਤੇ ਚੁਣੋ: ਲਿਖਤ ਦੀ ਗ਼ਲਤੀ, ਆਵਾਜ਼ ਦੀ ਸਮੱਸਿਆ, ਐਪ ਵਿੱਚ ਨੁਕਸ ਜਾਂ ਸੁਝਾਅ।',
      'पहले यहाँ दबाएँ और चुनें: लिखावट की गलती, आवाज़ की समस्या, ऐप में खराबी या सुझाव।'), { at: 'top' }),
    s(w('Your message', 'ਤੁਹਾਡਾ ਸੁਨੇਹਾ', 'आपका संदेश'), { k: 'form', fields: [w('Your message', 'ਤੁਹਾਡਾ ਸੁਨੇਹਾ', 'आपका संदेश')] }, w(
      'Write in Punjabi, Hindi or English. If it is about a bani, an Ang or a shabad, please say which one.',
      'ਪੰਜਾਬੀ, ਹਿੰਦੀ ਜਾਂ ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ ਲਿਖੋ। ਜੇ ਕਿਸੇ ਬਾਣੀ, ਅੰਗ ਜਾਂ ਸ਼ਬਦ ਬਾਰੇ ਹੈ, ਤਾਂ ਦੱਸੋ ਕਿ ਕਿਹੜਾ।',
      'पंजाबी, हिंदी या अंग्रेज़ी में लिखें। अगर किसी बाणी, अंग या शबद के बारे में है, तो बताएँ कि कौन-सा।'), { at: 'middle' }),
    s(w('Your name or contact (optional)', 'ਤੁਹਾਡਾ ਨਾਮ ਜਾਂ ਸੰਪਰਕ (ਜ਼ਰੂਰੀ ਨਹੀਂ)', 'आपका नाम या संपर्क (ज़रूरी नहीं)'), { k: 'form', fields: [w('Your name or contact', 'ਤੁਹਾਡਾ ਨਾਮ ਜਾਂ ਸੰਪਰਕ', 'आपका नाम या संपर्क')] }, w(
      'Fill this in only if you want an answer. Leave it empty if you do not want to give your name.',
      'ਇਹ ਸਿਰਫ਼ ਤਾਂ ਭਰੋ ਜੇ ਜਵਾਬ ਚਾਹੀਦਾ ਹੈ। ਨਾਮ ਨਹੀਂ ਦੱਸਣਾ ਤਾਂ ਖ਼ਾਲੀ ਛੱਡੋ।',
      'इसे तभी भरें जब जवाब चाहिए। नाम नहीं बताना हो तो खाली छोड़ें।'), { at: 'middle' }),
    s('Send feedback', { k: 'button', icon: 'send', then: THANKS }, w(
      'Press it to send. Then you see a thank you, and you can send another. The small words under it say exactly what is sent.',
      'ਭੇਜਣ ਲਈ ਦਬਾਓ। ਫਿਰ ਧੰਨਵਾਦ ਦਿਸਦਾ ਹੈ, ਅਤੇ ਤੁਸੀਂ ਇੱਕ ਹੋਰ ਭੇਜ ਸਕਦੇ ਹੋ। ਹੇਠਾਂ ਛੋਟੇ ਅੱਖਰਾਂ ਵਿੱਚ ਲਿਖਿਆ ਹੈ ਕਿ ਕੀ ਭੇਜਿਆ ਜਾਂਦਾ ਹੈ।',
      'भेजने के लिए दबाएँ। फिर धन्यवाद दिखता है, और आप एक और भेज सकते हैं। नीचे छोटे अक्षरों में लिखा है कि क्या भेजा जाता है।'), { at: 'end' }),
  ]),

  guide('credits', 'Credits', 'information-circle', w(
    'Here we thank everyone whose text, kirtan, pictures and fonts are in the app.',
    'ਇੱਥੇ ਅਸੀਂ ਉਨ੍ਹਾਂ ਸਭ ਦਾ ਧੰਨਵਾਦ ਕਰਦੇ ਹਾਂ ਜਿਨ੍ਹਾਂ ਦਾ ਪਾਠ, ਕੀਰਤਨ, ਤਸਵੀਰਾਂ ਅਤੇ ਫੌਂਟ ਐਪ ਵਿੱਚ ਹਨ।',
    'यहाँ हम उन सबका धन्यवाद करते हैं जिनका पाठ, कीर्तन, तस्वीरें और फ़ॉन्ट ऐप में हैं।'), [
    s(w('Who it comes from', 'ਇਹ ਕਿਨ੍ਹਾਂ ਤੋਂ ਹੈ', 'यह किनसे है'), { k: 'page', icon: 'information-circle', lines: ['Gurbani', 'Kirtan', 'Pictures'] }, w(
      'Scroll down to read it: Gurbani and meanings, kirtan and katha, news, maps, pictures, drawings, fonts and sound.',
      'ਪੜ੍ਹਨ ਲਈ ਹੇਠਾਂ ਵੱਲ ਜਾਓ: ਗੁਰਬਾਣੀ ਅਤੇ ਅਰਥ, ਕੀਰਤਨ ਅਤੇ ਕਥਾ, ਖ਼ਬਰਾਂ, ਨਕਸ਼ੇ, ਤਸਵੀਰਾਂ, ਚਿੱਤਰ, ਫੌਂਟ ਅਤੇ ਆਵਾਜ਼।',
      'पढ़ने के लिए नीचे जाएँ: गुरबाणी और अर्थ, कीर्तन और कथा, न्यूज़, नक्शे, तस्वीरें, चित्र, फ़ॉन्ट और आवाज़।'), { at: 'top' }),
    s('Source page', { k: 'rows', items: ['Pictures', 'Fonts', 'Audio'], right: 'none', icon: 'link' }, w(
      'Each picture, font and sound has a card with its maker’s name. Where the words are underlined, press them to see the page it came from.',
      'ਹਰ ਤਸਵੀਰ, ਫੌਂਟ ਅਤੇ ਆਵਾਜ਼ ਦੇ ਕਾਰਡ ’ਤੇ ਬਣਾਉਣ ਵਾਲੇ ਦਾ ਨਾਮ ਹੈ। ਜਿੱਥੇ ਸ਼ਬਦਾਂ ਹੇਠ ਲਾਈਨ ਹੋਵੇ, ਅਸਲ ਪੇਜ ਵੇਖਣ ਲਈ ਉਹ ਦਬਾਓ।',
      'हर तस्वीर, फ़ॉन्ट और आवाज़ के कार्ड पर बनाने वाले का नाम है। जहाँ शब्दों के नीचे लाइन हो, असली पेज देखने के लिए उन्हें दबाएँ।'), { at: 'middle' }),
    s('Privacy policy', { k: 'rows', items: ['Privacy policy'], icon: 'lock-closed' }, w(
      'The last row opens the privacy policy.',
      'ਆਖ਼ਰੀ ਕਤਾਰ ਪ੍ਰਾਈਵੇਸੀ ਪਾਲਿਸੀ ਖੋਲ੍ਹਦੀ ਹੈ।',
      'आख़िरी लाइन प्राइवेसी पॉलिसी खोलती है।'), { at: 'end' }),
  ]),

  guide('privacy', 'Privacy policy', 'lock-closed', w(
    'This page says in plain words what happens to your information.',
    'ਇਹ ਪੇਜ ਸੌਖੇ ਸ਼ਬਦਾਂ ਵਿੱਚ ਦੱਸਦਾ ਹੈ ਕਿ ਤੁਹਾਡੀ ਜਾਣਕਾਰੀ ਦਾ ਕੀ ਹੁੰਦਾ ਹੈ।',
    'यह पेज आसान शब्दों में बताता है कि आपकी जानकारी का क्या होता है।'), [
    s(w('In short', 'ਸੰਖੇਪ ਵਿੱਚ', 'संक्षेप में'), { k: 'page', icon: 'shield-checkmark', lines: [w('No account needed', 'ਖਾਤੇ ਦੀ ਲੋੜ ਨਹੀਂ', 'खाते की ज़रूरत नहीं'), w('No advertising', 'ਕੋਈ ਇਸ਼ਤਿਹਾਰ ਨਹੀਂ', 'कोई विज्ञापन नहीं')] }, w(
      'The first part says the most important things in a few lines. If you have little time, read only this.',
      'ਪਹਿਲਾ ਹਿੱਸਾ ਸਭ ਤੋਂ ਜ਼ਰੂਰੀ ਗੱਲਾਂ ਥੋੜ੍ਹੀਆਂ ਪੰਗਤੀਆਂ ਵਿੱਚ ਦੱਸਦਾ ਹੈ। ਸਮਾਂ ਘੱਟ ਹੋਵੇ ਤਾਂ ਸਿਰਫ਼ ਇਹ ਪੜ੍ਹੋ।',
      'पहला हिस्सा सबसे ज़रूरी बातें थोड़ी लाइनों में बताता है। समय कम हो तो सिर्फ़ यही पढ़ें।'), { at: 'top' }),
    s(w('Each part on its own', 'ਹਰ ਹਿੱਸਾ ਵੱਖਰਾ', 'हर हिस्सा अलग'), { k: 'rows', items: [w('What stays on your device', 'ਤੁਹਾਡੇ ਡਿਵਾਈਸ ਵਿੱਚ ਕੀ ਰਹਿੰਦਾ ਹੈ', 'आपके डिवाइस में क्या रहता है'), w('Children', 'ਬੱਚੇ', 'बच्चे'), w('Your choices', 'ਤੁਹਾਡੀਆਂ ਚੋਣਾਂ', 'आपके विकल्प')], right: 'none', icon: 'lock-closed' }, w(
      'Scroll down for each part: what stays on your phone, Kirat posts, reminders, children, and what you can choose yourself.',
      'ਹਰ ਹਿੱਸੇ ਲਈ ਹੇਠਾਂ ਵੱਲ ਜਾਓ: ਫ਼ੋਨ ਵਿੱਚ ਕੀ ਰਹਿੰਦਾ ਹੈ, ਕਿਰਤ ਦੀਆਂ ਪੋਸਟਾਂ, ਰਿਮਾਈਂਡਰ, ਬੱਚੇ, ਅਤੇ ਤੁਹਾਡੀਆਂ ਆਪਸ਼ਨਾਂ।',
      'हर हिस्से के लिए नीचे जाएँ: फ़ोन में क्या रहता है, किरत की पोस्ट, रिमाइंडर, बच्चे, और आपके ऑप्शन।'), { at: 'middle' }),
    s(w('Read this page in English', 'ਇਹ ਪੇਜ ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ ਪੜ੍ਹੋ', 'यह पन्ना अंग्रेज़ी में पढ़ें'), { k: 'button', tone: 'ghost' }, w(
      'When the app is in Punjabi or Hindi, this button at the top shows the page in English. Press it again to go back.',
      'ਜਦੋਂ ਐਪ ਪੰਜਾਬੀ ਵਿੱਚ ਹੋਵੇ, ਉੱਪਰਲਾ ਇਹ ਬਟਨ ਪੇਜ ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ ਵਿਖਾਉਂਦਾ ਹੈ। ਵਾਪਸ ਆਉਣ ਲਈ ਫਿਰ ਦਬਾਓ।',
      'जब ऐप हिंदी में हो, ऊपर का यह बटन पेज अंग्रेज़ी में दिखाता है। वापस आने के लिए फिर दबाएँ।'), { at: 'top' }),
  ]),

  guide('favorites', 'Saved', 'heart', w(
    'Everything you kept with the heart waits here: banis, Angs, shabads, stories, stations and more.',
    'ਦਿਲ ਦਬਾ ਕੇ ਸੇਵ ਕੀਤੀ ਹਰ ਚੀਜ਼ ਇੱਥੇ ਹੈ: ਬਾਣੀਆਂ, ਅੰਗ, ਸ਼ਬਦ, ਸਾਖੀਆਂ, ਸਟੇਸ਼ਨ ਅਤੇ ਹੋਰ।',
    'दिल दबाकर सेव की हुई हर चीज़ यहाँ है: बाणियाँ, अंग, शबद, साखियाँ, स्टेशन और बहुत कुछ।'), [
    s(w('Folders', 'ਫੋਲਡਰ', 'फ़ोल्डर'), { k: 'pills', items: ['All', 'Nitnem', 'Kirtan'], pick: 1 }, w(
      'Press a folder at the top to see only what is in it. All shows everything again.',
      'ਸਿਰਫ਼ ਇੱਕ ਫੋਲਡਰ ਦੀਆਂ ਚੀਜ਼ਾਂ ਵੇਖਣ ਲਈ ਉੱਪਰ ਉਸਨੂੰ ਦਬਾਓ। “ਸਭ” ਫਿਰ ਸਭ ਕੁਝ ਵਿਖਾਉਂਦਾ ਹੈ।',
      'सिर्फ़ एक फ़ोल्डर की चीज़ें देखने के लिए ऊपर उसे दबाएँ। “सभी” फिर सब कुछ दिखाता है।'), { at: 'top', on: ['fav_folders'] }),
    s(w('New folder', 'ਨਵਾਂ ਫੋਲਡਰ', 'नया फ़ोल्डर'), { k: 'button', icon: 'add', tone: 'ghost' }, w(
      'Press it, write a name and press Create. In an open folder, two buttons change its name or delete it. The saved things stay.',
      'ਦਬਾਓ, ਨਾਮ ਲਿਖੋ ਅਤੇ “ਬਣਾਓ” ਦਬਾਓ। ਖੁੱਲ੍ਹੇ ਫੋਲਡਰ ਵਿੱਚ ਦੋ ਬਟਨ ਉਸਦਾ ਨਾਮ ਬਦਲਦੇ ਜਾਂ ਉਸਨੂੰ ਮਿਟਾਉਂਦੇ ਹਨ। ਸੇਵ ਕੀਤੀਆਂ ਚੀਜ਼ਾਂ ਰਹਿੰਦੀਆਂ ਹਨ।',
      'दबाएँ, नाम लिखें और “बनाएँ” दबाएँ। खुले फ़ोल्डर में दो बटन उसका नाम बदलते या उसे मिटाते हैं। सेव की हुई चीज़ें बनी रहती हैं।'), { at: 'top', on: ['fav_folders'] }),
    s(w('Play all my Nitnem recordings', 'ਮੇਰੀਆਂ ਸਾਰੀਆਂ ਨਿਤਨੇਮ ਰਿਕਾਰਡਿੰਗਾਂ ਚਲਾਓ', 'मेरी सारी नितनेम रिकॉर्डिंग चलाएँ'), { k: 'button', icon: 'play', label: 'Nitnem' }, w(
      'In the Nitnem folder, this plays the recordings you put there one after another. The arrows beside each one change the order.',
      'ਨਿਤਨੇਮ ਫੋਲਡਰ ਵਿੱਚ ਇਹ ਤੁਹਾਡੀਆਂ ਰੱਖੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਇੱਕ ਤੋਂ ਬਾਅਦ ਇੱਕ ਚਲਾਉਂਦਾ ਹੈ। ਨਾਲ ਵਾਲੇ ਤੀਰ ਤਰਤੀਬ ਬਦਲਦੇ ਹਨ।',
      'नितनेम फ़ोल्डर में यह आपकी रखी रिकॉर्डिंग एक के बाद एक चलाता है। पास के तीर क्रम बदलते हैं।'), { at: 'top', on: ['fav_folders', 'nitnem_folder'] }),
    s(w('Search in this folder', 'ਇਸ ਫੋਲਡਰ ਵਿੱਚ ਖੋਜੋ', 'इस फ़ोल्डर में खोजें'), { k: 'pills', items: [w('Newest', 'ਸਭ ਤੋਂ ਨਵੇਂ', 'सबसे नए'), w('Oldest', 'ਸਭ ਤੋਂ ਪੁਰਾਣੇ', 'सबसे पुराने'), w('Name', 'ਨਾਮ', 'नाम')], pick: 2 }, w(
      'With more than five things saved, a box comes to find one by name. Under it choose the order: newest, oldest, name or kind.',
      'ਪੰਜ ਤੋਂ ਵੱਧ ਚੀਜ਼ਾਂ ਹੋਣ ਤਾਂ ਨਾਮ ਨਾਲ ਲੱਭਣ ਲਈ ਡੱਬਾ ਆਉਂਦਾ ਹੈ। ਹੇਠਾਂ ਤਰਤੀਬ ਚੁਣੋ: ਨਵੇਂ, ਪੁਰਾਣੇ, ਨਾਮ ਜਾਂ ਕਿਸਮ।',
      'पाँच से ज़्यादा चीज़ें हों तो नाम से खोजने का डिब्बा आता है। नीचे क्रम चुनें: नए, पुराने, नाम या टाइप।'), { at: 'top', on: ['fav_folders'] }),
    s(w('Open what you saved', 'ਸੇਵ ਕੀਤੀ ਚੀਜ਼ ਖੋਲ੍ਹੋ', 'सेव की हुई चीज़ खोलें'), { k: 'rows', items: [JAPJI, 'Radio', 'News'], icon: 'heart' }, w(
      'Press a row and it opens. A recording, a video or a station plays right here. If nothing is saved yet, press the heart on any of them first.',
      'ਕਤਾਰ ਦਬਾਓ, ਉਹ ਖੁੱਲ੍ਹ ਜਾਵੇਗੀ। ਰਿਕਾਰਡਿੰਗ, ਵੀਡੀਓ ਜਾਂ ਸਟੇਸ਼ਨ ਇੱਥੇ ਹੀ ਚੱਲਦੇ ਹਨ। ਜੇ ਅਜੇ ਕੁਝ ਨਹੀਂ ਸੇਵ ਕੀਤਾ, ਤਾਂ ਪਹਿਲਾਂ ਕਿਸੇ ਉੱਤੇ ਦਿਲ ਦਬਾਓ।',
      'लाइन दबाएँ, वह खुल जाएगी। रिकॉर्डिंग, वीडियो या स्टेशन यहीं चलते हैं। अगर अभी कुछ नहीं सेव किया, तो पहले किसी पर दिल दबाएँ।'), { at: 'middle' }),
    s(w('Move to a folder', 'ਕਿਸੇ ਫੋਲਡਰ ਵਿੱਚ ਰੱਖੋ', 'किसी फ़ोल्डर में रखें'), { k: 'icon', icon: 'folder-open', then: w('Choose the folder', 'ਫੋਲਡਰ ਚੁਣੋ', 'फ़ोल्डर चुनें') }, w(
      'Press the small folder beside a saved thing, then press the folder it should go to.',
      'ਸੇਵ ਕੀਤੀ ਚੀਜ਼ ਨਾਲ ਵਾਲਾ ਛੋਟਾ ਫੋਲਡਰ ਦਬਾਓ, ਫਿਰ ਉਹ ਫੋਲਡਰ ਦਬਾਓ ਜਿੱਥੇ ਰੱਖਣਾ ਹੈ।',
      'सेव की हुई चीज़ के पास का छोटा फ़ोल्डर दबाएँ, फिर वह फ़ोल्डर दबाएँ जहाँ रखना है।'), { at: 'middle', on: ['fav_folders'] }),
    s(w('Remove from Saved', 'ਸੰਭਾਲੇ ਹੋਏ ਵਿੱਚੋਂ ਹਟਾਓ', 'सहेजे गए में से हटाएँ'), { k: 'icon', icon: 'trash' }, w(
      'Press the bin beside a thing to take it out. Pressed by mistake? Press Undo at the bottom.',
      'ਕੱਢਣ ਲਈ ਚੀਜ਼ ਨਾਲ ਵਾਲਾ ਕੂੜੇਦਾਨ ਦਬਾਓ। ਗ਼ਲਤੀ ਨਾਲ ਦਬਿਆ? ਹੇਠਾਂ “ਵਾਪਸ ਲਿਆਓ” ਦਬਾਓ।',
      'निकालने के लिए चीज़ के पास का कूड़ेदान दबाएँ। गलती से दब गया? नीचे “वापस लाएँ” दबाएँ।'), { at: 'middle', on: ['fav_folders'] }),
    s(w('Keep a copy', 'ਕਾਪੀ ਰੱਖੋ', 'कॉपी रखें'), { k: 'button', icon: 'share', tone: 'ghost' }, w(
      'It makes a copy of your list, to send to yourself. On another phone press Put back a copy and paste it there.',
      'ਇਹ ਤੁਹਾਡੀ ਲਿਸਟ ਦੀ ਕਾਪੀ ਬਣਾਉਂਦਾ ਹੈ, ਆਪਣੇ ਆਪ ਨੂੰ ਭੇਜਣ ਲਈ। ਦੂਜੇ ਫ਼ੋਨ ’ਤੇ “ਕਾਪੀ ਵਾਪਸ ਪਾਓ” ਦਬਾ ਕੇ ਉਹ ਪੇਸਟ ਕਰੋ।',
      'यह आपकी लिस्ट की कॉपी बनाता है, खुद को भेजने के लिए। दूसरे फ़ोन पर “कॉपी वापस डालें” दबाकर उसे पेस्ट करें।'), { at: 'end', on: ['fav_folders'] }),
    s('Saved quotes', { k: 'rows', items: ['Saved quotes'], icon: 'bookmark', right: 'none' }, w(
      'The Pangtis of the day you saved stand at the end, each with its meaning. Open its Ang, or press Remove.',
      'ਅੱਜ ਦੀ ਪੰਗਤੀ ਵਿੱਚੋਂ ਸੇਵ ਕੀਤੀਆਂ ਪੰਗਤੀਆਂ ਅਖ਼ੀਰ ਵਿੱਚ ਹਨ, ਅਰਥ ਸਮੇਤ। ਉਸਦਾ ਅੰਗ ਖੋਲ੍ਹੋ, ਜਾਂ “ਹਟਾਓ” ਦਬਾਓ।',
      'आज की लाइन में से सेव की हुई लाइनें अंत में हैं, अर्थ के साथ। उसका अंग खोलें, या “हटाएँ” दबाएँ।'), { at: 'end', on: ['saved_quotes'] }),
  ]),

  guide('seva', w('Seva and streak', 'ਸੇਵਾ ਅਤੇ ਲੜੀ', 'सेवा और सिलसिला'), 'diya', w(
    'See the days on which you did paath or simran. Everything is counted by itself.',
    'ਵੇਖੋ ਕਿ ਤੁਸੀਂ ਕਿਹੜੇ ਦਿਨ ਪਾਠ ਜਾਂ ਸਿਮਰਨ ਕੀਤਾ। ਸਭ ਕੁਝ ਆਪੇ ਗਿਣਿਆ ਜਾਂਦਾ ਹੈ।',
    'देखें कि आपने किस दिन पाठ या सिमरन किया। सब कुछ अपने आप गिना जाता है।'), [
    s(w('Your diya for today', 'ਅੱਜ ਦਾ ਦੀਵਾ', 'आज का दीया'), { k: 'icon', icon: 'diya', then: w('It is lit for today', 'ਅੱਜ ਲਈ ਜਗ ਪਿਆ', 'आज के लिए जल गया') }, w(
      'Read one bani to the end, or do one mala of simran, and the diya is lit. Under it you see how many days in a row.',
      'ਇੱਕ ਬਾਣੀ ਅੰਤ ਤੱਕ ਪੜ੍ਹੋ, ਜਾਂ ਸਿਮਰਨ ਦੀ ਇੱਕ ਮਾਲਾ ਕਰੋ, ਦੀਵਾ ਜਗ ਪਵੇਗਾ। ਹੇਠਾਂ ਲਿਖਿਆ ਹੈ ਕਿ ਕਿੰਨੇ ਦਿਨ ਲਗਾਤਾਰ ਹੋਏ।',
      'एक बाणी अंत तक पढ़ें, या सिमरन की एक माला करें, दीया जल जाएगा। नीचे लिखा है कि कितने दिन लगातार हुए।'), { at: 'top' }),
    s('Open Nitnem', { k: 'tiles', items: [['book', 'Nitnem'], ['mala', 'Simran']] }, w(
      'Two buttons take you straight to your banis or to simran. Above them stands what you did today.',
      'ਦੋ ਬਟਨ ਤੁਹਾਨੂੰ ਸਿੱਧਾ ਬਾਣੀਆਂ ਜਾਂ ਸਿਮਰਨ ’ਤੇ ਲੈ ਜਾਂਦੇ ਹਨ। ਉਨ੍ਹਾਂ ਉੱਪਰ ਲਿਖਿਆ ਹੈ ਕਿ ਅੱਜ ਕੀ ਕੀਤਾ।',
      'दो बटन आपको सीधे बाणियों या सिमरन पर ले जाते हैं। उनके ऊपर लिखा है कि आज क्या किया।'), { at: 'top' }),
    s(w('Your points', 'ਤੁਹਾਡੇ ਅੰਕ', 'आपके अंक'), { k: 'pills', items: [WEEK, MONTH, EVER], pick: 1 }, w(
      'Choose a week, a month or all time, and see how many points came from paath, from simran and from days in a row.',
      'ਹਫ਼ਤਾ, ਮਹੀਨਾ ਜਾਂ ਸਾਰਾ ਸਮਾਂ ਚੁਣੋ, ਅਤੇ ਵੇਖੋ ਕਿ ਪਾਠ, ਸਿਮਰਨ ਅਤੇ ਲਗਾਤਾਰ ਦਿਨਾਂ ਦੇ ਕਿੰਨੇ ਅੰਕ ਹਨ।',
      'हफ़्ता, महीना या कुल समय चुनें, और देखें कि पाठ, सिमरन और लगातार दिनों के कितने अंक हैं।'), { at: 'middle', off: ['seva_private_diary'] }),
    s('Your days', { k: 'month', day: 14 }, w(
      'A small lamp stands on each day you did paath or a mala. Once you have older days, the arrows show the earlier months.',
      'ਜਿਸ ਦਿਨ ਪਾਠ ਜਾਂ ਮਾਲਾ ਹੋਈ, ਉਸ ਉੱਤੇ ਛੋਟਾ ਦੀਵਾ ਹੈ। ਪੁਰਾਣੇ ਦਿਨ ਹੋਣ ਤਾਂ ਤੀਰ ਪਿਛਲੇ ਮਹੀਨੇ ਵਿਖਾਉਂਦੇ ਹਨ।',
      'जिस दिन पाठ या माला हुई, उस पर छोटा दीया है। पुराने दिन हों तो तीर पिछले महीने दिखाते हैं।'), { at: 'middle' }),
    s(BOARD, { k: 'rows', items: [BOARD], icon: 'people' }, w(
      'Press this row to see the sangat’s points. Only people who chose to be there are shown, by a nickname.',
      'ਸੰਗਤ ਦੇ ਅੰਕ ਵੇਖਣ ਲਈ ਇਹ ਕਤਾਰ ਦਬਾਓ। ਸਿਰਫ਼ ਉਹੀ ਦਿਸਦੇ ਹਨ ਜਿਨ੍ਹਾਂ ਨੇ ਆਪ ਚੁਣਿਆ, ਨਿਕਨੇਮ ਨਾਲ।',
      'संगत के अंक देखने के लिए यह लाइन दबाएँ। सिर्फ़ वही दिखते हैं जिन्होंने ख़ुद चुना, निकनेम से।'), { at: 'end', off: ['seva_private_diary'] }),
    s(w('Save them online', 'ਆਨਲਾਈਨ ਸੰਭਾਲੋ', 'ऑनलाइन सहेजें'), { k: 'button', icon: 'cloud-upload', tone: 'ghost' }, w(
      'Your days are kept on this phone only. Press this to keep them in an account too, so they are not lost with the phone.',
      'ਤੁਹਾਡੇ ਦਿਨ ਸਿਰਫ਼ ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਹਨ। ਇਹ ਦਬਾ ਕੇ ਉਹਨਾਂ ਨੂੰ ਖਾਤੇ ਵਿੱਚ ਵੀ ਰੱਖੋ, ਤਾਂ ਜੋ ਫ਼ੋਨ ਨਾਲ ਗੁਆਚ ਨਾ ਜਾਣ।',
      'आपके दिन सिर्फ़ इसी फ़ोन में हैं। इसे दबाकर उन्हें खाते में भी रखें, ताकि फ़ोन के साथ खो न जाएँ।'), { at: 'end', on: ['accounts'] }),
    PAGE_LANG,
  ]),

  guide('seva/board', BOARD, 'people', w(
    'The sangat’s paath and simran, for encouragement. It is not a contest, and you are on it only if you choose to be.',
    'ਸੰਗਤ ਦਾ ਪਾਠ ਅਤੇ ਸਿਮਰਨ, ਹੌਸਲੇ ਲਈ। ਇਹ ਮੁਕਾਬਲਾ ਨਹੀਂ, ਅਤੇ ਤੁਸੀਂ ਆਪ ਚੁਣੋ ਤਾਂ ਹੀ ਇਸ ਵਿੱਚ ਹੁੰਦੇ ਹੋ।',
    'संगत का पाठ और सिमरन, हौसले के लिए। यह मुक़ाबला नहीं, और आप ख़ुद चुनें तभी इसमें होते हैं।'), [
    s(WEEK, { k: 'pills', items: [WEEK, MONTH, EVER], pick: 1 }, w(
      'Choose the week, the month or all time. The list shows each nickname with its points, and your own place stands at the bottom.',
      'ਹਫ਼ਤਾ, ਮਹੀਨਾ ਜਾਂ ਸਾਰਾ ਸਮਾਂ ਚੁਣੋ। ਲਿਸਟ ਵਿੱਚ ਹਰ ਨਿਕਨੇਮ ਅਤੇ ਉਸਦੇ ਅੰਕ ਹਨ, ਅਤੇ ਤੁਹਾਡੀ ਥਾਂ ਹੇਠਾਂ ਲਿਖੀ ਹੈ।',
      'हफ़्ता, महीना या कुल समय चुनें। लिस्ट में हर निकनेम और उसके अंक हैं, और आपकी जगह नीचे लिखी है।'), { at: 'top' }),
    s(w('Search nicknames', 'ਉਪਨਾਮ ਲੱਭੋ', 'उपनाम खोजें'), { k: 'search', typed: 'Sim', found: [w('Simran', 'ਸਿਮਰਨ', 'सिमरन')] }, w(
      'When more than ten people are listed, a box comes to find a nickname.',
      'ਜਦੋਂ ਦਸ ਤੋਂ ਵੱਧ ਲੋਕ ਹੋਣ, ਨਿਕਨੇਮ ਲੱਭਣ ਲਈ ਡੱਬਾ ਆਉਂਦਾ ਹੈ।',
      'जब दस से ज़्यादा लोग हों, निकनेम खोजने का डिब्बा आता है।'), { at: 'top' }),
    s(w('Show me on the board', 'ਮੈਨੂੰ ਸੂਚੀ ਵਿੱਚ ਦਿਖਾਓ', 'मुझे सूची में दिखाएँ'), { k: 'switch', label: w('Show me on the board', 'ਮੈਨੂੰ ਸੂਚੀ ਵਿੱਚ ਦਿਖਾਓ', 'मुझे सूची में दिखाएँ') }, w(
      'Sign in first. Then switch this on, write a nickname that is not your real name, and press Save. Switch it off to leave.',
      'ਪਹਿਲਾਂ ਸਾਈਨ ਇਨ ਕਰੋ। ਫਿਰ ਇਹ ਚਾਲੂ ਕਰੋ, ਨਿਕਨੇਮ ਲਿਖੋ ਜੋ ਅਸਲੀ ਨਾਮ ਨਾ ਹੋਵੇ, ਅਤੇ “ਸੰਭਾਲੋ” ਦਬਾਓ। ਹਟਣ ਲਈ ਬੰਦ ਕਰੋ।',
      'पहले साइन इन करें। फिर इसे चालू करें, निकनेम लिखें जो असली नाम न हो, और “सहेजें” दबाएँ। हटने के लिए बंद करें।'), { at: 'end' }),
    PAGE_LANG,
  ]),

  guide('home-easy', EASY, 'home', w(
    'This is the short Home, with a few big buttons. Press one and its page opens.',
    'ਇਹ ਛੋਟਾ ਮੁੱਖ ਪੇਜ ਹੈ, ਕੁਝ ਵੱਡੇ ਬਟਨਾਂ ਨਾਲ। ਇੱਕ ਦਬਾਓ, ਉਸਦਾ ਪੇਜ ਖੁੱਲ੍ਹ ਜਾਵੇਗਾ।',
    'यह छोटा होम पेज है, कुछ बड़े बटनों के साथ। एक दबाएँ, उसका पेज खुल जाएगा।'), [
    s("Today's Hukamnama", { k: 'rows', items: ["Today's Hukamnama"], icon: 'sunny' }, w(
      'The first button opens today’s Hukamnama from Sri Harmandir Sahib.',
      'ਪਹਿਲਾ ਬਟਨ ਸ੍ਰੀ ਹਰਿਮੰਦਰ ਸਾਹਿਬ ਤੋਂ ਅੱਜ ਦਾ ਹੁਕਮਨਾਮਾ ਖੋਲ੍ਹਦਾ ਹੈ।',
      'पहला बटन श्री हरिमंदर साहिब से आज का हुकमनामा खोलता है।'), { at: 'top', on: ['hukamnama'] }),
    s('Continue reading', { k: 'rows', items: ['Continue reading'], icon: 'bookmark', detail: JAPJI }, w(
      'If you left a bani half read today, this button takes you back to the same place.',
      'ਜੇ ਅੱਜ ਕੋਈ ਬਾਣੀ ਅਧੂਰੀ ਛੱਡੀ ਸੀ, ਇਹ ਬਟਨ ਤੁਹਾਨੂੰ ਉਸੇ ਥਾਂ ਵਾਪਸ ਲੈ ਜਾਂਦਾ ਹੈ।',
      'अगर आज कोई बाणी अधूरी छोड़ी थी, यह बटन आपको उसी जगह वापस ले जाता है।'), { at: 'top', on: ['nitnem'] }),
    s('Nitnem', { k: 'rows', items: ['Nitnem'], icon: 'book' }, w(
      'All the daily banis: Japji Sahib, Rehras Sahib, Sohila Sahib and more.',
      'ਰੋਜ਼ ਦੀਆਂ ਸਾਰੀਆਂ ਬਾਣੀਆਂ: ਜਪੁਜੀ ਸਾਹਿਬ, ਰਹਰਾਸ ਸਾਹਿਬ, ਸੋਹਿਲਾ ਸਾਹਿਬ ਅਤੇ ਹੋਰ।',
      'रोज़ की सारी बाणियाँ: जपुजी साहिब, रहरास साहिब, सोहिला साहिब और दूसरी।'), { at: 'middle', on: ['nitnem'] }),
    s(w('Listen to kirtan', 'ਕੀਰਤਨ ਸੁਣੋ', 'कीर्तन सुनें'), { k: 'rows', items: [w('Listen to kirtan', 'ਕੀਰਤਨ ਸੁਣੋ', 'कीर्तन सुनें')], icon: 'musical-notes' }, w(
      'Press it, then press play on a recording or a radio station.',
      'ਇਹ ਦਬਾਓ, ਫਿਰ ਕਿਸੇ ਰਿਕਾਰਡਿੰਗ ਜਾਂ ਰੇਡੀਓ ਸਟੇਸ਼ਨ ਨੂੰ ਚਲਾਓ।',
      'इसे दबाएँ, फिर किसी रिकॉर्डिंग या रेडियो स्टेशन को चलाएँ।'), { at: 'middle', on: ['listen'] }),
    s(w('Saved', 'ਸੰਭਾਲੇ ਹੋਏ', 'सहेजे गए'), { k: 'rows', items: [w('Saved', 'ਸੰਭਾਲੇ ਹੋਏ', 'सहेजे गए')], icon: 'heart' }, w(
      'Everything you kept with the heart is here.',
      'ਦਿਲ ਦਬਾ ਕੇ ਸੇਵ ਕੀਤਾ ਸਭ ਕੁਝ ਇੱਥੇ ਹੈ।',
      'दिल दबाकर सेव किया हुआ सब कुछ यहाँ है।'), { at: 'middle' }),
    s(w('Find a Gurdwara', 'ਗੁਰਦੁਆਰਾ ਲੱਭੋ', 'गुरुद्वारा खोजें'), { k: 'map', label: 'Gurdwaras' }, w(
      'It shows the Gurdwaras near you.',
      'ਇਹ ਤੁਹਾਡੇ ਨੇੜੇ ਦੇ ਗੁਰਦੁਆਰੇ ਵਿਖਾਉਂਦਾ ਹੈ।',
      'यह आपके पास के गुरुद्वारे दिखाता है।'), { at: 'middle', on: ['gurdwaras'] }),
    s('Search', { k: 'search', typed: 'Rehras', found: [w('Rehras Sahib', 'ਰਹਰਾਸ ਸਾਹਿਬ', 'रहरास साहिब')] }, w(
      'Press it and type the name of a bani, a shabad or a kirtan.',
      'ਇਹ ਦਬਾਓ ਅਤੇ ਬਾਣੀ, ਸ਼ਬਦ ਜਾਂ ਕੀਰਤਨ ਦਾ ਨਾਮ ਲਿਖੋ।',
      'इसे दबाएँ और बाणी, शबद या कीर्तन का नाम लिखें।'), { at: 'middle', on: ['search'] }),
    s(w('Text size and language', 'ਅੱਖਰਾਂ ਦਾ ਆਕਾਰ ਅਤੇ ਭਾਸ਼ਾ', 'अक्षरों का आकार और भाषा'), { k: 'rows', items: [w('Text size and language', 'ਅੱਖਰਾਂ ਦਾ ਆਕਾਰ ਅਤੇ ਭਾਸ਼ਾ', 'अक्षरों का आकार और भाषा')], icon: 'settings' }, w(
      'It opens Settings, where you make the letters bigger or change the language.',
      'ਇਹ ਸੈਟਿੰਗਾਂ ਖੋਲ੍ਹਦਾ ਹੈ, ਜਿੱਥੇ ਤੁਸੀਂ ਅੱਖਰ ਵੱਡੇ ਕਰਦੇ ਜਾਂ ਭਾਸ਼ਾ ਬਦਲਦੇ ਹੋ।',
      'यह सेटिंग्स खोलता है, जहाँ आप अक्षर बड़े करते या भाषा बदलते हैं।'), { at: 'end' }),
    s(w('Everything else', 'ਹੋਰ ਸਭ ਕੁਝ', 'बाकी सब कुछ'), { k: 'rows', items: [w('Everything else', 'ਹੋਰ ਸਭ ਕੁਝ', 'बाकी सब कुछ')], icon: 'grid' }, w(
      'It opens the page with all the other parts of the app. Nothing is missing in Easy mode.',
      'ਇਹ ਐਪ ਦੇ ਬਾਕੀ ਸਾਰੇ ਭਾਗਾਂ ਵਾਲਾ ਪੇਜ ਖੋਲ੍ਹਦਾ ਹੈ। ਸੌਖੇ ਮੋਡ ਵਿੱਚ ਵੀ ਸਭ ਕੁਝ ਮਿਲਦਾ ਹੈ।',
      'यह ऐप के बाकी सारे भागों वाला पेज खोलता है। आसान मोड में भी सब कुछ मिलता है।'), { at: 'end' }),
    s(w('Show the full Home', 'ਪੂਰਾ ਮੁੱਖ ਪੰਨਾ ਵਿਖਾਓ', 'पूरा होम पेज दिखाएँ'), { k: 'button', icon: 'grid', tone: 'ghost' }, w(
      'Press it to go back to the full Home. The big buttons come back in Settings, under Text size and appearance.',
      'ਪੂਰੇ ਮੁੱਖ ਪੇਜ ’ਤੇ ਵਾਪਸ ਜਾਣ ਲਈ ਇਹ ਦਬਾਓ। ਵੱਡੇ ਬਟਨ ਸੈਟਿੰਗਾਂ ਵਿੱਚ “ਅੱਖਰਾਂ ਦਾ ਆਕਾਰ ਅਤੇ ਦਿੱਖ” ਤੋਂ ਮੁੜ ਆਉਂਦੇ ਹਨ।',
      'पूरे होम पेज पर वापस जाने के लिए इसे दबाएँ। बड़े बटन सेटिंग्स में “अक्षरों का आकार और रूप-रंग” से फिर आते हैं।'), { at: 'end' }),
    s('Send feedback', { k: 'button', icon: 'chatbox-ellipses', tone: 'ghost' }, w(
      'At the very end. Press it to tell us about a mistake or an idea.',
      'ਬਿਲਕੁਲ ਅਖ਼ੀਰ ਵਿੱਚ। ਕੋਈ ਗ਼ਲਤੀ ਜਾਂ ਸੁਝਾਅ ਦੱਸਣ ਲਈ ਇਹ ਦਬਾਓ।',
      'बिल्कुल अंत में। कोई गलती या सुझाव बताने के लिए इसे दबाएँ।'), { at: 'end', on: ['feedback'] }),
  ]),

  guide('news', 'News', 'newspaper', w(
    'Headlines from Punjabi and Sikh papers, in one place.',
    'ਪੰਜਾਬੀ ਅਤੇ ਸਿੱਖ ਅਖ਼ਬਾਰਾਂ ਦੀਆਂ ਹੈੱਡਲਾਈਨਾਂ, ਇੱਕੋ ਥਾਂ।',
    'पंजाबी और सिख अख़बारों की हेडलाइनें, एक ही जगह।'), [
    s(w('Choose a topic', 'ਵਿਸ਼ਾ ਚੁਣੋ', 'विषय चुनें'), { k: 'pills', items: ['All', 'Sikh news', 'Diaspora', 'Events'], pick: 1 }, w(
      'Press a topic at the top to see only its news. All shows everything again.',
      'ਸਿਰਫ਼ ਇੱਕ ਟੌਪਿਕ ਦੀਆਂ ਖ਼ਬਰਾਂ ਵੇਖਣ ਲਈ ਉੱਪਰ ਉਸਨੂੰ ਦਬਾਓ। “ਸਭ” ਫਿਰ ਸਭ ਕੁਝ ਵਿਖਾਉਂਦਾ ਹੈ।',
      'सिर्फ़ एक टॉपिक की न्यूज़ देखने के लिए ऊपर उसे दबाएँ। “सभी” फिर सब कुछ दिखाता है।'), { at: 'top' }),
    s('Alerts and choices', { k: 'button', icon: 'options', tone: 'ghost', then: w('Topics and papers open', 'ਟੌਪਿਕ ਅਤੇ ਅਖ਼ਬਾਰ ਖੁੱਲ੍ਹਦੇ ਹਨ', 'टॉपिक और अख़बार खुलते हैं') }, w(
      'Switch off the topics and the papers you do not want to see. Press Done when you are ready.',
      'ਜਿਹੜੇ ਟੌਪਿਕ ਅਤੇ ਅਖ਼ਬਾਰ ਨਹੀਂ ਵੇਖਣੇ, ਉਹ ਬੰਦ ਕਰੋ। ਪੂਰਾ ਹੋਣ ’ਤੇ “ਹੋ ਗਿਆ” ਦਬਾਓ।',
      'जो टॉपिक और अख़बार नहीं देखने, उन्हें बंद करें। पूरा होने पर “हो गया” दबाएँ।'), { at: 'top' }),
    s('News alerts', { k: 'switch', label: 'News alerts' }, w(
      'Under Alerts and choices. Switch it on and the phone tells you when new stories come, from all papers or the ones you choose.',
      '“ਸੂਚਨਾਵਾਂ ਅਤੇ ਚੋਣਾਂ” ਹੇਠਾਂ। ਚਾਲੂ ਕਰੋ, ਤਾਂ ਨਵੀਂ ਖ਼ਬਰ ਆਉਣ ’ਤੇ ਫ਼ੋਨ ਦੱਸਦਾ ਹੈ, ਸਾਰੇ ਜਾਂ ਤੁਹਾਡੇ ਚੁਣੇ ਅਖ਼ਬਾਰਾਂ ਤੋਂ।',
      '“सूचनाएँ और चुनाव” के नीचे। चालू करें, तो नई ख़बर आने पर फ़ोन बताता है, सभी या आपके चुने अख़बारों से।'), { at: 'top', on: ['news_alerts'] }),
    s('Leave out politics, crime and violence', { k: 'switch', label: 'Sikh news' }, w(
      'While this is on, only calm news shows. A line says how many are left out, and Show all brings them back.',
      'ਜਦੋਂ ਤੱਕ ਇਹ ਚਾਲੂ ਹੈ, ਸਿਰਫ਼ ਸ਼ਾਂਤ ਖ਼ਬਰਾਂ ਦਿਸਦੀਆਂ ਹਨ। ਲਿਖਿਆ ਹੁੰਦਾ ਹੈ ਕਿ ਕਿੰਨੀਆਂ ਛੱਡੀਆਂ, ਅਤੇ “ਸਭ ਦਿਖਾਓ” ਉਹ ਵਾਪਸ ਲਿਆਉਂਦਾ ਹੈ।',
      'जब तक यह चालू है, सिर्फ़ शांत ख़बरें दिखती हैं। लिखा होता है कि कितनी छोड़ी गईं, और “सब दिखाएँ” उन्हें वापस लाता है।'), { at: 'top' }),
    s('Photo Gallery', { k: 'button', icon: 'images', tone: 'ghost' }, w(
      'When we have added photos, this button shows. Press it to see them.',
      'ਜਦੋਂ ਅਸੀਂ ਫ਼ੋਟੋਆਂ ਪਾਈਆਂ ਹੋਣ, ਇਹ ਬਟਨ ਦਿਸਦਾ ਹੈ। ਵੇਖਣ ਲਈ ਦਬਾਓ।',
      'जब हमने फ़ोटो डाली हों, यह बटन दिखता है। देखने के लिए दबाएँ।'), { at: 'top' }),
    s('Refresh', { k: 'button', icon: 'refresh', tone: 'ghost' }, w(
      'It gets the newest headlines. Beside it you see when the list was last made new.',
      'ਇਹ ਸਭ ਤੋਂ ਨਵੀਆਂ ਹੈੱਡਲਾਈਨਾਂ ਲਿਆਉਂਦਾ ਹੈ। ਨਾਲ ਲਿਖਿਆ ਹੈ ਕਿ ਲਿਸਟ ਕਦੋਂ ਤਾਜ਼ਾ ਹੋਈ ਸੀ।',
      'यह सबसे नई हेडलाइनें लाता है। पास में लिखा है कि लिस्ट कब ताज़ा हुई थी।'), { at: 'top' }),
    s('Search headlines', { k: 'search', typed: 'Nagar', found: [w('Nagar Kirtan on Sunday', 'ਐਤਵਾਰ ਨੂੰ ਨਗਰ ਕੀਰਤਨ', 'रविवार को नगर कीर्तन')] }, w(
      'Type a word in the box and only the headlines with that word stay.',
      'ਡੱਬੇ ਵਿੱਚ ਕੋਈ ਸ਼ਬਦ ਲਿਖੋ, ਸਿਰਫ਼ ਉਸ ਸ਼ਬਦ ਵਾਲੀਆਂ ਹੈੱਡਲਾਈਨਾਂ ਰਹਿਣਗੀਆਂ।',
      'डिब्बे में कोई शब्द लिखें, सिर्फ़ उस शब्द वाली हेडलाइनें रहेंगी।'), { at: 'top', on: ['search_scopes'] }),
    s('Read full story', { k: 'rows', items: [w('A headline', 'ਇੱਕ ਹੈੱਡਲਾਈਨ', 'एक हेडलाइन'), w('Another headline', 'ਇੱਕ ਹੋਰ ਹੈੱਡਲਾਈਨ', 'एक और हेडलाइन')], icon: 'newspaper' }, w(
      'Press a headline to read it. Our own news opens on a page of its own, and a paper’s story opens on the paper’s page.',
      'ਪੜ੍ਹਨ ਲਈ ਹੈੱਡਲਾਈਨ ਦਬਾਓ। ਸਾਡੀ ਆਪਣੀ ਖ਼ਬਰ ਵੱਖਰੇ ਪੇਜ ’ਤੇ ਖੁੱਲ੍ਹਦੀ ਹੈ, ਅਤੇ ਅਖ਼ਬਾਰ ਦੀ ਖ਼ਬਰ ਅਖ਼ਬਾਰ ਦੇ ਪੇਜ ’ਤੇ।',
      'पढ़ने के लिए हेडलाइन दबाएँ। हमारी अपनी ख़बर अलग पेज पर खुलती है, और अख़बार की ख़बर अख़बार के पेज पर।'), { at: 'middle' }),
  ], ['Sikh news', 'Events']),

  guide('news-item', w('One news item', 'ਇੱਕ ਖ਼ਬਰ', 'एक ख़बर'), 'newspaper', w(
    'One headline on its own page, with the paper’s name and the date.',
    'ਇੱਕ ਖ਼ਬਰ ਆਪਣੇ ਪੇਜ ’ਤੇ, ਅਖ਼ਬਾਰ ਦੇ ਨਾਮ ਅਤੇ ਤਾਰੀਖ਼ ਨਾਲ।',
    'एक ख़बर अपने पेज पर, अख़बार के नाम और तारीख़ के साथ।'), [
    s('Save', { k: 'icon', icon: 'heart-outline', after: 'heart', bar: 'News' }, w(
      'Press the heart at the top to keep this news. You find it again under More, Saved.',
      'ਇਹ ਖ਼ਬਰ ਸੇਵ ਕਰਨ ਲਈ ਉੱਪਰ ਦਿਲ ਦਬਾਓ। ਇਹ “ਹੋਰ” ਪੇਜ ’ਤੇ “ਸੰਭਾਲੇ ਹੋਏ” ਵਿੱਚ ਮਿਲੇਗੀ।',
      'यह ख़बर सेव करने के लिए ऊपर दिल दबाएँ। यह “और” पेज पर “सहेजे गए” में मिलेगी।'), { at: 'bar' }),
    s('Read full story', { k: 'button', icon: 'newspaper' }, w(
      'For a paper’s story, this button opens the paper’s own page with the whole story.',
      'ਅਖ਼ਬਾਰ ਦੀ ਖ਼ਬਰ ਹੋਵੇ, ਤਾਂ ਇਹ ਬਟਨ ਪੂਰੀ ਖ਼ਬਰ ਵਾਲਾ ਅਖ਼ਬਾਰ ਦਾ ਆਪਣਾ ਪੇਜ ਖੋਲ੍ਹਦਾ ਹੈ।',
      'अख़बार की ख़बर हो, तो यह बटन पूरी ख़बर वाला अख़बार का अपना पेज खोलता है।'), { at: 'middle' }),
    s('Open the link (shown here)', { k: 'button', icon: 'link', tone: 'ghost' }, w(
      'Some of our own news has a link with more to read. Press this and it opens inside the app.',
      'ਸਾਡੀ ਆਪਣੀ ਕਿਸੇ ਖ਼ਬਰ ਨਾਲ ਹੋਰ ਪੜ੍ਹਨ ਲਈ ਲਿੰਕ ਹੁੰਦਾ ਹੈ। ਇਹ ਦਬਾਓ, ਉਹ ਐਪ ਦੇ ਅੰਦਰ ਖੁੱਲ੍ਹੇਗਾ।',
      'हमारी अपनी किसी ख़बर के साथ और पढ़ने का लिंक होता है। इसे दबाएँ, वह ऐप के अंदर खुलेगा।'), { at: 'middle' }),
    s('All headlines', { k: 'button', icon: 'list', tone: 'ghost' }, w(
      'It takes you back to the list of all the news.',
      'ਇਹ ਤੁਹਾਨੂੰ ਸਾਰੀਆਂ ਖ਼ਬਰਾਂ ਦੀ ਲਿਸਟ ’ਤੇ ਵਾਪਸ ਲੈ ਜਾਂਦਾ ਹੈ।',
      'यह आपको सभी न्यूज़ की लिस्ट पर वापस ले जाता है।'), { at: 'end' }),
  ]),

  guide('news-gallery', 'Photo Gallery', 'images', w(
    'Photos chosen by the Sangat Saathi team.',
    'ਸੰਗਤ ਸਾਥੀ ਟੀਮ ਦੀਆਂ ਚੁਣੀਆਂ ਫ਼ੋਟੋਆਂ।',
    'संगत साथी टीम की चुनी हुई फ़ोटो।'), [
    s(w('Look at the photos', 'ਫ਼ੋਟੋਆਂ ਵੇਖੋ', 'फ़ोटो देखें'), { k: 'page', icon: 'images', lines: ['Photo'] }, w(
      'Scroll down to see them all. Under each photo stands who took it, or whose permission we have.',
      'ਸਾਰੀਆਂ ਵੇਖਣ ਲਈ ਹੇਠਾਂ ਵੱਲ ਜਾਓ। ਹਰ ਫ਼ੋਟੋ ਹੇਠਾਂ ਲਿਖਿਆ ਹੈ ਕਿ ਕਿਸ ਨੇ ਖਿੱਚੀ, ਜਾਂ ਕਿਸ ਦੀ ਇਜਾਜ਼ਤ ਹੈ।',
      'सभी देखने के लिए नीचे जाएँ। हर फ़ोटो के नीचे लिखा है कि किसने खींची, या किसकी परमिशन है।'), { at: 'middle' }),
  ]),

  guide('kirat', 'Kirat Kamai', 'business', w(
    'The sangat’s notice board: work, services, seva, satsang and ardas. There is no money in it.',
    'ਸੰਗਤ ਦਾ ਨੋਟਿਸ ਬੋਰਡ: ਕੰਮ, ਸਰਵਿਸ, ਸੇਵਾ, ਸਤਸੰਗ ਅਤੇ ਅਰਦਾਸ। ਇਸ ਵਿੱਚ ਪੈਸੇ ਦਾ ਕੋਈ ਲੈਣ-ਦੇਣ ਨਹੀਂ।',
    'संगत का नोटिस बोर्ड: काम, सर्विस, सेवा, सत्संग और अरदास। इसमें पैसे का कोई लेन-देन नहीं।'), [
    s('Post to Kirat', { k: 'button', icon: 'add' }, w(
      'Press it to write your own post. There is one form if you are hiring, one if you are looking for work, and one for seva, satsang or ardas.',
      'ਆਪਣੀ ਪੋਸਟ ਲਿਖਣ ਲਈ ਦਬਾਓ। ਕਿਸੇ ਨੂੰ ਕੰਮ ਤੇ ਰੱਖਣਾ ਹੈ ਤਾਂ ਇੱਕ ਫ਼ਾਰਮ ਹੈ, ਕੰਮ ਚਾਹੀਦਾ ਹੈ ਤਾਂ ਦੂਜਾ, ਅਤੇ ਸੇਵਾ, ਸਤਸੰਗ ਜਾਂ ਅਰਦਾਸ ਲਈ ਤੀਜਾ।',
      'अपनी पोस्ट लिखने के लिए दबाएँ। किसी को काम पर रखना है तो एक फ़ॉर्म है, काम चाहिए तो दूसरा, और सेवा, सत्संग या अरदास के लिए तीसरा।'), { at: 'top' }),
    s('My posts', { k: 'button', icon: 'list', tone: 'ghost' }, w(
      'It shows the posts you sent from this phone. There you can change or delete them.',
      'ਇਹ ਇਸ ਫ਼ੋਨ ਤੋਂ ਭੇਜੀਆਂ ਤੁਹਾਡੀਆਂ ਪੋਸਟਾਂ ਵਿਖਾਉਂਦਾ ਹੈ। ਉੱਥੇ ਤੁਸੀਂ ਉਹਨਾਂ ਨੂੰ ਬਦਲ ਜਾਂ ਮਿਟਾ ਸਕਦੇ ਹੋ।',
      'यह इस फ़ोन से भेजी आपकी पोस्ट दिखाता है। वहाँ आप उन्हें बदल या मिटा सकते हैं।'), { at: 'top' }),
    s('What to see', { k: 'dropdown', label: 'What to see', items: ['Jobs', 'Businesses and Services', 'Requests'], pick: 1 }, w(
      'Press it and choose. Jobs has work and workers. Businesses and Services has shops and people who do work for you. In Requests someone asks for a service.',
      'ਇਹ ਦਬਾ ਕੇ ਚੁਣੋ। “ਨੌਕਰੀਆਂ” ਵਿੱਚ ਕੰਮ ਅਤੇ ਕੰਮ ਕਰਨ ਵਾਲੇ ਹਨ। “ਕਾਰੋਬਾਰ ਅਤੇ ਸੇਵਾਵਾਂ” ਵਿੱਚ ਕੰਮ ਕਰਕੇ ਦੇਣ ਵਾਲੇ। “ਬੇਨਤੀਆਂ” ਵਿੱਚ ਲੋਕ ਕੰਮ ਲਈ ਮਦਦ ਮੰਗਦੇ ਹਨ।',
      'इसे दबाकर चुनें। “नौकरियाँ” में काम और काम करने वाले हैं। “कारोबार और सेवाएँ” में काम करके देने वाले। “अनुरोध” में लोग काम के लिए मदद माँगते हैं।'), { at: 'top' }),
    s('Seva', { k: 'dropdown', label: 'What to see', items: ['Seva', 'Satsang', 'Ardas'], pick: 1 }, w(
      'Seva is for giving or asking for free help. Satsang tells of gatherings with the day and place. Ardas has requests for an ardas.',
      '“ਸੇਵਾ” ਬਿਨਾਂ ਪੈਸੇ ਮਦਦ ਦੇਣ ਜਾਂ ਮੰਗਣ ਲਈ ਹੈ। “ਸਤਸੰਗ” ਵਿੱਚ ਇਕੱਠ ਦਾ ਦਿਨ ਅਤੇ ਥਾਂ ਹੈ। “ਅਰਦਾਸ” ਵਿੱਚ ਅਰਦਾਸ ਲਈ ਬੇਨਤੀਆਂ ਹਨ।',
      '“सेवा” बिना पैसे मदद देने या माँगने के लिए है। “सत्संग” में सभा का दिन और जगह है। “अरदास” में अरदास के लिए विनतियाँ हैं।'), { at: 'top' }),
    s('Search posts', { k: 'search', typed: 'Cook', found: [COOK] }, w(
      'Type a word, like cook or driver, and only the posts with that word stay.',
      'ਕੋਈ ਸ਼ਬਦ ਲਿਖੋ, ਜਿਵੇਂ ਰਸੋਈਆ ਜਾਂ ਡਰਾਈਵਰ, ਸਿਰਫ਼ ਉਸ ਸ਼ਬਦ ਵਾਲੀਆਂ ਪੋਸਟਾਂ ਰਹਿਣਗੀਆਂ।',
      'कोई शब्द लिखें, जैसे रसोइया या ड्राइवर, सिर्फ़ उस शब्द वाली पोस्ट रहेंगी।'), { at: 'top' }),
    s('Choose the city or kind', { k: 'dropdown', label: 'City', items: ['All cities', w('Amritsar', 'ਅੰਮ੍ਰਿਤਸਰ', 'अमृतसर'), w('Hyderabad', 'ਹੈਦਰਾਬਾਦ', 'हैदराबाद')], pick: 1 }, w(
      'Open it to see only your city, only one kind of work, or only people who are hiring.',
      'ਸਿਰਫ਼ ਆਪਣਾ ਸ਼ਹਿਰ, ਸਿਰਫ਼ ਇੱਕ ਕਿਸਮ ਦਾ ਕੰਮ, ਜਾਂ ਸਿਰਫ਼ ਕੰਮ ਦੇਣ ਵਾਲੇ ਵੇਖਣ ਲਈ ਇਹ ਖੋਲ੍ਹੋ।',
      'सिर्फ़ अपना शहर, सिर्फ़ एक तरह का काम, या सिर्फ़ काम देने वाले देखने के लिए इसे खोलें।'), { at: 'top' }),
    s(w('Open a post', 'ਪੋਸਟ ਖੋਲ੍ਹੋ', 'पोस्ट खोलें'), { k: 'rows', items: [COOK, w('Driver looking for work', 'ਡਰਾਈਵਰ ਨੂੰ ਕੰਮ ਚਾਹੀਦਾ ਹੈ', 'ड्राइवर को काम चाहिए')], icon: 'business' }, w(
      'Press a post to read all of it and to see the phone number or email. Show more at the end brings the next posts.',
      'ਪੂਰੀ ਪੋਸਟ ਪੜ੍ਹਨ ਅਤੇ ਫ਼ੋਨ ਨੰਬਰ ਜਾਂ ਈਮੇਲ ਵੇਖਣ ਲਈ ਉਸਨੂੰ ਦਬਾਓ। ਅਖ਼ੀਰ ਵਿੱਚ “ਹੋਰ ਦਿਖਾਓ” ਅਗਲੀਆਂ ਪੋਸਟਾਂ ਲਿਆਉਂਦਾ ਹੈ।',
      'पूरी पोस्ट पढ़ने और फ़ोन नंबर या ईमेल देखने के लिए उसे दबाएँ। अंत में “और दिखाएँ” अगली पोस्ट लाता है।'), { at: 'middle' }),
  ], ['Jobs', 'Seva', 'Satsang']),

  guide('kirat/[id]', w('One post', 'ਇੱਕ ਪੋਸਟ', 'एक पोस्ट'), 'business', w(
    'The whole post, with its photos, and how to reach the person who wrote it.',
    'ਪੂਰੀ ਪੋਸਟ, ਤਸਵੀਰਾਂ ਸਮੇਤ, ਅਤੇ ਲਿਖਣ ਵਾਲੇ ਨਾਲ ਗੱਲ ਕਿਵੇਂ ਕਰਨੀ ਹੈ।',
    'पूरी पोस्ट, तस्वीरों के साथ, और लिखने वाले से बात कैसे करनी है।'), [
    s('Watch the video', { k: 'button', icon: 'videocam' }, w(
      'If the person added a video, press this to see it here in the app. You can also copy its link.',
      'ਜੇ ਵੀਡੀਓ ਪਾਈ ਗਈ ਹੈ, ਤਾਂ ਐਪ ਵਿੱਚ ਹੀ ਵੇਖਣ ਲਈ ਇਹ ਦਬਾਓ। ਉਸਦਾ ਲਿੰਕ ਕਾਪੀ ਵੀ ਕਰ ਸਕਦੇ ਹੋ।',
      'अगर वीडियो डाला गया है, तो ऐप में ही देखने के लिए इसे दबाएँ। उसका लिंक कॉपी भी कर सकते हैं।'), { at: 'middle' }),
    s('Copy number to call', { k: 'button', icon: 'copy', tone: 'ghost', then: w('The number is copied', 'ਨੰਬਰ ਕਾਪੀ ਹੋ ਗਿਆ', 'नंबर कॉपी हो गया') }, w(
      'Press it, then paste the number in your phone or WhatsApp. An email address is copied the same way.',
      'ਇਹ ਦਬਾਓ, ਫਿਰ ਨੰਬਰ ਆਪਣੇ ਫ਼ੋਨ ਜਾਂ WhatsApp ਵਿੱਚ ਪੇਸਟ ਕਰੋ। ਈਮੇਲ ਪਤਾ ਵੀ ਇਸੇ ਤਰ੍ਹਾਂ ਕਾਪੀ ਹੁੰਦਾ ਹੈ।',
      'इसे दबाएँ, फिर नंबर अपने फ़ोन या WhatsApp में पेस्ट करें। ईमेल पता भी इसी तरह कॉपी होता है।'), { at: 'middle' }),
    s('Share', { k: 'button', icon: 'share' }, w(
      'Send this post to a friend or a family group.',
      'ਇਹ ਪੋਸਟ ਕਿਸੇ ਦੋਸਤ ਜਾਂ ਪਰਿਵਾਰ ਦੇ ਗਰੁੱਪ ਨੂੰ ਭੇਜੋ।',
      'यह पोस्ट किसी दोस्त या परिवार के ग्रुप को भेजें।'), { at: 'end' }),
    s('Report this post', { k: 'button', icon: 'flag', tone: 'ghost' }, w(
      'If something is wrong with a post, press this, choose why, and press Send report. We look at it.',
      'ਜੇ ਪੋਸਟ ਵਿੱਚ ਕੁਝ ਗ਼ਲਤ ਹੈ, ਇਹ ਦਬਾਓ, ਕਾਰਨ ਚੁਣੋ, ਅਤੇ “ਰਿਪੋਰਟ ਭੇਜੋ” ਦਬਾਓ। ਅਸੀਂ ਉਸਨੂੰ ਵੇਖਦੇ ਹਾਂ।',
      'अगर पोस्ट में कुछ गलत है, इसे दबाएँ, कारण चुनें, और “रिपोर्ट भेजें” दबाएँ। हम उसे देखते हैं।'), { at: 'end' }),
  ]),

  guide('kirat/post', 'Post to Kirat', 'add-circle', w(
    'Write your post here, step by step. A person reads it before anyone else sees it.',
    'ਆਪਣੀ ਪੋਸਟ ਇੱਥੇ ਕਦਮ-ਕਦਮ ਲਿਖੋ। ਕਿਸੇ ਨੂੰ ਵਿਖਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਕੋਈ ਇਸਨੂੰ ਪੜ੍ਹਦਾ ਹੈ।',
    'अपनी पोस्ट यहाँ एक-एक कदम करके लिखें। किसी को दिखाने से पहले कोई इसे पढ़ता है।'), [
    s('I am hiring', { k: 'rows', items: ['I am hiring', 'I am looking for work', 'Seva, satsang or ardas'], icon: 'business', pick: 0 }, w(
      'Press this if you need a worker, or someone to do a job for you, like a plumber.',
      'ਜੇ ਤੁਹਾਨੂੰ ਕੰਮ ਕਰਨ ਵਾਲਾ ਚਾਹੀਦਾ ਹੈ, ਜਾਂ ਕੋਈ ਕੰਮ ਕਰਵਾਉਣਾ ਹੈ, ਜਿਵੇਂ ਪਲੰਬਰ ਤੋਂ, ਤਾਂ ਇਹ ਦਬਾਓ।',
      'अगर आपको काम करने वाला चाहिए, या कोई काम करवाना है, जैसे प्लंबर से, तो इसे दबाएँ।'), { at: 'top' }),
    s('I am looking for work', { k: 'rows', items: ['I am hiring', 'I am looking for work', 'Seva, satsang or ardas'], icon: 'business', pick: 1 }, w(
      'Press this if you want a job, or customers for your service or shop. The third one is for seva, a satsang or an ardas.',
      'ਜੇ ਤੁਹਾਨੂੰ ਨੌਕਰੀ ਚਾਹੀਦੀ ਹੈ, ਜਾਂ ਆਪਣੇ ਕੰਮ ਜਾਂ ਦੁਕਾਨ ਲਈ ਗਾਹਕ, ਤਾਂ ਇਹ ਦਬਾਓ। ਤੀਜਾ ਸੇਵਾ, ਸਤਸੰਗ ਜਾਂ ਅਰਦਾਸ ਲਈ ਹੈ।',
      'अगर आपको नौकरी चाहिए, या अपने काम या दुकान के लिए ग्राहक, तो इसे दबाएँ। तीसरा सेवा, सत्संग या अरदास के लिए है।'), { at: 'top' }),
    s('I am looking for', { k: 'dropdown', label: 'I am looking for', items: ['A job', 'Customers for my service', 'Customers for my business'], pick: 0 }, w(
      'Open it to say more exactly what you want. If it is not in the list, press Other and type it yourself.',
      'ਠੀਕ-ਠੀਕ ਦੱਸਣ ਲਈ ਇਹ ਖੋਲ੍ਹੋ ਕਿ ਕੀ ਚਾਹੀਦਾ ਹੈ। ਜੇ ਲਿਸਟ ਵਿੱਚ ਨਹੀਂ, ਤਾਂ “ਹੋਰ” ਦਬਾ ਕੇ ਆਪ ਲਿਖੋ।',
      'ठीक-ठीक बताने के लिए इसे खोलें कि क्या चाहिए। अगर लिस्ट में नहीं है, तो “अन्य” दबाकर ख़ुद लिखें।'), { at: 'top' }),
    s('Title', { k: 'form', fields: ['Title', 'Description'] }, w(
      'Write a short title, like Cook needed. In the second box say what the work is, the hours, and what people should know.',
      'ਛੋਟਾ ਟਾਈਟਲ ਲਿਖੋ, ਜਿਵੇਂ “ਰਸੋਈਏ ਦੀ ਲੋੜ ਹੈ”। ਦੂਜੇ ਡੱਬੇ ਵਿੱਚ ਦੱਸੋ ਕਿ ਕੰਮ ਕੀ ਹੈ, ਸਮਾਂ, ਅਤੇ ਹੋਰ ਜ਼ਰੂਰੀ ਗੱਲਾਂ।',
      'छोटा टाइटल लिखें, जैसे “रसोइए की ज़रूरत है”। दूसरे डिब्बे में बताएँ कि काम क्या है, समय, और दूसरी ज़रूरी बातें।'), { at: 'top' }),
    s('Category', { k: 'dropdown', label: 'Category', items: ['Food and catering', 'Other'] }, w(
      'For work, a service or seva, choose the kind of work. If yours is not in the list, type it yourself.',
      'ਕੰਮ, ਸਰਵਿਸ ਜਾਂ ਸੇਵਾ ਲਈ, ਕੰਮ ਦੀ ਕਿਸਮ ਚੁਣੋ। ਜੇ ਲਿਸਟ ਵਿੱਚ ਨਹੀਂ, ਤਾਂ ਆਪ ਲਿਖੋ।',
      'काम, सर्विस या सेवा के लिए, काम का टाइप चुनें। अगर लिस्ट में नहीं है, तो ख़ुद लिखें।'), { at: 'middle' }),
    s('Venue', { k: 'form', fields: ['Venue', 'Date'] }, w(
      'Only for a satsang. Write where it is, the day, and the time if you know it. The day is shown back in words, so you can check it.',
      'ਸਿਰਫ਼ ਸਤਸੰਗ ਲਈ। ਲਿਖੋ ਕਿ ਕਿੱਥੇ ਹੈ, ਕਿਹੜਾ ਦਿਨ, ਅਤੇ ਪਤਾ ਹੋਵੇ ਤਾਂ ਸਮਾਂ। ਦਿਨ ਸ਼ਬਦਾਂ ਵਿੱਚ ਵੀ ਦਿਸਦਾ ਹੈ, ਤਾਂ ਜੋ ਤੁਸੀਂ ਜਾਂਚ ਸਕੋ।',
      'सिर्फ़ सत्संग के लिए। लिखें कि कहाँ है, कौन-सा दिन, और पता हो तो समय। दिन शब्दों में भी दिखता है, ताकि आप जाँच सकें।'), { at: 'middle' }),
    s('Post without my name (anonymous)', { k: 'icon', icon: 'square', after: 'checkbox' }, w(
      'Only for an ardas. Press this box to ask without your name, or leave it and write just your first name.',
      'ਸਿਰਫ਼ ਅਰਦਾਸ ਲਈ। ਨਾਮ ਤੋਂ ਬਿਨਾਂ ਬੇਨਤੀ ਕਰਨ ਲਈ ਇਹ ਖਾਨਾ ਦਬਾਓ, ਜਾਂ ਛੱਡ ਕੇ ਸਿਰਫ਼ ਪਹਿਲਾ ਨਾਮ ਲਿਖੋ।',
      'सिर्फ़ अरदास के लिए। बिना नाम के विनती करने के लिए यह खाना दबाएँ, या छोड़कर सिर्फ़ पहला नाम लिखें।'), { at: 'middle' }),
    s('City', { k: 'form', fields: ['City', 'Country'] }, w(
      'Write your city and country, so that people near you find the post.',
      'ਆਪਣਾ ਸ਼ਹਿਰ ਅਤੇ ਦੇਸ਼ ਲਿਖੋ, ਤਾਂ ਜੋ ਤੁਹਾਡੇ ਨੇੜੇ ਦੇ ਲੋਕ ਪੋਸਟ ਲੱਭ ਸਕਣ।',
      'अपना शहर और देश लिखें, ताकि आपके पास के लोग पोस्ट खोज सकें।'), { at: 'middle' }),
    s('Add photos or a video (optional)', { k: 'button', label: 'Add a photo', icon: 'image', tone: 'ghost' }, w(
      'If you like, open this and add up to four photos, or paste a YouTube link. You can take a photo out again.',
      'ਜੇ ਚਾਹੋ, ਇਹ ਖੋਲ੍ਹੋ ਅਤੇ ਚਾਰ ਤੱਕ ਤਸਵੀਰਾਂ ਪਾਓ, ਜਾਂ YouTube ਦਾ ਲਿੰਕ ਪੇਸਟ ਕਰੋ। ਤਸਵੀਰ ਹਟਾ ਵੀ ਸਕਦੇ ਹੋ।',
      'चाहें तो इसे खोलें और चार तक तस्वीरें डालें, या YouTube का लिंक पेस्ट करें। तस्वीर हटा भी सकते हैं।'), { at: 'middle' }),
    s('How can people reach you?', { k: 'form', fields: ['Phone number', 'WhatsApp number', 'Email address'] }, w(
      'One is enough: phone, WhatsApp or email. Everyone who opens the post can see it, so write only what you want to show.',
      'ਇੱਕ ਕਾਫ਼ੀ ਹੈ: ਫ਼ੋਨ, WhatsApp ਜਾਂ ਈਮੇਲ। ਪੋਸਟ ਖੋਲ੍ਹਣ ਵਾਲਾ ਹਰ ਕੋਈ ਵੇਖ ਸਕਦਾ ਹੈ, ਇਸ ਲਈ ਉਹੀ ਲਿਖੋ ਜੋ ਵਿਖਾਉਣਾ ਹੈ।',
      'एक काफ़ी है: फ़ोन, WhatsApp या ईमेल। पोस्ट खोलने वाला हर कोई देख सकता है, इसलिए वही लिखें जो दिखाना है।'), { at: 'end' }),
    s('Send for approval', { k: 'button', icon: 'send', then: THANKS }, w(
      'Press the small box to agree that people can see your number, then press this. The post shows after it has been read.',
      'ਛੋਟਾ ਖਾਨਾ ਦਬਾ ਕੇ ਇਜਾਜ਼ਤ ਦਿਓ ਕਿ ਲੋਕ ਤੁਹਾਡਾ ਨੰਬਰ ਵੇਖ ਸਕਦੇ ਹਨ, ਫਿਰ ਇਹ ਦਬਾਓ। ਪੜ੍ਹੇ ਜਾਣ ਤੋਂ ਬਾਅਦ ਪੋਸਟ ਦਿਸਦੀ ਹੈ।',
      'छोटा खाना दबाकर इजाज़त दें कि लोग आपका नंबर देख सकते हैं, फिर इसे दबाएँ। पढ़े जाने के बाद पोस्ट दिखती है।'), { at: 'end' }),
  ]),

  guide('kirat/mine', 'My posts', 'list', w(
    'The posts you sent from this phone. Each one says whether it is waiting, shown or ended.',
    'ਇਸ ਫ਼ੋਨ ਤੋਂ ਭੇਜੀਆਂ ਤੁਹਾਡੀਆਂ ਪੋਸਟਾਂ। ਹਰ ਇੱਕ ’ਤੇ ਲਿਖਿਆ ਹੈ ਕਿ ਉਹ ਉਡੀਕ ਵਿੱਚ ਹੈ, ਦਿਸ ਰਹੀ ਹੈ ਜਾਂ ਖ਼ਤਮ ਹੋਈ।',
    'इस फ़ोन से भेजी आपकी पोस्ट। हर एक पर लिखा है कि वह इंतज़ार में है, दिख रही है या ख़त्म हुई।'), [
    s('Open', { k: 'button', tone: 'ghost' }, w(
      'When your post is up, press Open to see it as others see it.',
      'ਜਦੋਂ ਪੋਸਟ ਸਭ ਨੂੰ ਦਿਸ ਰਹੀ ਹੋਵੇ, ਉਸਨੂੰ ਦੂਜਿਆਂ ਵਾਂਗ ਵੇਖਣ ਲਈ “ਖੋਲ੍ਹੋ” ਦਬਾਓ।',
      'जब पोस्ट सबको दिख रही हो, उसे दूसरों की तरह देखने के लिए “खोलें” दबाएँ।'), { at: 'middle' }),
    s('Change', { k: 'button', icon: 'create', tone: 'ghost' }, w(
      'Put a mistake right or change your number. The post is read again before it shows again.',
      'ਗ਼ਲਤੀ ਠੀਕ ਕਰੋ ਜਾਂ ਨੰਬਰ ਬਦਲੋ। ਮੁੜ ਦਿਸਣ ਤੋਂ ਪਹਿਲਾਂ ਪੋਸਟ ਫਿਰ ਪੜ੍ਹੀ ਜਾਂਦੀ ਹੈ।',
      'गलती ठीक करें या नंबर बदलें। फिर दिखने से पहले पोस्ट दोबारा पढ़ी जाती है।'), { at: 'middle' }),
    s('Delete', { k: 'button', icon: 'trash', tone: 'ghost', then: ASKS }, w(
      'Work found? Press Delete, then Yes. The post is gone for good.',
      'ਕੰਮ ਮਿਲ ਗਿਆ? “ਮਿਟਾਓ” ਦਬਾਓ, ਫਿਰ “ਹਾਂ”। ਪੋਸਟ ਹਮੇਸ਼ਾ ਲਈ ਹਟ ਜਾਂਦੀ ਹੈ।',
      'काम मिल गया? “मिटाएँ” दबाएँ, फिर “हाँ”। पोस्ट हमेशा के लिए हट जाती है।'), { at: 'middle' }),
    s('Remove from this list', { k: 'button', tone: 'ghost' }, w(
      'When a post is no longer there, this takes its line away from your list.',
      'ਜਦੋਂ ਕੋਈ ਪੋਸਟ ਨਾ ਰਹੇ, ਇਹ ਉਸਨੂੰ ਤੁਹਾਡੀ ਲਿਸਟ ਵਿੱਚੋਂ ਹਟਾ ਦਿੰਦਾ ਹੈ।',
      'जब कोई पोस्ट न रहे, यह उसे आपकी लिस्ट से हटा देता है।'), { at: 'middle' }),
  ]),

  guide('professionals', PRO, 'person-add', w(
    'Find an advocate, a doctor, an accountant and others in your city.',
    'ਆਪਣੇ ਸ਼ਹਿਰ ਵਿੱਚ ਵਕੀਲ, ਡਾਕਟਰ, ਅਕਾਊਂਟੈਂਟ ਅਤੇ ਹੋਰ ਲੱਭੋ।',
    'अपने शहर में वकील, डॉक्टर, अकाउंटेंट और दूसरे लोग खोजें।'), [
    s(w('Search by name, city or profession', 'ਨਾਂ, ਸ਼ਹਿਰ ਜਾਂ ਪੇਸ਼ੇ ਨਾਲ ਲੱਭੋ', 'नाम, शहर या पेशे से खोजें'), { k: 'search', typed: 'Doctor', found: [DOCTOR] }, w(
      'Type a name, a city or a kind of work. Only the people who match stay.',
      'ਨਾਂ, ਸ਼ਹਿਰ ਜਾਂ ਕੰਮ ਲਿਖੋ। ਸਿਰਫ਼ ਮੇਲ ਖਾਂਦੇ ਲੋਕ ਰਹਿਣਗੇ।',
      'नाम, शहर या काम लिखें। सिर्फ़ मेल खाने वाले लोग रहेंगे।'), { at: 'top' }),
    s(PROFESSION, { k: 'dropdown', label: PROFESSION, items: [w('All professions', 'ਸਾਰੇ ਪੇਸ਼ੇ', 'सभी पेशे'), DOCTOR, ADVOCATE], pick: 1 }, w(
      'Press it and choose the profession. When people are listed, you can choose the city in the same way.',
      'ਇਹ ਦਬਾਓ ਅਤੇ ਕੰਮ ਚੁਣੋ। ਜਦੋਂ ਲਿਸਟ ਵਿੱਚ ਲੋਕ ਹੋਣ, ਸ਼ਹਿਰ ਵੀ ਇਸੇ ਤਰ੍ਹਾਂ ਚੁਣ ਸਕਦੇ ਹੋ।',
      'इसे दबाएँ और काम चुनें। जब लिस्ट में लोग हों, शहर भी इसी तरह चुन सकते हैं।'), { at: 'top' }),
    s(w('Show phone number', 'ਫ਼ੋਨ ਨੰਬਰ ਵੇਖੋ', 'फ़ोन नंबर देखें'), { k: 'button', icon: 'call', then: w('Copy the number', 'ਨੰਬਰ ਕਾਪੀ ਕਰੋ', 'नंबर कॉपी करें') }, w(
      'Each card has the name, city, years of work and languages. Press this for the number, then copy it. Please ask for their registration.',
      'ਹਰ ਕਾਰਡ ’ਤੇ ਨਾਂ, ਸ਼ਹਿਰ, ਤਜਰਬਾ ਅਤੇ ਭਾਸ਼ਾਵਾਂ ਹਨ। ਨੰਬਰ ਲਈ ਇਹ ਦਬਾਓ, ਫਿਰ ਕਾਪੀ ਕਰੋ। ਉਨ੍ਹਾਂ ਦੀ ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਜ਼ਰੂਰ ਪੁੱਛੋ।',
      'हर कार्ड पर नाम, शहर, अनुभव और भाषाएँ हैं। नंबर के लिए इसे दबाएँ, फिर कॉपी करें। उनका रजिस्ट्रेशन ज़रूर पूछें।'), { at: 'middle' }),
    s(ADD_NAME, { k: 'button' }, w(
      'Are you a professional? Press this to put your own name in the list, so that the sangat can find you.',
      'ਕੀ ਤੁਸੀਂ ਵੀ ਪ੍ਰੋਫ਼ੈਸ਼ਨਲ ਹੋ? ਲਿਸਟ ਵਿੱਚ ਆਪਣਾ ਨਾਂ ਪਾਉਣ ਲਈ ਇਹ ਦਬਾਓ, ਤਾਂ ਜੋ ਸੰਗਤ ਤੁਹਾਨੂੰ ਲੱਭ ਸਕੇ।',
      'क्या आप भी प्रोफ़ेशनल हैं? लिस्ट में अपना नाम डालने के लिए इसे दबाएँ, ताकि संगत आपको खोज सके।'), { at: 'end' }),
    s(MY_ENTRY, { k: 'button', icon: 'list', tone: 'ghost' }, w(
      'If you added your name from this phone, change it or remove it here.',
      'ਜੇ ਤੁਸੀਂ ਇਸ ਫ਼ੋਨ ਤੋਂ ਨਾਂ ਦਰਜ ਕੀਤਾ ਹੈ, ਤਾਂ ਉਸਨੂੰ ਇੱਥੇ ਬਦਲੋ ਜਾਂ ਹਟਾਓ।',
      'अगर आपने इस फ़ोन से नाम दर्ज किया है, तो उसे यहाँ बदलें या हटाएँ।'), { at: 'end' }),
  ]),

  guide('professionals/register', ADD_NAME, 'person-add', w(
    'Put your name in the list of professionals. Nobody sees it until we have looked at it.',
    'ਪ੍ਰੋਫ਼ੈਸ਼ਨਲ ਲੋਕਾਂ ਦੀ ਲਿਸਟ ਵਿੱਚ ਆਪਣਾ ਨਾਂ ਪਾਓ। ਸਾਡੇ ਵੇਖਣ ਤੋਂ ਪਹਿਲਾਂ ਕਿਸੇ ਨੂੰ ਨਹੀਂ ਦਿਸਦਾ।',
    'प्रोफ़ेशनल लोगों की लिस्ट में अपना नाम डालें। हमारे देखने से पहले किसी को नहीं दिखता।'), [
    s(w('Full name', 'ਪੂਰਾ ਨਾਂ', 'पूरा नाम'), { k: 'form', fields: [w('Full name', 'ਪੂਰਾ ਨਾਂ', 'पूरा नाम'), 'City', w('Years of experience', 'ਤਜਰਬੇ ਦੇ ਸਾਲ', 'अनुभव के साल')] }, w(
      'Write your name, your city and how many years you have worked.',
      'ਆਪਣਾ ਨਾਂ, ਸ਼ਹਿਰ ਅਤੇ ਤਜਰਬੇ ਦੇ ਸਾਲ ਲਿਖੋ।',
      'अपना नाम, शहर और अनुभव के साल लिखें।'), { at: 'top' }),
    s(PROFESSION, { k: 'dropdown', label: PROFESSION, items: [DOCTOR, ADVOCATE] }, w(
      'Press Choose and find your profession in the list.',
      '“ਚੁਣੋ” ਦਬਾਓ ਅਤੇ ਲਿਸਟ ਵਿੱਚੋਂ ਆਪਣਾ ਕੰਮ ਲੱਭੋ।',
      '“चुनें” दबाएँ और लिस्ट में से अपना काम खोजें।'), { at: 'top' }),
    s(w('Languages', 'ਭਾਸ਼ਾਵਾਂ', 'भाषाएँ'), { k: 'pills', items: ['Punjabi', 'English', 'Hindi'], pick: 2 }, w(
      'Punjabi is already chosen. Press every other language you speak. Press one again to take it out.',
      'ਪੰਜਾਬੀ ਪਹਿਲਾਂ ਹੀ ਚੁਣੀ ਹੋਈ ਹੈ। ਹੋਰ ਜੋ ਭਾਸ਼ਾਵਾਂ ਬੋਲਦੇ ਹੋ, ਉਹ ਵੀ ਦਬਾਓ। ਹਟਾਉਣ ਲਈ ਫਿਰ ਦਬਾਓ।',
      'पंजाबी पहले से चुनी हुई है। और जो भाषाएँ बोलते हैं, वे भी दबाएँ। हटाने के लिए फिर दबाएँ।'), { at: 'middle' }),
    s('Phone number', { k: 'form', fields: ['Phone number', w('Registration number', 'ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਨੰਬਰ', 'रजिस्ट्रेशन नंबर')] }, w(
      'People call you on this phone number. The registration number is only for us to check, and nobody else sees it.',
      'ਲੋਕ ਤੁਹਾਨੂੰ ਇਸ ਫ਼ੋਨ ਨੰਬਰ ’ਤੇ ਕਾਲ ਕਰਦੇ ਹਨ। ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਨੰਬਰ ਸਿਰਫ਼ ਸਾਡੀ ਜਾਂਚ ਲਈ ਹੈ, ਹੋਰ ਕੋਈ ਨਹੀਂ ਵੇਖਦਾ।',
      'लोग आपको इस फ़ोन नंबर पर कॉल करते हैं। रजिस्ट्रेशन नंबर सिर्फ़ हमारी जाँच के लिए है, और कोई नहीं देखता।'), { at: 'middle' }),
    s(w('Send', 'ਭੇਜੋ', 'भेजें'), { k: 'button', icon: 'send', then: w('We look at it first', 'ਪਹਿਲਾਂ ਅਸੀਂ ਵੇਖਦੇ ਹਾਂ', 'पहले हम देखते हैं') }, w(
      'Press the small box to agree that everyone can see these details, then press Send. If a box is empty, the page shows you which.',
      'ਛੋਟਾ ਖਾਨਾ ਦਬਾ ਕੇ ਇਜਾਜ਼ਤ ਦਿਓ ਕਿ ਇਹ ਜਾਣਕਾਰੀ ਸਭ ਨੂੰ ਦਿਸ ਸਕਦੀ ਹੈ, ਫਿਰ “ਭੇਜੋ” ਦਬਾਓ। ਕੋਈ ਡੱਬਾ ਖ਼ਾਲੀ ਰਹੇ ਤਾਂ ਪੇਜ ਦੱਸਦਾ ਹੈ।',
      'छोटा खाना दबाकर इजाज़त दें कि यह जानकारी सबको दिख सकती है, फिर “भेजें” दबाएँ। कोई डिब्बा खाली रहे तो पेज बताता है।'), { at: 'end' }),
  ]),

  guide('professionals/mine', MY_ENTRY, 'person', w(
    'The name you added from this phone, and whether it is waiting or already in the list.',
    'ਇਸ ਫ਼ੋਨ ਤੋਂ ਦਰਜ ਕੀਤਾ ਤੁਹਾਡਾ ਨਾਂ, ਅਤੇ ਇਹ ਕਿ ਉਹ ਉਡੀਕ ਵਿੱਚ ਹੈ ਜਾਂ ਲਿਸਟ ਵਿੱਚ ਆ ਗਿਆ।',
    'इस फ़ोन से दर्ज किया आपका नाम, और यह कि वह इंतज़ार में है या लिस्ट में आ गया।'), [
    s('Change', { k: 'button', icon: 'create', tone: 'ghost' }, w(
      'Change your number, city or anything else, and send it again. Until we have looked at it, your name is not shown.',
      'ਆਪਣਾ ਨੰਬਰ, ਸ਼ਹਿਰ ਜਾਂ ਹੋਰ ਕੁਝ ਬਦਲੋ ਅਤੇ ਮੁੜ ਭੇਜੋ। ਸਾਡੇ ਵੇਖਣ ਤੱਕ ਤੁਹਾਡਾ ਨਾਂ ਨਹੀਂ ਦਿਸਦਾ।',
      'अपना नंबर, शहर या कुछ और बदलें और फिर भेजें। हमारे देखने तक आपका नाम नहीं दिखता।'), { at: 'middle' }),
    s(w('Remove my entry', 'ਮੇਰਾ ਨਾਂ ਹਟਾਓ', 'मेरा नाम हटाएँ'), { k: 'button', icon: 'trash', tone: 'ghost', then: ASKS }, w(
      'Press it, then Yes, and your name is taken out for good.',
      'ਇਹ ਦਬਾਓ, ਫਿਰ “ਹਾਂ”, ਅਤੇ ਤੁਹਾਡਾ ਨਾਂ ਹਮੇਸ਼ਾ ਲਈ ਹਟ ਜਾਂਦਾ ਹੈ।',
      'इसे दबाएँ, फिर “हाँ”, और आपका नाम हमेशा के लिए हट जाता है।'), { at: 'middle' }),
    s(w('Take it off this screen', 'ਇਸ ਸਕ੍ਰੀਨ ਤੋਂ ਹਟਾਓ', 'इस स्क्रीन से हटाएँ'), { k: 'button', tone: 'ghost' }, w(
      'If your entry is no longer in the list, this clears the old card from your phone.',
      'ਜੇ ਤੁਹਾਡਾ ਨਾਂ ਹੁਣ ਲਿਸਟ ਵਿੱਚ ਨਹੀਂ, ਤਾਂ ਇਹ ਪੁਰਾਣਾ ਕਾਰਡ ਫ਼ੋਨ ਤੋਂ ਹਟਾ ਦਿੰਦਾ ਹੈ।',
      'अगर आपका नाम अब लिस्ट में नहीं, तो यह पुराना कार्ड फ़ोन से हटा देता है।'), { at: 'middle' }),
  ]),
];
