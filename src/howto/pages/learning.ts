// "How this works": Learn Gurmukhi / Punjabi, Hear your lessons and Learn Harmonium. Punjabi and Hindi are drafts until a native reader has checked them.
import { guide, s, w, type Slide } from '../make.ts';

const PAINTI = w('Painti Akhri', 'ਪੈਂਤੀ ਅੱਖਰੀ', 'पैंती अक्खरी');
const PLAY_HARM = w('Play the harmonium', 'ਹਾਰਮੋਨੀਅਮ ਵਜਾਓ', 'हारमोनियम बजाएँ');
const SA = w('Sa', 'ਸਾ', 'सा'), RE = w('Re', 'ਰੇ', 'रे'), GA = w('Ga', 'ਗਾ', 'गा');
const ALANKAR = w('Alankar 1', 'ਅਲੰਕਾਰ 1', 'अलंकार 1');

// The slides of things that stand on more than one harmonium page.
const sideways: Slide = s('Turn your phone sideways', { k: 'button', icon: 'expand', label: 'Full screen, sideways', then: w('The keys become wide', 'ਕੁੰਜੀਆਂ ਚੌੜੀਆਂ ਹੋ ਜਾਂਦੀਆਂ ਹਨ', 'कुंजियाँ चौड़ी हो जाती हैं') }, w(
  'The keys need a wide screen. In the phone app the screen turns by itself. On the website, turn your phone, or press “Play upright anyway”.',
  'ਕੁੰਜੀਆਂ ਲਈ ਚੌੜੀ ਸਕ੍ਰੀਨ ਚਾਹੀਦੀ ਹੈ। ਫ਼ੋਨ ਦੀ ਐਪ ਵਿੱਚ ਸਕ੍ਰੀਨ ਆਪੇ ਘੁੰਮਦੀ ਹੈ। ਵੈੱਬਸਾਈਟ ’ਤੇ ਫ਼ੋਨ ਘੁਮਾਓ, ਜਾਂ “ਫਿਰ ਵੀ ਸਿੱਧਾ ਵਜਾਓ” ਦਬਾਓ।',
  'कुंजियों के लिए चौड़ी स्क्रीन चाहिए। फ़ोन के ऐप में स्क्रीन अपने आप घूमती है। वेबसाइट पर फ़ोन घुमाएँ, या “फिर भी सीधा बजाएँ” दबाएँ।'), { at: 'middle' });
const listenToMe: Slide = s('Listen to me', { k: 'record', label: 'Listen to me' }, w(
  'Sing, or play a real harmonium near the phone, and the app tells you which note it hears. It asks for the microphone first. Nothing is recorded.',
  'ਗਾਓ, ਜਾਂ ਫ਼ੋਨ ਕੋਲ ਅਸਲੀ ਹਾਰਮੋਨੀਅਮ ਵਜਾਓ, ਐਪ ਦੱਸੇਗੀ ਕਿ ਕਿਹੜਾ ਸੁਰ ਸੁਣਿਆ। ਪਹਿਲਾਂ ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਦੀ ਇਜਾਜ਼ਤ ਮੰਗੇਗੀ। ਕੁਝ ਰਿਕਾਰਡ ਨਹੀਂ ਹੁੰਦਾ।',
  'गाएँ, या फ़ोन के पास असली हारमोनियम बजाएँ, ऐप बताएगा कि कौन-सा सुर सुना। पहले माइक्रोफ़ोन की परमिशन माँगेगा। कुछ रिकॉर्ड नहीं होता।'), { at: 'end' });
const saPicker: Slide = s('Sa (scale)', { k: 'stepper', from: 'C', to: 'D' }, w(
  'Press plus or minus until Sa suits your voice. The keys you press stay the same, only the sound goes higher or lower.',
  'ਪਲੱਸ ਜਾਂ ਮਾਈਨਸ ਦਬਾਓ, ਜਦ ਤੱਕ ਸਾ ਤੁਹਾਡੀ ਆਵਾਜ਼ ਨਾਲ ਠੀਕ ਨਾ ਬੈਠੇ। ਕੁੰਜੀਆਂ ਉਹੀ ਰਹਿੰਦੀਆਂ ਹਨ, ਸਿਰਫ਼ ਆਵਾਜ਼ ਉੱਚੀ ਜਾਂ ਨੀਵੀਂ ਹੁੰਦੀ ਹੈ।',
  'प्लस या माइनस दबाएँ, जब तक सा आपकी आवाज़ के साथ ठीक न बैठे। कुंजियाँ वही रहती हैं, सिर्फ़ आवाज़ ऊँची या नीची होती है।'), { at: 'top' });
const drone: Slide = s('Drone', { k: 'pills', items: [w('Drone off', 'ਡਰੋਨ ਬੰਦ', 'ड्रोन बंद'), SA, w('Pa', 'ਪਾ', 'पा')], pick: 1 }, w(
  'Press Sa, or Pa too, and that note goes on sounding while you play. The two speaker buttons beside them make it softer or louder.',
  'ਸਾ ਦਬਾਓ, ਚਾਹੋ ਤਾਂ ਪਾ ਵੀ। ਉਹ ਸੁਰ ਵਜਾਉਂਦੇ ਸਮੇਂ ਲਗਾਤਾਰ ਚੱਲਦਾ ਰਹਿੰਦਾ ਹੈ। ਨਾਲ ਦੇ ਦੋ ਬਟਨ ਉਸ ਦੀ ਆਵਾਜ਼ ਘਟਾਉਂਦੇ ਜਾਂ ਵਧਾਉਂਦੇ ਹਨ।',
  'सा दबाएँ, चाहें तो पा भी। वह सुर बजाते समय लगातार चलता रहता है। पास के दो बटन उसकी आवाज़ कम या ज़्यादा करते हैं।'), { at: 'middle' });
const keyOptions: Slide = s(w('Key names on the keyboard', 'ਕੁੰਜੀਆਂ ਉੱਤੇ ਨਾਮ', 'कुंजियों पर नाम'), { k: 'pills', items: [w('One name', 'ਇੱਕ ਨਾਮ', 'एक नाम'), w('Sargam and Western', 'ਸਰਗਮ ਅਤੇ ਪੱਛਮੀ', 'सरगम और पश्चिमी')], pick: 1 }, w(
  'Show one name on each key, or sargam with the Western note under it. On a wide screen “Fit all keys” shows every key at once.',
  'ਹਰ ਕੁੰਜੀ ’ਤੇ ਇੱਕ ਨਾਮ ਵੇਖੋ, ਜਾਂ ਸਰਗਮ ਹੇਠਾਂ ਵੈਸਟਰਨ ਸੁਰ ਵੀ। ਚੌੜੀ ਸਕ੍ਰੀਨ ’ਤੇ “ਸਾਰੀਆਂ ਕੁੰਜੀਆਂ ਇੱਕ ਵਾਰ ਵਿੱਚ” ਸਭ ਕੁੰਜੀਆਂ ਵਿਖਾਉਂਦਾ ਹੈ।',
  'हर कुंजी पर एक नाम देखें, या सरगम के नीचे वेस्टर्न सुर भी। चौड़ी स्क्रीन पर “सभी कुंजियाँ एक साथ” सारी कुंजियाँ दिखाता है।'), { at: 'end', on: ['harm_guided'] });
const bellows: Slide = s('Bellows (volume)', { k: 'slider', icon: 'volume-high', from: 0.3, to: 0.8 }, w(
  'Slide your finger along the bellows to make the sound louder or softer. With “Pump mode” on, the air runs out and you move them back and forth.',
  'ਆਵਾਜ਼ ਉੱਚੀ ਜਾਂ ਹੌਲੀ ਕਰਨ ਲਈ ਧੌਂਕਣੀ ਉੱਤੇ ਉਂਗਲ ਫੇਰੋ। “ਪੰਪ ਢੰਗ” ਚਾਲੂ ਹੋਵੇ ਤਾਂ ਹਵਾ ਮੁੱਕਦੀ ਹੈ ਅਤੇ ਤੁਸੀਂ ਇਸਨੂੰ ਅੱਗੇ-ਪਿੱਛੇ ਚਲਾਉਂਦੇ ਹੋ।',
  'आवाज़ तेज़ या धीमी करने के लिए धौंकनी पर उँगली फेरें। “पंप तरीका” चालू हो तो हवा ख़त्म होती है और आप इसे आगे-पीछे चलाते हैं।'), { at: 'end' });

// What happens after an exercise or a line of a shabad is opened (app/harmonium/play.tsx). On a phone that screen has no top bar, so the pages that open it say it too.
const PLAYING: Slide[] = [
  sideways,
  s(w('Demo', 'ਸੁਣੋ ਅਤੇ ਵੇਖੋ', 'सुनें और देखें'), { k: 'keys', press: [0, 1, 2], then: w('Then it is your turn', 'ਫਿਰ ਤੁਹਾਡੀ ਵਾਰੀ', 'फिर आपकी बारी') }, w(
    'Press Demo first. The app plays the piece and lights each key, so you see and hear how it goes.',
    'ਪਹਿਲਾਂ “ਸੁਣੋ ਅਤੇ ਵੇਖੋ” ਦਬਾਓ। ਐਪ ਧੁਨ ਵਜਾਉਂਦੀ ਹੈ ਅਤੇ ਹਰ ਕੁੰਜੀ ਚਮਕਾਉਂਦੀ ਹੈ, ਤਾਂ ਜੋ ਤੁਸੀਂ ਵੇਖ ਅਤੇ ਸੁਣ ਸਕੋ।',
    'पहले “सुनें और देखें” दबाएँ। ऐप धुन बजाता है और हर कुंजी चमकाता है, ताकि आप देख और सुन सकें।'), { at: 'top', on: ['harm_guided'] }),
  s(w('Learn', 'ਸਿੱਖੋ', 'सीखें'), { k: 'keys', press: [2] }, w(
    'The next key glows and waits for you. Press it, and the light goes to the next one. There is no hurry.',
    'ਅਗਲੀ ਕੁੰਜੀ ਚਮਕਦੀ ਹੈ ਅਤੇ ਤੁਹਾਡੀ ਉਡੀਕ ਕਰਦੀ ਹੈ। ਉਸਨੂੰ ਦਬਾਓ, ਰੌਸ਼ਨੀ ਅਗਲੀ ’ਤੇ ਚਲੀ ਜਾਵੇਗੀ। ਕੋਈ ਕਾਹਲੀ ਨਹੀਂ।',
    'अगली कुंजी चमकती है और आपका इंतज़ार करती है। उसे दबाएँ, रोशनी अगली पर चली जाएगी। कोई जल्दी नहीं।'), { at: 'top', on: ['harm_guided'] }),
  s(w('Play along', 'ਨਾਲ ਵਜਾਓ', 'साथ बजाएँ'), { k: 'pills', items: [w('Learn', 'ਸਿੱਖੋ', 'सीखें'), w('Play along', 'ਨਾਲ ਵਜਾਓ', 'साथ बजाएँ')], pick: 1 }, w(
    'After four clicks, play in time with the beat. At the end you see how many notes were near the beat.',
    'ਚਾਰ ਟਿੱਕ-ਟਿੱਕ ਤੋਂ ਬਾਅਦ ਤਾਲ ਦੇ ਨਾਲ ਵਜਾਓ। ਅੰਤ ਵਿੱਚ ਵੇਖੋ ਕਿ ਕਿੰਨੇ ਸੁਰ ਤਾਲ ਦੇ ਨੇੜੇ ਸਨ।',
    'चार टिक-टिक के बाद ताल के साथ बजाएँ। अंत में देखें कि कितने सुर ताल के पास थे।'), { at: 'top', on: ['harm_guided'] }),
  s('Speed', { k: 'pills', items: ['0.25x', '0.5x', '0.75x', '1x'], pick: 1 }, w(
    'Further down. A small number plays the piece slower, and 1x is its own pace. Start slowly.',
    'ਹੇਠਾਂ। ਛੋਟਾ ਨੰਬਰ ਧੁਨ ਨੂੰ ਹੌਲੀ ਵਜਾਉਂਦਾ ਹੈ, ਅਤੇ 1x ਉਸਦੀ ਆਪਣੀ ਸਪੀਡ ਹੈ। ਹੌਲੀ ਤੋਂ ਸ਼ੁਰੂ ਕਰੋ।',
    'नीचे। छोटा नंबर धुन को धीमा बजाता है, और 1x उसकी अपनी स्पीड है। धीमे से शुरू करें।'), { at: 'end', on: ['harm_guided'] }),
  s(w('Finger numbers on the drills', 'ਅਭਿਆਸਾਂ ਵਿੱਚ ਉਂਗਲਾਂ ਦੇ ਨੰਬਰ', 'अभ्यासों में उँगलियों के नंबर'), { k: 'switch', label: w('Show finger numbers', 'ਉਂਗਲਾਂ ਦੇ ਨੰਬਰ ਵਿਖਾਓ', 'उँगलियों के नंबर दिखाएँ') }, w(
    'In the alankars a small number shows which finger to use. The thumb is 1 and the little finger is 5. Press here to hide or show it.',
    'ਅਲੰਕਾਰਾਂ ਵਿੱਚ ਛੋਟਾ ਨੰਬਰ ਦੱਸਦਾ ਹੈ ਕਿ ਕਿਹੜੀ ਉਂਗਲ ਵਰਤਣੀ ਹੈ। ਅੰਗੂਠਾ 1 ਹੈ ਅਤੇ ਛੋਟੀ ਉਂਗਲ 5। ਲੁਕਾਉਣ ਜਾਂ ਵੇਖਣ ਲਈ ਇੱਥੇ ਦਬਾਓ।',
    'अलंकारों में छोटा नंबर बताता है कि कौन-सी उँगली लगानी है। अँगूठा 1 है और छोटी उँगली 5। छिपाने या दिखाने के लिए यहाँ दबाएँ।'), { at: 'end', on: ['harm_guided'] }),
  keyOptions, bellows, drone,
  s('Play the next one', { k: 'button', icon: 'arrow-forward' }, w(
    'When a piece is done, press this for the next one, or play the same piece again. Pieces you have played get a tick.',
    'ਧੁਨ ਪੂਰੀ ਹੋਣ ’ਤੇ ਅਗਲੀ ਲਈ ਇਹ ਦਬਾਓ, ਜਾਂ ਉਹੀ ਫਿਰ ਵਜਾਓ। ਵਜਾਈਆਂ ਹੋਈਆਂ ਧੁਨਾਂ ’ਤੇ ਸਹੀ ਦਾ ਨਿਸ਼ਾਨ ਲੱਗਦਾ ਹੈ।',
    'धुन पूरी होने पर अगली के लिए यह दबाएँ, या वही फिर बजाएँ। बजाई हुई धुनों पर सही का निशान लगता है।'), { at: 'foot' }),
];

// Playing a level of the tutor (app/harmonium/tutor-play.tsx): said on the list of levels and on the level itself.
const TUTOR_PLAY: Slide[] = [
  s('Start', { k: 'button', icon: 'play', then: w('The first key glows', 'ਪਹਿਲੀ ਕੁੰਜੀ ਚਮਕਦੀ ਹੈ', 'पहली कुंजी चमकती है') }, w(
    'A level first says what to do and what is needed to pass. Press Start, just above the keys, when you are ready.',
    'ਲੈਵਲ ਪਹਿਲਾਂ ਦੱਸਦਾ ਹੈ ਕਿ ਕੀ ਕਰਨਾ ਹੈ ਅਤੇ ਪਾਸ ਹੋਣ ਲਈ ਕੀ ਚਾਹੀਦਾ ਹੈ। ਤਿਆਰ ਹੋਵੋ ਤਾਂ ਕੁੰਜੀਆਂ ਦੇ ਉੱਪਰ “ਸ਼ੁਰੂ ਕਰੋ” ਦਬਾਓ।',
    'लेवल पहले बताता है कि क्या करना है और पास होने के लिए क्या चाहिए। तैयार हों तो कुंजियों के ऊपर “शुरू करें” दबाएँ।'), { at: 'foot' }),
  s(w('Press the glowing key', 'ਚਮਕਦੀ ਕੁੰਜੀ ਦਬਾਓ', 'चमकती कुंजी दबाएँ'), { k: 'keys', press: [0, 1, 2] }, w(
    'The next key glows with a finger number on it. Press it with that finger. Right notes matter more than speed.',
    'ਅਗਲੀ ਕੁੰਜੀ ਉਂਗਲ ਦੇ ਨੰਬਰ ਨਾਲ ਚਮਕਦੀ ਹੈ। ਉਸੇ ਉਂਗਲ ਨਾਲ ਦਬਾਓ। ਤੇਜ਼ੀ ਨਾਲੋਂ ਸਹੀ ਸੁਰ ਜ਼ਿਆਦਾ ਜ਼ਰੂਰੀ ਹਨ।',
    'अगली कुंजी उँगली के नंबर के साथ चमकती है। उसी उँगली से दबाएँ। तेज़ी से ज़्यादा सही सुर ज़रूरी हैं।'), { at: 'foot' }),
  s(w('Your result', 'ਤੁਹਾਡਾ ਨਤੀਜਾ', 'आपका नतीजा'), { k: 'rows', items: ['Accuracy', 'Notes a minute', 'Notes to work on'], right: 'none', icon: 'stats-chart' }, w(
    'After the last note you see how many were right, and which notes need work. Then go to the next level or try again.',
    'ਆਖ਼ਰੀ ਸੁਰ ਤੋਂ ਬਾਅਦ ਵੇਖੋ ਕਿ ਕਿੰਨੇ ਸਹੀ ਸਨ, ਅਤੇ ਕਿਹੜੇ ਸੁਰਾਂ ’ਤੇ ਮਿਹਨਤ ਚਾਹੀਦੀ ਹੈ। ਫਿਰ ਅਗਲੇ ਲੈਵਲ ’ਤੇ ਜਾਓ ਜਾਂ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
    'आख़िरी सुर के बाद देखें कि कितने सही थे, और किन सुरों पर मेहनत चाहिए। फिर अगले लेवल पर जाएँ या फिर से कोशिश करें।'), { at: 'middle' }),
];

export default [
  guide('learn', 'Learn Gurmukhi / Punjabi', 'text', w(
    'Learn to read, write and speak Punjabi here, one small step at a time.',
    'ਇੱਥੇ ਪੰਜਾਬੀ ਪੜ੍ਹਨੀ, ਲਿਖਣੀ ਅਤੇ ਬੋਲਣੀ ਸਿੱਖੋ, ਇੱਕ-ਇੱਕ ਛੋਟੇ ਕਦਮ ਨਾਲ।',
    'यहाँ पंजाबी पढ़ना, लिखना और बोलना सीखें, एक-एक छोटे कदम से।'), [
    s('Who is learning?', { k: 'rows', items: ['Kids', 'Adults', 'Seniors'], pick: 1 }, w(
      'The first time, press who is learning. It sets the size of the letters and the pace. No account is needed.',
      'ਪਹਿਲੀ ਵਾਰ ਦੱਸੋ ਕਿ ਕੌਣ ਸਿੱਖ ਰਿਹਾ ਹੈ। ਇਸ ਨਾਲ ਅੱਖਰਾਂ ਦਾ ਸਾਈਜ਼ ਅਤੇ ਸਪੀਡ ਤੈਅ ਹੁੰਦੀ ਹੈ। ਕਿਸੇ ਖਾਤੇ ਦੀ ਲੋੜ ਨਹੀਂ।',
      'पहली बार बताएँ कि कौन सीख रहा है। इससे अक्षरों का साइज़ और स्पीड तय होती है। किसी खाते की ज़रूरत नहीं।'), { at: 'top' }),
    s('Start step 1', { k: 'button', icon: 'arrow-forward', then: w('The next lesson opens', 'ਅਗਲਾ ਲੈਸਨ ਖੁੱਲ੍ਹਦਾ ਹੈ', 'अगला पाठ खुलता है') }, w(
      'The gold button always opens your next lesson. The line under it shows how many steps you have done.',
      'ਸੁਨਹਿਰੀ ਬਟਨ ਹਮੇਸ਼ਾ ਤੁਹਾਡਾ ਅਗਲਾ ਲੈਸਨ ਖੋਲ੍ਹਦਾ ਹੈ। ਹੇਠਲੀ ਲਾਈਨ ਦੱਸਦੀ ਹੈ ਕਿ ਕਿੰਨੇ ਕਦਮ ਪੂਰੇ ਹੋਏ।',
      'सुनहरा बटन हमेशा आपका अगला पाठ खोलता है। नीचे की लाइन बताती है कि कितने कदम पूरे हुए।'), { at: 'top', on: ['learn_gurmukhi_v2'] }),
    s('Speak Punjabi', { k: 'rows', items: ['Speak Punjabi'], icon: 'mic' }, w(
      'Short daily lessons for talking. Hear a line, say it, then have a small talk.',
      'ਬੋਲਣ ਲਈ ਰੋਜ਼ ਦੇ ਛੋਟੇ ਪਾਠ। ਵਾਕ ਸੁਣੋ, ਬੋਲੋ, ਫਿਰ ਛੋਟੀ ਗੱਲਬਾਤ ਕਰੋ।',
      'बोलने के लिए रोज़ के छोटे पाठ। वाक्य सुनें, बोलें, फिर छोटी बातचीत करें।'), { at: 'top', on: ['speak'] }),
    s('Practice what I missed', { k: 'button', icon: 'refresh', label: 'Practise them' }, w(
      'When some letters were hard, a card with them comes here. Press it for a short practice of just those.',
      'ਜਦੋਂ ਕੁਝ ਅੱਖਰ ਔਖੇ ਲੱਗਣ, ਉਨ੍ਹਾਂ ਦਾ ਕਾਰਡ ਇੱਥੇ ਆਉਂਦਾ ਹੈ। ਸਿਰਫ਼ ਉਨ੍ਹਾਂ ਦੇ ਛੋਟੇ ਅਭਿਆਸ ਲਈ ਦਬਾਓ।',
      'जब कुछ अक्षर मुश्किल लगें, उनका कार्ड यहाँ आता है। सिर्फ़ उन्हीं के छोटे अभ्यास के लिए दबाएँ।'), { at: 'top' }),
    s('Already read some Gurmukhi?', { k: 'rows', items: ['Take the placement check'], icon: 'checkmark-circle' }, w(
      'Then take a short check of about 12 questions. It finds the right level for you to start.',
      'ਤਾਂ ਲਗਭਗ 12 ਸਵਾਲਾਂ ਦੀ ਛੋਟੀ ਜਾਂਚ ਕਰੋ। ਇਹ ਦੱਸਦੀ ਹੈ ਕਿ ਤੁਸੀਂ ਕਿਸ ਲੈਵਲ ਤੋਂ ਸ਼ੁਰੂ ਕਰੋ।',
      'तो लगभग 12 सवालों की छोटी जाँच करें। यह बताती है कि आप किस लेवल से शुरू करें।'), { at: 'top' }),
    s('Your path', { k: 'rows', items: ['Start here', 'The 35 letters', 'Vowel signs'], pick: 1, right: 'chevron-down', numbers: true }, w(
      'Press a part to see its steps, and a step to open it. “See all the steps” shows the whole list on one page.',
      'ਕਿਸੇ ਭਾਗ ਨੂੰ ਦਬਾ ਕੇ ਉਸਦੇ ਕਦਮ ਵੇਖੋ, ਅਤੇ ਕਦਮ ਦਬਾ ਕੇ ਖੋਲ੍ਹੋ। “ਸਾਰੇ ਕਦਮ ਵੇਖੋ” ਪੂਰੀ ਲਿਸਟ ਇੱਕ ਪੇਜ ’ਤੇ ਵਿਖਾਉਂਦਾ ਹੈ।',
      'किसी भाग को दबाकर उसके कदम देखें, और कदम दबाकर खोलें। “सारे कदम देखें” पूरी लिस्ट एक पेज पर दिखाता है।'), { at: 'middle', on: ['learn_gurmukhi_v2'] }),
    s('Alphabet and sounds', { k: 'tiles', items: [['text', 'Alphabet and sounds'], ['grid', PAINTI]] }, w(
      'The first tile opens all 35 letters with their sounds. The second shows each letter with every vowel sign.',
      'ਪਹਿਲਾ ਖਾਨਾ ਸਾਰੇ 35 ਅੱਖਰ ਆਵਾਜ਼ਾਂ ਨਾਲ ਖੋਲ੍ਹਦਾ ਹੈ। ਦੂਜਾ ਹਰ ਅੱਖਰ ਨੂੰ ਹਰ ਲਗ ਮਾਤਰਾ ਨਾਲ ਵਿਖਾਉਂਦਾ ਹੈ।',
      'पहला खाना सारे 35 अक्षर आवाज़ों के साथ खोलता है। दूसरा हर अक्षर को हर मात्रा के साथ दिखाता है।'), { at: 'middle' }),
    s('More practice and settings', { k: 'rows', items: ['More practice and settings'], icon: 'options', right: 'chevron-down' }, w(
      'Press this row to open the levels, the games, your scores and the settings. Press it again to close it.',
      'ਲੈਵਲ, ਖੇਡਾਂ, ਤੁਹਾਡੇ ਅੰਕ ਅਤੇ ਸੈਟਿੰਗਾਂ ਖੋਲ੍ਹਣ ਲਈ ਇਹ ਕਤਾਰ ਦਬਾਓ। ਬੰਦ ਕਰਨ ਲਈ ਫਿਰ ਦਬਾਓ।',
      'लेवल, खेल, आपके अंक और सेटिंग खोलने के लिए यह लाइन दबाएँ। बंद करने के लिए फिर दबाएँ।'), { at: 'end' }),
    s('Search', { k: 'search', typed: 'ਪਾਣੀ', found: [w('Water', 'ਪਾਣੀ', 'पानी')] }, w(
      'Type a word in Punjabi, Hindi or English. You get the lessons about it and the word with its meaning.',
      'ਪੰਜਾਬੀ, ਹਿੰਦੀ ਜਾਂ ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ ਸ਼ਬਦ ਲਿਖੋ। ਉਸ ਬਾਰੇ ਲੈਸਨ ਅਤੇ ਸ਼ਬਦ ਦਾ ਅਰਥ ਮਿਲੇਗਾ।',
      'पंजाबी, हिंदी या अंग्रेज़ी में शब्द लिखें। उससे जुड़े पाठ और शब्द का अर्थ मिलेगा।'), { at: 'end', on: ['search_scopes'] }),
    s('Practice levels', { k: 'rows', items: ['Sounds', 'Letters', 'Words'], numbers: true }, w(
      'Ten levels, from sounds to reading. Press an open one. The next opens as you pass the steps, or at 80 percent.',
      'ਦਸ ਲੈਵਲ, ਆਵਾਜ਼ਾਂ ਤੋਂ ਪੜ੍ਹਨ ਤੱਕ। ਖੁੱਲ੍ਹੇ ਲੈਵਲ ਨੂੰ ਦਬਾਓ। ਕਦਮ ਪਾਸ ਕਰਨ ’ਤੇ, ਜਾਂ 80 ਪਰਸੈਂਟ ਸਹੀ ਹੋਣ ’ਤੇ ਅਗਲਾ ਲੈਵਲ ਖੁੱਲ੍ਹਦਾ ਹੈ।',
      'दस लेवल, आवाज़ों से पढ़ने तक। खुले लेवल को दबाएँ। कदम पास करने पर, या 80 परसेंट सही होने पर अगला लेवल खुलता है।'), { at: 'end' }),
    s('Games', { k: 'tiles', items: [['ellipse', 'Letter Pop'], ['construct', 'Word Builder'], ['chatbubbles', 'Sentence Bubbles'], ['git-compare', 'Match Pairs'], ['brush', 'Trace It'], ['color-wand', 'Sign Mixer']], pick: 0 }, w(
      'Six small games with letters and words. The last tile here, “My progress in the games”, shows how far you have come.',
      'ਅੱਖਰਾਂ ਅਤੇ ਸ਼ਬਦਾਂ ਦੀਆਂ ਛੇ ਛੋਟੀਆਂ ਖੇਡਾਂ। ਆਖ਼ਰੀ ਖਾਨਾ “ਖੇਡਾਂ ਵਿੱਚ ਮੇਰੀ ਤਰੱਕੀ” ਦੱਸਦਾ ਹੈ ਕਿ ਤੁਸੀਂ ਕਿੱਥੇ ਪਹੁੰਚੇ।',
      'अक्षरों और शब्दों के छह छोटे खेल। आख़िरी खाना “खेलों में मेरी प्रगति” बताता है कि आप कहाँ पहुँचे।'), { at: 'end' }),
    s('Learner', { k: 'dropdown', label: 'Learner', items: ['Adults', 'Seniors', 'Kids'] }, w(
      'Press Change to choose another age. At the very end you can clear your progress; the app asks you first.',
      'ਹੋਰ ਉਮਰ ਚੁਣਨ ਲਈ “ਬਦਲੋ” ਦਬਾਓ। ਸਭ ਤੋਂ ਅੰਤ ਵਿੱਚ ਤੁਸੀਂ ਆਪਣੀ ਤਰੱਕੀ ਮਿਟਾ ਸਕਦੇ ਹੋ; ਐਪ ਪਹਿਲਾਂ ਪੁੱਛਦੀ ਹੈ।',
      'दूसरी उम्र चुनने के लिए “बदलें” दबाएँ। सबसे अंत में आप अपनी प्रोग्रेस मिटा सकते हैं; ऐप पहले पूछता है।'), { at: 'end' }),
    s('Easy mode', { k: 'switch' }, w(
      'Fewer choices in the games and an early hint. Below it, “Calm motion” keeps the bubbles still and “Stopwatch” shows your time.',
      'ਖੇਡਾਂ ਵਿੱਚ ਘੱਟ ਆਪਸ਼ਨ ਅਤੇ ਛੇਤੀ ਹਿੰਟ। ਹੇਠਾਂ “ਸ਼ਾਂਤ ਹਿਲਜੁਲ” ਬੁਲਬੁਲੇ ਟਿਕਾ ਦਿੰਦਾ ਹੈ ਅਤੇ “ਸਟਾਪਵਾਚ” ਸਮਾਂ ਦੱਸਦੀ ਹੈ।',
      'खेलों में कम ऑप्शन और जल्दी हिंट। नीचे “शांत हलचल” बुलबुले रोक देती है और “स्टॉपवॉच” समय बताती है।'), { at: 'end' }),
    s('Record the letters', { k: 'record' }, w(
      'Only for the person chosen to record the sounds of the letters. It opens with a recorder code.',
      'ਸਿਰਫ਼ ਉਸ ਲਈ ਜਿਸਨੂੰ ਅੱਖਰਾਂ ਦੀ ਆਵਾਜ਼ ਰਿਕਾਰਡ ਕਰਨ ਲਈ ਚੁਣਿਆ ਗਿਆ ਹੈ। ਇਹ ਰਿਕਾਰਡਰ ਕੋਡ ਨਾਲ ਖੁੱਲ੍ਹਦਾ ਹੈ।',
      'सिर्फ़ उसके लिए जिसे अक्षरों की आवाज़ रिकॉर्ड करने के लिए चुना गया है। यह रिकॉर्डर कोड से खुलता है।'), { at: 'end', on: ['gurmukhi_record', 'gurmukhi_sound'] }),
  ], ['Letters', 'Words', 'Games']),

  guide('learn/letters', 'Alphabet and sounds', 'text', w(
    'All 35 letters of Punjabi and the vowel signs, to see, hear and practise.',
    'ਪੰਜਾਬੀ ਦੇ ਸਾਰੇ 35 ਅੱਖਰ ਅਤੇ ਲਗਾਂ ਮਾਤਰਾਂ, ਵੇਖਣ, ਸੁਣਨ ਅਤੇ ਅਭਿਆਸ ਲਈ।',
    'पंजाबी के सारे 35 अक्षर और मात्राएँ, देखने, सुनने और अभ्यास के लिए।'), [
    s('The 35 letters', { k: 'letters', items: ['ੳ', 'ਅ', 'ੲ', 'ਸ', 'ਹ', 'ਕ'], pick: 5 }, w(
      'Press a letter to see it large with its name, its sound and some words. Where there is a sound, you hear it too.',
      'ਅੱਖਰ ਦਬਾਓ, ਉਹ ਵੱਡਾ ਦਿਸੇਗਾ, ਨਾਂ, ਆਵਾਜ਼ ਅਤੇ ਕੁਝ ਸ਼ਬਦਾਂ ਨਾਲ। ਜਿੱਥੇ ਆਵਾਜ਼ ਹੈ, ਉਹ ਵੀ ਸੁਣਾਈ ਦੇਵੇਗੀ।',
      'अक्षर दबाएँ, वह बड़ा दिखेगा, नाम, आवाज़ और कुछ शब्दों के साथ। जहाँ आवाज़ है, वह भी सुनाई देगी।'), { at: 'top' }),
    s('Mark as learned', { k: 'button', tone: 'ghost', icon2: 'checkmark-circle' }, w(
      'On the large letter. Press it when you know the letter, and it is counted on this page. “Next letter” goes on to the next.',
      'ਵੱਡੇ ਅੱਖਰ ਵਾਲੇ ਪੇਜ ’ਤੇ। ਅੱਖਰ ਆ ਜਾਵੇ ਤਾਂ ਦਬਾਓ, ਇਹ ਗਿਣਿਆ ਜਾਵੇਗਾ। “ਅਗਲਾ ਅੱਖਰ” ਅੱਗੇ ਲੈ ਜਾਂਦਾ ਹੈ।',
      'बड़े अक्षर वाले पेज पर। अक्षर आ जाए तो दबाएँ, यह गिना जाएगा। “अगला अक्षर” आगे ले जाता है।'), { at: 'middle' }),
    s('Pronunciation tutor', { k: 'record', label: 'Record myself' }, w(
      'Also on the large letter. Listen, say it, then record yourself and compare. Your recording is never sent anywhere.',
      'ਇਹ ਵੀ ਵੱਡੇ ਅੱਖਰ ਨਾਲ ਹੈ। ਸੁਣੋ, ਬੋਲੋ, ਫਿਰ ਆਪਣੀ ਆਵਾਜ਼ ਰਿਕਾਰਡ ਕਰਕੇ ਮਿਲਾਓ। ਤੁਹਾਡੀ ਰਿਕਾਰਡਿੰਗ ਕਿਤੇ ਨਹੀਂ ਭੇਜੀ ਜਾਂਦੀ।',
      'यह भी बड़े अक्षर के साथ है। सुनें, बोलें, फिर अपनी आवाज़ रिकॉर्ड करके मिलाएँ। आपकी रिकॉर्डिंग कहीं नहीं भेजी जाती।'), { at: 'end', on: ['gurmukhi_sound'] }),
    s('Practice', { k: 'pills', items: ['Letters', 'Practice'], pick: 1 }, w(
      'Ten questions about the letters. Press the right answer, then “Next question”. Your best score is kept.',
      'ਅੱਖਰਾਂ ਬਾਰੇ ਦਸ ਸਵਾਲ। ਸਹੀ ਜਵਾਬ ਦਬਾਓ, ਫਿਰ “ਅਗਲਾ ਸਵਾਲ”। ਤੁਹਾਡੇ ਸਭ ਤੋਂ ਵਧੀਆ ਅੰਕ ਸੇਵ ਹੋ ਜਾਂਦੇ ਹਨ।',
      'अक्षरों के बारे में दस सवाल। सही जवाब दबाएँ, फिर “अगला सवाल”। आपके सबसे अच्छे अंक सेव हो जाते हैं।'), { at: 'top' }),
    s('Sound quiz', { k: 'pills', items: ['Letters', 'Practice', 'Sound quiz'], pick: 2 }, w(
      'Hear a sound and press the letter that makes it. It works once there are recordings, or a voice on your phone.',
      'ਆਵਾਜ਼ ਸੁਣੋ ਅਤੇ ਉਸਦਾ ਅੱਖਰ ਦਬਾਓ। ਇਹ ਉਦੋਂ ਚੱਲਦੀ ਹੈ ਜਦੋਂ ਰਿਕਾਰਡਿੰਗਾਂ ਹੋਣ, ਜਾਂ ਫ਼ੋਨ ਵਿੱਚ ਆਵਾਜ਼ ਹੋਵੇ।',
      'आवाज़ सुनें और उसका अक्षर दबाएँ। यह तब चलती है जब रिकॉर्डिंग हों, या फ़ोन में आवाज़ हो।'), { at: 'top', on: ['gurmukhi_sound'] }),
    s('Vowel signs', { k: 'letters', items: ['ਕਾ', 'ਕਿ', 'ਕੀ', 'ਕੁ', 'ਕੂ', 'ਕੇ'], pick: 0 }, w(
      'Each sign is shown on one letter, with its name, its sound and a word that uses it.',
      'ਹਰ ਲਗ ਇੱਕ ਅੱਖਰ ’ਤੇ ਵਿਖਾਈ ਗਈ ਹੈ, ਆਪਣੇ ਨਾਂ, ਆਵਾਜ਼ ਅਤੇ ਇੱਕ ਸ਼ਬਦ ਨਾਲ।',
      'हर मात्रा एक अक्षर पर दिखाई गई है, अपने नाम, आवाज़ और एक शब्द के साथ।'), { at: 'middle' }),
    s('Speed', { k: 'pills', items: ['Normal', 'Slow'], pick: 1 }, w(
      'Under the vowel signs: pick a letter, choose Normal or Slow, then press a box to hear that letter with the sign.',
      'ਲਗਾਂ ਮਾਤਰਾਂ ਦੇ ਹੇਠਾਂ: ਅੱਖਰ ਚੁਣੋ, ਨਾਰਮਲ ਜਾਂ ਹੌਲੀ ਚੁਣੋ, ਫਿਰ ਖਾਨਾ ਦਬਾ ਕੇ ਉਹ ਅੱਖਰ ਲਗ ਨਾਲ ਸੁਣੋ।',
      'मात्राओं के नीचे: अक्षर चुनें, नॉर्मल या धीमी चुनें, फिर खाना दबाकर वह अक्षर मात्रा के साथ सुनें।'), { at: 'end', on: ['gurmukhi_sound'] }),
    s(PAINTI, { k: 'button', tone: 'ghost', label: PAINTI }, w(
      'This button opens the chart of each letter with every vowel sign.',
      'ਇਹ ਬਟਨ ਹਰ ਅੱਖਰ ਦਾ ਹਰ ਲਗ ਮਾਤਰਾ ਨਾਲ ਚਾਰਟ ਖੋਲ੍ਹਦਾ ਹੈ।',
      'यह बटन हर अक्षर का हर मात्रा के साथ चार्ट खोलता है।'), { at: 'end', on: ['barakhadi'] }),
    s('Share picture', { k: 'button', icon: 'share', tone: 'ghost' }, w(
      'At the end. It makes a picture of how many letters you have learned, to send to family.',
      'ਅੰਤ ਵਿੱਚ। ਇਹ ਤਸਵੀਰ ਬਣਾਉਂਦਾ ਹੈ ਕਿ ਤੁਸੀਂ ਕਿੰਨੇ ਅੱਖਰ ਸਿੱਖੇ, ਪਰਿਵਾਰ ਨੂੰ ਭੇਜਣ ਲਈ।',
      'अंत में। यह तस्वीर बनाता है कि आपने कितने अक्षर सीखे, परिवार को भेजने के लिए।'), { at: 'end', on: ['share_card'] }),
  ]),

  guide('learn/barakhadi', PAINTI, 'grid', w(
    'See and hear each letter with the vowel signs it takes.',
    'ਹਰ ਅੱਖਰ ਨੂੰ ਉਸ ਦੀਆਂ ਲਗਾਂ ਮਾਤਰਾਂ ਨਾਲ ਵੇਖੋ ਅਤੇ ਸੁਣੋ।',
    'हर अक्षर को उसकी मात्राओं के साथ देखें और सुनें।'), [
    s(w('Pick a letter', 'ਅੱਖਰ ਚੁਣੋ', 'अक्षर चुनें'), { k: 'pills', items: ['ਸ', 'ਹ', 'ਕ', 'ਖ', 'ਗ'], pick: 2 }, w(
      'The letters stand in a row at the top. Slide the row sideways and press the one you want.',
      'ਅੱਖਰ ਉੱਪਰ ਇੱਕ ਕਤਾਰ ਵਿੱਚ ਹਨ। ਕਤਾਰ ਨੂੰ ਪਾਸੇ ਸਰਕਾਓ ਅਤੇ ਜਿਹੜਾ ਚਾਹੀਦਾ ਹੈ ਉਹ ਦਬਾਓ।',
      'अक्षर ऊपर एक कतार में हैं। कतार को बगल में सरकाएँ और जो चाहिए वह दबाएँ।'), { at: 'top' }),
    s(w('Letter with a sign', 'ਲਗ ਨਾਲ ਅੱਖਰ', 'मात्रा के साथ अक्षर'), { k: 'letters', items: ['ਕ', 'ਕਾ', 'ਕਿ', 'ਕੀ', 'ਕੁ', 'ਕੂ'], pick: 1 }, w(
      'Press a box to see it large, with its sound written in English letters. Where there is a sound, you hear it too.',
      'ਖਾਨਾ ਦਬਾਓ, ਉਹ ਵੱਡਾ ਦਿਸੇਗਾ, ਆਵਾਜ਼ ਅੰਗਰੇਜ਼ੀ ਅੱਖਰਾਂ ਵਿੱਚ ਲਿਖੀ ਹੋਈ। ਜਿੱਥੇ ਆਵਾਜ਼ ਹੈ, ਉਹ ਵੀ ਸੁਣਾਈ ਦੇਵੇਗੀ।',
      'खाना दबाएँ, वह बड़ा दिखेगा, आवाज़ अंग्रेज़ी अक्षरों में लिखी हुई। जहाँ आवाज़ है, वह भी सुनाई देगी।'), { at: 'middle' }),
    s(w('Practise this letter', 'ਇਸ ਅੱਖਰ ਦਾ ਅਭਿਆਸ ਕਰੋ', 'इस अक्षर का अभ्यास करें'), { k: 'button', icon: 'play', label: w('Practise sassa', 'ਸੱਸਾ ਦਾ ਅਭਿਆਸ ਕਰੋ', 'ससा का अभ्यास करें') }, w(
      'A short round of questions about this letter. Press the sound you think is right and see your score at the end.',
      'ਇਸ ਅੱਖਰ ਬਾਰੇ ਕੁਝ ਸਵਾਲ। ਜਿਹੜੀ ਆਵਾਜ਼ ਸਹੀ ਲੱਗੇ ਉਹ ਦਬਾਓ ਅਤੇ ਅੰਤ ਵਿੱਚ ਆਪਣੇ ਅੰਕ ਵੇਖੋ।',
      'इस अक्षर के बारे में कुछ सवाल। जो आवाज़ सही लगे वह दबाएँ और अंत में अपने अंक देखें।'), { at: 'end' }),
    s('Next letter', { k: 'button', tone: 'ghost', icon: 'arrow-forward' }, w(
      '“Next letter” and “Previous letter” take you through the letters one after another.',
      '“ਅਗਲਾ ਅੱਖਰ” ਅਤੇ “ਪਿਛਲਾ ਅੱਖਰ” ਤੁਹਾਨੂੰ ਇੱਕ-ਇੱਕ ਕਰਕੇ ਸਾਰੇ ਅੱਖਰਾਂ ਵਿੱਚੋਂ ਲੈ ਜਾਂਦੇ ਹਨ।',
      '“अगला अक्षर” और “पिछला अक्षर” आपको एक-एक करके सारे अक्षरों पर ले जाते हैं।'), { at: 'end' }),
    s('The whole chart', { k: 'rows', items: ['The whole chart'], icon: 'grid', right: 'chevron-down' }, w(
      'Press this row to see all the letters with all their signs, one under another.',
      'ਸਾਰੇ ਅੱਖਰ ਸਾਰੀਆਂ ਲਗਾਂ ਨਾਲ, ਇੱਕ ਦੂਜੇ ਦੇ ਹੇਠਾਂ ਵੇਖਣ ਲਈ ਇਹ ਕਤਾਰ ਦਬਾਓ।',
      'सारे अक्षर सारी मात्राओं के साथ, एक के नीचे एक देखने के लिए यह लाइन दबाएँ।'), { at: 'end' }),
  ]),

  guide('learn/course', 'Step by step', 'school', w(
    'The whole course on one page, from the first letter to reading.',
    'ਪੂਰਾ ਕੋਰਸ ਇੱਕ ਪੇਜ ’ਤੇ, ਪਹਿਲੇ ਅੱਖਰ ਤੋਂ ਪੜ੍ਹਨ ਤੱਕ।',
    'पूरा कोर्स एक पेज पर, पहले अक्षर से पढ़ने तक।'), [
    s('Start step 1', { k: 'button', icon: 'arrow-forward' }, w(
      'The gold button opens the step you are on. The bar above it shows how many steps are done.',
      'ਸੁਨਹਿਰੀ ਬਟਨ ਉਹ ਕਦਮ ਖੋਲ੍ਹਦਾ ਹੈ ਜਿਸ ’ਤੇ ਤੁਸੀਂ ਹੋ। ਉੱਪਰਲੀ ਪੱਟੀ ਦੱਸਦੀ ਹੈ ਕਿ ਕਿੰਨੇ ਕਦਮ ਹੋ ਗਏ।',
      'सुनहरा बटन वह कदम खोलता है जिस पर आप हैं। ऊपर की पट्टी बताती है कि कितने कदम हो गए।'), { at: 'top' }),
    s('Time to review', { k: 'button', icon: 'refresh', label: 'Review now' }, w(
      'When something was hard, this card comes after a day or more. Press it and practise only those things.',
      'ਜਦੋਂ ਕੁਝ ਔਖਾ ਲੱਗਿਆ ਹੋਵੇ, ਇਹ ਕਾਰਡ ਇੱਕ-ਦੋ ਦਿਨ ਬਾਅਦ ਆਉਂਦਾ ਹੈ। ਦਬਾਓ ਅਤੇ ਸਿਰਫ਼ ਉਸੇ ਦਾ ਅਭਿਆਸ ਕਰੋ।',
      'जब कुछ मुश्किल लगा हो, यह कार्ड एक-दो दिन बाद आता है। दबाएँ और सिर्फ़ उसी का अभ्यास करें।'), { at: 'top' }),
    s('Practice what I missed', { k: 'button', icon: 'refresh', label: 'Practise them' }, w(
      'The letters and signs you got wrong wait here. A few minutes on them makes them stay with you.',
      'ਜਿਹੜੇ ਅੱਖਰ ਅਤੇ ਲਗਾਂ ਗਲਤ ਹੋਈਆਂ, ਉਹ ਇੱਥੇ ਮਿਲਦੀਆਂ ਹਨ। ਕੁਝ ਮਿੰਟ ਦਿਓ, ਉਹ ਯਾਦ ਰਹਿਣਗੀਆਂ।',
      'जो अक्षर और मात्राएँ ग़लत हुईं, वे यहाँ मिलती हैं। कुछ मिनट दें, वे याद रहेंगी।'), { at: 'top' }),
    s('All steps', { k: 'rows', items: ['The 35 letters', 'Vowel signs', 'Words'], numbers: true, pick: 1 }, w(
      'Follow the steps in order, or press any step to open it. A step you have passed gets a tick.',
      'ਕਦਮ ਤਰਤੀਬ ਨਾਲ ਕਰੋ, ਜਾਂ ਕੋਈ ਵੀ ਕਦਮ ਦਬਾ ਕੇ ਖੋਲ੍ਹੋ। ਪੂਰੇ ਹੋਏ ਕਦਮ ’ਤੇ ਸਹੀ ਦਾ ਨਿਸ਼ਾਨ ਲੱਗਦਾ ਹੈ।',
      'कदम क्रम से करें, या कोई भी कदम दबाकर खोलें। पूरे हुए कदम पर सही का निशान लगता है।'), { at: 'middle' }),
    s('Clear my step-by-step progress', { k: 'button', tone: 'ghost', label: 'Clear steps' }, w(
      'At the very end. It starts every step again from the beginning. The app asks first, and your game levels stay.',
      'ਸਭ ਤੋਂ ਅੰਤ ਵਿੱਚ। ਇਹ ਹਰ ਕਦਮ ਫਿਰ ਸ਼ੁਰੂ ਤੋਂ ਚਾਲੂ ਕਰਦਾ ਹੈ। ਐਪ ਪਹਿਲਾਂ ਪੁੱਛਦੀ ਹੈ, ਅਤੇ ਖੇਡਾਂ ਦੇ ਲੈਵਲ ਰਹਿੰਦੇ ਹਨ।',
      'सबसे अंत में। यह हर कदम शुरू से चालू करता है। ऐप पहले पूछता है, और खेलों के लेवल बने रहते हैं।'), { at: 'end' }),
  ]),

  guide('learn/step', w('A lesson', 'ਇੱਕ ਲੈਸਨ', 'एक पाठ'), 'book', w(
    'One lesson in a few small pages. Read, listen, try, and take a short check at the end.',
    'ਕੁਝ ਛੋਟੇ ਪੇਜਾਂ ਦਾ ਇੱਕ ਲੈਸਨ। ਪੜ੍ਹੋ, ਸੁਣੋ, ਅਜ਼ਮਾਓ, ਅਤੇ ਅੰਤ ਵਿੱਚ ਛੋਟੀ ਜਾਂਚ ਕਰੋ।',
    'कुछ छोटे पेजों का एक पाठ। पढ़ें, सुनें, आज़माएँ, और अंत में छोटी जाँच करें।'), [
    s('Next page', { k: 'button', icon: 'arrow-forward' }, w(
      '“Next page” at the bottom takes you forward and “Back” takes you back. The app remembers the page where you stopped.',
      'ਹੇਠਾਂ “ਅਗਲਾ ਪੰਨਾ” ਅੱਗੇ ਲੈ ਜਾਂਦਾ ਹੈ ਅਤੇ “ਪਿੱਛੇ” ਵਾਪਸ। ਐਪ ਯਾਦ ਰੱਖਦੀ ਹੈ ਕਿ ਤੁਸੀਂ ਕਿਸ ਪੇਜ ’ਤੇ ਰੁਕੇ ਸੀ।',
      'नीचे “अगला पृष्ठ” अगले पेज पर ले जाता है और “वापस” पिछले पर। ऐप याद रखता है कि आप किस पेज पर रुके थे।'), { at: 'foot' }),
    s('Hear it', { k: 'pills', items: ['Hear it', 'Hear it slowly'], pick: 0 }, w(
      'Under a letter or word, where a sound is ready. Press to hear it, or hear it slowly.',
      'ਅੱਖਰ ਜਾਂ ਸ਼ਬਦ ਦੇ ਹੇਠਾਂ, ਜਿੱਥੇ ਆਵਾਜ਼ ਤਿਆਰ ਹੈ। ਸੁਣਨ ਲਈ ਦਬਾਓ, ਜਾਂ ਹੌਲੀ ਸੁਣੋ।',
      'अक्षर या शब्द के नीचे, जहाँ आवाज़ तैयार है। सुनने के लिए दबाएँ, या धीरे सुनें।'), { at: 'top' }),
    s('Try it (not marked)', { k: 'letters', items: ['ਕ', 'ਖ', 'ਗ'], pick: 1 }, w(
      'A small question in the middle of the lesson. Press an answer to try. It is not counted.',
      'ਲੈਸਨ ਦੇ ਵਿਚਕਾਰ ਇੱਕ ਛੋਟਾ ਸਵਾਲ। ਅਜ਼ਮਾਉਣ ਲਈ ਜਵਾਬ ਦਬਾਓ। ਇਸਦੇ ਅੰਕ ਨਹੀਂ ਗਿਣੇ ਜਾਂਦੇ।',
      'पाठ के बीच में एक छोटा सवाल। आज़माने के लिए जवाब दबाएँ। इसके अंक नहीं गिने जाते।'), { at: 'middle' }),
    s('Read more', { k: 'rows', items: ['Read more'], right: 'chevron-down', detail: 'New words' }, w(
      'Press it for the rest of the explanation, and for new words with their meaning.',
      'ਬਾਕੀ ਗੱਲ ਸਮਝਣ, ਅਤੇ ਨਵੇਂ ਸ਼ਬਦ ਅਰਥਾਂ ਨਾਲ ਵੇਖਣ ਲਈ ਦਬਾਓ।',
      'बाकी बात समझने, और नए शब्द अर्थ के साथ देखने के लिए दबाएँ।'), { at: 'middle' }),
    s('Hear your lessons', { k: 'button', icon: 'volume-medium', tone: 'ghost' }, w(
      'A voice reads the lesson aloud in Hindi or English, and the words light up as it speaks.',
      'ਇੱਕ ਆਵਾਜ਼ ਲੈਸਨ ਹਿੰਦੀ ਜਾਂ ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ ਪੜ੍ਹ ਕੇ ਸੁਣਾਉਂਦੀ ਹੈ, ਅਤੇ ਬੋਲਦੇ ਸਮੇਂ ਸ਼ਬਦ ਚਮਕਦੇ ਹਨ।',
      'एक आवाज़ पाठ हिंदी या अंग्रेज़ी में पढ़कर सुनाती है, और बोलते समय शब्द चमकते हैं।'), { at: 'middle', on: ['voice'] }),
    s('I know this already: take the quick check', { k: 'button', tone: 'ghost', icon: 'checkmark-circle' }, w(
      'On the first page. If you know it all, go straight to the questions and skip the lesson.',
      'ਪਹਿਲੇ ਪੇਜ ’ਤੇ। ਜੇ ਸਭ ਕੁਝ ਆਉਂਦਾ ਹੈ, ਤਾਂ ਲੈਸਨ ਛੱਡ ਕੇ ਸਿੱਧਾ ਸਵਾਲਾਂ ’ਤੇ ਜਾਓ।',
      'पहले पेज पर। अगर सब आता है, तो पाठ छोड़कर सीधे सवालों पर जाएँ।'), { at: 'end' }),
    s('Repeat the lesson', { k: 'button', tone: 'ghost', icon: 'refresh' }, w(
      'Takes you back to the first page. When you return to a lesson later, “Start from the first page” does the same.',
      'ਤੁਹਾਨੂੰ ਪਹਿਲੇ ਪੇਜ ’ਤੇ ਵਾਪਸ ਲੈ ਜਾਂਦਾ ਹੈ। ਬਾਅਦ ਵਿੱਚ ਲੈਸਨ ਖੋਲ੍ਹੋ ਤਾਂ “ਪਹਿਲੇ ਪੰਨੇ ਤੋਂ ਸ਼ੁਰੂ ਕਰੋ” ਵੀ ਇਹੀ ਕਰਦਾ ਹੈ।',
      'आपको पहले पेज पर वापस ले जाता है। बाद में पाठ खोलें तो “पहले पन्ने से शुरू करें” भी यही करता है।'), { at: 'end' }),
    s('Start the quick check', { k: 'button', icon: 'checkmark-circle' }, w(
      'On the last page. A few questions; three right out of four pass the step. You can try again as often as you like.',
      'ਆਖ਼ਰੀ ਪੇਜ ’ਤੇ। ਕੁਝ ਸਵਾਲ; ਚਾਰ ਵਿੱਚੋਂ ਤਿੰਨ ਸਹੀ ਹੋਣ ਤਾਂ ਕਦਮ ਪਾਸ। ਜਿੰਨੀ ਵਾਰ ਚਾਹੋ ਫਿਰ ਕਰੋ।',
      'आख़िरी पेज पर। कुछ सवाल; चार में से तीन सही हों तो कदम पास। जितनी बार चाहें फिर करें।'), { at: 'foot' }),
    s('I have read along', { k: 'button', icon: 'checkmark-circle' }, w(
      'The Gurbani lessons have no questions. Read slowly, then press this when you have finished.',
      'ਗੁਰਬਾਣੀ ਵਾਲੇ ਲੈਸਨਾਂ ਵਿੱਚ ਸਵਾਲ ਨਹੀਂ ਹੁੰਦੇ। ਹੌਲੀ-ਹੌਲੀ ਪੜ੍ਹੋ, ਫਿਰ ਪੂਰਾ ਹੋਣ ’ਤੇ ਇਹ ਦਬਾਓ।',
      'गुरबाणी वाले पाठों में सवाल नहीं होते। धीरे-धीरे पढ़ें, फिर पूरा होने पर यह दबाएँ।'), { at: 'foot' }),
    s('Play a game', { k: 'button', icon: 'game-controller' }, w(
      'After you pass, the games here use only what you have learned so far.',
      'ਪਾਸ ਹੋਣ ਤੋਂ ਬਾਅਦ, ਇੱਥੇ ਦੀਆਂ ਖੇਡਾਂ ਵਿੱਚ ਸਿਰਫ਼ ਉਹੀ ਹੁੰਦਾ ਹੈ ਜੋ ਤੁਸੀਂ ਹੁਣ ਤੱਕ ਸਿੱਖਿਆ ਹੈ।',
      'पास होने के बाद, यहाँ के खेलों में सिर्फ़ वही होता है जो आपने अब तक सीखा है।'), { at: 'end' }),
    s('Save', { k: 'icon', icon: 'heart-outline', after: 'heart', bar: w('A lesson', 'ਇੱਕ ਲੈਸਨ', 'एक पाठ') }, w(
      'Press the heart at the top to keep this lesson among your saved things.',
      'ਇਹ ਲੈਸਨ ਆਪਣੀਆਂ ਸੇਵ ਕੀਤੀਆਂ ਚੀਜ਼ਾਂ ਵਿੱਚ ਰੱਖਣ ਲਈ ਉੱਪਰਲਾ ਦਿਲ ਦਬਾਓ।',
      'यह पाठ अपनी सेव की हुई चीज़ों में रखने के लिए ऊपर का दिल दबाएँ।'), { at: 'bar' }),
  ]),

  guide('learn/level', 'Practice levels', 'barbell', w(
    'One level: what it teaches, how far you are, and a button to practise it.',
    'ਇੱਕ ਲੈਵਲ: ਇਹ ਕੀ ਸਿਖਾਉਂਦਾ ਹੈ, ਤੁਸੀਂ ਕਿੱਥੇ ਹੋ, ਅਤੇ ਅਭਿਆਸ ਲਈ ਬਟਨ।',
    'एक लेवल: यह क्या सिखाता है, आप कहाँ हैं, और अभ्यास के लिए बटन।'), [
    s('Practise this level', { k: 'button', icon: 'play' }, w(
      'Starts a round of questions. When 80 percent of your last 20 answers are right, the next level opens.',
      'ਸਵਾਲਾਂ ਦਾ ਇੱਕ ਰਾਊਂਡ ਸ਼ੁਰੂ ਹੁੰਦਾ ਹੈ। ਆਖ਼ਰੀ 20 ਜਵਾਬਾਂ ਵਿੱਚੋਂ 80 ਪਰਸੈਂਟ ਸਹੀ ਹੋਣ ਤਾਂ ਅਗਲਾ ਲੈਵਲ ਖੁੱਲ੍ਹਦਾ ਹੈ।',
      'सवालों का एक राउंड शुरू होता है। आख़िरी 20 जवाबों में से 80 परसेंट सही हों तो अगला लेवल खुलता है।'), { at: 'top' }),
    s('Find your level', { k: 'button', icon: 'arrow-forward' }, w(
      'If a level is not open yet, this takes you to a short check that can open it for you.',
      'ਜੇ ਲੈਵਲ ਅਜੇ ਖੁੱਲ੍ਹਾ ਨਹੀਂ, ਤਾਂ ਇਹ ਇੱਕ ਛੋਟੀ ਜਾਂਚ ’ਤੇ ਲੈ ਜਾਂਦਾ ਹੈ, ਜੋ ਇਸਨੂੰ ਖੋਲ੍ਹ ਸਕਦੀ ਹੈ।',
      'अगर लेवल अभी खुला नहीं है, तो यह एक छोटी जाँच पर ले जाता है, जो इसे खोल सकती है।'), { at: 'top' }),
    s('The 35 letters', { k: 'letters', items: ['ੳ', 'ਅ', 'ੲ', 'ਸ', 'ਹ', 'ਕ'], pick: 3 }, w(
      'In the first two levels, press a letter to see its name, its sound and some words above the letters.',
      'ਪਹਿਲੇ ਦੋ ਲੈਵਲਾਂ ਵਿੱਚ ਅੱਖਰ ਦਬਾਓ, ਉਸਦਾ ਨਾਂ, ਆਵਾਜ਼ ਅਤੇ ਕੁਝ ਸ਼ਬਦ ਉੱਪਰ ਦਿਸਣਗੇ।',
      'पहले दो लेवलों में अक्षर दबाएँ, उसका नाम, आवाज़ और कुछ शब्द ऊपर दिखेंगे।'), { at: 'middle' }),
    s('Pronunciation tutor', { k: 'button', icon: 'volume-high', tone: 'ghost' }, w(
      'In level 1 it opens the page of letters and sounds, where you can listen and record yourself.',
      'ਲੈਵਲ 1 ਵਿੱਚ ਇਹ ਅੱਖਰਾਂ ਅਤੇ ਆਵਾਜ਼ਾਂ ਦਾ ਪੇਜ ਖੋਲ੍ਹਦਾ ਹੈ, ਜਿੱਥੇ ਤੁਸੀਂ ਸੁਣ ਅਤੇ ਰਿਕਾਰਡ ਕਰ ਸਕਦੇ ਹੋ।',
      'लेवल 1 में यह अक्षरों और आवाज़ों का पेज खोलता है, जहाँ आप सुन और रिकॉर्ड कर सकते हैं।'), { at: 'middle', on: ['gurmukhi_sound'] }),
    s('Hear', { k: 'rows', items: ['Vowel signs', 'Special signs', 'Words'], right: 'play' }, w(
      'Lists of signs, words and sentences. Press Hear beside a line, if your phone has a Punjabi voice.',
      'ਲਗਾਂ, ਸ਼ਬਦਾਂ ਅਤੇ ਵਾਕਾਂ ਦੀਆਂ ਲਿਸਟਾਂ। ਜੇ ਫ਼ੋਨ ਵਿੱਚ ਪੰਜਾਬੀ ਆਵਾਜ਼ ਹੈ, ਤਾਂ ਕਤਾਰ ਨਾਲ “ਸੁਣੋ” ਦਬਾਓ।',
      'मात्राओं, शब्दों और वाक्यों की लिस्टें। अगर फ़ोन में पंजाबी आवाज़ है, तो लाइन के पास “सुनें” दबाएँ।'), { at: 'middle' }),
    s('Words by theme', { k: 'dropdown', label: 'Word topic', items: ['Family', 'Food', 'The home'], pick: 1 }, w(
      'In the word and sentence levels, open this box and choose a topic. Only the words about it are shown.',
      'ਸ਼ਬਦਾਂ ਅਤੇ ਵਾਕਾਂ ਵਾਲੇ ਲੈਵਲਾਂ ਵਿੱਚ ਇਹ ਖਾਨਾ ਖੋਲ੍ਹੋ ਅਤੇ ਟੌਪਿਕ ਚੁਣੋ। ਸਿਰਫ਼ ਉਸ ਬਾਰੇ ਸ਼ਬਦ ਦਿਸਣਗੇ।',
      'शब्दों और वाक्यों वाले लेवलों में यह खाना खोलें और टॉपिक चुनें। सिर्फ़ उससे जुड़े शब्द दिखेंगे।'), { at: 'middle' }),
    s('Passages', { k: 'rows', items: [w('A short story', 'ਇੱਕ ਛੋਟੀ ਕਹਾਣੀ', 'एक छोटी कहानी'), w('Another story', 'ਇੱਕ ਹੋਰ ਕਹਾਣੀ', 'एक और कहानी')], icon: 'reader' }, w(
      'In the reading level, press a passage to read it and then answer about it.',
      'ਪੜ੍ਹਨ ਵਾਲੇ ਲੈਵਲ ਵਿੱਚ ਪਾਠ ਦਬਾ ਕੇ ਪੜ੍ਹੋ, ਫਿਰ ਉਸ ਬਾਰੇ ਜਵਾਬ ਦਿਓ।',
      'पढ़ने वाले लेवल में पाठ दबाकर पढ़ें, फिर उसके बारे में जवाब दें।'), { at: 'middle' }),
    s(w('Skip tracing', 'ਉੱਤੇ-ਲਿਖਣਾ ਛੱਡੋ', 'ऊपर-लिखना छोड़ें'), { k: 'button', tone: 'ghost', icon: 'arrow-forward' }, w(
      'In the writing level. If tracing with a finger is hard for you, press this and the next level opens.',
      'ਲਿਖਣ ਵਾਲੇ ਲੈਵਲ ਵਿੱਚ। ਜੇ ਉਂਗਲ ਨਾਲ ਲਿਖਣਾ ਔਖਾ ਹੈ, ਤਾਂ ਇਹ ਦਬਾਓ, ਅਗਲਾ ਲੈਵਲ ਖੁੱਲ੍ਹ ਜਾਵੇਗਾ।',
      'लिखने वाले लेवल में। अगर उँगली से लिखना मुश्किल है, तो यह दबाएँ, अगला लेवल खुल जाएगा।'), { at: 'top' }),
  ]),

  guide('learn/play', 'Games', 'game-controller', w(
    'A round of a game or of a level. Answer the questions one by one, with no hurry.',
    'ਖੇਡ ਜਾਂ ਲੈਵਲ ਦਾ ਇੱਕ ਰਾਊਂਡ। ਇੱਕ-ਇੱਕ ਸਵਾਲ ਦਾ ਜਵਾਬ ਦਿਓ, ਕੋਈ ਕਾਹਲੀ ਨਹੀਂ।',
    'खेल या लेवल का एक राउंड। एक-एक सवाल का जवाब दें, कोई जल्दी नहीं।'), [
    s('Letter Pop', { k: 'letters', items: ['ਕ', 'ਝ', 'ਵ', 'ਯ'], pick: 0 }, w(
      'Read the question, then press the bubble that matches it.',
      'ਸਵਾਲ ਪੜ੍ਹੋ, ਫਿਰ ਉਸ ਨਾਲ ਮਿਲਦਾ ਬੁਲਬੁਲਾ ਦਬਾਓ।',
      'सवाल पढ़ें, फिर उससे मिलता बुलबुला दबाएँ।'), { at: 'middle' }),
    s('Word Builder', { k: 'letters', items: ['ਘ', 'ਰ', 'ਮ'], pick: 0 }, w(
      'Press the letters in order to build the word. In “Sentence Bubbles” you do the same with words to make a sentence.',
      'ਸ਼ਬਦ ਬਣਾਉਣ ਲਈ ਅੱਖਰ ਤਰਤੀਬ ਨਾਲ ਦਬਾਓ। “ਵਾਕ ਬਣਾਓ” ਵਿੱਚ ਇਸੇ ਤਰ੍ਹਾਂ ਸ਼ਬਦਾਂ ਨਾਲ ਵਾਕ ਬਣਦਾ ਹੈ।',
      'शब्द बनाने के लिए अक्षर क्रम से दबाएँ। “वाक्य बनाओ” में इसी तरह शब्दों से वाक्य बनता है।'), { at: 'middle' }),
    s('Match Pairs', { k: 'pills', items: ['ਸ', w('sassa', 'ਸੱਸਾ', 'ससा'), 'ਹ', w('haha', 'ਹਾਹਾ', 'हाहा')], pick: 1 }, w(
      'Press a bubble on one side, then its partner on the other side. The pair stays joined.',
      'ਇੱਕ ਪਾਸੇ ਦਾ ਬੁਲਬੁਲਾ ਦਬਾਓ, ਫਿਰ ਦੂਜੇ ਪਾਸੇ ਉਸਦਾ ਜੋੜਾ। ਜੋੜਾ ਮਿਲ ਜਾਂਦਾ ਹੈ।',
      'एक तरफ़ का बुलबुला दबाएँ, फिर दूसरी तरफ़ उसका जोड़ा। जोड़ा मिल जाता है।'), { at: 'middle' }),
    s('Trace It', { k: 'button', icon: 'checkmark', label: 'Done' }, w(
      'Go over the grey letter with your finger, then press Done. Clear wipes it, and Skip leaves it out.',
      'ਗ੍ਰੇ ਅੱਖਰ ਉੱਤੇ ਉਂਗਲ ਫੇਰੋ, ਫਿਰ “ਹੋ ਗਿਆ” ਦਬਾਓ। “ਹਟਾਓ” ਇਸਨੂੰ ਸਾਫ਼ ਕਰਦਾ ਹੈ, “ਛੱਡੋ” ਅੱਗੇ ਲੈ ਜਾਂਦਾ ਹੈ।',
      'ग्रे अक्षर पर उँगली फेरें, फिर “हो गया” दबाएँ। “हटाएँ” इसे साफ़ करता है, “छोड़ें” आगे ले जाता है।'), { at: 'middle' }),
    s('Sign Mixer', { k: 'letters', items: ['ਾ', 'ਿ', 'ੀ', 'ੁ'], pick: 0 }, w(
      'Choose the vowel sign that gives the letter the sound in the question.',
      'ਉਹ ਲਗ ਚੁਣੋ ਜੋ ਅੱਖਰ ਨੂੰ ਸਵਾਲ ਵਾਲੀ ਆਵਾਜ਼ ਦਿੰਦੀ ਹੈ।',
      'वह मात्रा चुनें जो अक्षर को सवाल वाली आवाज़ देती है।'), { at: 'middle' }),
    s(w('Reading a passage', 'ਪਾਠ ਪੜ੍ਹਨਾ', 'पाठ पढ़ना'), { k: 'reading', does: 'meaning' }, w(
      'In the reading level, press any word to see its meaning. Two buttons show the English letters or the translation.',
      'ਪੜ੍ਹਨ ਵਾਲੇ ਲੈਵਲ ਵਿੱਚ ਕੋਈ ਵੀ ਸ਼ਬਦ ਦਬਾ ਕੇ ਅਰਥ ਵੇਖੋ। ਦੋ ਬਟਨ ਅੰਗਰੇਜ਼ੀ ਅੱਖਰ ਜਾਂ ਮਤਲਬ ਵਿਖਾਉਂਦੇ ਹਨ।',
      'पढ़ने वाले लेवल में कोई भी शब्द दबाकर अर्थ देखें। दो बटन अंग्रेज़ी अक्षर या मतलब दिखाते हैं।'), { at: 'middle' }),
    s('Hint', { k: 'button', icon: 'bulb', tone: 'ghost' }, w(
      'Stuck? Press Hint and the choice gets easier. If you miss, the app shows what to look for, and you try again.',
      'ਅਟਕ ਗਏ? “ਸੰਕੇਤ” ਦਬਾਓ, ਚੁਣਨਾ ਸੌਖਾ ਹੋ ਜਾਵੇਗਾ। ਗਲਤੀ ਹੋਵੇ ਤਾਂ ਐਪ ਸਮਝਾਉਂਦੀ ਹੈ, ਅਤੇ ਤੁਸੀਂ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰਦੇ ਹੋ।',
      'अटक गए? “संकेत” दबाएँ, चुनना आसान हो जाएगा। ग़लती हो तो ऐप समझाता है, और आप फिर कोशिश करते हैं।'), { at: 'middle' }),
    s('Next', { k: 'button', icon: 'arrow-forward' }, w(
      'After each answer press Next. “End round” at the bottom stops the round whenever you like.',
      'ਹਰ ਜਵਾਬ ਤੋਂ ਬਾਅਦ “ਅਗਲੀ” ਦਬਾਓ। ਹੇਠਾਂ “ਗੇੜ ਮੁਕਾਓ” ਜਦੋਂ ਚਾਹੋ ਰਾਊਂਡ ਰੋਕ ਦਿੰਦਾ ਹੈ।',
      'हर जवाब के बाद “अगली” दबाएँ। नीचे “दौर समाप्त करें” जब चाहें राउंड रोक देता है।'), { at: 'end' }),
    s('Hear your lessons', { k: 'button', icon: 'volume-medium', tone: 'ghost' }, w(
      'At the top of a game. A voice tells you how to play it.',
      'ਖੇਡ ਦੇ ਉੱਪਰ। ਇੱਕ ਆਵਾਜ਼ ਦੱਸਦੀ ਹੈ ਕਿ ਇਹ ਕਿਵੇਂ ਖੇਡਣੀ ਹੈ।',
      'खेल के ऊपर। एक आवाज़ बताती है कि इसे कैसे खेलना है।'), { at: 'top', on: ['voice'] }),
    s(w('Easier or harder', 'ਸੌਖਾ ਜਾਂ ਔਖਾ', 'आसान या मुश्किल'), { k: 'button', label: 'Keep practising here', tone: 'ghost' }, w(
      'The game grows with you by itself; the dots at the end show how hard it is. When it offers more letters, say Yes or stay.',
      'ਖੇਡ ਆਪੇ ਤੁਹਾਡੇ ਨਾਲ ਵਧਦੀ ਹੈ; ਅੰਤ ਵਾਲੀਆਂ ਬਿੰਦੀਆਂ ਦੱਸਦੀਆਂ ਹਨ ਕਿ ਕਿੰਨੀ ਔਖੀ ਹੈ। ਹੋਰ ਅੱਖਰ ਮਿਲਣ ’ਤੇ “ਹਾਂ” ਦਬਾਓ ਜਾਂ ਇੱਥੇ ਹੀ ਰਹੋ।',
      'खेल अपने आप आपके साथ बढ़ता है; अंत के बिंदु बताते हैं कि कितना मुश्किल है। और अक्षर मिलने पर “हाँ” दबाएँ या यहीं रहें।'), { at: 'end' }),
    s('See my progress', { k: 'button', icon: 'stats-chart', tone: 'ghost' }, w(
      'When the round is over you see your score. From there open your progress, or play again.',
      'ਰਾਊਂਡ ਪੂਰਾ ਹੋਣ ’ਤੇ ਤੁਹਾਡੇ ਅੰਕ ਦਿਸਦੇ ਹਨ। ਉੱਥੋਂ ਆਪਣੀ ਤਰੱਕੀ ਵੇਖੋ, ਜਾਂ ਫਿਰ ਖੇਡੋ।',
      'राउंड पूरा होने पर आपके अंक दिखते हैं। वहाँ से अपनी प्रोग्रेस देखें, या फिर खेलें।'), { at: 'end' }),
  ]),

  guide('learn/placement', 'Find your level', 'checkmark-circle', w(
    'A short check that finds where you should start. There is no timer.',
    'ਇੱਕ ਛੋਟੀ ਜਾਂਚ ਜੋ ਦੱਸਦੀ ਹੈ ਕਿ ਕਿੱਥੋਂ ਸ਼ੁਰੂ ਕਰੋ। ਸਮੇਂ ਦੀ ਕੋਈ ਲਿਮਿਟ ਨਹੀਂ।',
    'एक छोटी जाँच जो बताती है कि कहाँ से शुरू करें। समय की कोई लिमिट नहीं।'), [
    s('Start the check', { k: 'button', icon: 'arrow-forward' }, w(
      'About 12 questions, from single sounds up to sentences. Press the answer you think is right, then Next.',
      'ਲਗਭਗ 12 ਸਵਾਲ, ਇੱਕ ਆਵਾਜ਼ ਤੋਂ ਵਾਕਾਂ ਤੱਕ। ਜਿਹੜਾ ਜਵਾਬ ਸਹੀ ਲੱਗੇ ਦਬਾਓ, ਫਿਰ “ਅਗਲੀ”।',
      'लगभग 12 सवाल, एक आवाज़ से वाक्यों तक। जो जवाब सही लगे दबाएँ, फिर “अगली”।'), { at: 'middle' }),
    s('Too hard now: show me where to start', { k: 'button', tone: 'ghost' }, w(
      'If the questions get too hard, press this. The app stops there and tells you your level.',
      'ਸਵਾਲ ਬਹੁਤ ਔਖੇ ਹੋ ਜਾਣ ਤਾਂ ਇਹ ਦਬਾਓ। ਐਪ ਉੱਥੇ ਹੀ ਰੁਕ ਕੇ ਤੁਹਾਡਾ ਲੈਵਲ ਦੱਸਦੀ ਹੈ।',
      'सवाल बहुत मुश्किल हो जाएँ तो यह दबाएँ। ऐप वहीं रुककर आपका लेवल बताता है।'), { at: 'end' }),
    s(w('Your level', 'ਤੁਹਾਡਾ ਲੈਵਲ', 'आपका लेवल'), { k: 'button', icon: 'arrow-forward', label: w('Start at Level 2', 'ਲੈਵਲ 2 ਤੋਂ ਸ਼ੁਰੂ ਕਰੋ', 'लेवल 2 से शुरू करें') }, w(
      'At the end the app names a level. Start there, or start at Level 1 if you like. Every earlier level stays open.',
      'ਅੰਤ ਵਿੱਚ ਐਪ ਇੱਕ ਲੈਵਲ ਦੱਸਦੀ ਹੈ। ਉੱਥੋਂ ਸ਼ੁਰੂ ਕਰੋ, ਜਾਂ ਚਾਹੋ ਤਾਂ ਲੈਵਲ 1 ਤੋਂ। ਪਹਿਲੇ ਸਾਰੇ ਲੈਵਲ ਖੁੱਲ੍ਹੇ ਰਹਿੰਦੇ ਹਨ।',
      'अंत में ऐप एक लेवल बताता है। वहाँ से शुरू करें, या चाहें तो लेवल 1 से। पहले के सारे लेवल खुले रहते हैं।'), { at: 'middle' }),
  ]),

  guide('learn/progress', 'My progress', 'stats-chart', w(
    'How far you have come in each game, and the rounds you have finished.',
    'ਹਰ ਖੇਡ ਵਿੱਚ ਤੁਸੀਂ ਕਿੱਥੇ ਪਹੁੰਚੇ, ਅਤੇ ਕਿਹੜੇ ਰਾਊਂਡ ਪੂਰੇ ਕੀਤੇ।',
    'हर खेल में आप कहाँ पहुँचे, और कौन-से राउंड पूरे किए।'), [
    s('Finished rounds', { k: 'rows', items: ['Letter Pop', 'Word Builder'], right: 'none', icon: 'checkmark-circle', detail: w('8 of 10, today', '10 ਵਿੱਚੋਂ 8, ਅੱਜ', '10 में से 8, आज') }, w(
      'Your last rounds stand at the top, each with its score and its day.',
      'ਤੁਹਾਡੇ ਪਿਛਲੇ ਰਾਊਂਡ ਉੱਪਰ ਹਨ, ਹਰ ਇੱਕ ਆਪਣੇ ਅੰਕਾਂ ਅਤੇ ਦਿਨ ਨਾਲ।',
      'आपके पिछले राउंड ऊपर हैं, हर एक अपने अंकों और दिन के साथ।'), { at: 'top' }),
    s('Games', { k: 'button', icon: 'play', label: 'Play', tone: 'ghost' }, w(
      'Each game shows its bar, and each letter how well you know it. Press Start or Play under a game to open it.',
      'ਹਰ ਖੇਡ ਆਪਣੀ ਪੱਟੀ ਵਿਖਾਉਂਦੀ ਹੈ, ਅਤੇ ਹਰ ਅੱਖਰ ਕਿ ਉਹ ਕਿੰਨਾ ਆਉਂਦਾ ਹੈ। ਖੋਲ੍ਹਣ ਲਈ ਖੇਡ ਹੇਠਾਂ “ਸ਼ੁਰੂ ਕਰੋ” ਜਾਂ “ਚਲਾਓ” ਦਬਾਓ।',
      'हर खेल अपनी पट्टी दिखाता है, और हर अक्षर कि वह कितना आता है। खोलने के लिए खेल के नीचे “शुरू करें” या “चलाएँ” दबाएँ।'), { at: 'middle' }),
    s('Start the scores again', { k: 'button', tone: 'ghost', icon: 'refresh' }, w(
      'Clears the scores of the games after asking you. Your levels and the course stay as they are.',
      'ਪੁੱਛਣ ਤੋਂ ਬਾਅਦ ਖੇਡਾਂ ਦੇ ਅੰਕ ਮਿਟਾਉਂਦਾ ਹੈ। ਤੁਹਾਡੇ ਲੈਵਲ ਅਤੇ ਕੋਰਸ ਉਵੇਂ ਹੀ ਰਹਿੰਦੇ ਹਨ।',
      'पूछने के बाद खेलों के अंक मिटाता है। आपके लेवल और कोर्स वैसे ही रहते हैं।'), { at: 'end' }),
  ]),

  guide('learn/missed', 'Practice what I missed', 'refresh', w(
    'The letters and signs that were hard for you wait here for another try.',
    'ਜਿਹੜੇ ਅੱਖਰ ਅਤੇ ਲਗਾਂ ਔਖੀਆਂ ਲੱਗੀਆਂ, ਉਹ ਇੱਥੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਲਈ ਮਿਲਦੀਆਂ ਹਨ।',
    'जो अक्षर और मात्राएँ मुश्किल लगीं, वे यहाँ दोबारा कोशिश के लिए मिलती हैं।'), [
    s(w('Answer the questions', 'ਸਵਾਲਾਂ ਦੇ ਜਵਾਬ ਦਿਓ', 'सवालों के जवाब दें'), { k: 'letters', items: ['ਕ', 'ਖ', 'ਗ', 'ਘ'], pick: 1 }, w(
      'Press the right answer. When you know a letter well, it leaves the list. “Stop for now” keeps the rest for later.',
      'ਸਹੀ ਜਵਾਬ ਦਬਾਓ। ਅੱਖਰ ਚੰਗੀ ਤਰ੍ਹਾਂ ਆ ਜਾਵੇ ਤਾਂ ਲਿਸਟ ਵਿੱਚੋਂ ਨਿਕਲ ਜਾਂਦਾ ਹੈ। “ਹੁਣ ਲਈ ਰੁਕੋ” ਬਾਕੀ ਬਾਅਦ ਲਈ ਰੱਖਦਾ ਹੈ।',
      'सही जवाब दबाएँ। अक्षर अच्छी तरह आ जाए तो लिस्ट से निकल जाता है। “अभी के लिए रुकें” बाकी बाद के लिए रखता है।'), { at: 'middle' }),
    s('Practise again', { k: 'button', icon: 'refresh' }, w(
      'After the round, press this if some are still on your list.',
      'ਰਾਊਂਡ ਤੋਂ ਬਾਅਦ, ਜੇ ਲਿਸਟ ਵਿੱਚ ਕੁਝ ਬਾਕੀ ਹਨ ਤਾਂ ਇਹ ਦਬਾਓ।',
      'राउंड के बाद, अगर लिस्ट में कुछ बाकी हैं तो यह दबाएँ।'), { at: 'middle' }),
    s('Clear my list', { k: 'button', tone: 'ghost', then: w('Undo brings it back', '“ਵਾਪਸ ਲਿਆਓ” ਮੋੜ ਦਿੰਦਾ ਹੈ', '“वापस लाएँ” लौटा देता है') }, w(
      'Empties the list. If you pressed it by mistake, press Undo at once.',
      'ਲਿਸਟ ਖਾਲੀ ਕਰਦਾ ਹੈ। ਗਲਤੀ ਨਾਲ ਦਬਾਇਆ ਹੋਵੇ ਤਾਂ ਤੁਰੰਤ “ਵਾਪਸ ਲਿਆਓ” ਦਬਾਓ।',
      'लिस्ट ख़ाली करता है। ग़लती से दबाया हो तो तुरंत “वापस लाएँ” दबाएँ।'), { at: 'end' }),
  ]),

  guide('learn/speak', 'Speak Punjabi', 'mic', w(
    'Ten short lessons for talking: meeting people, tea, the shop, the phone.',
    'ਬੋਲਣ ਲਈ ਦਸ ਛੋਟੇ ਪਾਠ: ਲੋਕਾਂ ਨੂੰ ਮਿਲਣਾ, ਚਾਹ, ਦੁਕਾਨ, ਫ਼ੋਨ।',
    'बोलने के लिए दस छोटे पाठ: लोगों से मिलना, चाय, दुकान, फ़ोन।'), [
    s('How you speak', { k: 'pills', items: ['As a man', 'As a woman'], pick: 1 }, w(
      'Some Punjabi words change for a man or a woman. Choose how you speak, and the lessons use those words. You can change it later.',
      'ਪੰਜਾਬੀ ਦੇ ਕੁਝ ਸ਼ਬਦ ਮਰਦ ਜਾਂ ਔਰਤ ਲਈ ਬਦਲਦੇ ਹਨ। ਆਪਣਾ ਚੁਣੋ, ਪਾਠਾਂ ਵਿੱਚ ਉਹੀ ਸ਼ਬਦ ਆਉਣਗੇ। ਬਾਅਦ ਵਿੱਚ ਬਦਲ ਵੀ ਸਕਦੇ ਹੋ।',
      'पंजाबी के कुछ शब्द पुरुष या महिला के लिए बदलते हैं। अपना चुनें, पाठों में वही शब्द आएँगे। बाद में बदल भी सकते हैं।'), { at: 'top' }),
    s(w('I understand, but do not speak yet', 'ਸਮਝ ਆਉਂਦੀ ਹੈ, ਬੋਲਣੀ ਨਹੀਂ ਆਉਂਦੀ', 'समझ आती है, बोलनी नहीं आती'), { k: 'switch', label: 'I understand Punjabi but do not speak it yet' }, w(
      'Turn this on if Punjabi is spoken in your home. The lessons then ask you to answer at once.',
      'ਜੇ ਘਰ ਵਿੱਚ ਪੰਜਾਬੀ ਬੋਲੀ ਜਾਂਦੀ ਹੈ ਤਾਂ ਇਹ ਚਾਲੂ ਕਰੋ। ਫਿਰ ਪਾਠ ਤੁਹਾਨੂੰ ਸਿੱਧਾ ਜਵਾਬ ਦੇਣ ਨੂੰ ਕਹਿੰਦੇ ਹਨ।',
      'अगर घर में पंजाबी बोली जाती है तो इसे चालू करें। फिर पाठ आपसे सीधे जवाब देने को कहते हैं।'), { at: 'end' }),
    s('Start the lesson', { k: 'button', icon: 'mic' }, w(
      'The gold button opens the next lesson. If you stopped in the middle, it goes on from there.',
      'ਸੁਨਹਿਰੀ ਬਟਨ ਅਗਲਾ ਪਾਠ ਖੋਲ੍ਹਦਾ ਹੈ। ਵਿਚਕਾਰ ਛੱਡਿਆ ਸੀ ਤਾਂ ਉੱਥੋਂ ਹੀ ਚੱਲਦਾ ਹੈ।',
      'सुनहरा बटन अगला पाठ खोलता है। बीच में छोड़ा था तो वहीं से चलता है।'), { at: 'top' }),
    s('Say it again', { k: 'rows', items: ['Say it again'], icon: 'refresh' }, w(
      'Lines from earlier lessons come back here on the day they are due, the hard ones first.',
      'ਪਿਛਲੇ ਪਾਠਾਂ ਦੇ ਵਾਕ ਆਪਣੇ ਦਿਨ ’ਤੇ ਇੱਥੇ ਵਾਪਸ ਆਉਂਦੇ ਹਨ, ਔਖੇ ਵਾਲੇ ਪਹਿਲਾਂ।',
      'पिछले पाठों के वाक्य अपने दिन पर यहाँ वापस आते हैं, मुश्किल वाले पहले।'), { at: 'top' }),
    s('All the lessons', { k: 'rows', items: ['Meet someone', 'At the shop', 'On the phone'], numbers: true, pick: 1 }, w(
      'Every lesson is open. Press any one. The ones you have finished get a tick.',
      'ਹਰ ਪਾਠ ਖੁੱਲ੍ਹਾ ਹੈ। ਕੋਈ ਵੀ ਦਬਾਓ। ਪੂਰੇ ਕੀਤੇ ਪਾਠਾਂ ’ਤੇ ਸਹੀ ਦਾ ਨਿਸ਼ਾਨ ਲੱਗਦਾ ਹੈ।',
      'हर पाठ खुला है। कोई भी दबाएँ। पूरे किए पाठों पर सही का निशान लगता है।'), { at: 'middle' }),
  ]),

  guide('learn/talk', w('A speaking lesson', 'ਬੋਲਣ ਦਾ ਪਾਠ', 'बोलने का पाठ'), 'chatbubbles', w(
    'One lesson, card by card. You hear a line, say it, and then use it in a talk.',
    'ਇੱਕ ਪਾਠ, ਇੱਕ-ਇੱਕ ਕਾਰਡ ਕਰਕੇ। ਵਾਕ ਸੁਣੋ, ਬੋਲੋ, ਫਿਰ ਗੱਲਬਾਤ ਵਿੱਚ ਵਰਤੋ।',
    'एक पाठ, एक-एक कार्ड करके। वाक्य सुनें, बोलें, फिर बातचीत में इस्तेमाल करें।'), [
    s('Hear it and say it', { k: 'pills', items: ['Hear it', 'Hear it slowly'], pick: 1 }, w(
      'Press Hear it, or hear it slowly, then say it aloud. It speaks when your phone has a Punjabi voice.',
      '“ਸੁਣੋ” ਜਾਂ “ਹੌਲੀ ਸੁਣੋ” ਦਬਾਓ, ਫਿਰ ਉੱਚੀ ਬੋਲੋ। ਫ਼ੋਨ ਵਿੱਚ ਪੰਜਾਬੀ ਆਵਾਜ਼ ਹੋਵੇ ਤਾਂ ਇਹ ਬੋਲਦਾ ਹੈ।',
      '“सुनें” या “धीरे सुनें” दबाएँ, फिर ज़ोर से बोलें। फ़ोन में पंजाबी आवाज़ हो तो यह बोलता है।'), { at: 'top' }),
    s('Record myself', { k: 'record' }, w(
      'Record your own voice, then press “Play my recording” and compare. It stays on your phone and is never sent.',
      'ਆਪਣੀ ਆਵਾਜ਼ ਰਿਕਾਰਡ ਕਰੋ, ਫਿਰ “ਮੇਰੀ ਰਿਕਾਰਡਿੰਗ ਚਲਾਓ” ਦਬਾ ਕੇ ਮਿਲਾਓ। ਇਹ ਫ਼ੋਨ ਵਿੱਚ ਹੀ ਰਹਿੰਦੀ ਹੈ, ਕਿਤੇ ਨਹੀਂ ਭੇਜੀ ਜਾਂਦੀ।',
      'अपनी आवाज़ रिकॉर्ड करें, फिर “मेरी रिकॉर्डिंग चलाएँ” दबाकर मिलाएँ। यह फ़ोन में ही रहती है, कहीं नहीं भेजी जाती।'), { at: 'middle' }),
    s('Show the line', { k: 'button', icon: 'eye' }, w(
      'When only the meaning is shown, first try to say it in Punjabi. Then press this and see the line.',
      'ਜਦੋਂ ਸਿਰਫ਼ ਅਰਥ ਦਿਸੇ, ਪਹਿਲਾਂ ਪੰਜਾਬੀ ਵਿੱਚ ਬੋਲ ਕੇ ਵੇਖੋ। ਫਿਰ ਇਹ ਦਬਾ ਕੇ ਵਾਕ ਵੇਖੋ।',
      'जब सिर्फ़ अर्थ दिखे, पहले पंजाबी में बोलकर देखें। फिर यह दबाकर वाक्य देखें।'), { at: 'foot' }),
    s('How did it go?', { k: 'rows', items: ['It was easy', 'Nearly: ask me tomorrow', 'Hard: ask me again today'], right: 'none', pick: 1 }, w(
      'Say honestly how it went. A hard line comes back today, a nearly right one tomorrow, an easy one later.',
      'ਸੱਚ-ਸੱਚ ਦੱਸੋ ਕਿਵੇਂ ਰਿਹਾ। ਔਖਾ ਵਾਕ ਅੱਜ ਹੀ ਮੁੜ ਆਉਂਦਾ ਹੈ, ਲਗਭਗ ਠੀਕ ਕੱਲ੍ਹ, ਅਤੇ ਸੌਖਾ ਬਾਅਦ ਵਿੱਚ।',
      'सच-सच बताएँ कैसा रहा। मुश्किल वाक्य आज ही फिर आता है, लगभग सही कल, और आसान बाद में।'), { at: 'end' }),
    s('Now you talk', { k: 'talk', ask: w('How are you?', 'ਤੁਹਾਡਾ ਕੀ ਹਾਲ ਹੈ?', 'आपका क्या हाल है?'), answer: w('I am well.', 'ਮੈਂ ਠੀਕ ਹਾਂ।', 'मैं ठीक हूँ।') }, w(
      'A small talk. The other person says a line, and you answer aloud before you look at your own line.',
      'ਛੋਟੀ ਗੱਲਬਾਤ। ਦੂਜਾ ਬੰਦਾ ਇੱਕ ਵਾਕ ਬੋਲਦਾ ਹੈ, ਅਤੇ ਤੁਸੀਂ ਆਪਣਾ ਵਾਕ ਵੇਖਣ ਤੋਂ ਪਹਿਲਾਂ ਉੱਚੀ ਜਵਾਬ ਦਿੰਦੇ ਹੋ।',
      'छोटी बातचीत। दूसरा इंसान एक वाक्य बोलता है, और आप अपना वाक्य देखने से पहले ज़ोर से जवाब देते हैं।'), { at: 'middle' }),
    s('Next line', { k: 'button', icon: 'arrow-forward' }, w(
      '“Next line” goes on and “Back” goes one card back. After the last card you see the lines that will come back first.',
      '“ਅਗਲੀ ਸਤਰ” ਅੱਗੇ ਅਤੇ “ਪਿੱਛੇ” ਇੱਕ ਕਾਰਡ ਵਾਪਸ। ਆਖ਼ਰੀ ਕਾਰਡ ਤੋਂ ਬਾਅਦ ਉਹ ਵਾਕ ਦਿਸਦੇ ਹਨ ਜੋ ਪਹਿਲਾਂ ਮੁੜ ਆਉਣਗੇ।',
      '“अगली पंक्ति” अगले और “वापस” पिछले कार्ड पर ले जाता है। आख़िरी कार्ड के बाद वे वाक्य दिखते हैं जो पहले फिर आएँगे।'), { at: 'foot' }),
  ]),

  guide('learn/record', 'Record the letters', 'mic', w(
    'For the person chosen to record the letters, so that learners hear a real voice.',
    'ਉਸ ਲਈ ਜਿਸਨੂੰ ਅੱਖਰ ਰਿਕਾਰਡ ਕਰਨ ਲਈ ਚੁਣਿਆ ਗਿਆ ਹੈ, ਤਾਂ ਜੋ ਸਿੱਖਣ ਵਾਲੇ ਅਸਲੀ ਆਵਾਜ਼ ਸੁਣਨ।',
    'उसके लिए जिसे अक्षर रिकॉर्ड करने के लिए चुना गया है, ताकि सीखने वाले असली आवाज़ सुनें।'), [
    s('Recorder code', { k: 'form', fields: ['Recorder code'], send: 'Start recording' }, w(
      'Type the code you were given and press “Start recording”. This phone remembers it until you sign out here.',
      'ਮਿਲਿਆ ਹੋਇਆ ਕੋਡ ਲਿਖੋ ਅਤੇ “ਰਿਕਾਰਡਿੰਗ ਸ਼ੁਰੂ ਕਰੋ” ਦਬਾਓ। ਸਾਈਨ ਆਊਟ ਕਰਨ ਤੱਕ ਇਹ ਫ਼ੋਨ ਇਸਨੂੰ ਯਾਦ ਰੱਖਦਾ ਹੈ।',
      'मिला हुआ कोड लिखें और “रिकॉर्डिंग शुरू करें” दबाएँ। साइन आउट करने तक यह फ़ोन इसे याद रखता है।'), { at: 'middle', on: ['gurmukhi_record', 'gurmukhi_sound'] }),
    s(w('Say that you agree', 'ਆਪਣੀ ਇਜਾਜ਼ਤ ਦਿਓ', 'अपनी इजाज़त दें'), { k: 'switch', label: 'I agree my voice recordings are used in Sangat Saathi' }, w(
      'Turn this on first. Without it no recording can be sent.',
      'ਪਹਿਲਾਂ ਇਹ ਚਾਲੂ ਕਰੋ। ਇਸ ਤੋਂ ਬਿਨਾਂ ਕੋਈ ਰਿਕਾਰਡਿੰਗ ਨਹੀਂ ਭੇਜੀ ਜਾ ਸਕਦੀ।',
      'पहले इसे चालू करें। इसके बिना कोई रिकॉर्डिंग नहीं भेजी जा सकती।'), { at: 'top', on: ['gurmukhi_record', 'gurmukhi_sound'] }),
    s('Not recorded yet', { k: 'pills', items: ['All', 'Not recorded yet'], pick: 1 }, w(
      'Choose letters, signs or words at the top, then press a box to record it. All shows the finished ones too.',
      'ਉੱਪਰ ਅੱਖਰ, ਲਗਾਂ ਜਾਂ ਸ਼ਬਦ ਚੁਣੋ, ਫਿਰ ਰਿਕਾਰਡ ਕਰਨ ਲਈ ਖਾਨਾ ਦਬਾਓ। “ਸਭ” ਪੂਰੇ ਹੋਏ ਵੀ ਵਿਖਾਉਂਦਾ ਹੈ।',
      'ऊपर अक्षर, मात्राएँ या शब्द चुनें, फिर रिकॉर्ड करने के लिए खाना दबाएँ। “सभी” पूरे हुए भी दिखाता है।'), { at: 'middle', on: ['gurmukhi_record', 'gurmukhi_sound'] }),
    s('Record', { k: 'record' }, w(
      'Press Record and say it once, clearly. It stops by itself. Then hear your recording, or record again.',
      '“ਰਿਕਾਰਡ ਕਰੋ” ਦਬਾਓ ਅਤੇ ਇੱਕ ਵਾਰ ਸਾਫ਼ ਬੋਲੋ। ਇਹ ਆਪੇ ਰੁਕ ਜਾਂਦਾ ਹੈ। ਫਿਰ ਆਪਣੀ ਰਿਕਾਰਡਿੰਗ ਸੁਣੋ, ਜਾਂ ਦੁਬਾਰਾ ਕਰੋ।',
      '“रिकॉर्ड करें” दबाएँ और एक बार साफ़ बोलें। यह अपने आप रुक जाता है। फिर अपनी रिकॉर्डिंग सुनें, या दोबारा करें।'), { at: 'middle', on: ['gurmukhi_record', 'gurmukhi_sound'] }),
    s('Send for approval', { k: 'button', icon: 'checkmark' }, w(
      'Press this when you are happy with it. Then go to the next one, or take your recording out again.',
      'ਠੀਕ ਲੱਗੇ ਤਾਂ ਇਹ ਦਬਾਓ। ਫਿਰ ਅਗਲੀ ’ਤੇ ਜਾਓ, ਜਾਂ ਆਪਣੀ ਰਿਕਾਰਡਿੰਗ ਵਾਪਸ ਹਟਾਓ।',
      'ठीक लगे तो यह दबाएँ। फिर अगली पर जाएँ, या अपनी रिकॉर्डिंग वापस हटाएँ।'), { at: 'middle', on: ['gurmukhi_record', 'gurmukhi_sound'] }),
  ]),

  guide('voice', 'Hear your lessons', 'volume-high', w(
    'A voice reads your Punjabi and harmonium lessons aloud, in Hindi or English.',
    'ਇੱਕ ਆਵਾਜ਼ ਤੁਹਾਡੇ ਪੰਜਾਬੀ ਅਤੇ ਹਾਰਮੋਨੀਅਮ ਦੇ ਲੈਸਨ ਹਿੰਦੀ ਜਾਂ ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ ਸੁਣਾਉਂਦੀ ਹੈ।',
    'एक आवाज़ आपके पंजाबी और हारमोनियम के लेसन हिंदी या अंग्रेज़ी में सुनाती है।'), [
    s(w('Turn it on', 'ਚਾਲੂ ਕਰੋ', 'चालू करें'), { k: 'switch', label: 'Hear your lessons' }, w(
      'Press this switch once. After that every lesson has a Play button that reads it to you.',
      'ਇਹ ਬਟਨ ਇੱਕ ਵਾਰ ਦਬਾਓ। ਫਿਰ ਹਰ ਲੈਸਨ ਵਿੱਚ “ਚਲਾਓ” ਬਟਨ ਹੋਵੇਗਾ ਜੋ ਉਸਨੂੰ ਪੜ੍ਹ ਕੇ ਸੁਣਾਉਂਦਾ ਹੈ।',
      'यह बटन एक बार दबाएँ। फिर हर लेसन में “चलाएँ” बटन होगा जो उसे पढ़कर सुनाता है।'), { at: 'top', on: ['voice'] }),
    s('Auto-read', { k: 'switch' }, w(
      'With this on, each step starts reading by itself. You do not need to press Play.',
      'ਇਹ ਚਾਲੂ ਹੋਵੇ ਤਾਂ ਹਰ ਕਦਮ ਆਪੇ ਪੜ੍ਹਿਆ ਜਾਂਦਾ ਹੈ। “ਚਲਾਓ” ਦਬਾਉਣ ਦੀ ਲੋੜ ਨਹੀਂ।',
      'यह चालू हो तो हर कदम अपने आप पढ़ा जाता है। “चलाएँ” दबाने की ज़रूरत नहीं।'), { at: 'top', on: ['voice'] }),
    s('What it reads', { k: 'rows', items: ['Learn Gurmukhi / Punjabi', 'Learn Harmonium'], icon: 'book' }, w(
      'Press one of these to go straight to the lessons it can read.',
      'ਜਿਹੜੇ ਲੈਸਨ ਇਹ ਪੜ੍ਹ ਸਕਦੀ ਹੈ, ਉਨ੍ਹਾਂ ’ਤੇ ਸਿੱਧਾ ਜਾਣ ਲਈ ਇਨ੍ਹਾਂ ਵਿੱਚੋਂ ਇੱਕ ਦਬਾਓ।',
      'जो लेसन यह पढ़ सकती है, उन पर सीधे जाने के लिए इनमें से एक दबाएँ।'), { at: 'middle', on: ['voice'] }),
    s('Voice language', { k: 'dropdown', label: 'Voice language', items: ['English', 'Hindi'] }, w(
      'Choose English or Hindi. If you speak Punjabi, choose Hindi, the nearest voice a phone has.',
      'ਅੰਗਰੇਜ਼ੀ ਜਾਂ ਹਿੰਦੀ ਚੁਣੋ। ਪੰਜਾਬੀ ਬੋਲਦੇ ਹੋ ਤਾਂ ਹਿੰਦੀ ਚੁਣੋ, ਫ਼ੋਨ ਵਿੱਚ ਸਭ ਤੋਂ ਨੇੜੇ ਦੀ ਆਵਾਜ਼ ਇਹੀ ਹੈ।',
      'अंग्रेज़ी या हिंदी चुनें। पंजाबी बोलते हैं तो हिंदी चुनें, फ़ोन में सबसे पास की आवाज़ यही है।'), { at: 'middle', on: ['voice'] }),
    s('Speed', { k: 'dropdown', label: 'Speed', items: ['Normal', 'Slow'] }, w(
      'Choose Slow if you want more time to follow the words.',
      'ਸ਼ਬਦਾਂ ਦੇ ਨਾਲ ਚੱਲਣ ਲਈ ਹੋਰ ਸਮਾਂ ਚਾਹੀਦਾ ਹੈ ਤਾਂ “ਹੌਲੀ” ਚੁਣੋ।',
      'शब्दों के साथ चलने के लिए और समय चाहिए तो “धीमी” चुनें।'), { at: 'middle', on: ['voice'] }),
    s('Try the voice', { k: 'pills', items: ['Repeat', 'Play'], pick: 1 }, w(
      'Press Play to hear a short sample, and Repeat to hear it again. It is your phone’s own voice, and it is free.',
      'ਛੋਟਾ ਸੈਂਪਲ ਸੁਣਨ ਲਈ “ਚਲਾਓ” ਦਬਾਓ, ਅਤੇ ਫਿਰ ਸੁਣਨ ਲਈ “ਦੁਹਰਾਓ”। ਇਹ ਤੁਹਾਡੇ ਫ਼ੋਨ ਦੀ ਆਪਣੀ ਆਵਾਜ਼ ਹੈ, ਅਤੇ ਮੁਫ਼ਤ ਹੈ।',
      'छोटा सैंपल सुनने के लिए “चलाएँ” दबाएँ, और फिर सुनने के लिए “दोहराएँ”। यह आपके फ़ोन की अपनी आवाज़ है, और मुफ़्त है।'), { at: 'middle', on: ['voice'] }),
    s('Speak Punjabi', { k: 'rows', items: ['Speak Punjabi'], icon: 'mic' }, w(
      'At the end, a way to another page, where you practise speaking yourself.',
      'ਅੰਤ ਵਿੱਚ, ਇੱਕ ਹੋਰ ਪੇਜ ਦਾ ਰਾਹ, ਜਿੱਥੇ ਤੁਸੀਂ ਆਪ ਬੋਲਣ ਦਾ ਅਭਿਆਸ ਕਰਦੇ ਹੋ।',
      'अंत में, एक और पेज का रास्ता, जहाँ आप ख़ुद बोलने का अभ्यास करते हैं।'), { at: 'end', on: ['voice', 'games', 'speak'] }),
  ]),

  guide('harmonium', 'Learn Harmonium', 'vaja', w(
    'Learn to play the harmonium on your phone, from the first note to shabads.',
    'ਆਪਣੇ ਫ਼ੋਨ ’ਤੇ ਹਾਰਮੋਨੀਅਮ ਵਜਾਉਣਾ ਸਿੱਖੋ, ਪਹਿਲੇ ਸੁਰ ਤੋਂ ਸ਼ਬਦਾਂ ਤੱਕ।',
    'अपने फ़ोन पर हारमोनियम बजाना सीखें, पहले सुर से शबदों तक।'), [
    s('Who is learning?', { k: 'rows', items: ['Kids', 'Adults', 'Seniors'], pick: 1 }, w(
      'The first time, press who is learning. It sets the size of the keys and the pace.',
      'ਪਹਿਲੀ ਵਾਰ ਦੱਸੋ ਕਿ ਕੌਣ ਸਿੱਖ ਰਿਹਾ ਹੈ। ਇਸ ਨਾਲ ਕੁੰਜੀਆਂ ਦਾ ਸਾਈਜ਼ ਅਤੇ ਸਪੀਡ ਤੈਅ ਹੁੰਦੀ ਹੈ।',
      'पहली बार बताएँ कि कौन सीख रहा है। इससे कुंजियों का साइज़ और स्पीड तय होती है।'), { at: 'top' }),
    s('Start', { k: 'button', icon: 'arrow-forward', then: w('Your next step opens', 'ਤੁਹਾਡਾ ਅਗਲਾ ਕਦਮ ਖੁੱਲ੍ਹਦਾ ਹੈ', 'आपका अगला कदम खुलता है') }, w(
      'The gold button opens your next step. Later it says Continue.',
      'ਸੁਨਹਿਰੀ ਬਟਨ ਤੁਹਾਡਾ ਅਗਲਾ ਕਦਮ ਖੋਲ੍ਹਦਾ ਹੈ। ਬਾਅਦ ਵਿੱਚ ਇਸ ’ਤੇ “ਜਾਰੀ ਰੱਖੋ” ਲਿਖਿਆ ਹੁੰਦਾ ਹੈ।',
      'सुनहरा बटन आपका अगला कदम खोलता है। बाद में इस पर “जारी रखें” लिखा होता है।'), { at: 'top' }),
    s(PLAY_HARM, { k: 'keys', press: [0, 2, 4] }, w(
      'Opens the keys for free play. The screen turns sideways, so every key is wide enough for your finger.',
      'ਆਪਣੀ ਮਰਜ਼ੀ ਨਾਲ ਵਜਾਉਣ ਲਈ ਕੁੰਜੀਆਂ ਖੋਲ੍ਹਦਾ ਹੈ। ਸਕ੍ਰੀਨ ਪਾਸੇ ਵੱਲ ਘੁੰਮਦੀ ਹੈ, ਤਾਂ ਜੋ ਹਰ ਕੁੰਜੀ ਉਂਗਲ ਲਈ ਚੌੜੀ ਹੋਵੇ।',
      'अपनी मर्ज़ी से बजाने के लिए कुंजियाँ खोलता है। स्क्रीन आड़ी घूमती है, ताकि हर कुंजी उँगली के लिए चौड़ी हो।'), { at: 'top' }),
    s(w('Above the keys', 'ਕੁੰਜੀਆਂ ਦੇ ਉੱਪਰ', 'कुंजियों के ऊपर'), { k: 'pills', items: ['Drone', 'Metronome', 'Record'], pick: 1 }, w(
      'While you play, slide the part above the keys: choose your Sa, start the drone or metronome, set the loudness, or record what you play.',
      'ਵਜਾਉਂਦੇ ਸਮੇਂ ਕੁੰਜੀਆਂ ਦੇ ਉੱਪਰਲਾ ਹਿੱਸਾ ਸਰਕਾਓ: ਆਪਣਾ ਸਾ ਚੁਣੋ, ਡਰੋਨ ਜਾਂ ਮੈਟਰੋਨੋਮ ਚਲਾਓ, ਆਵਾਜ਼ ਘਟਾਓ-ਵਧਾਓ, ਜਾਂ ਰਿਕਾਰਡ ਕਰੋ।',
      'बजाते समय कुंजियों के ऊपर का हिस्सा सरकाएँ: अपना सा चुनें, ड्रोन या मेट्रोनोम चलाएँ, आवाज़ घटाएँ-बढ़ाएँ, या रिकॉर्ड करें।'), { at: 'top' }),
    s('Start here', { k: 'rows', items: [w('Meet the harmonium', 'ਹਾਰਮੋਨੀਅਮ ਨਾਲ ਜਾਣ-ਪਛਾਣ', 'हारमोनियम से परिचय'), 'The seven notes', 'Komal and tivra'], numbers: true, right: 'chevron-down' }, w(
      'Press a chapter to see its steps. Each step opens when the one before it is done. “Extra practice” has more pieces for that chapter.',
      'ਚੈਪਟਰ ਦਬਾ ਕੇ ਉਸਦੇ ਕਦਮ ਵੇਖੋ। ਹਰ ਕਦਮ ਪਿਛਲਾ ਪੂਰਾ ਹੋਣ ’ਤੇ ਖੁੱਲ੍ਹਦਾ ਹੈ। “ਵਾਧੂ ਅਭਿਆਸ” ਵਿੱਚ ਉਸੇ ਦੇ ਹੋਰ ਅਭਿਆਸ ਹਨ।',
      'चैप्टर दबाकर उसके कदम देखें। हर कदम पिछला पूरा होने पर खुलता है। “और अभ्यास” में उसी के और अभ्यास हैं।'), { at: 'middle' }),
    s(w('Open the shabads', 'ਸ਼ਬਦ ਖੋਲ੍ਹੋ', 'शबद खोलें'), { k: 'button', icon: 'arrow-forward', tone: 'ghost' }, w(
      'Shabads to play, line by line, along with the ragi. They come after the steps, but you may look at any time.',
      'ਰਾਗੀ ਦੇ ਨਾਲ ਪੰਗਤੀ-ਪੰਗਤੀ ਵਜਾਉਣ ਲਈ ਸ਼ਬਦ। ਇਹ ਕਦਮਾਂ ਤੋਂ ਬਾਅਦ ਹਨ, ਪਰ ਤੁਸੀਂ ਕਦੇ ਵੀ ਵੇਖ ਸਕਦੇ ਹੋ।',
      'रागी के साथ लाइन-लाइन बजाने के लिए शबद। ये कदमों के बाद हैं, पर आप कभी भी देख सकते हैं।'), { at: 'middle', on: ['harmonium_shabads'] }),
    s(w('Practice streak', 'ਲਗਾਤਾਰ ਅਭਿਆਸ', 'लगातार अभ्यास'), { k: 'rows', items: [w('Days of practice', 'ਅਭਿਆਸ ਦੇ ਦਿਨ', 'अभ्यास के दिन'), w('Time practised', 'ਅਭਿਆਸ ਦਾ ਸਮਾਂ', 'अभ्यास का समय'), w('Practice streak', 'ਲਗਾਤਾਰ ਅਭਿਆਸ', 'लगातार अभ्यास')], right: 'none', pick: 2, icon: 'flame' }, w(
      'See the days and the time you have practised, and how many days in a row.',
      'ਵੇਖੋ ਕਿੰਨੇ ਦਿਨ ਅਤੇ ਕਿੰਨਾ ਸਮਾਂ ਅਭਿਆਸ ਕੀਤਾ, ਅਤੇ ਕਿੰਨੇ ਦਿਨ ਲਗਾਤਾਰ।',
      'देखें कितने दिन और कितना समय अभ्यास किया, और कितने दिन लगातार।'), { at: 'end', on: ['harm_home'] }),
    s(w('More ways to practise', 'ਅਭਿਆਸ ਦੇ ਹੋਰ ਤਰੀਕੇ', 'अभ्यास के और तरीके'), { k: 'rows', items: [w('30-day course', '30 ਦਿਨਾਂ ਦਾ ਕੋਰਸ', '30 दिन का कोर्स'), w('Guided play', 'ਸੇਧ ਨਾਲ ਵਜਾਉਣਾ', 'मार्गदर्शन के साथ बजाना'), w('Drone and practice', 'ਡਰੋਨ ਅਤੇ ਅਭਿਆਸ', 'ड्रोन और अभ्यास'), w('Falling notes', 'ਡਿੱਗਦੇ ਸੁਰ', 'गिरते सुर')] }, w(
      'One short lesson a day, keys that light up for you, patterns over a steady Sa, or a game with falling notes.',
      'ਰੋਜ਼ ਇੱਕ ਛੋਟਾ ਪਾਠ, ਚਮਕਦੀਆਂ ਕੁੰਜੀਆਂ ਨਾਲ ਵਜਾਉਣਾ, ਟਿਕੇ ਹੋਏ ਸਾ ਨਾਲ ਪੈਟਰਨ, ਜਾਂ ਡਿੱਗਦੇ ਸੁਰਾਂ ਦੀ ਖੇਡ।',
      'रोज़ एक छोटा पाठ, चमकती कुंजियों के साथ बजाना, टिके हुए सा के साथ पैटर्न, या गिरते सुरों का खेल।'), { at: 'end', on: ['harm_home'] }),
    s(w('Remind me to practise every day', 'ਮੈਨੂੰ ਹਰ ਰੋਜ਼ ਅਭਿਆਸ ਕਰਨ ਦੀ ਯਾਦ ਕਰਵਾਓ', 'मुझे हर दिन अभ्यास करने की याद दिलाएँ'), { k: 'switch' }, w(
      'Turn it on and choose the time. Your phone then reminds you every day. It works in the phone app only.',
      'ਚਾਲੂ ਕਰੋ ਅਤੇ ਸਮਾਂ ਚੁਣੋ। ਫ਼ੋਨ ਹਰ ਰੋਜ਼ ਯਾਦ ਕਰਵਾਏਗਾ। ਇਹ ਸਿਰਫ਼ ਫ਼ੋਨ ਦੀ ਐਪ ਵਿੱਚ ਚੱਲਦਾ ਹੈ।',
      'चालू करें और समय चुनें। फ़ोन हर दिन याद दिलाएगा। यह सिर्फ़ फ़ोन के ऐप में चलता है।'), { at: 'end', on: ['harm_home'], only: 'phone' }),
    s(w('More practice', 'ਹੋਰ ਅਭਿਆਸ', 'और अभ्यास'), { k: 'rows', items: ['Harmonium tutor', 'Exercises and practice melodies'] }, w(
      'Press this row at the end. The tutor makes your fingers quick in 15 levels, and the exercises are short pieces to choose from.',
      'ਅੰਤ ਵਿੱਚ ਇਹ ਕਤਾਰ ਦਬਾਓ। ਟਿਊਟਰ 15 ਲੈਵਲਾਂ ਵਿੱਚ ਉਂਗਲਾਂ ਤੇਜ਼ ਕਰਦਾ ਹੈ, ਅਤੇ ਅਭਿਆਸਾਂ ਵਿੱਚੋਂ ਤੁਸੀਂ ਜੋ ਚਾਹੋ ਚੁਣ ਸਕਦੇ ਹੋ।',
      'अंत में यह लाइन दबाएँ। टीचर 15 लेवलों में उँगलियाँ तेज़ करता है, और अभ्यासों में से आप जो चाहें चुन सकते हैं।'), { at: 'end', on: ['harm_tutor'] }),
    s(w('Course, game and drone', 'ਕੋਰਸ, ਖੇਡ ਅਤੇ ਡਰੋਨ', 'कोर्स, खेल और ड्रोन'), { k: 'rows', items: [w('30-day course', '30 ਦਿਨਾਂ ਦਾ ਕੋਰਸ', '30 दिन का कोर्स'), 'Falling notes', 'Drone and practice'] }, w(
      'Also under “More practice”: one short lesson a day, a game with falling notes, and a steady Sa to sing with.',
      'ਇਹ ਵੀ “ਹੋਰ ਅਭਿਆਸ” ਵਿੱਚ ਹਨ: ਰੋਜ਼ ਇੱਕ ਛੋਟਾ ਪਾਠ, ਡਿੱਗਦੇ ਸੁਰਾਂ ਦੀ ਖੇਡ, ਅਤੇ ਗਾਉਣ ਲਈ ਟਿਕਿਆ ਹੋਇਆ ਸਾ।',
      'ये भी “और अभ्यास” में हैं: रोज़ एक छोटा पाठ, गिरते सुरों का खेल, और गाने के लिए टिका हुआ सा।'), { at: 'end', on: ['harm_course', 'harm_game', 'harm_drone'], off: ['harm_home'] }),
    s(w('Practice what I missed', 'ਜੋ ਖੁੰਝਿਆ ਉਸ ਦਾ ਅਭਿਆਸ', 'जो छूटा उसका अभ्यास'), { k: 'rows', items: [w('Practice what I missed', 'ਜੋ ਖੁੰਝਿਆ ਉਸ ਦਾ ਅਭਿਆਸ', 'जो छूटा उसका अभ्यास')], icon: 'refresh' }, w(
      'Notes you pressed wrong are kept here. Play each one right and it leaves the list.',
      'ਜਿਹੜੇ ਸੁਰ ਗਲਤ ਦਬਾਏ, ਉਹ ਇੱਥੇ ਰਹਿੰਦੇ ਹਨ। ਹਰ ਇੱਕ ਨੂੰ ਸਹੀ ਵਜਾਓ, ਉਹ ਲਿਸਟ ਵਿੱਚੋਂ ਨਿਕਲ ਜਾਵੇਗਾ।',
      'जो सुर ग़लत दबाए, वे यहाँ रहते हैं। हर एक को सही बजाएँ, वह लिस्ट से निकल जाएगा।'), { at: 'end' }),
    s(w('Words and notation', 'ਸ਼ਬਦ ਅਤੇ ਸੁਰਾਂ ਦੇ ਨਿਸ਼ਾਨ', 'शब्द और सुरों के निशान'), { k: 'rows', items: [w('Words', 'ਸ਼ਬਦਾਵਲੀ', 'शब्दावली'), 'Notation key'], icon: 'book' }, w(
      '“Words” explains each music word simply. “Notation key” shows how the notes are written.',
      '“ਸ਼ਬਦਾਵਲੀ” ਸੰਗੀਤ ਦੇ ਹਰ ਸ਼ਬਦ ਨੂੰ ਸੌਖੇ ਢੰਗ ਨਾਲ ਸਮਝਾਉਂਦੀ ਹੈ। “ਸੰਕੇਤਾਂ ਦੀ ਕੁੰਜੀ” ਦੱਸਦੀ ਹੈ ਕਿ ਸੁਰ ਕਿਵੇਂ ਲਿਖੇ ਜਾਂਦੇ ਹਨ।',
      '“शब्दावली” संगीत के हर शब्द को आसान ढंग से समझाती है। “संकेतों की कुंजी” बताती है कि सुर कैसे लिखे जाते हैं।'), { at: 'end' }),
    s('Settings', { k: 'pills', items: ['Sargam', 'Western', 'None'], pick: 1 }, w(
      'At the end: change who is learning, choose the names written on the keys, or clear your progress. The app asks before it clears.',
      'ਅੰਤ ਵਿੱਚ: ਸਿੱਖਣ ਵਾਲਾ ਬਦਲੋ, ਕੁੰਜੀਆਂ ’ਤੇ ਲਿਖੇ ਨਾਂ ਚੁਣੋ, ਜਾਂ ਤਰੱਕੀ ਮਿਟਾਓ। ਮਿਟਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਐਪ ਪੁੱਛਦੀ ਹੈ।',
      'अंत में: सीखने वाला बदलें, कुंजियों पर लिखे नाम चुनें, या प्रोग्रेस मिटाएँ। मिटाने से पहले ऐप पूछता है।'), { at: 'end' }),
  ], ['Notes', 'Alankars', 'Shabads']),

  guide('harmonium/instrument', 'Harmonium', 'vaja', w(
    'A harmonium for free play, with drone, metronome and recording.',
    'ਆਪਣੀ ਮਰਜ਼ੀ ਨਾਲ ਵਜਾਉਣ ਲਈ ਹਾਰਮੋਨੀਅਮ, ਡਰੋਨ, ਮੈਟਰੋਨੋਮ ਅਤੇ ਰਿਕਾਰਡਿੰਗ ਨਾਲ।',
    'अपनी मर्ज़ी से बजाने के लिए हारमोनियम, ड्रोन, मेट्रोनोम और रिकॉर्डिंग के साथ।'), [
    sideways,
    s(w('The keys', 'ਕੁੰਜੀਆਂ', 'कुंजियाँ'), { k: 'keys', press: [0, 1, 2, 3] }, w(
      'Press a key and hold it as long as you want the note. The arrows under the keys show the lower and higher ones.',
      'ਕੁੰਜੀ ਦਬਾਓ ਅਤੇ ਜਿੰਨੀ ਦੇਰ ਸੁਰ ਚਾਹੀਦਾ ਹੈ ਦਬਾ ਕੇ ਰੱਖੋ। ਹੇਠਲੇ ਤੀਰ ਨੀਵੀਆਂ ਅਤੇ ਉੱਚੀਆਂ ਕੁੰਜੀਆਂ ਵਿਖਾਉਂਦੇ ਹਨ।',
      'कुंजी दबाएँ और जितनी देर सुर चाहिए दबाए रखें। नीचे के तीर नीची और ऊँची कुंजियाँ दिखाते हैं।'), { at: 'foot' }),
    s('Key names', { k: 'pills', items: ['Sargam', 'Western', 'None'], pick: 1 }, w(
      'Choose what is written on the keys: Sa Re Ga, the Western C D E, or nothing.',
      'ਚੁਣੋ ਕਿ ਕੁੰਜੀਆਂ ’ਤੇ ਕੀ ਲਿਖਿਆ ਹੋਵੇ: ਸਾ ਰੇ ਗਾ, ਵੈਸਟਰਨ ਸੁਰ, ਜਾਂ ਕੁਝ ਨਹੀਂ।',
      'चुनें कि कुंजियों पर क्या लिखा हो: सा रे गा, वेस्टर्न सुर, या कुछ नहीं।'), { at: 'top' }),
    saPicker, drone,
    s('Metronome', { k: 'stepper', from: '70', to: '75' }, w(
      'Press Start for a steady click. Plus and minus change how fast. Under it choose a taal: Dadra, Rupak, Keherva or Teentaal.',
      'ਇੱਕੋ ਜਿਹੀ ਟਿੱਕ-ਟਿੱਕ ਲਈ “ਸ਼ੁਰੂ ਕਰੋ” ਦਬਾਓ। ਪਲੱਸ-ਮਾਈਨਸ ਸਪੀਡ ਬਦਲਦੇ ਹਨ। ਹੇਠਾਂ ਤਾਲ ਚੁਣੋ: ਦਾਦਰਾ, ਰੂਪਕ, ਕਹਿਰਵਾ ਜਾਂ ਤੀਨ ਤਾਲ।',
      'एक-सी टिक-टिक के लिए “शुरू करें” दबाएँ। प्लस-माइनस स्पीड बदलते हैं। नीचे ताल चुनें: दादरा, रूपक, कहरवा या तीनताल।'), { at: 'middle' }),
    bellows, keyOptions, listenToMe,
    s('Start recording', { k: 'button', icon: 'radio-button-on', icon2: 'stop' }, w(
      'Keeps the keys you press, not the microphone. Press “Stop and save” when you are done. It stays on this phone.',
      'ਇਹ ਤੁਹਾਡੀਆਂ ਦਬਾਈਆਂ ਕੁੰਜੀਆਂ ਸੇਵ ਕਰਦਾ ਹੈ, ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਨਹੀਂ। ਪੂਰਾ ਹੋਣ ’ਤੇ “ਰੋਕੋ ਅਤੇ ਸੰਭਾਲੋ” ਦਬਾਓ। ਇਹ ਇਸੇ ਫ਼ੋਨ ਵਿੱਚ ਰਹਿੰਦਾ ਹੈ।',
      'यह आपकी दबाई कुंजियाँ सेव करता है, माइक्रोफ़ोन नहीं। पूरा होने पर “रोकें और सहेजें” दबाएँ। यह इसी फ़ोन में रहता है।'), { at: 'end' }),
    s(w('Your recordings', 'ਤੁਹਾਡੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ', 'आपकी रिकॉर्डिंग'), { k: 'rows', items: [w('Practice 1', 'ਅਭਿਆਸ 1', 'अभ्यास 1'), w('Practice 2', 'ਅਭਿਆਸ 2', 'अभ्यास 2')], right: 'play' }, w(
      'Press Play beside a recording to hear it with the keys lighting up. Delete removes it, after asking you.',
      'ਰਿਕਾਰਡਿੰਗ ਨਾਲ “ਚਲਾਓ” ਦਬਾ ਕੇ ਸੁਣੋ, ਕੁੰਜੀਆਂ ਵੀ ਚਮਕਣਗੀਆਂ। “ਮਿਟਾਓ” ਪੁੱਛਣ ਤੋਂ ਬਾਅਦ ਉਸਨੂੰ ਹਟਾ ਦਿੰਦਾ ਹੈ।',
      'रिकॉर्डिंग के पास “चलाएँ” दबाकर सुनें, कुंजियाँ भी चमकेंगी। “मिटाएँ” पूछने के बाद उसे हटा देता है।'), { at: 'end' }),
    s('Settings', { k: 'icon', icon: 'options', bar: 'Harmonium' }, w(
      'When the phone is sideways, this button at the top hides everything above the keys, and brings it back.',
      'ਫ਼ੋਨ ਪਾਸੇ ਵੱਲ ਹੋਵੇ ਤਾਂ ਉੱਪਰਲਾ ਇਹ ਬਟਨ ਕੁੰਜੀਆਂ ਦੇ ਉੱਪਰ ਦਾ ਸਭ ਕੁਝ ਲੁਕਾ ਦਿੰਦਾ ਹੈ, ਅਤੇ ਫਿਰ ਵਾਪਸ ਲਿਆਉਂਦਾ ਹੈ।',
      'फ़ोन आड़ा हो तो ऊपर का यह बटन कुंजियों के ऊपर का सब कुछ छिपा देता है, और फिर वापस लाता है।'), { at: 'bar' }),
    s('Tutor', { k: 'icon', icon: 'school', bar: 'Harmonium' }, w(
      'Also at the top when the phone is sideways. A line above the keys then tells you which key you pressed.',
      'ਇਹ ਵੀ ਉੱਪਰ ਹੈ, ਜਦੋਂ ਫ਼ੋਨ ਪਾਸੇ ਵੱਲ ਹੋਵੇ। ਫਿਰ ਕੁੰਜੀਆਂ ਦੇ ਉੱਪਰ ਇੱਕ ਲਾਈਨ ਦੱਸਦੀ ਹੈ ਕਿ ਤੁਸੀਂ ਕਿਹੜੀ ਕੁੰਜੀ ਦਬਾਈ।',
      'यह भी ऊपर है, जब फ़ोन आड़ा हो। फिर कुंजियों के ऊपर एक लाइन बताती है कि आपने कौन-सी कुंजी दबाई।'), { at: 'bar', on: ['harmonium_tutor_landscape'] }),
  ]),

  guide('harmonium/lesson', 'Extra practice', 'barbell', w(
    'More pieces for one chapter. They are extra: play them whenever you like.',
    'ਇੱਕ ਚੈਪਟਰ ਦੇ ਹੋਰ ਅਭਿਆਸ। ਇਹ ਵਾਧੂ ਹਨ: ਜਦੋਂ ਚਾਹੋ ਵਜਾਓ।',
    'एक चैप्टर के और अभ्यास। ये एक्स्ट्रा हैं: जब चाहें बजाएँ।'), [
    s(w('Practice pieces', 'ਅਭਿਆਸ ਦੀਆਂ ਧੁਨਾਂ', 'अभ्यास की धुनें'), { k: 'rows', items: [ALANKAR, w('Alankar 2', 'ਅਲੰਕਾਰ 2', 'अलंकार 2')], icon: 'barbell' }, w(
      'Press a piece to open it with the keys. The ones you have played through get a tick.',
      'ਕਿਸੇ ਅਭਿਆਸ ਨੂੰ ਦਬਾਓ, ਉਹ ਕੁੰਜੀਆਂ ਨਾਲ ਖੁੱਲ੍ਹੇਗਾ। ਪੂਰੇ ਵਜਾਏ ਹੋਏ ’ਤੇ ਸਹੀ ਦਾ ਨਿਸ਼ਾਨ ਲੱਗਦਾ ਹੈ।',
      'किसी अभ्यास को दबाएँ, वह कुंजियों के साथ खुलेगा। पूरे बजाए हुए पर सही का निशान लगता है।'), { at: 'top' }),
    s('Read more', { k: 'rows', items: ['Read more'], icon: 'book', right: 'chevron-down' }, w(
      'Press it to read what this chapter is about.',
      'ਇਹ ਚੈਪਟਰ ਕਿਸ ਬਾਰੇ ਹੈ, ਪੜ੍ਹਨ ਲਈ ਦਬਾਓ।',
      'यह चैप्टर किस बारे में है, पढ़ने के लिए दबाएँ।'), { at: 'middle' }),
    s('Drone', { k: 'pills', items: ['Drone', 'Metronome'], pick: 1 }, w(
      'Some chapters have a drone or a metronome here, to practise along with. Chapter 8 also shows three chords to try.',
      'ਕੁਝ ਚੈਪਟਰਾਂ ਵਿੱਚ ਇੱਥੇ ਡਰੋਨ ਜਾਂ ਮੈਟਰੋਨੋਮ ਹੁੰਦਾ ਹੈ। ਉਸਦੇ ਨਾਲ ਅਭਿਆਸ ਕਰੋ। ਚੈਪਟਰ 8 ਵਿੱਚ ਤਿੰਨ ਕੌਰਡ ਵੀ ਹਨ।',
      'कुछ चैप्टरों में यहाँ ड्रोन या मेट्रोनोम होता है। उसके साथ अभ्यास करें। चैप्टर 8 में तीन कॉर्ड भी हैं।'), { at: 'middle' }),
    s('Open the notation key', { k: 'button', icon: 'book', tone: 'ghost' }, w(
      'In some chapters this button is here. It shows how the notes are written.',
      'ਕੁਝ ਚੈਪਟਰਾਂ ਵਿੱਚ ਇਹ ਬਟਨ ਹੁੰਦਾ ਹੈ। ਇਹ ਦੱਸਦਾ ਹੈ ਕਿ ਸੁਰ ਕਿਵੇਂ ਲਿਖੇ ਜਾਂਦੇ ਹਨ।',
      'कुछ चैप्टरों में यह बटन होता है। यह बताता है कि सुर कैसे लिखे जाते हैं।'), { at: 'end' }),
    s('Play freely and record', { k: 'button', icon: 'radio-button-on' }, w(
      'In chapter 10. It opens the harmonium, where you can play what you like and keep it.',
      'ਚੈਪਟਰ 10 ਵਿੱਚ। ਇਹ ਹਾਰਮੋਨੀਅਮ ਖੋਲ੍ਹਦਾ ਹੈ, ਜਿੱਥੇ ਤੁਸੀਂ ਜੋ ਚਾਹੋ ਵਜਾ ਕੇ ਸੇਵ ਕਰ ਸਕਦੇ ਹੋ।',
      'चैप्टर 10 में। यह हारमोनियम खोलता है, जहाँ आप जो चाहें बजाकर सेव कर सकते हैं।'), { at: 'end' }),
    s('Start here', { k: 'button', icon: 'arrow-forward' }, w(
      'The button at the end takes you back to the step you are on.',
      'ਅੰਤ ਵਾਲਾ ਬਟਨ ਤੁਹਾਨੂੰ ਉਸ ਕਦਮ ’ਤੇ ਲੈ ਜਾਂਦਾ ਹੈ ਜਿਸ ’ਤੇ ਤੁਸੀਂ ਹੋ।',
      'अंत का बटन आपको उस कदम पर ले जाता है जिस पर आप हैं।'), { at: 'end' }),
  ]),

  guide('harmonium/step', w('A step', 'ਇੱਕ ਕਦਮ', 'एक कदम'), 'footsteps', w(
    'One small lesson on the harmonium. Listen first, then try it, then go to the next step.',
    'ਹਾਰਮੋਨੀਅਮ ਦਾ ਇੱਕ ਛੋਟਾ ਲੈਸਨ। ਪਹਿਲਾਂ ਸੁਣੋ, ਫਿਰ ਆਪ ਕਰੋ, ਫਿਰ ਅਗਲੇ ਕਦਮ ’ਤੇ ਜਾਓ।',
    'हारमोनियम का एक छोटा पाठ। पहले सुनें, फिर ख़ुद करें, फिर अगले कदम पर जाएँ।'), [
    s('Listen', { k: 'button', icon: 'volume-high', tone: 'ghost', icon2: 'stop' }, w(
      'The app plays the notes of this step, and the keys light up as they sound.',
      'ਐਪ ਇਸ ਕਦਮ ਦੇ ਸੁਰ ਵਜਾਉਂਦੀ ਹੈ, ਅਤੇ ਵੱਜਦੀਆਂ ਕੁੰਜੀਆਂ ਚਮਕਦੀਆਂ ਹਨ।',
      'ऐप इस कदम के सुर बजाता है, और बजती कुंजियाँ चमकती हैं।'), { at: 'foot' }),
    s('Now you try', { k: 'button', icon: 'hand-left' }, w(
      'Press it when you are ready to play. The words above tell you what to do.',
      'ਵਜਾਉਣ ਲਈ ਤਿਆਰ ਹੋਵੋ ਤਾਂ ਇਹ ਦਬਾਓ। ਉੱਪਰ ਲਿਖਿਆ ਹੁੰਦਾ ਹੈ ਕਿ ਕੀ ਕਰਨਾ ਹੈ।',
      'बजाने के लिए तैयार हों तो यह दबाएँ। ऊपर लिखा होता है कि क्या करना है।'), { at: 'foot' }),
    s(w('The glowing key', 'ਚਮਕਦੀ ਕੁੰਜੀ', 'चमकती कुंजी'), { k: 'keys', press: [0, 1, 2] }, w(
      'Press the key that glows; the next one lights up after it. In some steps you hold a key, clap a taal or move the bellows instead.',
      'ਜਿਹੜੀ ਕੁੰਜੀ ਚਮਕੇ ਉਹ ਦਬਾਓ; ਫਿਰ ਅਗਲੀ ਚਮਕਦੀ ਹੈ। ਕੁਝ ਕਦਮਾਂ ਵਿੱਚ ਕੁੰਜੀ ਦਬਾ ਕੇ ਰੱਖਣੀ, ਤਾਲ ਦੇਣੀ ਜਾਂ ਧੌਂਕਣੀ ਚਲਾਉਣੀ ਹੁੰਦੀ ਹੈ।',
      'जो कुंजी चमके उसे दबाएँ; फिर अगली चमकती है। कुछ कदमों में कुंजी दबाए रखनी, ताल देनी या धौंकनी चलानी होती है।'), { at: 'foot' }),
    s('Show me', { k: 'button', icon: 'eye', then: w('It plays slowly for you', 'ਇਹ ਤੁਹਾਡੇ ਲਈ ਹੌਲੀ ਵਜਾਉਂਦਾ ਹੈ', 'यह आपके लिए धीरे बजाता है') }, w(
      'After a few wrong keys the app offers help. Press “Show me” or “Hear it slowly”, then try again.',
      'ਕੁਝ ਗਲਤ ਕੁੰਜੀਆਂ ਤੋਂ ਬਾਅਦ ਐਪ ਮਦਦ ਦਿੰਦੀ ਹੈ। “ਮੈਨੂੰ ਵਿਖਾਓ” ਜਾਂ “ਹੌਲੀ ਸੁਣੋ” ਦਬਾਓ, ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
      'कुछ ग़लत कुंजियों के बाद ऐप मदद देता है। “मुझे दिखाएँ” या “धीरे सुनें” दबाएँ, फिर से कोशिश करें।'), { at: 'middle' }),
    listenToMe,
    s('Read more', { k: 'rows', items: ['Read more'], icon: 'book', right: 'chevron-down', detail: 'New words' }, w(
      'Press it for the whole explanation, and the new music words in simple language.',
      'ਪੂਰੀ ਗੱਲ ਸਮਝਣ, ਅਤੇ ਸੰਗੀਤ ਦੇ ਨਵੇਂ ਸ਼ਬਦ ਸੌਖੀ ਬੋਲੀ ਵਿੱਚ ਪੜ੍ਹਨ ਲਈ ਦਬਾਓ।',
      'पूरी बात समझने, और संगीत के नए शब्द आसान भाषा में पढ़ने के लिए दबाएँ।'), { at: 'middle' }),
    s('Hear your lessons', { k: 'button', icon: 'volume-medium', tone: 'ghost' }, w(
      'A voice reads the step aloud in Hindi or English, so you can keep your eyes on the keys.',
      'ਇੱਕ ਆਵਾਜ਼ ਕਦਮ ਹਿੰਦੀ ਜਾਂ ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ ਪੜ੍ਹ ਕੇ ਸੁਣਾਉਂਦੀ ਹੈ, ਤਾਂ ਜੋ ਨਜ਼ਰ ਕੁੰਜੀਆਂ ’ਤੇ ਰਹੇ।',
      'एक आवाज़ कदम हिंदी या अंग्रेज़ी में पढ़कर सुनाती है, ताकि नज़र कुंजियों पर रहे।'), { at: 'middle', on: ['voice'] }),
    s('Quick reminder', { k: 'button', icon: 'bulb', tone: 'ghost' }, w(
      'One short line that reminds you what this step is about. Beside it, “Previous step” goes one step back.',
      'ਇੱਕ ਛੋਟੀ ਲਾਈਨ ਜੋ ਯਾਦ ਕਰਵਾਉਂਦੀ ਹੈ ਕਿ ਇਹ ਕਦਮ ਕਿਸ ਬਾਰੇ ਹੈ। ਨਾਲ ਹੀ “ਪਿਛਲਾ ਕਦਮ” ਇੱਕ ਕਦਮ ਪਿੱਛੇ ਲੈ ਜਾਂਦਾ ਹੈ।',
      'एक छोटी लाइन जो याद दिलाती है कि यह कदम किस बारे में है। पास ही “पिछला कदम” एक कदम पीछे ले जाता है।'), { at: 'end' }),
    s('Next step', { k: 'button', icon: 'arrow-forward' }, w(
      'When all the notes are done, press this for the next step, or Repeat to do this one again.',
      'ਸਾਰੇ ਸੁਰ ਪੂਰੇ ਹੋਣ ’ਤੇ ਅਗਲੇ ਕਦਮ ਲਈ ਇਹ ਦਬਾਓ, ਜਾਂ ਇਹੀ ਫਿਰ ਕਰਨ ਲਈ “ਦੁਹਰਾਓ”।',
      'सारे सुर पूरे होने पर अगले कदम के लिए यह दबाएँ, या यही फिर करने के लिए “दोहराएँ”।'), { at: 'foot' }),
  ]),

  guide('harmonium/practice', 'Exercises and practice melodies', 'list', w(
    'Short pieces for the fingers and the ear. All of them are open from the start.',
    'ਉਂਗਲਾਂ ਅਤੇ ਕੰਨਾਂ ਲਈ ਛੋਟੇ ਅਭਿਆਸ। ਸਾਰੇ ਸ਼ੁਰੂ ਤੋਂ ਹੀ ਖੁੱਲ੍ਹੇ ਹਨ।',
    'उँगलियों और कानों के लिए छोटे अभ्यास। सारे शुरू से ही खुले हैं।'), [
    s(w('Choose the kind', 'ਕਿਸਮ ਚੁਣੋ', 'टाइप चुनें'), { k: 'pills', items: ['Alankars', 'Fingers and scales', 'Reading and rhythm', 'Practice melodies'], pick: 1 }, w(
      'The row at the top has six kinds. Slide it sideways and press one to see its pieces.',
      'ਉੱਪਰਲੀ ਕਤਾਰ ਵਿੱਚ ਛੇ ਕਿਸਮਾਂ ਹਨ। ਪਾਸੇ ਸਰਕਾਓ ਅਤੇ ਇੱਕ ਦਬਾ ਕੇ ਉਸਦੇ ਅਭਿਆਸ ਵੇਖੋ।',
      'ऊपर की कतार में छह टाइप हैं। बगल में सरकाएँ और एक दबाकर उसके अभ्यास देखें।'), { at: 'top' }),
    s(w('Open a piece', 'ਅਭਿਆਸ ਖੋਲ੍ਹੋ', 'अभ्यास खोलें'), { k: 'rows', items: [ALANKAR, w('Alankar 2', 'ਅਲੰਕਾਰ 2', 'अलंकार 2'), w('Alankar 3', 'ਅਲੰਕਾਰ 3', 'अलंकार 3')], icon: 'barbell' }, w(
      'Press a piece and it opens with the keys. The next slides show what you can do there.',
      'ਅਭਿਆਸ ਦਬਾਓ, ਉਹ ਕੁੰਜੀਆਂ ਨਾਲ ਖੁੱਲ੍ਹਦਾ ਹੈ। ਅੱਗੇ ਵੇਖੋ ਕਿ ਉੱਥੇ ਕੀ-ਕੀ ਕਰ ਸਕਦੇ ਹੋ।',
      'अभ्यास दबाएँ, वह कुंजियों के साथ खुलता है। आगे देखें कि वहाँ क्या-क्या कर सकते हैं।'), { at: 'middle' }),
    ...PLAYING,
  ]),

  guide('harmonium/play', w('Playing a piece', 'ਧੁਨ ਵਜਾਉਣਾ', 'धुन बजाना'), 'musical-notes', w(
    'Play one exercise, melody or line of a shabad, with the keys lighting up for you.',
    'ਇੱਕ ਅਭਿਆਸ, ਧੁਨ ਜਾਂ ਸ਼ਬਦ ਦੀ ਪੰਗਤੀ ਵਜਾਓ, ਕੁੰਜੀਆਂ ਤੁਹਾਡੇ ਲਈ ਚਮਕਦੀਆਂ ਹਨ।',
    'एक अभ्यास, धुन या शबद की लाइन बजाएँ, कुंजियाँ आपके लिए चमकती हैं।'), PLAYING),

  guide('harmonium/shabads', 'Shabads', 'musical-notes', w(
    'Shabads you can play, each taught from one real recording.',
    'ਸ਼ਬਦ ਜੋ ਤੁਸੀਂ ਵਜਾ ਸਕਦੇ ਹੋ, ਹਰ ਇੱਕ ਅਸਲੀ ਰਿਕਾਰਡਿੰਗ ਤੋਂ ਸਿਖਾਇਆ ਜਾਂਦਾ ਹੈ।',
    'शबद जो आप बजा सकते हैं, हर एक असली रिकॉर्डिंग से सिखाया जाता है।'), [
    s(w('Open a shabad', 'ਸ਼ਬਦ ਖੋਲ੍ਹੋ', 'शबद खोलें'), { k: 'rows', items: [w('A shabad in Raag Sorath', 'ਰਾਗ ਸੋਰਠਿ ਦਾ ਸ਼ਬਦ', 'राग सोरठि का शबद'), w('A shabad in Raag Asa', 'ਰਾਗ ਆਸਾ ਦਾ ਸ਼ਬਦ', 'राग आसा का शबद')], icon: 'musical-note' }, w(
      'Each one shows its raag, the ragi and how many lines have notes. Press it to learn it line by line.',
      'ਹਰ ਇੱਕ ’ਤੇ ਲਿਖਿਆ ਹੈ: ਰਾਗ, ਰਾਗੀ, ਅਤੇ ਕਿੰਨੀਆਂ ਪੰਗਤੀਆਂ ਦੇ ਸੁਰ ਹਨ। ਪੰਗਤੀ-ਪੰਗਤੀ ਸਿੱਖਣ ਲਈ ਦਬਾਓ।',
      'हर एक पर लिखा है: राग, रागी, और कितनी लाइनों के सुर हैं। लाइन-लाइन सीखने के लिए दबाएँ।'), { at: 'middle', on: ['harmonium_shabads'] }),
    s(w('Checked by a teacher', 'ਉਸਤਾਦ ਵੱਲੋਂ ਜਾਂਚਿਆ', 'उस्ताद द्वारा जाँचा'), { k: 'rows', items: [w('To be checked', 'ਜਾਂਚ ਬਾਕੀ ਹੈ', 'जाँच बाकी है'), w('Checked by a teacher', 'ਉਸਤਾਦ ਵੱਲੋਂ ਜਾਂਚਿਆ', 'उस्ताद द्वारा जाँचा')], right: 'none', pick: 1, icon: 'checkmark-circle' }, w(
      'The app worked the notes out from the singing. The last line of each shabad says whether a teacher has checked them.',
      'ਸੁਰ ਐਪ ਨੇ ਗਾਉਣ ਤੋਂ ਕੱਢੇ ਹਨ। ਹਰ ਸ਼ਬਦ ਦੀ ਆਖ਼ਰੀ ਲਾਈਨ ਦੱਸਦੀ ਹੈ ਕਿ ਉਸਤਾਦ ਨੇ ਜਾਂਚੇ ਹਨ ਜਾਂ ਨਹੀਂ।',
      'सुर ऐप ने गाने से निकाले हैं। हर शबद की आख़िरी लाइन बताती है कि उस्ताद ने जाँचे हैं या नहीं।'), { at: 'middle', on: ['harmonium_shabads'] }),
  ]),

  guide('harmonium/shabad', 'Shabad', 'musical-note', w(
    'Learn one shabad line by line. Hear the ragi, then play the same notes.',
    'ਇੱਕ ਸ਼ਬਦ ਪੰਗਤੀ-ਪੰਗਤੀ ਸਿੱਖੋ। ਰਾਗੀ ਨੂੰ ਸੁਣੋ, ਫਿਰ ਉਹੀ ਸੁਰ ਵਜਾਓ।',
    'एक शबद लाइन-लाइन सीखें। रागी को सुनें, फिर वही सुर बजाएँ।'), [
    s(w('Match the ragi’s Sa', 'ਰਾਗੀ ਵਾਲਾ ਸਾ ਰੱਖੋ', 'रागी वाला सा रखें'), { k: 'button', icon: 'musical-note', tone: 'ghost', label: w('Set my Sa to D', 'ਮੇਰਾ ਸਾ D ਕਰੋ', 'मेरा सा D करें') }, w(
      'If your Sa is not the same as in the recording, this button sets it, so your keys fit the singing.',
      'ਜੇ ਤੁਹਾਡਾ ਸਾ ਰਿਕਾਰਡਿੰਗ ਵਾਲਾ ਨਹੀਂ, ਤਾਂ ਇਹ ਬਟਨ ਉਹੀ ਕਰ ਦਿੰਦਾ ਹੈ, ਤਾਂ ਜੋ ਕੁੰਜੀਆਂ ਗਾਉਣ ਨਾਲ ਮਿਲਣ।',
      'अगर आपका सा रिकॉर्डिंग वाला नहीं, तो यह बटन वही कर देता है, ताकि कुंजियाँ गाने से मिलें।'), { at: 'top' }),
    s('Hear the ragi', { k: 'button', icon: 'play', icon2: 'stop', tone: 'ghost' }, w(
      'Plays just this line from the real recording. It needs the internet.',
      'ਅਸਲੀ ਰਿਕਾਰਡਿੰਗ ਵਿੱਚੋਂ ਸਿਰਫ਼ ਇਹੀ ਪੰਗਤੀ ਚੱਲਦੀ ਹੈ। ਇਸ ਲਈ ਇੰਟਰਨੈੱਟ ਚਾਹੀਦਾ ਹੈ।',
      'असली रिकॉर्डिंग में से सिर्फ़ यही लाइन चलती है। इसके लिए इंटरनेट चाहिए।'), { at: 'middle' }),
    s('Practise this line', { k: 'button', icon: 'musical-notes' }, w(
      'Opens the keys with the notes of this line. They light up one after another for you.',
      'ਇਸ ਪੰਗਤੀ ਦੇ ਸੁਰਾਂ ਨਾਲ ਕੁੰਜੀਆਂ ਖੋਲ੍ਹਦਾ ਹੈ। ਉਹ ਤੁਹਾਡੇ ਲਈ ਇੱਕ-ਇੱਕ ਕਰਕੇ ਚਮਕਦੀਆਂ ਹਨ।',
      'इस लाइन के सुरों के साथ कुंजियाँ खोलता है। वे आपके लिए एक-एक करके चमकती हैं।'), { at: 'middle' }),
    s('Practise the whole shabad', { k: 'button', icon: 'musical-notes' }, w(
      'When you know the lines, play them all in one go.',
      'ਪੰਗਤੀਆਂ ਆ ਜਾਣ ਤਾਂ ਸਾਰੀਆਂ ਇਕੱਠੀਆਂ ਵਜਾਓ।',
      'लाइनें आ जाएँ तो सारी एक साथ बजाएँ।'), { at: 'end' }),
    s('How the notes are written', { k: 'rows', items: ['How the notes are written'], icon: 'book' }, w(
      'New to written notes? Press here to see what each sign means.',
      'ਲਿਖੇ ਹੋਏ ਸੁਰ ਨਵੇਂ ਹਨ? ਹਰ ਨਿਸ਼ਾਨ ਦਾ ਅਰਥ ਵੇਖਣ ਲਈ ਇੱਥੇ ਦਬਾਓ।',
      'लिखे हुए सुर नए हैं? हर निशान का अर्थ देखने के लिए यहाँ दबाएँ।'), { at: 'end' }),
  ]),

  guide('harmonium/key', 'Notation key', 'key', w(
    'How the notes are written in this app, sign by sign.',
    'ਇਸ ਐਪ ਵਿੱਚ ਸੁਰ ਕਿਵੇਂ ਲਿਖੇ ਜਾਂਦੇ ਹਨ, ਇੱਕ-ਇੱਕ ਨਿਸ਼ਾਨ ਕਰਕੇ।',
    'इस ऐप में सुर कैसे लिखे जाते हैं, एक-एक निशान करके।'), [
    s('Example', { k: 'letters', items: ['S', 'R', 'G', 'M', 'P'], pick: 0 }, w(
      'One written line, and under it the same line as you see it in the lessons, explained in words.',
      'ਇੱਕ ਲਿਖੀ ਹੋਈ ਲਾਈਨ, ਅਤੇ ਹੇਠਾਂ ਉਹੀ ਜਿਵੇਂ ਲੈਸਨਾਂ ਵਿੱਚ ਦਿਸਦੀ ਹੈ, ਸ਼ਬਦਾਂ ਵਿੱਚ ਸਮਝਾਈ ਹੋਈ।',
      'एक लिखी हुई लाइन, और नीचे वही जैसे पाठों में दिखती है, शब्दों में समझाई हुई।'), { at: 'top' }),
    s('Signs', { k: 'rows', items: ['Signs', 'The twelve notes from Sa'], right: 'none', icon: 'musical-note' }, w(
      'A list of every sign and what it means. After it, the twelve notes and how far each one is from Sa.',
      'ਹਰ ਨਿਸ਼ਾਨ ਅਤੇ ਉਸਦੇ ਅਰਥ ਦੀ ਲਿਸਟ। ਉਸ ਤੋਂ ਬਾਅਦ ਬਾਰਾਂ ਸੁਰ, ਅਤੇ ਹਰ ਇੱਕ ਸਾ ਤੋਂ ਕਿੰਨੀ ਦੂਰ ਹੈ।',
      'हर निशान और उसके अर्थ की लिस्ट। उसके बाद बारह सुर, और हर एक सा से कितनी दूर है।'), { at: 'middle' }),
  ]),

  guide('harmonium/glossary', w('Words', 'ਸ਼ਬਦਾਵਲੀ', 'शब्दावली'), 'chatbubble-ellipses', w(
    'Music words explained in simple language. Open it whenever a word is new to you.',
    'ਸੰਗੀਤ ਦੇ ਸ਼ਬਦ ਸੌਖੀ ਬੋਲੀ ਵਿੱਚ। ਕੋਈ ਸ਼ਬਦ ਨਵਾਂ ਲੱਗੇ ਤਾਂ ਇਹ ਖੋਲ੍ਹੋ।',
    'संगीत के शब्द आसान भाषा में। कोई शब्द नया लगे तो इसे खोलें।'), [
    s(w('Find a word', 'ਸ਼ਬਦ ਲੱਭੋ', 'शब्द ढूँढें'), { k: 'rows', items: ['Bellows', 'Drone', 'Alankars'], right: 'none', icon: 'chatbubble-ellipses' }, w(
      'Slide down the list. The words stand in the order you meet them in the lessons, each with its meaning.',
      'ਲਿਸਟ ਹੇਠਾਂ ਸਰਕਾਓ। ਸ਼ਬਦ ਉਸੇ ਤਰਤੀਬ ਵਿੱਚ ਹਨ ਜਿਵੇਂ ਲੈਸਨਾਂ ਵਿੱਚ ਆਉਂਦੇ ਹਨ, ਹਰ ਇੱਕ ਅਰਥ ਨਾਲ।',
      'लिस्ट नीचे सरकाएँ। शब्द उसी क्रम में हैं जैसे पाठों में आते हैं, हर एक अर्थ के साथ।'), { at: 'middle' }),
    s('The seven notes', { k: 'pills', items: [SA, RE, GA], pick: 0 }, w(
      'At the end are the seven notes, in English and in Gurmukhi letters.',
      'ਅੰਤ ਵਿੱਚ ਸੱਤ ਸੁਰ ਹਨ, ਅੰਗਰੇਜ਼ੀ ਅਤੇ ਗੁਰਮੁਖੀ ਅੱਖਰਾਂ ਵਿੱਚ।',
      'अंत में सात सुर हैं, अंग्रेज़ी और गुरमुखी अक्षरों में।'), { at: 'end' }),
  ]),

  guide('harmonium/drone', 'Drone and practice', 'tanpura', w(
    'A steady Sa to sing or play with, patterns to follow, and a check of your note.',
    'ਗਾਉਣ ਜਾਂ ਵਜਾਉਣ ਲਈ ਟਿਕਿਆ ਹੋਇਆ ਸਾ, ਨਾਲ ਚੱਲਣ ਲਈ ਪੈਟਰਨ, ਅਤੇ ਤੁਹਾਡੇ ਸੁਰ ਦੀ ਜਾਂਚ।',
    'गाने या बजाने के लिए टिका हुआ सा, साथ चलने के लिए पैटर्न, और आपके सुर की जाँच।'), [
    s('Start the drone', { k: 'button', icon: 'play', icon2: 'stop' }, w(
      'The drone goes on sounding until you press the same button again to stop it.',
      'ਡਰੋਨ ਚੱਲਦਾ ਰਹਿੰਦਾ ਹੈ, ਜਦ ਤੱਕ ਤੁਸੀਂ ਉਹੀ ਬਟਨ ਦੁਬਾਰਾ ਦਬਾ ਕੇ ਬੰਦ ਨਹੀਂ ਕਰਦੇ।',
      'ड्रोन चलता रहता है, जब तक आप वही बटन दोबारा दबाकर बंद नहीं करते।'), { at: 'top', on: ['harm_drone'] }),
    { ...saPicker, on: ['harm_drone'] },
    s('Sound', { k: 'dropdown', label: 'Sound', items: ['Tanpura-style', 'Harmonium'] }, w(
      'Choose a sound like a tanpura or like a harmonium. The boxes beside it choose the first string and how fast it is played.',
      'ਤਾਨਪੁਰੇ ਜਾਂ ਹਾਰਮੋਨੀਅਮ ਵਰਗੀ ਆਵਾਜ਼ ਚੁਣੋ। ਨਾਲ ਦੇ ਡੱਬੇ ਪਹਿਲੀ ਤਾਰ ਅਤੇ ਸਪੀਡ ਚੁਣਦੇ ਹਨ।',
      'तानपुरे या हारमोनियम जैसी आवाज़ चुनें। पास के डिब्बे पहली तार और स्पीड चुनते हैं।'), { at: 'top', on: ['harm_drone'] }),
    s('Drone volume', { k: 'stepper', from: '40%', to: '50%' }, w(
      'Make the drone softer or louder, so that you still hear your own voice.',
      'ਡਰੋਨ ਦੀ ਆਵਾਜ਼ ਘਟਾਓ ਜਾਂ ਵਧਾਓ, ਤਾਂ ਜੋ ਆਪਣੀ ਆਵਾਜ਼ ਵੀ ਸੁਣਦੀ ਰਹੇ।',
      'ड्रोन की आवाज़ कम या ज़्यादा करें, ताकि अपनी आवाज़ भी सुनाई देती रहे।'), { at: 'top', on: ['harm_drone'] }),
    s('Pattern', { k: 'dropdown', label: 'Pattern', items: ['Three notes', w('Another pattern', 'ਇੱਕ ਹੋਰ ਪੈਟਰਨ', 'एक और पैटर्न')] }, w(
      'Choose a pattern of notes and whether it goes up, down or both. Plus and minus set how fast it is.',
      'ਸੁਰਾਂ ਦਾ ਪੈਟਰਨ ਚੁਣੋ, ਅਤੇ ਇਹ ਉੱਪਰ ਜਾਵੇ, ਹੇਠਾਂ ਜਾਂ ਦੋਵੇਂ। ਪਲੱਸ-ਮਾਈਨਸ ਸਪੀਡ ਬਦਲਦੇ ਹਨ।',
      'सुरों का पैटर्न चुनें, और वह ऊपर जाए, नीचे या दोनों। प्लस-माइनस स्पीड बदलते हैं।'), { at: 'middle', on: ['harm_drone'] }),
    s('Play the pattern', { k: 'button', icon: 'play', icon2: 'stop' }, w(
      'The harmonium plays it and you sing along. Turn on Repeat to hear it again and again.',
      'ਹਾਰਮੋਨੀਅਮ ਇਸਨੂੰ ਵਜਾਉਂਦਾ ਹੈ ਅਤੇ ਤੁਸੀਂ ਨਾਲ ਗਾਓ। ਵਾਰ-ਵਾਰ ਸੁਣਨ ਲਈ “ਦੁਹਰਾਓ” ਚਾਲੂ ਕਰੋ।',
      'हारमोनियम इसे बजाता है और आप साथ गाएँ। बार-बार सुनने के लिए “दोहराएँ” चालू करें।'), { at: 'middle', on: ['harm_drone'] }),
    s('Check my note', { k: 'pills', items: [SA, RE, GA, w('Ma', 'ਮਾ', 'मा'), w('Pa', 'ਪਾ', 'पा')], pick: 2 }, w(
      'Press the note you want to sing. Stop the drone and the pattern first, so the phone hears only you.',
      'ਜਿਹੜਾ ਸੁਰ ਗਾਉਣਾ ਹੈ ਉਹ ਦਬਾਓ। ਪਹਿਲਾਂ ਡਰੋਨ ਅਤੇ ਪੈਟਰਨ ਬੰਦ ਕਰੋ, ਤਾਂ ਜੋ ਫ਼ੋਨ ਸਿਰਫ਼ ਤੁਹਾਨੂੰ ਸੁਣੇ।',
      'जो सुर गाना है वह दबाएँ। पहले ड्रोन और पैटर्न बंद करें, ताकि फ़ोन सिर्फ़ आपको सुने।'), { at: 'end', on: ['harm_drone'] }),
    s('Listen to me', { k: 'record' }, w(
      'Then press this and sing. The app tells you if the note is right, too low or too high. Nothing is recorded.',
      'ਫਿਰ ਇਹ ਦਬਾ ਕੇ ਗਾਓ। ਐਪ ਦੱਸਦੀ ਹੈ ਕਿ ਸੁਰ ਠੀਕ ਹੈ, ਨੀਵਾਂ ਹੈ ਜਾਂ ਉੱਚਾ। ਕੁਝ ਰਿਕਾਰਡ ਨਹੀਂ ਹੁੰਦਾ।',
      'फिर यह दबाकर गाएँ। ऐप बताता है कि सुर ठीक है, नीचा है या ऊँचा। कुछ रिकॉर्ड नहीं होता।'), { at: 'end', on: ['harm_drone'] }),
  ]),

  guide('harmonium/game', 'Falling notes', 'game-controller', w(
    'A game for people who know the keys a little. Press each key as its note comes down to it.',
    'ਉਨ੍ਹਾਂ ਲਈ ਖੇਡ ਜਿਨ੍ਹਾਂ ਨੂੰ ਕੁੰਜੀਆਂ ਥੋੜ੍ਹੀਆਂ ਆਉਂਦੀਆਂ ਹਨ। ਸੁਰ ਡਿੱਗ ਕੇ ਕੁੰਜੀ ’ਤੇ ਆਵੇ ਤਾਂ ਉਹ ਦਬਾਓ।',
    'उनके लिए खेल जिन्हें कुंजियाँ थोड़ी आती हैं। सुर गिरकर कुंजी पर आए तो उसे दबाएँ।'), [
    s('Speed', { k: 'pills', items: ['0.25x', '0.5x', '0.75x', '1x'], pick: 1 }, w(
      'Choose the speed first. A small number is slower, and 1x is the piece’s own pace.',
      'ਪਹਿਲਾਂ ਸਪੀਡ ਚੁਣੋ। ਛੋਟਾ ਨੰਬਰ ਹੌਲੀ ਹੈ, ਅਤੇ 1x ਧੁਨ ਦੀ ਆਪਣੀ ਸਪੀਡ ਹੈ।',
      'पहले स्पीड चुनें। छोटा नंबर धीमा है, और 1x धुन की अपनी स्पीड है।'), { at: 'top', on: ['harm_game'] }),
    s('Alankar patterns', { k: 'rows', items: [ALANKAR, w('Alankar 2', 'ਅਲੰਕਾਰ 2', 'अलंकार 2')], right: 'play' }, w(
      'Press a pattern to play it. Your best score for that speed stands under its name.',
      'ਖੇਡਣ ਲਈ ਅਲੰਕਾਰ ਦਬਾਓ। ਉਸ ਸਪੀਡ ਦੇ ਸਭ ਤੋਂ ਵਧੀਆ ਅੰਕ ਨਾਂ ਦੇ ਹੇਠਾਂ ਹੁੰਦੇ ਹਨ।',
      'खेलने के लिए अलंकार दबाएँ। उस स्पीड के सबसे अच्छे अंक नाम के नीचे होते हैं।'), { at: 'middle', on: ['harm_game'] }),
    s('Shabads', { k: 'rows', items: [w('The whole shabad', 'ਪੂਰਾ ਸ਼ਬਦ', 'पूरा शबद'), w('Line 1', 'ਤੁਕ 1', 'लाइन 1')], right: 'play', pick: 1 }, w(
      'Play a whole shabad or one line of it. There is no score until a teacher has checked its notes.',
      'ਪੂਰਾ ਸ਼ਬਦ ਜਾਂ ਉਸਦੀ ਇੱਕ ਪੰਗਤੀ ਵਜਾਓ। ਜਦ ਤੱਕ ਉਸਤਾਦ ਸੁਰ ਨਹੀਂ ਜਾਂਚਦੇ, ਅੰਕ ਨਹੀਂ ਮਿਲਦੇ।',
      'पूरा शबद या उसकी एक लाइन बजाएँ। जब तक उस्ताद सुर नहीं जाँचते, अंक नहीं मिलते।'), { at: 'end', on: ['harm_game', 'harmonium_shabads'] }),
    { ...sideways, on: ['harm_game'] },
    s('Start', { k: 'button', icon: 'play', then: w('The notes begin to fall', 'ਸੁਰ ਡਿੱਗਣ ਲੱਗਦੇ ਹਨ', 'सुर गिरने लगते हैं') }, w(
      'The game waits for you. You can change the speed there too, then press Start.',
      'ਖੇਡ ਤੁਹਾਡੀ ਉਡੀਕ ਕਰਦੀ ਹੈ। ਉੱਥੇ ਵੀ ਸਪੀਡ ਬਦਲ ਸਕਦੇ ਹੋ, ਫਿਰ “ਸ਼ੁਰੂ ਕਰੋ” ਦਬਾਓ।',
      'खेल आपका इंतज़ार करता है। वहाँ भी स्पीड बदल सकते हैं, फिर “शुरू करें” दबाएँ।'), { at: 'middle', on: ['harm_game'] }),
    s(w('Press as the note lands', 'ਸੁਰ ਡਿੱਗੇ ਤਾਂ ਦਬਾਓ', 'सुर गिरे तो दबाएँ'), { k: 'keys', press: [2, 4, 5] }, w(
      'Press the key just when its note touches it. “Stop” at the top ends the round at any time.',
      'ਸੁਰ ਕੁੰਜੀ ਨੂੰ ਛੂਹੇ, ਉਸੇ ਵੇਲੇ ਉਹ ਦਬਾਓ। ਉੱਪਰ “ਰੋਕੋ” ਕਦੇ ਵੀ ਰਾਊਂਡ ਖ਼ਤਮ ਕਰ ਦਿੰਦਾ ਹੈ।',
      'सुर कुंजी को छुए, उसी समय उसे दबाएँ। ऊपर “रोकें” कभी भी राउंड ख़त्म कर देता है।'), { at: 'foot', on: ['harm_game'] }),
    s(w('Your score', 'ਤੁਹਾਡੇ ਅੰਕ', 'आपके अंक'), { k: 'rows', items: ['Accuracy', 'Notes hit', 'Early or late'], right: 'none', icon: 'stats-chart' }, w(
      'At the end see how many notes you hit in time. Play again, or try the speed the app suggests.',
      'ਅੰਤ ਵਿੱਚ ਵੇਖੋ ਕਿ ਕਿੰਨੇ ਸੁਰ ਸਮੇਂ ਸਿਰ ਲੱਗੇ। ਫਿਰ ਖੇਡੋ, ਜਾਂ ਐਪ ਦੀ ਦੱਸੀ ਸਪੀਡ ਅਜ਼ਮਾਓ।',
      'अंत में देखें कि कितने सुर समय पर लगे। फिर खेलें, या ऐप की बताई स्पीड आज़माएँ।'), { at: 'middle', on: ['harm_game'] }),
  ]),

  guide('harmonium/tutor', 'Harmonium tutor', 'school', w(
    'Fifteen levels that make your fingers sure. The next key always glows.',
    'ਪੰਦਰਾਂ ਲੈਵਲ ਜੋ ਉਂਗਲਾਂ ਨੂੰ ਪੱਕਾ ਕਰਦੇ ਹਨ। ਅਗਲੀ ਕੁੰਜੀ ਹਮੇਸ਼ਾ ਚਮਕਦੀ ਹੈ।',
    'पंद्रह लेवल जो उँगलियों को पक्का करते हैं। अगली कुंजी हमेशा चमकती है।'), [
    s('Your teacher guide', { k: 'button', icon: 'arrow-forward', label: w('Start level 1', 'ਲੈਵਲ 1 ਸ਼ੁਰੂ ਕਰੋ', 'लेवल 1 शुरू करें') }, w(
      'The card at the top tells you what to practise next. Its gold button opens exactly that.',
      'ਉੱਪਰਲਾ ਕਾਰਡ ਦੱਸਦਾ ਹੈ ਕਿ ਅੱਗੇ ਕਿਸ ਦਾ ਅਭਿਆਸ ਕਰਨਾ ਹੈ। ਉਸਦਾ ਸੁਨਹਿਰੀ ਬਟਨ ਉਹੀ ਖੋਲ੍ਹਦਾ ਹੈ।',
      'ऊपर का कार्ड बताता है कि आगे किसका अभ्यास करना है। उसका सुनहरा बटन वही खोलता है।'), { at: 'top', on: ['harm_tutor', 'harm_teacher'] }),
    s('Why, and how to practise', { k: 'rows', items: ['Why, and how to practise'], icon: 'bulb', right: 'chevron-down' }, w(
      'Press it to read why this comes next, and a few tips for practising it.',
      'ਇਹ ਅੱਗੇ ਕਿਉਂ ਆਉਂਦਾ ਹੈ, ਅਤੇ ਅਭਿਆਸ ਦੇ ਕੁਝ ਸੁਝਾਅ ਪੜ੍ਹਨ ਲਈ ਦਬਾਓ।',
      'यह आगे क्यों आता है, और अभ्यास के कुछ सुझाव पढ़ने के लिए दबाएँ।'), { at: 'top', on: ['harm_tutor', 'harm_teacher'] }),
    s('Practise my weak notes', { k: 'button', icon: 'barbell', tone: 'ghost' }, w(
      'Comes when you have missed some notes. It gives them to you again until you play them right.',
      'ਕੁਝ ਸੁਰ ਖੁੰਝਣ ’ਤੇ ਇਹ ਦਿਸਦਾ ਹੈ। ਉਹੀ ਸੁਰ ਫਿਰ ਦਿੰਦਾ ਹੈ, ਜਦ ਤੱਕ ਠੀਕ ਨਾ ਵੱਜਣ।',
      'कुछ सुर छूटने पर यह दिखता है। वही सुर फिर देता है, जब तक ठीक न बजें।'), { at: 'top', on: ['harm_tutor'] }),
    s('Levels', { k: 'rows', items: [w('Your first note: Sa', 'ਤੁਹਾਡਾ ਪਹਿਲਾ ਸੁਰ: ਸਾ', 'आपका पहला सुर: सा'), w('Sa and Re', 'ਸਾ ਅਤੇ ਰੇ', 'सा और रे'), w('Ga joins', 'ਗਾ ਜੁੜਦਾ ਹੈ', 'ग जुड़ता है')], numbers: true }, w(
      'Press an open level to play it. The next opens when you pass, and you may play passed ones again.',
      'ਖੁੱਲ੍ਹਾ ਲੈਵਲ ਦਬਾ ਕੇ ਵਜਾਓ। ਪਾਸ ਹੋਣ ’ਤੇ ਅਗਲਾ ਖੁੱਲ੍ਹਦਾ ਹੈ, ਅਤੇ ਪਾਸ ਕੀਤੇ ਫਿਰ ਵੀ ਵਜਾ ਸਕਦੇ ਹੋ।',
      'खुला लेवल दबाकर बजाएँ। पास होने पर अगला खुलता है, और पास किए हुए फिर भी बजा सकते हैं।'), { at: 'middle', on: ['harm_tutor'] }),
    ...TUTOR_PLAY.map((x) => ({ ...x, on: ['harm_tutor'] })),
    s('Clear my tutor progress', { k: 'button', tone: 'ghost', icon: 'trash' }, w(
      'At the very end. It closes every level except the first and clears your marks, after asking you.',
      'ਸਭ ਤੋਂ ਅੰਤ ਵਿੱਚ। ਪੁੱਛਣ ਤੋਂ ਬਾਅਦ ਇਹ ਪਹਿਲੇ ਨੂੰ ਛੱਡ ਕੇ ਸਾਰੇ ਲੈਵਲ ਬੰਦ ਕਰਦਾ ਅਤੇ ਅੰਕ ਮਿਟਾਉਂਦਾ ਹੈ।',
      'सबसे अंत में। पूछने के बाद यह पहले को छोड़कर सारे लेवल बंद करता और अंक मिटाता है।'), { at: 'end', on: ['harm_tutor'] }),
  ]),

  guide('harmonium/tutor-play', w('A tutor level', 'ਟਿਊਟਰ ਦਾ ਲੈਵਲ', 'टीचर का लेवल'), 'school', w(
    'One level of the tutor. Press the keys that glow, calmly and evenly.',
    'ਟਿਊਟਰ ਦਾ ਇੱਕ ਲੈਵਲ। ਜਿਹੜੀਆਂ ਕੁੰਜੀਆਂ ਚਮਕਣ, ਉਹ ਆਰਾਮ ਨਾਲ, ਇੱਕੋ ਜਿਹੀ ਸਪੀਡ ’ਤੇ ਦਬਾਓ।',
    'टीचर का एक लेवल। जो कुंजियाँ चमकें, उन्हें आराम से, एक जैसी स्पीड पर दबाएँ।'), [
    ...TUTOR_PLAY.map((x) => ({ ...x, on: ['harm_tutor'] })),
    s('Stop and start again', { k: 'button', icon: 'stop', tone: 'ghost' }, w(
      'While you play, this takes you back to the start of the level. “Back to the levels” shows the whole list.',
      'ਵਜਾਉਂਦੇ ਸਮੇਂ ਇਹ ਤੁਹਾਨੂੰ ਲੈਵਲ ਦੇ ਸ਼ੁਰੂ ਵਿੱਚ ਲੈ ਜਾਂਦਾ ਹੈ। “ਪੱਧਰਾਂ ਵੱਲ ਵਾਪਸ” ਪੂਰੀ ਲਿਸਟ ਵਿਖਾਉਂਦਾ ਹੈ।',
      'बजाते समय यह आपको लेवल की शुरुआत में ले जाता है। “स्तरों पर वापस” पूरी लिस्ट दिखाता है।'), { at: 'foot', on: ['harm_tutor'] }),
  ]),

  guide('harmonium/days', w('30-day course', '30 ਦਿਨਾਂ ਦਾ ਕੋਰਸ', '30 दिन का कोर्स'), 'calendar', w(
    'One short harmonium lesson a day for thirty days.',
    'ਤੀਹ ਦਿਨਾਂ ਲਈ ਰੋਜ਼ ਹਾਰਮੋਨੀਅਮ ਦਾ ਇੱਕ ਛੋਟਾ ਪਾਠ।',
    'तीस दिनों तक रोज़ हारमोनियम का एक छोटा पाठ।'), [
    s(w('Start day 1', 'ਦਿਨ 1 ਸ਼ੁਰੂ ਕਰੋ', 'दिन 1 शुरू करें'), { k: 'button', icon: 'arrow-forward' }, w(
      'The gold button opens today’s lesson. The bar above it shows how many of the 30 days are done.',
      'ਸੁਨਹਿਰੀ ਬਟਨ ਅੱਜ ਦਾ ਪਾਠ ਖੋਲ੍ਹਦਾ ਹੈ। ਉੱਪਰਲੀ ਪੱਟੀ ਦੱਸਦੀ ਹੈ ਕਿ 30 ਵਿੱਚੋਂ ਕਿੰਨੇ ਦਿਨ ਹੋ ਗਏ।',
      'सुनहरा बटन आज का पाठ खोलता है। ऊपर की पट्टी बताती है कि 30 में से कितने दिन हो गए।'), { at: 'top', on: ['harm_course'] }),
    s(w('The days', 'ਸਾਰੇ ਦਿਨ', 'सारे दिन'), { k: 'rows', items: [w('Day 1', 'ਦਿਨ 1', 'दिन 1'), w('Day 2', 'ਦਿਨ 2', 'दिन 2'), w('Day 3', 'ਦਿਨ 3', 'दिन 3')], numbers: true }, w(
      'Press a part to see its days, and a day to open it. Each day opens when the one before it is finished.',
      'ਭਾਗ ਦਬਾ ਕੇ ਉਸਦੇ ਦਿਨ ਵੇਖੋ, ਅਤੇ ਦਿਨ ਦਬਾ ਕੇ ਖੋਲ੍ਹੋ। ਹਰ ਦਿਨ ਪਿਛਲਾ ਪੂਰਾ ਹੋਣ ’ਤੇ ਖੁੱਲ੍ਹਦਾ ਹੈ।',
      'भाग दबाकर उसके दिन देखें, और दिन दबाकर खोलें। हर दिन पिछला पूरा होने पर खुलता है।'), { at: 'middle', on: ['harm_course'] }),
    s(w('Start the course again', 'ਕੋਰਸ ਦੁਬਾਰਾ ਸ਼ੁਰੂ ਕਰੋ', 'कोर्स दोबारा शुरू करें'), { k: 'button', icon: 'refresh', tone: 'ghost' }, w(
      'At the end, once a day is done. It clears the finished days after asking you. Your other progress stays.',
      'ਅੰਤ ਵਿੱਚ, ਇੱਕ ਦਿਨ ਪੂਰਾ ਹੋਣ ਤੋਂ ਬਾਅਦ। ਪੁੱਛ ਕੇ ਪੂਰੇ ਹੋਏ ਦਿਨ ਮਿਟਾਉਂਦਾ ਹੈ। ਬਾਕੀ ਤਰੱਕੀ ਰਹਿੰਦੀ ਹੈ।',
      'अंत में, एक दिन पूरा होने के बाद। पूछकर पूरे हुए दिन मिटाता है। बाकी प्रोग्रेस रहती है।'), { at: 'end', on: ['harm_course'] }),
  ]),

  guide('harmonium/day', w('Today’s lesson', 'ਅੱਜ ਦਾ ਪਾਠ', 'आज का पाठ'), 'today', w(
    'One day of the course: what to do, what to play, and a tip.',
    'ਕੋਰਸ ਦਾ ਇੱਕ ਦਿਨ: ਕੀ ਕਰਨਾ ਹੈ, ਕੀ ਵਜਾਉਣਾ ਹੈ, ਅਤੇ ਇੱਕ ਸੁਝਾਅ।',
    'कोर्स का एक दिन: क्या करना है, क्या बजाना है, और एक सुझाव।'), [
    s(w('Practice for this day', 'ਇਸ ਦਿਨ ਦਾ ਅਭਿਆਸ', 'इस दिन का अभ्यास'), { k: 'rows', items: [ALANKAR], icon: 'barbell', detail: w('Not played through yet', 'ਅਜੇ ਪੂਰਾ ਨਹੀਂ ਵਜਾਇਆ', 'अभी पूरा नहीं बजाया') }, w(
      'First read what to do today. Then press each piece here, play it through, and it gets a tick.',
      'ਪਹਿਲਾਂ ਪੜ੍ਹੋ ਕਿ ਅੱਜ ਕੀ ਕਰਨਾ ਹੈ। ਫਿਰ ਇੱਥੇ ਹਰ ਅਭਿਆਸ ਦਬਾ ਕੇ ਪੂਰਾ ਵਜਾਓ, ਉਸ ’ਤੇ ਸਹੀ ਦਾ ਨਿਸ਼ਾਨ ਲੱਗੇਗਾ।',
      'पहले पढ़ें कि आज क्या करना है। फिर यहाँ हर अभ्यास दबाकर पूरा बजाएँ, उस पर सही का निशान लगेगा।'), { at: 'middle', on: ['harm_course'] }),
    s(w('Open the shabad page', 'ਸ਼ਬਦ ਦਾ ਪੰਨਾ ਖੋਲ੍ਹੋ', 'शबद का पन्ना खोलें'), { k: 'rows', items: [w('Open the shabad page', 'ਸ਼ਬਦ ਦਾ ਪੰਨਾ ਖੋਲ੍ਹੋ', 'शबद का पन्ना खोलें')], icon: 'musical-note' }, w(
      'In the later days you play lines of a shabad. This opens its page, to hear the ragi and read the words.',
      'ਬਾਅਦ ਵਾਲੇ ਦਿਨਾਂ ਵਿੱਚ ਤੁਸੀਂ ਸ਼ਬਦ ਦੀਆਂ ਪੰਗਤੀਆਂ ਵਜਾਉਂਦੇ ਹੋ। ਰਾਗੀ ਨੂੰ ਸੁਣਨ ਅਤੇ ਸ਼ਬਦ ਪੜ੍ਹਨ ਲਈ ਇਹ ਖੋਲ੍ਹੋ।',
      'बाद के दिनों में आप शबद की लाइनें बजाते हैं। रागी को सुनने और शबद पढ़ने के लिए यह खोलें।'), { at: 'middle', on: ['harm_course', 'harmonium_shabads'] }),
    s(w('Free play', 'ਖੁੱਲ੍ਹਾ ਵਜਾਉਣਾ', 'खुला वादन'), { k: 'button', icon: 'musical-notes', tone: 'ghost' }, w(
      'Some days have a button that opens the whole harmonium, or the drone. “Read more in Start here” explains the day’s subject.',
      'ਕੁਝ ਦਿਨਾਂ ਵਿੱਚ ਇੱਕ ਬਟਨ ਪੂਰਾ ਹਾਰਮੋਨੀਅਮ ਜਾਂ ਡਰੋਨ ਖੋਲ੍ਹਦਾ ਹੈ। “ਇੱਥੋਂ ਸ਼ੁਰੂ ਵਿੱਚ ਹੋਰ ਪੜ੍ਹੋ” ਦਿਨ ਦਾ ਟੌਪਿਕ ਸਮਝਾਉਂਦਾ ਹੈ।',
      'कुछ दिनों में एक बटन पूरा हारमोनियम या ड्रोन खोलता है। “यहाँ से शुरू में और पढ़ें” दिन का टॉपिक समझाता है।'), { at: 'middle', on: ['harm_course'] }),
    s(w('Finish day 1', 'ਦਿਨ 1 ਪੂਰਾ ਕਰੋ', 'दिन 1 पूरा करें'), { k: 'button', icon: 'checkmark', then: w('Day 2 opens', 'ਦਿਨ 2 ਖੁੱਲ੍ਹਦਾ ਹੈ', 'दिन 2 खुलता है') }, w(
      'When every piece is played, press this at the end. The next day opens, and you are back at the list of days.',
      'ਸਾਰੇ ਅਭਿਆਸ ਵਜਾਉਣ ਤੋਂ ਬਾਅਦ ਅੰਤ ਵਿੱਚ ਇਹ ਦਬਾਓ। ਅਗਲਾ ਦਿਨ ਖੁੱਲ੍ਹ ਜਾਂਦਾ ਹੈ, ਅਤੇ ਤੁਸੀਂ ਦਿਨਾਂ ਦੀ ਲਿਸਟ ’ਤੇ ਵਾਪਸ ਆਉਂਦੇ ਹੋ।',
      'सारे अभ्यास बजाने के बाद अंत में यह दबाएँ। अगला दिन खुल जाता है, और आप दिनों की लिस्ट पर वापस आते हैं।'), { at: 'end', on: ['harm_course'] }),
  ]),

  guide('harmonium/missed', 'Practice what I missed', 'barbell', w(
    'Notes that needed a hint are saved here. Play each one right and it leaves the list.',
    'ਜਿਨ੍ਹਾਂ ਸੁਰਾਂ ਵਿੱਚ ਮਦਦ ਚਾਹੀਦੀ ਸੀ, ਉਹ ਇੱਥੇ ਹਨ। ਹਰ ਇੱਕ ਸਹੀ ਵਜਾਓ, ਉਹ ਲਿਸਟ ਵਿੱਚੋਂ ਨਿਕਲ ਜਾਵੇਗਾ।',
    'जिन सुरों में मदद चाहिए थी, वे यहाँ हैं। हर एक सही बजाएँ, वह लिस्ट से निकल जाएगा।'), [
    s('Practise these notes', { k: 'button', icon: 'barbell', then: w('The first key glows', 'ਪਹਿਲੀ ਕੁੰਜੀ ਚਮਕਦੀ ਹੈ', 'पहली कुंजी चमकती है') }, w(
      'Above the keys. The notes come one by one; press the key that glows.',
      'ਕੁੰਜੀਆਂ ਦੇ ਉੱਪਰ। ਸੁਰ ਇੱਕ-ਇੱਕ ਕਰਕੇ ਆਉਂਦੇ ਹਨ; ਚਮਕਦੀ ਕੁੰਜੀ ਦਬਾਓ।',
      'कुंजियों के ऊपर। सुर एक-एक करके आते हैं; चमकती कुंजी दबाएँ।'), { at: 'foot' }),
    sideways,
    s('Hear it', { k: 'button', icon: 'volume-high', tone: 'ghost' }, w(
      'Plays the note slowly before you press it. If you miss it, “Show me” comes to help. Stop takes you back to the list.',
      'ਦਬਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਸੁਰ ਹੌਲੀ ਵਜਾ ਕੇ ਸੁਣਾਉਂਦਾ ਹੈ। ਗਲਤੀ ਹੋਵੇ ਤਾਂ “ਮੈਨੂੰ ਵਿਖਾਓ” ਮਦਦ ਕਰਦਾ ਹੈ। “ਰੋਕੋ” ਲਿਸਟ ’ਤੇ ਵਾਪਸ ਲੈ ਜਾਂਦਾ ਹੈ।',
      'दबाने से पहले सुर धीरे बजाकर सुनाता है। ग़लती हो तो “मुझे दिखाएँ” मदद करता है। “रोकें” लिस्ट पर वापस ले जाता है।'), { at: 'middle' }),
    listenToMe,
    s('Steps to try again', { k: 'rows', items: ['The seven notes', 'Komal and tivra'], icon: 'footsteps' }, w(
      'Lessons where some notes went wrong. Press one to do it again; without a slip, it leaves the list.',
      'ਉਹ ਲੈਸਨ ਜਿਨ੍ਹਾਂ ਵਿੱਚ ਕੁਝ ਸੁਰ ਗਲਤ ਹੋਏ। ਫਿਰ ਕਰਨ ਲਈ ਦਬਾਓ; ਬਿਨਾਂ ਗਲਤੀ ਹੋਵੇ ਤਾਂ ਲਿਸਟ ਵਿੱਚੋਂ ਨਿਕਲ ਜਾਂਦਾ ਹੈ।',
      'वे पाठ जिनमें कुछ सुर ग़लत हुए। फिर करने के लिए दबाएँ; बिना ग़लती हो तो लिस्ट से निकल जाता है।'), { at: 'end' }),
    s('Clear this list', { k: 'button', tone: 'ghost', icon: 'trash' }, w(
      'Empties the list after asking you. What you have done in the lessons stays.',
      'ਪੁੱਛਣ ਤੋਂ ਬਾਅਦ ਲਿਸਟ ਖਾਲੀ ਕਰਦਾ ਹੈ। ਲੈਸਨਾਂ ਵਿੱਚ ਜੋ ਕੀਤਾ ਉਹ ਰਹਿੰਦਾ ਹੈ।',
      'पूछने के बाद लिस्ट ख़ाली करता है। पाठों में जो किया वह रहता है।'), { at: 'end' }),
  ]),
];
