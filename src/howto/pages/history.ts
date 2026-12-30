// "How this works": Sikh History, the Gurus, Sakhis, Know Sikhi, the Gurdwaras and Ask Sangat Saathi. Punjabi and Hindi are drafts until a
// native reader has checked them.
import { guide, s, w, type Slide, type When, type Words } from '../make.ts';

const LANGS = ['ਪੰਜਾਬੀ', 'हिंदी', 'English'];
/** The row "Read in" (src/reading/LanguageChooser.tsx, WordLangChooser), which many of these pages have. */
const readIn = (when: When = { at: 'top' }, text?: Words): Slide => s(w('Read in', 'ਇਸ ਭਾਸ਼ਾ ਵਿੱਚ ਪੜ੍ਹੋ', 'इस भाषा में पढ़ें'), { k: 'pills', items: LANGS, pick: 2 }, text ?? w(
  'Press Punjabi, Hindi or English. You can choose one, two or all three, and press again to take one off.',
  'ਪੰਜਾਬੀ, ਹਿੰਦੀ ਜਾਂ ਅੰਗਰੇਜ਼ੀ ਦਬਾਓ। ਇੱਕ, ਦੋ ਜਾਂ ਤਿੰਨੇ ਚੁਣ ਸਕਦੇ ਹੋ, ਅਤੇ ਹਟਾਉਣ ਲਈ ਫਿਰ ਦਬਾਓ।',
  'पंजाबी, हिंदी या अंग्रेज़ी दबाएँ। एक, दो या तीनों चुन सकते हैं, और हटाने के लिए फिर दबाएँ।'), when);
/** App language, at the top of some lists (src/page/AppLanguage.tsx). */
const appLanguage = (): Slide => s('App language', { k: 'dropdown', label: 'App language', items: LANGS, pick: 1 }, w(
  'At the top you can change the language. The whole app changes with it, not only this page.',
  'ਉੱਪਰ ਤੁਸੀਂ ਭਾਸ਼ਾ ਬਦਲ ਸਕਦੇ ਹੋ। ਸਿਰਫ਼ ਇਹ ਪੇਜ ਨਹੀਂ, ਸਾਰੀ ਐਪ ਉਸ ਭਾਸ਼ਾ ਵਿੱਚ ਹੋ ਜਾਂਦੀ ਹੈ।',
  'ऊपर आप भाषा बदल सकते हैं। सिर्फ़ यह पेज नहीं, पूरा ऐप उस भाषा में हो जाता है।'), { at: 'top' });
const UNDERLINED = w('Underlined words', 'ਹੇਠਾਂ ਲਾਈਨ ਵਾਲੇ ਸ਼ਬਦ', 'नीचे लाइन वाले शब्द');
const CARD = w('A small card opens', 'ਇੱਕ ਛੋਟਾ ਕਾਰਡ ਖੁੱਲ੍ਹਦਾ ਹੈ', 'एक छोटा कार्ड खुलता है');
const NANAK = 'Guru Nanak Dev Ji', AKAL = 'Sri Akal Takht Sahib', HARMANDIR = 'Sri Harmandir Sahib';
const LALO = w('Bhai Lalo and Malik Bhago', 'ਭਾਈ ਲਾਲੋ ਅਤੇ ਮਲਿਕ ਭਾਗੋ', 'भाई लालो और मलिक भागो'), SAJJAN = w('Sajjan the Deceiver', 'ਸੱਜਣ ਠੱਗ', 'सज्जन ठग'), WATER = w('Water for Everyone', 'ਸਭ ਲਈ ਪਾਣੀ', 'सबके लिए पानी');
const LANGAR = w('Langar', 'ਲੰਗਰ', 'लंगर'), KITCHEN = w('The Guru’s free kitchen, open to everyone.', 'ਗੁਰੂ ਕਾ ਲੰਗਰ, ਜੋ ਸਭ ਲਈ ਖੁੱਲ੍ਹਾ ਹੈ।', 'गुरु का लंगर, जो सबके लिए खुला है।');

export default [
  guide('history', 'Sikh History', 'library', w(
    'All of Sikh history is kept together here. Press a row to open it.',
    'ਸਿੱਖ ਇਤਿਹਾਸ ਸਾਰਾ ਇੱਥੇ ਇੱਕ ਥਾਂ ਹੈ। ਖੋਲ੍ਹਣ ਲਈ ਕਿਸੇ ਕਤਾਰ ਨੂੰ ਦਬਾਓ।',
    'सिख इतिहास सारा यहाँ एक जगह है। खोलने के लिए किसी लाइन को दबाएँ।'), [
    s('The Ten Gurus', { k: 'rows', items: ['The Ten Gurus'], icon: 'people', detail: 'Their lives, teachings and banis' }, w(
      'Opens the ten Guru Sahiban. Each has a page of their own, with their life, teachings and banis.',
      'ਦਸ ਗੁਰੂ ਸਾਹਿਬਾਨ ਦਾ ਪੇਜ ਖੁੱਲ੍ਹਦਾ ਹੈ। ਹਰ ਗੁਰੂ ਸਾਹਿਬ ਦਾ ਆਪਣਾ ਪੇਜ ਹੈ: ਜੀਵਨ, ਸਿੱਖਿਆਵਾਂ ਅਤੇ ਬਾਣੀਆਂ।',
      'दस गुरु साहिबान का पेज खुलता है। हर गुरु साहिब का अपना पेज है: जीवन, शिक्षाएँ और बाणियाँ।'), { at: 'top', on: ['gurus'] }),
    s('Sakhis', { k: 'rows', items: [LALO, SAJJAN, WATER], icon: 'chatbubbles' }, w(
      'Short stories from Sikh history, good to read with children. Each one ends with what it teaches.',
      'ਸਿੱਖ ਇਤਿਹਾਸ ਦੀਆਂ ਛੋਟੀਆਂ ਸਾਖੀਆਂ, ਬੱਚਿਆਂ ਨਾਲ ਪੜ੍ਹਨ ਲਈ ਵੀ ਚੰਗੀਆਂ। ਹਰ ਸਾਖੀ ਦੇ ਅੰਤ ਵਿੱਚ ਉਸਦੀ ਸਿੱਖਿਆ ਹੈ।',
      'सिख इतिहास की छोटी साखियाँ, बच्चों के साथ पढ़ने के लिए भी अच्छी। हर साखी के अंत में उसकी सीख है।'), { at: 'top', on: ['sakhis'] }),
    s('About Sikhism', { k: 'page', icon: 'information-circle', lines: [w('Who are the Sikhs?', 'ਸਿੱਖ ਕੌਣ ਹਨ?', 'सिख कौन हैं?'), w('One God', 'ਇੱਕ ਪਰਮਾਤਮਾ', 'एक परमात्मा')] }, w(
      'New to Sikhi? Start here. It is a short introduction that anyone can follow.',
      'ਸਿੱਖੀ ਬਾਰੇ ਪਹਿਲੀ ਵਾਰ ਪੜ੍ਹ ਰਹੇ ਹੋ? ਇੱਥੋਂ ਸ਼ੁਰੂ ਕਰੋ। ਇਹ ਛੋਟੀ ਜਾਣ-ਪਛਾਣ ਹਰ ਕਿਸੇ ਨੂੰ ਸਮਝ ਆਉਂਦੀ ਹੈ।',
      'सिखी के बारे में पहली बार पढ़ रहे हैं? यहाँ से शुरू करें। यह छोटा परिचय हर किसी की समझ में आता है।'), { at: 'top', on: ['about_sikhism'] }),
    s('Know Sikhi', { k: 'rows', items: ['Bhagat Kabir Ji', AKAL, 'Seva'], icon: 'library' }, w(
      'Short pages about people, places and ideas of Sikhi, one subject on each page.',
      'ਸਿੱਖੀ ਦੇ ਲੋਕਾਂ, ਥਾਵਾਂ ਅਤੇ ਵਿਚਾਰਾਂ ਬਾਰੇ ਛੋਟੇ ਪੇਜ। ਹਰ ਪੇਜ ’ਤੇ ਇੱਕ ਹੀ ਟੌਪਿਕ।',
      'सिखी के लोगों, जगहों और विचारों के बारे में छोटे पेज। हर पेज पर एक ही टॉपिक।'), { at: 'middle', on: ['topics'] }),
    s('Common questions', { k: 'talk', ask: w('What is langar?', 'ਲੰਗਰ ਕੀ ਹੈ?', 'लंगर क्या है?'), answer: KITCHEN }, w(
      'Questions people often ask about Sikhi, each with a short answer.',
      'ਸਿੱਖੀ ਬਾਰੇ ਅਕਸਰ ਪੁੱਛੇ ਜਾਂਦੇ ਸਵਾਲ, ਹਰ ਇੱਕ ਦਾ ਛੋਟਾ ਜਵਾਬ।',
      'सिखी के बारे में अक्सर पूछे जाने वाले सवाल, हर एक का छोटा जवाब।'), { at: 'middle', on: ['questions'] }),
    s('Journeys of Guru Nanak Dev Ji', { k: 'map', label: w('Sultanpur Lodhi', 'ਸੁਲਤਾਨਪੁਰ ਲੋਧੀ', 'सुल्तानपुर लोधी') }, w(
      'Follow the udasis stop by stop. Every place can be seen on the map.',
      'ਉਦਾਸੀਆਂ ਇੱਕ-ਇੱਕ ਪੜਾਅ ਕਰਕੇ ਵੇਖੋ। ਹਰ ਥਾਂ ਨਕਸ਼ੇ ’ਤੇ ਵੀ ਦਿਸਦੀ ਹੈ।',
      'उदासियाँ एक-एक पड़ाव करके देखें। हर जगह नक्शे पर भी दिखती है।'), { at: 'middle', on: ['journeys'] }),
    s('Pictures', { k: 'tiles', items: [['image', 'Paintings of the Gurus'], ['business', 'Gurdwaras']], pick: 0 }, w(
      'Old paintings of the Guru Sahiban, and photographs of historic Gurdwaras.',
      'ਗੁਰੂ ਸਾਹਿਬਾਨ ਦੇ ਪੁਰਾਣੇ ਚਿੱਤਰ, ਅਤੇ ਇਤਿਹਾਸਕ ਗੁਰਦੁਆਰਿਆਂ ਦੀਆਂ ਤਸਵੀਰਾਂ।',
      'गुरु साहिबान के पुराने चित्र, और ऐतिहासिक गुरुद्वारों की तस्वीरें।'), { at: 'middle', on: ['pictures'] }),
    s('Sikh personalities and martyrs', { k: 'rows', items: ['Bhai Mardana Ji', 'Mai Bhago Ji', 'Baba Deep Singh Ji'], icon: 'person' }, w(
      'Who the great Sikhs and martyrs were, told in a few lines each.',
      'ਮਹਾਨ ਸਿੱਖ ਅਤੇ ਸ਼ਹੀਦ ਕੌਣ ਸਨ, ਹਰ ਇੱਕ ਬਾਰੇ ਕੁਝ ਪੰਗਤੀਆਂ ਵਿੱਚ।',
      'महान सिख और शहीद कौन थे, हर एक के बारे में कुछ लाइनों में।'), { at: 'end', on: ['personalities'] }),
    s('Historical Gurdwaras', { k: 'rows', items: [HARMANDIR, AKAL], icon: 'business', detail: 'History' }, w(
      'Historic Gurdwaras of India and Pakistan, with their history and the way there.',
      'ਭਾਰਤ ਅਤੇ ਪਾਕਿਸਤਾਨ ਦੇ ਇਤਿਹਾਸਕ ਗੁਰਦੁਆਰੇ, ਉਨ੍ਹਾਂ ਦਾ ਇਤਿਹਾਸ ਅਤੇ ਜਾਣ ਦਾ ਰਸਤਾ।',
      'भारत और पाकिस्तान के ऐतिहासिक गुरुद्वारे, उनका इतिहास और जाने का रास्ता।'), { at: 'end', on: ['historic_gurdwaras'] }),
    s('Sikh terms and meanings', { k: 'rows', items: [LANGAR, w('Sangat', 'ਸੰਗਤ', 'संगत'), w('Ardas', 'ਅਰਦਾਸ', 'अरदास')], icon: 'book' }, w(
      'Heard a word at the Gurdwara and want to know what it means? Look it up here.',
      'ਗੁਰਦੁਆਰੇ ਕੋਈ ਸ਼ਬਦ ਸੁਣਿਆ ਅਤੇ ਅਰਥ ਜਾਣਨਾ ਹੈ? ਇੱਥੇ ਲੱਭੋ।',
      'गुरुद्वारे में कोई शब्द सुना और अर्थ जानना है? यहाँ खोजें।'), { at: 'end', on: ['sikh_terms'] }),
    s(w('More history, by subject', 'ਹੋਰ ਇਤਿਹਾਸ, ਟੌਪਿਕ ਦੇ ਹਿਸਾਬ ਨਾਲ', 'और इतिहास, टॉपिक के हिसाब से'), { k: 'pills', items: ['The 10 Guru Sahib', 'Early Gursikhs', 'Sikh life', 'Warriors and martyrs'], pick: 3 }, w(
      'Lower down, press a subject and its topics are listed. Press a topic to read its page from a Sikh history website here in the app.',
      'ਹੇਠਾਂ ਕੋਈ ਟੌਪਿਕ ਦਬਾਓ, ਉਸਦੀ ਲਿਸਟ ਆ ਜਾਂਦੀ ਹੈ। ਲਿਸਟ ਵਿੱਚੋਂ ਕਿਸੇ ਨੂੰ ਦਬਾਓ, ਸਿੱਖ ਇਤਿਹਾਸ ਦੀ ਵੈੱਬਸਾਈਟ ਦਾ ਪੇਜ ਐਪ ਵਿੱਚ ਹੀ ਖੁੱਲ੍ਹਦਾ ਹੈ।',
      'नीचे कोई टॉपिक दबाएँ, उसकी लिस्ट आ जाती है। लिस्ट में से किसी को दबाएँ, सिख इतिहास की वेबसाइट का पेज ऐप में ही खुलता है।'), { at: 'end', only: 'phone' }),
    s(w('Search in Sikh History', 'ਇਸ ਵਿੱਚ ਖੋਜੋ: ਸਿੱਖ ਇਤਿਹਾਸ', 'इसमें खोजें: सिख इतिहास'), { k: 'search', typed: 'Banda', found: [w('Baba Banda Singh Bahadur', 'ਬਾਬਾ ਬੰਦਾ ਸਿੰਘ ਬਹਾਦਰ', 'बाबा बंदा सिंह बहादुर')] }, w(
      'Type a name in this box and it is looked for in all the subjects at once.',
      'ਇਸ ਡੱਬੇ ਵਿੱਚ ਨਾਂ ਲਿਖੋ, ਉਹ ਸਾਰੇ ਟੌਪਿਕਾਂ ਵਿੱਚ ਇਕੱਠਾ ਲੱਭਿਆ ਜਾਂਦਾ ਹੈ।',
      'इस डिब्बे में नाम लिखें, वह सारे टॉपिकों में एक साथ खोजा जाता है।'), { at: 'end', only: 'phone' }),
    appLanguage(),
  ]),

  guide('gurus', 'The Ten Gurus', 'people', w(
    'The ten Guru Sahiban in order, with their years and one line about each.',
    'ਦਸ ਗੁਰੂ ਸਾਹਿਬਾਨ ਤਰਤੀਬ ਵਿੱਚ, ਗੁਰਗੱਦੀ ਦੇ ਸਾਲਾਂ ਅਤੇ ਇੱਕ-ਇੱਕ ਪੰਗਤੀ ਨਾਲ।',
    'दस गुरु साहिबान क्रम से, गुरगद्दी के सालों और एक-एक लाइन के साथ।'), [
    s(w('Open the life of a Guru Sahib', 'ਗੁਰੂ ਸਾਹਿਬ ਦਾ ਜੀਵਨ ਖੋਲ੍ਹੋ', 'गुरु साहिब का जीवन खोलें'), { k: 'rows', items: [NANAK, 'Guru Angad Dev Ji', 'Guru Amar Das Ji'], numbers: true, pick: 0 }, w(
      'Press a name. The whole page opens: life, teachings, banis, sakhis and Gurpurabs.',
      'ਕਿਸੇ ਨਾਂ ਨੂੰ ਦਬਾਓ। ਪੂਰਾ ਪੇਜ ਖੁੱਲ੍ਹਦਾ ਹੈ: ਜੀਵਨ, ਸਿੱਖਿਆਵਾਂ, ਬਾਣੀਆਂ, ਸਾਖੀਆਂ ਅਤੇ ਗੁਰਪੁਰਬ।',
      'किसी नाम को दबाएँ। पूरा पेज खुलता है: जीवन, शिक्षाएँ, बाणियाँ, साखियाँ और गुरपुरब।'), { at: 'middle' }),
    s(w('Search in Gurus', 'ਇਸ ਵਿੱਚ ਖੋਜੋ: ਗੁਰੂ ਸਾਹਿਬਾਨ', 'इसमें खोजें: गुरु साहिबान'), { k: 'search', typed: 'langar', found: ['Guru Amar Das Ji'] }, w(
      'Type a name, or a word such as langar, and only the pages that speak of it stay in the list.',
      'ਕੋਈ ਨਾਂ, ਜਾਂ ਲੰਗਰ ਵਰਗਾ ਸ਼ਬਦ ਲਿਖੋ। ਲਿਸਟ ਵਿੱਚ ਸਿਰਫ਼ ਉਹੀ ਰਹਿਣਗੇ ਜਿਨ੍ਹਾਂ ਵਿੱਚ ਉਹ ਸ਼ਬਦ ਹੈ।',
      'कोई नाम, या लंगर जैसा शब्द लिखें। लिस्ट में सिर्फ़ वही रहेंगे जिनमें वह शब्द है।'), { at: 'top', on: ['search_scopes'] }),
    s(w('The years at a look', 'ਸਾਲ ਇੱਕ ਨਜ਼ਰ ਵਿੱਚ', 'वर्ष एक नज़र में'), { k: 'page', icon: 'time', lines: ['Timeline', 'Lifetime', 'Years as Guru'] }, w(
      'The small bars show when each Guru Sahib lived and in which years they were Guru.',
      'ਛੋਟੀਆਂ ਪੱਟੀਆਂ ਦੱਸਦੀਆਂ ਹਨ ਕਿ ਹਰ ਗੁਰੂ ਸਾਹਿਬ ਦੇ ਜੀਵਨ ਅਤੇ ਗੁਰਗੱਦੀ ਦੇ ਸਾਲ ਕਿਹੜੇ ਸਨ।',
      'छोटी पट्टियाँ बताती हैं कि हर गुरु साहिब के जीवन और गुरगद्दी के साल कौन-से थे।')),
    s('Sikh History', { k: 'rows', items: ['Sikh History'], icon: 'library' }, w(
      'At the end of the list, this row takes you to the rest of Sikh history.',
      'ਲਿਸਟ ਦੇ ਅੰਤ ਵਿੱਚ ਇਹ ਕਤਾਰ ਤੁਹਾਨੂੰ ਬਾਕੀ ਸਿੱਖ ਇਤਿਹਾਸ ਵੱਲ ਲੈ ਜਾਂਦੀ ਹੈ।',
      'लिस्ट के अंत में यह लाइन आपको बाकी सिख इतिहास की ओर ले जाती है।'), { at: 'end', on: ['history'] }),
    appLanguage(),
    s('Send feedback', { k: 'form', fields: ['Send feedback'], send: 'Send feedback' }, w(
      'Something wrong or missing here? This link at the very end lets you write to us.',
      'ਇੱਥੇ ਕੁਝ ਗ਼ਲਤ ਹੈ ਜਾਂ ਰਹਿ ਗਿਆ ਹੈ? ਸਭ ਤੋਂ ਹੇਠਾਂ ਇਸ ਲਿੰਕ ਤੋਂ ਸਾਨੂੰ ਲਿਖੋ।',
      'यहाँ कुछ ग़लत है या रह गया है? सबसे नीचे इस लिंक से हमें लिखें।'), { at: 'end', on: ['feedback'] }),
  ]),

  guide('guru/[id]', w('The life of a Guru Sahib', 'ਗੁਰੂ ਸਾਹਿਬ ਦਾ ਜੀਵਨ', 'गुरु साहिब का जीवन'), 'person', w(
    'One page for each Guru Sahib. Everything about them is here, one part under another.',
    'ਹਰ ਗੁਰੂ ਸਾਹਿਬ ਲਈ ਇੱਕ ਪੇਜ। ਉਨ੍ਹਾਂ ਬਾਰੇ ਸਭ ਕੁਝ ਇੱਥੇ ਹੈ, ਇੱਕ ਹਿੱਸੇ ਹੇਠਾਂ ਦੂਜਾ।',
    'हर गुरु साहिब के लिए एक पेज। उनके बारे में सब कुछ यहाँ है, एक भाग के नीचे दूसरा।'), [
    s('Life', { k: 'page', icon: 'reader', lines: ['Life', 'Key teachings'] }, w(
      'Move the page up to read: where and when they were born, their life, and their main teachings.',
      'ਪੜ੍ਹਨ ਲਈ ਪੇਜ ਉੱਪਰ ਕਰੋ: ਜਨਮ ਕਦੋਂ ਅਤੇ ਕਿੱਥੇ ਹੋਇਆ, ਜੀਵਨ, ਅਤੇ ਮੁੱਖ ਸਿੱਖਿਆਵਾਂ।',
      'पढ़ने के लिए पेज ऊपर करें: जन्म कब और कहाँ हुआ, जीवन, और मुख्य शिक्षाएँ।'), { at: 'top' }),
    readIn({ at: 'middle' }),
    s(UNDERLINED, { k: 'reading', does: 'mark', then: CARD }, w(
      'Press an underlined word in the text. A small card tells you what it is, and “Open the full page” takes you further.',
      'ਲਿਖਤ ਵਿੱਚ ਲਾਈਨ ਵਾਲਾ ਸ਼ਬਦ ਦਬਾਓ। ਛੋਟਾ ਕਾਰਡ ਦੱਸਦਾ ਹੈ ਕਿ ਉਹ ਕੀ ਹੈ, ਅਤੇ “ਪੂਰਾ ਪੰਨਾ ਖੋਲ੍ਹੋ” ਅੱਗੇ ਲੈ ਜਾਂਦਾ ਹੈ।',
      'पाठ में लाइन वाला शब्द दबाएँ। छोटा कार्ड बताता है कि वह क्या है, और “पूरा पन्ना खोलें” आगे ले जाता है।'), { at: 'middle' }),
    s('Family and places', { k: 'page', icon: 'people', lines: ['Father', 'Mother'] }, w(
      'The names of the parents and family of the Guru Sahib, and the towns linked with their life.',
      'ਗੁਰੂ ਸਾਹਿਬ ਦੇ ਮਾਤਾ ਪਿਤਾ ਅਤੇ ਪਰਿਵਾਰ ਦੇ ਨਾਂ, ਅਤੇ ਉਨ੍ਹਾਂ ਦੇ ਜੀਵਨ ਨਾਲ ਜੁੜੇ ਸ਼ਹਿਰ।',
      'गुरु साहिब के माता पिता और परिवार के नाम, और उनके जीवन से जुड़े शहर।'), { at: 'middle', on: ['guru_facts'] }),
    s('Banis', { k: 'rows', items: [w('Japji Sahib', 'ਜਪੁਜੀ ਸਾਹਿਬ', 'जपुजी साहिब')], icon: 'book' }, w(
      'Banis of this Guru Sahib. Press one and it opens, ready to read.',
      'ਇਨ੍ਹਾਂ ਗੁਰੂ ਸਾਹਿਬ ਦੀਆਂ ਬਾਣੀਆਂ। ਕਿਸੇ ਨੂੰ ਦਬਾਓ, ਉਹ ਪੜ੍ਹਨ ਲਈ ਖੁੱਲ੍ਹ ਜਾਂਦੀ ਹੈ।',
      'इन गुरु साहिब की बाणियाँ। किसी को दबाएँ, वह पढ़ने के लिए खुल जाती है।'), { at: 'middle' }),
    s('Sakhis', { k: 'rows', items: [LALO, SAJJAN], pick: 0 }, w(
      'Stories from the life of this Guru Sahib. Press a title to read the story.',
      'ਇਨ੍ਹਾਂ ਗੁਰੂ ਸਾਹਿਬ ਦੇ ਜੀਵਨ ਦੀਆਂ ਸਾਖੀਆਂ। ਪੜ੍ਹਨ ਲਈ ਕਿਸੇ ਦਾ ਨਾਂ ਦਬਾਓ।',
      'इन गुरु साहिब के जीवन की साखियाँ। पढ़ने के लिए किसी का नाम दबाएँ।'), { at: 'middle', on: ['sakhis'] }),
    s('Gurpurabs', { k: 'month', day: 14, then: w('That day opens', 'ਉਹ ਦਿਨ ਖੁੱਲ੍ਹਦਾ ਹੈ', 'वह दिन खुलता है') }, w(
      'The coming dates of the Gurpurabs. Press one to open that day in the calendar.',
      'ਗੁਰਪੁਰਬਾਂ ਦੀਆਂ ਆਉਣ ਵਾਲੀਆਂ ਤਾਰੀਖ਼ਾਂ। ਕੈਲੰਡਰ ਵਿੱਚ ਉਹ ਦਿਨ ਖੋਲ੍ਹਣ ਲਈ ਦਬਾਓ।',
      'गुरपुरबों की आने वाली तारीख़ें। कैलेंडर में वह दिन खोलने के लिए दबाएँ।'), { at: 'end', on: ['calendar'] }),
    s('Historical Gurdwaras', { k: 'rows', items: [HARMANDIR, AKAL], icon: 'business' }, w(
      'Gurdwaras linked with this Guru Sahib. Press one for its history, map and the way there.',
      'ਇਨ੍ਹਾਂ ਗੁਰੂ ਸਾਹਿਬ ਨਾਲ ਜੁੜੇ ਗੁਰਦੁਆਰੇ। ਇਤਿਹਾਸ, ਨਕਸ਼ੇ ਅਤੇ ਰਸਤੇ ਲਈ ਕਿਸੇ ਨੂੰ ਦਬਾਓ।',
      'इन गुरु साहिब से जुड़े गुरुद्वारे। इतिहास, नक्शे और रास्ते के लिए किसी को दबाएँ।'), { at: 'end', on: ['historic_gurdwaras'] }),
    s('Next Guru', { k: 'button', icon: 'arrow-forward', tone: 'ghost' }, w(
      'At the end, press “Next Guru” or “Previous Guru” to go on without returning to the list.',
      'ਅੰਤ ਵਿੱਚ “ਅਗਲੇ ਗੁਰੂ” ਜਾਂ “ਪਿਛਲੇ ਗੁਰੂ” ਦਬਾਓ। ਲਿਸਟ ’ਤੇ ਵਾਪਸ ਜਾਣ ਦੀ ਲੋੜ ਨਹੀਂ।',
      'अंत में “अगले गुरु” या “पिछले गुरु” दबाएँ। लिस्ट पर वापस जाने की ज़रूरत नहीं।'), { at: 'end' }),
    s('All Gurus', { k: 'button', tone: 'ghost' }, w(
      'The last button takes you back to the list of all ten.',
      'ਸਭ ਤੋਂ ਹੇਠਲਾ ਬਟਨ ਤੁਹਾਨੂੰ ਦਸਾਂ ਗੁਰੂ ਸਾਹਿਬਾਨ ਦੀ ਲਿਸਟ ’ਤੇ ਵਾਪਸ ਲੈ ਜਾਂਦਾ ਹੈ।',
      'सबसे नीचे का बटन आपको दसों गुरु साहिबान की लिस्ट पर वापस ले जाता है।'), { at: 'end' }),
  ]),

  guide('sakhis', 'Sakhis', 'chatbubbles', w(
    'Stories from Sikh history, told simply. Most take only a minute to read.',
    'ਸਿੱਖ ਇਤਿਹਾਸ ਦੀਆਂ ਸਾਖੀਆਂ, ਸੌਖੇ ਸ਼ਬਦਾਂ ਵਿੱਚ। ਬਹੁਤੀਆਂ ਇੱਕ ਮਿੰਟ ਵਿੱਚ ਪੜ੍ਹੀਆਂ ਜਾਂਦੀਆਂ ਹਨ।',
    'सिख इतिहास की साखियाँ, आसान शब्दों में। ज़्यादातर एक मिनट में पढ़ी जाती हैं।'), [
    s(w('Read a story', 'ਸਾਖੀ ਪੜ੍ਹੋ', 'साखी पढ़ें'), { k: 'rows', items: [LALO, SAJJAN, WATER], pick: 1 }, w(
      'Under each title it says what the story is about and how long it takes. Press it to read.',
      'ਹਰ ਨਾਂ ਹੇਠਾਂ ਲਿਖਿਆ ਹੈ ਕਿ ਸਾਖੀ ਕਿਸ ਬਾਰੇ ਹੈ ਅਤੇ ਕਿੰਨਾ ਸਮਾਂ ਲੱਗੇਗਾ। ਪੜ੍ਹਨ ਲਈ ਦਬਾਓ।',
      'हर नाम के नीचे लिखा है कि साखी किस बारे में है और कितना समय लगेगा। पढ़ने के लिए दबाएँ।'), { at: 'middle' }),
    s('Search stories', { k: 'search', typed: 'langar', found: [w('First the Langar', 'ਪਹਿਲਾਂ ਲੰਗਰ', 'पहले लंगर'), w('Mata Khivi’s Kitchen', 'ਮਾਤਾ ਖੀਵੀ ਜੀ ਦਾ ਲੰਗਰ', 'माता खीवी जी का लंगर')] }, w(
      'Type a name or a word. Only the stories that have it stay in the list.',
      'ਕੋਈ ਨਾਂ ਜਾਂ ਸ਼ਬਦ ਲਿਖੋ। ਲਿਸਟ ਵਿੱਚ ਸਿਰਫ਼ ਉਹੀ ਸਾਖੀਆਂ ਰਹਿਣਗੀਆਂ ਜਿਨ੍ਹਾਂ ਵਿੱਚ ਉਹ ਹੈ।',
      'कोई नाम या शब्द लिखें। लिस्ट में सिर्फ़ वही साखियाँ रहेंगी जिनमें वह है।'), { at: 'top' }),
    s('Stories about', { k: 'dropdown', label: 'Stories about', items: ['All stories', NANAK, 'Mai Bhago Ji'], pick: 1 }, w(
      'Choose a name and see only the stories about that person. “All stories” brings back the full list.',
      'ਕੋਈ ਨਾਂ ਚੁਣੋ, ਸਿਰਫ਼ ਉਨ੍ਹਾਂ ਦੀਆਂ ਸਾਖੀਆਂ ਦਿਸਣਗੀਆਂ। “ਸਾਰੀਆਂ ਕਹਾਣੀਆਂ” ਨਾਲ ਪੂਰੀ ਲਿਸਟ ਮੁੜ ਆ ਜਾਂਦੀ ਹੈ।',
      'कोई नाम चुनें, सिर्फ़ उनकी साखियाँ दिखेंगी। “सभी कहानियाँ” से पूरी लिस्ट फिर आ जाती है।'), { at: 'top' }),
    readIn({ at: 'top', on: ['sakhis_more'] }, w(
      'Press the language you want and press the others to turn them off. The list and the stories are then in that one.',
      'ਜਿਹੜੀ ਭਾਸ਼ਾ ਚਾਹੀਦੀ ਹੈ ਉਹ ਦਬਾਓ, ਅਤੇ ਦੂਜੀ ਨੂੰ ਦਬਾ ਕੇ ਹਟਾ ਦਿਓ। ਫਿਰ ਲਿਸਟ ਅਤੇ ਸਾਖੀਆਂ ਉਸੇ ਭਾਸ਼ਾ ਵਿੱਚ ਹਨ।',
      'जो भाषा चाहिए वह दबाएँ, और दूसरी को दबाकर हटा दें। फिर लिस्ट और साखियाँ उसी भाषा में हैं।')),
    s(w('Saved stories', 'ਸੇਵ ਕੀਤੀਆਂ ਕਹਾਣੀਆਂ', 'सेव की हुई कहानियाँ'), { k: 'pills', items: ['All stories', w('Saved stories', 'ਸੇਵ ਕੀਤੀਆਂ ਕਹਾਣੀਆਂ', 'सेव की हुई कहानियाँ')], pick: 1 }, w(
      'Once you have saved a story with the heart, this button appears at the top and shows only the saved ones.',
      'ਜਦੋਂ ਤੁਸੀਂ ਦਿਲ ਦਬਾ ਕੇ ਕੋਈ ਸਾਖੀ ਸੇਵ ਕਰ ਲੈਂਦੇ ਹੋ, ਇਹ ਬਟਨ ਉੱਪਰ ਆ ਜਾਂਦਾ ਹੈ ਅਤੇ ਸਿਰਫ਼ ਸੇਵ ਕੀਤੀਆਂ ਦਿਖਾਉਂਦਾ ਹੈ।',
      'जब आप दिल दबाकर कोई साखी सेव कर लेते हैं, यह बटन ऊपर आ जाता है और सिर्फ़ सेव की हुई दिखाता है।'), { at: 'top' }),
    s(w('Look for new stories', 'ਨਵੀਆਂ ਸਾਖੀਆਂ ਵੇਖੋ', 'नई साखियाँ देखें'), { k: 'reading', does: 'scroll', by: 'refresh' }, w(
      'At the top of the list, pull the page down with your finger and let go. New stories come in.',
      'ਲਿਸਟ ਦੇ ਸਭ ਤੋਂ ਉੱਪਰ ਪੇਜ ਨੂੰ ਉਂਗਲ ਨਾਲ ਹੇਠਾਂ ਖਿੱਚ ਕੇ ਛੱਡੋ। ਨਵੀਆਂ ਸਾਖੀਆਂ ਆ ਜਾਂਦੀਆਂ ਹਨ।',
      'लिस्ट के ऊपर पेज को उँगली से नीचे खींचकर छोड़ें। नई साखियाँ आ जाती हैं।'), { at: 'top', only: 'phone' }),
    s('Send feedback', { k: 'form', fields: ['Send feedback'], send: 'Send feedback' }, w(
      'At the very end you can write to us about these stories.',
      'ਸਭ ਤੋਂ ਹੇਠਾਂ ਤੁਸੀਂ ਇਨ੍ਹਾਂ ਸਾਖੀਆਂ ਬਾਰੇ ਸਾਨੂੰ ਲਿਖ ਸਕਦੇ ਹੋ।',
      'सबसे नीचे आप इन साखियों के बारे में हमें लिख सकते हैं।'), { at: 'end', on: ['feedback'] }),
  ]),

  guide('sakhi/[id]', w('Reading a sakhi', 'ਸਾਖੀ ਪੜ੍ਹਨਾ', 'साखी पढ़ना'), 'chatbubbles', w(
    'One story on one page. At the end a small box says what it teaches.',
    'ਇੱਕ ਪੇਜ ’ਤੇ ਇੱਕ ਸਾਖੀ। ਅੰਤ ਵਿੱਚ ਛੋਟੇ ਡੱਬੇ ਵਿੱਚ ਲਿਖਿਆ ਹੈ ਕਿ ਇਹ ਕੀ ਸਿਖਾਉਂਦੀ ਹੈ।',
    'एक पेज पर एक साखी। अंत में छोटे डिब्बे में लिखा है कि यह क्या सिखाती है।'), [
    s('Text size', { k: 'reading', does: 'bigger', by: 'text' }, w(
      'Press A+ for bigger letters and A− for smaller ones. All the stories then keep that size.',
      'ਵੱਡੇ ਅੱਖਰਾਂ ਲਈ A+ ਅਤੇ ਛੋਟਿਆਂ ਲਈ A− ਦਬਾਓ। ਫਿਰ ਸਾਰੀਆਂ ਸਾਖੀਆਂ ਇਸੇ ਸਾਈਜ਼ ਵਿੱਚ ਦਿਸਦੀਆਂ ਹਨ।',
      'बड़े अक्षरों के लिए A+ और छोटे के लिए A− दबाएँ। फिर सारी साखियाँ इसी साइज़ में दिखती हैं।'), { at: 'top' }),
    readIn({ at: 'top', on: ['sakhis_more'] }),
    s('Save story', { k: 'icon', icon: 'heart-outline', after: 'heart' }, w(
      'Press the heart to keep the story. Press it again to take it off your saved list.',
      'ਸਾਖੀ ਸੇਵ ਕਰਨ ਲਈ ਦਿਲ ਦਬਾਓ। ਸੇਵ ਕੀਤੀਆਂ ਵਿੱਚੋਂ ਹਟਾਉਣ ਲਈ ਫਿਰ ਦਬਾਓ।',
      'साखी सेव करने के लिए दिल दबाएँ। सेव की हुई में से हटाने के लिए फिर दबाएँ।'), { at: 'top' }),
    s('Share story', { k: 'icon', icon: 'share', then: w('Choose who to send it to', 'ਚੁਣੋ ਕਿਸ ਨੂੰ ਭੇਜਣੀ ਹੈ', 'चुनें किसे भेजनी है') }, w(
      'Send the story to your family or a friend. Its words go with it.',
      'ਸਾਖੀ ਆਪਣੇ ਪਰਿਵਾਰ ਜਾਂ ਕਿਸੇ ਦੋਸਤ ਨੂੰ ਭੇਜੋ। ਪੂਰੀ ਲਿਖਤ ਨਾਲ ਜਾਂਦੀ ਹੈ।',
      'साखी अपने परिवार या किसी दोस्त को भेजें। पूरा पाठ साथ जाता है।'), { at: 'top' }),
    s(UNDERLINED, { k: 'reading', does: 'mark', then: CARD }, w(
      'Press an underlined name to see who or what it is. Close the card and you are still in the story.',
      'ਲਾਈਨ ਵਾਲਾ ਨਾਂ ਦਬਾਓ ਅਤੇ ਵੇਖੋ ਕਿ ਉਹ ਕੌਣ ਜਾਂ ਕੀ ਹੈ। ਕਾਰਡ ਬੰਦ ਕਰੋ, ਤੁਸੀਂ ਸਾਖੀ ਵਿੱਚ ਉੱਥੇ ਹੀ ਹੋ।',
      'लाइन वाला नाम दबाएँ और देखें कि वह कौन या क्या है। कार्ड बंद करें, आप साखी में वहीं हैं।'), { at: 'middle' }),
    s('Next story', { k: 'button', icon: 'arrow-forward', tone: 'ghost' }, w(
      'At the end, go straight to the next story, or back to the one before it.',
      'ਅੰਤ ਵਿੱਚ ਸਿੱਧਾ ਅਗਲੀ ਸਾਖੀ ’ਤੇ ਜਾਓ, ਜਾਂ ਪਿਛਲੀ ’ਤੇ ਵਾਪਸ।',
      'अंत में सीधे अगली साखी पर जाएँ, या पिछली पर वापस।'), { at: 'end' }),
    s('All stories', { k: 'button', tone: 'ghost' }, w(
      'Press this at the bottom to return to the list of stories.',
      'ਸਾਖੀਆਂ ਦੀ ਲਿਸਟ ’ਤੇ ਵਾਪਸ ਜਾਣ ਲਈ ਹੇਠਾਂ ਇਹ ਦਬਾਓ।',
      'साखियों की लिस्ट पर वापस जाने के लिए नीचे यह दबाएँ।'), { at: 'end' }),
  ]),

  guide('personalities', 'Sikh personalities and martyrs', 'person', w(
    'Short pages about Sikhs who served, taught, fought and gave their lives.',
    'ਉਨ੍ਹਾਂ ਸਿੱਖਾਂ ਬਾਰੇ ਛੋਟੇ ਪੇਜ ਜਿਨ੍ਹਾਂ ਨੇ ਸੇਵਾ ਕੀਤੀ, ਸਿਖਾਇਆ, ਜੰਗ ਲੜੀ ਅਤੇ ਜਾਨਾਂ ਵਾਰੀਆਂ।',
    'उन सिखों के बारे में छोटे पेज जिन्होंने सेवा की, सिखाया, जंग लड़ी और अपनी जान दी।'), [
    s('Read the page', { k: 'rows', items: ['Bhai Mardana Ji', 'Baba Buddha Ji', 'Mai Bhago Ji'], right: 'chevron-down', pick: 0 }, w(
      'Press a name and the full story opens under it, with the books it was checked in. Press again to close.',
      'ਕਿਸੇ ਨਾਂ ਨੂੰ ਦਬਾਓ, ਪੂਰੀ ਕਹਾਣੀ ਉਸਦੇ ਹੇਠਾਂ ਖੁੱਲ੍ਹਦੀ ਹੈ, ਅਤੇ ਉਹ ਕਿਤਾਬਾਂ ਵੀ ਜਿੱਥੋਂ ਜਾਂਚੀ ਗਈ। ਬੰਦ ਕਰਨ ਲਈ ਫਿਰ ਦਬਾਓ।',
      'किसी नाम को दबाएँ, पूरी कहानी उसके नीचे खुलती है, और वे किताबें भी जहाँ से जाँची गई। बंद करने के लिए फिर दबाएँ।'), { at: 'middle' }),
    s('Search names', { k: 'search', typed: 'Mardana', found: ['Bhai Mardana Ji'] }, w(
      'Type a name in Punjabi, Hindi or English to find that person.',
      'ਕਿਸੇ ਨੂੰ ਲੱਭਣ ਲਈ ਨਾਂ ਪੰਜਾਬੀ, ਹਿੰਦੀ ਜਾਂ ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ ਲਿਖੋ।',
      'किसी को खोजने के लिए नाम पंजाबी, हिंदी या अंग्रेज़ी में लिखें।'), { at: 'top' }),
    s(w('Choose the kind', 'ਕਿਸਮ ਚੁਣੋ', 'टाइप चुनें'), { k: 'pills', items: ['All', 'Sevadar', 'Scholar', 'Martyr'], pick: 3 }, w(
      'Press Martyr, Warrior, Scholar, Sevadar or Leader to see only those. “All” shows everyone.',
      'ਸ਼ਹੀਦ, ਯੋਧਾ, ਵਿਦਵਾਨ, ਸੇਵਾਦਾਰ ਜਾਂ ਆਗੂ ਦਬਾਓ, ਸਿਰਫ਼ ਉਹੀ ਦਿਸਣਗੇ। “ਸਭ” ਨਾਲ ਸਾਰੇ ਦਿਸਦੇ ਹਨ।',
      'शहीद, योद्धा, विद्वान, सेवादार या नेता दबाएँ, सिर्फ़ वही दिखेंगे। “सभी” से सब दिखते हैं।'), { at: 'top' }),
    readIn(),
    s(UNDERLINED, { k: 'reading', does: 'mark', then: CARD }, w(
      'In an open story, press an underlined word and a small card says what it means.',
      'ਖੁੱਲ੍ਹੀ ਕਹਾਣੀ ਵਿੱਚ ਲਾਈਨ ਵਾਲਾ ਸ਼ਬਦ ਦਬਾਓ, ਛੋਟਾ ਕਾਰਡ ਉਸਦਾ ਅਰਥ ਦੱਸਦਾ ਹੈ।',
      'खुली कहानी में लाइन वाला शब्द दबाएँ, छोटा कार्ड उसका अर्थ बताता है।'), { at: 'middle' }),
  ]),

  guide('historic-gurdwaras', 'Historical Gurdwaras', 'business', w(
    'Gurdwaras of India and Pakistan linked with the Guru Sahiban, with their history and the way there.',
    'ਗੁਰੂ ਸਾਹਿਬਾਨ ਨਾਲ ਜੁੜੇ ਭਾਰਤ ਅਤੇ ਪਾਕਿਸਤਾਨ ਦੇ ਗੁਰਦੁਆਰੇ, ਉਨ੍ਹਾਂ ਦਾ ਇਤਿਹਾਸ ਅਤੇ ਜਾਣ ਦਾ ਰਸਤਾ।',
    'गुरु साहिबान से जुड़े भारत और पाकिस्तान के गुरुद्वारे, उनका इतिहास और जाने का रास्ता।'), [
    s('Open its history', { k: 'rows', items: [HARMANDIR, AKAL, 'Gurdwara Bangla Sahib'], right: 'chevron-down', pick: 0 }, w(
      'Press a Gurdwara and its history opens under the name, with its picture when there is one.',
      'ਕਿਸੇ ਗੁਰਦੁਆਰੇ ਨੂੰ ਦਬਾਓ, ਨਾਂ ਹੇਠਾਂ ਉਸਦਾ ਇਤਿਹਾਸ ਖੁੱਲ੍ਹਦਾ ਹੈ, ਅਤੇ ਤਸਵੀਰ ਵੀ ਜੇ ਹੋਵੇ।',
      'किसी गुरुद्वारे को दबाएँ, नाम के नीचे उसका इतिहास खुलता है, और तस्वीर भी अगर हो।'), { at: 'middle' }),
    s(w('Search in Gurdwaras', 'ਇਸ ਵਿੱਚ ਖੋਜੋ: ਗੁਰਦੁਆਰੇ', 'इसमें खोजें: गुरुद्वारे'), { k: 'search', typed: 'Bangla', found: ['Gurdwara Bangla Sahib'] }, w(
      'Type the name of a Gurdwara, its town, or the Guru Sahib it is linked with.',
      'ਗੁਰਦੁਆਰੇ ਦਾ ਨਾਂ, ਸ਼ਹਿਰ, ਜਾਂ ਉਸ ਨਾਲ ਜੁੜੇ ਗੁਰੂ ਸਾਹਿਬ ਦਾ ਨਾਂ ਲਿਖੋ।',
      'गुरुद्वारे का नाम, शहर, या उससे जुड़े गुरु साहिब का नाम लिखें।'), { at: 'top' }),
    s(w('Choose the country', 'ਦੇਸ਼ ਚੁਣੋ', 'देश चुनें'), { k: 'pills', items: ['All', 'India', 'Pakistan'], pick: 2 }, w(
      'Press India or Pakistan to see only the Gurdwaras there.',
      'ਭਾਰਤ ਜਾਂ ਪਾਕਿਸਤਾਨ ਦਬਾਓ, ਸਿਰਫ਼ ਉੱਥੋਂ ਦੇ ਗੁਰਦੁਆਰੇ ਦਿਸਣਗੇ।',
      'भारत या पाकिस्तान दबाएँ, सिर्फ़ वहाँ के गुरुद्वारे दिखेंगे।'), { at: 'top' }),
    s('Panj Takht', { k: 'button', label: 'Panj Takht', tone: 'ghost', then: w('The five Takhts are shown', 'ਪੰਜ ਤਖ਼ਤ ਸਾਹਿਬਾਨ ਦਿਸਦੇ ਹਨ', 'पाँच तख़्त साहिबान दिखते हैं') }, w(
      'One press gathers the five Takht Sahiban together.',
      'ਇੱਕ ਵਾਰ ਦਬਾਉਣ ’ਤੇ ਪੰਜੇ ਤਖ਼ਤ ਸਾਹਿਬਾਨ ਇਕੱਠੇ ਦਿਸਦੇ ਹਨ।',
      'एक बार दबाने पर पाँचों तख़्त साहिबान एक साथ दिखते हैं।'), { at: 'top', on: ['panj_takht'] }),
    readIn({ at: 'middle' }),
    s('Directions', { k: 'button', icon: 'navigate' }, w(
      'Open a Gurdwara and press this to see the way there from where you are. The map opens inside the app.',
      'ਗੁਰਦੁਆਰਾ ਖੋਲ੍ਹੋ ਅਤੇ ਇਹ ਦਬਾਓ, ਤੁਹਾਡੀ ਥਾਂ ਤੋਂ ਉੱਥੇ ਜਾਣ ਦਾ ਰਸਤਾ ਦਿਸੇਗਾ। ਨਕਸ਼ਾ ਐਪ ਵਿੱਚ ਹੀ ਖੁੱਲ੍ਹਦਾ ਹੈ।',
      'गुरुद्वारा खोलें और यह दबाएँ, आपकी जगह से वहाँ जाने का रास्ता दिखेगा। नक्शा ऐप में ही खुलता है।'), { at: 'middle', on: ['gurdwara_google_map'] }),
    s('Map', { k: 'map', label: HARMANDIR }, w(
      'Press “Map” to see just where the Gurdwara stands.',
      'ਗੁਰਦੁਆਰਾ ਕਿੱਥੇ ਹੈ, ਸਿਰਫ਼ ਇਹ ਵੇਖਣ ਲਈ “ਨਕਸ਼ਾ” ਦਬਾਓ।',
      'गुरुद्वारा कहाँ है, सिर्फ़ यह देखने के लिए “नक्शा” दबाएँ।'), { at: 'middle' }),
    s(w('The Guru Sahib of the place', 'ਅਸਥਾਨ ਨਾਲ ਜੁੜੇ ਗੁਰੂ ਸਾਹਿਬ', 'स्थान से जुड़े गुरु साहिब'), { k: 'button', label: 'Guru Ram Das Ji', icon: 'person', tone: 'ghost' }, w(
      'Under the history, press the name of the Guru Sahib to open the page about their life.',
      'ਇਤਿਹਾਸ ਹੇਠਾਂ ਗੁਰੂ ਸਾਹਿਬ ਦਾ ਨਾਂ ਦਬਾਓ, ਉਨ੍ਹਾਂ ਦੇ ਜੀਵਨ ਦਾ ਪੇਜ ਖੁੱਲ੍ਹਦਾ ਹੈ।',
      'इतिहास के नीचे गुरु साहिब का नाम दबाएँ, उनके जीवन का पेज खुलता है।'), { at: 'middle', on: ['gurus'] }),
    s(UNDERLINED, { k: 'reading', does: 'mark', then: CARD }, w(
      'Underlined names in the history open a small card. The books it was checked in stand at the end.',
      'ਇਤਿਹਾਸ ਵਿੱਚ ਲਾਈਨ ਵਾਲੇ ਨਾਂ ਛੋਟਾ ਕਾਰਡ ਖੋਲ੍ਹਦੇ ਹਨ। ਜਿਨ੍ਹਾਂ ਕਿਤਾਬਾਂ ਤੋਂ ਜਾਂਚ ਹੋਈ, ਉਹ ਅੰਤ ਵਿੱਚ ਲਿਖੀਆਂ ਹਨ।',
      'इतिहास में लाइन वाले नाम छोटा कार्ड खोलते हैं। जिन किताबों से जाँच हुई, वे अंत में लिखी हैं।'), { at: 'middle' }),
  ]),

  guide('terms', 'Sikh terms and meanings', 'book', w(
    'Words you hear at the Gurdwara, explained simply.',
    'ਗੁਰਦੁਆਰੇ ਵਿੱਚ ਸੁਣੇ ਜਾਣ ਵਾਲੇ ਸ਼ਬਦ, ਸੌਖੇ ਅਰਥਾਂ ਨਾਲ।',
    'गुरुद्वारे में सुने जाने वाले शब्द, आसान अर्थों के साथ।'), [
    s('Search a word', { k: 'search', typed: 'langar', found: [LANGAR] }, w(
      'Type the word as you heard it, in Punjabi, Hindi or English.',
      'ਸ਼ਬਦ ਜਿਵੇਂ ਸੁਣਿਆ ਉਵੇਂ ਹੀ ਲਿਖੋ, ਪੰਜਾਬੀ, ਹਿੰਦੀ ਜਾਂ ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ।',
      'शब्द जैसा सुना वैसा ही लिखें, पंजाबी, हिंदी या अंग्रेज़ी में।'), { at: 'top' }),
    s(w('A word and its meaning', 'ਸ਼ਬਦ ਅਤੇ ਉਸਦਾ ਅਰਥ', 'शब्द और उसका अर्थ'), { k: 'rows', items: [LANGAR], detail: KITCHEN, right: 'chevron-down', then: w('Sources', 'ਸਰੋਤ', 'स्रोत') }, w(
      'The meaning stands under each word. Press the word to see which book it was checked in.',
      'ਅਰਥ ਹਰ ਸ਼ਬਦ ਦੇ ਹੇਠਾਂ ਹੀ ਲਿਖਿਆ ਹੈ। ਸ਼ਬਦ ਦਬਾਓ ਅਤੇ ਵੇਖੋ ਕਿ ਇਹ ਕਿਸ ਕਿਤਾਬ ਤੋਂ ਜਾਂਚਿਆ ਗਿਆ।',
      'अर्थ हर शब्द के नीचे ही लिखा है। शब्द दबाएँ और देखें कि यह किस किताब से जाँचा गया।'), { at: 'middle' }),
    readIn({ at: 'top' }, w(
      'Choose the languages for the meanings. With two or three chosen, they stand one under another.',
      'ਅਰਥਾਂ ਦੀ ਭਾਸ਼ਾ ਚੁਣੋ। ਦੋ ਜਾਂ ਤਿੰਨ ਚੁਣੋ ਤਾਂ ਅਰਥ ਇੱਕ ਦੇ ਹੇਠਾਂ ਇੱਕ ਦਿਸਦੇ ਹਨ।',
      'अर्थों की भाषा चुनें। दो या तीन चुनें तो अर्थ एक के नीचे एक दिखते हैं।')),
  ]),

  guide('about-sikhism', 'About Sikhism', 'information-circle', w(
    'A short introduction to Sikhi, easy for someone reading about it for the first time.',
    'ਸਿੱਖੀ ਦੀ ਛੋਟੀ ਜਾਣ-ਪਛਾਣ। ਪਹਿਲੀ ਵਾਰ ਪੜ੍ਹਨ ਵਾਲੇ ਲਈ ਬਹੁਤ ਸੌਖੀ।',
    'सिखी का छोटा परिचय। पहली बार पढ़ने वाले के लिए बहुत आसान।'), [
    readIn({ at: 'top' }, w(
      'Choose one, two or all three languages. With more than one, each part is written again in the next language.',
      'ਇੱਕ, ਦੋ ਜਾਂ ਤਿੰਨੇ ਭਾਸ਼ਾਵਾਂ ਚੁਣੋ। ਇੱਕ ਤੋਂ ਵੱਧ ਹੋਣ ਤਾਂ ਹਰ ਹਿੱਸਾ ਅਗਲੀ ਭਾਸ਼ਾ ਵਿੱਚ ਵੀ ਲਿਖਿਆ ਆਉਂਦਾ ਹੈ।',
      'एक, दो या तीनों भाषाएँ चुनें। एक से ज़्यादा हों तो हर भाग अगली भाषा में भी लिखा आता है।')),
    s(UNDERLINED, { k: 'talk', ask: LANGAR, answer: KITCHEN }, w(
      'Do not know a word? If it is underlined, press it and a small card explains it.',
      'ਕਿਸੇ ਸ਼ਬਦ ਦਾ ਪਤਾ ਨਹੀਂ? ਜੇ ਹੇਠਾਂ ਲਾਈਨ ਹੈ ਤਾਂ ਉਸਨੂੰ ਦਬਾਓ, ਛੋਟਾ ਕਾਰਡ ਸਮਝਾ ਦਿੰਦਾ ਹੈ।',
      'कोई शब्द नहीं पता? अगर नीचे लाइन है तो उसे दबाएँ, छोटा कार्ड समझा देता है।'), { at: 'middle' }),
    s('Sources', { k: 'page', icon: 'book', lines: ['Sources'] }, w(
      'Under each part you see the books and websites where the facts were checked.',
      'ਹਰ ਹਿੱਸੇ ਹੇਠਾਂ ਉਹ ਕਿਤਾਬਾਂ ਅਤੇ ਵੈੱਬਸਾਈਟਾਂ ਲਿਖੀਆਂ ਹਨ ਜਿੱਥੋਂ ਗੱਲਾਂ ਜਾਂਚੀਆਂ ਗਈਆਂ।',
      'हर भाग के नीचे वे किताबें और वेबसाइटें लिखी हैं जहाँ से बातें जाँची गईं।'), { at: 'end' }),
  ]),

  guide('topics', 'Know Sikhi', 'library', w(
    'Short pages about the Bhagats, the Takhts, ceremonies, festivals, history and more.',
    'ਭਗਤ ਸਾਹਿਬਾਨ, ਤਖ਼ਤ ਸਾਹਿਬਾਨ, ਸੰਸਕਾਰਾਂ, ਤਿਉਹਾਰਾਂ, ਇਤਿਹਾਸ ਅਤੇ ਹੋਰ ਬਹੁਤ ਕੁਝ ਬਾਰੇ ਛੋਟੇ ਪੇਜ।',
    'भगत साहिबान, तख़्त साहिबान, संस्कारों, त्योहारों, इतिहास और बहुत कुछ के बारे में छोटे पेज।'), [
    s(w('Open a page', 'ਕੋਈ ਪੇਜ ਖੋਲ੍ਹੋ', 'कोई पेज खोलें'), { k: 'rows', items: ['Bhagat Kabir Ji', AKAL, 'Seva'], pick: 1 }, w(
      'The pages stand in groups under a heading. Read the one line under a name, and press it to know more.',
      'ਪੇਜ ਟਾਈਟਲਾਂ ਹੇਠਾਂ ਵੱਖ-ਵੱਖ ਰੱਖੇ ਹਨ। ਨਾਂ ਹੇਠਲੀ ਪੰਗਤੀ ਪੜ੍ਹੋ, ਅਤੇ ਹੋਰ ਜਾਣਨ ਲਈ ਦਬਾਓ।',
      'पेज टाइटलों के नीचे अलग-अलग रखे हैं। नाम के नीचे की लाइन पढ़ें, और ज़्यादा जानने के लिए दबाएँ।'), { at: 'middle' }),
    appLanguage(),
  ], ['Bhagats', 'Takhts', 'Seva']),

  guide('topic/[id]', w('A page of Know Sikhi', '“ਸਿੱਖੀ ਨੂੰ ਜਾਣੋ” ਦਾ ਪੇਜ', '“सिखी को जानें” का पेज'), 'reader', w(
    'One subject, made to be understood quickly: first one line, then the facts, then the story.',
    'ਇੱਕ ਟੌਪਿਕ, ਛੇਤੀ ਸਮਝਣ ਲਈ: ਪਹਿਲਾਂ ਇੱਕ ਪੰਗਤੀ, ਫਿਰ ਮੁੱਖ ਗੱਲਾਂ, ਫਿਰ ਪੂਰੀ ਕਹਾਣੀ।',
    'एक टॉपिक, जल्दी समझने के लिए: पहले एक लाइन, फिर मुख्य बातें, फिर पूरी कहानी।'), [
    readIn(),
    s('At a glance', { k: 'page', icon: 'list', lines: ['At a glance', 'Through the years'] }, w(
      'The main facts stand in a small box. Many pages also show what happened in which year, one under another.',
      'ਮੁੱਖ ਗੱਲਾਂ ਇੱਕ ਛੋਟੇ ਡੱਬੇ ਵਿੱਚ ਹਨ। ਕਈ ਪੇਜਾਂ ’ਤੇ ਇਹ ਵੀ ਹੈ ਕਿ ਕਿਸ ਸਾਲ ਕੀ ਹੋਇਆ।',
      'मुख्य बातें एक छोटे डिब्बे में हैं। कई पेजों पर यह भी है कि किस साल क्या हुआ।'), { at: 'top' }),
    s(UNDERLINED, { k: 'reading', does: 'mark', then: CARD }, w(
      'Press an underlined word and a small card explains it. Close the card to go on reading.',
      'ਲਾਈਨ ਵਾਲਾ ਸ਼ਬਦ ਦਬਾਓ, ਛੋਟਾ ਕਾਰਡ ਸਮਝਾ ਦਿੰਦਾ ਹੈ। ਅੱਗੇ ਪੜ੍ਹਨ ਲਈ ਕਾਰਡ ਬੰਦ ਕਰੋ।',
      'लाइन वाला शब्द दबाएँ, छोटा कार्ड समझा देता है। आगे पढ़ने के लिए कार्ड बंद करें।'), { at: 'middle' }),
    s('Read more', { k: 'button', icon: 'chevron-down', tone: 'ghost' }, w(
      'On a long page only the first parts show. Press here for the rest, and “Read less” to fold it again.',
      'ਲੰਮੇ ਪੇਜ ’ਤੇ ਪਹਿਲਾਂ ਕੁਝ ਹਿੱਸੇ ਹੀ ਦਿਸਦੇ ਹਨ। ਬਾਕੀ ਲਈ ਇਹ ਦਬਾਓ, ਅਤੇ ਮੁੜ ਛੋਟਾ ਕਰਨ ਲਈ “ਘੱਟ ਕਰੋ”।',
      'लंबे पेज पर पहले कुछ भाग ही दिखते हैं। बाकी के लिए यह दबाएँ, और फिर छोटा करने के लिए “कम करें”।'), { at: 'middle' }),
    s('Goes with this', { k: 'rows', items: ['Guru Hargobind Sahib Ji', HARMANDIR] }, w(
      'Other pages about the same subject. Press one to open it.',
      'ਇਸੇ ਟੌਪਿਕ ਨਾਲ ਜੁੜੇ ਹੋਰ ਪੇਜ। ਖੋਲ੍ਹਣ ਲਈ ਕਿਸੇ ਨੂੰ ਦਬਾਓ।',
      'इसी टॉपिक से जुड़े और पेज। खोलने के लिए किसी को दबाएँ।'), { at: 'end' }),
    s('Share', { k: 'button', icon: 'share', tone: 'ghost' }, w(
      'Send what you have read to someone in your family or sangat.',
      'ਜੋ ਪੜ੍ਹਿਆ, ਉਹ ਆਪਣੇ ਪਰਿਵਾਰ ਜਾਂ ਸੰਗਤ ਵਿੱਚ ਕਿਸੇ ਨੂੰ ਭੇਜੋ।',
      'जो पढ़ा, वह अपने परिवार या संगत में किसी को भेजें।'), { at: 'end' }),
    s('Next', { k: 'button', label: AKAL, icon: 'arrow-forward', tone: 'ghost' }, w(
      'The last button names the next page and opens it, so you can read them all one by one.',
      'ਆਖ਼ਰੀ ਬਟਨ ’ਤੇ ਅਗਲੇ ਪੇਜ ਦਾ ਨਾਂ ਹੈ। ਉਸਨੂੰ ਦਬਾਉਂਦੇ ਜਾਓ ਅਤੇ ਸਾਰੇ ਪੇਜ ਵਾਰੀ-ਵਾਰੀ ਪੜ੍ਹੋ।',
      'आख़िरी बटन पर अगले पेज का नाम है। उसे दबाते जाएँ और सारे पेज बारी-बारी पढ़ें।'), { at: 'end' }),
  ]),

  guide('questions', 'Common questions', 'help-circle', w(
    'Short, clear answers to what people ask most about Sikhi.',
    'ਸਿੱਖੀ ਬਾਰੇ ਸਭ ਤੋਂ ਵੱਧ ਪੁੱਛੇ ਜਾਂਦੇ ਸਵਾਲਾਂ ਦੇ ਛੋਟੇ ਅਤੇ ਸਾਫ਼ ਜਵਾਬ।',
    'सिखी के बारे में सबसे ज़्यादा पूछे जाने वाले सवालों के छोटे और साफ़ जवाब।'), [
    s('Show the answer', { k: 'rows', items: [w('Who is Waheguru?', 'ਵਾਹਿਗੁਰੂ ਕੌਣ ਹੈ?', 'वाहेगुरु कौन है?'), 'What are the five Ks?'], right: 'chevron-down', pick: 0 }, w(
      'Press a question and its answer opens under it. Press again to close it.',
      'ਸਵਾਲ ਦਬਾਓ, ਜਵਾਬ ਉਸਦੇ ਹੇਠਾਂ ਖੁੱਲ੍ਹਦਾ ਹੈ। ਬੰਦ ਕਰਨ ਲਈ ਫਿਰ ਦਬਾਓ।',
      'सवाल दबाएँ, जवाब उसके नीचे खुलता है। बंद करने के लिए फिर दबाएँ।'), { at: 'middle' }),
    s('Search the questions', { k: 'search', typed: 'Amrit', found: [w('What is Amrit?', 'ਅੰਮ੍ਰਿਤ ਛਕਣਾ ਕੀ ਹੈ?', 'अमृत छकना क्या है?')] }, w(
      'Type a word and only the questions that speak of it stay.',
      'ਕੋਈ ਸ਼ਬਦ ਲਿਖੋ, ਸਿਰਫ਼ ਉਸ ਬਾਰੇ ਸਵਾਲ ਰਹਿਣਗੇ।',
      'कोई शब्द लिखें, सिर्फ़ उसके बारे में सवाल रहेंगे।'), { at: 'top' }),
    readIn({ at: 'top' }, w(
      'Choose the languages of the answers: one, two or all three.',
      'ਜਵਾਬਾਂ ਦੀ ਭਾਸ਼ਾ ਚੁਣੋ: ਇੱਕ, ਦੋ ਜਾਂ ਤਿੰਨੇ।',
      'जवाबों की भाषा चुनें: एक, दो या तीनों।')),
    s('Ask your own question', { k: 'button', icon: 'help-circle', tone: 'ghost' }, w(
      'Is your question not here? Press this button and ask it in your own words.',
      'ਤੁਹਾਡਾ ਸਵਾਲ ਇੱਥੇ ਨਹੀਂ ਹੈ? ਇਹ ਬਟਨ ਦਬਾਓ ਅਤੇ ਆਪਣੇ ਸ਼ਬਦਾਂ ਵਿੱਚ ਪੁੱਛੋ।',
      'आपका सवाल यहाँ नहीं है? यह बटन दबाएँ और अपने शब्दों में पूछें।'), { at: 'top', on: ['ask_pages'] }),
    s(UNDERLINED, { k: 'reading', does: 'mark', then: CARD }, w(
      'Inside an answer, press an underlined word to learn what it is.',
      'ਜਵਾਬ ਵਿੱਚ ਲਾਈਨ ਵਾਲਾ ਸ਼ਬਦ ਦਬਾਓ ਅਤੇ ਜਾਣੋ ਕਿ ਉਹ ਕੀ ਹੈ।',
      'जवाब में लाइन वाला शब्द दबाएँ और जानें कि वह क्या है।'), { at: 'middle' }),
  ]),

  guide('journeys', 'Journeys of Guru Nanak Dev Ji', 'map', w(
    'The udasis of Guru Nanak Dev Ji, stop after stop, from Sultanpur Lodhi to Kartarpur Sahib.',
    'ਗੁਰੂ ਨਾਨਕ ਦੇਵ ਜੀ ਦੀਆਂ ਉਦਾਸੀਆਂ, ਇੱਕ-ਇੱਕ ਪੜਾਅ ਕਰਕੇ, ਸੁਲਤਾਨਪੁਰ ਲੋਧੀ ਤੋਂ ਕਰਤਾਰਪੁਰ ਸਾਹਿਬ ਤੱਕ।',
    'गुरु नानक देव जी की उदासियाँ, एक-एक पड़ाव करके, सुल्तानपुर लोधी से करतारपुर साहिब तक।'), [
    s(w('The stops in order', 'ਪੜਾਅ ਤਰਤੀਬ ਨਾਲ', 'पड़ाव क्रम से'), { k: 'page', icon: 'footsteps', lines: [w('Sultanpur Lodhi', 'ਸੁਲਤਾਨਪੁਰ ਲੋਧੀ', 'सुल्तानपुर लोधी'), w('Eminabad', 'ਏਮਨਾਬਾਦ', 'एमनाबाद'), w('Tulamba', 'ਤੁਲੰਬਾ', 'तुलंबा')] }, w(
      'Move the page up and travel along. Each numbered place tells what happened there.',
      'ਪੇਜ ਉੱਪਰ ਕਰਦੇ ਜਾਓ ਅਤੇ ਸਫ਼ਰ ਨਾਲ-ਨਾਲ ਪੜ੍ਹੋ। ਹਰ ਨੰਬਰ ਵਾਲੀ ਥਾਂ ਦੱਸਦੀ ਹੈ ਕਿ ਉੱਥੇ ਕੀ ਹੋਇਆ।',
      'पेज ऊपर करते जाएँ और सफ़र साथ-साथ पढ़ें। हर नंबर वाली जगह बताती है कि वहाँ क्या हुआ।'), { at: 'middle' }),
    s('Map', { k: 'map', label: w('Sultanpur Lodhi', 'ਸੁਲਤਾਨਪੁਰ ਲੋਧੀ', 'सुल्तानपुर लोधी') }, w(
      'Press “Map” under a stop to see where that place is today.',
      'ਕਿਸੇ ਪੜਾਅ ਹੇਠਾਂ “ਨਕਸ਼ਾ” ਦਬਾਓ ਅਤੇ ਵੇਖੋ ਕਿ ਉਹ ਥਾਂ ਅੱਜ ਕਿੱਥੇ ਹੈ।',
      'किसी पड़ाव के नीचे “नक्शा” दबाएँ और देखें कि वह जगह आज कहाँ है।'), { at: 'middle' }),
    readIn(),
  ]),

  guide('pictures', 'Pictures', 'image', w(
    'Old paintings of the Guru Sahiban, and photographs of historic Gurdwaras.',
    'ਗੁਰੂ ਸਾਹਿਬਾਨ ਦੇ ਪੁਰਾਣੇ ਚਿੱਤਰ, ਅਤੇ ਇਤਿਹਾਸਕ ਗੁਰਦੁਆਰਿਆਂ ਦੀਆਂ ਤਸਵੀਰਾਂ।',
    'गुरु साहिबान के पुराने चित्र, और ऐतिहासिक गुरुद्वारों की तस्वीरें।'), [
    s(w('Look through the pictures', 'ਤਸਵੀਰਾਂ ਵੇਖੋ', 'तस्वीरें देखें'), { k: 'tiles', items: [['image', 'Paintings of the Gurus'], ['business', 'Gurdwaras']] }, w(
      'Move the page up to see them all. The paintings come first and the Gurdwaras after them.',
      'ਸਾਰੀਆਂ ਵੇਖਣ ਲਈ ਪੇਜ ਉੱਪਰ ਕਰੋ। ਪਹਿਲਾਂ ਚਿੱਤਰ ਹਨ, ਉਨ੍ਹਾਂ ਤੋਂ ਬਾਅਦ ਗੁਰਦੁਆਰੇ।',
      'सारी देखने के लिए पेज ऊपर करें। पहले चित्र हैं, उनके बाद गुरुद्वारे।'), { at: 'middle' }),
    s('Share', { k: 'button', icon: 'share', tone: 'ghost' }, w(
      'Press “Share” under a picture to send its page to someone. That page also says who made it.',
      'ਤਸਵੀਰ ਹੇਠਾਂ “ਸਾਂਝਾ ਕਰੋ” ਦਬਾ ਕੇ ਉਸਦਾ ਪੇਜ ਕਿਸੇ ਨੂੰ ਭੇਜੋ। ਉੱਥੇ ਇਹ ਵੀ ਲਿਖਿਆ ਹੈ ਕਿ ਤਸਵੀਰ ਕਿਸ ਨੇ ਬਣਾਈ।',
      'तस्वीर के नीचे “शेयर करें” दबाकर उसका पेज किसी को भेजें। वहाँ यह भी लिखा है कि तस्वीर किसने बनाई।'), { at: 'middle' }),
    appLanguage(),
  ]),

  guide('gurdwaras', 'Gurdwaras', 'location', w(
    'Find a Gurdwara near you or in any town. Your last list stays on the phone and opens again next time.',
    'ਆਪਣੇ ਨੇੜੇ ਜਾਂ ਕਿਸੇ ਵੀ ਸ਼ਹਿਰ ਵਿੱਚ ਗੁਰਦੁਆਰਾ ਲੱਭੋ। ਪਿਛਲੀ ਲਿਸਟ ਫ਼ੋਨ ਵਿੱਚ ਰਹਿੰਦੀ ਹੈ ਅਤੇ ਅਗਲੀ ਵਾਰ ਵੀ ਦਿਸਦੀ ਹੈ।',
    'अपने पास या किसी भी शहर में गुरुद्वारा खोजें। पिछली लिस्ट फ़ोन में रहती है और अगली बार भी दिखती है।'), [
    s('Gurdwaras near me', { k: 'button', icon: 'location' }, w(
      'The phone asks to use your location. Allow it, and the nearest Gurdwaras are listed first. A long search can be stopped with “Cancel search”.',
      'ਫ਼ੋਨ ਤੁਹਾਡੀ ਥਾਂ ਬਾਰੇ ਪੁੱਛਦਾ ਹੈ। ਇਜਾਜ਼ਤ ਦਿਓ, ਸਭ ਤੋਂ ਨੇੜੇ ਦੇ ਗੁਰਦੁਆਰੇ ਪਹਿਲਾਂ ਆਉਣਗੇ। ਦੇਰ ਲੱਗੇ ਤਾਂ “ਖੋਜ ਰੱਦ ਕਰੋ” ਦਬਾਓ।',
      'फ़ोन आपकी जगह के बारे में पूछता है। परमिशन दें, सबसे पास के गुरुद्वारे पहले आएँगे। देर लगे तो “खोज रद्द करें” दबाएँ।'), { at: 'top' }),
    s('City or town', { k: 'search', hint: 'City or town', typed: 'Amri', found: [w('Amritsar, India', 'ਅੰਮ੍ਰਿਤਸਰ, ਭਾਰਤ', 'अमृतसर, भारत')] }, w(
      'Going somewhere? Type the first letters of the town, press its name, and its Gurdwaras come up.',
      'ਕਿਤੇ ਜਾ ਰਹੇ ਹੋ? ਸ਼ਹਿਰ ਦੇ ਪਹਿਲੇ ਅੱਖਰ ਲਿਖੋ, ਨਾਂ ਦਬਾਓ, ਉੱਥੋਂ ਦੇ ਗੁਰਦੁਆਰੇ ਆ ਜਾਣਗੇ।',
      'कहीं जा रहे हैं? शहर के पहले अक्षर लिखें, नाम दबाएँ, वहाँ के गुरुद्वारे आ जाएँगे।'), { at: 'top' }),
    s(w('How far to look', 'ਕਿੰਨੀ ਦੂਰ ਤੱਕ ਲੱਭਣਾ ਹੈ', 'कितनी दूर तक खोजना है'), { k: 'pills', items: [w('5 km', '5 ਕਿ.ਮੀ.', '5 कि.मी.'), w('15 km', '15 ਕਿ.ਮੀ.', '15 कि.मी.'), w('30 km', '30 ਕਿ.ਮੀ.', '30 कि.मी.')], pick: 2 }, w(
      'After a search, choose 5, 15 or 30 kilometres. A bigger distance finds more Gurdwaras.',
      'ਖੋਜ ਤੋਂ ਬਾਅਦ 5, 15 ਜਾਂ 30 ਕਿਲੋਮੀਟਰ ਚੁਣੋ। ਦੂਰੀ ਵੱਧ ਹੋਵੇ ਤਾਂ ਵੱਧ ਗੁਰਦੁਆਰੇ ਮਿਲਦੇ ਹਨ।',
      'खोज के बाद 5, 15 या 30 किलोमीटर चुनें। दूरी ज़्यादा हो तो ज़्यादा गुरुद्वारे मिलते हैं।'), { at: 'middle' }),
    s('Map', { k: 'map', label: 'Gurdwaras' }, w(
      '“Map” beside the kilometres shows the whole area. “Map” on a Gurdwara shows only that one.',
      'ਕਿਲੋਮੀਟਰਾਂ ਨਾਲ ਵਾਲਾ “ਨਕਸ਼ਾ” ਸਾਰਾ ਇਲਾਕਾ ਦਿਖਾਉਂਦਾ ਹੈ। ਗੁਰਦੁਆਰੇ ਵਾਲਾ “ਨਕਸ਼ਾ” ਸਿਰਫ਼ ਉਹੀ ਦਿਖਾਉਂਦਾ ਹੈ।',
      'किलोमीटर के पास वाला “नक्शा” पूरा इलाक़ा दिखाता है। गुरुद्वारे वाला “नक्शा” सिर्फ़ उसी को दिखाता है।'), { at: 'middle' }),
    s('Directions', { k: 'button', icon: 'navigate' }, w(
      'Each Gurdwara shows how far it is, and its address when known. Press this for the way there, inside the app.',
      'ਹਰ ਗੁਰਦੁਆਰੇ ਨਾਲ ਦੂਰੀ ਲਿਖੀ ਹੈ, ਅਤੇ ਪਤਾ ਵੀ ਜੇ ਮਿਲਿਆ ਹੋਵੇ। ਜਾਣ ਦਾ ਰਸਤਾ ਐਪ ਵਿੱਚ ਹੀ ਵੇਖਣ ਲਈ ਇਹ ਦਬਾਓ।',
      'हर गुरुद्वारे के साथ दूरी लिखी है, और पता भी अगर मिला हो। जाने का रास्ता ऐप में ही देखने के लिए यह दबाएँ।'), { at: 'middle', on: ['gurdwara_details', 'gurdwara_google_map'] }),
    s('Copy number', { k: 'icon', icon: 'copy', after: 'checkmark', then: w('Number copied', 'ਨੰਬਰ ਕਾਪੀ ਹੋ ਗਿਆ', 'नंबर कॉपी हो गया') }, w(
      'Timings, langar and the phone number show when they are known. Copy the number, then paste it where you call from.',
      'ਸਮਾਂ, ਲੰਗਰ ਅਤੇ ਫ਼ੋਨ ਨੰਬਰ ਵੀ ਦਿਸਦੇ ਹਨ ਜੇ ਪਤਾ ਹੋਣ। ਨੰਬਰ ਕਾਪੀ ਕਰੋ ਅਤੇ ਫ਼ੋਨ ਕਰਨ ਵਾਲੀ ਥਾਂ ਪਾ ਦਿਓ।',
      'समय, लंगर और फ़ोन नंबर भी दिखते हैं अगर पता हों। नंबर कॉपी करें और फ़ोन करने की जगह डाल दें।'), { at: 'middle', on: ['gurdwara_details'] }),
    s('Follow', { k: 'icon', icon: 'bookmark', after: 'bookmark-filled', then: w('Kept in My Gurdwaras', 'ਮੇਰੇ ਗੁਰਦੁਆਰੇ ਵਿੱਚ ਰੱਖਿਆ ਹੈ', 'मेरे गुरुद्वारे में रखा है') }, w(
      'Press “More” on a Gurdwara, then “Follow”. It is kept in My Gurdwaras, on this phone only.',
      'ਗੁਰਦੁਆਰੇ ’ਤੇ “ਹੋਰ” ਦਬਾਓ, ਫਿਰ “ਫਾਲੋ ਕਰੋ”। ਉਹ “ਮੇਰੇ ਗੁਰਦੁਆਰੇ” ਵਿੱਚ, ਸਿਰਫ਼ ਇਸੇ ਫ਼ੋਨ ’ਤੇ ਰਹਿੰਦਾ ਹੈ।',
      'गुरुद्वारे पर “और” दबाएँ, फिर “फ़ॉलो करें”। वह “मेरे गुरुद्वारे” में, सिर्फ़ इसी फ़ोन पर रहता है।'), { at: 'middle', on: ['gurdwara_follow'] }),
    s('Mark visited', { k: 'button', icon: 'checkmark-circle', tone: 'ghost', then: w('Today’s date is written', 'ਅੱਜ ਦੀ ਤਾਰੀਖ਼ ਲਿਖੀ ਜਾਂਦੀ ਹੈ', 'आज की तारीख़ लिखी जाती है') }, w(
      'Also under “More”. Press it on the day you go, and the date of your visit is remembered.',
      'ਇਹ ਵੀ “ਹੋਰ” ਹੇਠਾਂ ਹੈ। ਜਿਸ ਦਿਨ ਜਾਓ ਉਸ ਦਿਨ ਦਬਾਓ, ਜਾਣ ਦੀ ਤਾਰੀਖ਼ ਯਾਦ ਰਹਿੰਦੀ ਹੈ।',
      'यह भी “और” के नीचे है। जिस दिन जाएँ उस दिन दबाएँ, जाने की तारीख़ याद रहती है।'), { at: 'middle', on: ['gurdwara_follow'] }),
    s('Share', { k: 'button', icon: 'share', tone: 'ghost' }, w(
      'Under “More”. Send the name and place of the Gurdwara to someone.',
      '“ਹੋਰ” ਹੇਠਾਂ। ਗੁਰਦੁਆਰੇ ਦਾ ਨਾਂ ਅਤੇ ਥਾਂ ਕਿਸੇ ਨੂੰ ਭੇਜੋ।',
      '“और” के नीचे। गुरुद्वारे का नाम और जगह किसी को भेजें।'), { at: 'middle' }),
    s('Website', { k: 'rows', items: ['Website'], icon: 'globe' }, w(
      'Under “More”, when the Gurdwara has a website, press its name to open it here.',
      '“ਹੋਰ” ਹੇਠਾਂ, ਜੇ ਗੁਰਦੁਆਰੇ ਦੀ ਵੈੱਬਸਾਈਟ ਹੋਵੇ, ਤਾਂ ਇੱਥੇ ਖੋਲ੍ਹਣ ਲਈ ਉਸਦਾ ਨਾਂ ਦਬਾਓ।',
      '“और” के नीचे, अगर गुरुद्वारे की वेबसाइट हो, तो यहीं खोलने के लिए उसका नाम दबाएँ।'), { at: 'middle', on: ['gurdwara_details'], only: 'phone' }),
    s('Historical Gurdwaras', { k: 'rows', items: [HARMANDIR, AKAL], icon: 'business', detail: 'History' }, w(
      'This button near the top opens their list. A historic Gurdwara found near you also has “History” under “More”.',
      'ਉੱਪਰ ਇਹ ਬਟਨ ਉਨ੍ਹਾਂ ਦੀ ਲਿਸਟ ਖੋਲ੍ਹਦਾ ਹੈ। ਨੇੜੇ ਮਿਲੇ ਇਤਿਹਾਸਕ ਗੁਰਦੁਆਰੇ ਦੇ “ਹੋਰ” ਹੇਠਾਂ “ਇਤਿਹਾਸ” ਵੀ ਹੈ।',
      'ऊपर यह बटन उनकी लिस्ट खोलता है। पास में मिले ऐतिहासिक गुरुद्वारे के “और” के नीचे “इतिहास” भी है।'), { at: 'top', on: ['historic_gurdwaras'] }),
    s('My Gurdwaras', { k: 'button', icon: 'bookmark', tone: 'ghost' }, w(
      'Opens the Gurdwaras you follow and those you have visited.',
      'ਜਿਨ੍ਹਾਂ ਗੁਰਦੁਆਰਿਆਂ ਨੂੰ ਤੁਸੀਂ ਫਾਲੋ ਕਰਦੇ ਹੋ ਅਤੇ ਜਿੱਥੇ ਜਾ ਚੁੱਕੇ ਹੋ, ਉਹ ਇੱਥੇ ਖੁੱਲ੍ਹਦੇ ਹਨ।',
      'जिन गुरुद्वारों को आप फ़ॉलो करते हैं और जहाँ जा चुके हैं, वे यहाँ खुलते हैं।'), { at: 'top', on: ['gurdwara_follow'] }),
    s(w('A long list', 'ਲੰਮੀ ਲਿਸਟ', 'लंबी लिस्ट'), { k: 'search', typed: 'Singh Sabha', found: [w('Gurdwara Singh Sabha', 'ਗੁਰਦੁਆਰਾ ਸਿੰਘ ਸਭਾ', 'गुरुद्वारा सिंह सभा')] }, w(
      'The ten nearest show first, and a button under them shows more. A search box above the list finds one by name.',
      'ਪਹਿਲਾਂ ਦਸ ਸਭ ਤੋਂ ਨੇੜੇ ਵਾਲੇ ਦਿਸਦੇ ਹਨ, ਹੇਠਲਾ ਬਟਨ ਹੋਰ ਦਿਖਾਉਂਦਾ ਹੈ। ਲਿਸਟ ਉੱਪਰਲੇ ਡੱਬੇ ਵਿੱਚ ਨਾਂ ਲਿਖ ਕੇ ਲੱਭੋ।',
      'पहले दस सबसे पास वाले दिखते हैं, नीचे का बटन और दिखाता है। लिस्ट के ऊपर के डिब्बे में नाम लिखकर खोजें।'), { at: 'end', on: ['search_scopes'] }),
  ]),

  guide('gurdwara-map', 'Gurdwara map', 'map', w(
    'The map of a Gurdwara and the way there, without leaving the app.',
    'ਗੁਰਦੁਆਰੇ ਦਾ ਨਕਸ਼ਾ ਅਤੇ ਜਾਣ ਦਾ ਰਸਤਾ, ਐਪ ਛੱਡੇ ਬਿਨਾਂ।',
    'गुरुद्वारे का नक्शा और जाने का रास्ता, ऐप छोड़े बिना।'), [
    s('Show the Google map', { k: 'button', icon: 'map' }, w(
      'The first time, the page tells you what Google receives. Press this to go on, or “Use OpenStreetMap” for a map without Google.',
      'ਪਹਿਲੀ ਵਾਰ ਪੇਜ ਦੱਸਦਾ ਹੈ ਕਿ Google ਨੂੰ ਕੀ ਜਾਂਦਾ ਹੈ। ਅੱਗੇ ਜਾਣ ਲਈ ਇਹ ਦਬਾਓ, ਜਾਂ Google ਤੋਂ ਬਿਨਾਂ “OpenStreetMap ਵਰਤੋ”।',
      'पहली बार पेज बताता है कि Google को क्या जाता है। आगे जाने के लिए यह दबाएँ, या Google के बिना “OpenStreetMap इस्तेमाल करें”।'), { at: 'middle', on: ['gurdwara_google_map'] }),
    s(w('Map or Directions', 'ਨਕਸ਼ਾ ਜਾਂ ਰਸਤਾ', 'नक्शा या रास्ता'), { k: 'pills', items: ['Map', 'Directions'], pick: 1 }, w(
      '“Map” shows where the Gurdwara is. “Directions” shows how to reach it.',
      '“ਨਕਸ਼ਾ” ਦੱਸਦਾ ਹੈ ਕਿ ਗੁਰਦੁਆਰਾ ਕਿੱਥੇ ਹੈ। “ਰਸਤਾ” ਦੱਸਦਾ ਹੈ ਕਿ ਉੱਥੇ ਕਿਵੇਂ ਪਹੁੰਚਣਾ ਹੈ।',
      '“नक्शा” बताता है कि गुरुद्वारा कहाँ है। “रास्ता” बताता है कि वहाँ कैसे पहुँचना है।'), { at: 'top', on: ['gurdwara_google_map'] }),
    s('From where I am', { k: 'button', icon: 'location', then: w('The way is drawn', 'ਰਸਤਾ ਬਣ ਜਾਂਦਾ ਹੈ', 'रास्ता बन जाता है') }, w(
      'In Directions, press this and the way starts near where you are now.',
      '“ਰਸਤਾ” ਵਿੱਚ ਇਹ ਦਬਾਓ, ਰਸਤਾ ਉੱਥੋਂ ਸ਼ੁਰੂ ਹੁੰਦਾ ਹੈ ਜਿੱਥੇ ਤੁਸੀਂ ਹੁਣ ਹੋ।',
      '“रास्ता” में यह दबाएँ, रास्ता वहाँ से शुरू होता है जहाँ आप अभी हैं।'), { at: 'top', on: ['gurdwara_google_map'] }),
    s('Show the way', { k: 'form', fields: [w('Your town, street or station', 'ਤੁਹਾਡਾ ਸ਼ਹਿਰ, ਗਲੀ ਜਾਂ ਸਟੇਸ਼ਨ', 'आपका शहर, गली या स्टेशन')], send: 'Show the way' }, w(
      'Or start from another place: type a town, street or station, then press “Show the way”.',
      'ਜਾਂ ਕਿਸੇ ਹੋਰ ਥਾਂ ਤੋਂ ਚੱਲੋ: ਸ਼ਹਿਰ, ਗਲੀ ਜਾਂ ਸਟੇਸ਼ਨ ਲਿਖੋ, ਫਿਰ “ਰਸਤਾ ਦਿਖਾਓ” ਦਬਾਓ।',
      'या किसी और जगह से चलें: शहर, गली या स्टेशन लिखें, फिर “रास्ता दिखाएँ” दबाएँ।'), { at: 'top', on: ['gurdwara_google_map'] }),
    s('Change the start', { k: 'button', tone: 'ghost' }, w(
      'Want to start from somewhere else? Press this and choose again.',
      'ਕਿਸੇ ਹੋਰ ਥਾਂ ਤੋਂ ਚੱਲਣਾ ਹੈ? ਇਹ ਦਬਾਓ ਅਤੇ ਦੁਬਾਰਾ ਚੁਣੋ।',
      'किसी और जगह से चलना है? यह दबाएँ और दोबारा चुनें।'), { at: 'top', on: ['gurdwara_google_map'] }),
    s(w('How you will go', 'ਕਿਵੇਂ ਜਾਣਾ ਹੈ', 'कैसे जाना है'), { k: 'pills', items: ['By car', 'On foot', 'Bus and train'], pick: 2 }, w(
      'Choose car, on foot, or bus and train, and the way changes to suit.',
      'ਕਾਰ, ਪੈਦਲ, ਜਾਂ ਬੱਸ ਅਤੇ ਰੇਲ ਚੁਣੋ। ਰਸਤਾ ਉਸੇ ਦੇ ਹਿਸਾਬ ਨਾਲ ਬਦਲ ਜਾਂਦਾ ਹੈ।',
      'कार, पैदल, या बस और रेल चुनें। रास्ता उसी के हिसाब से बदल जाता है।'), { at: 'top', on: ['gurdwara_google_map'] }),
    s('Which map', { k: 'pills', items: ['Google map', 'Use OpenStreetMap'], pick: 1 }, w(
      'Under the map you can change to the other map, for example when one of them stays empty.',
      'ਨਕਸ਼ੇ ਹੇਠਾਂ ਤੁਸੀਂ ਦੂਜਾ ਨਕਸ਼ਾ ਚੁਣ ਸਕਦੇ ਹੋ, ਜਿਵੇਂ ਜਦੋਂ ਕੋਈ ਇੱਕ ਖਾਲੀ ਰਹੇ।',
      'नक्शे के नीचे आप दूसरा नक्शा चुन सकते हैं, जैसे जब कोई एक ख़ाली रहे।'), { at: 'end', on: ['gurdwara_google_map'] }),
    s('Directions on OpenStreetMap', { k: 'button', icon: 'navigate', tone: 'ghost' }, w(
      'With OpenStreetMap chosen, press “Directions”, then this button. Its own page opens and shows the way.',
      'OpenStreetMap ਚੁਣਿਆ ਹੋਵੇ ਤਾਂ “ਰਸਤਾ” ਦਬਾਓ, ਫਿਰ ਇਹ ਬਟਨ। ਉਸਦਾ ਆਪਣਾ ਪੇਜ ਖੁੱਲ੍ਹ ਕੇ ਰਸਤਾ ਦਿਖਾਉਂਦਾ ਹੈ।',
      'OpenStreetMap चुना हो तो “रास्ता” दबाएँ, फिर यह बटन। उसका अपना पेज खुलकर रास्ता दिखाता है।'), { at: 'end', only: 'phone' }),
  ]),

  guide('my-gurdwaras', 'My Gurdwaras', 'bookmark', w(
    'The Gurdwaras you follow or have visited. The list is kept on this phone and opens without the internet too.',
    'ਉਹ ਗੁਰਦੁਆਰੇ ਜਿਨ੍ਹਾਂ ਨੂੰ ਤੁਸੀਂ ਫਾਲੋ ਕਰਦੇ ਹੋ ਜਾਂ ਜਿੱਥੇ ਜਾ ਚੁੱਕੇ ਹੋ। ਲਿਸਟ ਇਸੇ ਫ਼ੋਨ ’ਤੇ ਰਹਿੰਦੀ ਹੈ ਅਤੇ ਇੰਟਰਨੈੱਟ ਤੋਂ ਬਿਨਾਂ ਵੀ ਖੁੱਲ੍ਹਦੀ ਹੈ।',
    'वे गुरुद्वारे जिन्हें आप फ़ॉलो करते हैं या जहाँ जा चुके हैं। लिस्ट इसी फ़ोन पर रहती है और इंटरनेट के बिना भी खुलती है।'), [
    s('Find a Gurdwara', { k: 'button', icon: 'location' }, w(
      'To add one, press this and look for it. On the Gurdwara press “More”, then “Follow” or “Mark visited”.',
      'ਨਵਾਂ ਜੋੜਨ ਲਈ ਇਹ ਦਬਾਓ ਅਤੇ ਲੱਭੋ। ਫਿਰ ਗੁਰਦੁਆਰੇ ’ਤੇ “ਹੋਰ” ਦਬਾ ਕੇ “ਫਾਲੋ ਕਰੋ” ਜਾਂ “ਜਾ ਚੁੱਕਾ ਚੁਣੋ” ਦਬਾਓ।',
      'नया जोड़ने के लिए यह दबाएँ और खोजें। फिर गुरुद्वारे पर “और” दबाकर “फ़ॉलो करें” या “जा चुका चुनें” दबाएँ।'), { at: 'end', on: ['gurdwara_follow', 'gurdwaras'] }),
    s(w('Following and Visited', 'ਫਾਲੋ ਕੀਤੇ ਅਤੇ ਜਿੱਥੇ ਜਾ ਚੁੱਕੇ', 'फ़ॉलो किए और जहाँ जा चुके'), { k: 'page', icon: 'bookmark', lines: ['Following', 'Visited'] }, w(
      'There are two lists. Those you follow come first, then those you have visited with the date.',
      'ਦੋ ਲਿਸਟਾਂ ਹਨ। ਪਹਿਲਾਂ ਫਾਲੋ ਕੀਤੇ ਗੁਰਦੁਆਰੇ, ਫਿਰ ਜਿੱਥੇ ਜਾ ਚੁੱਕੇ, ਤਾਰੀਖ਼ ਨਾਲ।',
      'दो लिस्टें हैं। पहले फ़ॉलो किए गुरुद्वारे, फिर जहाँ जा चुके, तारीख़ के साथ।'), { at: 'middle', on: ['gurdwara_follow'] }),
    s('Directions', { k: 'button', icon: 'navigate' }, w(
      'Shows the way to that Gurdwara, inside the app.',
      'ਉਸ ਗੁਰਦੁਆਰੇ ਦਾ ਰਸਤਾ ਐਪ ਵਿੱਚ ਹੀ ਦਿਖਾਉਂਦਾ ਹੈ।',
      'उस गुरुद्वारे का रास्ता ऐप में ही दिखाता है।'), { at: 'middle', on: ['gurdwara_follow', 'gurdwara_details', 'gurdwara_google_map'] }),
    s('Map', { k: 'map', label: HARMANDIR }, w(
      'Shows where it stands. The map needs the internet.',
      'ਦਿਖਾਉਂਦਾ ਹੈ ਕਿ ਗੁਰਦੁਆਰਾ ਕਿੱਥੇ ਹੈ। ਨਕਸ਼ੇ ਲਈ ਇੰਟਰਨੈੱਟ ਚਾਹੀਦਾ ਹੈ।',
      'दिखाता है कि गुरुद्वारा कहाँ है। नक्शे के लिए इंटरनेट चाहिए।'), { at: 'middle', on: ['gurdwara_follow'] }),
    s('Share', { k: 'button', icon: 'share', tone: 'ghost' }, w(
      'Send the name and place of the Gurdwara to someone.',
      'ਗੁਰਦੁਆਰੇ ਦਾ ਨਾਂ ਅਤੇ ਥਾਂ ਕਿਸੇ ਨੂੰ ਭੇਜੋ।',
      'गुरुद्वारे का नाम और जगह किसी को भेजें।'), { at: 'middle', on: ['gurdwara_follow'] }),
    s('Unfollow', { k: 'icon', icon: 'bookmark-filled', after: 'bookmark' }, w(
      'Takes a Gurdwara off the first list. The app asks you once more before it does.',
      'ਗੁਰਦੁਆਰੇ ਨੂੰ ਪਹਿਲੀ ਲਿਸਟ ਵਿੱਚੋਂ ਹਟਾਉਂਦਾ ਹੈ। ਹਟਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਐਪ ਇੱਕ ਵਾਰ ਪੁੱਛਦੀ ਹੈ।',
      'गुरुद्वारे को पहली लिस्ट से हटाता है। हटाने से पहले ऐप एक बार पूछता है।'), { at: 'middle', on: ['gurdwara_follow'] }),
    s('Unmark visited', { k: 'button', icon: 'close', tone: 'ghost' }, w(
      'Takes away a visit. Its date goes too, so the app asks first.',
      'ਜਾਣ ਦਾ ਨਿਸ਼ਾਨ ਹਟਾਉਂਦਾ ਹੈ। ਤਾਰੀਖ਼ ਵੀ ਚਲੀ ਜਾਂਦੀ ਹੈ, ਇਸ ਲਈ ਐਪ ਪਹਿਲਾਂ ਪੁੱਛਦੀ ਹੈ।',
      'जाने का निशान हटाता है। तारीख़ भी चली जाती है, इसलिए ऐप पहले पूछता है।'), { at: 'middle', on: ['gurdwara_follow'] }),
  ]),

  guide('ask', 'Ask Sangat Saathi', 'help-circle', w(
    'Ask about Sikhi in Punjabi, Hindi or English. The answer comes from the pages of this app. Your question is not sent to us or kept.',
    'ਸਿੱਖੀ ਬਾਰੇ ਪੰਜਾਬੀ, ਹਿੰਦੀ ਜਾਂ ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ ਪੁੱਛੋ। ਜਵਾਬ ਇਸੇ ਐਪ ਦੇ ਪੇਜਾਂ ਵਿੱਚੋਂ ਆਉਂਦਾ ਹੈ। ਤੁਹਾਡਾ ਸਵਾਲ ਨਾ ਸਾਨੂੰ ਭੇਜਿਆ ਜਾਂਦਾ ਹੈ, ਨਾ ਰੱਖਿਆ ਜਾਂਦਾ ਹੈ।',
    'सिखी के बारे में पंजाबी, हिंदी या अंग्रेज़ी में पूछें। जवाब इसी ऐप के पेजों से आता है। आपका सवाल न हमें भेजा जाता है, न रखा जाता है।'), [
    s('Ask', { k: 'form', fields: ['What is langar?'], send: 'Ask' }, w(
      'Write your question in the box in your own words, then press “Ask”.',
      'ਡੱਬੇ ਵਿੱਚ ਆਪਣਾ ਸਵਾਲ ਆਪਣੇ ਸ਼ਬਦਾਂ ਵਿੱਚ ਲਿਖੋ, ਫਿਰ “ਪੁੱਛੋ” ਦਬਾਓ।',
      'डिब्बे में अपना सवाल अपने शब्दों में लिखें, फिर “पूछें” दबाएँ।'), { at: 'top', on: ['ask_pages'] }),
    s('Speak', { k: 'record' }, w(
      'Do not want to type? Press “Speak” and say your question. The phone writes it down for you.',
      'ਲਿਖਣਾ ਨਹੀਂ ਚਾਹੁੰਦੇ? “ਬੋਲਣਾ” ਦਬਾਓ ਅਤੇ ਸਵਾਲ ਬੋਲੋ। ਫ਼ੋਨ ਆਪੇ ਲਿਖ ਲੈਂਦਾ ਹੈ।',
      'लिखना नहीं चाहते? “बोलना” दबाएँ और सवाल बोलें। फ़ोन अपने आप लिख लेता है।'), { at: 'top', on: ['ask_pages'] }),
    s('Try one of these', { k: 'pills', items: ['Who was Guru Nanak Dev Ji?', 'What are the five Ks?', 'When is Vaisakhi?'], pick: 1 }, w(
      'Not sure what to ask? Press one of these questions and see its answer at once.',
      'ਸਮਝ ਨਹੀਂ ਆ ਰਹੀ ਕਿ ਕੀ ਪੁੱਛੀਏ? ਇਨ੍ਹਾਂ ਵਿੱਚੋਂ ਕੋਈ ਸਵਾਲ ਦਬਾਓ ਅਤੇ ਜਵਾਬ ਤੁਰੰਤ ਵੇਖੋ।',
      'समझ नहीं आ रहा क्या पूछें? इनमें से कोई सवाल दबाएँ और जवाब तुरंत देखें।'), { at: 'middle', on: ['ask_pages'] }),
    s('Open the full page', { k: 'talk', ask: w('What is langar?', 'ਲੰਗਰ ਕੀ ਹੈ?', 'लंगर क्या है?'), answer: KITCHEN }, w(
      'The answer names the page it comes from. Press this button to read all of that page.',
      'ਜਵਾਬ ਨਾਲ ਲਿਖਿਆ ਹੈ ਕਿ ਉਹ ਕਿਸ ਪੇਜ ਤੋਂ ਹੈ। ਪੂਰਾ ਪੇਜ ਪੜ੍ਹਨ ਲਈ ਇਹ ਬਟਨ ਦਬਾਓ।',
      'जवाब के साथ लिखा है कि वह किस पेज से है। पूरा पेज पढ़ने के लिए यह बटन दबाएँ।'), { at: 'middle', on: ['ask_pages'] }),
    s('More on this', { k: 'rows', items: [w('The story of Langar', 'ਲੰਗਰ ਦੀ ਕਹਾਣੀ', 'लंगर की कहानी'), 'Common questions'] }, w(
      'Below the answer are other pages about the same thing. If the app has no answer, it says so and shows the closest pages.',
      'ਜਵਾਬ ਹੇਠਾਂ ਇਸੇ ਬਾਰੇ ਹੋਰ ਪੇਜ ਹਨ। ਜੇ ਐਪ ਕੋਲ ਜਵਾਬ ਨਾ ਹੋਵੇ, ਤਾਂ ਉਹ ਸਾਫ਼ ਦੱਸਦੀ ਹੈ ਅਤੇ ਨੇੜੇ ਦੇ ਪੇਜ ਦਿਖਾਉਂਦੀ ਹੈ।',
      'जवाब के नीचे इसी बारे में और पेज हैं। अगर ऐप के पास जवाब न हो, तो वह साफ़ बताता है और मिलते-जुलते पेज दिखाता है।'), { at: 'end', on: ['ask_pages'] }),
    s('Search Gurbani and the whole app', { k: 'button', icon: 'search', tone: 'ghost' }, w(
      'This last button looks for the same words everywhere: in Gurbani, kirtan and every page.',
      'ਇਹ ਆਖ਼ਰੀ ਬਟਨ ਉਹੀ ਸ਼ਬਦ ਹਰ ਥਾਂ ਲੱਭਦਾ ਹੈ: ਗੁਰਬਾਣੀ, ਕੀਰਤਨ ਅਤੇ ਹਰ ਪੇਜ ਵਿੱਚ।',
      'यह आख़िरी बटन वही शब्द हर जगह खोजता है: गुरबाणी, कीर्तन और हर पेज में।'), { at: 'end', on: ['ask_pages', 'search'] }),
  ]),
];
