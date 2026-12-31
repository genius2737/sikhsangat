// "How this works": Home, the bani reader and Radio. Punjabi and Hindi are drafts until a native reader has checked them.
import { guide, s, w } from '../make.ts';

export default [
  guide('home', 'Home', 'home', w(
    'This is the front page. Everything in the app starts here.',
    'ਇਹ ਐਪ ਦਾ ਪਹਿਲਾ ਪੇਜ ਹੈ। ਹਰ ਚੀਜ਼ ਇੱਥੋਂ ਸ਼ੁਰੂ ਹੁੰਦੀ ਹੈ।',
    'यह ऐप का पहला पेज है। हर चीज़ यहीं से शुरू होती है।'), [
    s("Today's Hukamnama", { k: 'button', icon: 'arrow-forward', then: w('The Hukamnama opens', 'ਹੁਕਮਨਾਮਾ ਖੁੱਲ੍ਹਦਾ ਹੈ', 'हुकमनामा खुलता है') }, w(
      'Press the gold button to read and hear today’s Hukamnama from Sri Harmandir Sahib.',
      'ਸ੍ਰੀ ਹਰਿਮੰਦਰ ਸਾਹਿਬ ਤੋਂ ਅੱਜ ਦਾ ਹੁਕਮਨਾਮਾ ਪੜ੍ਹਨ ਅਤੇ ਸੁਣਨ ਲਈ ਸੁਨਹਿਰੀ ਬਟਨ ਦਬਾਓ।',
      'श्री हरिमंदर साहिब से आज का हुकमनामा पढ़ने और सुनने के लिए सुनहरा बटन दबाएँ।'), { at: 'top', on: ['hukamnama'] }),
    s('Continue reading', { k: 'rows', items: ['Continue reading'], icon: 'bookmark', detail: w('Japji Sahib', 'ਜਪੁਜੀ ਸਾਹਿਬ', 'जपुजी साहिब') }, w(
      'The app remembers the bani you were reading. Press here and it opens where you stopped. If none is open, it offers the next one of the day.',
      'ਐਪ ਯਾਦ ਰੱਖਦੀ ਹੈ ਕਿ ਤੁਸੀਂ ਕਿਹੜੀ ਬਾਣੀ ਪੜ੍ਹ ਰਹੇ ਸੀ। ਇੱਥੇ ਦਬਾਓ, ਉਹ ਉੱਥੋਂ ਹੀ ਖੁੱਲ੍ਹੇਗੀ। ਜੇ ਕੋਈ ਅਧੂਰੀ ਨਹੀਂ, ਤਾਂ ਦਿਨ ਦੀ ਅਗਲੀ ਬਾਣੀ ਮਿਲੇਗੀ।',
      'ऐप याद रखता है कि आप कौन-सी बाणी पढ़ रहे थे। यहाँ दबाएँ, वह वहीं से खुलेगी। कोई अधूरी न हो, तो दिन की अगली बाणी मिलेगी।'), { at: 'top', on: ['nitnem'] }),
    s(w('Quick tiles', 'ਛੇਤੀ ਖੁੱਲ੍ਹਣ ਵਾਲੇ ਖਾਨੇ', 'जल्दी खुलने वाले खाने'), { k: 'tiles', items: [['book', 'Nitnem'], ['library', 'Guru Granth Sahib'], ['shield-checkmark', 'Sankat Mochan Shabad'], ['location', 'Gurdwaras'], ['calendar', 'Calendar'], ['chatbubbles', 'Sakhis']] }, w(
      'These tiles open the pages used most. One press is enough.',
      'ਇਹ ਖਾਨੇ ਸਭ ਤੋਂ ਵੱਧ ਵਰਤੇ ਜਾਣ ਵਾਲੇ ਪੇਜ ਖੋਲ੍ਹਦੇ ਹਨ। ਇੱਕ ਵਾਰ ਦਬਾਉਣਾ ਕਾਫ਼ੀ ਹੈ।',
      'ये खाने सबसे ज़्यादा काम आने वाले पेज खोलते हैं। एक बार दबाना काफ़ी है।'), { at: 'top' }),
    s(w('Next up', 'ਅੱਗੇ', 'आगे'), { k: 'rows', items: [w('Next up', 'ਅੱਗੇ', 'आगे')], icon: 'calendar', detail: w('The next Gurpurab', 'ਅਗਲਾ ਗੁਰਪੁਰਬ', 'अगला गुरपुरब') }, w(
      'The next Gurpurab or special day, with its date. Press it to open the calendar.',
      'ਅਗਲਾ ਗੁਰਪੁਰਬ ਜਾਂ ਖ਼ਾਸ ਦਿਨ, ਤਾਰੀਖ਼ ਨਾਲ। ਕੈਲੰਡਰ ਖੋਲ੍ਹਣ ਲਈ ਇਸਨੂੰ ਦਬਾਓ।',
      'अगला गुरपुरब या ख़ास दिन, तारीख़ के साथ। कैलेंडर खोलने के लिए इसे दबाएँ।'), { at: 'middle', on: ['home_today', 'calendar'] }),
    s(w('Amritvela routine', 'ਅੰਮ੍ਰਿਤ ਵੇਲੇ ਦਾ ਨੇਮ', 'अमृत वेले का नियम'), { k: 'button', label: 'Start', icon: 'arrow-forward' }, w(
      'In the morning this card stands on Home. Press Start and your morning banis open one after another. The button under it lets you choose them.',
      'ਸਵੇਰ ਵੇਲੇ ਇਹ ਕਾਰਡ ਇਸ ਪੇਜ ’ਤੇ ਹੁੰਦਾ ਹੈ। ਸ਼ੁਰੂ ਦਬਾਓ, ਸਵੇਰ ਦੀਆਂ ਬਾਣੀਆਂ ਇੱਕ ਤੋਂ ਬਾਅਦ ਇੱਕ ਖੁੱਲ੍ਹਣਗੀਆਂ। ਬਾਣੀਆਂ ਤੁਸੀਂ ਆਪ ਵੀ ਚੁਣ ਸਕਦੇ ਹੋ।',
      'सुबह के समय यह कार्ड इस पेज पर रहता है। शुरू दबाएँ, सुबह की बाणियाँ एक के बाद एक खुलेंगी। बाणियाँ आप ख़ुद भी चुन सकते हैं।'), { at: 'middle', on: ['amritvela_routine', 'nitnem'] }),
    s('Live kirtan', { k: 'rows', items: ['Radio', 'Amritvela Trust'], icon: 'radio' }, w(
      'Live kirtan is one press away: Radio, or Amritvela Trust to watch.',
      'ਲਾਈਵ ਕੀਰਤਨ ਇੱਕ ਵਾਰ ਦਬਾਉਣ ’ਤੇ: ਸੁਣਨ ਲਈ ਰੇਡੀਓ, ਵੇਖਣ ਲਈ ਅੰਮ੍ਰਿਤ ਵੇਲਾ ਟਰੱਸਟ।',
      'लाइव कीर्तन एक बार दबाने पर: सुनने के लिए रेडियो, देखने के लिए अमृतवेला ट्रस्ट।'), { at: 'middle', on: ['home_live_kirtan'] }),
    s('Search', { k: 'icon', icon: 'search', bar: 'Home' }, w(
      'Looking for something? Press Search at the top and type its name in Punjabi, Hindi or English.',
      'ਕੁਝ ਲੱਭ ਰਹੇ ਹੋ? ਉੱਪਰ ਖੋਜ ਦਬਾਓ ਅਤੇ ਨਾਂ ਪੰਜਾਬੀ, ਹਿੰਦੀ ਜਾਂ ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ ਲਿਖੋ।',
      'कुछ ढूँढ रहे हैं? ऊपर खोज दबाएँ और नाम पंजाबी, हिंदी या अंग्रेज़ी में लिखें।'), { at: 'bar', on: ['search'] }),
    s('Settings', { k: 'icon', icon: 'settings', bar: 'Home' }, w(
      'The wheel is at the top of every page. It changes the language, the size of the letters, dark mode and your reminders.',
      'ਇਹ ਪਹੀਆ ਹਰ ਪੇਜ ਦੇ ਉੱਪਰ ਹੈ। ਇਹ ਭਾਸ਼ਾ, ਅੱਖਰਾਂ ਦਾ ਸਾਈਜ਼, ਡਾਰਕ ਮੋਡ ਅਤੇ ਰਿਮਾਈਂਡਰ ਬਦਲਦਾ ਹੈ।',
      'यह पहिया हर पेज के ऊपर है। यह भाषा, अक्षरों का साइज़, डार्क मोड और रिमाइंडर बदलता है।'), { at: 'bar' }),
    s(w('The five buttons at the bottom', 'ਹੇਠਲੇ ਪੰਜ ਬਟਨ', 'नीचे के पाँच बटन'), { k: 'tiles', items: [['home', 'Home'], ['book', 'Nitnem'], ['musical-notes', 'Listen'], ['mala', 'Simran'], ['grid', 'More']], pick: 4 }, w(
      'They are always there. Home brings you back here, and More opens every page of the app.',
      'ਇਹ ਹਮੇਸ਼ਾ ਹੇਠਾਂ ਰਹਿੰਦੇ ਹਨ। “ਮੁੱਖ” ਤੁਹਾਨੂੰ ਇੱਥੇ ਵਾਪਸ ਲਿਆਉਂਦਾ ਹੈ, ਅਤੇ “ਹੋਰ” ਵਿੱਚ ਐਪ ਦਾ ਹਰ ਪੇਜ ਹੈ।',
      'ये हमेशा नीचे रहते हैं। “होम” आपको यहाँ वापस लाता है, और “और” में ऐप का हर पेज है।'), { at: 'foot' }),
  ], ['Hukamnama', 'Nitnem', 'Listen']),

  guide('bani/[id]', w('Reading a bani', 'ਬਾਣੀ ਪੜ੍ਹਨਾ', 'बाणी पढ़ना'), 'book', w(
    'Read the bani here at your own pace. The buttons at the bottom make it easier.',
    'ਇੱਥੇ ਬਾਣੀ ਆਪਣੀ ਸਪੀਡ ਨਾਲ ਪੜ੍ਹੋ। ਹੇਠਲੇ ਬਟਨ ਪੜ੍ਹਨਾ ਸੌਖਾ ਕਰਦੇ ਹਨ।',
    'यहाँ बाणी अपनी स्पीड से पढ़ें। नीचे के बटन पढ़ना आसान करते हैं।'), [
    s(w('Listen along', 'ਨਾਲ ਸੁਣੋ', 'साथ में सुनें'), { k: 'player', title: w('Listen along', 'ਨਾਲ ਸੁਣੋ', 'साथ में सुनें') }, w(
      'Press the round play button to hear the paath while you read. The small arrow beside it opens the whole player, with volume and speed.',
      'ਪੜ੍ਹਦੇ ਹੋਏ ਪਾਠ ਸੁਣਨ ਲਈ ਗੋਲ ਬਟਨ ਦਬਾਓ। ਨਾਲ ਵਾਲਾ ਛੋਟਾ ਤੀਰ ਪੂਰਾ ਪਲੇਅਰ ਖੋਲ੍ਹਦਾ ਹੈ, ਜਿਸ ਵਿੱਚ ਆਵਾਜ਼ ਅਤੇ ਸਪੀਡ ਹੈ।',
      'पढ़ते हुए पाठ सुनने के लिए गोल बटन दबाएँ। पास का छोटा तीर पूरा प्लेयर खोलता है, जिसमें आवाज़ और स्पीड है।'), { at: 'foot' }),
    s(w('Text size', 'ਸਾਈਜ਼', 'साइज़'), { k: 'reading', does: 'bigger', by: 'text' }, w(
      'Press the T, then A+ for bigger letters or A− for smaller ones. The app keeps your choice.',
      'T ਦਬਾਓ, ਫਿਰ ਵੱਡੇ ਅੱਖਰਾਂ ਲਈ A+ ਜਾਂ ਛੋਟਿਆਂ ਲਈ A−। ਐਪ ਤੁਹਾਡੀ ਪਸੰਦ ਯਾਦ ਰੱਖਦੀ ਹੈ।',
      'T दबाएँ, फिर बड़े अक्षरों के लिए A+ या छोटे के लिए A−। ऐप आपकी पसंद याद रखता है।'), { at: 'foot' }),
    s(w('Meaning language', 'ਅਰਥ ਦੀ ਭਾਸ਼ਾ', 'अर्थ की भाषा'), { k: 'reading', does: 'meaning' }, w(
      'Press Punjabi, Hindi or English for the meaning under each line: one, two or all three. Letters, above them, changes the letters of the Gurbani.',
      'ਹਰ ਪੰਗਤੀ ਹੇਠਾਂ ਅਰਥ ਲਈ ਪੰਜਾਬੀ, ਹਿੰਦੀ ਜਾਂ ਅੰਗਰੇਜ਼ੀ ਦਬਾਓ: ਇੱਕ, ਦੋ ਜਾਂ ਤਿੰਨੇ। ਉੱਪਰਲਾ “ਅੱਖਰ” ਬਟਨ ਗੁਰਬਾਣੀ ਦੇ ਅੱਖਰ ਬਦਲਦਾ ਹੈ।',
      'हर लाइन के नीचे अर्थ के लिए पंजाबी, हिंदी या अंग्रेज़ी दबाएँ: एक, दो या तीनों। ऊपर का “अक्षर” बटन गुरबाणी के अक्षर बदलता है।'), { at: 'top' }),
    s(w('Larivaar', 'ਲੜੀਵਾਰ', 'लड़ीवार'), { k: 'reading', does: 'join', by: 'text' }, w(
      'Under T: the words are written joined together, without gaps, as in the old hand-written birs.',
      'T ਹੇਠਾਂ: ਸ਼ਬਦ ਬਿਨਾਂ ਥਾਂ ਛੱਡੇ, ਜੁੜੇ ਹੋਏ ਲਿਖੇ ਜਾਂਦੇ ਹਨ, ਜਿਵੇਂ ਹੱਥ ਨਾਲ ਲਿਖੀਆਂ ਪੁਰਾਣੀਆਂ ਬੀੜਾਂ ਵਿੱਚ।',
      'T के नीचे: शब्द बिना जगह छोड़े, जुड़े हुए लिखे जाते हैं, जैसे हाथ से लिखी पुरानी बीड़ों में।'), { at: 'foot' }),
    s(w('Sections', 'ਭਾਗ', 'भाग'), { k: 'reading', does: 'jump', by: 'list', then: w('You are at that part', 'ਤੁਸੀਂ ਉਸ ਭਾਗ ’ਤੇ ਹੋ', 'आप उस भाग पर हैं') }, w(
      'A list of all the parts opens at the side. Press one to go straight to it, or type its number.',
      'ਪਾਸੇ ਸਾਰੇ ਭਾਗਾਂ ਦੀ ਲਿਸਟ ਖੁੱਲ੍ਹਦੀ ਹੈ। ਕਿਸੇ ਨੂੰ ਦਬਾ ਕੇ ਸਿੱਧਾ ਉੱਥੇ ਜਾਓ, ਜਾਂ ਉਸਦਾ ਨੰਬਰ ਲਿਖੋ।',
      'किनारे पर सारे भागों की लिस्ट खुलती है। किसी को दबाकर सीधे वहाँ जाएँ, या उसका नंबर लिखें।'), { at: 'foot', on: ['path_side_pane'] }),
    s(w('Auto-scroll', 'ਸਕ੍ਰੋਲ', 'स्क्रोल'), { k: 'reading', does: 'scroll', by: 'arrow-down' }, w(
      'The page moves up by itself, so your hands stay free. Choose slow or fast above the buttons, and press again to stop.',
      'ਪੇਜ ਆਪੇ ਉੱਪਰ ਚੱਲਦਾ ਹੈ, ਹੱਥ ਖਾਲੀ ਰਹਿੰਦੇ ਹਨ। ਬਟਨਾਂ ਦੇ ਉੱਪਰ ਹੌਲੀ ਜਾਂ ਤੇਜ਼ ਚੁਣੋ, ਅਤੇ ਰੋਕਣ ਲਈ ਫਿਰ ਦਬਾਓ।',
      'पेज अपने आप ऊपर चलता है, हाथ ख़ाली रहते हैं। बटनों के ऊपर धीमा या तेज़ चुनें, और रोकने के लिए फिर दबाएँ।'), { at: 'foot' }),
    s(w('Save', 'ਸੇਵ ਕਰੋ', 'सहेजें'), { k: 'icon', icon: 'heart-outline', after: 'heart', then: w('The bani is saved', 'ਬਾਣੀ ਸੇਵ ਕੀਤੀ ਗਈ', 'बाणी सेव की गई') }, w(
      'Press the heart to keep this bani. You find it again under More, Saved.',
      'ਇਹ ਬਾਣੀ ਸੇਵ ਕਰਨ ਲਈ ਦਿਲ ਦਬਾਓ। ਇਹ “ਹੋਰ” ਪੇਜ ’ਤੇ “ਸੰਭਾਲੇ ਹੋਏ” ਵਿੱਚ ਮਿਲੇਗੀ।',
      'यह बाणी सेव करने के लिए दिल दबाएँ। यह “और” पेज पर “सहेजे गए” में मिलेगी।'), { at: 'foot' }),
    s('Find in this text', { k: 'search', typed: 'ਸਤਿ', found: [w('A line with this word', 'ਇਸ ਸ਼ਬਦ ਵਾਲੀ ਪੰਗਤੀ', 'इस शब्द वाली लाइन'), w('Another line', 'ਇੱਕ ਹੋਰ ਪੰਗਤੀ', 'एक और पंक्ति')] }, w(
      'Under More. Type a word, or the first letters of the words, and press a line to go to it.',
      '“ਹੋਰ” ਹੇਠਾਂ। ਕੋਈ ਸ਼ਬਦ, ਜਾਂ ਸ਼ਬਦਾਂ ਦੇ ਪਹਿਲੇ ਅੱਖਰ ਲਿਖੋ, ਅਤੇ ਪੰਗਤੀ ਦਬਾ ਕੇ ਉੱਥੇ ਜਾਓ।',
      '“और” के नीचे। कोई शब्द, या शब्दों के पहले अक्षर लिखें, और लाइन दबाकर वहाँ जाएँ।'), { at: 'foot', on: ['reader_find'] }),
    s(w('Follow along', 'ਨਾਲ ਪੜ੍ਹੋ', 'साथ पढ़ें'), { k: 'reading', does: 'follow', by: 'footsteps' }, w(
      'Under More. One line at a time is marked at your reading speed, so you never lose your place.',
      '“ਹੋਰ” ਹੇਠਾਂ। ਤੁਹਾਡੀ ਸਪੀਡ ਨਾਲ ਇੱਕ-ਇੱਕ ਪੰਗਤੀ ਉੱਤੇ ਨਿਸ਼ਾਨ ਚੱਲਦਾ ਹੈ, ਥਾਂ ਕਦੇ ਨਹੀਂ ਗੁਆਚਦੀ।',
      '“और” के नीचे। आपकी स्पीड से एक-एक लाइन पर निशान चलता है, जगह कभी नहीं खोती।'), { at: 'foot' }),
    s('Vyakhya', { k: 'pills', items: ['Paath only', 'Paath with vyakhya'], pick: 1 }, w(
      'Above the text. Press Vyakhya, then Paath with vyakhya, and the recordings and writings that explain this text open there.',
      'ਪਾਠ ਦੇ ਉੱਪਰ। “ਵਿਆਖਿਆ” ਦਬਾਓ, ਫਿਰ “ਪਾਠ ਨਾਲ ਵਿਆਖਿਆ”। ਇਸ ਪਾਠ ਨੂੰ ਸਮਝਾਉਣ ਵਾਲੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਅਤੇ ਲਿਖਤਾਂ ਉੱਥੇ ਖੁੱਲ੍ਹਦੀਆਂ ਹਨ।',
      'पाठ के ऊपर। “व्याख्या” दबाएँ, फिर “पाठ के साथ व्याख्या”। इस पाठ को समझाने वाली रिकॉर्डिंग और लेख वहीं खुलते हैं।'), { at: 'top', on: ['vyakhya'] }),
    s(w('Copy a line', 'ਪੰਗਤੀ ਕਾਪੀ ਕਰੋ', 'लाइन कॉपी करें'), { k: 'reading', does: 'mark', then: w('The line is copied', 'ਪੰਗਤੀ ਕਾਪੀ ਹੋ ਗਈ', 'पंक्ति कॉपी हो गई') }, w(
      'Press a line and keep your finger on it. It is copied, ready to send to someone.',
      'ਪੰਗਤੀ ਦਬਾ ਕੇ ਉਂਗਲ ਰੱਖੀ ਰੱਖੋ। ਉਹ ਕਾਪੀ ਹੋ ਜਾਂਦੀ ਹੈ, ਕਿਸੇ ਨੂੰ ਭੇਜਣ ਲਈ ਤਿਆਰ।',
      'लाइन दबाकर उँगली रखे रहें। वह कॉपी हो जाती है, किसी को भेजने के लिए तैयार।'), { at: 'middle' }),
    s('Make a picture', { k: 'button', icon: 'image', tone: 'ghost' }, w(
      'Under More, for a picture of the line at the top of the screen. Or keep your finger on a line, then press Make a picture. You can choose other lines there.',
      '“ਹੋਰ” ਹੇਠਾਂ: ਸਕਰੀਨ ਦੀ ਸਭ ਤੋਂ ਉੱਪਰਲੀ ਪੰਗਤੀ ਦੀ ਤਸਵੀਰ। ਜਾਂ ਕਿਸੇ ਪੰਗਤੀ ’ਤੇ ਉਂਗਲ ਰੱਖੀ ਰੱਖੋ, ਫਿਰ “ਤਸਵੀਰ ਬਣਾਓ” ਦਬਾਓ। ਉੱਥੇ ਹੋਰ ਪੰਗਤੀਆਂ ਵੀ ਚੁਣ ਸਕਦੇ ਹੋ।',
      '“और” के नीचे: स्क्रीन की सबसे ऊपर वाली पंक्ति की तस्वीर। या किसी पंक्ति पर उँगली रखे रहें, फिर “तस्वीर बनाएँ” दबाएँ। वहाँ और पंक्तियाँ भी चुन सकते हैं।'), { at: 'foot', on: ['status_cards'] }),
  ]),

  guide('radio', 'Radio', 'radio', w(
    'Live kirtan and katha, day and night. It goes on playing while you use other pages.',
    'ਲਾਈਵ ਕੀਰਤਨ ਅਤੇ ਕਥਾ, ਦਿਨ ਰਾਤ। ਹੋਰ ਪੇਜ ਵਰਤਦੇ ਹੋਏ ਵੀ ਇਹ ਚੱਲਦਾ ਰਹਿੰਦਾ ਹੈ।',
    'लाइव कीर्तन और कथा, दिन-रात। दूसरे पेज खोलने पर भी यह चलता रहता है।'), [
    s('Listen live', { k: 'button', icon: 'play', then: w('Kirtan from Amritsar plays', 'ਅੰਮ੍ਰਿਤਸਰ ਤੋਂ ਕੀਰਤਨ ਚੱਲਦਾ ਹੈ', 'अमृतसर से कीर्तन चलता है') }, w(
      'One press plays live kirtan straight from Sri Harmandir Sahib.',
      'ਇੱਕ ਵਾਰ ਦਬਾਉਣ ’ਤੇ ਸ੍ਰੀ ਹਰਿਮੰਦਰ ਸਾਹਿਬ ਤੋਂ ਲਾਈਵ ਕੀਰਤਨ ਚੱਲਦਾ ਹੈ।',
      'एक बार दबाने पर श्री हरिमंदर साहिब से लाइव कीर्तन चलता है।'), { at: 'top' }),
    s(w('Radio stations', 'ਰੇਡੀਓ ਸਟੇਸ਼ਨ', 'रेडियो स्टेशन'), { k: 'rows', items: ['SGPC Live Kirtan', 'All Gurbani Styles', 'Harman Radio'], right: 'play', pick: 1 }, w(
      'Press a station to play it. Press the same station again to pause.',
      'ਕਿਸੇ ਸਟੇਸ਼ਨ ਨੂੰ ਚਲਾਉਣ ਲਈ ਦਬਾਓ। ਰੋਕਣ ਲਈ ਉਸੇ ਨੂੰ ਫਿਰ ਦਬਾਓ।',
      'किसी स्टेशन को चलाने के लिए दबाएँ। रोकने के लिए उसी को फिर दबाएँ।'), { at: 'middle' }),
    s(w('Choose the kind', 'ਕਿਸਮ ਚੁਣੋ', 'टाइप चुनें'), { k: 'pills', items: ['All', 'Kirtan', 'Katha', 'Simran'], pick: 2 }, w(
      'Press Kirtan, Katha or Simran to see only those stations. All shows every one again.',
      'ਸਿਰਫ਼ ਉਹੀ ਸਟੇਸ਼ਨ ਵੇਖਣ ਲਈ ਕੀਰਤਨ, ਕਥਾ ਜਾਂ ਸਿਮਰਨ ਦਬਾਓ। “ਸਭ” ਦਬਾਉਣ ’ਤੇ ਫਿਰ ਸਭ ਦਿਸਦੇ ਹਨ।',
      'सिर्फ़ वही स्टेशन देखने के लिए कीर्तन, कथा या सिमरन दबाएँ। “सभी” दबाने पर फिर सब दिखते हैं।'), { at: 'top', on: ['radio_regions'] }),
    s(w('Find a station', 'ਸਟੇਸ਼ਨ ਲੱਭੋ', 'स्टेशन खोजें'), { k: 'search', typed: 'Simran', found: ['Simran'] }, w(
      'Type a name in the box and only the stations with that name stay.',
      'ਡੱਬੇ ਵਿੱਚ ਨਾਂ ਲਿਖੋ, ਸਿਰਫ਼ ਉਸ ਨਾਂ ਵਾਲੇ ਸਟੇਸ਼ਨ ਰਹਿਣਗੇ।',
      'डिब्बे में नाम लिखें, सिर्फ़ उस नाम वाले स्टेशन रहेंगे।'), { at: 'top', on: ['search_scopes'] }),
    s('Save', { k: 'icon', icon: 'heart-outline', after: 'heart' }, w(
      'Press the heart beside a station to keep it among your saved things.',
      'ਸਟੇਸ਼ਨ ਨਾਲ ਵਾਲਾ ਦਿਲ ਦਬਾਓ, ਉਹ ਤੁਹਾਡੀਆਂ ਸੇਵ ਕੀਤੀਆਂ ਚੀਜ਼ਾਂ ਵਿੱਚ ਰਹੇਗਾ।',
      'स्टेशन के पास का दिल दबाएँ, वह आपकी सेव की हुई चीज़ों में रहेगा।'), { at: 'middle' }),
    s('Sound', { k: 'dropdown', label: 'Sound', items: ['Best sound', 'Uses the least internet'] }, w(
      'Some stations have more than one sound. Choose a lighter one when your internet is slow, to use less data.',
      'ਕੁਝ ਸਟੇਸ਼ਨਾਂ ਦੀ ਆਵਾਜ਼ ਇੱਕ ਤੋਂ ਵੱਧ ਤਰ੍ਹਾਂ ਦੀ ਹੈ। ਇੰਟਰਨੈੱਟ ਹੌਲੀ ਹੋਵੇ ਤਾਂ ਹਲਕੀ ਚੁਣੋ, ਡਾਟਾ ਘੱਟ ਲੱਗੇਗਾ।',
      'कुछ स्टेशनों की आवाज़ एक से ज़्यादा तरह की है। इंटरनेट धीमा हो तो हल्की चुनें, डेटा कम लगेगा।'), { at: 'middle' }),
    s(w('It goes on playing', 'ਇਹ ਚੱਲਦਾ ਰਹਿੰਦਾ ਹੈ', 'यह चलता रहता है'), { k: 'player', title: 'Radio' }, w(
      'While it plays, a small bar stays at the bottom of every page. Press it there to pause, or to open the whole player.',
      'ਚੱਲਦੇ ਸਮੇਂ ਹਰ ਪੇਜ ਦੇ ਹੇਠਾਂ ਇੱਕ ਛੋਟੀ ਪੱਟੀ ਰਹਿੰਦੀ ਹੈ। ਰੋਕਣ ਲਈ, ਜਾਂ ਪੂਰਾ ਪਲੇਅਰ ਖੋਲ੍ਹਣ ਲਈ ਉਸਨੂੰ ਦਬਾਓ।',
      'चलते समय हर पेज के नीचे एक छोटी पट्टी रहती है। रोकने के लिए, या पूरा प्लेयर खोलने के लिए उसे दबाएँ।'), { at: 'foot' }),
  ], ['Kirtan', 'Katha', 'Simran']),
];
