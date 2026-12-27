// Words of the pages added on 27 December 2026 (facts about the Gurus, pictures, common questions, the journeys of Guru
// Nanak Dev Ji, simran to listen to) and of the new order of More, in Punjabi (Gurmukhi) and Hindi. The English sentence is
// the key, as in src/chrome/strings.ts. EVERY Punjabi and Hindi entry is a NEW DRAFT and has NOT been read by a native
// speaker (docs/NATIVE-READER-LIST.md). Labels and sentences only: no Gurbani.
import type { DraftGroup } from '../shellStrings.ts';

export const DISCOVER_GROUPS: DraftGroup[] = [
  {
    where: 'app/topics.tsx, app/topic/[id].tsx and src/topics/Linked.tsx (Know Sikhi, 27 December 2026)', text: {
      'Know Sikhi': { pa: 'ਸਿੱਖੀ ਨੂੰ ਜਾਣੋ', hi: 'सिखी को जानें' },
      'People, places and ideas, each with a picture': { pa: 'ਸ਼ਖ਼ਸੀਅਤਾਂ, ਅਸਥਾਨ ਅਤੇ ਵਿਚਾਰ, ਹਰ ਇੱਕ ਤਸਵੀਰ ਨਾਲ', hi: 'लोग, स्थान और विचार, हर एक तस्वीर के साथ' },
      'Short pages about people, places and ideas. Press an underlined word to learn what it is.': { pa: 'ਸ਼ਖ਼ਸੀਅਤਾਂ, ਅਸਥਾਨਾਂ ਅਤੇ ਵਿਚਾਰਾਂ ਬਾਰੇ ਛੋਟੇ ਪੰਨੇ। ਜਿਸ ਸ਼ਬਦ ਹੇਠ ਲਕੀਰ ਹੈ, ਉਸ ਨੂੰ ਦਬਾਓ ਅਤੇ ਜਾਣੋ ਕਿ ਉਹ ਕੀ ਹੈ।', hi: 'लोगों, स्थानों और विचारों पर छोटे पन्ने। जिस शब्द के नीचे रेखा है, उसे दबाएँ और जानें कि वह क्या है।' },
      'Bhagats': { pa: 'ਭਗਤ ਸਾਹਿਬਾਨ', hi: 'भगत साहिबान' },
      'Takhts': { pa: 'ਤਖ਼ਤ ਸਾਹਿਬਾਨ', hi: 'तख़्त साहिबान' },
      'Practices': { pa: 'ਮਰਯਾਦਾ', hi: 'मर्यादा' },
      'Days': { pa: 'ਦਿਹਾੜੇ', hi: 'दिहाड़े' },
      'Books': { pa: 'ਗ੍ਰੰਥ', hi: 'ग्रंथ' },
      'At a glance': { pa: 'ਇੱਕ ਨਜ਼ਰ ਵਿੱਚ', hi: 'एक नज़र में' },
      'Through the years': { pa: 'ਸਾਲਾਂ ਦੇ ਨਾਲ', hi: 'सालों के साथ' },
      'Goes with this': { pa: 'ਇਸ ਨਾਲ ਜੁੜਿਆ', hi: 'इससे जुड़ा' },
      'Its history, map and way there': { pa: 'ਇਸ ਦਾ ਇਤਿਹਾਸ, ਨਕਸ਼ਾ ਅਤੇ ਰਸਤਾ', hi: 'इसका इतिहास, नक्शा और रास्ता' },
      'Read less': { pa: 'ਘੱਟ ਕਰੋ', hi: 'कम करें' },
      'Open the full page': { pa: 'ਪੂਰਾ ਪੰਨਾ ਖੋਲ੍ਹੋ', hi: 'पूरा पन्ना खोलें' },
      'Opens a short note': { pa: 'ਛੋਟਾ ਨੋਟ ਖੁੱਲ੍ਹਦਾ ਹੈ', hi: 'छोटा नोट खुलता है' },
      'This page is not here any more.': { pa: 'ਇਹ ਪੰਨਾ ਹੁਣ ਇੱਥੇ ਨਹੀਂ ਹੈ।', hi: 'यह पन्ना अब यहाँ नहीं है।' },
    },
  },
  {
    where: 'app/(tabs)/more.tsx', text: {
      'Days and places': { pa: 'ਦਿਨ ਅਤੇ ਅਸਥਾਨ', hi: 'दिन और स्थान' },
      'History and stories': { pa: 'ਇਤਿਹਾਸ ਅਤੇ ਸਾਖੀਆਂ', hi: 'इतिहास और साखियाँ' },
      'Sangat': { pa: 'ਸੰਗਤ', hi: 'संगत' },
      'Settings and help': { pa: 'ਸੈਟਿੰਗਾਂ ਅਤੇ ਮਦਦ', hi: 'सेटिंग और मदद' },
    },
  },
  {
    where: 'app/(tabs)/simran.tsx', text: {
      'Listen to simran': { pa: 'ਸਿਮਰਨ ਸੁਣੋ', hi: 'सिमरन सुनें' },
      'Pause the simran': { pa: 'ਸਿਮਰਨ ਰੋਕੋ', hi: 'सिमरन रोकें' },
      'Live from SikhNet Radio': { pa: 'SikhNet ਰੇਡੀਓ ਤੋਂ ਲਾਈਵ', hi: 'SikhNet रेडियो से लाइव' },
    },
  },
  {
    where: 'app/sakhi/[id].tsx', text: {
      'Listen to the story': { pa: 'ਸਾਖੀ ਸੁਣੋ', hi: 'साखी सुनें' },
      'Pause the story': { pa: 'ਸਾਖੀ ਰੋਕੋ', hi: 'साखी रोकें' },
      'Read by {name}': { pa: 'ਆਵਾਜ਼: {name}', hi: 'आवाज़: {name}' },
    },
  },
  {
    where: 'app/guru/[id].tsx', text: {
      'Family and places': { pa: 'ਪਰਿਵਾਰ ਅਤੇ ਅਸਥਾਨ', hi: 'परिवार और स्थान' },
      'Father': { pa: 'ਪਿਤਾ ਜੀ', hi: 'पिता जी' },
      'Mother': { pa: 'ਮਾਤਾ ਜੀ', hi: 'माता जी' },
      'Married to': { pa: 'ਮਹਿਲ', hi: 'महल' },
      'Sons and daughters': { pa: 'ਸੰਤਾਨ', hi: 'संतान' },
      'Towns and places': { pa: 'ਨਗਰ ਅਤੇ ਅਸਥਾਨ', hi: 'नगर और स्थान' },
      'Bani': { pa: 'ਬਾਣੀ', hi: 'बाणी' },
      'Joti jot': { pa: 'ਜੋਤੀ ਜੋਤ', hi: 'ज्योति ज्योत' },
    },
  },
  {
    where: 'app/pictures.tsx', text: {
      'Pictures': { pa: 'ਤਸਵੀਰਾਂ', hi: 'तस्वीरें' },
      'Old paintings of the Gurus and photos of Gurdwaras': { pa: 'ਗੁਰੂ ਸਾਹਿਬਾਨ ਦੇ ਪੁਰਾਣੇ ਚਿੱਤਰ ਅਤੇ ਗੁਰਦੁਆਰਿਆਂ ਦੀਆਂ ਫੋਟੋਆਂ', hi: 'गुरु साहिबान के पुराने चित्र और गुरुद्वारों की फ़ोटो' },
      'Paintings of the Gurus': { pa: 'ਗੁਰੂ ਸਾਹਿਬਾਨ ਦੇ ਚਿੱਤਰ', hi: 'गुरु साहिबान के चित्र' },
      'Nobody painted the Gurus from life. These are how painters of long ago pictured them.': { pa: 'ਗੁਰੂ ਸਾਹਿਬਾਨ ਨੂੰ ਸਾਹਮਣੇ ਬਿਠਾ ਕੇ ਬਣਾਇਆ ਕੋਈ ਚਿੱਤਰ ਨਹੀਂ ਹੈ। ਇਹ ਪੁਰਾਣੇ ਚਿੱਤਰਕਾਰਾਂ ਦੀ ਕਲਪਨਾ ਹਨ।', hi: 'गुरु साहिबान को सामने बिठाकर बनाया कोई चित्र नहीं है। ये पुराने चित्रकारों की कल्पना हैं।' },
      'This picture could not be loaded just now.': { pa: 'ਇਹ ਤਸਵੀਰ ਇਸ ਵੇਲੇ ਨਹੀਂ ਖੁੱਲ੍ਹ ਸਕੀ।', hi: 'यह तस्वीर अभी नहीं खुल सकी।' },
    },
  },
  {
    where: 'app/questions.tsx', text: {
      'Common questions': { pa: 'ਆਮ ਸਵਾਲ', hi: 'आम सवाल' },
      'Short answers about Sikhi': { pa: 'ਸਿੱਖੀ ਬਾਰੇ ਛੋਟੇ ਜਵਾਬ', hi: 'सिखी के बारे में छोटे जवाब' },
      'Search the questions': { pa: 'ਸਵਾਲਾਂ ਵਿੱਚ ਲੱਭੋ', hi: 'सवालों में खोजें' },
      'Show the answer': { pa: 'ਜਵਾਬ ਦਿਖਾਓ', hi: 'जवाब दिखाएँ' },
      'Hide the answer': { pa: 'ਜਵਾਬ ਲੁਕਾਓ', hi: 'जवाब छिपाएँ' },
      'Beliefs': { pa: 'ਵਿਸ਼ਵਾਸ', hi: 'विश्वास' },
      'Guru Granth Sahib Ji': { pa: 'ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ', hi: 'गुरु ग्रंथ साहिब जी' },
      'Daily life': { pa: 'ਰੋਜ਼ ਦਾ ਜੀਵਨ', hi: 'रोज़ का जीवन' },
      'At the Gurdwara': { pa: 'ਗੁਰਦੁਆਰੇ ਵਿੱਚ', hi: 'गुरुद्वारे में' },
      'Family and days': { pa: 'ਪਰਿਵਾਰ ਅਤੇ ਦਿਹਾੜੇ', hi: 'परिवार और त्योहार' },
      'For anything about your own life or family, please also ask the Granthi of your Gurdwara.': { pa: 'ਆਪਣੇ ਜੀਵਨ ਜਾਂ ਪਰਿਵਾਰ ਦੀ ਕਿਸੇ ਗੱਲ ਲਈ ਆਪਣੇ ਗੁਰਦੁਆਰੇ ਦੇ ਗ੍ਰੰਥੀ ਸਾਹਿਬ ਨੂੰ ਵੀ ਪੁੱਛੋ।', hi: 'अपने जीवन या परिवार की किसी बात के लिए अपने गुरुद्वारे के ग्रंथी साहिब से भी पूछें।' },
    },
  },
  {
    where: 'app/journeys.tsx', text: {
      'Journeys of Guru Nanak Dev Ji': { pa: 'ਗੁਰੂ ਨਾਨਕ ਦੇਵ ਜੀ ਦੀਆਂ ਉਦਾਸੀਆਂ', hi: 'गुरु नानक देव जी की उदासियाँ' },
      'Every stop, with its map': { pa: 'ਹਰ ਪੜਾਅ, ਨਕਸ਼ੇ ਨਾਲ', hi: 'हर पड़ाव, नक्शे के साथ' },
      'Guru Nanak Dev Ji walked with Bhai Mardana Ji for more than twenty years to share God’s Name. Books differ on the order and the years.': { pa: 'ਗੁਰੂ ਨਾਨਕ ਦੇਵ ਜੀ ਨੇ ਭਾਈ ਮਰਦਾਨਾ ਜੀ ਨਾਲ ਵੀਹ ਸਾਲ ਤੋਂ ਵੱਧ ਪੈਦਲ ਚੱਲ ਕੇ ਨਾਮ ਦਾ ਸੁਨੇਹਾ ਦਿੱਤਾ। ਕ੍ਰਮ ਅਤੇ ਸਾਲਾਂ ਬਾਰੇ ਕਿਤਾਬਾਂ ਵੱਖ-ਵੱਖ ਹਨ।', hi: 'गुरु नानक देव जी ने भाई मरदाना जी के साथ बीस साल से अधिक पैदल चलकर नाम का संदेश दिया। क्रम और सालों पर किताबें अलग-अलग हैं।' },
      'The beginning': { pa: 'ਸ਼ੁਰੂਆਤ', hi: 'शुरुआत' },
      'To the east': { pa: 'ਪੂਰਬ ਵੱਲ', hi: 'पूर्व की ओर' },
      'To the south': { pa: 'ਦੱਖਣ ਵੱਲ', hi: 'दक्षिण की ओर' },
      'To the north': { pa: 'ਉੱਤਰ ਵੱਲ', hi: 'उत्तर की ओर' },
      'To the west': { pa: 'ਪੱਛਮ ਵੱਲ', hi: 'पश्चिम की ओर' },
      'Home again': { pa: 'ਘਰ ਵਾਪਸੀ', hi: 'घर वापसी' },
    },
  },
];
