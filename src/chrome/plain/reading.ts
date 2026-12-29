// Plainer words for Nitnem, the readers, Granths, Hukamnama and Saved (the ease-of-use pass of 27 Dec 2026), in Punjabi (Gurmukhi) and
// Hindi. The English sentence is the key, as in src/chrome/strings.ts. EVERY Punjabi and Hindi entry is a NEW DRAFT and has
// NOT been read by a native speaker (docs/NATIVE-READER-LIST.md). Labels and sentences only: no Gurbani, no person's name.
import type { DraftGroup } from '../shellStrings.ts';

export const READING_GROUPS: DraftGroup[] = [
  {
    where: 'app/sggs.tsx, app/(tabs)/simran.tsx, src/simran/GoalBox.tsx, app/voice.tsx (29 Dec 2026)',
    text: {
      'Shabads by subject': { pa: 'ਵਿਸ਼ੇ ਅਨੁਸਾਰ ਸ਼ਬਦ', hi: 'विषय के अनुसार शबद' },
      'Subject': { pa: 'ਵਿਸ਼ਾ', hi: 'विषय' },
      'Choose a subject': { pa: 'ਵਿਸ਼ਾ ਚੁਣੋ', hi: 'विषय चुनें' },
      'Lines with the word {word}, in the order of the Angs. Press a line to open it.': { pa: '{word} ਸ਼ਬਦ ਵਾਲੀਆਂ ਪੰਗਤੀਆਂ, ਅੰਗਾਂ ਦੀ ਤਰਤੀਬ ਵਿੱਚ। ਖੋਲ੍ਹਣ ਲਈ ਪੰਗਤੀ ਦਬਾਓ।', hi: '{word} शब्द वाली पंक्तियाँ, अंगों के क्रम में। खोलने के लिए पंक्ति दबाएँ।' },
      'This month {month}, in all {all}': { pa: 'ਇਸ ਮਹੀਨੇ {month}, ਕੁੱਲ {all}', hi: 'इस महीने {month}, कुल {all}' },
      'Usual goals': { pa: 'ਆਮ ਟੀਚੇ', hi: 'आम लक्ष्य' },
      'Voice language': { pa: 'ਆਵਾਜ਼ ਦੀ ਭਾਸ਼ਾ', hi: 'आवाज़ की भाषा' },
    },
  },
  {
    where: 'src/Reader.tsx, src/reader/MorePanel.tsx (the reading page: the bar under the text, and what More opens)',
    text: {
      'Text size': { pa: 'ਅੱਖਰਾਂ ਦਾ ਆਕਾਰ', hi: 'अक्षरों का आकार' },
      'More options': { pa: 'ਹੋਰ ਚੋਣਾਂ', hi: 'और विकल्प' },
      'Type a word, or the first letters of the words': { pa: 'ਕੋਈ ਸ਼ਬਦ ਲਿਖੋ, ਜਾਂ ਸ਼ਬਦਾਂ ਦੇ ਪਹਿਲੇ ਅੱਖਰ', hi: 'कोई शब्द लिखें, या शब्दों के पहले अक्षर' },
      'One line at a time is marked, at your reading speed': { pa: 'ਤੁਹਾਡੀ ਪੜ੍ਹਨ ਦੀ ਰਫ਼ਤਾਰ ਨਾਲ ਇੱਕ-ਇੱਕ ਪੰਗਤੀ ਤੇ ਨਿਸ਼ਾਨ ਲੱਗਦਾ ਹੈ', hi: 'आपकी पढ़ने की रफ़्तार से एक-एक पंक्ति पर निशान लगता है' },
      'Read aloud and the words light up as you say them': { pa: 'ਬੋਲ ਕੇ ਪੜ੍ਹੋ, ਬੋਲੇ ਹੋਏ ਸ਼ਬਦ ਰੌਸ਼ਨ ਹੁੰਦੇ ਜਾਂਦੇ ਹਨ', hi: 'बोलकर पढ़ें, बोले हुए शब्द रोशन होते जाते हैं' },
      'You are {n}% of the way through.': { pa: 'ਤੁਸੀਂ {n}% ਤੱਕ ਪਹੁੰਚ ਗਏ ਹੋ।', hi: 'आप {n}% तक पहुँच गए हैं।' },
      'Press and hold a line to copy it.': { pa: 'ਕਿਸੇ ਪੰਗਤੀ ਨੂੰ ਕਾਪੀ ਕਰਨ ਲਈ ਉਸ ਨੂੰ ਦਬਾ ਕੇ ਰੱਖੋ।', hi: 'किसी पंक्ति को कॉपी करने के लिए उसे दबाकर रखें।' },
      'Scrolling speed': { pa: 'ਚੱਲਣ ਦੀ ਰਫ਼ਤਾਰ', hi: 'चलने की रफ़्तार' },
      'Scrolling speed: {value}': { pa: 'ਚੱਲਣ ਦੀ ਰਫ਼ਤਾਰ: {value}', hi: 'चलने की रफ़्तार: {value}' },
      'Words written together, without gaps': { pa: 'ਸ਼ਬਦ ਜੁੜੇ ਹੋਏ, ਬਿਨਾਂ ਵਿੱਥ ਦੇ', hi: 'शब्द जुड़े हुए, बिना जगह के' },
    },
  },
  {
    where: 'app/(tabs)/nitnem.tsx, src/nitnem/PolishRows.tsx, src/nitnem/NextBani.tsx (Nitnem, and the end of a bani)',
    text: {
      'Next: {name}': { pa: 'ਅੱਗੇ: {name}', hi: 'आगे: {name}' },
      '{name}, {n}% read': { pa: '{name}, {n}% ਪੜ੍ਹੀ', hi: '{name}, {n}% पढ़ी' },
      'All read today': { pa: 'ਅੱਜ ਸਭ ਪੜ੍ਹ ਲਈਆਂ', hi: 'आज सब पढ़ लीं' },
      'Read again': { pa: 'ਮੁੜ ਪੜ੍ਹੋ', hi: 'फिर पढ़ें' },
      'Read the next bani': { pa: 'ਅਗਲੀ ਬਾਣੀ ਪੜ੍ਹੋ', hi: 'अगली बाणी पढ़ें' },
      'This is the last bani of this list.': { pa: 'ਇਹ ਇਸ ਸੂਚੀ ਦੀ ਆਖ਼ਰੀ ਬਾਣੀ ਹੈ।', hi: 'यह इस सूची की आख़िरी बाणी है।' },
      'More banis': { pa: 'ਹੋਰ ਬਾਣੀਆਂ', hi: 'और बाणियाँ' },
      'Sukhmani Sahib, Asa di Vaar, Aarti and others': { pa: 'ਸੁਖਮਨੀ ਸਾਹਿਬ, ਆਸਾ ਦੀ ਵਾਰ, ਆਰਤੀ ਅਤੇ ਹੋਰ', hi: 'सुखमनी साहिब, आसा दी वार, आरती और अन्य' },
    },
  },
  {
    where: 'app/sggs.tsx, app/hukamnama.tsx (Guru Granth Sahib by Ang, and the Hukamnama)',
    text: {
      'Index': { pa: 'ਤਤਕਰਾ', hi: 'सूची' },
      'Next: Ang {n}': { pa: 'ਅੱਗੇ: ਅੰਗ {n}', hi: 'आगे: अंग {n}' },
      'Saved Angs': { pa: 'ਸੰਭਾਲੇ ਹੋਏ ਅੰਗ', hi: 'सहेजे हुए अंग' },
      'Tap Save while reading an Ang and you will find it here.': { pa: 'ਅੰਗ ਪੜ੍ਹਦੇ ਸਮੇਂ ‘ਸੰਭਾਲੋ’ ਦਬਾਓ, ਉਹ ਇੱਥੇ ਮਿਲੇਗਾ।', hi: 'अंग पढ़ते समय ‘सहेजें’ दबाएँ, वह यहाँ मिलेगा।' },
    },
  },
  {
    where: 'src/sources/BadLink.tsx, src/structure/components.tsx, src/sggs/Search.tsx, app/saved-page.tsx (Granths, gutkas, search by first letters, saved pages)',
    text: {
      'Saved page': { pa: 'ਸੰਭਾਲਿਆ ਪੰਨਾ', hi: 'सहेजा हुआ पेज' },
      'Open the list': { pa: 'ਸੂਚੀ ਖੋਲ੍ਹੋ', hi: 'सूची खोलें' },
      '{n} bani': { pa: '{n} ਬਾਣੀ', hi: '{n} बाणी' },
      '{n} banis': { pa: '{n} ਬਾਣੀਆਂ', hi: '{n} बाणियाँ' },
      'Type the first letter of each word of a line: ਸਨਕਪ, or snkp.': { pa: 'ਪੰਗਤੀ ਦੇ ਹਰ ਸ਼ਬਦ ਦਾ ਪਹਿਲਾ ਅੱਖਰ ਲਿਖੋ: ਸਨਕਪ, ਜਾਂ snkp।', hi: 'पंक्ति के हर शब्द का पहला अक्षर लिखें: ਸਨਕਪ, या snkp।' },
    },
  },
  {
    where: 'app/voice.tsx (Voice Tutor)',
    text: {
      'Your speaking teacher: it reads your Punjabi and Harmonium lessons aloud, one step at a time, in Hindi or English.': { pa: 'ਤੁਹਾਡਾ ਬੋਲਣ ਵਾਲਾ ਅਧਿਆਪਕ: ਇਹ ਪੰਜਾਬੀ ਅਤੇ ਹਾਰਮੋਨੀਅਮ ਦੇ ਪਾਠ, ਇੱਕ-ਇੱਕ ਕਦਮ ਕਰਕੇ, ਹਿੰਦੀ ਜਾਂ ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ ਬੋਲ ਕੇ ਸੁਣਾਉਂਦਾ ਹੈ।', hi: 'आपका बोलने वाला शिक्षक: यह पंजाबी और हारमोनियम के पाठ, एक-एक कदम करके, हिंदी या अंग्रेज़ी में बोलकर सुनाता है।' },
      'Where it helps you': { pa: 'ਇਹ ਕਿੱਥੇ ਕੰਮ ਆਉਂਦਾ ਹੈ', hi: 'यह कहाँ काम आता है' },
      'Tells you each letter and word lesson': { pa: 'ਹਰ ਅੱਖਰ ਅਤੇ ਸ਼ਬਦ ਦਾ ਪਾਠ ਬੋਲ ਕੇ ਦੱਸਦਾ ਹੈ', hi: 'हर अक्षर और शब्द का पाठ बोलकर बताता है' },
      'Tells you each step, then you play the keys': { pa: 'ਹਰ ਕਦਮ ਦੱਸਦਾ ਹੈ, ਫਿਰ ਤੁਸੀਂ ਸੁਰ ਵਜਾਓ', hi: 'हर कदम बताता है, फिर आप सुर बजाइए' },
      'Punjabi speaking tutor: hear a line, say it, then answer': { pa: 'ਪੰਜਾਬੀ ਬੋਲਣੀ ਸਿੱਖੋ: ਵਾਕ ਸੁਣੋ, ਬੋਲੋ, ਫਿਰ ਜਵਾਬ ਦਿਓ', hi: 'पंजाबी बोलना सीखें: वाक्य सुनिए, बोलिए, फिर जवाब दीजिए' },
      'Turn it on to hear the lessons.': { pa: 'ਪਾਠ ਸੁਣਨ ਲਈ ਇਸ ਨੂੰ ਚਾਲੂ ਕਰੋ।', hi: 'पाठ सुनने के लिए इसे चालू करें।' },
      'Read each step by itself': { pa: 'ਹਰ ਕਦਮ ਆਪਣੇ ਆਪ ਪੜ੍ਹੋ', hi: 'हर कदम अपने आप पढ़ें' },
      'It reads a step, says what to do next, then waits for you.': { pa: 'ਇਹ ਇੱਕ ਕਦਮ ਪੜ੍ਹਦਾ ਹੈ, ਅੱਗੇ ਕੀ ਕਰਨਾ ਹੈ ਦੱਸਦਾ ਹੈ, ਫਿਰ ਤੁਹਾਡੀ ਉਡੀਕ ਕਰਦਾ ਹੈ।', hi: 'यह एक कदम पढ़ता है, आगे क्या करना है बताता है, फिर आपका इंतज़ार करता है।' },
      'For Punjabi, choose Hindi: it is the nearest voice a phone has.': { pa: 'ਪੰਜਾਬੀ ਲਈ ਹਿੰਦੀ ਚੁਣੋ: ਫ਼ੋਨ ਵਿੱਚ ਇਹ ਸਭ ਤੋਂ ਨੇੜੇ ਦੀ ਆਵਾਜ਼ ਹੈ।', hi: 'पंजाबी के लिए हिंदी चुनें: फ़ोन में यह सबसे पास की आवाज़ है।' },
      "It is your phone's own voice. It is free, and nothing is recorded or sent.": { pa: 'ਇਹ ਤੁਹਾਡੇ ਫ਼ੋਨ ਦੀ ਆਪਣੀ ਆਵਾਜ਼ ਹੈ। ਇਹ ਮੁਫ਼ਤ ਹੈ, ਅਤੇ ਕੁਝ ਵੀ ਰਿਕਾਰਡ ਜਾਂ ਭੇਜਿਆ ਨਹੀਂ ਜਾਂਦਾ।', hi: 'यह आपके फ़ोन की अपनी आवाज़ है। यह मुफ़्त है, और कुछ भी रिकॉर्ड या भेजा नहीं जाता।' },
      'It says letter names and Sa Re Ga Ma nearly right, not exactly. For the true sound, press Hear it where a lesson has it.': { pa: 'ਇਹ ਅੱਖਰਾਂ ਦੇ ਨਾਂ ਅਤੇ ਸਾ ਰੇ ਗਾ ਮਾ ਲਗਭਗ ਠੀਕ ਬੋਲਦੀ ਹੈ, ਬਿਲਕੁਲ ਨਹੀਂ। ਸਹੀ ਆਵਾਜ਼ ਲਈ, ਜਿੱਥੇ ਪਾਠ ਵਿੱਚ ਹੋਵੇ, “ਸੁਣੋ” ਦਬਾਓ।', hi: 'यह अक्षरों के नाम और सा रे गा मा लगभग सही बोलती है, बिल्कुल नहीं। सही आवाज़ के लिए, जहाँ पाठ में हो, “सुनें” दबाएँ।' },
    },
  },
  {
    where: 'src/vyakhya/logic.ts, app/vyakhya/index.tsx (Vyakhya)',
    text: {
      'Every bani and every part of Guru Granth Sahib, explained. Choose one to listen or read.': { pa: 'ਹਰ ਬਾਣੀ ਅਤੇ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਦੇ ਹਰ ਹਿੱਸੇ ਦੀ ਵਿਆਖਿਆ। ਸੁਣਨ ਜਾਂ ਪੜ੍ਹਨ ਲਈ ਕੋਈ ਚੁਣੋ।', hi: 'हर बाणी और गुरु ग्रंथ साहिब के हर हिस्से की व्याख्या। सुनने या पढ़ने के लिए कोई चुनें।' },
    },
  },
  {
    where: 'src/amritvela/logic.ts, app/amritvela.tsx (Amritvela Trust)',
    text: {
      'Sukhmani Sahib path and live kirtan from the trust, every day. Watch it here in the app.': { pa: 'ਟਰੱਸਟ ਵੱਲੋਂ ਹਰ ਰੋਜ਼ ਸੁਖਮਨੀ ਸਾਹਿਬ ਦਾ ਪਾਠ ਅਤੇ ਸਿੱਧਾ ਕੀਰਤਨ। ਇੱਥੇ ਐਪ ਵਿੱਚ ਹੀ ਦੇਖੋ।', hi: 'ट्रस्ट की ओर से हर रोज़ सुखमनी साहिब का पाठ और सीधा कीर्तन। यहीं ऐप में देखें।' },
      'Then press play in the picture that opens.': { pa: 'ਫਿਰ ਖੁੱਲ੍ਹੀ ਤਸਵੀਰ ਵਿੱਚ ਚਲਾਉਣ ਵਾਲਾ ਬਟਨ ਦਬਾਓ।', hi: 'फिर खुली तस्वीर में चलाने वाला बटन दबाएँ।' },
      'Opening the video': { pa: 'ਵੀਡੀਓ ਖੁੱਲ੍ਹ ਰਿਹਾ ਹੈ', hi: 'वीडियो खुल रहा है' },
      'One moment, looking whether it is live now.': { pa: 'ਇੱਕ ਪਲ, ਦੇਖ ਰਹੇ ਹਾਂ ਕਿ ਇਹ ਹੁਣ ਸਿੱਧਾ ਚੱਲ ਰਿਹਾ ਹੈ ਜਾਂ ਨਹੀਂ।', hi: 'एक पल, देख रहे हैं कि यह अभी सीधा चल रहा है या नहीं।' },
      'Listen to their kirtan': { pa: 'ਇਨ੍ਹਾਂ ਦਾ ਕੀਰਤਨ ਸੁਣੋ', hi: 'इनका कीर्तन सुनें' },
      'Press Listen, then press play in the picture that opens.': { pa: '‘ਸੁਣੋ’ ਦਬਾਓ, ਫਿਰ ਖੁੱਲ੍ਹੀ ਤਸਵੀਰ ਵਿੱਚ ਚਲਾਉਣ ਵਾਲਾ ਬਟਨ ਦਬਾਓ।', hi: '‘सुनें’ दबाएँ, फिर खुली तस्वीर में चलाने वाला बटन दबाएँ।' },
      'Opening the recordings': { pa: 'ਰਿਕਾਰਡਿੰਗਾਂ ਖੁੱਲ੍ਹ ਰਹੀਆਂ ਹਨ', hi: 'रिकॉर्डिंग खुल रही हैं' },
      'The recordings could not be shown here': { pa: 'ਰਿਕਾਰਡਿੰਗਾਂ ਇੱਥੇ ਨਹੀਂ ਦਿਖਾਈਆਂ ਜਾ ਸਕੀਆਂ', hi: 'रिकॉर्डिंग यहाँ नहीं दिखाई जा सकीं' },
      'Their newest videos': { pa: 'ਇਨ੍ਹਾਂ ਦੇ ਨਵੇਂ ਵੀਡੀਓ', hi: 'इनके नए वीडियो' },
      'Kirtan all day and night': { pa: 'ਦਿਨ ਰਾਤ ਕੀਰਤਨ', hi: 'दिन रात कीर्तन' },
      'Their kirtan recordings': { pa: 'ਇਨ੍ਹਾਂ ਦੇ ਕੀਰਤਨ ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ', hi: 'इनके कीर्तन की रिकॉर्डिंग' },
      'Albums (a short part of each, unless you use Apple Music)': { pa: 'ਐਲਬਮਾਂ (ਜੇ ਤੁਸੀਂ Apple Music ਨਹੀਂ ਵਰਤਦੇ ਤਾਂ ਹਰ ਇੱਕ ਦਾ ਛੋਟਾ ਹਿੱਸਾ)', hi: 'एल्बम (अगर आप Apple Music नहीं इस्तेमाल करते तो हर एक का छोटा हिस्सा)' },
      'Recordings of Bhai Gurpreet Singh (Rinku Veer Ji). Press a name to hear it.': { pa: 'ਭਾਈ ਗੁਰਪ੍ਰੀਤ ਸਿੰਘ (ਰਿੰਕੂ ਵੀਰ ਜੀ) ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ। ਸੁਣਨ ਲਈ ਨਾਂ ਦਬਾਓ।', hi: 'भाई गुरप्रीत सिंह (रिंकू वीर जी) की रिकॉर्डिंग। सुनने के लिए नाम दबाएँ।' },
    },
  },
];
