// "How this works": Listen, the player, the Kirtan library, the Library, karaoke, katha, videos, outside pages and Paath audio.
// Punjabi and Hindi are drafts until a native reader has checked them.
import { guide, s, w } from '../make.ts';
import type { Say, When } from '../make.ts';

const REC1 = w('Recording 1', 'ਰਿਕਾਰਡਿੰਗ 1', 'रिकॉर्डिंग 1');
const REC2 = w('Recording 2', 'ਰਿਕਾਰਡਿੰਗ 2', 'रिकॉर्डिंग 2');
const REC3 = w('Recording 3', 'ਰਿਕਾਰਡਿੰਗ 3', 'रिकॉर्डिंग 3');
const RAGI1 = w('Ragi 1', 'ਰਾਗੀ 1', 'रागी 1');
const RAGI2 = w('Ragi 2', 'ਰਾਗੀ 2', 'रागी 2');
const RAGI3 = w('Ragi 3', 'ਰਾਗੀ 3', 'रागी 3');
const JAPJI = w('Japji Sahib', 'ਜਪੁਜੀ ਸਾਹਿਬ', 'जपुजी साहिब');
const JAAP = w('Jaap Sahib', 'ਜਾਪੁ ਸਾਹਿਬ', 'जाप साहिब');
const ANAND = w('Anand Sahib', 'ਅਨੰਦੁ ਸਾਹਿਬ', 'आनंद साहिब');
const ALBUM1 = w('Album 1', 'ਐਲਬਮ 1', 'एल्बम 1');
const ALBUM2 = w('Album 2', 'ਐਲਬਮ 2', 'एल्बम 2');
const ALL = w('All', 'ਸਭ', 'सभी');

/** "Language of this page", at the end of the kirtan and paath pages. */
const pageLanguage = () => s('Language of this page', { k: 'dropdown', items: [w('English', 'ਅੰਗਰੇਜ਼ੀ', 'अंग्रेज़ी'), w('Punjabi', 'ਪੰਜਾਬੀ', 'पंजाबी'), w('Hindi', 'ਹਿੰਦੀ', 'हिंदी')], pick: 1 }, w(
  'At the end of the page you can choose Punjabi, Hindi or English for the words here.',
  'ਪੇਜ ਦੇ ਅਖ਼ੀਰ ਵਿੱਚ ਤੁਸੀਂ ਇੱਥੋਂ ਦੇ ਸ਼ਬਦ ਪੰਜਾਬੀ, ਹਿੰਦੀ ਜਾਂ ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ ਚੁਣ ਸਕਦੇ ਹੋ।',
  'पेज के अंत में आप यहाँ के शब्द पंजाबी, हिंदी या अंग्रेज़ी में चुन सकते हैं।'), { at: 'end' });

/** The heart beside a recording: one press saves, and the small bar that comes leads to the folders (src/favourites/FavSheet.tsx). */
const heart = (at: When['at'] = 'middle') => s('Save', { k: 'icon', icon: 'heart-outline', after: 'heart' }, w(
  'One press on the heart saves it under More, Saved. In the small bar that comes, Add to folder puts it in a folder of yours.',
  'ਦਿਲ ਇੱਕ ਵਾਰ ਦਬਾਓ, ਇਹ “ਹੋਰ” ਪੇਜ ’ਤੇ “ਸੰਭਾਲੇ ਹੋਏ” ਵਿੱਚ ਆ ਜਾਂਦੀ ਹੈ। ਫਿਰ ਆਉਂਦੀ ਛੋਟੀ ਪੱਟੀ ਵਿੱਚ “ਫੋਲਡਰ ਵਿੱਚ ਪਾਓ” ਦਬਾ ਕੇ ਆਪਣਾ ਫੋਲਡਰ ਚੁਣੋ।',
  'दिल एक बार दबाएँ, यह “और” पेज पर “सहेजे गए” में आ जाती है। फिर आने वाली छोटी पट्टी में “फ़ोल्डर में रखें” दबाकर अपना फ़ोल्डर चुनें।'), { at, on: ['fav_folders'] });

/** The arrow that saves a recording on the phone. */
const keepOffline = () => s(w('Keep it on the phone', 'ਫ਼ੋਨ ਵਿੱਚ ਰੱਖੋ', 'फ़ोन में रखें'), { k: 'icon', icon: 'arrow-down-circle', after: 'trash', then: w('It plays without internet', 'ਬਿਨਾਂ ਇੰਟਰਨੈੱਟ ਚੱਲਦੀ ਹੈ', 'बिना इंटरनेट चलती है') }, w(
  'Press the arrow pointing down and the recording is saved on the phone. The bin that comes in its place removes it.',
  'ਹੇਠਾਂ ਵੱਲ ਵਾਲਾ ਤੀਰ ਦਬਾਓ, ਰਿਕਾਰਡਿੰਗ ਫ਼ੋਨ ਵਿੱਚ ਸੇਵ ਹੋ ਜਾਂਦੀ ਹੈ। ਉਸਦੀ ਥਾਂ ਆਇਆ ਕੂੜੇਦਾਨ ਉਸਨੂੰ ਹਟਾਉਂਦਾ ਹੈ।',
  'नीचे की ओर वाला तीर दबाएँ, रिकॉर्डिंग फ़ोन में सेव हो जाती है। उसकी जगह आया कूड़ेदान उसे हटाता है।'), { at: 'middle', only: 'phone' });

/** The search box of one page. */
const find = (text: ReturnType<typeof w>, typed: string, found: Say[], when: When = { at: 'top' }) => s('Search', { k: 'search', typed, found }, text, when);

/** The singing tools on the player card, the same on Sing Kirtan and on Sing along. */
const singingTools = () => [
  s('Show lines', { k: 'reading', does: 'follow' }, w(
    'While a recording plays, the line being sung lights up, with the next one under it. This switch hides or shows the lines.',
    'ਰਿਕਾਰਡਿੰਗ ਚੱਲਦੇ ਹੋਏ ਗਾਈ ਜਾ ਰਹੀ ਪੰਗਤੀ ਚਮਕਦੀ ਹੈ, ਅਗਲੀ ਉਸਦੇ ਹੇਠਾਂ ਹੁੰਦੀ ਹੈ। ਇਹ ਸਵਿੱਚ ਪੰਗਤੀਆਂ ਲੁਕਾਉਂਦਾ ਜਾਂ ਦਿਖਾਉਂਦਾ ਹੈ।',
    'रिकॉर्डिंग चलते हुए गाई जा रही लाइन चमकती है, अगली उसके नीचे रहती है। यह स्विच लाइनें छिपाता या दिखाता है।'), { at: 'middle' }),
  s('Text size', { k: 'reading', does: 'bigger', by: 'text' }, w(
    'A+ and A- make the lines bigger or smaller. Meaning language, just under them, chooses the meaning you see.',
    'A+ ਅਤੇ A- ਪੰਗਤੀਆਂ ਵੱਡੀਆਂ ਜਾਂ ਛੋਟੀਆਂ ਕਰਦੇ ਹਨ। ਹੇਠਾਂ “ਅਰਥ ਦੀ ਭਾਸ਼ਾ” ਵਿੱਚ ਚੁਣੋ ਕਿ ਅਰਥ ਕਿਸ ਭਾਸ਼ਾ ਵਿੱਚ ਦਿਸੇ।',
    'A+ और A- लाइनें बड़ी या छोटी करते हैं। नीचे “अर्थ की भाषा” में चुनें कि अर्थ किस भाषा में दिखे।'), { at: 'middle' }),
  s('Tune guide', { k: 'record', label: 'Listen to me' }, w(
    'It draws the ragi’s tune for the line. Press Listen to me and a dot shows your own note beside it. Headphones help.',
    'ਇਹ ਪੰਗਤੀ ਲਈ ਰਾਗੀ ਦੀ ਸੁਰ ਬਣਾ ਕੇ ਦਿਖਾਉਂਦਾ ਹੈ। “ਮੈਨੂੰ ਸੁਣੋ” ਦਬਾਓ, ਇੱਕ ਬਿੰਦੀ ਤੁਹਾਡੀ ਸੁਰ ਦਿਖਾਉਂਦੀ ਹੈ। ਹੈੱਡਫ਼ੋਨ ਲਾਉਣਾ ਚੰਗਾ ਹੈ।',
    'यह लाइन के लिए रागी का सुर बनाकर दिखाता है। “मुझे सुनें” दबाएँ, एक बिंदी आपका सुर दिखाती है। हेडफ़ोन लगाना अच्छा है।'), { at: 'middle', on: ['sing_guide'] }),
  s('Practise a part', { k: 'pills', items: ['Repeat this line', 'Choose a part'], pick: 1 }, w(
    'Repeat this line plays one line again and again. With Choose a part you press the first and the last line to repeat.',
    '“ਇਹ ਲਾਈਨ ਦੁਹਰਾਓ” ਇੱਕੋ ਪੰਗਤੀ ਮੁੜ ਮੁੜ ਚਲਾਉਂਦਾ ਹੈ। “ਹਿੱਸਾ ਚੁਣੋ” ਵਿੱਚ ਪਹਿਲੀ ਅਤੇ ਅਖ਼ੀਰਲੀ ਪੰਗਤੀ ਦਬਾਓ, ਉਹ ਹਿੱਸਾ ਦੁਹਰਾਇਆ ਜਾਵੇਗਾ।',
    '“यह पंक्ति दोहराएँ” एक ही लाइन बार-बार चलाता है। “भाग चुनें” में पहली और आख़िरी लाइन दबाएँ, वह भाग दोहराया जाएगा।'), { at: 'middle' }),
  s('Sing after the ragi', { k: 'button', label: 'Start turns' }, w(
    'The ragi sings a line, then the recording waits while you sing it back. Then the next line plays.',
    'ਰਾਗੀ ਇੱਕ ਪੰਗਤੀ ਗਾਉਂਦੇ ਹਨ, ਫਿਰ ਰਿਕਾਰਡਿੰਗ ਰੁਕਦੀ ਹੈ ਤਾਂ ਜੋ ਤੁਸੀਂ ਉਹ ਗਾ ਸਕੋ। ਫਿਰ ਅਗਲੀ ਪੰਗਤੀ ਚੱਲਦੀ ਹੈ।',
    'रागी एक लाइन गाते हैं, फिर रिकॉर्डिंग रुकती है ताकि आप उसे गा सकें। फिर अगली लाइन चलती है।'), { at: 'middle', on: ['sing_turns'] }),
  s('Practice speed', { k: 'pills', items: [w('Normal', 'ਨਾਰਮਲ', 'सामान्य'), '90%', '75%'], pick: 2 }, w(
    'Choose 90% or 75% to hear the recording slower and learn a line. The pitch stays the same.',
    'ਪੰਗਤੀ ਸਿੱਖਣ ਲਈ ਰਿਕਾਰਡਿੰਗ ਹੌਲੀ ਸੁਣਨੀ ਹੋਵੇ ਤਾਂ 90% ਜਾਂ 75% ਚੁਣੋ। ਸੁਰ ਉਹੀ ਰਹਿੰਦੀ ਹੈ।',
    'लाइन सीखने के लिए रिकॉर्डिंग धीमी सुननी हो तो 90% या 75% चुनें। सुर वही रहता है।'), { at: 'middle', on: ['sing_slow'] }),
  s('Sing and record', { k: 'record', label: 'Record my voice' }, w(
    'Press Record my voice and sing with the recording. Then Hear my take plays it back, and Export recording saves or shares your voice.',
    '“ਮੇਰੀ ਆਵਾਜ਼ ਰਿਕਾਰਡ ਕਰੋ” ਦਬਾਓ ਅਤੇ ਨਾਲ ਗਾਓ। ਫਿਰ “ਮੇਰੀ ਰਿਕਾਰਡਿੰਗ ਸੁਣੋ” ਉਹ ਸੁਣਾਉਂਦਾ ਹੈ, ਅਤੇ “ਮੇਰੀ ਰਿਕਾਰਡਿੰਗ ਸੰਭਾਲੋ” ਉਸਦੀ ਫ਼ਾਈਲ ਬਣਾਉਂਦਾ ਹੈ।',
    '“मेरी आवाज़ रिकॉर्ड करें” दबाएँ और साथ गाएँ। फिर “मेरी रिकॉर्डिंग सुनें” वह सुनाता है, और “मेरी रिकॉर्डिंग सहेजें” उसकी फ़ाइल बनाता है।'), { at: 'middle' }),
  s('Play harmonium along', { k: 'keys', press: [0, 1, 2, 4] }, w(
    'Turn this on and harmonium keys open under the words. The kirtan keeps playing while you play.',
    'ਇਹ ਚਾਲੂ ਕਰੋ, ਬੋਲਾਂ ਹੇਠਾਂ ਹਾਰਮੋਨੀਅਮ ਦੀਆਂ ਕੁੰਜੀਆਂ ਖੁੱਲ੍ਹਦੀਆਂ ਹਨ। ਤੁਸੀਂ ਵਜਾਓ, ਕੀਰਤਨ ਚੱਲਦਾ ਰਹਿੰਦਾ ਹੈ।',
    'इसे चालू करें, बोलों के नीचे हारमोनियम की कुंजियाँ खुलती हैं। आप बजाएँ, कीर्तन चलता रहता है।'), { at: 'middle', on: ['harmonium'] }),
];

export default [
  guide('listen', 'Listen', 'musical-notes', w(
    'Everything to hear is here: live radio, kirtan recordings, katha, videos and more.',
    'ਸੁਣਨ ਵਾਲਾ ਸਭ ਕੁਝ ਇੱਥੇ ਹੈ: ਲਾਈਵ ਰੇਡੀਓ, ਕੀਰਤਨ ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ, ਕਥਾ, ਵੀਡੀਓ ਅਤੇ ਹੋਰ।',
    'सुनने का सब कुछ यहाँ है: लाइव रेडियो, कीर्तन की रिकॉर्डिंग, कथा, वीडियो और बहुत कुछ।'), [
    s('Listen live', { k: 'button', icon: 'play', then: w('Live kirtan plays', 'ਲਾਈਵ ਕੀਰਤਨ ਚੱਲਦਾ ਹੈ', 'लाइव कीर्तन चलता है') }, w(
      'One press plays live kirtan from Sri Harmandir Sahib. This card is there while nothing is playing.',
      'ਇੱਕ ਵਾਰ ਦਬਾਓ, ਸ੍ਰੀ ਹਰਿਮੰਦਰ ਸਾਹਿਬ ਤੋਂ ਲਾਈਵ ਕੀਰਤਨ ਚੱਲਦਾ ਹੈ। ਇਹ ਕਾਰਡ ਉਦੋਂ ਦਿਸਦਾ ਹੈ ਜਦੋਂ ਕੁਝ ਨਾ ਚੱਲਦਾ ਹੋਵੇ।',
      'एक बार दबाएँ, श्री हरिमंदर साहिब से लाइव कीर्तन चलता है। यह कार्ड तब दिखता है जब कुछ न चल रहा हो।'), { at: 'top', on: ['radio'] }),
    s('Sound', { k: 'dropdown', items: ['Best sound', 'Uses the least internet'] }, w(
      'Under some stations you can choose the sound. Take the lighter one when your internet is slow.',
      'ਕੁਝ ਸਟੇਸ਼ਨਾਂ ਹੇਠਾਂ ਤੁਸੀਂ ਆਵਾਜ਼ ਚੁਣ ਸਕਦੇ ਹੋ। ਇੰਟਰਨੈੱਟ ਹੌਲੀ ਹੋਵੇ ਤਾਂ ਹਲਕੀ ਵਾਲੀ ਚੁਣੋ।',
      'कुछ स्टेशनों के नीचे आप आवाज़ चुन सकते हैं। इंटरनेट धीमा हो तो हल्की वाली चुनें।'), { at: 'top', on: ['radio'] }),
    s('Continue listening', { k: 'rows', items: ['Continue listening'], icon: 'headset', right: 'play', detail: REC1 }, w(
      'The last thing you heard waits here. Press it and a recording goes on from where you stopped.',
      'ਜੋ ਤੁਸੀਂ ਅਖ਼ੀਰ ਵਿੱਚ ਸੁਣਿਆ, ਉਹ ਇੱਥੇ ਮਿਲਦਾ ਹੈ। ਇਸਨੂੰ ਦਬਾਓ, ਰਿਕਾਰਡਿੰਗ ਉੱਥੋਂ ਹੀ ਚੱਲੇਗੀ ਜਿੱਥੇ ਛੱਡੀ ਸੀ।',
      'जो आपने आख़िर में सुना, वह यहाँ मिलता है। इसे दबाएँ, रिकॉर्डिंग वहीं से चलेगी जहाँ छोड़ी थी।'), { at: 'top', on: ['resume_listening'] }),
    s(w('Radio or Kirtan', 'ਰੇਡੀਓ ਜਾਂ ਕੀਰਤਨ', 'रेडियो या कीर्तन'), { k: 'pills', items: ['Radio', 'Kirtan'], pick: 1 }, w(
      'Radio shows live stations. Kirtan shows recordings you can play at any time, by ragi or raag.',
      '“ਰੇਡੀਓ” ਵਿੱਚ ਲਾਈਵ ਸਟੇਸ਼ਨ ਹਨ। “ਕੀਰਤਨ” ਵਿੱਚ ਰਿਕਾਰਡਿੰਗਾਂ ਹਨ, ਜੋ ਰਾਗੀ ਜਾਂ ਰਾਗ ਦੇ ਹਿਸਾਬ ਨਾਲ ਜਦੋਂ ਮਰਜ਼ੀ ਸੁਣੋ।',
      '“रेडियो” में लाइव स्टेशन हैं। “कीर्तन” में रिकॉर्डिंग हैं, जो रागी या राग के हिसाब से जब चाहें सुनें।'), { at: 'top', on: ['kirtan_library'] }),
    s('Radio stations', { k: 'rows', items: ['SGPC Live Kirtan', 'All Gurbani Styles', 'Harman Radio'], right: 'play', pick: 1 }, w(
      'Press a station to play it, and again to pause. A station with a video opens large on this page and plays.',
      'ਸਟੇਸ਼ਨ ਚਲਾਉਣ ਲਈ ਦਬਾਓ, ਰੋਕਣ ਲਈ ਫਿਰ ਦਬਾਓ। ਵੀਡੀਓ ਵਾਲਾ ਸਟੇਸ਼ਨ ਇਸੇ ਪੇਜ ’ਤੇ ਵੱਡਾ ਖੁੱਲ੍ਹ ਕੇ ਚੱਲਦਾ ਹੈ।',
      'स्टेशन चलाने के लिए दबाएँ, रोकने के लिए फिर दबाएँ। वीडियो वाला स्टेशन इसी पेज पर बड़ा खुलकर चलता है।'), { at: 'middle', on: ['radio'] }),
    heart(),
    s(w('Show all stations', 'ਸਾਰੇ ਸਟੇਸ਼ਨ ਦਿਖਾਓ', 'सभी स्टेशन दिखाएँ'), { k: 'button', tone: 'ghost' }, w(
      'Only the first stations are listed. This button under them opens the whole list, and Show less makes it short again.',
      'ਪਹਿਲਾਂ ਥੋੜ੍ਹੇ ਸਟੇਸ਼ਨ ਦਿਸਦੇ ਹਨ। ਹੇਠਲਾ ਬਟਨ ਪੂਰੀ ਲਿਸਟ ਖੋਲ੍ਹਦਾ ਹੈ, ਅਤੇ “ਘੱਟ ਦਿਖਾਓ” ਉਸਨੂੰ ਫਿਰ ਛੋਟਾ ਕਰਦਾ ਹੈ।',
      'पहले थोड़े स्टेशन दिखते हैं। नीचे का बटन पूरी लिस्ट खोलता है, और “कम दिखाएँ” उसे फिर छोटा करता है।'), { at: 'middle', on: ['radio'] }),
    s('More to listen', { k: 'tiles', items: [['sunrise', 'Amritvela Trust'], ['flower', 'Meditative Gurbani'], ['mic', 'Katha'], ['disc', 'Library'], ['videocam', 'Videos'], ['recording', 'Sing Kirtan']] }, w(
      'Below are the other pages to hear and watch: katha, videos, dhadi vaaran, speeches, SikhNet Play and singing along. Press one to open it.',
      'ਹੇਠਾਂ ਸੁਣਨ ਅਤੇ ਵੇਖਣ ਦੇ ਹੋਰ ਪੇਜ ਹਨ: ਕਥਾ, ਵੀਡੀਓ, ਢਾਡੀ ਵਾਰਾਂ, ਭਾਸ਼ਣ, ਸਿੱਖਨੈੱਟ ਪਲੇ ਅਤੇ ਨਾਲ ਗਾਉਣਾ। ਖੋਲ੍ਹਣ ਲਈ ਦਬਾਓ।',
      'नीचे सुनने और देखने के और पेज हैं: कथा, वीडियो, ढाडी वारां, भाषण, सिखनेट प्ले और साथ गाना। खोलने के लिए दबाएँ।'), { at: 'end' }),
    s('Now playing', { k: 'player', title: 'Now playing' }, w(
      'While something plays, its player stands at the top of this page, with play, volume and the sleep timer.',
      'ਜਦੋਂ ਕੁਝ ਚੱਲਦਾ ਹੈ, ਉਸਦਾ ਪਲੇਅਰ ਇਸ ਪੇਜ ਦੇ ਉੱਪਰ ਹੁੰਦਾ ਹੈ: ਚਲਾਉਣਾ, ਆਵਾਜ਼ ਅਤੇ ਨੀਂਦ ਟਾਈਮਰ।',
      'जब कुछ चलता है, उसका प्लेयर इस पेज के ऊपर रहता है: चलाना, आवाज़ और नींद टाइमर।'), { at: 'top' }),
  ], ['Radio', 'Kirtan', 'Katha']),

  guide('player', 'Now playing', 'play-circle', w(
    'The whole player. Press the small bar at the bottom of any page and it opens here.',
    'ਇਹ ਪੂਰਾ ਪਲੇਅਰ ਹੈ। ਕਿਸੇ ਵੀ ਪੇਜ ਦੇ ਹੇਠਾਂ ਵਾਲੀ ਛੋਟੀ ਪੱਟੀ ਦਬਾਓ, ਇਹ ਖੁੱਲ੍ਹ ਜਾਂਦਾ ਹੈ।',
    'यह पूरा प्लेयर है। किसी भी पेज के नीचे की छोटी पट्टी दबाएँ, यह खुल जाता है।'), [
    s('Play', { k: 'player', title: REC1, press: 'play' }, w(
      'The big round button in the middle plays, and pauses when you press it again.',
      'ਵਿਚਕਾਰਲਾ ਵੱਡਾ ਗੋਲ ਬਟਨ ਚਲਾਉਂਦਾ ਹੈ, ਅਤੇ ਫਿਰ ਦਬਾਉਣ ’ਤੇ ਰੋਕਦਾ ਹੈ।',
      'बीच का बड़ा गोल बटन चलाता है, और फिर दबाने पर रोकता है।'), { at: 'middle' }),
    s(w('Next and previous', 'ਅਗਲੀ ਅਤੇ ਪਿਛਲੀ', 'अगली और पिछली'), { k: 'player', title: REC2, press: 'next' }, w(
      'The buttons beside it go to the next recording in the list, or back. In the middle of a recording, back starts it again first.',
      'ਨਾਲ ਵਾਲੇ ਬਟਨ ਲਿਸਟ ਦੀ ਅਗਲੀ ਜਾਂ ਪਿਛਲੀ ਰਿਕਾਰਡਿੰਗ ’ਤੇ ਲੈ ਜਾਂਦੇ ਹਨ। ਵਿਚਕਾਰੋਂ ਪਿੱਛੇ ਦਬਾਓ ਤਾਂ ਪਹਿਲਾਂ ਇਹੀ ਸ਼ੁਰੂ ਤੋਂ ਚੱਲਦੀ ਹੈ।',
      'पास के बटन लिस्ट की अगली या पिछली रिकॉर्डिंग पर ले जाते हैं। बीच में पीछे दबाएँ तो पहले यही शुरू से चलती है।'), { at: 'middle' }),
    s(w('Move the bar', 'ਪੱਟੀ ਖਿਸਕਾਓ', 'पट्टी खिसकाएँ'), { k: 'player', title: REC1, press: 'bar' }, w(
      'Slide the bar to any place and it plays from there. Missed a word? Back 10 sec plays the last ten seconds again. Forward 10 sec jumps ahead.',
      'ਪੱਟੀ ਨੂੰ ਕਿਤੇ ਵੀ ਖਿਸਕਾਓ, ਉਹ ਉੱਥੋਂ ਚੱਲੇਗੀ। ਕੋਈ ਸ਼ਬਦ ਰਹਿ ਗਿਆ? “ਪਿੱਛੇ 10 ਸਕਿੰਟ” ਪਿਛਲੇ ਦਸ ਸਕਿੰਟ ਫਿਰ ਸੁਣਾਉਂਦਾ ਹੈ। “ਅੱਗੇ 10 ਸਕਿੰਟ” ਅੱਗੇ ਲੈ ਜਾਂਦਾ ਹੈ।',
      'पट्टी को कहीं भी खिसकाएँ, वह वहीं से चलेगी। कोई शब्द छूट गया? “पीछे 10 सेकंड” पिछले दस सेकंड फिर सुनाता है। “आगे 10 सेकंड” आगे ले जाता है।'), { at: 'middle' }),
    s('Volume', { k: 'slider', icon: 'volume-high', label: 'Volume', from: 0.4, to: 0.8 }, w(
      'Press Volume, then make it louder or quieter, or mute it. More sound settings can keep all recordings equally loud, or add extra loudness.',
      '“ਆਵਾਜ਼” ਦਬਾਓ, ਫਿਰ ਆਵਾਜ਼ ਵਧਾਓ, ਘਟਾਓ ਜਾਂ ਬੰਦ ਕਰੋ। “ਆਵਾਜ਼ ਦੀਆਂ ਹੋਰ ਸੈਟਿੰਗਾਂ” ਵਿੱਚ ਸਭ ਰਿਕਾਰਡਿੰਗਾਂ ਦੀ ਆਵਾਜ਼ ਇੱਕੋ ਜਿਹੀ, ਜਾਂ ਹੋਰ ਉੱਚੀ ਕਰੋ।',
      '“आवाज़” दबाएँ, फिर आवाज़ बढ़ाएँ, घटाएँ या बंद करें। “आवाज़ की और सेटिंग” में सब रिकॉर्डिंग की आवाज़ एक जैसी, या और तेज़ करें।'), { at: 'middle' }),
    s(w('Normal sound or Silent', 'ਆਮ ਆਵਾਜ਼ ਜਾਂ ਚੁੱਪ', 'सामान्य आवाज़ या मौन'), { k: 'pills', items: ['Normal sound', 'Silent'], pick: 1 }, w(
      'Silent plays the same recording so high that most grown-ups do not hear it. Moving bars show it is on. Not for radio. Recordings over 20 minutes: only in the Android app.',
      '“ਚੁੱਪ” ਉਹੀ ਰਿਕਾਰਡਿੰਗ ਇੰਨੀ ਬਰੀਕ ਆਵਾਜ਼ ਵਿੱਚ ਚਲਾਉਂਦੀ ਹੈ ਕਿ ਜ਼ਿਆਦਾਤਰ ਵੱਡਿਆਂ ਨੂੰ ਨਹੀਂ ਸੁਣਦੀ। ਹਿੱਲਦੀਆਂ ਪੱਟੀਆਂ ਦੱਸਦੀਆਂ ਹਨ ਕਿ ਇਹ ਚੱਲ ਰਹੀ ਹੈ। ਰੇਡੀਓ ਲਈ ਨਹੀਂ। 20 ਮਿੰਟ ਤੋਂ ਲੰਮੀ ਸਿਰਫ਼ Android ਐਪ ਵਿੱਚ।',
      '“मौन” वही रिकॉर्डिंग इतनी बारीक आवाज़ में चलाता है कि ज़्यादातर बड़ों को सुनाई नहीं देती। हिलती पट्टियाँ बताती हैं कि यह चल रही है। रेडियो के लिए नहीं। 20 मिनट से लंबी सिर्फ़ Android ऐप में।'), { at: 'middle', on: ['silent_sound'] }),
    heart('top'),
    s('Sleep timer', { k: 'pills', items: ['Off', w('15 min', '15 ਮਿੰਟ', '15 मिनट'), w('30 min', '30 ਮਿੰਟ', '30 मिनट'), w('60 min', '60 ਮਿੰਟ', '60 मिनट')], pick: 2 }, w(
      'Listening in bed? Choose 15, 30 or 60 minutes and it stops by itself after that time.',
      'ਸੌਣ ਵੇਲੇ ਸੁਣ ਰਹੇ ਹੋ? 15, 30 ਜਾਂ 60 ਮਿੰਟ ਚੁਣੋ, ਉਸ ਤੋਂ ਬਾਅਦ ਇਹ ਆਪੇ ਰੁਕ ਜਾਵੇਗਾ।',
      'सोते समय सुन रहे हैं? 15, 30 या 60 मिनट चुनें, उसके बाद यह अपने आप रुक जाएगा।'), { at: 'middle' }),
    s(w('See the list', 'ਲਿਸਟ ਦੇਖੋ', 'लिस्ट देखें'), { k: 'rows', items: [REC1, REC2, REC3], numbers: true, right: 'none', pick: 1 }, w(
      'Press More options first. This is the list your recording is in. Press any of them to play it now.',
      'ਪਹਿਲਾਂ “ਹੋਰ ਚੋਣਾਂ” ਦਬਾਓ। ਇੱਥੇ ਇਸ ਲਿਸਟ ਦੀਆਂ ਸਾਰੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਹਨ। ਜਿਹੜੀ ਸੁਣਨੀ ਹੋਵੇ, ਉਸਨੂੰ ਦਬਾਓ।',
      'पहले “और विकल्प” दबाएँ। यहाँ इस लिस्ट की सारी रिकॉर्डिंग हैं। जो सुननी हो, उसे दबाएँ।'), { at: 'end' }),
    s(w('Choose another ragi', 'ਹੋਰ ਰਾਗੀ ਚੁਣੋ', 'दूसरा रागी चुनें'), { k: 'dropdown', label: w('Ragi', 'ਰਾਗੀ', 'रागी'), items: [RAGI1, RAGI2, RAGI3], pick: 1 }, w(
      'Under More options, open the ragi’s name to pick another one, or press Previous Ragi or Next Ragi. Their recordings start at once.',
      '“ਹੋਰ ਚੋਣਾਂ” ਹੇਠਾਂ ਰਾਗੀ ਦਾ ਨਾਂ ਖੋਲ੍ਹ ਕੇ ਕੋਈ ਹੋਰ ਚੁਣੋ, ਜਾਂ “ਪਿਛਲਾ ਰਾਗੀ”, “ਅਗਲਾ ਰਾਗੀ” ਦਬਾਓ। ਉਨ੍ਹਾਂ ਦੀ ਰਿਕਾਰਡਿੰਗ ਚੱਲ ਪੈਂਦੀ ਹੈ।',
      '“और विकल्प” के नीचे रागी का नाम खोलकर कोई और चुनें, या “पिछला रागी”, “अगला रागी” दबाएँ। उनकी रिकॉर्डिंग चल पड़ती है।'), { at: 'end' }),
    s('When this ends', { k: 'pills', items: ['Play next', 'Shuffle', 'Repeat this', 'Stop'], pick: 2 }, w(
      'Under More options, choose what comes after this recording: the next one, any one from the list, this one again, or nothing.',
      '“ਹੋਰ ਚੋਣਾਂ” ਹੇਠਾਂ ਚੁਣੋ ਕਿ ਇਸ ਤੋਂ ਬਾਅਦ ਕੀ ਹੋਵੇ: ਅਗਲੀ ਚੱਲੇ, ਲਿਸਟ ਵਿੱਚੋਂ ਕੋਈ ਵੀ, ਇਹੀ ਫਿਰ, ਜਾਂ ਰੁਕ ਜਾਵੇ।',
      '“और विकल्प” के नीचे चुनें कि इसके बाद क्या हो: अगली चले, लिस्ट में से कोई भी, यही फिर से, या रुक जाए।'), { at: 'end' }),
    s('Repeat all', { k: 'icon', icon: 'repeat' }, w(
      'Also under When this ends. After the last recording the whole list starts again from the first.',
      'ਇਹ ਵੀ “ਜਦੋਂ ਇਹ ਖ਼ਤਮ ਹੋਵੇ” ਵਿੱਚ ਹੈ। ਅਖ਼ੀਰਲੀ ਰਿਕਾਰਡਿੰਗ ਤੋਂ ਬਾਅਦ ਪੂਰੀ ਲਿਸਟ ਪਹਿਲੀ ਤੋਂ ਫਿਰ ਚੱਲਦੀ ਹੈ।',
      'यह भी “जब यह समाप्त हो” में है। आख़िरी रिकॉर्डिंग के बाद पूरी लिस्ट पहली से फिर चलती है।'), { at: 'end', on: ['repeat_all'] }),
    s('Show lines', { k: 'reading', does: 'follow' }, w(
      'Some kirtan recordings have their words. Under More options the line being sung lights up, with bigger letters, slower speed and practice tools below.',
      'ਕੁਝ ਕੀਰਤਨ ਰਿਕਾਰਡਿੰਗਾਂ ਦੇ ਬੋਲ ਵੀ ਹਨ। “ਹੋਰ ਚੋਣਾਂ” ਹੇਠਾਂ ਗਾਈ ਜਾ ਰਹੀ ਪੰਗਤੀ ਚਮਕਦੀ ਹੈ। ਹੇਠਾਂ ਵੱਡੇ ਅੱਖਰ, ਹੌਲੀ ਸਪੀਡ ਅਤੇ ਅਭਿਆਸ ਹੈ।',
      'कुछ कीर्तन रिकॉर्डिंग के बोल भी हैं। “और विकल्प” के नीचे गाई जा रही लाइन चमकती है। नीचे बड़े अक्षर, धीमी स्पीड और अभ्यास है।'), { at: 'end' }),
    s('Sing along with the words', { k: 'button', icon: 'mic', tone: 'ghost' }, w(
      'It is there when the recording has its words. It opens the singing page, with the words large in front of you.',
      'ਇਹ ਉਦੋਂ ਹੁੰਦਾ ਹੈ ਜਦੋਂ ਰਿਕਾਰਡਿੰਗ ਦੇ ਬੋਲ ਹੋਣ। ਇਹ ਗਾਉਣ ਵਾਲਾ ਪੇਜ ਖੋਲ੍ਹਦਾ ਹੈ, ਬੋਲ ਤੁਹਾਡੇ ਸਾਹਮਣੇ ਹੁੰਦੇ ਹਨ।',
      'यह तब रहता है जब रिकॉर्डिंग के बोल हों। यह गाने का पेज खोलता है, बोल आपके सामने रहते हैं।'), { at: 'end', on: ['karaoke_library'] }),
    s(w('Add to my Nitnem recordings', 'ਮੇਰੀਆਂ ਨਿਤਨੇਮ ਰਿਕਾਰਡਿੰਗਾਂ ਵਿੱਚ ਜੋੜੋ', 'मेरी नितनेम रिकॉर्डिंग में जोड़ें'), { k: 'icon', icon: 'folder', after: 'checkmark-circle' }, w(
      'Puts this recording in your own Nitnem folder, under More, Saved.',
      'ਇਹ ਰਿਕਾਰਡਿੰਗ ਤੁਹਾਡੇ ਨਿਤਨੇਮ ਫੋਲਡਰ ਵਿੱਚ ਜਾਂਦੀ ਹੈ, “ਹੋਰ” ਵਿੱਚ “ਸੰਭਾਲੇ ਹੋਏ” ਹੇਠਾਂ।',
      'यह रिकॉर्डिंग आपके नितनेम फ़ोल्डर में जाती है, “और” में “सहेजे गए” के नीचे।'), { at: 'end' }),
    s('Close', { k: 'player', title: REC1, press: 'close' }, w(
      'Close stops the sound and puts the player away. To keep listening while you read, press Back instead.',
      '“ਬੰਦ ਕਰੋ” ਆਵਾਜ਼ ਰੋਕ ਕੇ ਪਲੇਅਰ ਹਟਾ ਦਿੰਦਾ ਹੈ। ਸੁਣਦੇ ਹੋਏ ਕੁਝ ਹੋਰ ਵੇਖਣਾ ਹੋਵੇ ਤਾਂ “ਪਿੱਛੇ” ਦਬਾਓ।',
      '“बंद करें” आवाज़ रोककर प्लेयर हटा देता है। सुनते हुए कुछ और देखना हो तो “वापस” दबाएँ।'), { at: 'top' }),
  ]),

  guide('amritvela', 'Amritvela Trust', 'sunrise', w(
    'Watch and hear the Amritvela Trust here, and start your own morning banis.',
    'ਇੱਥੇ ਅੰਮ੍ਰਿਤ ਵੇਲਾ ਟਰੱਸਟ ਨੂੰ ਵੇਖੋ ਅਤੇ ਸੁਣੋ, ਅਤੇ ਆਪਣਾ ਸਵੇਰ ਦਾ ਨਿਤਨੇਮ ਸ਼ੁਰੂ ਕਰੋ।',
    'यहाँ अमृत वेला ट्रस्ट को देखें और सुनें, और अपना सुबह का नितनेम शुरू करें।'), [
    s(w('My Amritvela Nitnem', 'ਮੇਰਾ ਅੰਮ੍ਰਿਤ ਵੇਲੇ ਦਾ ਨਿਤਨੇਮ', 'मेरा अमृत वेले का नितनेम'), { k: 'button', label: 'Start', icon: 'play' }, w(
      'Press Start and your morning banis open one after another. The card also says how many you have done today.',
      'ਸ਼ੁਰੂ ਕਰਨ ਵਾਲਾ ਬਟਨ ਦਬਾਓ, ਸਵੇਰ ਦੀਆਂ ਬਾਣੀਆਂ ਇੱਕ ਤੋਂ ਬਾਅਦ ਇੱਕ ਖੁੱਲ੍ਹਦੀਆਂ ਹਨ। ਕਾਰਡ ਦੱਸਦਾ ਹੈ ਕਿ ਅੱਜ ਕਿੰਨੀਆਂ ਹੋ ਗਈਆਂ।',
      'शुरू करने वाला बटन दबाएँ, सुबह की बाणियाँ एक के बाद एक खुलती हैं। कार्ड बताता है कि आज कितनी हो गईं।'), { at: 'top', on: ['amritvela_routine'] }),
    s(w('Change the routine', 'ਨੇਮ ਬਦਲੋ', 'नियम बदलें'), { k: 'button', tone: 'ghost', icon: 'create' }, w(
      'Here you choose which banis are in your morning Nitnem, and in what order.',
      'ਇੱਥੇ ਤੁਸੀਂ ਚੁਣਦੇ ਹੋ ਕਿ ਸਵੇਰ ਦੇ ਨਿਤਨੇਮ ਵਿੱਚ ਕਿਹੜੀਆਂ ਬਾਣੀਆਂ ਹੋਣ, ਅਤੇ ਕਿਸ ਤਰਤੀਬ ਵਿੱਚ।',
      'यहाँ आप चुनते हैं कि सुबह के नितनेम में कौन-सी बाणियाँ हों, और किस क्रम में।'), { at: 'top', on: ['amritvela_routine'] }),
    s('Watch', { k: 'button', icon: 'play' }, w(
      'One press opens the trust’s video on this page and plays it. Press Close under it when you have finished.',
      'ਇੱਕ ਵਾਰ ਦਬਾਓ, ਟਰੱਸਟ ਦੀ ਵੀਡੀਓ ਇਸੇ ਪੇਜ ’ਤੇ ਖੁੱਲ੍ਹ ਕੇ ਚੱਲਦੀ ਹੈ। ਵੇਖ ਲਓ ਤਾਂ ਹੇਠਾਂ “ਬੰਦ ਕਰੋ” ਦਬਾਓ।',
      'एक बार दबाएँ, ट्रस्ट का वीडियो इसी पेज पर खुलकर चलता है। देख लें तो नीचे “बंद करें” दबाएँ।'), { at: 'middle' }),
    s('Listen to their kirtan', { k: 'button', label: 'Listen', icon: 'musical-notes', tone: 'ghost' }, w(
      'If you want only the sound, press Listen. Their player opens here and you press play in it.',
      'ਸਿਰਫ਼ ਆਵਾਜ਼ ਚਾਹੀਦੀ ਹੋਵੇ ਤਾਂ “ਸੁਣੋ” ਦਬਾਓ। ਉਨ੍ਹਾਂ ਦਾ ਪਲੇਅਰ ਇੱਥੇ ਖੁੱਲ੍ਹਦਾ ਹੈ, ਉਸ ਵਿੱਚ ਚਲਾਓ।',
      'सिर्फ़ आवाज़ चाहिए तो “सुनें” दबाएँ। उनका प्लेयर यहाँ खुलता है, उसमें चलाएँ।'), { at: 'middle' }),
    s('Recordings from the Trust', { k: 'rows', items: [REC1, REC2, REC3], right: 'play' }, w(
      'Press a recording to play it in the app’s own player. The others follow by themselves.',
      'ਰਿਕਾਰਡਿੰਗ ਦਬਾਓ, ਉਹ ਐਪ ਦੇ ਆਪਣੇ ਪਲੇਅਰ ਵਿੱਚ ਚੱਲਦੀ ਹੈ। ਬਾਕੀ ਆਪੇ ਉਸ ਤੋਂ ਬਾਅਦ ਚੱਲਦੀਆਂ ਹਨ।',
      'रिकॉर्डिंग दबाएँ, वह ऐप के अपने प्लेयर में चलती है। बाक़ी अपने आप उसके बाद चलती हैं।'), { at: 'middle', on: ['amritvela_local'] }),
    s('More from the trust', { k: 'rows', items: ['Watch', 'Kirtan', 'Listen'], icon: 'sunrise', right: 'play' }, w(
      'Their other channels: newest videos, kirtan all day and night, and albums. Each one plays on this page.',
      'ਉਨ੍ਹਾਂ ਦੇ ਹੋਰ ਚੈਨਲ: ਨਵੀਆਂ ਵੀਡੀਓ, ਦਿਨ ਰਾਤ ਕੀਰਤਨ ਅਤੇ ਐਲਬਮਾਂ। ਹਰ ਇੱਕ ਇਸੇ ਪੇਜ ’ਤੇ ਚੱਲਦਾ ਹੈ।',
      'उनके और चैनल: नए वीडियो, दिन-रात कीर्तन और एल्बम। हर एक इसी पेज पर चलता है।'), { at: 'middle' }),
    heart(),
    s('Recordings', { k: 'rows', items: ['Recordings', 'Simran', 'Kirtan'], right: 'chevron-down' }, w(
      'Hundreds more by section. Choose a section, press a folder to open it, then press a name to hear it.',
      'ਹੋਰ ਸੈਂਕੜੇ ਰਿਕਾਰਡਿੰਗਾਂ ਭਾਗਾਂ ਵਿੱਚ ਹਨ। ਭਾਗ ਚੁਣੋ, ਫੋਲਡਰ ਖੋਲ੍ਹੋ, ਫਿਰ ਸੁਣਨ ਲਈ ਨਾਂ ਦਬਾਓ।',
      'और सैकड़ों रिकॉर्डिंग भागों में हैं। भाग चुनें, फ़ोल्डर खोलें, फिर सुनने के लिए नाम दबाएँ।'), { at: 'end' }),
    find(w(
      'Type a name in this box to look through all these recordings at once.',
      'ਸਾਰੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਵਿੱਚ ਇੱਕੋ ਵਾਰ ਲੱਭਣ ਲਈ ਇਸ ਡੱਬੇ ਵਿੱਚ ਨਾਂ ਲਿਖੋ।',
      'सारी रिकॉर्डिंग में एक साथ खोजने के लिए इस डिब्बे में नाम लिखें।'), 'Simran', ['Simran'], { at: 'end' }),
  ]),

  guide('meditative', 'Meditative Gurbani', 'flower', w(
    'Calm simran and shabads to sit with quietly, kept in folders.',
    'ਸ਼ਾਂਤੀ ਨਾਲ ਬੈਠ ਕੇ ਸੁਣਨ ਲਈ ਸਿਮਰਨ ਅਤੇ ਸ਼ਬਦ, ਫੋਲਡਰਾਂ ਵਿੱਚ।',
    'शांति से बैठकर सुनने के लिए सिमरन और शबद, फ़ोल्डरों में।'), [
    s(w('Open a folder', 'ਫੋਲਡਰ ਖੋਲ੍ਹੋ', 'फ़ोल्डर खोलें'), { k: 'rows', items: ['Naam Simran', 'Mool Mantar', 'Shabads for peace'], right: 'chevron-down' }, w(
      'Press a folder and its recordings open under it. The number beside the name says how many there are.',
      'ਫੋਲਡਰ ਦਬਾਓ, ਉਸਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਹੇਠਾਂ ਖੁੱਲ੍ਹਦੀਆਂ ਹਨ। ਨਾਂ ਨਾਲ ਲਿਖਿਆ ਨੰਬਰ ਦੱਸਦਾ ਹੈ ਕਿ ਕਿੰਨੀਆਂ ਹਨ।',
      'फ़ोल्डर दबाएँ, उसकी रिकॉर्डिंग नीचे खुलती हैं। नाम के साथ लिखा नंबर बताता है कि कितनी हैं।'), { at: 'middle' }),
    s(w('Play a recording', 'ਰਿਕਾਰਡਿੰਗ ਚਲਾਓ', 'रिकॉर्डिंग चलाएँ'), { k: 'rows', items: [REC1, REC2, REC3], right: 'play', pick: 1 }, w(
      'Press a name to play it. The line under it says how long it is.',
      'ਚਲਾਉਣ ਲਈ ਨਾਂ ਦਬਾਓ। ਉਸਦੇ ਹੇਠਾਂ ਲਿਖਿਆ ਹੈ ਕਿ ਉਹ ਕਿੰਨੀ ਲੰਮੀ ਹੈ।',
      'चलाने के लिए नाम दबाएँ। उसके नीचे लिखा है कि वह कितनी लंबी है।'), { at: 'middle' }),
    heart(),
    s(w('Close the video', 'ਵੀਡੀਓ ਬੰਦ ਕਰੋ', 'वीडियो बंद करें'), { k: 'player', title: REC1, press: 'close' }, w(
      'A recording with a video plays large at the bottom of the page. Press Close on it to stop.',
      'ਵੀਡੀਓ ਵਾਲੀ ਰਿਕਾਰਡਿੰਗ ਪੇਜ ਦੇ ਹੇਠਾਂ ਵੱਡੀ ਚੱਲਦੀ ਹੈ। ਰੋਕਣ ਲਈ ਉਸ ਉੱਤੇ “ਬੰਦ ਕਰੋ” ਦਬਾਓ।',
      'वीडियो वाली रिकॉर्डिंग पेज के नीचे बड़ी चलती है। रोकने के लिए उस पर “बंद करें” दबाएँ।'), { at: 'foot' }),
    find(w(
      'Type a word and only the recordings with that word stay, from every folder.',
      'ਕੋਈ ਸ਼ਬਦ ਲਿਖੋ, ਹਰ ਫੋਲਡਰ ਵਿੱਚੋਂ ਸਿਰਫ਼ ਉਸ ਸ਼ਬਦ ਵਾਲੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਰਹਿਣਗੀਆਂ।',
      'कोई शब्द लिखें, हर फ़ोल्डर में से सिर्फ़ उस शब्द वाली रिकॉर्डिंग रहेंगी।'), 'Simran', ['Naam Simran']),
  ]),

  guide('kirtan-library', 'Kirtan library', 'musical-notes', w(
    'Kirtan recordings to play at any time. Find them by ragi, by raag or by name.',
    'ਕੀਰਤਨ ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ, ਜਦੋਂ ਮਰਜ਼ੀ ਸੁਣੋ। ਰਾਗੀ, ਰਾਗ ਜਾਂ ਨਾਂ ਨਾਲ ਲੱਭੋ।',
    'कीर्तन की रिकॉर्डिंग, जब चाहें सुनें। रागी, राग या नाम से खोजें।'), [
    find(w(
      'Type a shabad, a ragi or a raag, in Punjabi, Hindi or English. A button under the box looks for the same words in SikhNet Play.',
      'ਸ਼ਬਦ, ਰਾਗੀ ਜਾਂ ਰਾਗ ਦਾ ਨਾਂ ਪੰਜਾਬੀ, ਹਿੰਦੀ ਜਾਂ ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ ਲਿਖੋ। ਡੱਬੇ ਹੇਠਲਾ ਬਟਨ ਉਹੀ ਸਿੱਖਨੈੱਟ ਪਲੇ ਵਿੱਚ ਲੱਭਦਾ ਹੈ।',
      'शबद, रागी या राग का नाम पंजाबी, हिंदी या अंग्रेज़ी में लिखें। डिब्बे के नीचे का बटन वही सिखनेट प्ले में खोजता है।'), 'Asa', [REC1, REC2]),
    s(w('Kirtaniye / Ragi Jathe', 'ਕੀਰਤਨੀਏ / ਰਾਗੀ ਜਥੇ', 'कीर्तनिये / रागी जत्थे'), { k: 'dropdown', label: 'Choose a Kirtaniya or Ragi Jatha', items: [RAGI1, RAGI2, RAGI3], pick: 1 }, w(
      'Open this box and choose a ragi jatha. The page then shows only their recordings.',
      'ਇਹ ਡੱਬਾ ਖੋਲ੍ਹੋ ਅਤੇ ਰਾਗੀ ਜਥਾ ਚੁਣੋ। ਫਿਰ ਪੇਜ ’ਤੇ ਸਿਰਫ਼ ਉਨ੍ਹਾਂ ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਦਿਸਦੀਆਂ ਹਨ।',
      'यह डिब्बा खोलें और रागी जत्था चुनें। फिर पेज पर सिर्फ़ उनकी रिकॉर्डिंग दिखती हैं।'), { at: 'top' }),
    s(w('By raga', 'ਰਾਗ ਅਨੁਸਾਰ', 'राग के अनुसार'), { k: 'dropdown', label: 'Choose a raga', items: [w('Asa', 'ਆਸਾ', 'आसा'), w('Gauri', 'ਗਉੜੀ', 'गउड़ी'), w('Bilaval', 'ਬਿਲਾਵਲੁ', 'बिलावल')], pick: 1 }, w(
      'Press this, then choose a raag. They stand in the order of Sri Guru Granth Sahib Ji, with their Angs.',
      'ਇਹ ਦਬਾਓ, ਫਿਰ ਰਾਗ ਚੁਣੋ। ਰਾਗ ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ ਦੀ ਤਰਤੀਬ ਵਿੱਚ ਹਨ, ਅੰਗਾਂ ਸਮੇਤ।',
      'यह दबाएँ, फिर राग चुनें। राग श्री गुरु ग्रंथ साहिब जी के क्रम में हैं, अंगों के साथ।'), { at: 'top' }),
    s(w('By source', 'ਸਰੋਤ ਅਨੁਸਾਰ', 'स्रोत के अनुसार'), { k: 'dropdown', items: [w('Source 1', 'ਸਰੋਤ 1', 'स्रोत 1'), w('Source 2', 'ਸਰੋਤ 2', 'स्रोत 2')], pick: 1 }, w(
      'Shows the recordings of one website or collection. It is there when the recordings come from more than one.',
      'ਇੱਕ ਵੈੱਬਸਾਈਟ ਜਾਂ ਕਲੈਕਸ਼ਨ ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਦਿਖਾਉਂਦਾ ਹੈ। ਇਹ ਉਦੋਂ ਹੁੰਦਾ ਹੈ ਜਦੋਂ ਰਿਕਾਰਡਿੰਗਾਂ ਇੱਕ ਤੋਂ ਵੱਧ ਥਾਂ ਤੋਂ ਹੋਣ।',
      'एक वेबसाइट या कलेक्शन की रिकॉर्डिंग दिखाता है। यह तब रहता है जब रिकॉर्डिंग एक से ज़्यादा जगह से हों।'), { at: 'top' }),
    s(w('Only those to sing along', 'ਸਿਰਫ਼ ਨਾਲ ਗਾਉਣ ਵਾਲੇ', 'सिर्फ़ साथ गाने वाले'), { k: 'icon', icon: 'mic' }, w(
      'Press it to see only the recordings whose lines light up as they are sung. Press again for all.',
      'ਇਹ ਦਬਾਓ, ਸਿਰਫ਼ ਉਹ ਰਿਕਾਰਡਿੰਗਾਂ ਦਿਸਣਗੀਆਂ ਜਿਨ੍ਹਾਂ ਦੀਆਂ ਪੰਗਤੀਆਂ ਗਾਉਣ ਦੇ ਨਾਲ ਚਮਕਦੀਆਂ ਹਨ। ਸਭ ਵੇਖਣ ਲਈ ਫਿਰ ਦਬਾਓ।',
      'इसे दबाएँ, सिर्फ़ वे रिकॉर्डिंग दिखेंगी जिनकी लाइनें गाने के साथ चमकती हैं। सब देखने के लिए फिर दबाएँ।'), { at: 'top' }),
    s(w('Play a recording', 'ਰਿਕਾਰਡਿੰਗ ਚਲਾਓ', 'रिकॉर्डिंग चलाएँ'), { k: 'rows', items: [REC1, REC2, REC3], right: 'play', pick: 1 }, w(
      'Press a name to play it, and again to pause. The next one in the list follows by itself.',
      'ਚਲਾਉਣ ਲਈ ਨਾਂ ਦਬਾਓ, ਰੋਕਣ ਲਈ ਫਿਰ ਦਬਾਓ। ਲਿਸਟ ਦੀ ਅਗਲੀ ਆਪੇ ਚੱਲ ਪੈਂਦੀ ਹੈ।',
      'चलाने के लिए नाम दबाएँ, रोकने के लिए फिर दबाएँ। लिस्ट की अगली अपने आप चल पड़ती है।'), { at: 'middle' }),
    heart(),
    s('Sing along', { k: 'button', icon: 'mic', tone: 'ghost', then: w('The words open', 'ਬੋਲ ਖੁੱਲ੍ਹਦੇ ਹਨ', 'बोल खुलते हैं') }, w(
      'Under some recordings. It plays the shabad and opens its words, each line lit as it is sung.',
      'ਕੁਝ ਰਿਕਾਰਡਿੰਗਾਂ ਹੇਠਾਂ ਹੁੰਦਾ ਹੈ। ਇਹ ਸ਼ਬਦ ਚਲਾ ਕੇ ਉਸਦੇ ਬੋਲ ਖੋਲ੍ਹਦਾ ਹੈ, ਹਰ ਪੰਗਤੀ ਗਾਉਣ ਦੇ ਨਾਲ ਚਮਕਦੀ ਹੈ।',
      'कुछ रिकॉर्डिंग के नीचे रहता है। यह शबद चलाकर उसके बोल खोलता है, हर लाइन गाने के साथ चमकती है।'), { at: 'middle' }),
    s('See all recordings', { k: 'button', tone: 'ghost' }, w(
      'The first ten are shown here. This button lists every one of them, and Show more at the end brings the rest.',
      'ਇੱਥੇ ਪਹਿਲੀਆਂ ਦਸ ਦਿਸਦੀਆਂ ਹਨ। ਇਹ ਬਟਨ ਸਾਰੀਆਂ ਦੀ ਲਿਸਟ ਖੋਲ੍ਹਦਾ ਹੈ। ਅਖ਼ੀਰ ਵਿੱਚ “ਹੋਰ ਵੇਖੋ” ਬਾਕੀ ਲਿਆਉਂਦਾ ਹੈ।',
      'यहाँ पहली दस दिखती हैं। यह बटन सबकी लिस्ट खोलता है। अंत में “और देखें” बाक़ी लाता है।'), { at: 'middle' }),
    s('Order', { k: 'pills', items: [w('As listed', 'ਸੂਚੀ ਅਨੁਸਾਰ', 'सूची के अनुसार'), w('A to Z', 'ਸਿਰਲੇਖ ਅਨੁਸਾਰ', 'शीर्षक के अनुसार'), w('Ragi A to Z', 'ਰਾਗੀ ਦੇ ਨਾਂ ਅਨੁਸਾਰ', 'रागी के नाम के अनुसार')], pick: 1 }, w(
      'Above a list you can put the recordings in order by their title or by the ragi’s name.',
      'ਲਿਸਟ ਦੇ ਉੱਪਰ ਤੁਸੀਂ ਰਿਕਾਰਡਿੰਗਾਂ ਨੂੰ ਟਾਈਟਲ ਜਾਂ ਰਾਗੀ ਦੇ ਨਾਂ ਦੀ ਤਰਤੀਬ ਵਿੱਚ ਲਾ ਸਕਦੇ ਹੋ।',
      'लिस्ट के ऊपर आप रिकॉर्डिंग को टाइटल या रागी के नाम के क्रम में लगा सकते हैं।'), { at: 'top' }),
    s(w('More kirtan collections', 'ਕੀਰਤਨ ਦੇ ਹੋਰ ਸੰਗ੍ਰਹਿ', 'कीर्तन के और संग्रह'), { k: 'rows', items: ['SikhNet Play', RAGI1, RAGI2] }, w(
      'Well known collections from other websites. Press one and its recordings open inside the app.',
      'ਹੋਰ ਵੈੱਬਸਾਈਟਾਂ ਦੇ ਮਸ਼ਹੂਰ ਕਲੈਕਸ਼ਨ। ਕੋਈ ਦਬਾਓ, ਉਸਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਐਪ ਵਿੱਚ ਹੀ ਖੁੱਲ੍ਹਦੀਆਂ ਹਨ।',
      'दूसरी वेबसाइटों के जाने-माने कलेक्शन। कोई दबाएँ, उसकी रिकॉर्डिंग ऐप में ही खुलती हैं।'), { at: 'end' }),
    s(w('SikhNet Play and Library', 'ਸਿੱਖਨੈੱਟ ਪਲੇ ਅਤੇ ਲਾਇਬ੍ਰੇਰੀ', 'सिखनेट प्ले और लाइब्रेरी'), { k: 'rows', items: ['More kirtan: SikhNet Play', 'Library'] }, w(
      'Two doors to more: thousands of kirtan recordings in SikhNet Play, and katha, dhadi and Sikh songs in the Library.',
      'ਹੋਰ ਲਈ ਦੋ ਰਾਹ: ਸਿੱਖਨੈੱਟ ਪਲੇ ਵਿੱਚ ਹਜ਼ਾਰਾਂ ਕੀਰਤਨ ਰਿਕਾਰਡਿੰਗਾਂ, ਅਤੇ ਲਾਇਬ੍ਰੇਰੀ ਵਿੱਚ ਕਥਾ, ਢਾਡੀ ਅਤੇ ਸਿੱਖ ਗੀਤ।',
      'और के लिए दो रास्ते: सिखनेट प्ले में हज़ारों कीर्तन रिकॉर्डिंग, और लाइब्रेरी में कथा, ढाडी और सिख गीत।'), { at: 'end' }),
    s('More kirtan by name', { k: 'pills', items: ['Listen', 'Simran', 'Artists'], pick: 2 }, w(
      'Choose a section, then press a name to hear it. The artists stand from A to Z, and there is a search box too.',
      'ਭਾਗ ਚੁਣੋ, ਫਿਰ ਸੁਣਨ ਲਈ ਨਾਂ ਦਬਾਓ। ਕਲਾਕਾਰਾਂ ਦੇ ਨਾਂ ਤਰਤੀਬ ਨਾਲ ਹਨ, ਅਤੇ ਖੋਜ ਦਾ ਡੱਬਾ ਵੀ ਹੈ।',
      'भाग चुनें, फिर सुनने के लिए नाम दबाएँ। कलाकारों के नाम क्रम से हैं, और खोज का डिब्बा भी है।'), { at: 'end', on: ['sources'] }),
    pageLanguage(),
  ], ['Kirtan', 'Sing along']),

  guide('sikhnet-play', 'SikhNet Play', 'musical-notes', w(
    'Thousands of kirtan, katha and paath recordings from SikhNet, played inside the app.',
    'ਸਿੱਖਨੈੱਟ ਤੋਂ ਕੀਰਤਨ, ਕਥਾ ਅਤੇ ਪਾਠ ਦੀਆਂ ਹਜ਼ਾਰਾਂ ਰਿਕਾਰਡਿੰਗਾਂ, ਐਪ ਵਿੱਚ ਹੀ ਚੱਲਦੀਆਂ ਹਨ।',
    'सिखनेट से कीर्तन, कथा और पाठ की हज़ारों रिकॉर्डिंग, ऐप में ही चलती हैं।'), [
    s(w('Categories', 'ਸ਼੍ਰੇਣੀਆਂ', 'श्रेणियाँ'), { k: 'tiles', items: [['musical-notes', 'Simran'], ['musical-notes', 'Katha'], ['musical-notes', 'Nitnem'], ['musical-notes', 'Kirtan']], pick: 1 }, w(
      'Press a tile, such as Simran or Katha, to open its recordings. Each tile says how many it holds.',
      'ਕੋਈ ਖਾਨਾ ਦਬਾਓ, ਜਿਵੇਂ ਸਿਮਰਨ ਜਾਂ ਕਥਾ, ਉਸਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਖੁੱਲ੍ਹਦੀਆਂ ਹਨ। ਹਰ ਖਾਨੇ ਉੱਤੇ ਗਿਣਤੀ ਲਿਖੀ ਹੈ।',
      'कोई खाना दबाएँ, जैसे सिमरन या कथा, उसकी रिकॉर्डिंग खुलती हैं। हर खाने पर गिनती लिखी है।'), { at: 'middle' }),
    s('Artists', { k: 'rows', items: [RAGI1, RAGI2, RAGI3] }, w(
      'Press Artists at the top for a list of names. Press a name to see all their recordings.',
      'ਨਾਵਾਂ ਦੀ ਲਿਸਟ ਲਈ ਉੱਪਰ “ਕਲਾਕਾਰ” ਦਬਾਓ। ਫਿਰ ਨਾਂ ਦਬਾਓ, ਉਨ੍ਹਾਂ ਦੀਆਂ ਸਾਰੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਦਿਸਣਗੀਆਂ।',
      'नामों की लिस्ट के लिए ऊपर “कलाकार” दबाएँ। फिर नाम दबाएँ, उनकी सारी रिकॉर्डिंग दिखेंगी।'), { at: 'top' }),
    find(w(
      'Type the name of a recording or an artist, in Punjabi, Hindi or English.',
      'ਰਿਕਾਰਡਿੰਗ ਜਾਂ ਕਲਾਕਾਰ ਦਾ ਨਾਂ ਪੰਜਾਬੀ, ਹਿੰਦੀ ਜਾਂ ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ ਲਿਖੋ।',
      'रिकॉर्डिंग या कलाकार का नाम पंजाबी, हिंदी या अंग्रेज़ी में लिखें।'), 'anand', [ANAND]),
    s(w('Open a recording', 'ਰਿਕਾਰਡਿੰਗ ਖੋਲ੍ਹੋ', 'रिकॉर्डिंग खोलें'), { k: 'rows', items: [REC1, REC2, REC3] }, w(
      'Press a recording and its page opens, where you press Play. Show more at the end brings more of the list.',
      'ਰਿਕਾਰਡਿੰਗ ਦਬਾਓ, ਉਸਦਾ ਪੇਜ ਖੁੱਲ੍ਹਦਾ ਹੈ, ਉੱਥੇ ਚਲਾਓ। ਅਖ਼ੀਰ ਵਿੱਚ “ਹੋਰ ਦਿਖਾਓ” ਲਿਸਟ ਅੱਗੇ ਵਧਾਉਂਦਾ ਹੈ।',
      'रिकॉर्डिंग दबाएँ, उसका पेज खुलता है, वहाँ चलाएँ। अंत में “और दिखाएँ” लिस्ट आगे बढ़ाता है।'), { at: 'middle' }),
    pageLanguage(),
  ]),

  guide('kirtan-karaoke', 'Sing Kirtan', 'mic', w(
    'Choose a kirtan recording and sing it. The words fill as the music plays.',
    'ਕੀਰਤਨ ਦੀ ਰਿਕਾਰਡਿੰਗ ਚੁਣੋ ਅਤੇ ਗਾਓ। ਸੰਗੀਤ ਦੇ ਨਾਲ ਨਾਲ ਬੋਲ ਭਰਦੇ ਜਾਂਦੇ ਹਨ।',
    'कीर्तन की रिकॉर्डिंग चुनें और गाएँ। संगीत के साथ-साथ बोल भरते जाते हैं।'), [
    s(w('Pick a recording', 'ਰਿਕਾਰਡਿੰਗ ਚੁਣੋ', 'रिकॉर्डिंग चुनें'), { k: 'rows', items: [REC1, REC2, REC3], icon: 'mic', then: w('The singing page opens', 'ਗਾਉਣ ਵਾਲਾ ਪੇਜ ਖੁੱਲ੍ਹਦਾ ਹੈ', 'गाने का पेज खुलता है') }, w(
      'Press a name in the list. Its singing page opens, where you press Start singing.',
      'ਲਿਸਟ ਵਿੱਚੋਂ ਨਾਂ ਦਬਾਓ। ਗਾਉਣ ਵਾਲਾ ਪੇਜ ਖੁੱਲ੍ਹਦਾ ਹੈ, ਉੱਥੇ “ਗਾਉਣਾ ਸ਼ੁਰੂ ਕਰੋ” ਦਬਾਓ।',
      'लिस्ट में से नाम दबाएँ। गाने का पेज खुलता है, वहाँ “गाना शुरू करें” दबाएँ।'), { at: 'middle' }),
    find(w(
      'Type the name of a shabad or a ragi to find it in this list.',
      'ਇਸ ਲਿਸਟ ਵਿੱਚ ਲੱਭਣ ਲਈ ਸ਼ਬਦ ਜਾਂ ਰਾਗੀ ਦਾ ਨਾਂ ਲਿਖੋ।',
      'इस लिस्ट में खोजने के लिए शबद या रागी का नाम लिखें।'), 'Asa', [REC1], { at: 'top', on: ['search_scopes'] }),
    s(w('The recording that plays', 'ਜੋ ਰਿਕਾਰਡਿੰਗ ਚੱਲ ਰਹੀ ਹੈ', 'जो रिकॉर्डिंग चल रही है'), { k: 'player', title: 'Sing along' }, w(
      'After you press Sing along in the Kirtan library, the player is at the top here, with the words and practice tools.',
      'ਕੀਰਤਨ ਲਾਇਬ੍ਰੇਰੀ ਵਿੱਚ “ਨਾਲ ਗਾਓ” ਦਬਾਉਣ ਤੋਂ ਬਾਅਦ ਪਲੇਅਰ ਇੱਥੇ ਉੱਪਰ ਹੁੰਦਾ ਹੈ, ਬੋਲਾਂ ਅਤੇ ਅਭਿਆਸ ਸਮੇਤ।',
      'कीर्तन लाइब्रेरी में “साथ गाएँ” दबाने के बाद प्लेयर यहाँ ऊपर रहता है, बोलों और अभ्यास के साथ।'), { at: 'top' }),
    ...singingTools(),
  ]),

  guide('sing/[id]', 'Sing', 'mic', w(
    'Sing one kirtan recording here. The words fill in time, and you can hear yourself afterwards.',
    'ਇੱਥੇ ਕੀਰਤਨ ਦੀ ਇੱਕ ਰਿਕਾਰਡਿੰਗ ਨਾਲ ਗਾਓ। ਬੋਲ ਸਮੇਂ ਨਾਲ ਭਰਦੇ ਹਨ, ਅਤੇ ਬਾਅਦ ਵਿੱਚ ਆਪਣਾ ਗਾਇਆ ਸੁਣ ਸਕਦੇ ਹੋ।',
    'यहाँ कीर्तन की एक रिकॉर्डिंग के साथ गाएँ। बोल समय के साथ भरते हैं, और बाद में अपना गाना सुन सकते हैं।'), [
    s('Start singing', { k: 'button', icon: 'mic' }, w(
      'Press it and the music begins. 3, 2, 1 counts you in before the first line. Use headphones if you can.',
      'ਇਹ ਦਬਾਓ, ਸੰਗੀਤ ਸ਼ੁਰੂ ਹੁੰਦਾ ਹੈ। ਪਹਿਲੀ ਪੰਗਤੀ ਤੋਂ ਪਹਿਲਾਂ 3, 2, 1 ਦੀ ਗਿਣਤੀ ਹੁੰਦੀ ਹੈ। ਹੋ ਸਕੇ ਤਾਂ ਹੈੱਡਫ਼ੋਨ ਲਾਓ।',
      'इसे दबाएँ, संगीत शुरू होता है। पहली लाइन से पहले 3, 2, 1 की गिनती होती है। हो सके तो हेडफ़ोन लगाएँ।'), { at: 'top' }),
    s('Test my microphone', { k: 'record', then: w('It says that it hears you', 'ਇਹ ਦੱਸਦਾ ਹੈ ਕਿ ਤੁਸੀਂ ਸੁਣਾਈ ਦਿੰਦੇ ਹੋ', 'यह बताता है कि आप सुनाई देते हैं') }, w(
      'Before you begin, press this and sing one long note. The page tells you when it hears you.',
      'ਸ਼ੁਰੂ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ ਇਹ ਦਬਾਓ ਅਤੇ ਇੱਕ ਲੰਮੀ ਸੁਰ ਲਾਓ। ਤੁਹਾਡੀ ਆਵਾਜ਼ ਸੁਣਦੇ ਹੀ ਪੇਜ ਦੱਸ ਦਿੰਦਾ ਹੈ।',
      'शुरू करने से पहले यह दबाएँ और एक लंबा सुर लगाएँ। आपकी आवाज़ सुनते ही पेज बता देता है।'), { at: 'top' }),
    s("Ragi's voice", { k: 'pills', items: ['With the ragi', 'Music only'], pick: 1 }, w(
      'Sing with the ragi’s voice to guide you, or with the music only. Music only is there for recordings that have it.',
      'ਰਾਗੀ ਦੀ ਆਵਾਜ਼ ਨਾਲ ਗਾਓ, ਜਾਂ ਸਿਰਫ਼ ਸੰਗੀਤ ਉੱਤੇ। “ਸਿਰਫ਼ ਸੰਗੀਤ” ਉਨ੍ਹਾਂ ਰਿਕਾਰਡਿੰਗਾਂ ਲਈ ਹੈ ਜਿਨ੍ਹਾਂ ਦਾ ਇਹ ਬਣਿਆ ਹੋਇਆ ਹੈ।',
      'रागी की आवाज़ के साथ गाएँ, या सिर्फ़ संगीत पर। “केवल संगीत” उन रिकॉर्डिंग के लिए है जिनका यह बना हुआ है।'), { at: 'middle', on: ['sing_backing'] }),
    s('Long breaks between lines', { k: 'pills', items: ['Skip them', 'Play them'], pick: 1 }, w(
      'Skip them jumps over long music between the lines. Play them lets the whole recording run.',
      '“ਛੱਡ ਦਿਓ” ਪੰਗਤੀਆਂ ਵਿਚਲਾ ਲੰਮਾ ਸੰਗੀਤ ਛੱਡ ਜਾਂਦਾ ਹੈ। “ਚਲਾਓ” ਪੂਰੀ ਰਿਕਾਰਡਿੰਗ ਚਲਾਉਂਦਾ ਹੈ।',
      '“छोड़ दें” लाइनों के बीच का लंबा संगीत छोड़ देता है। “चलाएँ” पूरी रिकॉर्डिंग चलाता है।'), { at: 'middle' }),
    s('Record my voice', { k: 'pills', items: ['Record', "Don't record"], pick: 1 }, w(
      'With Record you can hear your singing afterwards. It stays on this device.',
      '“ਰਿਕਾਰਡ ਕਰੋ” ਚੁਣੋ ਤਾਂ ਬਾਅਦ ਵਿੱਚ ਆਪਣਾ ਗਾਇਆ ਸੁਣ ਸਕਦੇ ਹੋ। ਇਹ ਤੁਹਾਡੇ ਫ਼ੋਨ ਵਿੱਚ ਹੀ ਰਹਿੰਦਾ ਹੈ।',
      '“रिकॉर्ड करें” चुनें तो बाद में अपना गाना सुन सकते हैं। यह आपके फ़ोन में ही रहता है।'), { at: 'middle' }),
    s('Music level under your voice', { k: 'pills', items: ['Full', 'Middle', 'Soft'], pick: 2 }, w(
      'Choose how loud the music is while you sing: soft, middle or full.',
      'ਚੁਣੋ ਕਿ ਗਾਉਂਦੇ ਸਮੇਂ ਸੰਗੀਤ ਦੀ ਆਵਾਜ਼ ਕਿੰਨੀ ਹੋਵੇ: ਘੱਟ, ਵਿਚਕਾਰਲੀ ਜਾਂ ਪੂਰੀ।',
      'चुनें कि गाते समय संगीत की आवाज़ कितनी हो: कम, बीच की या पूरी।'), { at: 'middle' }),
    s('Speed', { k: 'pills', items: ['Normal', '90%', '75%'], pick: 1 }, w(
      'Slow the music to 90% or 75% to learn it. The pitch stays the same.',
      'ਸਿੱਖਣ ਲਈ ਸੰਗੀਤ ਨੂੰ 90% ਜਾਂ 75% ’ਤੇ ਹੌਲੀ ਕਰੋ। ਸੁਰ ਉਹੀ ਰਹਿੰਦੀ ਹੈ।',
      'सीखने के लिए संगीत को 90% या 75% पर धीमा करें। सुर वही रहता है।'), { at: 'middle', on: ['sing_slow'] }),
    s(w('The words', 'ਬੋਲ', 'बोल'), { k: 'reading', does: 'jump' }, w(
      'All the lines are listed at the end. Press any line and the singing starts there.',
      'ਅਖ਼ੀਰ ਵਿੱਚ ਸਾਰੀਆਂ ਪੰਗਤੀਆਂ ਹਨ। ਕੋਈ ਪੰਗਤੀ ਦਬਾਓ, ਗਾਉਣਾ ਉੱਥੋਂ ਸ਼ੁਰੂ ਹੁੰਦਾ ਹੈ।',
      'अंत में सारी लाइनें हैं। कोई लाइन दबाएँ, गाना वहीं से शुरू होता है।'), { at: 'end' }),
    s(w('While you sing', 'ਗਾਉਂਦੇ ਸਮੇਂ', 'गाते समय'), { k: 'reading', does: 'follow' }, w(
      'The words fill as they are sung. If the microphone is on, your note shows on the ragi’s tune above them.',
      'ਬੋਲ ਗਾਉਣ ਦੇ ਨਾਲ ਭਰਦੇ ਹਨ। ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਚਾਲੂ ਹੋਵੇ ਤਾਂ ਉੱਪਰ ਰਾਗੀ ਦੀ ਸੁਰ ਉੱਤੇ ਤੁਹਾਡੀ ਸੁਰ ਦਿਸਦੀ ਹੈ।',
      'बोल गाने के साथ भरते हैं। माइक्रोफ़ोन चालू हो तो ऊपर रागी के सुर पर आपका सुर दिखता है।'), { at: 'middle' }),
    s(w('The buttons while you sing', 'ਗਾਉਂਦੇ ਸਮੇਂ ਦੇ ਬਟਨ', 'गाते समय के बटन'), { k: 'pills', items: ['Pause', "Ragi's voice", 'Start again', 'Finish'], pick: 3 }, w(
      'Pause the music, turn the ragi’s voice on or off, start again, or press Finish to see how you sang.',
      'ਸੰਗੀਤ ਰੋਕੋ, ਰਾਗੀ ਦੀ ਆਵਾਜ਼ ਚਾਲੂ ਜਾਂ ਬੰਦ ਕਰੋ, ਮੁੜ ਸ਼ੁਰੂ ਕਰੋ, ਜਾਂ ਨਤੀਜਾ ਵੇਖਣ ਲਈ “ਪੂਰਾ ਕਰੋ” ਦਬਾਓ।',
      'संगीत रोकें, रागी की आवाज़ चालू या बंद करें, फिर से शुरू करें, या नतीजा देखने के लिए “पूरा करें” दबाएँ।'), { at: 'foot' }),
    s('Line by line', { k: 'rows', items: [w('Line 1', 'ਪੰਗਤੀ 1', 'लाइन 1'), w('Line 2', 'ਪੰਗਤੀ 2', 'लाइन 2')], right: 'none' }, w(
      'After Finish you see how close each line was to the tune. Then sing again, or practise the weakest line.',
      '“ਪੂਰਾ ਕਰੋ” ਤੋਂ ਬਾਅਦ ਦਿਸਦਾ ਹੈ ਕਿ ਹਰ ਪੰਗਤੀ ਸੁਰ ਦੇ ਕਿੰਨੀ ਨੇੜੇ ਸੀ। ਫਿਰ ਦੁਬਾਰਾ ਗਾਓ, ਜਾਂ ਕਮਜ਼ੋਰ ਪੰਗਤੀ ਦਾ ਅਭਿਆਸ ਕਰੋ।',
      '“पूरा करें” के बाद दिखता है कि हर लाइन सुर के कितनी पास थी। फिर से गाएँ, या कमज़ोर लाइन का अभ्यास करें।'), { at: 'end', on: ['sing_guide'] }),
    s('Hear my singing', { k: 'button', icon: 'play' }, w(
      'Plays your voice with the music. Below you can set how loud each one is, and move your voice earlier or later.',
      'ਤੁਹਾਡੀ ਆਵਾਜ਼ ਸੰਗੀਤ ਨਾਲ ਚੱਲਦੀ ਹੈ। ਹੇਠਾਂ ਦੋਹਾਂ ਦੀ ਉੱਚਾਈ ਚੁਣੋ, ਅਤੇ ਆਪਣੀ ਆਵਾਜ਼ ਨੂੰ ਥੋੜ੍ਹਾ ਪਹਿਲਾਂ ਜਾਂ ਬਾਅਦ ਵਿੱਚ ਕਰੋ।',
      'आपकी आवाज़ संगीत के साथ चलती है। नीचे दोनों की तेज़ी चुनें, और अपनी आवाज़ को थोड़ा पहले या बाद में करें।'), { at: 'top' }),
    s('Save my recording', { k: 'button', icon: 'download', tone: 'ghost' }, w(
      'Keeps your own voice as a file. The kirtan’s music is not put in it, because it belongs to the ragi.',
      'ਤੁਹਾਡੀ ਆਪਣੀ ਆਵਾਜ਼ ਫਾਈਲ ਵਿੱਚ ਸੇਵ ਹੋ ਜਾਂਦੀ ਹੈ। ਕੀਰਤਨ ਦਾ ਸੰਗੀਤ ਉਸ ਵਿੱਚ ਨਹੀਂ ਹੁੰਦਾ, ਕਿਉਂਕਿ ਉਹ ਰਾਗੀ ਦਾ ਹੈ।',
      'आपकी अपनी आवाज़ फ़ाइल में सेव हो जाती है। कीर्तन का संगीत उसमें नहीं होता, क्योंकि वह रागी का है।'), { at: 'end' }),
  ]),

  guide('library', 'Library', 'disc', w(
    'Recordings by who speaks or sings them and by album: katha, dhadi vaaran and Sikh songs.',
    'ਬੋਲਣ ਜਾਂ ਗਾਉਣ ਵਾਲੇ ਅਤੇ ਐਲਬਮ ਦੇ ਹਿਸਾਬ ਨਾਲ ਰਿਕਾਰਡਿੰਗਾਂ: ਕਥਾ, ਢਾਡੀ ਵਾਰਾਂ ਅਤੇ ਸਿੱਖ ਗੀਤ।',
    'बोलने या गाने वाले और एल्बम के हिसाब से रिकॉर्डिंग: कथा, ढाडी वारां और सिख गीत।'), [
    find(w(
      'Type a title, a singer or an album. The recordings come right below, and a press plays them.',
      'ਟਾਈਟਲ, ਕਲਾਕਾਰ ਜਾਂ ਐਲਬਮ ਦਾ ਨਾਂ ਲਿਖੋ। ਰਿਕਾਰਡਿੰਗਾਂ ਹੇਠਾਂ ਆ ਜਾਂਦੀਆਂ ਹਨ, ਦਬਾਓ ਅਤੇ ਸੁਣੋ।',
      'टाइटल, कलाकार या एल्बम का नाम लिखें। रिकॉर्डिंग नीचे आ जाती हैं, दबाएँ और सुनें।'), 'Katha', [REC1, REC2]),
    s(w('Open a kind', 'ਕਿਸਮ ਖੋਲ੍ਹੋ', 'टाइप खोलें'), { k: 'rows', items: ['Katha and Vichar', 'Dhadi and Vaaran', 'Sikh Songs'], icon: 'musical-notes' }, w(
      'Press one and you see who speaks or sings. Choose a name, then an album, then a recording.',
      'ਕੋਈ ਇੱਕ ਦਬਾਓ, ਬੋਲਣ ਜਾਂ ਗਾਉਣ ਵਾਲਿਆਂ ਦੇ ਨਾਂ ਦਿਸਦੇ ਹਨ। ਨਾਂ ਚੁਣੋ, ਫਿਰ ਐਲਬਮ, ਫਿਰ ਰਿਕਾਰਡਿੰਗ।',
      'कोई एक दबाएँ, बोलने या गाने वालों के नाम दिखते हैं। नाम चुनें, फिर एल्बम, फिर रिकॉर्डिंग।'), { at: 'middle' }),
    s('Saved for offline', { k: 'rows', items: ['Saved for offline'], icon: 'download' }, w(
      'When you have saved recordings on the phone, this row opens them. They play without internet.',
      'ਜਦੋਂ ਤੁਸੀਂ ਫ਼ੋਨ ਵਿੱਚ ਰਿਕਾਰਡਿੰਗਾਂ ਸੇਵ ਕੀਤੀਆਂ ਹੋਣ, ਇਹ ਉਨ੍ਹਾਂ ਨੂੰ ਖੋਲ੍ਹਦਾ ਹੈ। ਉਹ ਬਿਨਾਂ ਇੰਟਰਨੈੱਟ ਚੱਲਦੀਆਂ ਹਨ।',
      'जब आपने फ़ोन में रिकॉर्डिंग सेव की हों, यह उन्हें खोलता है। वे बिना इंटरनेट चलती हैं।'), { at: 'middle', only: 'phone' }),
  ]),

  guide('library/artists', 'Artists', 'people', w(
    'Everyone who sings, speaks or reads in the Library, by name.',
    'ਲਾਇਬ੍ਰੇਰੀ ਵਿੱਚ ਗਾਉਣ, ਬੋਲਣ ਜਾਂ ਪੜ੍ਹਨ ਵਾਲੇ ਸਾਰੇ, ਨਾਂ ਦੇ ਹਿਸਾਬ ਨਾਲ।',
    'लाइब्रेरी में गाने, बोलने या पढ़ने वाले सभी, नाम के हिसाब से।'), [
    s('Find an artist', { k: 'search', typed: 'Singh', found: [RAGI1, RAGI2] }, w(
      'When the list is long, type a part of the name in the box at the top.',
      'ਲਿਸਟ ਲੰਮੀ ਹੋਵੇ ਤਾਂ ਉੱਪਰਲੇ ਡੱਬੇ ਵਿੱਚ ਨਾਂ ਦਾ ਕੋਈ ਹਿੱਸਾ ਲਿਖੋ।',
      'लिस्ट लंबी हो तो ऊपर के डिब्बे में नाम का कोई हिस्सा लिखें।'), { at: 'top' }),
    s(w('Choose a name', 'ਨਾਂ ਚੁਣੋ', 'नाम चुनें'), { k: 'rows', items: [RAGI1, RAGI2, RAGI3] }, w(
      'Press a name to see their albums. Beside it you see how many recordings there are.',
      'ਐਲਬਮਾਂ ਵੇਖਣ ਲਈ ਨਾਂ ਦਬਾਓ। ਨਾਲ ਲਿਖਿਆ ਹੈ ਕਿ ਕਿੰਨੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਹਨ।',
      'एल्बम देखने के लिए नाम दबाएँ। साथ में लिखा है कि कितनी रिकॉर्डिंग हैं।'), { at: 'middle' }),
  ]),

  guide('library/artist', w('Albums of one artist', 'ਇੱਕ ਕਲਾਕਾਰ ਦੀਆਂ ਐਲਬਮਾਂ', 'एक कलाकार के एल्बम'), 'albums', w(
    'All the albums of one singer, speaker or reader.',
    'ਇੱਕ ਗਾਉਣ, ਬੋਲਣ ਜਾਂ ਪੜ੍ਹਨ ਵਾਲੇ ਦੀਆਂ ਸਾਰੀਆਂ ਐਲਬਮਾਂ।',
    'एक गाने, बोलने या पढ़ने वाले के सारे एल्बम।'), [
    s(w('Open an album', 'ਐਲਬਮ ਖੋਲ੍ਹੋ', 'एल्बम खोलें'), { k: 'rows', items: [ALBUM1, ALBUM2], icon: 'albums' }, w(
      'Press an album to see the recordings in it.',
      'ਐਲਬਮ ਦਬਾਓ, ਉਸ ਵਿਚਲੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਦਿਸਣਗੀਆਂ।',
      'एल्बम दबाएँ, उसकी रिकॉर्डिंग दिखेंगी।'), { at: 'middle' }),
    s('All recordings', { k: 'rows', items: ['All recordings'], icon: 'list' }, w(
      'When there is more than one album, this row at the top puts all their recordings in one list.',
      'ਜਦੋਂ ਇੱਕ ਤੋਂ ਵੱਧ ਐਲਬਮਾਂ ਹੋਣ, ਉੱਪਰਲੀ ਇਹ ਲਾਈਨ ਸਾਰੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਇੱਕੋ ਲਿਸਟ ਵਿੱਚ ਦਿਖਾਉਂਦੀ ਹੈ।',
      'जब एक से ज़्यादा एल्बम हों, ऊपर की यह लाइन सारी रिकॉर्डिंग एक ही लिस्ट में दिखाती है।'), { at: 'top' }),
    find(w(
      'With more than one album there is also a box: type a name and only those albums stay.',
      'ਇੱਕ ਤੋਂ ਵੱਧ ਐਲਬਮਾਂ ਹੋਣ ਤਾਂ ਇੱਕ ਡੱਬਾ ਵੀ ਹੁੰਦਾ ਹੈ: ਨਾਂ ਲਿਖੋ, ਸਿਰਫ਼ ਉਹੀ ਐਲਬਮਾਂ ਰਹਿਣਗੀਆਂ।',
      'एक से ज़्यादा एल्बम हों तो एक डिब्बा भी रहता है: नाम लिखें, सिर्फ़ वही एल्बम रहेंगे।'), 'Simran', [ALBUM1], { at: 'top', on: ['search_scopes'] }),
  ]),

  guide('library/album', w('Recordings of an album', 'ਐਲਬਮ ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ', 'एल्बम की रिकॉर्डिंग'), 'disc', w(
    'The recordings of one album, in their own order.',
    'ਇੱਕ ਐਲਬਮ ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ, ਆਪਣੀ ਤਰਤੀਬ ਵਿੱਚ।',
    'एक एल्बम की रिकॉर्डिंग, अपने क्रम में।'), [
    s('Play', { k: 'rows', items: [REC1, REC2, REC3], right: 'play', pick: 1 }, w(
      'Press a recording to play it, and again to pause. The next ones follow by themselves.',
      'ਰਿਕਾਰਡਿੰਗ ਚਲਾਉਣ ਲਈ ਦਬਾਓ, ਰੋਕਣ ਲਈ ਫਿਰ ਦਬਾਓ। ਅਗਲੀਆਂ ਆਪੇ ਚੱਲਦੀਆਂ ਹਨ।',
      'रिकॉर्डिंग चलाने के लिए दबाएँ, रोकने के लिए फिर दबाएँ। अगली अपने आप चलती हैं।'), { at: 'middle' }),
    heart(),
    keepOffline(),
    s('Sing along', { k: 'button', icon: 'mic', tone: 'ghost' }, w(
      'Under recordings that have their words. It plays the recording and opens the words, lit as they are sung.',
      'ਉਨ੍ਹਾਂ ਰਿਕਾਰਡਿੰਗਾਂ ਹੇਠਾਂ ਜਿਨ੍ਹਾਂ ਦੇ ਬੋਲ ਹਨ। ਇਹ ਰਿਕਾਰਡਿੰਗ ਚਲਾ ਕੇ ਬੋਲ ਖੋਲ੍ਹਦਾ ਹੈ, ਜੋ ਗਾਉਣ ਦੇ ਨਾਲ ਚਮਕਦੇ ਹਨ।',
      'उन रिकॉर्डिंग के नीचे जिनके बोल हैं। यह रिकॉर्डिंग चलाकर बोल खोलता है, जो गाने के साथ चमकते हैं।'), { at: 'middle' }),
    find(w(
      'Type a word from the title to find a recording in this album.',
      'ਇਸ ਐਲਬਮ ਵਿੱਚ ਰਿਕਾਰਡਿੰਗ ਲੱਭਣ ਲਈ ਟਾਈਟਲ ਦਾ ਕੋਈ ਸ਼ਬਦ ਲਿਖੋ।',
      'इस एल्बम में रिकॉर्डिंग खोजने के लिए टाइटल का कोई शब्द लिखें।'), 'Asa', [REC1], { at: 'top', on: ['search_scopes'] }),
  ]),

  guide('library/saved', 'Saved for offline', 'download', w(
    'The recordings you keep on this phone, to hear without internet.',
    'ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਸੇਵ ਕੀਤੀਆਂ ਤੁਹਾਡੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ, ਬਿਨਾਂ ਇੰਟਰਨੈੱਟ ਸੁਣਨ ਲਈ।',
    'इस फ़ोन में सेव की हुई आपकी रिकॉर्डिंग, बिना इंटरनेट सुनने के लिए।'), [
    s(w('Play without internet', 'ਬਿਨਾਂ ਇੰਟਰਨੈੱਟ ਚਲਾਓ', 'बिना इंटरनेट चलाएँ'), { k: 'rows', items: [REC1, REC2, REC3], right: 'play' }, w(
      'Press a recording and it plays from the phone, even with no internet. A box at the top finds one by name.',
      'ਰਿਕਾਰਡਿੰਗ ਦਬਾਓ, ਉਹ ਬਿਨਾਂ ਇੰਟਰਨੈੱਟ ਵੀ ਫ਼ੋਨ ਤੋਂ ਚੱਲਦੀ ਹੈ। ਉੱਪਰਲੇ ਡੱਬੇ ਵਿੱਚ ਨਾਂ ਨਾਲ ਲੱਭੋ।',
      'रिकॉर्डिंग दबाएँ, वह बिना इंटरनेट भी फ़ोन से चलती है। ऊपर के डिब्बे में नाम से खोजें।'), { at: 'middle', only: 'phone' }),
    s('Delete', { k: 'icon', icon: 'trash' }, w(
      'The bin beside a recording removes it from the phone. The app asks you first, and you can still hear it online.',
      'ਰਿਕਾਰਡਿੰਗ ਨਾਲ ਵਾਲਾ ਕੂੜੇਦਾਨ ਉਸਨੂੰ ਫ਼ੋਨ ਵਿੱਚੋਂ ਹਟਾਉਂਦਾ ਹੈ। ਐਪ ਪਹਿਲਾਂ ਪੁੱਛਦੀ ਹੈ। ਇੰਟਰਨੈੱਟ ਨਾਲ ਤੁਸੀਂ ਉਹ ਫਿਰ ਵੀ ਸੁਣ ਸਕਦੇ ਹੋ।',
      'रिकॉर्डिंग के पास का कूड़ेदान उसे फ़ोन से हटाता है। ऐप पहले पूछता है। इंटरनेट से आप उसे फिर भी सुन सकते हैं।'), { at: 'middle', only: 'phone' }),
    s('Download only on Wi-Fi', { k: 'switch' }, w(
      'Turn it on and recordings are saved only when you are on Wi-Fi, so your mobile data is not used.',
      'ਇਹ ਚਾਲੂ ਕਰੋ, ਰਿਕਾਰਡਿੰਗਾਂ ਸਿਰਫ਼ ਵਾਈ-ਫ਼ਾਈ ਉੱਤੇ ਸੇਵ ਹੋਣਗੀਆਂ, ਤੁਹਾਡਾ ਮੋਬਾਈਲ ਡਾਟਾ ਨਹੀਂ ਲੱਗੇਗਾ।',
      'इसे चालू करें, रिकॉर्डिंग सिर्फ़ वाई-फ़ाई पर सेव होंगी, आपका मोबाइल डेटा नहीं लगेगा।'), { at: 'top', only: 'phone', on: ['download_manager'] }),
    s('Try again', { k: 'button', tone: 'ghost', icon: 'refresh' }, w(
      'If a recording did not come through, it is named at the top. Try again fetches it, and Remove takes it off the list.',
      'ਜੇ ਕੋਈ ਰਿਕਾਰਡਿੰਗ ਡਾਊਨਲੋਡ ਨਹੀਂ ਹੋਈ, ਉਸਦਾ ਨਾਂ ਉੱਪਰ ਹੁੰਦਾ ਹੈ। ਇਹ ਬਟਨ ਉਸਨੂੰ ਫਿਰ ਲਿਆਉਂਦਾ ਹੈ, ਨਾਲ ਵਾਲਾ ਲਿਸਟ ਵਿੱਚੋਂ ਹਟਾਉਂਦਾ ਹੈ।',
      'अगर कोई रिकॉर्डिंग डाउनलोड नहीं हुई, उसका नाम ऊपर रहता है। यह बटन उसे फिर लाता है, पास वाला लिस्ट से हटाता है।'), { at: 'top', only: 'phone', on: ['download_manager'] }),
    s('Delete all downloads', { k: 'button', tone: 'ghost', icon: 'trash' }, w(
      'Empties this page and frees the space on your phone. The line at the top says how much space is used.',
      'ਇਹ ਪੇਜ ਖਾਲੀ ਕਰ ਕੇ ਫ਼ੋਨ ਵਿੱਚ ਥਾਂ ਬਣਾਉਂਦਾ ਹੈ। ਉੱਪਰ ਲਿਖਿਆ ਹੁੰਦਾ ਹੈ ਕਿ ਕਿੰਨੀ ਥਾਂ ਲੱਗੀ ਹੋਈ ਹੈ।',
      'यह पेज ख़ाली करके फ़ोन में जगह बनाता है। ऊपर लिखा रहता है कि कितनी जगह लगी है।'), { at: 'top', only: 'phone', on: ['download_manager'] }),
    s('Open the Library', { k: 'button', tone: 'ghost' }, w(
      'Saving works in the phone app, not on the website. This button takes you to the Library to listen online.',
      'ਸੇਵ ਕਰਨਾ ਫ਼ੋਨ ਵਾਲੀ ਐਪ ਵਿੱਚ ਹੁੰਦਾ ਹੈ, ਵੈੱਬਸਾਈਟ ’ਤੇ ਨਹੀਂ। ਇਹ ਬਟਨ ਇੰਟਰਨੈੱਟ ਨਾਲ ਸੁਣਨ ਲਈ ਲਾਇਬ੍ਰੇਰੀ ਖੋਲ੍ਹਦਾ ਹੈ।',
      'सेव करना फ़ोन वाले ऐप में होता है, वेबसाइट पर नहीं। यह बटन इंटरनेट से सुनने के लिए लाइब्रेरी खोलता है।'), { at: 'middle', only: 'web' }),
  ]),

  guide('library/karaoke', 'Sing along', 'mic', w(
    'The words of the recording that is playing, lit as they are sung, with tools to practise.',
    'ਜੋ ਰਿਕਾਰਡਿੰਗ ਚੱਲ ਰਹੀ ਹੈ ਉਸਦੇ ਬੋਲ, ਗਾਉਣ ਦੇ ਨਾਲ ਚਮਕਦੇ ਹੋਏ, ਅਤੇ ਅਭਿਆਸ ਦੇ ਬਟਨ।',
    'जो रिकॉर्डिंग चल रही है उसके बोल, गाने के साथ चमकते हुए, और अभ्यास के बटन।'), [
    s(w('Open the Kirtan library', 'ਕੀਰਤਨ ਲਾਇਬ੍ਰੇਰੀ ਖੋਲ੍ਹੋ', 'कीर्तन लाइब्रेरी खोलें'), { k: 'button', tone: 'ghost' }, w(
      'If nothing is playing, press this, find a recording and press Sing along under it. Then its words open here.',
      'ਜੇ ਕੁਝ ਨਹੀਂ ਚੱਲ ਰਿਹਾ, ਇਹ ਦਬਾਓ, ਰਿਕਾਰਡਿੰਗ ਲੱਭੋ ਅਤੇ ਉਸ ਹੇਠਾਂ “ਨਾਲ ਗਾਓ” ਦਬਾਓ। ਫਿਰ ਬੋਲ ਇੱਥੇ ਖੁੱਲ੍ਹਦੇ ਹਨ।',
      'अगर कुछ नहीं चल रहा, यह दबाएँ, रिकॉर्डिंग खोजें और उसके नीचे “साथ गाएँ” दबाएँ। फिर बोल यहाँ खुलते हैं।'), { at: 'middle', on: ['kirtan_library'] }),
    s(w('Play and pause', 'ਚਲਾਓ ਅਤੇ ਰੋਕੋ', 'चलाएँ और रोकें'), { k: 'player', title: 'Sing along' }, w(
      'The player at the top has play, ten seconds back or forward, volume and the sleep timer. Going back does not stop the recording.',
      'ਉੱਪਰਲੇ ਪਲੇਅਰ ਵਿੱਚ ਚਲਾਉਣਾ, ਦਸ ਸਕਿੰਟ ਪਿੱਛੇ ਜਾਂ ਅੱਗੇ, ਆਵਾਜ਼ ਅਤੇ ਨੀਂਦ ਟਾਈਮਰ ਹੈ। ਪਿੱਛੇ ਜਾਣ ਨਾਲ ਰਿਕਾਰਡਿੰਗ ਨਹੀਂ ਰੁਕਦੀ।',
      'ऊपर के प्लेयर में चलाना, दस सेकंड पीछे या आगे, आवाज़ और नींद टाइमर है। पीछे जाने से रिकॉर्डिंग नहीं रुकती।'), { at: 'top' }),
    ...singingTools(),
    s('Your practice', { k: 'rows', items: ['Your practice'], icon: 'time', right: 'none' }, w(
      'After you practise with the tune guide or the turns, your last times are listed here. They stay only on this phone, and Clear log removes them.',
      'ਸੁਰ ਗਾਈਡ ਜਾਂ ਵਾਰੀਆਂ ਨਾਲ ਅਭਿਆਸ ਤੋਂ ਬਾਅਦ ਤੁਹਾਡੇ ਪਿਛਲੇ ਅਭਿਆਸ ਇੱਥੇ ਦਿਸਦੇ ਹਨ। ਇਹ ਸਿਰਫ਼ ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਰਹਿੰਦੇ ਹਨ, ਅਤੇ ਹਟਾਏ ਜਾ ਸਕਦੇ ਹਨ।',
      'सुर गाइड या बारियों से अभ्यास के बाद आपके पिछले अभ्यास यहाँ दिखते हैं। ये सिर्फ़ इस फ़ोन में रहते हैं, और हटाए जा सकते हैं।'), { at: 'end', on: ['sing_log'] }),
  ]),

  guide('katha', 'Katha', 'mic', w(
    'Gurbani explained by many speakers. Listen here to understand it better.',
    'ਬਹੁਤ ਸਾਰੇ ਕਥਾਵਾਚਕਾਂ ਵੱਲੋਂ ਗੁਰਬਾਣੀ ਦੀ ਵਿਆਖਿਆ। ਚੰਗੀ ਤਰ੍ਹਾਂ ਸਮਝਣ ਲਈ ਸੁਣੋ।',
    'बहुत से कथावाचकों से गुरबाणी की व्याख्या। अच्छी तरह समझने के लिए सुनें।'), [
    s('Vyakhya', { k: 'rows', items: ['Vyakhya'], icon: 'headset' }, w(
      'Opens the recordings that explain each bani and each Ang, one by one.',
      'ਹਰ ਬਾਣੀ ਅਤੇ ਹਰ ਅੰਗ ਨੂੰ ਸਮਝਾਉਣ ਵਾਲੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਖੋਲ੍ਹਦਾ ਹੈ।',
      'हर बाणी और हर अंग को समझाने वाली रिकॉर्डिंग खोलता है।'), { at: 'top', on: ['vyakhya'] }),
    s('Our own katha recordings', { k: 'dropdown', label: 'Orator', items: [w('Orator 1', 'ਕਥਾਵਾਚਕ 1', 'कथावाचक 1'), w('Orator 2', 'ਕਥਾਵਾਚਕ 2', 'कथावाचक 2')], pick: 1 }, w(
      'Choose who speaks, then the series, then press a recording. The rest of the series follows by itself.',
      'ਕਥਾਵਾਚਕ ਚੁਣੋ, ਫਿਰ ਲੜੀ, ਫਿਰ ਰਿਕਾਰਡਿੰਗ ਦਬਾਓ। ਲੜੀ ਦੀਆਂ ਬਾਕੀ ਆਪੇ ਚੱਲਦੀਆਂ ਹਨ।',
      'कथावाचक चुनें, फिर सीरीज़, फिर रिकॉर्डिंग दबाएँ। सीरीज़ की बाक़ी अपने आप चलती हैं।'), { at: 'top', on: ['kirtan_local'] }),
    s(w('Choose the kind', 'ਕਿਸਮ ਚੁਣੋ', 'टाइप चुनें'), { k: 'pills', items: ['Katha', 'Browse by orator', 'Kirtan with katha'], pick: 1 }, w(
      'Katha shows whole collections. Browse by orator lists the speakers by name. Kirtan with katha has both together.',
      '“ਕਥਾ” ਵਿੱਚ ਪੂਰੇ ਕਲੈਕਸ਼ਨ ਹਨ। “ਕਥਾਵਾਚਕ ਅਨੁਸਾਰ” ਵਿੱਚ ਕਥਾਵਾਚਕਾਂ ਦੇ ਨਾਂ ਹਨ। “ਕਥਾ ਸਮੇਤ ਕੀਰਤਨ” ਵਿੱਚ ਦੋਵੇਂ ਹਨ।',
      '“कथा” में पूरे कलेक्शन हैं। “कथावाचक अनुसार” में कथावाचकों के नाम हैं। “कथा सहित कीर्तन” में दोनों हैं।'), { at: 'top' }),
    find(w(
      'Type a speaker’s name or a subject. Names and recordings with those words come up below.',
      'ਕਥਾਵਾਚਕ ਦਾ ਨਾਂ ਜਾਂ ਟੌਪਿਕ ਲਿਖੋ। ਉਸ ਨਾਲ ਮਿਲਦੇ ਨਾਂ ਅਤੇ ਰਿਕਾਰਡਿੰਗਾਂ ਹੇਠਾਂ ਆ ਜਾਂਦੀਆਂ ਹਨ।',
      'कथावाचक का नाम या टॉपिक लिखें। उससे मिलते नाम और रिकॉर्डिंग नीचे आ जाते हैं।'), 'Katha', ['Katha']),
    s(w('Press a name', 'ਨਾਂ ਦਬਾਓ', 'नाम दबाएँ'), { k: 'rows', items: [w('Orator 1', 'ਕਥਾਵਾਚਕ 1', 'कथावाचक 1'), w('Orator 2', 'ਕਥਾਵਾਚਕ 2', 'कथावाचक 2'), w('Orator 3', 'ਕਥਾਵਾਚਕ 3', 'कथावाचक 3')] }, w(
      'Their recordings open inside the app, and you play them there. Show all opens the rest of a long list.',
      'ਉਨ੍ਹਾਂ ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਐਪ ਵਿੱਚ ਹੀ ਖੁੱਲ੍ਹਦੀਆਂ ਅਤੇ ਚੱਲਦੀਆਂ ਹਨ। “ਸਭ ਦਿਖਾਓ” ਲੰਮੀ ਲਿਸਟ ਪੂਰੀ ਖੋਲ੍ਹਦਾ ਹੈ।',
      'उनकी रिकॉर्डिंग ऐप में ही खुलती और चलती हैं। “सब दिखाएँ” लंबी लिस्ट पूरी खोलता है।'), { at: 'middle' }),
    heart(),
  ]),

  guide('videos', 'Videos', 'videocam', w(
    'Videos of Sri Harmandir Sahib, katha and Sikh songs, watched inside the app.',
    'ਸ੍ਰੀ ਹਰਿਮੰਦਰ ਸਾਹਿਬ, ਕਥਾ ਅਤੇ ਸਿੱਖ ਗੀਤਾਂ ਦੀਆਂ ਵੀਡੀਓ, ਐਪ ਵਿੱਚ ਹੀ ਵੇਖੋ।',
    'श्री हरिमंदर साहिब, कथा और सिख गीतों के वीडियो, ऐप में ही देखें।'), [
    s(w('Watch a video', 'ਵੀਡੀਓ ਵੇਖੋ', 'वीडियो देखें'), { k: 'rows', items: ['The Golden Temple', 'Katha', 'SikhSong'], icon: 'videocam', right: 'play', pick: 1 }, w(
      'Press a name and the video plays at once, large, at the bottom of this page. Close stops it. Next plays the one after it.',
      'ਨਾਂ ਦਬਾਓ, ਵੀਡੀਓ ਇਸੇ ਪੇਜ ਦੇ ਹੇਠਾਂ ਵੱਡੀ ਹੋ ਕੇ ਉਸੇ ਵੇਲੇ ਚੱਲਦੀ ਹੈ। “ਬੰਦ ਕਰੋ” ਰੋਕਦਾ ਹੈ। “ਅੱਗੇ” ਅਗਲੀ ਵੀਡੀਓ ਚਲਾਉਂਦਾ ਹੈ।',
      'नाम दबाएँ, वीडियो इसी पेज के नीचे बड़ा होकर तुरंत चलता है। “बंद करें” रोकता है। “आगे” अगला वीडियो चलाता है।'), { at: 'middle' }),
    heart(),
    find(w(
      'Type a name or a word and only those videos stay on the page.',
      'ਨਾਂ ਜਾਂ ਕੋਈ ਸ਼ਬਦ ਲਿਖੋ, ਪੇਜ ’ਤੇ ਸਿਰਫ਼ ਉਹੀ ਵੀਡੀਓ ਰਹਿਣਗੀਆਂ।',
      'नाम या कोई शब्द लिखें, पेज पर सिर्फ़ वही वीडियो रहेंगे।'), 'Harmandir', ['The Golden Temple']),
    s('Show all', { k: 'button', tone: 'ghost' }, w(
      'A long group shows its first videos only. This button opens all of them, and Show less closes them again.',
      'ਲੰਮੇ ਭਾਗ ਵਿੱਚ ਪਹਿਲਾਂ ਕੁਝ ਵੀਡੀਓ ਦਿਸਦੀਆਂ ਹਨ। ਇਹ ਬਟਨ ਸਾਰੀਆਂ ਖੋਲ੍ਹਦਾ ਹੈ, ਅਤੇ “ਘੱਟ ਦਿਖਾਓ” ਫਿਰ ਛੋਟਾ ਕਰਦਾ ਹੈ।',
      'लंबे भाग में पहले कुछ वीडियो दिखते हैं। यह बटन सब खोलता है, और “कम दिखाएँ” फिर छोटा करता है।'), { at: 'middle' }),
  ]),

  guide('dhadi', 'Dhadi Vaar and SikhSong', 'musical-note', w(
    'Vaaran by dhadi and kavishari jathas, and Sikh songs by singer.',
    'ਢਾਡੀ ਅਤੇ ਕਵੀਸ਼ਰੀ ਜਥਿਆਂ ਦੀਆਂ ਵਾਰਾਂ, ਅਤੇ ਗਾਇਕਾਂ ਦੇ ਹਿਸਾਬ ਨਾਲ ਸਿੱਖ ਗੀਤ।',
    'ढाडी और कवीशरी जत्थों की वारां, और गायकों के हिसाब से सिख गीत।'), [
    s(w('Vaaran or songs', 'ਵਾਰਾਂ ਜਾਂ ਗੀਤ', 'वारां या गीत'), { k: 'pills', items: ['Dhadi Vaar', 'SikhSong'], pick: 1 }, w(
      'Dhadi Vaar has the vaaran of every jatha. SikhSong has the songs.',
      '“ਢਾਡੀ ਵਾਰ” ਵਿੱਚ ਹਰ ਜਥੇ ਦੀਆਂ ਵਾਰਾਂ ਹਨ। “ਸਿੱਖ ਗੀਤ” ਵਿੱਚ ਗੀਤ ਹਨ।',
      '“ढाडी वार” में हर जत्थे की वारां हैं। “सिख गीत” में गीत हैं।'), { at: 'top' }),
    find(w(
      'Type the name of a jatha, a singer or a vaar.',
      'ਜਥੇ, ਗਾਇਕ ਜਾਂ ਵਾਰ ਦਾ ਨਾਂ ਲਿਖੋ।',
      'जत्थे, गायक या वार का नाम लिखें।'), 'Kavishr', [w('Kavishari jatha', 'ਕਵੀਸ਼ਰੀ ਜਥਾ', 'कवीशरी जत्था')]),
    s(w('Open a jatha', 'ਜਥਾ ਖੋਲ੍ਹੋ', 'जत्था खोलें'), { k: 'rows', items: [w('Jatha 1', 'ਜਥਾ 1', 'जत्था 1'), w('Jatha 2', 'ਜਥਾ 2', 'जत्था 2'), w('Jatha 3', 'ਜਥਾ 3', 'जत्था 3')], right: 'chevron-down' }, w(
      'Press a jatha to open its list, then press a name to hear its recordings.',
      'ਜਥਾ ਦਬਾ ਕੇ ਉਸਦੀ ਲਿਸਟ ਖੋਲ੍ਹੋ, ਫਿਰ ਰਿਕਾਰਡਿੰਗਾਂ ਸੁਣਨ ਲਈ ਨਾਂ ਦਬਾਓ।',
      'जत्था दबाकर उसकी लिस्ट खोलें, फिर रिकॉर्डिंग सुनने के लिए नाम दबाएँ।'), { at: 'middle' }),
    heart(),
  ]),

  guide('speeches', 'Speeches', 'megaphone', w(
    'Speeches and interviews to hear or watch, by speaker.',
    'ਬੋਲਣ ਵਾਲਿਆਂ ਦੇ ਹਿਸਾਬ ਨਾਲ ਭਾਸ਼ਣ ਅਤੇ ਇੰਟਰਵਿਊ, ਸੁਣਨ ਜਾਂ ਵੇਖਣ ਲਈ।',
    'बोलने वालों के हिसाब से भाषण और इंटरव्यू, सुनने या देखने के लिए।'), [
    s(w('Open a speaker', 'ਬੋਲਣ ਵਾਲਾ ਚੁਣੋ', 'वक्ता चुनें'), { k: 'rows', items: [w('Audio speeches', 'ਸੁਣਨ ਵਾਲੇ ਭਾਸ਼ਣ', 'सुनने के भाषण'), w('Video speeches', 'ਵੇਖਣ ਵਾਲੇ ਭਾਸ਼ਣ', 'देखने के भाषण')], right: 'chevron-down' }, w(
      'Press a row and its speeches open under it. The row says whether they are to hear or to watch.',
      'ਕੋਈ ਲਾਈਨ ਦਬਾਓ, ਉਸਦੇ ਭਾਸ਼ਣ ਹੇਠਾਂ ਖੁੱਲ੍ਹਦੇ ਹਨ। ਉਸ ਉੱਤੇ ਲਿਖਿਆ ਹੈ ਕਿ ਸੁਣਨ ਵਾਲੇ ਹਨ ਜਾਂ ਵੇਖਣ ਵਾਲੇ।',
      'कोई लाइन दबाएँ, उसके भाषण नीचे खुलते हैं। उस पर लिखा है कि सुनने के हैं या देखने के।'), { at: 'middle' }),
    s(w('Play a speech', 'ਭਾਸ਼ਣ ਚਲਾਓ', 'भाषण चलाएँ'), { k: 'rows', items: [w('Speech 1', 'ਭਾਸ਼ਣ 1', 'भाषण 1'), w('Speech 2', 'ਭਾਸ਼ਣ 2', 'भाषण 2')], right: 'play', pick: 1 }, w(
      'Press a name to open it inside the app. A video opens at the bottom of this page.',
      'ਨਾਂ ਦਬਾਓ, ਉਹ ਐਪ ਵਿੱਚ ਹੀ ਖੁੱਲ੍ਹਦਾ ਹੈ। ਵੀਡੀਓ ਇਸੇ ਪੇਜ ਦੇ ਹੇਠਾਂ ਖੁੱਲ੍ਹਦੀ ਹੈ।',
      'नाम दबाएँ, वह ऐप में ही खुलता है। वीडियो इसी पेज के नीचे खुलता है।'), { at: 'middle' }),
    find(w(
      'Type a name or a word to find a speech.',
      'ਭਾਸ਼ਣ ਲੱਭਣ ਲਈ ਨਾਂ ਜਾਂ ਕੋਈ ਸ਼ਬਦ ਲਿਖੋ।',
      'भाषण खोजने के लिए नाम या कोई शब्द लिखें।'), 'Khalra', [w('Speech 1', 'ਭਾਸ਼ਣ 1', 'भाषण 1')]),
    heart(),
  ]),

  guide('my-library', 'My private library', 'lock-closed', w(
    'For the owner of the app only: the owner’s own recordings, by ragi and by bani.',
    'ਸਿਰਫ਼ ਐਪ ਦੇ ਮਾਲਕ ਲਈ: ਉਨ੍ਹਾਂ ਦੀਆਂ ਆਪਣੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ, ਰਾਗੀ ਅਤੇ ਬਾਣੀ ਦੇ ਹਿਸਾਬ ਨਾਲ।',
    'सिर्फ़ ऐप के मालिक के लिए: उनकी अपनी रिकॉर्डिंग, रागी और बाणी के हिसाब से।'), [
    s('Sign in', { k: 'form', fields: ['Dashboard password'], send: 'Sign in' }, w(
      'Type the dashboard password and press Sign in. Nobody else can open these recordings.',
      'ਡੈਸ਼ਬੋਰਡ ਦਾ ਪਾਸਵਰਡ ਲਿਖੋ ਅਤੇ “ਸਾਈਨ ਇਨ ਕਰੋ” ਦਬਾਓ। ਇਹ ਰਿਕਾਰਡਿੰਗਾਂ ਹੋਰ ਕੋਈ ਨਹੀਂ ਖੋਲ੍ਹ ਸਕਦਾ।',
      'डैशबोर्ड का पासवर्ड लिखें और “साइन इन करें” दबाएँ। ये रिकॉर्डिंग और कोई नहीं खोल सकता।'), { at: 'top' }),
    s('Kirtan by ragi', { k: 'rows', items: [RAGI1, RAGI2, RAGI3], right: 'chevron-down' }, w(
      'Press a ragi to open their list, then a recording to play it. The rest of the list follows.',
      'ਰਾਗੀ ਦਬਾ ਕੇ ਲਿਸਟ ਖੋਲ੍ਹੋ, ਫਿਰ ਚਲਾਉਣ ਲਈ ਰਿਕਾਰਡਿੰਗ ਦਬਾਓ। ਬਾਕੀ ਲਿਸਟ ਉਸ ਤੋਂ ਬਾਅਦ ਚੱਲਦੀ ਹੈ।',
      'रागी दबाकर लिस्ट खोलें, फिर चलाने के लिए रिकॉर्डिंग दबाएँ। बाक़ी लिस्ट उसके बाद चलती है।'), { at: 'middle' }),
    s('Nitnem and paath by bani', { k: 'rows', items: [JAPJI, JAAP, ANAND], right: 'chevron-down' }, w(
      'The second choice at the top. Press a bani, then the reader, then a recording to play it.',
      'ਉੱਪਰਲੀ ਦੂਜੀ ਆਪਸ਼ਨ। ਬਾਣੀ ਦਬਾਓ, ਫਿਰ ਪਾਠੀ, ਫਿਰ ਚਲਾਉਣ ਲਈ ਰਿਕਾਰਡਿੰਗ।',
      'ऊपर का दूसरा ऑप्शन। बाणी दबाएँ, फिर पाठी, फिर चलाने के लिए रिकॉर्डिंग।'), { at: 'top' }),
    s('Sign out of this library', { k: 'button', tone: 'ghost' }, w(
      'Press it at the end of the page when you have finished. Leaving the page also signs you out.',
      'ਕੰਮ ਮੁੱਕਣ ’ਤੇ ਪੇਜ ਦੇ ਅਖ਼ੀਰ ਵਿੱਚ ਇਹ ਦਬਾਓ। ਪੇਜ ਛੱਡਣ ’ਤੇ ਵੀ ਤੁਸੀਂ ਸਾਈਨ ਆਊਟ ਹੋ ਜਾਂਦੇ ਹੋ।',
      'काम पूरा होने पर पेज के अंत में यह दबाएँ। पेज छोड़ने पर भी आप साइन आउट हो जाते हैं।'), { at: 'end' }),
  ]),

  guide('view', w('A page from another website', 'ਕਿਸੇ ਹੋਰ ਵੈੱਬਸਾਈਟ ਦਾ ਪੇਜ', 'किसी और वेबसाइट का पेज'), 'globe', w(
    'Pages and recordings of other websites open here, so you never leave the app.',
    'ਹੋਰ ਵੈੱਬਸਾਈਟਾਂ ਦੇ ਪੇਜ ਅਤੇ ਰਿਕਾਰਡਿੰਗਾਂ ਇੱਥੇ ਖੁੱਲ੍ਹਦੇ ਹਨ, ਐਪ ਛੱਡਣੀ ਨਹੀਂ ਪੈਂਦੀ।',
    'दूसरी वेबसाइटों के पेज और रिकॉर्डिंग यहाँ खुलते हैं, ऐप छोड़ना नहीं पड़ता।'), [
    s(w('Whose page it is', 'ਪੇਜ ਕਿਸਦਾ ਹੈ', 'पेज किसका है'), { k: 'page', icon: 'globe' }, w(
      'The line at the top names the website the page comes from. Press Back to return to where you were.',
      'ਉੱਪਰਲੀ ਲਾਈਨ ਦੱਸਦੀ ਹੈ ਕਿ ਪੇਜ ਕਿਸ ਵੈੱਬਸਾਈਟ ਦਾ ਹੈ। ਜਿੱਥੇ ਸੀ ਉੱਥੇ ਮੁੜਨ ਲਈ “ਪਿੱਛੇ” ਦਬਾਓ।',
      'ऊपर की लाइन बताती है कि पेज किस वेबसाइट का है। जहाँ थे वहाँ लौटने के लिए “वापस” दबाएँ।'), { at: 'top' }),
    s(w('Play all', 'ਸਾਰੇ ਚਲਾਓ', 'सभी चलाएँ'), { k: 'button', icon: 'play' }, w(
      'When the page holds recordings, this button plays them one after another in the app’s player.',
      'ਜਦੋਂ ਪੇਜ ਵਿੱਚ ਰਿਕਾਰਡਿੰਗਾਂ ਹੋਣ, ਇਹ ਬਟਨ ਉਨ੍ਹਾਂ ਨੂੰ ਐਪ ਦੇ ਪਲੇਅਰ ਵਿੱਚ ਇੱਕ ਤੋਂ ਬਾਅਦ ਇੱਕ ਚਲਾਉਂਦਾ ਹੈ।',
      'जब पेज में रिकॉर्डिंग हों, यह बटन उन्हें ऐप के प्लेयर में एक के बाद एक चलाता है।'), { at: 'top' }),
    s('Recordings', { k: 'rows', items: [REC1, REC2, REC3], right: 'play', pick: 1 }, w(
      'Press one to play it. Videos open under their name, and folders lead to more recordings.',
      'ਚਲਾਉਣ ਲਈ ਕੋਈ ਇੱਕ ਦਬਾਓ। ਵੀਡੀਓ ਆਪਣੇ ਨਾਂ ਹੇਠਾਂ ਖੁੱਲ੍ਹਦੀ ਹੈ, ਅਤੇ ਫੋਲਡਰਾਂ ਵਿੱਚ ਹੋਰ ਰਿਕਾਰਡਿੰਗਾਂ ਹਨ।',
      'चलाने के लिए कोई एक दबाएँ। वीडियो अपने नाम के नीचे खुलता है, और फ़ोल्डरों में और रिकॉर्डिंग हैं।'), { at: 'middle' }),
    s('Search this page', { k: 'search', typed: 'Asa', found: [REC1] }, w(
      'When there are many recordings, type a word here to find one of them.',
      'ਜਦੋਂ ਰਿਕਾਰਡਿੰਗਾਂ ਬਹੁਤ ਹੋਣ, ਲੱਭਣ ਲਈ ਇੱਥੇ ਕੋਈ ਸ਼ਬਦ ਲਿਖੋ।',
      'जब रिकॉर्डिंग बहुत हों, खोजने के लिए यहाँ कोई शब्द लिखें।'), { at: 'top' }),
    s(w('SoundCloud player', 'ਸਾਊਂਡਕਲਾਊਡ ਪਲੇਅਰ', 'साउंडक्लाउड प्लेयर'), { k: 'player', title: w('SoundCloud', 'ਸਾਊਂਡਕਲਾਊਡ', 'साउंडक्लाउड') }, w(
      'SoundCloud links open with their own player here. Under it are play, next and previous, and at the top the language.',
      'ਸਾਊਂਡਕਲਾਊਡ ਦੇ ਲਿੰਕ ਇੱਥੇ ਉਨ੍ਹਾਂ ਦੇ ਪਲੇਅਰ ਵਿੱਚ ਖੁੱਲ੍ਹਦੇ ਹਨ। ਹੇਠਾਂ ਚਲਾਓ, ਅਗਲੀ ਅਤੇ ਪਿਛਲੀ ਦੇ ਬਟਨ ਹਨ, ਉੱਪਰ ਭਾਸ਼ਾ।',
      'साउंडक्लाउड के लिंक यहाँ उनके प्लेयर में खुलते हैं। नीचे चलाएँ, अगली और पिछली के बटन हैं, ऊपर भाषा।'), { at: 'middle' }),
    s('Try again', { k: 'button', icon: 'refresh', tone: 'ghost' }, w(
      'If the page does not open, press Try again.',
      'ਜੇ ਪੇਜ ਨਾ ਖੁੱਲ੍ਹੇ, ਤਾਂ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰਨ ਵਾਲਾ ਬਟਨ ਦਬਾਓ।',
      'अगर पेज न खुले, तो फिर कोशिश करने वाला बटन दबाएँ।'), { at: 'middle' }),
  ]),

  guide('saved-page', 'Saved page', 'bookmark', w(
    'A page of another website that is kept in the app, easy to read here.',
    'ਕਿਸੇ ਹੋਰ ਵੈੱਬਸਾਈਟ ਦਾ ਪੇਜ, ਜੋ ਐਪ ਵਿੱਚ ਸੇਵ ਕੀਤਾ ਹੋਇਆ ਹੈ। ਇੱਥੇ ਪੜ੍ਹਨਾ ਸੌਖਾ ਹੈ।',
    'किसी और वेबसाइट का पेज, जो ऐप में सेव किया हुआ है। यहाँ पढ़ना आसान है।'), [
    s('Text size', { k: 'reading', does: 'bigger', by: 'text' }, w(
      'At the top, press A+ for bigger letters or A- for smaller ones. The app keeps your choice.',
      'ਉੱਪਰ ਵੱਡੇ ਅੱਖਰਾਂ ਲਈ A+ ਜਾਂ ਛੋਟਿਆਂ ਲਈ A- ਦਬਾਓ। ਐਪ ਤੁਹਾਡੀ ਪਸੰਦ ਯਾਦ ਰੱਖਦੀ ਹੈ।',
      'ऊपर बड़े अक्षरों के लिए A+ या छोटे के लिए A- दबाएँ। ऐप आपकी पसंद याद रखता है।'), { at: 'bar' }),
    s(w('Underlined words', 'ਹੇਠਾਂ ਲਾਈਨ ਵਾਲੇ ਸ਼ਬਦ', 'लाइन वाले शब्द'), { k: 'reading', does: 'mark' }, w(
      'Press underlined words and what they point to opens, still inside the app.',
      'ਜਿਨ੍ਹਾਂ ਸ਼ਬਦਾਂ ਹੇਠਾਂ ਲਾਈਨ ਹੈ ਉਹ ਦਬਾਓ, ਉਨ੍ਹਾਂ ਦਾ ਪੇਜ ਐਪ ਵਿੱਚ ਹੀ ਖੁੱਲ੍ਹਦਾ ਹੈ।',
      'जिन शब्दों के नीचे लाइन है वे दबाएँ, उनका पेज ऐप में ही खुलता है।'), { at: 'middle' }),
    s(w('Where it comes from', 'ਇਹ ਕਿੱਥੋਂ ਹੈ', 'यह कहाँ से है'), { k: 'page', icon: 'bookmark' }, w(
      'The website is named at the top, and the address of the first page is written at the end.',
      'ਵੈੱਬਸਾਈਟ ਦਾ ਨਾਂ ਉੱਪਰ ਹੈ, ਅਤੇ ਅਸਲੀ ਪੇਜ ਦਾ ਪਤਾ ਅਖ਼ੀਰ ਵਿੱਚ ਲਿਖਿਆ ਹੈ।',
      'वेबसाइट का नाम ऊपर है, और असली पेज का पता अंत में लिखा है।'), { at: 'end' }),
  ]),

  guide('paath', 'Paath audio', 'paath-audio', w(
    'Hear the banis read aloud, by different readers.',
    'ਵੱਖ ਵੱਖ ਪਾਠੀਆਂ ਦੀ ਆਵਾਜ਼ ਵਿੱਚ ਬਾਣੀਆਂ ਦਾ ਪਾਠ ਸੁਣੋ।',
    'अलग-अलग पाठियों की आवाज़ में बाणियों का पाठ सुनें।'), [
    s('My Nitnem recordings', { k: 'button', icon: 'list', tone: 'ghost' }, w(
      'Opens the readings you have added yourself, all in one place.',
      'ਜੋ ਪਾਠ ਤੁਸੀਂ ਆਪ ਜੋੜੇ ਹਨ, ਉਹ ਸਾਰੇ ਇੱਕੋ ਥਾਂ ਖੋਲ੍ਹਦਾ ਹੈ।',
      'जो पाठ आपने ख़ुद जोड़े हैं, वे सब एक जगह खोलता है।'), { at: 'top', on: ['my_nitnem'] }),
    s(w('By ragi or reciter', 'ਰਾਗੀ ਜਾਂ ਪਾਠੀ ਅਨੁਸਾਰ', 'रागी या पाठी अनुसार'), { k: 'dropdown', label: w('Choose a ragi or reciter', 'ਰਾਗੀ ਜਾਂ ਪਾਠੀ ਚੁਣੋ', 'रागी या पाठी चुनें'), items: [RAGI1, RAGI2, RAGI3], pick: 1 }, w(
      'Choose a reader and all their banis open below, ready to play.',
      'ਪਾਠੀ ਚੁਣੋ, ਉਨ੍ਹਾਂ ਦੀਆਂ ਸਾਰੀਆਂ ਬਾਣੀਆਂ ਹੇਠਾਂ ਖੁੱਲ੍ਹਦੀਆਂ ਹਨ, ਚਲਾਉਣ ਲਈ ਤਿਆਰ।',
      'पाठी चुनें, उनकी सारी बाणियाँ नीचे खुलती हैं, चलाने के लिए तैयार।'), { at: 'top' }),
    s(w('Choose a bani', 'ਬਾਣੀ ਚੁਣੋ', 'बाणी चुनें'), { k: 'tiles', items: [['paath-audio', JAPJI], ['paath-audio', JAAP], ['paath-audio', ANAND]] }, w(
      'Press a bani to see its recordings. Each tile says how many readings it has.',
      'ਰਿਕਾਰਡਿੰਗਾਂ ਵੇਖਣ ਲਈ ਬਾਣੀ ਦਬਾਓ। ਹਰ ਖਾਨੇ ਉੱਤੇ ਲਿਖਿਆ ਹੈ ਕਿ ਕਿੰਨੇ ਪਾਠ ਹਨ।',
      'रिकॉर्डिंग देखने के लिए बाणी दबाएँ। हर खाने पर लिखा है कि कितने पाठ हैं।'), { at: 'middle', on: ['bani_folders'] }),
    s('Banis by Ang', { k: 'dropdown', label: 'Series', items: [REC1, REC2], pick: 1 }, w(
      'Choose who reads and which series, then press a recording. The next ones follow in order.',
      'ਪਾਠੀ ਅਤੇ ਲੜੀ ਚੁਣੋ, ਫਿਰ ਰਿਕਾਰਡਿੰਗ ਦਬਾਓ। ਅਗਲੀਆਂ ਤਰਤੀਬ ਨਾਲ ਚੱਲਦੀਆਂ ਹਨ।',
      'पाठी और सीरीज़ चुनें, फिर रिकॉर्डिंग दबाएँ। अगली क्रम से चलती हैं।'), { at: 'middle', on: ['kirtan_local'] }),
    s(w('Vaaran and Granths', 'ਵਾਰਾਂ ਅਤੇ ਗ੍ਰੰਥ', 'वारां और ग्रंथ'), { k: 'rows', items: [w('Vaaran', 'ਵਾਰਾਂ', 'वारां'), w('More banis', 'ਹੋਰ ਬਾਣੀਆਂ', 'और बाणियाँ')], right: 'chevron-down' }, w(
      'Press a group to open it. Beside a recording, Read opens its text so you can follow.',
      'ਕੋਈ ਭਾਗ ਦਬਾ ਕੇ ਖੋਲ੍ਹੋ। ਰਿਕਾਰਡਿੰਗ ਨਾਲ “ਪੜ੍ਹੋ” ਦਬਾਓ, ਉਸਦਾ ਪਾਠ ਖੁੱਲ੍ਹਦਾ ਹੈ।',
      'कोई भाग दबाकर खोलें। रिकॉर्डिंग के साथ “पढ़ें” दबाएँ, उसका पाठ खुलता है।'), { at: 'middle' }),
    s('More paath recordings', { k: 'rows', items: ['SikhNet Play', RAGI1, RAGI2], right: 'chevron-down' }, w(
      'More readings from other websites. Press a name to open its list, or type a name in the box above it.',
      'ਹੋਰ ਵੈੱਬਸਾਈਟਾਂ ਤੋਂ ਪਾਠ। ਲਿਸਟ ਖੋਲ੍ਹਣ ਲਈ ਨਾਂ ਦਬਾਓ, ਜਾਂ ਉੱਪਰਲੇ ਡੱਬੇ ਵਿੱਚ ਨਾਂ ਲਿਖੋ।',
      'दूसरी वेबसाइटों से पाठ। लिस्ट खोलने के लिए नाम दबाएँ, या ऊपर के डिब्बे में नाम लिखें।'), { at: 'end', on: ['sources'] }),
    pageLanguage(),
  ]),

  guide('paath/bani', w('Recordings of one bani', 'ਇੱਕ ਬਾਣੀ ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ', 'एक बाणी की रिकॉर्डिंग'), 'paath-audio', w(
    'Every reading of one bani. Choose the voice you like.',
    'ਇੱਕ ਬਾਣੀ ਦੇ ਸਾਰੇ ਪਾਠ। ਜਿਹੜੀ ਆਵਾਜ਼ ਪਸੰਦ ਹੋਵੇ, ਉਹ ਚੁਣੋ।',
    'एक बाणी के सारे पाठ। जो आवाज़ पसंद हो, वह चुनें।'), [
    s('Read', { k: 'button', icon: 'book' }, w(
      'Opens the bani itself, to read it.',
      'ਪੜ੍ਹਨ ਲਈ ਬਾਣੀ ਖੋਲ੍ਹਦਾ ਹੈ।',
      'पढ़ने के लिए बाणी खोलता है।'), { at: 'top' }),
    s('Play', { k: 'rows', items: [REC1, REC2, REC3], right: 'play', pick: 1 }, w(
      'Press a recording to hear it, and again to pause.',
      'ਸੁਣਨ ਲਈ ਰਿਕਾਰਡਿੰਗ ਦਬਾਓ, ਰੋਕਣ ਲਈ ਫਿਰ ਦਬਾਓ।',
      'सुनने के लिए रिकॉर्डिंग दबाएँ, रोकने के लिए फिर दबाएँ।'), { at: 'middle' }),
    s(w('Choose the reader', 'ਪਾਠੀ ਚੁਣੋ', 'पाठी चुनें'), { k: 'dropdown', label: w('By ragi or reciter', 'ਰਾਗੀ ਜਾਂ ਪਾਠੀ ਅਨੁਸਾਰ', 'रागी या पाठी अनुसार'), items: [ALL, RAGI1, RAGI2], pick: 1 }, w(
      'When there are many readers, choose one here. A reader with several parts opens when you press the name.',
      'ਪਾਠੀ ਬਹੁਤੇ ਹੋਣ ਤਾਂ ਇੱਥੋਂ ਇੱਕ ਚੁਣੋ। ਜਿਸ ਪਾਠੀ ਦੇ ਕਈ ਹਿੱਸੇ ਹੋਣ, ਉਹ ਨਾਂ ਦਬਾਉਣ ’ਤੇ ਖੁੱਲ੍ਹਦੇ ਹਨ।',
      'पाठी बहुत हों तो यहाँ से एक चुनें। जिस पाठी के कई भाग हों, वे नाम दबाने पर खुलते हैं।'), { at: 'top' }),
    heart(),
    keepOffline(),
    s(w('Add to my Nitnem recordings', 'ਮੇਰੀਆਂ ਨਿਤਨੇਮ ਰਿਕਾਰਡਿੰਗਾਂ ਵਿੱਚ ਜੋੜੋ', 'मेरी नितनेम रिकॉर्डिंग में जोड़ें'), { k: 'icon', icon: 'add', after: 'checkmark' }, w(
      'Under some recordings. Press it and that reading is kept in My Nitnem recordings.',
      'ਕੁਝ ਰਿਕਾਰਡਿੰਗਾਂ ਹੇਠਾਂ ਹੁੰਦਾ ਹੈ। ਇਹ ਦਬਾਓ, ਉਹ ਪਾਠ “ਮੇਰੀਆਂ ਨਿਤਨੇਮ ਰਿਕਾਰਡਿੰਗਾਂ” ਵਿੱਚ ਰਹੇਗਾ।',
      'कुछ रिकॉर्डिंग के नीचे रहता है। इसे दबाएँ, वह पाठ “मेरी नितनेम रिकॉर्डिंग” में रहेगा।'), { at: 'middle', on: ['my_nitnem'] }),
    pageLanguage(),
  ]),

  guide('paath/mynitnem', 'My Nitnem recordings', 'list', w(
    'The readings you have chosen for your own Nitnem, bani by bani.',
    'ਤੁਹਾਡੇ ਆਪਣੇ ਨਿਤਨੇਮ ਲਈ ਚੁਣੇ ਪਾਠ, ਬਾਣੀ ਦੇ ਹਿਸਾਬ ਨਾਲ।',
    'आपके अपने नितनेम के लिए चुने पाठ, बाणी के हिसाब से।'), [
    s('Paath audio', { k: 'button', tone: 'ghost', icon: 'paath-audio' }, w(
      'While this page is empty, press here to find a reading, and add it with the button under it.',
      'ਜਦੋਂ ਤੱਕ ਇਹ ਪੇਜ ਖਾਲੀ ਹੈ, ਪਾਠ ਲੱਭਣ ਲਈ ਇਹ ਦਬਾਓ, ਅਤੇ ਉਸਦੇ ਹੇਠਲੇ ਬਟਨ ਨਾਲ ਜੋੜੋ।',
      'जब तक यह पेज ख़ाली है, पाठ खोजने के लिए यह दबाएँ, और उसके नीचे के बटन से जोड़ें।'), { at: 'middle' }),
    s('Listen', { k: 'rows', items: [JAPJI, JAAP, ANAND], icon: 'headset', right: 'play' }, w(
      'Your readings stand under each bani. Press one to hear it.',
      'ਹਰ ਬਾਣੀ ਹੇਠਾਂ ਤੁਹਾਡੇ ਪਾਠ ਹੁੰਦੇ ਹਨ। ਸੁਣਨ ਲਈ ਕੋਈ ਇੱਕ ਦਬਾਓ।',
      'हर बाणी के नीचे आपके पाठ रहते हैं। सुनने के लिए कोई एक दबाएँ।'), { at: 'middle' }),
    s('Read', { k: 'button', icon: 'book', tone: 'ghost' }, w(
      'Under each bani’s name. It opens the bani to read.',
      'ਹਰ ਬਾਣੀ ਦੇ ਨਾਂ ਹੇਠਾਂ ਹੈ। ਇਹ ਬਾਣੀ ਪੜ੍ਹਨ ਲਈ ਖੋਲ੍ਹਦਾ ਹੈ।',
      'हर बाणी के नाम के नीचे है। यह बाणी पढ़ने के लिए खोलता है।'), { at: 'middle' }),
    s(w('Remove from my Nitnem recordings', 'ਮੇਰੀਆਂ ਨਿਤਨੇਮ ਰਿਕਾਰਡਿੰਗਾਂ ਵਿੱਚੋਂ ਹਟਾਓ', 'मेरी नितनेम रिकॉर्डिंग से हटाएँ'), { k: 'icon', icon: 'checkmark', after: 'add' }, w(
      'Press the button under a reading to take it off this page. The recording itself stays in Paath audio.',
      'ਪਾਠ ਹੇਠਲਾ ਬਟਨ ਦਬਾਓ, ਉਹ ਇਸ ਪੇਜ ਤੋਂ ਹਟ ਜਾਂਦਾ ਹੈ। ਰਿਕਾਰਡਿੰਗ “ਪਾਠ ਆਡੀਓ” ਵਿੱਚ ਰਹਿੰਦੀ ਹੈ।',
      'पाठ के नीचे का बटन दबाएँ, वह इस पेज से हट जाता है। रिकॉर्डिंग “पाठ ऑडियो” में रहती है।'), { at: 'middle' }),
    pageLanguage(),
  ]),
];
