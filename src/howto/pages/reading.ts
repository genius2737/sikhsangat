// "How this works": Nitnem, Hukamnama, Gutkas, Sri Guru Granth Sahib Ji, Granths and Vyakhya. Punjabi and Hindi are drafts until a
// native reader has checked them.
import { guide, s, w, type Slide, type When } from '../make.ts';

// Names of banis and granths, as the app writes them (src/search/banis.json, backend/structure.js).
const JAPJI = w('Japji Sahib', 'ਜਪੁਜੀ ਸਾਹਿਬ', 'जपुजी साहिब');
const JAAP = w('Jaap Sahib', 'ਜਾਪੁ ਸਾਹਿਬ', 'जापु साहिब');
const ANAND = w('Anand Sahib', 'ਅਨੰਦੁ ਸਾਹਿਬ', 'अनंदु साहिब');
const REHRAS = w('Rehras Sahib', 'ਰਹਰਾਸਿ ਸਾਹਿਬ', 'रहरासि साहिब');
const SOHILA = w('Kirtan Sohila', 'ਸੋਹਿਲਾ ਸਾਹਿਬ', 'सोहिला साहिब');
const SUKHMANI = w('Sukhmani Sahib', 'ਸੁਖਮਨੀ ਸਾਹਿਬ', 'सुखमनी साहिब');
const AARTI = w('Aarti', 'ਆਰਤੀ', 'आरती');
const SGGS = w('Sri Guru Granth Sahib Ji', 'ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ', 'श्री गुरु ग्रंथ साहिब जी');
const DASAM = w('Dasam Bani', 'ਦਸਮ ਬਾਣੀ', 'दसम बाणी');
const GURDAS = w('Bhai Gurdas Ji Vaaran', 'ਭਾਈ ਗੁਰਦਾਸ ਜੀ ਵਾਰਾਂ', 'भाई गुरदास जी वारां');
const KEERTAN = w('Amrit Keertan', 'ਅੰਮ੍ਰਿਤ ਕੀਰਤਨ', 'अमृत कीर्तन');
const SIDH = w('Sidh Gosht', 'ਸਿਧ ਗੋਸਟਿ', 'सिध गोसटि');
const FULL = w('Read the full shabad', 'ਪੂਰਾ ਸ਼ਬਦ ਪੜ੍ਹੋ', 'पूरा शबद पढ़ें');
const SHABAD = w('A shabad', 'ਇੱਕ ਸ਼ਬਦ', 'एक शबद'), SHABAD2 = w('Another shabad', 'ਇੱਕ ਹੋਰ ਸ਼ਬਦ', 'एक और शबद');
const LINE = w('A line with this word', 'ਇਸ ਸ਼ਬਦ ਵਾਲੀ ਪੰਗਤੀ', 'इस शब्द वाली लाइन'), LINE2 = w('Another line', 'ਇੱਕ ਹੋਰ ਪੰਗਤੀ', 'एक और पंक्ति');
const LETTERS = w('Meaning language', 'ਅਰਥ ਦੀ ਭਾਸ਼ਾ', 'अर्थ की भाषा');
const ang = (n: number) => w(`Ang ${n}`, `ਅੰਗ ${n}`, `अंग ${n}`);
const min = (n: number) => w(`${n} min`, `${n} ਮਿੰਟ`, `${n} मिनट`);
const LANGUAGES = [w('English', 'ਅੰਗਰੇਜ਼ੀ', 'अंग्रेज़ी'), w('Punjabi', 'ਪੰਜਾਬੀ', 'पंजाबी'), w('Hindi', 'ਹਿੰਦੀ', 'हिंदी')];

// Every page with a Gurbani text has the same reader (src/Reader.tsx), so its buttons are told the same way on each.
const letters = (): Slide => s(LETTERS, { k: 'reading', does: 'meaning' }, w(
  'Press Punjabi, Hindi or English for the meaning under each line: one, two or all three. Letters, above them, changes the letters of the Gurbani.',
  'ਹਰ ਪੰਗਤੀ ਹੇਠਾਂ ਅਰਥ ਲਈ ਪੰਜਾਬੀ, ਹਿੰਦੀ ਜਾਂ ਅੰਗਰੇਜ਼ੀ ਦਬਾਓ: ਇੱਕ, ਦੋ ਜਾਂ ਤਿੰਨੇ। ਉੱਪਰਲਾ “ਅੱਖਰ” ਬਟਨ ਗੁਰਬਾਣੀ ਦੇ ਅੱਖਰ ਬਦਲਦਾ ਹੈ।',
  'हर लाइन के नीचे अर्थ के लिए पंजाबी, हिंदी या अंग्रेज़ी दबाएँ: एक, दो या तीनों। ऊपर का “अक्षर” बटन गुरबाणी के अक्षर बदलता है।'), { at: 'top' });
const size = (): Slide => s(w('Text size', 'ਸਾਈਜ਼', 'साइज़'), { k: 'reading', does: 'bigger', by: 'text' }, w(
  'Press the T, then A+ for bigger letters or A− for smaller ones. Larivaar, the words joined without gaps, is there too.',
  'T ਦਬਾਓ, ਫਿਰ ਵੱਡੇ ਅੱਖਰਾਂ ਲਈ A+ ਜਾਂ ਛੋਟਿਆਂ ਲਈ A−। ਲੜੀਵਾਰ, ਯਾਨੀ ਬਿਨਾਂ ਥਾਂ ਛੱਡੇ ਜੁੜੇ ਸ਼ਬਦ, ਵੀ ਉੱਥੇ ਹੀ ਹੈ।',
  'T दबाएँ, फिर बड़े अक्षरों के लिए A+ या छोटे के लिए A−। लड़ीवार, यानी बिना जगह छोड़े जुड़े शब्द, भी वहीं है।'), { at: 'foot' });
const scroll = (): Slide => s(w('Auto-scroll', 'ਸਕ੍ਰੋਲ', 'स्क्रोल'), { k: 'reading', does: 'scroll', by: 'arrow-down' }, w(
  'The text moves up by itself while you read. Choose slow or fast above the buttons, and press again to stop.',
  'ਤੁਸੀਂ ਪੜ੍ਹਦੇ ਰਹੋ, ਪਾਠ ਆਪੇ ਉੱਪਰ ਚੱਲਦਾ ਹੈ। ਬਟਨਾਂ ਦੇ ਉੱਪਰ ਹੌਲੀ ਜਾਂ ਤੇਜ਼ ਚੁਣੋ, ਅਤੇ ਰੋਕਣ ਲਈ ਫਿਰ ਦਬਾਓ।',
  'आप पढ़ते रहें, पाठ अपने आप ऊपर चलता है। बटनों के ऊपर धीमा या तेज़ चुनें, और रोकने के लिए फिर दबाएँ।'), { at: 'foot' });
const save = (): Slide => s(w('Save', 'ਸੇਵ ਕਰੋ', 'सहेजें'), { k: 'icon', icon: 'heart-outline', after: 'heart' }, w(
  'Press the heart to keep this text. You find it again under More, Saved.',
  'ਇਹ ਪਾਠ ਸੇਵ ਕਰਨ ਲਈ ਦਿਲ ਦਬਾਓ। ਇਹ “ਹੋਰ” ਪੇਜ ’ਤੇ “ਸੰਭਾਲੇ ਹੋਏ” ਵਿੱਚ ਮਿਲੇਗਾ।',
  'यह पाठ सेव करने के लिए दिल दबाएँ। यह “और” पेज पर “सहेजे गए” में मिलेगा।'), { at: 'foot' });
const find = (): Slide => s('Find in this text', { k: 'search', typed: 'ਨਾਮ', found: [LINE, LINE2] }, w(
  'Under More, at the bottom. Type a word, or the first letters of the words, and press a line to go to it.',
  'ਹੇਠਾਂ “ਹੋਰ” ਵਿੱਚ। ਕੋਈ ਸ਼ਬਦ, ਜਾਂ ਸ਼ਬਦਾਂ ਦੇ ਪਹਿਲੇ ਅੱਖਰ ਲਿਖੋ, ਅਤੇ ਪੰਗਤੀ ਦਬਾ ਕੇ ਉੱਥੇ ਜਾਓ।',
  'नीचे “और” में। कोई शब्द, या शब्दों के पहले अक्षर लिखें, और लाइन दबाकर वहाँ जाएँ।'), { at: 'foot', on: ['reader_find'] });
const follow = (): Slide => s(w('Follow along', 'ਨਾਲ ਪੜ੍ਹੋ', 'साथ पढ़ें'), { k: 'reading', does: 'follow', by: 'footsteps' }, w(
  'Under More, at the bottom. One line at a time is marked at your reading speed, so you keep your place.',
  'ਹੇਠਾਂ “ਹੋਰ” ਵਿੱਚ। ਤੁਹਾਡੀ ਪੜ੍ਹਨ ਦੀ ਸਪੀਡ ਨਾਲ ਇੱਕ-ਇੱਕ ਪੰਗਤੀ ’ਤੇ ਨਿਸ਼ਾਨ ਚੱਲਦਾ ਹੈ, ਤਾਂ ਜੋ ਥਾਂ ਨਾ ਗੁਆਚੇ।',
  'नीचे “और” में। आपके पढ़ने की स्पीड से एक-एक लाइन पर निशान चलता है, ताकि जगह न खोए।'), { at: 'foot' });
const copy = (): Slide => s(w('Copy a line', 'ਪੰਗਤੀ ਕਾਪੀ ਕਰੋ', 'लाइन कॉपी करें'), { k: 'reading', does: 'mark', then: w('The line is copied', 'ਪੰਗਤੀ ਕਾਪੀ ਹੋ ਗਈ', 'पंक्ति कॉपी हो गई') }, w(
  'Press a line and keep your finger on it. It is copied, ready to send to someone.',
  'ਪੰਗਤੀ ਦਬਾ ਕੇ ਉਂਗਲ ਰੱਖੀ ਰੱਖੋ। ਉਹ ਕਾਪੀ ਹੋ ਜਾਂਦੀ ਹੈ, ਕਿਸੇ ਨੂੰ ਭੇਜਣ ਲਈ ਤਿਆਰ।',
  'लाइन दबाकर उँगली रखे रहें। वह कॉपी हो जाती है, किसी को भेजने के लिए तैयार।'), { at: 'middle' });
const sections = (): Slide => s(w('Sections', 'ਭਾਗ', 'भाग'), { k: 'reading', does: 'jump', by: 'list', then: w('You are at that part', 'ਤੁਸੀਂ ਉਸ ਭਾਗ ’ਤੇ ਹੋ', 'आप उस भाग पर हैं') }, w(
  'A long bani has this button. Its parts open in a list: press one to go straight to it.',
  'ਲੰਮੀ ਬਾਣੀ ਵਿੱਚ ਇਹ ਬਟਨ ਹੁੰਦਾ ਹੈ। ਉਸਦੇ ਭਾਗਾਂ ਦੀ ਲਿਸਟ ਖੁੱਲ੍ਹਦੀ ਹੈ: ਕਿਸੇ ਨੂੰ ਦਬਾ ਕੇ ਸਿੱਧਾ ਉੱਥੇ ਜਾਓ।',
  'लंबी बाणी में यह बटन होता है। उसके भागों की लिस्ट खुलती है: किसी को दबाकर सीधे वहाँ जाएँ।'), { at: 'foot', on: ['path_side_pane'] });
const vyakhya = (): Slide => s('Vyakhya', { k: 'pills', items: ['Paath only', 'Paath with vyakhya'], pick: 1 }, w(
  'Above the text. Press Vyakhya, then Paath with vyakhya, and the recordings and writings that explain this text open there.',
  'ਪਾਠ ਦੇ ਉੱਪਰ। “ਵਿਆਖਿਆ” ਦਬਾਓ, ਫਿਰ “ਪਾਠ ਨਾਲ ਵਿਆਖਿਆ”। ਇਸ ਪਾਠ ਨੂੰ ਸਮਝਾਉਣ ਵਾਲੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਅਤੇ ਲਿਖਤਾਂ ਉੱਥੇ ਖੁੱਲ੍ਹਦੀਆਂ ਹਨ।',
  'पाठ के ऊपर। “व्याख्या” दबाएँ, फिर “पाठ के साथ व्याख्या”। इस पाठ को समझाने वाली रिकॉर्डिंग और लेख वहीं खुलते हैं।'), { at: 'top', on: ['vyakhya'] });
const player = (): Slide => s(w('The player', 'ਪਲੇਅਰ', 'प्लेयर'), { k: 'player', title: 'Vyakhya', press: 'back' }, w(
  'While katha plays, the player stands at the top. Pause there, go back 10 seconds to hear a part again, or go to the next part.',
  'ਕਥਾ ਚੱਲਦੇ ਸਮੇਂ ਪਲੇਅਰ ਉੱਪਰ ਹੁੰਦਾ ਹੈ। ਉੱਥੇ ਰੋਕੋ, ਕੁਝ ਫਿਰ ਸੁਣਨ ਲਈ 10 ਸਕਿੰਟ ਪਿੱਛੇ ਜਾਓ, ਜਾਂ ਅਗਲੇ ਭਾਗ ’ਤੇ ਜਾਓ।',
  'कथा चलते समय प्लेयर ऊपर रहता है। वहाँ रोकें, कुछ फिर सुनने के लिए 10 सेकंड पीछे जाएँ, या अगले भाग पर जाएँ।'), { at: 'top' });
const heart = (when: When = { at: 'middle' }): Slide => s('Save', { k: 'icon', icon: 'heart-outline', after: 'heart' }, w(
  'Press the heart beside a bani to keep it among your saved things. Press again to take it out.',
  'ਬਾਣੀ ਨਾਲ ਵਾਲਾ ਦਿਲ ਦਬਾਓ, ਉਹ ਤੁਹਾਡੀਆਂ ਸੇਵ ਕੀਤੀਆਂ ਚੀਜ਼ਾਂ ਵਿੱਚ ਰਹੇਗੀ। ਹਟਾਉਣ ਲਈ ਫਿਰ ਦਬਾਓ।',
  'बाणी के पास का दिल दबाएँ, वह आपकी सेव की हुई चीज़ों में रहेगी। हटाने के लिए फिर दबाएँ।'), when);
const plus = (): Slide => s(w('Add to Nitnem', 'ਨਿਤਨੇਮ ਵਿੱਚ ਜੋੜੋ', 'नितनेम में जोड़ें'), { k: 'icon', icon: 'add-circle', after: 'remove-circle', then: w('It is in your Nitnem', 'ਇਹ ਤੁਹਾਡੇ ਨਿਤਨੇਮ ਵਿੱਚ ਹੈ', 'यह आपके नितनेम में है') }, w(
  'Press the plus to add a bani to your Nitnem page, and the minus to take it out. A tick means it is already there.',
  'ਬਾਣੀ ਨੂੰ ਆਪਣੇ ਨਿਤਨੇਮ ਪੇਜ ਵਿੱਚ ਜੋੜਨ ਲਈ ਪਲੱਸ ਦਾ ਨਿਸ਼ਾਨ ਦਬਾਓ, ਹਟਾਉਣ ਲਈ ਮਾਈਨਸ ਦਾ। ਸਹੀ ਦਾ ਨਿਸ਼ਾਨ ਹੋਵੇ ਤਾਂ ਉਹ ਪਹਿਲਾਂ ਹੀ ਉੱਥੇ ਹੈ।',
  'बाणी को अपने नितनेम पेज में जोड़ने के लिए प्लस का निशान दबाएँ, हटाने के लिए माइनस का। सही का निशान हो तो वह पहले से वहाँ है।'), { at: 'middle' });
const pageLanguage = (when: When = { at: 'end' }): Slide => s('Language of this page', { k: 'dropdown', label: 'Language of this page', items: LANGUAGES, pick: 1 }, w(
  'At the end of the page. Choose Punjabi, Hindi or English for the words of this page alone.',
  'ਪੇਜ ਦੇ ਅਖੀਰ ਵਿੱਚ। ਸਿਰਫ਼ ਇਸ ਪੇਜ ਦੇ ਸ਼ਬਦਾਂ ਲਈ ਪੰਜਾਬੀ, ਹਿੰਦੀ ਜਾਂ ਅੰਗਰੇਜ਼ੀ ਚੁਣੋ।',
  'पेज के अंत में। सिर्फ़ इस पेज के शब्दों के लिए पंजाबी, हिंदी या अंग्रेज़ी चुनें।'), when);

export default [
  guide('nitnem', 'Nitnem', 'book', w(
    'The banis of every day, in order: morning, evening and night. The app marks what you have read today.',
    'ਰੋਜ਼ ਦੀਆਂ ਬਾਣੀਆਂ, ਤਰਤੀਬ ਨਾਲ: ਸਵੇਰ, ਸ਼ਾਮ ਅਤੇ ਰਾਤ। ਅੱਜ ਤੁਸੀਂ ਜੋ ਪੜ੍ਹਿਆ, ਐਪ ਉਸ ’ਤੇ ਨਿਸ਼ਾਨ ਲਾਉਂਦੀ ਹੈ।',
    'रोज़ की बाणियाँ, क्रम से: सुबह, शाम और रात। आज आपने जो पढ़ा, ऐप उस पर निशान लगाता है।'), [
    s('Start', { k: 'button', icon: 'arrow-forward', tone: 'accent', then: w('The next bani opens', 'ਅਗਲੀ ਬਾਣੀ ਖੁੱਲ੍ਹਦੀ ਹੈ', 'अगली बाणी खुलती है') }, w(
      'It opens the next bani for this time of the day. If you stopped in the middle, it opens at that place.',
      'ਇਹ ਦਿਨ ਦੇ ਇਸ ਵੇਲੇ ਦੀ ਅਗਲੀ ਬਾਣੀ ਖੋਲ੍ਹਦਾ ਹੈ। ਜੇ ਤੁਸੀਂ ਵਿਚਕਾਰ ਰੁਕੇ ਸੀ, ਤਾਂ ਉਸੇ ਥਾਂ ਤੋਂ ਖੁੱਲ੍ਹਦੀ ਹੈ।',
      'यह दिन के इस समय की अगली बाणी खोलता है। अगर आप बीच में रुके थे, तो वह उसी जगह से खुलती है।'), { at: 'top', on: ['design_polish'] }),
    s(w('Part of the day', 'ਦਿਨ ਦਾ ਵੇਲਾ', 'दिन का समय'), { k: 'pills', items: ['All', 'Morning', 'Evening', 'Night'], pick: 2 }, w(
      'Press Morning, Evening or Night to see only those banis. All shows the whole day again.',
      'ਸਿਰਫ਼ ਉਸ ਵੇਲੇ ਦੀਆਂ ਬਾਣੀਆਂ ਵੇਖਣ ਲਈ “ਸਵੇਰ”, “ਸ਼ਾਮ” ਜਾਂ “ਰਾਤ” ਦਬਾਓ। “ਸਭ” ਫਿਰ ਪੂਰਾ ਦਿਨ ਵਿਖਾਉਂਦਾ ਹੈ।',
      'सिर्फ़ उस समय की बाणियाँ देखने के लिए “सुबह”, “शाम” या “रात” दबाएँ। “सभी” फिर पूरा दिन दिखाता है।'), { at: 'top' }),
    s('My Nitnem recordings', { k: 'button', icon: 'headset', tone: 'ghost' }, w(
      'Press here to choose which recording plays for each bani of your Nitnem.',
      'ਆਪਣੇ ਨਿਤਨੇਮ ਦੀ ਹਰ ਬਾਣੀ ਲਈ ਕਿਹੜੀ ਰਿਕਾਰਡਿੰਗ ਚੱਲੇ, ਇਹ ਚੁਣਨ ਲਈ ਇੱਥੇ ਦਬਾਓ।',
      'अपने नितनेम की हर बाणी के लिए कौन-सी रिकॉर्डिंग चले, यह चुनने के लिए यहाँ दबाएँ।'), { at: 'top', on: ['paath_audio', 'my_nitnem'] }),
    s(w('Open a bani', 'ਬਾਣੀ ਖੋਲ੍ਹੋ', 'बाणी खोलें'), { k: 'rows', items: [JAPJI, JAAP, ANAND], numbers: true, pick: 0 }, w(
      'Press a bani to read it. At its end, one press opens the next one of that time.',
      'ਪੜ੍ਹਨ ਲਈ ਬਾਣੀ ਦਬਾਓ। ਉਸਦੇ ਅਖੀਰ ਵਿੱਚ ਇੱਕ ਵਾਰ ਦਬਾਉਣ ’ਤੇ ਉਸੇ ਵੇਲੇ ਦੀ ਅਗਲੀ ਬਾਣੀ ਖੁੱਲ੍ਹਦੀ ਹੈ।',
      'पढ़ने के लिए बाणी दबाएँ। उसके अंत में एक बार दबाने पर उसी समय की अगली बाणी खुलती है।'), { at: 'middle' }),
    s('Read today', { k: 'rows', items: [JAPJI], icon: 'checkmark-circle', right: 'none', detail: 'Read today' }, w(
      'When you reach the end of a bani, it is marked as read today. A bani you left in the middle shows how far you read.',
      'ਬਾਣੀ ਦੇ ਅਖੀਰ ਤੱਕ ਪਹੁੰਚਣ ’ਤੇ “ਅੱਜ ਪੜ੍ਹੀ” ਦਾ ਨਿਸ਼ਾਨ ਲੱਗਦਾ ਹੈ। ਵਿਚਕਾਰ ਛੱਡੀ ਬਾਣੀ ’ਤੇ ਦਿਸਦਾ ਹੈ ਕਿ ਕਿੰਨੀ ਪੜ੍ਹੀ।',
      'बाणी के अंत तक पहुँचने पर “आज पढ़ी” का निशान लगता है। बीच में छोड़ी बाणी पर दिखता है कि कितनी पढ़ी।'), { at: 'middle' }),
    s('Ardas', { k: 'rows', items: [SOHILA, 'Ardas'], numbers: true, pick: 1 }, w(
      'Ardas stands at the end of each part of the day. Press it to read it.',
      'ਦਿਨ ਦੇ ਹਰ ਵੇਲੇ ਦੇ ਅਖੀਰ ਵਿੱਚ ਅਰਦਾਸ ਹੈ। ਪੜ੍ਹਨ ਲਈ ਉਸਨੂੰ ਦਬਾਓ।',
      'दिन के हर समय के अंत में अरदास है। पढ़ने के लिए उसे दबाएँ।'), { at: 'middle', on: ['nitnem_ardas'] }),
    s(w('Added by you', 'ਤੁਹਾਡੇ ਵੱਲੋਂ ਜੋੜੀਆਂ', 'आपकी जोड़ी हुई'), { k: 'rows', items: [SUKHMANI], icon: 'remove-circle', right: 'heart-outline' }, w(
      'Banis you added yourself stand under the others. Press the minus beside one to take it out.',
      'ਜੋ ਬਾਣੀਆਂ ਤੁਸੀਂ ਆਪ ਜੋੜੀਆਂ, ਉਹ ਬਾਕੀਆਂ ਦੇ ਹੇਠਾਂ ਹਨ। ਹਟਾਉਣ ਲਈ ਨਾਲ ਵਾਲਾ ਮਾਈਨਸ ਦਾ ਨਿਸ਼ਾਨ ਦਬਾਓ।',
      'जो बाणियाँ आपने ख़ुद जोड़ीं, वे बाकी के नीचे हैं। हटाने के लिए पास का माइनस का निशान दबाएँ।'), { at: 'end', on: ['gutkas_pothi', 'sources'] }),
    s('More banis', { k: 'rows', items: ['More banis'], icon: 'book' }, w(
      'Sukhmani Sahib, Asa di Vaar, Aarti and many others are here. You can add any of them to this page.',
      'ਸੁਖਮਨੀ ਸਾਹਿਬ, ਆਸਾ ਦੀ ਵਾਰ, ਆਰਤੀ ਅਤੇ ਹੋਰ ਬਹੁਤ ਬਾਣੀਆਂ ਇੱਥੇ ਹਨ। ਕੋਈ ਵੀ ਬਾਣੀ ਇਸ ਪੇਜ ਵਿੱਚ ਜੋੜ ਸਕਦੇ ਹੋ।',
      'सुखमनी साहिब, आसा दी वार, आरती और बहुत-सी बाणियाँ यहाँ हैं। कोई भी बाणी इस पेज में जोड़ सकते हैं।'), { at: 'end', on: ['gutkas_pothi'] }),
  ], ['Morning', 'Evening', 'Night']),

  guide('hukamnama', "Today's Hukamnama", 'sunny', w(
    'The Hukamnama of Sachkhand Sri Harmandir Sahib, today’s and those of earlier days, with its meaning.',
    'ਸੱਚਖੰਡ ਸ੍ਰੀ ਹਰਿਮੰਦਰ ਸਾਹਿਬ ਦਾ ਹੁਕਮਨਾਮਾ, ਅੱਜ ਦਾ ਅਤੇ ਪਿਛਲੇ ਦਿਨਾਂ ਦਾ, ਅਰਥਾਂ ਸਮੇਤ।',
    'सचखंड श्री हरिमंदर साहिब का हुकमनामा, आज का और पिछले दिनों का, अर्थ के साथ।'), [
    s('Listen', { k: 'button', icon: 'play', tone: 'accent' }, w(
      'When the recording of the day is there, press here to hear it from Sri Harmandir Sahib. Press again to pause.',
      'ਜਦੋਂ ਦਿਨ ਦੀ ਰਿਕਾਰਡਿੰਗ ਆ ਜਾਵੇ, ਸ੍ਰੀ ਹਰਿਮੰਦਰ ਸਾਹਿਬ ਤੋਂ ਹੁਕਮਨਾਮਾ ਸੁਣਨ ਲਈ ਇੱਥੇ ਦਬਾਓ। ਰੋਕਣ ਲਈ ਫਿਰ ਦਬਾਓ।',
      'जब दिन की रिकॉर्डिंग आ जाए, श्री हरिमंदर साहिब से हुकमनामा सुनने के लिए यहाँ दबाएँ। रोकने के लिए फिर दबाएँ।'), { at: 'top', on: ['daily_hukamnama'] }),
    s('Katha', { k: 'button', icon: 'mic', tone: 'ghost' }, w(
      'The katha that explains the Hukamnama. It comes later in the day, and then this button stands beside Listen.',
      'ਹੁਕਮਨਾਮੇ ਨੂੰ ਸਮਝਾਉਂਦੀ ਕਥਾ। ਇਹ ਦਿਨ ਵਿੱਚ ਬਾਅਦ ਵਿੱਚ ਆਉਂਦੀ ਹੈ, ਫਿਰ ਇਹ ਬਟਨ “ਸੁਣੋ” ਦੇ ਨਾਲ ਦਿਸਦਾ ਹੈ।',
      'हुकमनामा समझाने वाली कथा। यह दिन में बाद में आती है, तब यह बटन “सुनें” के पास दिखता है।'), { at: 'top', on: ['daily_hukamnama'] }),
    s(w('The day before', 'ਪਿਛਲਾ ਦਿਨ', 'पिछला दिन'), { k: 'button', icon: 'chevron-back', tone: 'ghost', label: w('29 December', '29 ਦਸੰਬਰ', '29 दिसंबर') }, w(
      'The date with the small arrow opens the Hukamnama of the day before. From there, one press brings you back to today’s.',
      'ਛੋਟੇ ਤੀਰ ਵਾਲੀ ਤਾਰੀਖ਼ ਪਿਛਲੇ ਦਿਨ ਦਾ ਹੁਕਮਨਾਮਾ ਖੋਲ੍ਹਦੀ ਹੈ। ਉੱਥੋਂ ਇੱਕ ਵਾਰ ਦਬਾ ਕੇ ਅੱਜ ਦੇ ਹੁਕਮਨਾਮੇ ’ਤੇ ਮੁੜ ਆਓ।',
      'छोटे तीर वाली तारीख़ पिछले दिन का हुकमनामा खोलती है। वहाँ से एक बार दबाकर आज के हुकमनामे पर लौट आएँ।'), { at: 'top' }),
    letters(),
    s(w('Make a picture', 'ਤਸਵੀਰ ਬਣਾਓ', 'तस्वीर बनाएँ'), { k: 'button', icon: 'image', tone: 'ghost' }, w(
      'Press here for a picture with the closing lines of this Hukamnama. You can choose other lines there, then save or send it.',
      'ਇਸ ਹੁਕਮਨਾਮੇ ਦੀਆਂ ਆਖ਼ਰੀ ਪੰਗਤੀਆਂ ਦੀ ਤਸਵੀਰ ਲਈ ਇੱਥੇ ਦਬਾਓ। ਉੱਥੇ ਹੋਰ ਪੰਗਤੀਆਂ ਵੀ ਚੁਣ ਸਕਦੇ ਹੋ, ਫਿਰ ਸੰਭਾਲੋ ਜਾਂ ਭੇਜੋ।',
      'इस हुकमनामे की आख़िरी लाइनों की तस्वीर के लिए यहाँ दबाएँ। वहाँ दूसरी लाइनें भी चुन सकते हैं, फिर सहेजें या भेजें।'), { at: 'top', on: ['status_cards'] }),
    s('Pangti of the day', { k: 'rows', items: ['Pangti of the day'], icon: 'image' }, w(
      'One line of today’s Hukamnama as a picture. Press here to keep it or send it.',
      'ਅੱਜ ਦੇ ਹੁਕਮਨਾਮੇ ਦੀ ਇੱਕ ਪੰਗਤੀ, ਤਸਵੀਰ ਦੇ ਰੂਪ ਵਿੱਚ। ਸੇਵ ਕਰਨ ਜਾਂ ਭੇਜਣ ਲਈ ਇੱਥੇ ਦਬਾਓ।',
      'आज के हुकमनामे की एक लाइन, तस्वीर के रूप में। रखने या भेजने के लिए यहाँ दबाएँ।'), { at: 'end', on: ['daily_quote'] }),
    s('Hukamnama alert', { k: 'switch', label: "Tell me when today's Hukamnama comes" }, w(
      'Press Hukamnama alert and turn it on. You are told once a day, when the new Hukamnama comes.',
      '“ਹੁਕਮਨਾਮੇ ਦੀ ਸੂਚਨਾ” ਦਬਾਓ ਅਤੇ ਇਸਨੂੰ ਚਾਲੂ ਕਰੋ। ਨਵਾਂ ਹੁਕਮਨਾਮਾ ਆਉਣ ’ਤੇ ਦਿਨ ਵਿੱਚ ਇੱਕ ਵਾਰ ਦੱਸਿਆ ਜਾਵੇਗਾ।',
      '“हुकमनामा सूचना” दबाएँ और इसे चालू करें। नया हुकमनामा आने पर दिन में एक बार बताया जाएगा।'), { at: 'end', on: ['hukamnama_alert'] }),
    s('Sangrand', { k: 'rows', items: ['Sangrand'], icon: 'calendar' }, w(
      'It opens the reading of this month, from Barah Maha. On the day of Sangrand it stands at the top.',
      'ਇਹ ਬਾਰਹ ਮਾਹਾ ਵਿੱਚੋਂ ਇਸ ਮਹੀਨੇ ਦਾ ਪਾਠ ਖੋਲ੍ਹਦਾ ਹੈ। ਸੰਗਰਾਂਦ ਵਾਲੇ ਦਿਨ ਇਹ ਸਭ ਤੋਂ ਉੱਪਰ ਹੁੰਦਾ ਹੈ।',
      'यह बारह माहा में से इस महीने का पाठ खोलता है। संगरांद के दिन यह सबसे ऊपर रहता है।'), { at: 'end', on: ['sangrand'] }),
    s(w('Earlier Hukamnamas', 'ਪਿਛਲੇ ਹੁਕਮਨਾਮੇ', 'पिछले हुकमनामे'), { k: 'pills', items: [w('28 December', '28 ਦਸੰਬਰ', '28 दिसंबर'), w('25 November', '25 ਨਵੰਬਰ', '25 नवंबर')], pick: 1 }, w(
      'At the end of the page. Press a date to read the Hukamnama of that day.',
      'ਪੇਜ ਦੇ ਅਖੀਰ ਵਿੱਚ। ਕਿਸੇ ਤਾਰੀਖ਼ ਨੂੰ ਦਬਾਓ ਅਤੇ ਉਸ ਦਿਨ ਦਾ ਹੁਕਮਨਾਮਾ ਪੜ੍ਹੋ।',
      'पेज के अंत में। किसी तारीख़ को दबाएँ और उस दिन का हुकमनामा पढ़ें।'), { at: 'end', on: ['daily_hukamnama'] }),
    size(), scroll(), save(),
    s('Share', { k: 'icon', icon: 'share', then: w('The Hukamnama is ready to send', 'ਹੁਕਮਨਾਮਾ ਭੇਜਣ ਲਈ ਤਿਆਰ ਹੈ', 'हुकमनामा भेजने के लिए तैयार है') }, w(
      'It sends the whole Hukamnama to family and friends. For one line only, keep your finger on that line to copy it.',
      'ਇਹ ਪੂਰਾ ਹੁਕਮਨਾਮਾ ਪਰਿਵਾਰ ਅਤੇ ਦੋਸਤਾਂ ਨੂੰ ਭੇਜਦਾ ਹੈ। ਸਿਰਫ਼ ਇੱਕ ਪੰਗਤੀ ਲਈ, ਉਸ ’ਤੇ ਉਂਗਲ ਰੱਖੀ ਰੱਖੋ, ਉਹ ਕਾਪੀ ਹੋ ਜਾਵੇਗੀ।',
      'यह पूरा हुकमनामा परिवार और दोस्तों को भेजता है। सिर्फ़ एक लाइन के लिए, उस पर उँगली रखे रहें, वह कॉपी हो जाएगी।'), { at: 'foot' }),
    find(), follow(),
  ], ['Hukamnama', 'Katha', 'Pangti of the day']),

  guide('sangrand', 'Sangrand', 'calendar', w(
    'The reading of the month from Barah Maha, as it is read in the gurdwara on Sangrand. The dates of the month are at the top.',
    'ਬਾਰਹ ਮਾਹਾ ਵਿੱਚੋਂ ਮਹੀਨੇ ਦਾ ਪਾਠ, ਜਿਵੇਂ ਸੰਗਰਾਂਦ ’ਤੇ ਗੁਰਦੁਆਰੇ ਵਿੱਚ ਪੜ੍ਹਿਆ ਜਾਂਦਾ ਹੈ। ਮਹੀਨੇ ਦੀਆਂ ਤਾਰੀਖ਼ਾਂ ਉੱਪਰ ਹਨ।',
    'बारह माहा में से महीने का पाठ, जैसे संगरांद पर गुरुद्वारे में पढ़ा जाता है। महीने की तारीख़ें ऊपर हैं।'), [
    s('Listen to the reading', { k: 'button', icon: 'play' }, w(
      'When there is a recording for this month, this button stands above the text. Press it to hear the reading.',
      'ਜਦੋਂ ਇਸ ਮਹੀਨੇ ਦੀ ਰਿਕਾਰਡਿੰਗ ਹੋਵੇ, ਇਹ ਬਟਨ ਪਾਠ ਦੇ ਉੱਪਰ ਹੁੰਦਾ ਹੈ। ਪਾਠ ਸੁਣਨ ਲਈ ਇਸਨੂੰ ਦਬਾਓ।',
      'जब इस महीने की रिकॉर्डिंग हो, यह बटन पाठ के ऊपर रहता है। पाठ सुनने के लिए इसे दबाएँ।'), { at: 'top' }),
    letters(), size(), scroll(), save(), find(), copy(),
  ]),

  guide('daily-quote', 'Pangti of the day', 'image', w(
    'One line of today’s Hukamnama with its meaning, ready to keep as a picture or to send.',
    'ਅੱਜ ਦੇ ਹੁਕਮਨਾਮੇ ਦੀ ਇੱਕ ਪੰਗਤੀ, ਅਰਥ ਸਮੇਤ, ਤਸਵੀਰ ਬਣਾ ਕੇ ਰੱਖਣ ਜਾਂ ਭੇਜਣ ਲਈ।',
    'आज के हुकमनामे की एक लाइन, अर्थ के साथ, तस्वीर बनाकर रखने या भेजने के लिए।'), [
    s(FULL, { k: 'button', icon: 'book', tone: 'ghost' }, w(
      'Press here to read the whole shabad that this line comes from.',
      'ਇਹ ਪੰਗਤੀ ਜਿਸ ਸ਼ਬਦ ਵਿੱਚੋਂ ਹੈ, ਉਹ ਪੂਰਾ ਸ਼ਬਦ ਪੜ੍ਹਨ ਲਈ ਇੱਥੇ ਦਬਾਓ।',
      'यह लाइन जिस शबद की है, वह पूरा शबद पढ़ने के लिए यहाँ दबाएँ।'), { at: 'top' }),
    s(LETTERS, { k: 'pills', items: LANGUAGES, pick: 2 }, w(
      'Press Punjabi, Hindi or English for the meaning. The picture shows one meaning. Letters, above them, changes the letters under the line.',
      'ਅਰਥ ਲਈ ਪੰਜਾਬੀ, ਹਿੰਦੀ ਜਾਂ ਅੰਗਰੇਜ਼ੀ ਦਬਾਓ। ਤਸਵੀਰ ਵਿੱਚ ਇੱਕ ਅਰਥ ਆਉਂਦਾ ਹੈ। ਉੱਪਰਲਾ “ਅੱਖਰ” ਬਟਨ ਪੰਗਤੀ ਹੇਠਲੇ ਅੱਖਰ ਬਦਲਦਾ ਹੈ।',
      'अर्थ के लिए पंजाबी, हिंदी या अंग्रेज़ी दबाएँ। तस्वीर में एक अर्थ आता है। ऊपर का “अक्षर” बटन लाइन के नीचे के अक्षर बदलता है।'), { at: 'middle', on: ['quote_meaning_toggle'] }),
    s(w('Card or wallpaper', 'ਕਾਰਡ ਜਾਂ ਵਾਲਪੇਪਰ', 'कार्ड या वॉलपेपर'), { k: 'pills', items: [w('Card', 'ਕਾਰਡ', 'कार्ड'), w('Wallpaper', 'ਵਾਲਪੇਪਰ', 'वॉलपेपर')], pick: 1 }, w(
      'Card is a picture to send. Wallpaper is a tall picture for the screen of your phone.',
      '“ਕਾਰਡ” ਭੇਜਣ ਵਾਲੀ ਤਸਵੀਰ ਹੈ। “ਵਾਲਪੇਪਰ” ਤੁਹਾਡੇ ਫ਼ੋਨ ਦੀ ਸਕ੍ਰੀਨ ਲਈ ਲੰਮੀ ਤਸਵੀਰ ਹੈ।',
      '“कार्ड” भेजने वाली तस्वीर है। “वॉलपेपर” आपके फ़ोन की स्क्रीन के लिए लंबी तस्वीर है।'), { at: 'middle' }),
    s(w('Save image', 'ਤਸਵੀਰ ਸੰਭਾਲੋ', 'तस्वीर सहेजें'), { k: 'button', icon: 'download', then: w('The picture is on your device', 'ਤਸਵੀਰ ਤੁਹਾਡੇ ਕੋਲ ਆ ਗਈ', 'तस्वीर आपके पास आ गई') }, w(
      'Press here and the picture is saved on this phone or computer.',
      'ਇੱਥੇ ਦਬਾਓ, ਤਸਵੀਰ ਇਸ ਫ਼ੋਨ ਜਾਂ ਕੰਪਿਊਟਰ ਵਿੱਚ ਸੇਵ ਹੋ ਜਾਵੇਗੀ।',
      'यहाँ दबाएँ, तस्वीर इस फ़ोन या कंप्यूटर में सेव हो जाएगी।'), { at: 'middle', only: 'web' }),
    s(w('Save or share', 'ਸੰਭਾਲੋ ਜਾਂ ਸਾਂਝਾ ਕਰੋ', 'सहेजें या साझा करें'), { k: 'button', icon: 'share' }, w(
      'Press here, then choose where the picture goes: to a friend, or into your photos.',
      'ਇੱਥੇ ਦਬਾਓ, ਫਿਰ ਚੁਣੋ ਕਿ ਤਸਵੀਰ ਕਿੱਥੇ ਭੇਜਣੀ ਹੈ: ਕਿਸੇ ਦੋਸਤ ਨੂੰ, ਜਾਂ ਆਪਣੀਆਂ ਫ਼ੋਟੋਆਂ ਵਿੱਚ।',
      'यहाँ दबाएँ, फिर चुनें कि तस्वीर कहाँ भेजनी है: किसी दोस्त को, या अपनी फ़ोटो में।'), { at: 'middle', only: 'phone' }),
    s(w('Save Pangti', 'ਪੰਗਤੀ ਸੰਭਾਲੋ', 'पंक्ति सहेजें'), { k: 'button', icon: 'heart-outline', tone: 'ghost', then: w('Saved', 'ਸੇਵ ਕੀਤੀ ਹੋਈ', 'सेव हो गई'), icon2: 'heart' }, w(
      'It keeps this line in the app. You find it again under More, Saved. Press again to take it out.',
      'ਇਹ ਪੰਗਤੀ ਐਪ ਵਿੱਚ ਰੱਖੀ ਜਾਂਦੀ ਹੈ। ਇਹ “ਹੋਰ” ਪੇਜ ’ਤੇ “ਸੰਭਾਲੇ ਹੋਏ” ਵਿੱਚ ਮਿਲੇਗੀ। ਹਟਾਉਣ ਲਈ ਫਿਰ ਦਬਾਓ।',
      'यह लाइन ऐप में रखी जाती है। यह “और” पेज पर “सहेजे गए” में मिलेगी। हटाने के लिए फिर दबाएँ।'), { at: 'middle', on: ['saved_quotes'] }),
    s(w('Daily reminder', 'ਰੋਜ਼ ਯਾਦ ਦਿਵਾਓ', 'रोज़ याद दिलाएँ'), { k: 'stepper', label: w('Daily reminder', 'ਰੋਜ਼ ਯਾਦ ਦਿਵਾਓ', 'रोज़ याद दिलाएँ'), from: '7:00', to: '7:15' }, w(
      'Press it to be reminded of the line every day. The buttons beside it move the time by 15 minutes.',
      'ਹਰ ਰੋਜ਼ ਪੰਗਤੀ ਦੀ ਯਾਦ ਲਈ ਇਸਨੂੰ ਦਬਾਓ। ਨਾਲ ਵਾਲੇ ਬਟਨ ਸਮਾਂ 15 ਮਿੰਟ ਅੱਗੇ ਜਾਂ ਪਿੱਛੇ ਕਰਦੇ ਹਨ।',
      'हर रोज़ लाइन की याद के लिए इसे दबाएँ। पास के बटन समय 15 मिनट आगे या पीछे करते हैं।'), { at: 'end', only: 'phone' }),
    pageLanguage({ at: 'end', on: ['quote_meaning_toggle'] }),
  ]),

  guide('status-cards', 'Status cards', 'images', w(
    'Make a free picture of Gurbani for your status or a message. It opens with the closing lines of today’s Hukamnama.',
    'ਆਪਣੇ ਸਟੇਟਸ ਜਾਂ ਮੈਸੇਜ ਲਈ ਗੁਰਬਾਣੀ ਦੀ ਮੁਫ਼ਤ ਤਸਵੀਰ ਬਣਾਓ। ਪਹਿਲਾਂ ਅੱਜ ਦੇ ਹੁਕਮਨਾਮੇ ਦੀਆਂ ਆਖ਼ਰੀ ਪੰਗਤੀਆਂ ਆਉਂਦੀਆਂ ਹਨ।',
    'अपने स्टेटस या मैसेज के लिए गुरबाणी की मुफ़्त तस्वीर बनाएँ। पहले आज के हुकमनामे की आख़िरी लाइनें आती हैं।'), [
    s(w('Card', 'ਕਾਰਡ', 'कार्ड'), { k: 'dropdown', label: w('Card', 'ਕਾਰਡ', 'कार्ड'), items: [w('Today’s Hukamnama', 'ਅੱਜ ਦਾ ਹੁਕਮਨਾਮਾ', 'आज का हुकमनामा'), w('Shukrana', 'ਸ਼ੁਕਰਾਨਾ', 'शुकराना'), w('Sukh', 'ਸੁਖ', 'सुख')], pick: 1 }, w(
      'Choose what the card is for: today’s Hukamnama, Shukrana, Sukh, or a Gurpurab or Shaheedi day that is near and has a checked date. The line changes with it.',
      'ਚੁਣੋ ਕਿ ਕਾਰਡ ਕਿਸ ਲਈ ਹੈ: ਅੱਜ ਦਾ ਹੁਕਮਨਾਮਾ, ਸ਼ੁਕਰਾਨਾ, ਸੁਖ, ਜਾਂ ਨੇੜੇ ਦਾ ਗੁਰਪੁਰਬ ਜਾਂ ਸ਼ਹੀਦੀ ਦਿਹਾੜਾ, ਜਦੋਂ ਉਸਦੀ ਤਾਰੀਖ਼ ਜਾਂਚੀ ਹੋਈ ਹੋਵੇ। ਪੰਗਤੀ ਉਸ ਨਾਲ ਬਦਲਦੀ ਹੈ।',
      'चुनें कि कार्ड किसके लिए है: आज का हुकमनामा, शुकराना, सुख, या पास का गुरपुरब या शहीदी दिवस, जब उसकी तारीख़ जाँची हुई हो। लाइन उसके साथ बदलती है।'), { at: 'top' }),
    s(w('Share', 'ਸਾਂਝਾ ਕਰੋ', 'शेयर करें'), { k: 'button', icon: 'share' }, w(
      'Press here and choose who gets the card, for example in a message.',
      'ਇੱਥੇ ਦਬਾਓ ਅਤੇ ਚੁਣੋ ਕਿ ਕਾਰਡ ਕਿਸ ਨੂੰ ਭੇਜਣਾ ਹੈ, ਜਿਵੇਂ ਕਿਸੇ ਮੈਸੇਜ ਵਿੱਚ।',
      'यहाँ दबाएँ और चुनें कि कार्ड किसे भेजना है, जैसे किसी मैसेज में।'), { at: 'middle', only: 'phone' }),
    s(w('Save picture', 'ਤਸਵੀਰ ਸੰਭਾਲੋ', 'तस्वीर सहेजें'), { k: 'button', icon: 'download', tone: 'ghost' }, w(
      'Press here and the card is saved as a picture on this phone or computer.',
      'ਇੱਥੇ ਦਬਾਓ, ਕਾਰਡ ਤਸਵੀਰ ਬਣ ਕੇ ਇਸ ਫ਼ੋਨ ਜਾਂ ਕੰਪਿਊਟਰ ਵਿੱਚ ਸੇਵ ਹੋ ਜਾਵੇਗਾ।',
      'यहाँ दबाएँ, कार्ड तस्वीर बनकर इस फ़ोन या कंप्यूटर में सेव हो जाएगा।'), { at: 'middle', only: 'web' }),
    s(w('Save to a folder', 'ਫੋਲਡਰ ਵਿੱਚ ਸੰਭਾਲੋ', 'फ़ोल्डर में सहेजें'), { k: 'button', icon: 'download', tone: 'ghost' }, w(
      'Press here and choose a folder. The card is kept there as a picture.',
      'ਇੱਥੇ ਦਬਾਓ ਅਤੇ ਕੋਈ ਫੋਲਡਰ ਚੁਣੋ। ਕਾਰਡ ਉੱਥੇ ਤਸਵੀਰ ਬਣ ਕੇ ਰਹਿੰਦਾ ਹੈ।',
      'यहाँ दबाएँ और कोई फ़ोल्डर चुनें। कार्ड वहाँ तस्वीर बनकर रहता है।'), { at: 'middle', only: 'phone' }),
    s(w('Choose lines', 'ਪੰਗਤੀਆਂ ਚੁਣੋ', 'लाइनें चुनें'), { k: 'button', icon: 'list', tone: 'ghost' }, w(
      'Want other lines? Press here and tick up to four that stand together. One press takes you back to the closing lines.',
      'ਹੋਰ ਪੰਗਤੀਆਂ ਚਾਹੀਦੀਆਂ ਹਨ? ਇੱਥੇ ਦਬਾਓ ਅਤੇ ਨਾਲ-ਨਾਲ ਦੀਆਂ ਚਾਰ ਪੰਗਤੀਆਂ ਤੱਕ ਚੁਣੋ। ਇੱਕ ਬਟਨ ਨਾਲ ਮੁੜ ਆਖ਼ਰੀ ਪੰਗਤੀਆਂ ਆ ਜਾਂਦੀਆਂ ਹਨ।',
      'दूसरी लाइनें चाहिए? यहाँ दबाएँ और साथ-साथ की चार लाइनों तक चुनें। एक बटन से फिर आख़िरी लाइनें आ जाती हैं।'), { at: 'middle' }),
    s(w('Another line', 'ਹੋਰ ਪੰਗਤੀ', 'दूसरी लाइन'), { k: 'button', icon: 'refresh', tone: 'ghost' }, w(
      'On the cards other than the Hukamnama, press here until you find a line you like.',
      'ਹੁਕਮਨਾਮੇ ਤੋਂ ਬਿਨਾਂ ਦੂਜੇ ਕਾਰਡਾਂ ਉੱਤੇ: ਕੋਈ ਹੋਰ ਪੰਗਤੀ ਚਾਹੀਦੀ ਹੈ? ਇੱਥੇ ਦਬਾਉਂਦੇ ਰਹੋ ਜਦੋਂ ਤੱਕ ਮਨਪਸੰਦ ਪੰਗਤੀ ਨਾ ਆ ਜਾਵੇ।',
      'हुकमनामे के अलावा दूसरे कार्डों पर: कोई और लाइन चाहिए? यहाँ दबाते रहें जब तक मनपसंद लाइन न आ जाए।'), { at: 'middle' }),
    s(FULL, { k: 'button', icon: 'book', tone: 'ghost' }, w(
      'It opens the whole shabad or bani that the line comes from.',
      'ਪੰਗਤੀ ਜਿਸ ਸ਼ਬਦ ਜਾਂ ਬਾਣੀ ਵਿੱਚੋਂ ਹੈ, ਇਹ ਉਹ ਪੂਰੀ ਖੋਲ੍ਹਦਾ ਹੈ।',
      'लाइन जिस शबद या बाणी की है, यह उसे पूरा खोलता है।'), { at: 'middle' }),
    s(w('Colour', 'ਰੰਗ', 'रंग'), { k: 'dropdown', label: w('Colour', 'ਰੰਗ', 'रंग'), items: [w('Paper', 'ਕਾਗਜ਼', 'कागज़'), w('Night', 'ਰਾਤ', 'रात'), w('Sage', 'ਹਰਾ', 'हरा')], pick: 1 }, w(
      'Choose the colour of the card. You see the change at once.',
      'ਕਾਰਡ ਦਾ ਰੰਗ ਚੁਣੋ। ਬਦਲਾਅ ਉਸੇ ਵੇਲੇ ਦਿਸਦਾ ਹੈ।',
      'कार्ड का रंग चुनें। बदलाव उसी समय दिखता है।'), { at: 'end' }),
    s(w('Layout', 'ਬਣਤਰ', 'बनावट'), { k: 'dropdown', label: w('Layout', 'ਬਣਤਰ', 'बनावट'), items: [w('Centred', 'ਵਿਚਕਾਰ', 'बीच में'), w('Side', 'ਇੱਕ ਪਾਸੇ', 'एक ओर'), w('Frame', 'ਚੌਖਟਾ', 'चौखटा')], pick: 2 }, w(
      'Choose how the words stand: in the middle, to one side, or inside a frame.',
      'ਚੁਣੋ ਕਿ ਸ਼ਬਦ ਕਿਵੇਂ ਲਿਖੇ ਹੋਣ: ਵਿਚਕਾਰ, ਇੱਕ ਪਾਸੇ, ਜਾਂ ਫ਼ਰੇਮ ਵਿੱਚ।',
      'चुनें कि शब्द कैसे लिखे हों: बीच में, एक ओर, या फ़्रेम में।'), { at: 'end' }),
    s('Language', { k: 'dropdown', label: 'Language', items: LANGUAGES, pick: 1 }, w(
      'The words of this page and of the card can be in Punjabi, Hindi or English. The Gurbani itself stays in Gurmukhi.',
      'ਇਸ ਪੇਜ ਅਤੇ ਕਾਰਡ ਦੇ ਸ਼ਬਦ ਪੰਜਾਬੀ, ਹਿੰਦੀ ਜਾਂ ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ ਹੋ ਸਕਦੇ ਹਨ। ਗੁਰਬਾਣੀ ਗੁਰਮੁਖੀ ਵਿੱਚ ਹੀ ਰਹਿੰਦੀ ਹੈ।',
      'इस पेज और कार्ड के शब्द पंजाबी, हिंदी या अंग्रेज़ी में हो सकते हैं। गुरबाणी गुरमुखी में ही रहती है।'), { at: 'end' }),
    s(w('Meaning', 'ਅਰਥ', 'अर्थ'), { k: 'dropdown', label: w('Meaning', 'ਅਰਥ', 'अर्थ'), items: LANGUAGES, pick: 1 }, w(
      'Choose Punjabi, Hindi or English and the meaning comes under the lines. If it is too long, the page tells you.',
      'ਪੰਜਾਬੀ, ਹਿੰਦੀ ਜਾਂ ਅੰਗਰੇਜ਼ੀ ਚੁਣੋ, ਅਰਥ ਪੰਗਤੀਆਂ ਹੇਠਾਂ ਆ ਜਾਂਦਾ ਹੈ। ਜੇ ਬਹੁਤ ਲੰਮਾ ਹੋਵੇ ਤਾਂ ਪੇਜ ਦੱਸ ਦਿੰਦਾ ਹੈ।',
      'पंजाबी, हिंदी या अंग्रेज़ी चुनें, अर्थ लाइनों के नीचे आ जाता है। बहुत लंबा हो तो पेज बता देता है।'), { at: 'end' }),
    s(w('Your name', 'ਤੁਹਾਡਾ ਨਾਂ', 'आपका नाम'), { k: 'form', fields: [w('Name', 'ਨਾਂ', 'नाम')] }, w(
      'If you like, type your name in the box. It is written small on the card.',
      'ਜੇ ਚਾਹੋ, ਡੱਬੇ ਵਿੱਚ ਆਪਣਾ ਨਾਂ ਲਿਖੋ। ਉਹ ਕਾਰਡ ’ਤੇ ਛੋਟਾ ਜਿਹਾ ਲਿਖਿਆ ਜਾਂਦਾ ਹੈ।',
      'चाहें तो डिब्बे में अपना नाम लिखें। वह कार्ड पर छोटा-सा लिखा जाता है।'), { at: 'end' }),
    s(w('Choose a photo', 'ਫੋਟੋ ਚੁਣੋ', 'फ़ोटो चुनें'), { k: 'button', icon: 'image', tone: 'ghost' }, w(
      'If you like, add your photo. It stands above the Gurbani, never behind it, and it is not sent to us or kept.',
      'ਜੇ ਚਾਹੋ, ਆਪਣੀ ਫੋਟੋ ਲਾਓ। ਉਹ ਗੁਰਬਾਣੀ ਦੇ ਉੱਪਰ ਆਉਂਦੀ ਹੈ, ਕਦੇ ਪਿੱਛੇ ਨਹੀਂ, ਅਤੇ ਨਾ ਸਾਡੇ ਕੋਲ ਆਉਂਦੀ ਹੈ ਨਾ ਰੱਖੀ ਜਾਂਦੀ ਹੈ।',
      'चाहें तो अपनी फ़ोटो लगाएँ। वह गुरबाणी के ऊपर आती है, कभी पीछे नहीं, और न हमारे पास आती है न रखी जाती है।'), { at: 'end' }),
  ]),

  guide('gutkas', 'Gutkas and Pothi Sahib', 'albums', w(
    'All the banis in one place: Nitnem, Aarti, Laavan, Sukhmani Sahib and many more.',
    'ਸਾਰੀਆਂ ਬਾਣੀਆਂ ਇੱਕੋ ਥਾਂ: ਨਿਤਨੇਮ, ਆਰਤੀ, ਲਾਵਾਂ, ਸੁਖਮਨੀ ਸਾਹਿਬ ਅਤੇ ਹੋਰ ਬਹੁਤ।',
    'सारी बाणियाँ एक ही जगह: नितनेम, आरती, लावां, सुखमनी साहिब और बहुत कुछ।'), [
    s(w('Search by name', 'ਨਾਮ ਨਾਲ ਖੋਜੋ', 'नाम से खोजें'), { k: 'search', typed: 'sukhmani', found: [SUKHMANI] }, w(
      'Type the name of a bani in Punjabi, Hindi or English. Headings of Amrit Keertan are found too.',
      'ਬਾਣੀ ਦਾ ਨਾਂ ਪੰਜਾਬੀ, ਹਿੰਦੀ ਜਾਂ ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ ਲਿਖੋ। ਅੰਮ੍ਰਿਤ ਕੀਰਤਨ ਦੇ ਟਾਈਟਲ ਵੀ ਲੱਭਦੇ ਹਨ।',
      'बाणी का नाम पंजाबी, हिंदी या अंग्रेज़ी में लिखें। अमृत कीर्तन के टाइटल भी मिलते हैं।'), { at: 'top', on: ['sources'] }),
    s(w('Read a bani', 'ਬਾਣੀ ਪੜ੍ਹੋ', 'बाणी पढ़ें'), { k: 'rows', items: [JAPJI, REHRAS, AARTI], right: 'none', pick: 1 }, w(
      'Press the name of a bani and it opens to read.',
      'ਬਾਣੀ ਦਾ ਨਾਂ ਦਬਾਓ, ਉਹ ਪੜ੍ਹਨ ਲਈ ਖੁੱਲ੍ਹ ਜਾਂਦੀ ਹੈ।',
      'बाणी का नाम दबाएँ, वह पढ़ने के लिए खुल जाती है।'), { at: 'middle' }),
    heart(), plus(),
    s(w('Added to Nitnem', 'ਨਿਤਨੇਮ ਵਿੱਚ ਜੋੜੀਆਂ', 'नितनेम में जोड़ी गईं'), { k: 'rows', items: [SUKHMANI], icon: 'remove-circle', right: 'heart-outline' }, w(
      'The banis you added stand first on this page. The minus takes one out again.',
      'ਤੁਹਾਡੀਆਂ ਜੋੜੀਆਂ ਬਾਣੀਆਂ ਇਸ ਪੇਜ ’ਤੇ ਸਭ ਤੋਂ ਪਹਿਲਾਂ ਹਨ। ਮਾਈਨਸ ਦਾ ਨਿਸ਼ਾਨ ਕਿਸੇ ਨੂੰ ਫਿਰ ਹਟਾ ਦਿੰਦਾ ਹੈ।',
      'आपकी जोड़ी हुई बाणियाँ इस पेज पर सबसे पहले हैं। माइनस का निशान किसी को फिर हटा देता है।'), { at: 'top', on: ['sources'] }),
    s('Banis', { k: 'rows', items: ['Banis'], icon: 'albums' }, w(
      'It opens folders with all the other banis: Vaaran, Baarah Maha, Saloks, banis by raag and more.',
      'ਇਹ ਬਾਕੀ ਸਾਰੀਆਂ ਬਾਣੀਆਂ ਦੇ ਫੋਲਡਰ ਖੋਲ੍ਹਦਾ ਹੈ: ਵਾਰਾਂ, ਬਾਰਹ ਮਾਹਾ, ਸਲੋਕ, ਰਾਗਾਂ ਦੇ ਹਿਸਾਬ ਨਾਲ ਬਾਣੀਆਂ ਅਤੇ ਹੋਰ।',
      'यह बाकी सारी बाणियों के फ़ोल्डर खोलता है: वारां, बारह माहा, सलोक, रागों के हिसाब से बाणियाँ और भी।'), { at: 'end', on: ['granths_regroup', 'sources'] }),
    s(KEERTAN, { k: 'rows', items: [KEERTAN], icon: 'musical-notes' }, w(
      'Shabads for kirtan, set under headings. Press here, then a heading, then a shabad.',
      'ਕੀਰਤਨ ਲਈ ਸ਼ਬਦ, ਟਾਈਟਲਾਂ ਹੇਠਾਂ ਰੱਖੇ ਹੋਏ। ਇੱਥੇ ਦਬਾਓ, ਫਿਰ ਟਾਈਟਲ, ਫਿਰ ਸ਼ਬਦ।',
      'कीर्तन के लिए शबद, टाइटलों के नीचे रखे हुए। यहाँ दबाएँ, फिर टाइटल, फिर शबद।'), { at: 'end', on: ['sources'] }),
    s(w('Other pothis and gutkas', 'ਹੋਰ ਪੋਥੀਆਂ ਅਤੇ ਗੁਟਕੇ', 'अन्य पोथियाँ और गुटके'), { k: 'rows', items: [SGGS, DASAM, GURDAS], icon: 'book' }, w(
      'At the end: Sri Guru Granth Sahib Ji, Dasam Bani, the Vaaran, Rehitnamas, and the things you saved.',
      'ਅਖੀਰ ਵਿੱਚ: ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ, ਦਸਮ ਬਾਣੀ, ਵਾਰਾਂ, ਰਹਿਤਨਾਮੇ, ਅਤੇ ਤੁਹਾਡੀਆਂ ਸੇਵ ਕੀਤੀਆਂ ਚੀਜ਼ਾਂ।',
      'अंत में: श्री गुरु ग्रंथ साहिब जी, दसम बाणी, वारां, रहितनामे, और आपकी सेव की हुई चीज़ें।'), { at: 'end' }),
    s('Kirtan Pothi', { k: 'rows', items: ['Kirtan Pothi', w('My Gutka', 'ਮੇਰਾ ਗੁਟਕਾ', 'मेरा गुटका')], icon: 'headset' }, w(
      'Kirtan Pothi finds a shabad to read along with its kirtan. My Gutka is your own list of shabads.',
      '“ਕੀਰਤਨ ਪੋਥੀ” ਸ਼ਬਦ ਲੱਭਦੀ ਹੈ ਅਤੇ ਤੁਸੀਂ ਉਸਦੇ ਕੀਰਤਨ ਨਾਲ ਪੜ੍ਹਦੇ ਹੋ। “ਮੇਰਾ ਗੁਟਕਾ” ਸ਼ਬਦਾਂ ਦੀ ਤੁਹਾਡੀ ਆਪਣੀ ਲਿਸਟ ਹੈ।',
      '“कीर्तन पोथी” शबद खोजती है और आप उसके कीर्तन के साथ पढ़ते हैं। “मेरा गुटका” शबदों की आपकी अपनी लिस्ट है।'), { at: 'end', on: ['pothi'] }),
  ]),

  guide('sggs', SGGS, 'library', w(
    'Read Sri Guru Granth Sahib Ji Ang by Ang, from 1 to 1430. The app remembers the Ang you were reading.',
    'ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ ਨੂੰ ਅੰਗ ਅੰਗ ਕਰਕੇ ਪੜ੍ਹੋ, 1 ਤੋਂ 1430 ਤੱਕ। ਐਪ ਯਾਦ ਰੱਖਦੀ ਹੈ ਕਿ ਤੁਸੀਂ ਕਿਹੜੇ ਅੰਗ ’ਤੇ ਸੀ।',
    'श्री गुरु ग्रंथ साहिब जी को अंग-अंग करके पढ़ें, 1 से 1430 तक। ऐप याद रखता है कि आप किस अंग पर थे।'), [
    s('Begin at Ang 1', { k: 'button', icon: 'arrow-forward' }, w(
      'Press here to begin. Next time the same button says Continue, and it opens the Ang you read last.',
      'ਸ਼ੁਰੂ ਕਰਨ ਲਈ ਇੱਥੇ ਦਬਾਓ। ਅਗਲੀ ਵਾਰ ਇਹੀ ਬਟਨ ਉਸ ਅੰਗ ਤੋਂ ਜਾਰੀ ਰੱਖਦਾ ਹੈ ਜੋ ਤੁਸੀਂ ਆਖ਼ਰੀ ਵਾਰ ਪੜ੍ਹਿਆ ਸੀ।',
      'शुरू करने के लिए यहाँ दबाएँ। अगली बार यही बटन उस अंग से जारी रखता है जो आपने आख़िरी बार पढ़ा था।'), { at: 'top' }),
    s(w('Sehaj Paath', 'ਸਹਿਜ ਪਾਠ', 'सहज पाठ'), { k: 'rows', items: [w('Sehaj Paath', 'ਸਹਿਜ ਪਾਠ', 'सहज पाठ')], icon: 'headset' }, w(
      'It opens the recordings of the whole paath, to hear at your own pace.',
      'ਇਹ ਪੂਰੇ ਪਾਠ ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਖੋਲ੍ਹਦਾ ਹੈ, ਆਪਣੀ ਸਪੀਡ ਨਾਲ ਸੁਣਨ ਲਈ।',
      'यह पूरे पाठ की रिकॉर्डिंग खोलता है, अपनी स्पीड से सुनने के लिए।'), { at: 'top', on: ['sehaj'] }),
    s('Find a shabad', { k: 'search', typed: 'snkp', found: [SHABAD, SHABAD2] }, w(
      'Type the first letter of each word of a line. Or press Word to look for a word, or Ang to go to an Ang number.',
      'ਪੰਗਤੀ ਦੇ ਹਰ ਸ਼ਬਦ ਦਾ ਪਹਿਲਾ ਅੱਖਰ ਲਿਖੋ। ਜਾਂ ਕੋਈ ਸ਼ਬਦ ਲੱਭਣ ਲਈ “ਸ਼ਬਦ” ਦਬਾਓ, ਜਾਂ ਕਿਸੇ ਅੰਗ ’ਤੇ ਜਾਣ ਲਈ “ਅੰਗ”।',
      'लाइन के हर शब्द का पहला अक्षर लिखें। या कोई शब्द खोजने के लिए “शब्द” दबाएँ, या किसी अंग पर जाने के लिए “अंग”।'), { at: 'middle', on: ['search_firstletter'] }),
    s('Go to an Ang', { k: 'form', fields: ['Ang'], send: 'Go' }, w(
      'Type the number of an Ang and press Go. It opens at once.',
      'ਅੰਗ ਦਾ ਨੰਬਰ ਲਿਖੋ ਅਤੇ “ਜਾਓ” ਦਬਾਓ। ਉਹ ਉਸੇ ਵੇਲੇ ਖੁੱਲ੍ਹ ਜਾਂਦਾ ਹੈ।',
      'अंग का नंबर लिखें और “जाएँ” दबाएँ। वह उसी समय खुल जाता है।'), { at: 'middle', off: ['search_firstletter'] }),
    s('Search by first letters', { k: 'search', typed: 'snkp', found: [SHABAD, SHABAD2] }, w(
      'Type the first letter of each word of a line, then press the line you were looking for.',
      'ਪੰਗਤੀ ਦੇ ਹਰ ਸ਼ਬਦ ਦਾ ਪਹਿਲਾ ਅੱਖਰ ਲਿਖੋ, ਫਿਰ ਜੋ ਪੰਗਤੀ ਤੁਸੀਂ ਲੱਭ ਰਹੇ ਸੀ ਉਸਨੂੰ ਦਬਾਓ।',
      'लाइन के हर शब्द का पहला अक्षर लिखें, फिर जो लाइन आप ढूँढ रहे थे उसे दबाएँ।'), { at: 'middle', off: ['search_firstletter'] }),
    s('Shabads by subject', { k: 'dropdown', label: 'Subject', items: ['Choose a subject', 'Simran', 'Seva'], pick: 2 }, w(
      'Choose a subject, such as Seva or Simran. The lines that have this word come below: press one to open it.',
      'ਕੋਈ ਟੌਪਿਕ ਚੁਣੋ, ਜਿਵੇਂ ਸੇਵਾ ਜਾਂ ਸਿਮਰਨ। ਇਸ ਸ਼ਬਦ ਵਾਲੀਆਂ ਪੰਗਤੀਆਂ ਹੇਠਾਂ ਆਉਂਦੀਆਂ ਹਨ: ਖੋਲ੍ਹਣ ਲਈ ਕਿਸੇ ਨੂੰ ਦਬਾਓ।',
      'कोई टॉपिक चुनें, जैसे सेवा या सिमरन। इस शब्द वाली लाइनें नीचे आती हैं: खोलने के लिए किसी को दबाएँ।'), { at: 'middle' }),
    s('Raags and their Angs', { k: 'rows', items: [w('Sri Raag', 'ਸਿਰੀ ਰਾਗੁ', 'सिरी राग'), w('Majh', 'ਰਾਗੁ ਮਾਝ', 'राग माझ'), w('Asa', 'ਰਾਗੁ ਆਸਾ', 'राग आसा')], pick: 1 }, w(
      'Press it to see the 31 raags with their Angs. Press a raag and its first Ang opens.',
      '31 ਰਾਗ ਅਤੇ ਉਨ੍ਹਾਂ ਦੇ ਅੰਗ ਵੇਖਣ ਲਈ ਇਸਨੂੰ ਦਬਾਓ। ਕਿਸੇ ਰਾਗ ਨੂੰ ਦਬਾਉਣ ’ਤੇ ਉਸਦਾ ਪਹਿਲਾ ਅੰਗ ਖੁੱਲ੍ਹਦਾ ਹੈ।',
      '31 राग और उनके अंग देखने के लिए इसे दबाएँ। किसी राग को दबाने पर उसका पहला अंग खुलता है।'), { at: 'middle' }),
    s('Saved Angs', { k: 'pills', items: [ang(14), ang(262), ang(917)], pick: 1 }, w(
      'Press Save while reading an Ang and it is kept here. Press it to open it again.',
      'ਅੰਗ ਪੜ੍ਹਦੇ ਹੋਏ “ਸੰਭਾਲੋ” ਦਬਾਓ, ਉਹ ਇੱਥੇ ਰੱਖਿਆ ਜਾਂਦਾ ਹੈ। ਫਿਰ ਖੋਲ੍ਹਣ ਲਈ ਉਸਨੂੰ ਦਬਾਓ।',
      'अंग पढ़ते हुए “सहेजें” दबाएँ, वह यहाँ रखा जाता है। फिर खोलने के लिए उसे दबाएँ।'), { at: 'end' }),
    s(w('Next and previous Ang', 'ਅਗਲਾ ਅਤੇ ਪਿਛਲਾ ਅੰਗ', 'अगला और पिछला अंग'), { k: 'stepper', label: 'Ang', from: '916', to: '917' }, w(
      'The arrows above the text turn to the next or the previous Ang. You can also type a number between them. Index goes back to the list.',
      'ਪਾਠ ਦੇ ਉੱਪਰਲੇ ਤੀਰ ਅਗਲਾ ਜਾਂ ਪਿਛਲਾ ਅੰਗ ਖੋਲ੍ਹਦੇ ਹਨ। ਵਿਚਕਾਰ ਨੰਬਰ ਵੀ ਲਿਖ ਸਕਦੇ ਹੋ। “ਤਤਕਰਾ” ਲਿਸਟ ’ਤੇ ਵਾਪਸ ਜਾਂਦਾ ਹੈ।',
      'पाठ के ऊपर के तीर अगला या पिछला अंग खोलते हैं। बीच में नंबर भी लिख सकते हैं। “सूची” आपको लिस्ट पर वापस ले जाती है।'), { at: 'top' }),
    vyakhya(),
    s(w('Listen to the paath', 'ਪਾਠ ਸੁਣੋ', 'पाठ सुनें'), { k: 'rows', items: [w('Listen to the paath', 'ਪਾਠ ਸੁਣੋ', 'पाठ सुनें')], icon: 'headset', right: 'chevron-down' }, w(
      'Also above the text. Press it to see the recordings of this Ang, and press one to hear it.',
      'ਇਹ ਵੀ ਪਾਠ ਦੇ ਉੱਪਰ ਹੈ। ਇਸ ਅੰਗ ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਵੇਖਣ ਲਈ ਇਸਨੂੰ ਦਬਾਓ, ਅਤੇ ਸੁਣਨ ਲਈ ਕਿਸੇ ਇੱਕ ਨੂੰ।',
      'यह भी पाठ के ऊपर है। इस अंग की रिकॉर्डिंग देखने के लिए इसे दबाएँ, और सुनने के लिए किसी एक को।'), { at: 'top', on: ['paath_audio'] }),
    s(w('Text size', 'ਸਾਈਜ਼', 'साइज़'), { k: 'reading', does: 'bigger', by: 'text' }, w(
      'Press the T for bigger letters, for Hindi or English letters, for meanings under each line, and for Larivaar. A slider there moves to any Ang.',
      'ਵੱਡੇ ਅੱਖਰਾਂ, ਹਿੰਦੀ ਜਾਂ ਅੰਗਰੇਜ਼ੀ ਅੱਖਰਾਂ, ਹਰ ਪੰਗਤੀ ਹੇਠਾਂ ਅਰਥ ਅਤੇ ਲੜੀਵਾਰ ਲਈ T ਦਬਾਓ। ਉੱਥੇ ਇੱਕ ਪੱਟੀ ਸਰਕਾ ਕੇ ਕਿਸੇ ਵੀ ਅੰਗ ’ਤੇ ਜਾਓ।',
      'बड़े अक्षरों, हिंदी या अंग्रेज़ी अक्षरों, हर लाइन के नीचे अर्थ और लड़ीवार के लिए T दबाएँ। वहाँ एक पट्टी सरकाकर किसी भी अंग पर जाएँ।'), { at: 'foot' }),
    scroll(),
    s(w('Save', 'ਸੇਵ ਕਰੋ', 'सहेजें'), { k: 'icon', icon: 'heart-outline', after: 'heart', then: w('The Ang is saved', 'ਅੰਗ ਸੇਵ ਹੋ ਗਿਆ', 'अंग सेव हो गया') }, w(
      'Press the heart to keep this Ang. It is then in the list of saved Angs on the first page.',
      'ਇਹ ਅੰਗ ਸੇਵ ਕਰਨ ਲਈ ਦਿਲ ਦਬਾਓ। ਫਿਰ ਇਹ ਪਹਿਲੇ ਪੇਜ ’ਤੇ ਸੰਭਾਲੇ ਹੋਏ ਅੰਗਾਂ ਦੀ ਲਿਸਟ ਵਿੱਚ ਹੁੰਦਾ ਹੈ।',
      'यह अंग सेव करने के लिए दिल दबाएँ। फिर यह पहले पेज पर सहेजे गए अंगों की लिस्ट में होता है।'), { at: 'foot' }),
    find(),
  ]),

  guide('sehaj-paath', w('Sehaj Paath', 'ਸਹਿਜ ਪਾਠ', 'सहज पाठ'), 'headset', w(
    'Hear the whole of Sri Guru Granth Sahib Ji, read slowly. Each recording says which Angs it reads.',
    'ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ ਦਾ ਪੂਰਾ ਪਾਠ ਸੁਣੋ, ਹੌਲੀ-ਹੌਲੀ ਪੜ੍ਹਿਆ ਹੋਇਆ। ਹਰ ਰਿਕਾਰਡਿੰਗ ’ਤੇ ਲਿਖਿਆ ਹੈ ਕਿ ਉਸ ਵਿੱਚ ਕਿਹੜੇ ਅੰਗ ਹਨ।',
    'श्री गुरु ग्रंथ साहिब जी का पूरा पाठ सुनें, धीरे-धीरे पढ़ा हुआ। हर रिकॉर्डिंग पर लिखा है कि उसमें कौन-से अंग हैं।'), [
    s('Search by Ang number', { k: 'search', hint: 'Search by Ang number', typed: '262', found: [w('Ang 260 to 265', 'ਅੰਗ 260 ਤੋਂ 265', 'अंग 260 से 265')] }, w(
      'Type an Ang number and the recording that reads that Ang is found.',
      'ਅੰਗ ਦਾ ਨੰਬਰ ਲਿਖੋ, ਉਸ ਅੰਗ ਵਾਲੀ ਰਿਕਾਰਡਿੰਗ ਲੱਭ ਜਾਂਦੀ ਹੈ।',
      'अंग का नंबर लिखें, उस अंग वाली रिकॉर्डिंग मिल जाती है।'), { at: 'top', on: ['search_scopes'] }),
    s(w('Play a recording', 'ਰਿਕਾਰਡਿੰਗ ਚਲਾਓ', 'रिकॉर्डिंग चलाएँ'), { k: 'rows', items: [w('Ang 1 to 8', 'ਅੰਗ 1 ਤੋਂ 8', 'अंग 1 से 8'), w('Ang 8 to 14', 'ਅੰਗ 8 ਤੋਂ 14', 'अंग 8 से 14')], right: 'play', pick: 0 }, w(
      'Press the round play button beside a recording. When it ends, the next one follows by itself.',
      'ਰਿਕਾਰਡਿੰਗ ਨਾਲ ਵਾਲਾ ਗੋਲ ਬਟਨ ਦਬਾਓ। ਉਹ ਪੂਰੀ ਹੋਣ ’ਤੇ ਅਗਲੀ ਆਪੇ ਚੱਲਦੀ ਹੈ।',
      'रिकॉर्डिंग के पास का गोल बटन दबाएँ। वह पूरी होने पर अगली अपने आप चलती है।'), { at: 'middle' }),
    s(w('Read the Ang', 'ਅੰਗ ਪੜ੍ਹੋ', 'अंग पढ़ें'), { k: 'rows', items: [w('Ang 1 to 8', 'ਅੰਗ 1 ਤੋਂ 8', 'अंग 1 से 8')], right: 'play', then: w('Ang 1 opens to read', 'ਅੰਗ 1 ਪੜ੍ਹਨ ਲਈ ਖੁੱਲ੍ਹਦਾ ਹੈ', 'अंग 1 पढ़ने के लिए खुलता है') }, w(
      'Press the name of the recording, not the button, to open the text of its first Ang.',
      'ਬਟਨ ਦੀ ਥਾਂ ਰਿਕਾਰਡਿੰਗ ਦਾ ਨਾਂ ਦਬਾਓ, ਉਸਦੇ ਪਹਿਲੇ ਅੰਗ ਦਾ ਪਾਠ ਖੁੱਲ੍ਹਦਾ ਹੈ।',
      'बटन की जगह रिकॉर्डिंग का नाम दबाएँ, उसके पहले अंग का पाठ खुलता है।'), { at: 'middle' }),
    s(w('The player', 'ਪਲੇਅਰ', 'प्लेयर'), { k: 'player', title: w('Sehaj Paath', 'ਸਹਿਜ ਪਾਠ', 'सहज पाठ'), press: 'next' }, w(
      'While a recording plays, the player stands at the top of this page. Pause there, or go to the next recording or the one before.',
      'ਰਿਕਾਰਡਿੰਗ ਚੱਲਦੇ ਸਮੇਂ ਪਲੇਅਰ ਇਸ ਪੇਜ ਦੇ ਉੱਪਰ ਹੁੰਦਾ ਹੈ। ਉੱਥੇ ਰੋਕੋ, ਜਾਂ ਅਗਲੀ ਜਾਂ ਪਿਛਲੀ ਰਿਕਾਰਡਿੰਗ ’ਤੇ ਜਾਓ।',
      'रिकॉर्डिंग चलते समय प्लेयर इस पेज के ऊपर रहता है। वहाँ रोकें, या अगली या पिछली रिकॉर्डिंग पर जाएँ।'), { at: 'top' }),
    s('Another Sehaj Paath', { k: 'rows', items: [ang(1), ang(2)], right: 'play' }, w(
      'When there is a paath by another reader, it stands at the end. Press a row to play it.',
      'ਜਦੋਂ ਕਿਸੇ ਹੋਰ ਪਾਠੀ ਦਾ ਪਾਠ ਹੋਵੇ, ਉਹ ਅਖੀਰ ਵਿੱਚ ਹੁੰਦਾ ਹੈ। ਚਲਾਉਣ ਲਈ ਕਿਸੇ ਨੂੰ ਦਬਾਓ।',
      'जब किसी और पाठी का पाठ हो, वह अंत में रहता है। चलाने के लिए किसी को दबाएँ।'), { at: 'end', on: ['kirtan_local'] }),
  ]),

  guide('amritvela-routine', w('Amritvela routine', 'ਅੰਮ੍ਰਿਤ ਵੇਲੇ ਦਾ ਨੇਮ', 'अमृत वेले का नियम'), 'sunrise', w(
    'Your own morning Nitnem. Choose the banis and their order once, and each morning they open one after another.',
    'ਤੁਹਾਡਾ ਆਪਣਾ ਸਵੇਰ ਦਾ ਨਿਤਨੇਮ। ਬਾਣੀਆਂ ਅਤੇ ਤਰਤੀਬ ਇੱਕ ਵਾਰ ਚੁਣੋ, ਹਰ ਸਵੇਰ ਉਹ ਇੱਕ ਤੋਂ ਬਾਅਦ ਇੱਕ ਖੁੱਲ੍ਹਣਗੀਆਂ।',
    'आपका अपना सुबह का नितनेम। बाणियाँ और उनका क्रम एक बार चुनें, हर सुबह वे एक के बाद एक खुलेंगी।'), [
    s('Start', { k: 'button', icon: 'play', tone: 'accent', then: w('The first bani opens', 'ਪਹਿਲੀ ਬਾਣੀ ਖੁੱਲ੍ਹਦੀ ਹੈ', 'पहली बाणी खुलती है') }, w(
      'Press here and your first bani opens. If you stopped on the way, the same button takes you back to that place.',
      'ਇੱਥੇ ਦਬਾਓ, ਤੁਹਾਡੀ ਪਹਿਲੀ ਬਾਣੀ ਖੁੱਲ੍ਹਦੀ ਹੈ। ਜੇ ਤੁਸੀਂ ਵਿਚਕਾਰ ਰੁਕੇ ਸੀ, ਤਾਂ ਇਹੀ ਬਟਨ ਉਸੇ ਥਾਂ ਲੈ ਜਾਂਦਾ ਹੈ।',
      'यहाँ दबाएँ, आपकी पहली बाणी खुलती है। अगर आप बीच में रुके थे, तो यही बटन उसी जगह ले जाता है।'), { at: 'top' }),
    s(w('Read again from the start', 'ਸ਼ੁਰੂ ਤੋਂ ਦੁਬਾਰਾ ਪੜ੍ਹੋ', 'शुरू से फिर पढ़ें'), { k: 'button', icon: 'refresh', tone: 'ghost' }, w(
      'When all the steps of the day are done, this button opens the first one again.',
      'ਜਦੋਂ ਦਿਨ ਦੇ ਸਾਰੇ ਕਦਮ ਪੂਰੇ ਹੋ ਜਾਣ, ਇਹ ਬਟਨ ਪਹਿਲਾ ਕਦਮ ਫਿਰ ਖੋਲ੍ਹਦਾ ਹੈ।',
      'जब दिन के सारे कदम पूरे हो जाएँ, यह बटन पहला कदम फिर खोलता है।'), { at: 'top' }),
    s(w('Banis, in order', 'ਬਾਣੀਆਂ, ਤਰਤੀਬ ਨਾਲ', 'बाणियाँ, क्रम से'), { k: 'rows', items: [JAPJI, JAAP, ANAND], numbers: true, pick: 1 }, w(
      'Your steps for the day. Press any one to open it. A tick shows what is done today.',
      'ਤੁਹਾਡੇ ਦਿਨ ਦੇ ਕਦਮ। ਕਿਸੇ ਨੂੰ ਵੀ ਖੋਲ੍ਹਣ ਲਈ ਦਬਾਓ। ਸਹੀ ਦਾ ਨਿਸ਼ਾਨ ਦੱਸਦਾ ਹੈ ਕਿ ਅੱਜ ਕੀ ਪੂਰਾ ਹੋਇਆ।',
      'आपके दिन के कदम। किसी को भी खोलने के लिए दबाएँ। सही का निशान बताता है कि आज क्या पूरा हुआ।'), { at: 'middle' }),
    s(w('Change the routine', 'ਨੇਮ ਬਦਲੋ', 'नियम बदलें'), { k: 'button', icon: 'create', tone: 'ghost', then: w('Every bani with its box', 'ਹਰ ਬਾਣੀ ਆਪਣੇ ਖਾਨੇ ਨਾਲ', 'हर बाणी अपने खाने के साथ') }, w(
      'Press here, then press a bani to put it in your routine or take it out. Press Done when you are ready.',
      'ਇੱਥੇ ਦਬਾਓ, ਫਿਰ ਬਾਣੀ ਨੂੰ ਨੇਮ ਵਿੱਚ ਪਾਉਣ ਜਾਂ ਕੱਢਣ ਲਈ ਉਸਨੂੰ ਦਬਾਓ। ਪੂਰਾ ਹੋਣ ’ਤੇ “ਹੋ ਗਿਆ” ਦਬਾਓ।',
      'यहाँ दबाएँ, फिर बाणी को नियम में डालने या निकालने के लिए उसे दबाएँ। पूरा होने पर “हो गया” दबाएँ।'), { at: 'middle' }),
    s(w('Change the order', 'ਤਰਤੀਬ ਬਦਲੋ', 'क्रम बदलें'), { k: 'rows', items: [JAAP, JAPJI], numbers: true, icon: 'chevron-up', right: 'chevron-down', pick: 1 }, w(
      'Two small arrows stand beside each bani of your routine. They move it up or down.',
      'ਤੁਹਾਡੇ ਨੇਮ ਦੀ ਹਰ ਬਾਣੀ ਨਾਲ ਦੋ ਛੋਟੇ ਤੀਰ ਹਨ। ਉਹ ਬਾਣੀ ਨੂੰ ਉੱਪਰ ਜਾਂ ਹੇਠਾਂ ਕਰਦੇ ਹਨ।',
      'आपके नियम की हर बाणी के पास दो छोटे तीर हैं। वे बाणी को ऊपर या नीचे करते हैं।'), { at: 'middle' }),
    s(w('Simran minutes', 'ਸਿਮਰਨ ਦੇ ਮਿੰਟ', 'सिमरन के मिनट'), { k: 'pills', items: [w('None', 'ਕੋਈ ਨਹੀਂ', 'कोई नहीं'), min(5), min(10), min(15)], pick: 2 }, w(
      'Add a few minutes of simran, from 5 to 30. Then choose whether it comes before the banis or after them.',
      '5 ਤੋਂ 30 ਤੱਕ, ਸਿਮਰਨ ਦੇ ਕੁਝ ਮਿੰਟ ਜੋੜੋ। ਫਿਰ ਚੁਣੋ ਕਿ ਸਿਮਰਨ ਬਾਣੀਆਂ ਤੋਂ ਪਹਿਲਾਂ ਹੋਵੇ ਜਾਂ ਬਾਅਦ ਵਿੱਚ।',
      '5 से 30 तक, सिमरन के कुछ मिनट जोड़ें। फिर चुनें कि सिमरन बाणियों से पहले हो या बाद में।'), { at: 'end' }),
    s(w('Back to the usual five', 'ਮੁੜ ਆਮ ਪੰਜ ਬਾਣੀਆਂ', 'फिर से सामान्य पाँच बाणियाँ'), { k: 'button', icon: 'refresh', tone: 'ghost' }, w(
      'After you change something, this button brings back the five banis of the morning.',
      'ਕੁਝ ਬਦਲਣ ਤੋਂ ਬਾਅਦ, ਇਹ ਬਟਨ ਸਵੇਰ ਦੀਆਂ ਪੰਜ ਬਾਣੀਆਂ ਵਾਪਸ ਲਿਆਉਂਦਾ ਹੈ।',
      'कुछ बदलने के बाद, यह बटन सुबह की पाँच बाणियाँ वापस लाता है।'), { at: 'end' }),
    s(w('Wake up to it', 'ਇਸ ਨਾਲ ਜਾਗੋ', 'इसके साथ जागें'), { k: 'button', icon: 'alarm', tone: 'ghost', label: w('Open Settings', 'ਸੈਟਿੰਗਾਂ ਖੋਲ੍ਹੋ', 'सेटिंग्स खोलें') }, w(
      'The Gurbani alarm can open this routine. Press here and turn it on in Settings.',
      'ਗੁਰਬਾਣੀ ਅਲਾਰਮ ਇਹ ਨੇਮ ਖੋਲ੍ਹ ਸਕਦਾ ਹੈ। ਇੱਥੇ ਦਬਾਓ ਅਤੇ ਸੈਟਿੰਗਾਂ ਵਿੱਚ ਇਸਨੂੰ ਚਾਲੂ ਕਰੋ।',
      'गुरबाणी अलार्म यह नियम खोल सकता है। यहाँ दबाएँ और सेटिंग्स में इसे चालू करें।'), { at: 'end', only: 'phone', on: ['kirtan_alarm'] }),
  ]),

  guide('amritvela-routine/read', w('A step of your routine', 'ਤੁਹਾਡੇ ਨੇਮ ਦਾ ਇੱਕ ਕਦਮ', 'आपके नियम का एक कदम'), 'sunrise', w(
    'One bani of your morning at a time. The top shows which step this is and how many are done today.',
    'ਤੁਹਾਡੀ ਸਵੇਰ ਦੀ ਇੱਕ-ਇੱਕ ਬਾਣੀ। ਉੱਪਰ ਦਿਸਦਾ ਹੈ ਕਿ ਇਹ ਕਿਹੜਾ ਕਦਮ ਹੈ ਅਤੇ ਅੱਜ ਕਿੰਨੇ ਪੂਰੇ ਹੋਏ।',
    'आपकी सुबह की एक-एक बाणी। ऊपर दिखता है कि यह कौन-सा कदम है और आज कितने पूरे हुए।'), [
    s(w('Stop for now', 'ਹੁਣ ਲਈ ਰੋਕੋ', 'अभी के लिए रोकें'), { k: 'button', icon: 'stop', tone: 'ghost' }, w(
      'Need a break? Press Stop. The app keeps this step, and you go on from here later today.',
      'ਰੁਕਣਾ ਹੈ? “ਰੋਕੋ” ਦਬਾਓ। ਐਪ ਇਹ ਕਦਮ ਯਾਦ ਰੱਖਦੀ ਹੈ, ਅੱਜ ਬਾਅਦ ਵਿੱਚ ਇੱਥੋਂ ਹੀ ਅੱਗੇ ਪੜ੍ਹੋ।',
      'रुकना है? “रोकें” दबाएँ। ऐप यह कदम याद रखता है, आज बाद में यहीं से आगे पढ़ें।'), { at: 'top' }),
    s(w('Skip', 'ਛੱਡੋ', 'छोड़ें'), { k: 'button', icon: 'play-skip-forward', tone: 'ghost', then: w('The next step opens', 'ਅਗਲਾ ਕਦਮ ਖੁੱਲ੍ਹਦਾ ਹੈ', 'अगला कदम खुलता है') }, w(
      'It goes to the next step. The bani you leave is not marked as read.',
      'ਇਹ ਅਗਲੇ ਕਦਮ ’ਤੇ ਜਾਂਦਾ ਹੈ। ਛੱਡੀ ਹੋਈ ਬਾਣੀ ’ਤੇ ਪੜ੍ਹੀ ਦਾ ਨਿਸ਼ਾਨ ਨਹੀਂ ਲੱਗਦਾ।',
      'यह अगले कदम पर जाता है। छोड़ी हुई बाणी पर पढ़ी का निशान नहीं लगता।'), { at: 'top' }),
    vyakhya(),
    letters(),
    s(w('Listen along', 'ਨਾਲ ਸੁਣੋ', 'साथ में सुनें'), { k: 'player', title: w('Listen along', 'ਨਾਲ ਸੁਣੋ', 'साथ में सुनें') }, w(
      'When the bani has a recording, press the round play button to hear it while you read. Other recordings are above the text.',
      'ਜਦੋਂ ਬਾਣੀ ਦੀ ਰਿਕਾਰਡਿੰਗ ਹੋਵੇ, ਪੜ੍ਹਦੇ ਹੋਏ ਸੁਣਨ ਲਈ ਗੋਲ ਬਟਨ ਦਬਾਓ। ਹੋਰ ਰਿਕਾਰਡਿੰਗਾਂ ਪਾਠ ਦੇ ਉੱਪਰ ਹਨ।',
      'जब बाणी की रिकॉर्डिंग हो, पढ़ते हुए सुनने के लिए गोल बटन दबाएँ। और रिकॉर्डिंग पाठ के ऊपर हैं।'), { at: 'foot' }),
    size(), sections(), scroll(), save(), find(), follow(), copy(),
    s(w('Next', 'ਅਗਲਾ', 'अगला'), { k: 'button', icon: 'arrow-forward', tone: 'accent', then: w('Read today', 'ਅੱਜ ਪੜ੍ਹੀ', 'आज पढ़ी') }, w(
      'At the end of the bani. It marks the bani as read today and opens the next step. The last step has Finish.',
      'ਬਾਣੀ ਦੇ ਅਖੀਰ ਵਿੱਚ। ਇਹ ਬਾਣੀ ਨੂੰ ਅੱਜ ਪੜ੍ਹੀ ਗਿਣਦਾ ਹੈ ਅਤੇ ਅਗਲਾ ਕਦਮ ਖੋਲ੍ਹਦਾ ਹੈ। ਆਖ਼ਰੀ ਕਦਮ ’ਤੇ “ਪੂਰਾ ਕਰੋ” ਹੁੰਦਾ ਹੈ।',
      'बाणी के अंत में। यह बाणी को आज पढ़ी गिनता है और अगला कदम खोलता है। आख़िरी कदम पर “पूरा करें” होता है।'), { at: 'end' }),
    s(w('Start simran', 'ਸਿਮਰਨ ਸ਼ੁਰੂ ਕਰੋ', 'सिमरन शुरू करें'), { k: 'button', icon: 'play', then: w('The minutes run', 'ਮਿੰਟ ਚੱਲਦੇ ਹਨ', 'मिनट चलते हैं') }, w(
      'If you added simran, its step has a timer. Press here to start it. It counts only while this page is open.',
      'ਜੇ ਤੁਸੀਂ ਸਿਮਰਨ ਜੋੜਿਆ ਹੈ, ਤਾਂ ਉਸ ਕਦਮ ’ਤੇ ਸਮਾਂ ਗਿਣਿਆ ਜਾਂਦਾ ਹੈ। ਸ਼ੁਰੂ ਕਰਨ ਲਈ ਇੱਥੇ ਦਬਾਓ। ਪੇਜ ਖੁੱਲ੍ਹਾ ਹੋਵੇ ਤਾਂ ਹੀ ਗਿਣਦਾ ਹੈ।',
      'अगर आपने सिमरन जोड़ा है, तो उस कदम पर समय गिना जाता है। शुरू करने के लिए यहाँ दबाएँ। पेज खुला हो तभी गिनता है।'), { at: 'middle' }),
  ]),

  guide('granths', 'Granths', 'library', w(
    'Sri Guru Granth Sahib Ji and the other granths and writings, each under its own name.',
    'ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ ਅਤੇ ਹੋਰ ਗ੍ਰੰਥ ਤੇ ਲਿਖਤਾਂ, ਹਰ ਇੱਕ ਆਪਣੇ ਨਾਂ ਹੇਠ।',
    'श्री गुरु ग्रंथ साहिब जी और दूसरे ग्रंथ और लेख, हर एक अपने नाम से।'), [
    s(w('Open a granth', 'ਗ੍ਰੰਥ ਖੋਲ੍ਹੋ', 'ग्रंथ खोलें'), { k: 'tiles', items: [['library', SGGS], ['book', DASAM], ['flame', w('Chandi di Vaar', 'ਚੰਡੀ ਦੀ ਵਾਰ', 'चंडी दी वार')], ['book', SIDH], ['reader', GURDAS], ['document-text', 'Bhai Nand Lal Ji']], pick: 0 }, w(
      'Press a name to open it. Once you have read in one, its line says where you stopped.',
      'ਖੋਲ੍ਹਣ ਲਈ ਨਾਂ ਦਬਾਓ। ਜਿਸ ਵਿੱਚੋਂ ਤੁਸੀਂ ਪੜ੍ਹਿਆ ਹੋਵੇ, ਉਸਦੇ ਹੇਠਾਂ ਲਿਖਿਆ ਹੁੰਦਾ ਹੈ ਕਿ ਤੁਸੀਂ ਕਿੱਥੇ ਰੁਕੇ ਸੀ।',
      'खोलने के लिए नाम दबाएँ। जिसमें से आपने पढ़ा हो, उसके नीचे लिखा होता है कि आप कहाँ रुके थे।'), { at: 'top' }),
    s(w('Rehitnamas and other writings', 'ਰਹਿਤਨਾਮੇ ਅਤੇ ਹੋਰ ਲਿਖਤਾਂ', 'रहितनामे और अन्य लिखतें'), { k: 'rows', items: [w('Rehitnamas and other Panthic writings', 'ਰਹਿਤਨਾਮੇ ਅਤੇ ਹੋਰ ਪੰਥਕ ਲਿਖਤਾਂ', 'रहितनामे और अन्य पंथक लिखतें')], icon: 'shield-checkmark' }, w(
      'The last name on the list. The Rehat Maryada texts are in it too.',
      'ਲਿਸਟ ਦਾ ਆਖ਼ਰੀ ਨਾਂ। ਰਹਿਤ ਮਰਯਾਦਾ ਦੇ ਪਾਠ ਵੀ ਇਸੇ ਵਿੱਚ ਹਨ।',
      'लिस्ट का आख़िरी नाम। रहित मर्यादा के पाठ भी इसी में हैं।'), { at: 'top' }),
    s(w('Banis and Amrit Keertan', 'ਬਾਣੀਆਂ ਅਤੇ ਅੰਮ੍ਰਿਤ ਕੀਰਤਨ', 'बाणियाँ और अमृत कीर्तन'), { k: 'tiles', items: [['albums', 'Banis'], ['musical-notes', KEERTAN]] }, w(
      'Banis opens every bani, in folders. Amrit Keertan opens shabads for kirtan under their headings.',
      '“ਬਾਣੀਆਂ” ਹਰ ਬਾਣੀ ਫੋਲਡਰਾਂ ਵਿੱਚ ਖੋਲ੍ਹਦਾ ਹੈ। “ਅੰਮ੍ਰਿਤ ਕੀਰਤਨ” ਕੀਰਤਨ ਦੇ ਸ਼ਬਦ ਟਾਈਟਲਾਂ ਹੇਠਾਂ ਖੋਲ੍ਹਦਾ ਹੈ।',
      '“बाणियाँ” हर बाणी फ़ोल्डरों में खोलता है। “अमृत कीर्तन” कीर्तन के शबद टाइटलों के नीचे खोलता है।'), { at: 'middle', off: ['granths_regroup'] }),
    s('Search by first letters', { k: 'search', typed: 'snkp', found: [LINE2, SHABAD] }, w(
      'Type the first letter of each word of a line. Each line that is found says which granth it is from. Press it to open it.',
      'ਪੰਗਤੀ ਦੇ ਹਰ ਸ਼ਬਦ ਦਾ ਪਹਿਲਾ ਅੱਖਰ ਲਿਖੋ। ਲੱਭੀ ਹਰ ਪੰਗਤੀ ਨਾਲ ਲਿਖਿਆ ਹੈ ਕਿ ਉਹ ਕਿਸ ਗ੍ਰੰਥ ਦੀ ਹੈ। ਖੋਲ੍ਹਣ ਲਈ ਉਸਨੂੰ ਦਬਾਓ।',
      'लाइन के हर शब्द का पहला अक्षर लिखें। मिली हर लाइन के साथ लिखा है कि वह किस ग्रंथ की है। खोलने के लिए उसे दबाएँ।'), { at: 'end' }),
    s(w('Where to search', 'ਕਿੱਥੇ ਖੋਜਣਾ ਹੈ', 'कहाँ खोजना है'), { k: 'dropdown', label: w('Where to search', 'ਕਿੱਥੇ ਖੋਜਣਾ ਹੈ', 'कहाँ खोजना है'), items: [w('All', 'ਸਾਰੇ', 'सभी'), SGGS, DASAM], pick: 1 }, w(
      'Choose one granth to look in only that one, or All to look in every one.',
      'ਸਿਰਫ਼ ਇੱਕ ਗ੍ਰੰਥ ਵਿੱਚ ਲੱਭਣ ਲਈ ਉਸਨੂੰ ਚੁਣੋ, ਜਾਂ ਹਰ ਇੱਕ ਵਿੱਚ ਲੱਭਣ ਲਈ “ਸਾਰੇ”।',
      'सिर्फ़ एक ग्रंथ में खोजने के लिए उसे चुनें, या हर एक में खोजने के लिए “सभी”।'), { at: 'end' }),
    pageLanguage(),
  ]),

  guide('granths/banis', 'Banis', 'albums', w(
    'Every bani, set in folders: Nitnem, Vaaran, Baarah Maha, Saloks, banis by raag and more.',
    'ਹਰ ਬਾਣੀ, ਫੋਲਡਰਾਂ ਵਿੱਚ ਰੱਖੀ ਹੋਈ: ਨਿਤਨੇਮ, ਵਾਰਾਂ, ਬਾਰਹ ਮਾਹਾ, ਸਲੋਕ, ਰਾਗਾਂ ਦੇ ਹਿਸਾਬ ਨਾਲ ਬਾਣੀਆਂ ਅਤੇ ਹੋਰ।',
    'हर बाणी, फ़ोल्डरों में रखी हुई: नितनेम, वारां, बारह माहा, सलोक, रागों के हिसाब से बाणियाँ और भी।'), [
    s(w('Search', 'ਖੋਜ', 'खोज'), { k: 'search', typed: 'aarti', found: [AARTI] }, w(
      'Type the name of a bani and it is found in whichever folder it is.',
      'ਬਾਣੀ ਦਾ ਨਾਂ ਲਿਖੋ, ਉਹ ਜਿਸ ਵੀ ਫੋਲਡਰ ਵਿੱਚ ਹੋਵੇ, ਲੱਭ ਜਾਂਦੀ ਹੈ।',
      'बाणी का नाम लिखें, वह जिस भी फ़ोल्डर में हो, मिल जाती है।'), { at: 'top', on: ['search_scopes'] }),
    s(w('Open a folder', 'ਫੋਲਡਰ ਖੋਲ੍ਹੋ', 'फ़ोल्डर खोलें'), { k: 'rows', items: ['Nitnem', w('Vaaran', 'ਵਾਰਾਂ', 'वारां'), w('Saloks', 'ਸਲੋਕ', 'सलोक')], pick: 1 }, w(
      'Press a folder to see its banis, then press a bani to read it. The number says how many banis are in it.',
      'ਫੋਲਡਰ ਦਬਾ ਕੇ ਉਸਦੀਆਂ ਬਾਣੀਆਂ ਵੇਖੋ, ਫਿਰ ਪੜ੍ਹਨ ਲਈ ਬਾਣੀ ਦਬਾਓ। ਨੰਬਰ ਦੱਸਦਾ ਹੈ ਕਿ ਉਸ ਵਿੱਚ ਕਿੰਨੀਆਂ ਬਾਣੀਆਂ ਹਨ।',
      'फ़ोल्डर दबाकर उसकी बाणियाँ देखें, फिर पढ़ने के लिए बाणी दबाएँ। नंबर बताता है कि उसमें कितनी बाणियाँ हैं।'), { at: 'middle' }),
  ]),

  guide('granths/folder', w('A folder of banis', 'ਬਾਣੀਆਂ ਦਾ ਫੋਲਡਰ', 'बाणियों का फ़ोल्डर'), 'folder', w(
    'One folder at a time: banis, more folders, or the headings of Amrit Keertan.',
    'ਇੱਕ ਵੇਲੇ ਇੱਕ ਫੋਲਡਰ: ਬਾਣੀਆਂ, ਹੋਰ ਫੋਲਡਰ, ਜਾਂ ਅੰਮ੍ਰਿਤ ਕੀਰਤਨ ਦੇ ਟਾਈਟਲ।',
    'एक समय में एक फ़ोल्डर: बाणियाँ, और फ़ोल्डर, या अमृत कीर्तन के टाइटल।'), [
    s(w('Search this list', 'ਇਸ ਸੂਚੀ ਵਿੱਚ ਖੋਜੋ', 'इस सूची में खोजें'), { k: 'search', typed: 'sukhmani', found: [SUKHMANI] }, w(
      'A long list has a box at the top. Type a part of the name and only the names that match stay.',
      'ਲੰਮੀ ਲਿਸਟ ਦੇ ਉੱਪਰ ਇੱਕ ਡੱਬਾ ਹੁੰਦਾ ਹੈ। ਨਾਂ ਦਾ ਕੁਝ ਹਿੱਸਾ ਲਿਖੋ, ਸਿਰਫ਼ ਮਿਲਦੇ ਨਾਂ ਰਹਿਣਗੇ।',
      'लंबी लिस्ट के ऊपर एक डिब्बा होता है। नाम का कुछ हिस्सा लिखें, सिर्फ़ मिलते नाम रहेंगे।'), { at: 'top' }),
    s(w('Open a folder', 'ਫੋਲਡਰ ਖੋਲ੍ਹੋ', 'फ़ोल्डर खोलें'), { k: 'rows', items: ['Nitnem', DASAM, w('Vaaran', 'ਵਾਰਾਂ', 'वारां')], icon: 'albums', pick: 2 }, w(
      'Press a folder to see the banis in it. The small line says how many there are.',
      'ਫੋਲਡਰ ਦਬਾਓ ਅਤੇ ਉਸ ਵਿਚਲੀਆਂ ਬਾਣੀਆਂ ਵੇਖੋ। ਛੋਟੀ ਲਾਈਨ ਦੱਸਦੀ ਹੈ ਕਿ ਕਿੰਨੀਆਂ ਹਨ।',
      'फ़ोल्डर दबाएँ और उसमें रखी बाणियाँ देखें। छोटी लाइन बताती है कि कितनी हैं।'), { at: 'middle' }),
    s(w('Read a bani', 'ਬਾਣੀ ਪੜ੍ਹੋ', 'बाणी पढ़ें'), { k: 'rows', items: [JAAP, w('Chandi di Vaar', 'ਚੰਡੀ ਦੀ ਵਾਰ', 'चंडी दी वार')], right: 'none', pick: 0 }, w(
      'Press the name of a bani to read it. At its end, one press opens the next one of this folder.',
      'ਪੜ੍ਹਨ ਲਈ ਬਾਣੀ ਦਾ ਨਾਂ ਦਬਾਓ। ਉਸਦੇ ਅਖੀਰ ਵਿੱਚ ਇੱਕ ਵਾਰ ਦਬਾਉਣ ’ਤੇ ਇਸ ਫੋਲਡਰ ਦੀ ਅਗਲੀ ਬਾਣੀ ਖੁੱਲ੍ਹਦੀ ਹੈ।',
      'पढ़ने के लिए बाणी का नाम दबाएँ। उसके अंत में एक बार दबाने पर इस फ़ोल्डर की अगली बाणी खुलती है।'), { at: 'middle' }),
    heart(), plus(),
    s(KEERTAN, { k: 'rows', items: [w('A heading', 'ਇੱਕ ਟਾਈਟਲ', 'एक टाइटल'), w('Another heading', 'ਇੱਕ ਹੋਰ ਟਾਈਟਲ', 'एक और टाइटल')], icon: 'musical-notes', pick: 0 }, w(
      'In the Amrit Keertan folder each row is a heading. Press it to see its shabads.',
      'ਅੰਮ੍ਰਿਤ ਕੀਰਤਨ ਦੇ ਫੋਲਡਰ ਵਿੱਚ ਹਰ ਕਤਾਰ ਇੱਕ ਟਾਈਟਲ ਹੈ। ਉਸਦੇ ਸ਼ਬਦ ਵੇਖਣ ਲਈ ਉਸਨੂੰ ਦਬਾਓ।',
      'अमृत कीर्तन के फ़ोल्डर में हर कतार एक टाइटल है। उसके शबद देखने के लिए उसे दबाएँ।'), { at: 'middle' }),
  ]),

  guide('granths/source', w('Inside a granth', 'ਗ੍ਰੰਥ ਦੇ ਅੰਦਰ', 'ग्रंथ के अंदर'), 'book', w(
    'The parts of one granth or writing, in their own order. Press a part to read it.',
    'ਇੱਕ ਗ੍ਰੰਥ ਜਾਂ ਲਿਖਤ ਦੇ ਭਾਗ, ਆਪਣੀ ਤਰਤੀਬ ਵਿੱਚ। ਪੜ੍ਹਨ ਲਈ ਕਿਸੇ ਭਾਗ ਨੂੰ ਦਬਾਓ।',
    'एक ग्रंथ या लेख के भाग, अपने क्रम में। पढ़ने के लिए किसी भाग को दबाएँ।'), [
    s(w('Go to a page', 'ਪੇਜ ’ਤੇ ਜਾਓ', 'पेज पर जाएँ'), { k: 'form', fields: [w('Page, 1 to 1428', 'ਪੇਜ, 1 ਤੋਂ 1428', 'पेज, 1 से 1428')], send: 'Go' }, w(
      'In Dasam Bani: type the number of a page, then press Go.',
      'ਦਸਮ ਬਾਣੀ ਵਿੱਚ: ਪੇਜ ਦਾ ਨੰਬਰ ਲਿਖੋ, ਫਿਰ “ਜਾਓ” ਦਬਾਓ।',
      'दसम बाणी में: पेज का नंबर लिखें, फिर “जाएँ” दबाएँ।'), { at: 'top' }),
    s(w('Where some texts begin', 'ਕੁਝ ਲਿਖਤਾਂ ਕਿੱਥੋਂ ਸ਼ੁਰੂ ਹੁੰਦੀਆਂ ਹਨ', 'कुछ पाठ कहाँ से शुरू होते हैं'), { k: 'rows', items: [JAAP, 'Zafarnama'], pick: 1 }, w(
      'In Dasam Bani: press a name and the page where it begins opens.',
      'ਦਸਮ ਬਾਣੀ ਵਿੱਚ: ਨਾਂ ਦਬਾਓ, ਜਿਸ ਪੇਜ ਤੋਂ ਉਹ ਸ਼ੁਰੂ ਹੁੰਦੀ ਹੈ ਉਹ ਖੁੱਲ੍ਹਦਾ ਹੈ।',
      'दसम बाणी में: नाम दबाएँ, जिस पेज से वह शुरू होती है वह खुलता है।'), { at: 'middle' }),
    s('Banis', { k: 'rows', items: [w('Chandi di Vaar', 'ਚੰਡੀ ਦੀ ਵਾਰ', 'चंडी दी वार'), DASAM] }, w(
      'At the end of Dasam Bani: read a whole bani of it by itself, without looking for its pages.',
      'ਦਸਮ ਬਾਣੀ ਦੇ ਅਖੀਰ ਵਿੱਚ: ਪੇਜ ਲੱਭੇ ਬਿਨਾਂ ਉਸਦੀ ਕੋਈ ਪੂਰੀ ਬਾਣੀ ਵੱਖਰੀ ਪੜ੍ਹੋ।',
      'दसम बाणी के अंत में: पेज ढूँढे बिना उसकी कोई पूरी बाणी अलग से पढ़ें।'), { at: 'end' }),
    s(w('The Vaaran', 'ਵਾਰਾਂ', 'वारां'), { k: 'rows', items: [w('Vaar 1', 'ਵਾਰ 1', 'वार 1'), w('Vaar 2', 'ਵਾਰ 2', 'वार 2'), w('Vaar 3', 'ਵਾਰ 3', 'वार 3')], pick: 1 }, w(
      'For Bhai Gurdas Ji and Bhai Gurdas Singh Ji: press a Vaar to read it.',
      'ਭਾਈ ਗੁਰਦਾਸ ਜੀ ਅਤੇ ਭਾਈ ਗੁਰਦਾਸ ਸਿੰਘ ਜੀ ਲਈ: ਪੜ੍ਹਨ ਲਈ ਕੋਈ ਵਾਰ ਦਬਾਓ।',
      'भाई गुरदास जी और भाई गुरदास सिंह जी के लिए: पढ़ने के लिए कोई वार दबाएँ।'), { at: 'middle' }),
    s(w('Sections', 'ਭਾਗ', 'भाग'), { k: 'pills', items: [w('Section 1', 'ਭਾਗ 1', 'भाग 1'), w('Section 2', 'ਭਾਗ 2', 'भाग 2'), w('Section 3', 'ਭਾਗ 3', 'भाग 3')], pick: 1 }, w(
      'For Bhai Nand Lal Ji and the Rehitnamas: open a group, such as Sections 1 to 50, then press the number to read it.',
      'ਭਾਈ ਨੰਦ ਲਾਲ ਜੀ ਅਤੇ ਰਹਿਤਨਾਮਿਆਂ ਲਈ: ਪਹਿਲਾਂ ਇੱਕ ਹਿੱਸਾ ਖੋਲ੍ਹੋ, ਜਿਵੇਂ ਭਾਗ 1 ਤੋਂ 50, ਫਿਰ ਪੜ੍ਹਨ ਲਈ ਨੰਬਰ ਦਬਾਓ।',
      'भाई नंद लाल जी और रहितनामों के लिए: पहले एक हिस्सा खोलें, जैसे भाग 1 से 50, फिर पढ़ने के लिए नंबर दबाएँ।'), { at: 'middle' }),
    s(w('Rehat Maryada texts', 'ਰਹਿਤ ਮਰਯਾਦਾ ਪਾਠ', 'रहित मर्यादा पाठ'), { k: 'rows', items: [w('Rehat Maryada texts', 'ਰਹਿਤ ਮਰਯਾਦਾ ਪਾਠ', 'रहित मर्यादा पाठ')] }, w(
      'At the end of the Rehitnamas page. Press a text to see its chapters.',
      'ਰਹਿਤਨਾਮਿਆਂ ਵਾਲੇ ਪੇਜ ਦੇ ਅਖੀਰ ਵਿੱਚ। ਕਿਸੇ ਪਾਠ ਨੂੰ ਦਬਾ ਕੇ ਉਸਦੇ ਚੈਪਟਰ ਵੇਖੋ।',
      'रहितनामों वाले पेज के अंत में। किसी पाठ को दबाकर उसके चैप्टर देखें।'), { at: 'end' }),
    pageLanguage(),
  ]),

  guide('granths/keertan', KEERTAN, 'musical-notes', w(
    'Shabads for kirtan, kept under headings. This page shows the shabads of one heading.',
    'ਕੀਰਤਨ ਲਈ ਸ਼ਬਦ, ਟਾਈਟਲਾਂ ਹੇਠਾਂ। ਇਹ ਪੇਜ ਇੱਕ ਟਾਈਟਲ ਦੇ ਸ਼ਬਦ ਵਿਖਾਉਂਦਾ ਹੈ।',
    'कीर्तन के लिए शबद, टाइटलों के नीचे। यह पेज एक टाइटल के शबद दिखाता है।'), [
    s(w('Search', 'ਖੋਜ', 'खोज'), { k: 'search', typed: 'ਨਾਮ', found: [SHABAD] }, w(
      'Type a word in the box and only the lines of this list that have it stay.',
      'ਡੱਬੇ ਵਿੱਚ ਕੋਈ ਸ਼ਬਦ ਲਿਖੋ, ਇਸ ਲਿਸਟ ਵਿੱਚ ਸਿਰਫ਼ ਉਸ ਸ਼ਬਦ ਵਾਲੀਆਂ ਪੰਗਤੀਆਂ ਰਹਿਣਗੀਆਂ।',
      'डिब्बे में कोई शब्द लिखें, इस लिस्ट में सिर्फ़ उस शब्द वाली लाइनें रहेंगी।'), { at: 'top', on: ['search_scopes'] }),
    s(w('Choose a heading', 'ਟਾਈਟਲ ਚੁਣੋ', 'टाइटल चुनें'), { k: 'rows', items: [w('A heading', 'ਇੱਕ ਟਾਈਟਲ', 'एक टाइटल'), w('Another heading', 'ਇੱਕ ਹੋਰ ਟਾਈਟਲ', 'एक और टाइटल')], numbers: true }, w(
      'Press a heading to see the shabads that belong to it.',
      'ਕਿਸੇ ਟਾਈਟਲ ਨੂੰ ਦਬਾਓ ਅਤੇ ਉਸਦੇ ਸ਼ਬਦ ਵੇਖੋ।',
      'किसी टाइटल को दबाएँ और उसके शबद देखें।'), { at: 'middle', off: ['granths_regroup'] }),
    s(w('Read a shabad', 'ਸ਼ਬਦ ਪੜ੍ਹੋ', 'शबद पढ़ें'), { k: 'rows', items: [SHABAD, SHABAD2], pick: 0 }, w(
      'Press a shabad to read it. The page that opens also says which granth it comes from.',
      'ਪੜ੍ਹਨ ਲਈ ਸ਼ਬਦ ਦਬਾਓ। ਜੋ ਪੇਜ ਖੁੱਲ੍ਹਦਾ ਹੈ, ਉਸ ’ਤੇ ਇਹ ਵੀ ਲਿਖਿਆ ਹੈ ਕਿ ਸ਼ਬਦ ਕਿਸ ਗ੍ਰੰਥ ਦਾ ਹੈ।',
      'पढ़ने के लिए शबद दबाएँ। जो पेज खुलता है, उस पर यह भी लिखा है कि शबद किस ग्रंथ का है।'), { at: 'middle' }),
  ]),

  guide('granths/read', w('Reading a granth', 'ਗ੍ਰੰਥ ਪੜ੍ਹਨਾ', 'ग्रंथ पढ़ना'), 'reader', w(
    'Read the text here. The app keeps your place, and what you opened can be read again without internet.',
    'ਪਾਠ ਇੱਥੇ ਪੜ੍ਹੋ। ਐਪ ਤੁਹਾਡੀ ਥਾਂ ਯਾਦ ਰੱਖਦੀ ਹੈ, ਅਤੇ ਜੋ ਤੁਸੀਂ ਖੋਲ੍ਹਿਆ ਉਹ ਬਿਨਾਂ ਇੰਟਰਨੈੱਟ ਵੀ ਪੜ੍ਹਿਆ ਜਾ ਸਕਦਾ ਹੈ।',
    'पाठ यहाँ पढ़ें। ऐप आपकी जगह याद रखता है, और जो आपने खोला उसे बिना इंटरनेट भी पढ़ा जा सकता है।'), [
    s(w('Version', 'ਰੂਪ', 'रूप'), { k: 'pills', items: [w('Medium', 'ਦਰਮਿਆਨਾ', 'मध्यम'), w('Taksal', 'ਟਕਸਾਲ', 'टकसाल')], pick: 1 }, w(
      'Some banis are read in a shorter or a longer form. Where there is more than one, choose yours here.',
      'ਕੁਝ ਬਾਣੀਆਂ ਛੋਟੇ ਜਾਂ ਲੰਮੇ ਰੂਪ ਵਿੱਚ ਪੜ੍ਹੀਆਂ ਜਾਂਦੀਆਂ ਹਨ। ਜਿੱਥੇ ਇੱਕ ਤੋਂ ਵੱਧ ਰੂਪ ਹੋਣ, ਆਪਣਾ ਇੱਥੇ ਚੁਣੋ।',
      'कुछ बाणियाँ छोटे या लंबे रूप में पढ़ी जाती हैं। जहाँ एक से ज़्यादा रूप हों, अपना यहाँ चुनें।'), { at: 'top' }),
    s(w('Read along with kirtan', 'ਕੀਰਤਨ ਨਾਲ ਪੜ੍ਹੋ', 'कीर्तन के साथ पढ़ें'), { k: 'button', icon: 'musical-notes', tone: 'ghost', label: w('Read along with kirtan in Kirtan Pothi', 'ਕੀਰਤਨ ਪੋਥੀ ਵਿੱਚ ਕੀਰਤਨ ਨਾਲ ਪੜ੍ਹੋ', 'कीर्तन पोथी में कीर्तन के साथ पढ़ें') }, w(
      'A shabad opened from Amrit Keertan can have this button. It opens the shabad beside its kirtan.',
      'ਅੰਮ੍ਰਿਤ ਕੀਰਤਨ ਵਿੱਚੋਂ ਖੋਲ੍ਹੇ ਸ਼ਬਦ ’ਤੇ ਇਹ ਬਟਨ ਹੋ ਸਕਦਾ ਹੈ। ਇਹ ਸ਼ਬਦ ਨੂੰ ਉਸਦੇ ਕੀਰਤਨ ਨਾਲ ਖੋਲ੍ਹਦਾ ਹੈ।',
      'अमृत कीर्तन से खोले शबद पर यह बटन हो सकता है। यह शबद को उसके कीर्तन के साथ खोलता है।'), { at: 'top', on: ['pothi'] }),
    s(w('Listen to the paath', 'ਪਾਠ ਸੁਣੋ', 'पाठ सुनें'), { k: 'rows', items: [w('Listen to the paath', 'ਪਾਠ ਸੁਣੋ', 'पाठ सुनें')], icon: 'headset', right: 'chevron-down' }, w(
      'When there is a recording, it is above the text. Press here to see the list, and press one to hear it.',
      'ਜਦੋਂ ਰਿਕਾਰਡਿੰਗ ਹੋਵੇ, ਉਹ ਪਾਠ ਦੇ ਉੱਪਰ ਹੁੰਦੀ ਹੈ। ਲਿਸਟ ਵੇਖਣ ਲਈ ਇੱਥੇ ਦਬਾਓ, ਅਤੇ ਸੁਣਨ ਲਈ ਕਿਸੇ ਇੱਕ ਨੂੰ।',
      'जब रिकॉर्डिंग हो, वह पाठ के ऊपर रहती है। लिस्ट देखने के लिए यहाँ दबाएँ, और सुनने के लिए किसी एक को।'), { at: 'top', on: ['paath_audio'] }),
    letters(), size(), sections(), scroll(), save(), find(), follow(), copy(),
    s(w('Next', 'ਅਗਲਾ', 'अगला'), { k: 'button', icon: 'chevron-forward', tone: 'accent' }, w(
      'At the end of a page or a Vaar. Next opens the one that follows, and Previous the one before.',
      'ਪੇਜ ਜਾਂ ਵਾਰ ਦੇ ਅਖੀਰ ਵਿੱਚ। “ਅਗਲਾ” ਅੱਗੇ ਵਾਲਾ ਖੋਲ੍ਹਦਾ ਹੈ, ਅਤੇ “ਪਿਛਲਾ” ਪਹਿਲਾਂ ਵਾਲਾ।',
      'पेज या वार के अंत में। “अगला” आगे वाला खोलता है, और “पिछला” पहले वाला।'), { at: 'end' }),
    s('Read the next bani', { k: 'button', icon: 'arrow-forward', tone: 'accent' }, w(
      'When you opened a bani from a list, its end has this button. The next bani of the list opens.',
      'ਜਦੋਂ ਬਾਣੀ ਕਿਸੇ ਲਿਸਟ ਵਿੱਚੋਂ ਖੋਲ੍ਹੀ ਹੋਵੇ, ਉਸਦੇ ਅਖੀਰ ਵਿੱਚ ਇਹ ਬਟਨ ਹੁੰਦਾ ਹੈ। ਲਿਸਟ ਦੀ ਅਗਲੀ ਬਾਣੀ ਖੁੱਲ੍ਹਦੀ ਹੈ।',
      'जब बाणी किसी लिस्ट से खोली हो, उसके अंत में यह बटन होता है। लिस्ट की अगली बाणी खुलती है।'), { at: 'end' }),
  ]),

  guide('granths/rehat', w('Rehat Maryada', 'ਰਹਿਤ ਮਰਯਾਦਾ', 'रहित मर्यादा'), 'shield-checkmark', w(
    'A Rehat Maryada text, chapter by chapter, in plain large letters.',
    'ਰਹਿਤ ਮਰਯਾਦਾ ਦਾ ਪਾਠ, ਚੈਪਟਰ ਚੈਪਟਰ ਕਰਕੇ, ਸਾਫ਼ ਵੱਡੇ ਅੱਖਰਾਂ ਵਿੱਚ।',
    'रहित मर्यादा का पाठ, चैप्टर-चैप्टर करके, साफ़ बड़े अक्षरों में।'), [
    s(w('Open a chapter', 'ਚੈਪਟਰ ਖੋਲ੍ਹੋ', 'चैप्टर खोलें'), { k: 'rows', items: [w('Chapter one', 'ਪਹਿਲਾ ਚੈਪਟਰ', 'पहला चैप्टर'), w('Chapter two', 'ਦੂਜਾ ਚੈਪਟਰ', 'दूसरा चैप्टर')], numbers: true, pick: 0 }, w(
      'Press a chapter to read it. A chapter you have opened once can be read again without internet.',
      'ਪੜ੍ਹਨ ਲਈ ਚੈਪਟਰ ਦਬਾਓ। ਇੱਕ ਵਾਰ ਖੋਲ੍ਹਿਆ ਚੈਪਟਰ ਬਿਨਾਂ ਇੰਟਰਨੈੱਟ ਵੀ ਪੜ੍ਹਿਆ ਜਾ ਸਕਦਾ ਹੈ।',
      'पढ़ने के लिए चैप्टर दबाएँ। एक बार खोला चैप्टर बिना इंटरनेट भी पढ़ा जा सकता है।'), { at: 'middle' }),
  ]),

  guide('granths/sidhgosht', SIDH, 'chatbubbles', w(
    'The talk of Guru Nanak Dev Ji with the Siddhs, on Ang 938 to 946 of Sri Guru Granth Sahib Ji.',
    'ਗੁਰੂ ਨਾਨਕ ਦੇਵ ਜੀ ਦੀ ਸਿੱਧਾਂ ਨਾਲ ਗੱਲਬਾਤ, ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ ਦੇ ਅੰਗ 938 ਤੋਂ 946।',
    'गुरु नानक देव जी की सिद्धों से बातचीत, श्री गुरु ग्रंथ साहिब जी के अंग 938 से 946।'), [
    s(w('Read, Ang by Ang', 'ਅੰਗ ਅੰਗ ਕਰਕੇ ਪੜ੍ਹੋ', 'अंग-अंग करके पढ़ें'), { k: 'tiles', items: [['book', ang(938)], ['book', ang(939)], ['book', ang(940)]], pick: 0 }, w(
      'Press an Ang to read it with its meaning in Punjabi, Hindi or English.',
      'ਪੰਜਾਬੀ, ਹਿੰਦੀ ਜਾਂ ਅੰਗਰੇਜ਼ੀ ਅਰਥਾਂ ਨਾਲ ਪੜ੍ਹਨ ਲਈ ਅੰਗ ਦਬਾਓ।',
      'पंजाबी, हिंदी या अंग्रेज़ी अर्थ के साथ पढ़ने के लिए अंग दबाएँ।'), { at: 'top' }),
    s('Listen', { k: 'rows', items: [SIDH], icon: 'musical-notes' }, w(
      'Two recordings from SikhLive are at the end. Press one to hear it.',
      'ਅਖੀਰ ਵਿੱਚ ਸਿੱਖਲਾਈਵ ਦੀਆਂ ਦੋ ਰਿਕਾਰਡਿੰਗਾਂ ਹਨ। ਸੁਣਨ ਲਈ ਕਿਸੇ ਇੱਕ ਨੂੰ ਦਬਾਓ।',
      'अंत में सिखलाइव की दो रिकॉर्डिंग हैं। सुनने के लिए किसी एक को दबाएँ।'), { at: 'end' }),
  ]),

  guide('vyakhya', 'Vyakhya', 'headset', w(
    'The banis and Sri Guru Granth Sahib Ji explained, to hear or to read. Each row says how much there is.',
    'ਬਾਣੀਆਂ ਅਤੇ ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ ਦੀ ਵਿਆਖਿਆ, ਸੁਣਨ ਜਾਂ ਪੜ੍ਹਨ ਲਈ। ਹਰ ਕਤਾਰ ਦੱਸਦੀ ਹੈ ਕਿ ਕਿੰਨੀ ਹੈ।',
    'बाणियों और श्री गुरु ग्रंथ साहिब जी की व्याख्या, सुनने या पढ़ने के लिए। हर कतार बताती है कि कितनी है।'), [
    s('Language', { k: 'pills', items: ['All', 'Punjabi', 'English'], pick: 1 }, w(
      'When there is katha in more than one language, choose yours here.',
      'ਜਦੋਂ ਕਥਾ ਇੱਕ ਤੋਂ ਵੱਧ ਭਾਸ਼ਾਵਾਂ ਵਿੱਚ ਹੋਵੇ, ਆਪਣੀ ਭਾਸ਼ਾ ਇੱਥੇ ਚੁਣੋ।',
      'जब कथा एक से ज़्यादा भाषाओं में हो, अपनी भाषा यहाँ चुनें।'), { at: 'top' }),
    s('Speaker', { k: 'dropdown', label: 'Speaker', items: ['All speakers', w('Giani Sant Singh Maskeen', 'ਗਿਆਨੀ ਸੰਤ ਸਿੰਘ ਮਸਕੀਨ', 'ज्ञानी संत सिंह मसकीन')], pick: 1 }, w(
      'Choose a speaker, and each row says how much of their katha there is.',
      'ਕੋਈ ਕਥਾਵਾਚਕ ਚੁਣੋ, ਹਰ ਕਤਾਰ ਦੱਸੇਗੀ ਕਿ ਉਨ੍ਹਾਂ ਦੀ ਕਿੰਨੀ ਕਥਾ ਹੈ।',
      'कोई कथावाचक चुनें, हर कतार बताएगी कि उनकी कितनी कथा है।'), { at: 'top' }),
    s('Nitnem banis', { k: 'rows', items: [JAPJI, JAAP, ANAND], icon: 'headset', pick: 0 }, w(
      'Press a bani to open its vyakhya.',
      'ਕਿਸੇ ਬਾਣੀ ਨੂੰ ਦਬਾਓ, ਉਸਦੀ ਵਿਆਖਿਆ ਖੁੱਲ੍ਹਦੀ ਹੈ।',
      'किसी बाणी को दबाएँ, उसकी व्याख्या खुलती है।'), { at: 'middle' }),
    s('Guru Granth Sahib by Ang', { k: 'rows', items: [w('Ang 14 to 93', 'ਅੰਗ 14 ਤੋਂ 93', 'अंग 14 से 93'), w('Ang 94 to 150', 'ਅੰਗ 94 ਤੋਂ 150', 'अंग 94 से 150')], icon: 'headset', pick: 1 }, w(
      'Every raag stands here with its Angs. Press one to open the vyakhya of that part.',
      'ਹਰ ਰਾਗ ਇੱਥੇ ਆਪਣੇ ਅੰਗਾਂ ਨਾਲ ਹੈ। ਉਸ ਹਿੱਸੇ ਦੀ ਵਿਆਖਿਆ ਖੋਲ੍ਹਣ ਲਈ ਕਿਸੇ ਨੂੰ ਦਬਾਓ।',
      'हर राग यहाँ अपने अंगों के साथ है। उस हिस्से की व्याख्या खोलने के लिए किसी को दबाएँ।'), { at: 'end' }),
    player(),
  ], ['Katha', 'Nitnem banis']),

  guide('vyakhya/topic', w('Vyakhya of one bani', 'ਇੱਕ ਬਾਣੀ ਦੀ ਵਿਆਖਿਆ', 'एक बाणी की व्याख्या'), 'headset', w(
    'All the katha and the written vyakhya for one bani, or for one part of Sri Guru Granth Sahib Ji.',
    'ਇੱਕ ਬਾਣੀ ਦੀ, ਜਾਂ ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ ਦੇ ਇੱਕ ਹਿੱਸੇ ਦੀ, ਸਾਰੀ ਕਥਾ ਅਤੇ ਲਿਖੀ ਹੋਈ ਵਿਆਖਿਆ।',
    'एक बाणी की, या श्री गुरु ग्रंथ साहिब जी के एक हिस्से की, सारी कथा और लिखी हुई व्याख्या।'), [
    s('Language', { k: 'pills', items: ['All', 'Punjabi', 'English'], pick: 1 }, w(
      'When there is katha in more than one language, choose yours here.',
      'ਜਦੋਂ ਕਥਾ ਇੱਕ ਤੋਂ ਵੱਧ ਭਾਸ਼ਾਵਾਂ ਵਿੱਚ ਹੋਵੇ, ਆਪਣੀ ਭਾਸ਼ਾ ਇੱਥੇ ਚੁਣੋ।',
      'जब कथा एक से ज़्यादा भाषाओं में हो, अपनी भाषा यहाँ चुनें।'), { at: 'top' }),
    s('Listen to vyakhya', { k: 'button', icon: 'play', tone: 'accent' }, w(
      'Press here and the katha begins. The next time, it goes on from where you stopped.',
      'ਇੱਥੇ ਦਬਾਓ, ਕਥਾ ਸ਼ੁਰੂ ਹੁੰਦੀ ਹੈ। ਅਗਲੀ ਵਾਰ ਇਹ ਉੱਥੋਂ ਹੀ ਚੱਲਦੀ ਹੈ ਜਿੱਥੇ ਤੁਸੀਂ ਰੁਕੇ ਸੀ।',
      'यहाँ दबाएँ, कथा शुरू होती है। अगली बार यह वहीं से चलती है जहाँ आप रुके थे।'), { at: 'top' }),
    player(),
    s('Speaker', { k: 'pills', items: [w('Giani Sant Singh Maskeen', 'ਗਿਆਨੀ ਸੰਤ ਸਿੰਘ ਮਸਕੀਨ', 'ज्ञानी संत सिंह मसकीन'), w('Bhai Pinderpal Singh', 'ਭਾਈ ਪਿੰਦਰਪਾਲ ਸਿੰਘ', 'भाई पिंदरपाल सिंह')], pick: 1 }, w(
      'Choose whose katha you want to hear. The app remembers it for this bani.',
      'ਚੁਣੋ ਕਿ ਤੁਸੀਂ ਕਿਸ ਦੀ ਕਥਾ ਸੁਣਨੀ ਹੈ। ਐਪ ਇਸ ਬਾਣੀ ਲਈ ਇਹ ਯਾਦ ਰੱਖਦੀ ਹੈ।',
      'चुनें कि आप किसकी कथा सुनना चाहते हैं। ऐप इस बाणी के लिए यह याद रखता है।'), { at: 'middle' }),
    s('Play next', { k: 'rows', items: [w('Katha, part 1', 'ਕਥਾ, ਭਾਗ 1', 'कथा, भाग 1'), w('Katha, part 2', 'ਕਥਾ, ਭਾਗ 2', 'कथा, भाग 2'), w('Katha, part 3', 'ਕਥਾ, ਭਾਗ 3', 'कथा, भाग 3')], right: 'play', pick: 1 }, w(
      'The parts of this katha. Press any part to play it. When there are many, a button below shows all of them.',
      'ਇਸ ਕਥਾ ਦੇ ਭਾਗ। ਚਲਾਉਣ ਲਈ ਕੋਈ ਵੀ ਭਾਗ ਦਬਾਓ। ਜਦੋਂ ਭਾਗ ਬਹੁਤ ਹੋਣ, ਹੇਠਲਾ ਬਟਨ ਸਾਰੇ ਵਿਖਾਉਂਦਾ ਹੈ।',
      'इस कथा के भाग। चलाने के लिए कोई भी भाग दबाएँ। जब भाग बहुत हों, नीचे का बटन सारे दिखाता है।'), { at: 'middle' }),
    s('Sleep timer', { k: 'pills', items: ['Off', min(15), min(30), min(60)], pick: 2 }, w(
      'Listening in bed? Choose 15, 30 or 60 minutes and the sound stops by itself.',
      'ਸੌਣ ਵੇਲੇ ਸੁਣ ਰਹੇ ਹੋ? 15, 30 ਜਾਂ 60 ਮਿੰਟ ਚੁਣੋ, ਆਵਾਜ਼ ਆਪੇ ਬੰਦ ਹੋ ਜਾਵੇਗੀ।',
      'सोते समय सुन रहे हैं? 15, 30 या 60 मिनट चुनें, आवाज़ अपने आप बंद हो जाएगी।'), { at: 'middle' }),
    s(w('More katha', 'ਹੋਰ ਕਥਾ', 'और कथा'), { k: 'rows', items: [w('Katha from another place', 'ਹੋਰ ਥਾਂ ਤੋਂ ਕਥਾ', 'दूसरी जगह से कथा')], right: 'play' }, w(
      'More katha for this bani, kept by others. Press a row to open it. A small line says where it plays.',
      'ਇਸ ਬਾਣੀ ਦੀ ਹੋਰ ਕਥਾ, ਜੋ ਹੋਰਾਂ ਨੇ ਰੱਖੀ ਹੈ। ਖੋਲ੍ਹਣ ਲਈ ਕਤਾਰ ਦਬਾਓ। ਛੋਟੀ ਲਾਈਨ ਦੱਸਦੀ ਹੈ ਕਿ ਇਹ ਕਿੱਥੇ ਚੱਲਦੀ ਹੈ।',
      'इस बाणी की और कथा, जो दूसरों ने रखी है। खोलने के लिए कतार दबाएँ। छोटी लाइन बताती है कि यह कहाँ चलती है।'), { at: 'end' }),
    s('Read the written vyakhya', { k: 'button', icon: 'book', tone: 'ghost' }, w(
      'If you like to read, press here for the written vyakhya of Prof. Sahib Singh.',
      'ਜੇ ਤੁਸੀਂ ਪੜ੍ਹਨਾ ਚਾਹੁੰਦੇ ਹੋ, ਪ੍ਰੋ. ਸਾਹਿਬ ਸਿੰਘ ਦੀ ਲਿਖੀ ਹੋਈ ਵਿਆਖਿਆ ਲਈ ਇੱਥੇ ਦਬਾਓ।',
      'अगर आप पढ़ना चाहते हैं, प्रो. साहिब सिंह की लिखी हुई व्याख्या के लिए यहाँ दबाएँ।'), { at: 'end' }),
    s('Read the paath', { k: 'button', icon: 'book', tone: 'ghost' }, w(
      'It opens the bani itself, or the first Ang of this part, to read.',
      'ਇਹ ਪੜ੍ਹਨ ਲਈ ਬਾਣੀ ਆਪ, ਜਾਂ ਇਸ ਹਿੱਸੇ ਦਾ ਪਹਿਲਾ ਅੰਗ ਖੋਲ੍ਹਦਾ ਹੈ।',
      'यह पढ़ने के लिए बाणी ही, या इस हिस्से का पहला अंग खोलता है।'), { at: 'end' }),
  ]),
];
