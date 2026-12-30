// Plainer words for Gurdwaras, Calendar and News (the ease-of-use pass of 27 Dec 2026), in Punjabi (Gurmukhi) and
// Hindi. The English sentence is the key, as in src/chrome/strings.ts. EVERY Punjabi and Hindi entry is a NEW DRAFT and has
// NOT been read by a native speaker (docs/NATIVE-READER-LIST.md). Labels and sentences only: no Gurbani, no person's name.
import type { DraftGroup } from '../shellStrings.ts';

export const PLACES_GROUPS: DraftGroup[] = [
  {
    where: 'app/gurdwaras.tsx', text: {
      'Gurdwaras near me': { pa: 'ਮੇਰੇ ਨੇੜੇ ਦੇ ਗੁਰਦੁਆਰੇ', hi: 'मेरे पास के गुरुद्वारे' },
      'Or type a city or town': { pa: 'ਜਾਂ ਸ਼ਹਿਰ ਜਾਂ ਕਸਬੇ ਦਾ ਨਾਂ ਲਿਖੋ', hi: 'या शहर या कस्बे का नाम लिखें' },
      'Your phone will ask you next. About where you are (within 1 km) is used only to find Gurdwaras near you. It is not saved.': { pa: 'ਹੁਣ ਤੁਹਾਡਾ ਫ਼ੋਨ ਤੁਹਾਨੂੰ ਪੁੱਛੇਗਾ। ਤੁਸੀਂ ਲਗਭਗ ਕਿੱਥੇ ਹੋ (1 ਕਿਲੋਮੀਟਰ ਤੱਕ), ਇਹ ਸਿਰਫ਼ ਨੇੜੇ ਦੇ ਗੁਰਦੁਆਰੇ ਲੱਭਣ ਲਈ ਵਰਤਿਆ ਜਾਂਦਾ ਹੈ। ਇਹ ਸੰਭਾਲਿਆ ਨਹੀਂ ਜਾਂਦਾ।', hi: 'अब आपका फ़ोन आपसे पूछेगा। आप लगभग कहाँ हैं (1 किलोमीटर तक), यह सिर्फ़ पास के गुरुद्वारे खोजने के काम आता है। इसे रखा नहीं जाता।' },
      'How your location is used': { pa: 'ਤੁਹਾਡੀ ਥਾਂ ਕਿਵੇਂ ਵਰਤੀ ਜਾਂਦੀ ਹੈ', hi: 'आपकी जगह का इस्तेमाल कैसे होता है' },
      'To allow location later: press the sign beside the address at the top of your browser, and allow Location for this website.': { pa: 'ਬਾਅਦ ਵਿੱਚ ਇਜਾਜ਼ਤ ਦੇਣ ਲਈ: ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ ਉੱਪਰ ਪਤੇ ਦੇ ਕੋਲ ਵਾਲਾ ਨਿਸ਼ਾਨ ਦਬਾਓ, ਅਤੇ ਇਸ ਵੈੱਬਸਾਈਟ ਲਈ ਲੋਕੇਸ਼ਨ ਦੀ ਇਜਾਜ਼ਤ ਦਿਓ।', hi: 'बाद में अनुमति देने के लिए: ब्राउज़र में ऊपर पते के पास वाला निशान दबाएँ, और इस वेबसाइट के लिए लोकेशन की अनुमति दें।' },
      'More Gurdwaras': { pa: 'ਹੋਰ ਗੁਰਦੁਆਰੇ', hi: 'और गुरुद्वारे' },
      'Nearest {n} Gurdwaras': { pa: 'ਸਭ ਤੋਂ ਨੇੜੇ ਦੇ {n} ਗੁਰਦੁਆਰੇ', hi: 'सबसे पास के {n} गुरुद्वारे' },
      'Show {n} more': { pa: '{n} ਹੋਰ ਦਿਖਾਓ', hi: '{n} और दिखाएँ' },
      'No Gurdwaras were found in your last search.': { pa: 'ਤੁਹਾਡੀ ਪਿਛਲੀ ਖੋਜ ਵਿੱਚ ਕੋਈ ਗੁਰਦੁਆਰਾ ਨਹੀਂ ਮਿਲਿਆ।', hi: 'आपकी पिछली खोज में कोई गुरुद्वारा नहीं मिला।' },
      'No Gurdwaras found within {km} km of {label}.': { pa: '{label} ਤੋਂ {km} ਕਿਲੋਮੀਟਰ ਦੇ ਅੰਦਰ ਕੋਈ ਗੁਰਦੁਆਰਾ ਨਹੀਂ ਮਿਲਿਆ।', hi: '{label} से {km} किलोमीटर के अंदर कोई गुरुद्वारा नहीं मिला।' },
      'Looking on the map. The first search of a place takes a little longer…': { pa: 'ਨਕਸ਼ੇ ਉੱਤੇ ਲੱਭ ਰਹੇ ਹਾਂ। ਕਿਸੇ ਥਾਂ ਦੀ ਪਹਿਲੀ ਖੋਜ ਨੂੰ ਥੋੜ੍ਹਾ ਵੱਧ ਸਮਾਂ ਲੱਗਦਾ ਹੈ…', hi: 'नक्शे पर खोज रहे हैं। किसी जगह की पहली खोज में थोड़ा ज़्यादा समय लगता है…' },
      'Still looking, in another way…': { pa: 'ਹਾਲੇ ਲੱਭ ਰਹੇ ਹਾਂ, ਦੂਜੇ ਤਰੀਕੇ ਨਾਲ…', hi: 'अभी खोज रहे हैं, दूसरे तरीके से…' },
      'The map is busy right now. Please try again in a minute.': { pa: 'ਇਸ ਵੇਲੇ ਨਕਸ਼ਾ ਰੁੱਝਿਆ ਹੋਇਆ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਇੱਕ ਮਿੰਟ ਬਾਅਦ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।', hi: 'इस समय नक्शा व्यस्त है। कृपया एक मिनट बाद फिर से कोशिश करें।' },
      'The map took too long to answer. Please try again, or choose a smaller distance.': { pa: 'ਨਕਸ਼ੇ ਨੇ ਜਵਾਬ ਦੇਣ ਵਿੱਚ ਬਹੁਤ ਸਮਾਂ ਲਾ ਦਿੱਤਾ। ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ, ਜਾਂ ਘੱਟ ਦੂਰੀ ਚੁਣੋ।', hi: 'नक्शे ने जवाब देने में बहुत समय लिया। फिर से कोशिश करें, या कम दूरी चुनें।' },
    },
  },
  {
    where: 'src/gurdwaras/PlaceCard.tsx', text: {
      'Less': { pa: 'ਘੱਟ', hi: 'कम' },
      'Show more about {name}': { pa: '{name} ਬਾਰੇ ਹੋਰ ਦਿਖਾਓ', hi: '{name} के बारे में और दिखाएँ' },
      'Show less about {name}': { pa: '{name} ਬਾਰੇ ਘੱਟ ਦਿਖਾਓ', hi: '{name} के बारे में कम दिखाएँ' },
      'Kept in My Gurdwaras': { pa: 'ਮੇਰੇ ਗੁਰਦੁਆਰੇ ਵਿੱਚ ਰੱਖਿਆ ਹੈ', hi: 'मेरे गुरुद्वारे में रखा है' },
      'Please check the timings with the Gurdwara.': { pa: 'ਕਿਰਪਾ ਕਰਕੇ ਸਮਾਂ ਗੁਰਦੁਆਰੇ ਤੋਂ ਪੁੱਛ ਲਵੋ।', hi: 'कृपया समय गुरुद्वारे से पूछ लें।' },
      'Take away the visit to {name} on {date}?': { pa: 'ਕੀ {date} ਨੂੰ {name} ਜਾਣ ਦਾ ਨਿਸ਼ਾਨ ਹਟਾਉਣਾ ਹੈ?', hi: 'क्या {date} को {name} जाने का निशान हटाना है?' },
    },
  },
  {
    where: 'app/my-gurdwaras.tsx', text: {
      'The Gurdwaras you follow or have visited. The list is kept on this phone and opens without the internet too.': { pa: 'ਉਹ ਗੁਰਦੁਆਰੇ ਜੋ ਤੁਸੀਂ ਫਾਲੋ ਕਰਦੇ ਹੋ ਜਾਂ ਜਿੱਥੇ ਤੁਸੀਂ ਗਏ ਹੋ। ਇਹ ਸੂਚੀ ਇਸ ਫ਼ੋਨ ਉੱਤੇ ਰਹਿੰਦੀ ਹੈ ਅਤੇ ਇੰਟਰਨੈੱਟ ਤੋਂ ਬਿਨਾਂ ਵੀ ਖੁੱਲ੍ਹਦੀ ਹੈ।', hi: 'वे गुरुद्वारे जिन्हें आप फ़ॉलो करते हैं या जहाँ आप गए हैं। यह सूची इसी फ़ोन पर रहती है और इंटरनेट के बिना भी खुलती है।' },
      'Nothing here yet. Find a Gurdwara, press More on it, then Follow or Mark visited.': { pa: 'ਅਜੇ ਇੱਥੇ ਕੁਝ ਨਹੀਂ। ਕੋਈ ਗੁਰਦੁਆਰਾ ਲੱਭੋ, ਉਸ ਉੱਤੇ ਹੋਰ ਦਬਾਓ, ਫਿਰ ਫਾਲੋ ਕਰੋ ਜਾਂ ਗਏ ਹੋਏ ਦਾ ਨਿਸ਼ਾਨ ਲਾਓ।', hi: 'अभी यहाँ कुछ नहीं है। कोई गुरुद्वारा खोजें, उस पर और दबाएँ, फिर फ़ॉलो करें या गए होने का निशान लगाएँ।' },
      'Take {name} off this list?': { pa: 'ਕੀ {name} ਨੂੰ ਇਸ ਸੂਚੀ ਵਿੱਚੋਂ ਹਟਾਉਣਾ ਹੈ?', hi: 'क्या {name} को इस सूची से हटाना है?' },
    },
  },
  {
    where: 'app/historic-gurdwaras.tsx', text: {
      'Gurdwaras of India and Pakistan linked with the Gurus and Sikh history. Tap one to read about it and see the way there.': { pa: 'ਭਾਰਤ ਅਤੇ ਪਾਕਿਸਤਾਨ ਦੇ ਗੁਰਦੁਆਰੇ ਜੋ ਗੁਰੂ ਸਾਹਿਬਾਨ ਅਤੇ ਸਿੱਖ ਇਤਿਹਾਸ ਨਾਲ ਜੁੜੇ ਹਨ। ਕਿਸੇ ਇੱਕ ਨੂੰ ਦਬਾ ਕੇ ਉਸ ਬਾਰੇ ਪੜ੍ਹੋ ਅਤੇ ਰਸਤਾ ਵੇਖੋ।', hi: 'भारत और पाकिस्तान के गुरुद्वारे जो गुरु साहिबान और सिख इतिहास से जुड़े हैं। किसी एक को दबाकर उसके बारे में पढ़ें और रास्ता देखें।' },
    },
  },
  {
    where: 'app/gurdwara-map.tsx', text: {
      "This is Google's own map. To show it, Google receives this place, your internet (IP) address and, for directions, where you start: near where you are if you have allowed location, or what you type.": { pa: 'ਇਹ Google ਦਾ ਆਪਣਾ ਨਕਸ਼ਾ ਹੈ। ਇਸ ਨੂੰ ਦਿਖਾਉਣ ਲਈ Google ਨੂੰ ਇਹ ਥਾਂ, ਤੁਹਾਡਾ ਇੰਟਰਨੈੱਟ (IP) ਪਤਾ ਅਤੇ ਰਸਤੇ ਲਈ ਤੁਹਾਡੇ ਚੱਲਣ ਦੀ ਥਾਂ ਮਿਲਦੀ ਹੈ: ਜੇ ਤੁਸੀਂ ਲੋਕੇਸ਼ਨ ਦੀ ਇਜਾਜ਼ਤ ਦਿੱਤੀ ਹੈ ਤਾਂ ਤੁਹਾਡੇ ਨੇੜੇ ਦੀ ਥਾਂ, ਨਹੀਂ ਤਾਂ ਜੋ ਤੁਸੀਂ ਲਿਖਦੇ ਹੋ।', hi: 'यह Google का अपना नक्शा है। इसे दिखाने के लिए Google को यह जगह, आपका इंटरनेट (IP) पता और रास्ते के लिए आपके चलने की जगह मिलती है: अगर आपने लोकेशन की अनुमति दी है तो आपके पास की जगह, नहीं तो जो आप लिखते हैं।' },
      'Which map': { pa: 'ਕਿਹੜਾ ਨਕਸ਼ਾ', hi: 'कौन सा नक्शा' },
      'Change the start': { pa: 'ਚੱਲਣ ਦੀ ਥਾਂ ਬਦਲੋ', hi: 'चलने की जगह बदलें' },
      "Google's own map, inside Sangat Saathi. If it stays empty, choose OpenStreetMap.": { pa: 'Google ਦਾ ਆਪਣਾ ਨਕਸ਼ਾ, ਸੰਗਤ ਸਾਥੀ ਦੇ ਅੰਦਰ। ਜੇ ਇਹ ਖਾਲੀ ਰਹੇ ਤਾਂ OpenStreetMap ਚੁਣੋ।', hi: 'Google का अपना नक्शा, संगत साथी के अंदर। अगर यह खाली रहे तो OpenStreetMap चुनें।' },
      'Directions are on the Google map: choose it below.': { pa: 'ਰਸਤਾ Google ਦੇ ਨਕਸ਼ੇ ਉੱਤੇ ਹੈ: ਉਸ ਨੂੰ ਹੇਠਾਂ ਚੁਣੋ।', hi: 'रास्ता Google के नक्शे पर है: उसे नीचे चुनें।' },
    },
  },
  {
    where: 'app/calendar.tsx', text: {
      'By the SGPC calendar: {date}': { pa: 'SGPC ਜੰਤਰੀ ਅਨੁਸਾਰ: {date}', hi: 'SGPC जंत्री के अनुसार: {date}' },
      'Show the days that have passed ({n})': { pa: 'ਲੰਘ ਚੁੱਕੇ ਦਿਨ ਦਿਖਾਓ ({n})', hi: 'बीत चुके दिन दिखाएँ ({n})' },
      'Hide the days that have passed': { pa: 'ਲੰਘ ਚੁੱਕੇ ਦਿਨ ਲੁਕਾਓ', hi: 'बीत चुके दिन छिपाएँ' },
      'Nothing more this month.': { pa: 'ਇਸ ਮਹੀਨੇ ਹੋਰ ਕੁਝ ਨਹੀਂ।', hi: 'इस महीने और कुछ नहीं।' },
      'Coming up': { pa: 'ਅੱਗੇ ਆਉਣ ਵਾਲੇ ਦਿਨ', hi: 'आगे आने वाले दिन' },
      'About these dates': { pa: 'ਇਨ੍ਹਾਂ ਤਾਰੀਖ਼ਾਂ ਬਾਰੇ', hi: 'इन तारीख़ों के बारे में' },
      'Today in each calendar: {months}': { pa: 'ਅੱਜ ਹਰ ਕੈਲੰਡਰ ਵਿੱਚ: {months}', hi: 'आज हर कैलेंडर में: {months}' },
    },
  },
  {
    where: 'src/calendar/EventDetail.tsx', text: {
      'How this date is worked out': { pa: 'ਇਹ ਤਾਰੀਖ਼ ਕਿਵੇਂ ਕੱਢੀ ਗਈ ਹੈ', hi: 'यह तारीख़ कैसे निकाली गई है' },
      'We have not checked this date yet. Please ask your Gurdwara which day they keep.': { pa: 'ਅਸੀਂ ਅਜੇ ਇਹ ਤਾਰੀਖ਼ ਜਾਂਚੀ ਨਹੀਂ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਆਪਣੇ ਗੁਰਦੁਆਰੇ ਤੋਂ ਪੁੱਛੋ ਕਿ ਉਹ ਕਿਹੜਾ ਦਿਨ ਮਨਾਉਂਦੇ ਹਨ।', hi: 'हमने अभी यह तारीख़ जाँची नहीं है। कृपया अपने गुरुद्वारे से पूछें कि वे कौन सा दिन मनाते हैं।' },
    },
  },
];
