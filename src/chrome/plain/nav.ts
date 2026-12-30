// Plainer words for Home, More, Settings, search and the welcome tour (the ease-of-use pass of 27 Dec 2026), in Punjabi (Gurmukhi) and
// Hindi. The English sentence is the key, as in src/chrome/strings.ts. EVERY Punjabi and Hindi entry is a NEW DRAFT and has
// NOT been read by a native speaker (docs/NATIVE-READER-LIST.md). Labels and sentences only: no Gurbani, no person's name.
import type { DraftGroup } from '../shellStrings.ts';

export const NAV_GROUPS: DraftGroup[] = [
  {
    where: 'app/(tabs)/more.tsx', text: {
      'Gurbani explained, by speaker or by bani': { pa: 'ਗੁਰਬਾਣੀ ਦੀ ਵਿਆਖਿਆ, ਕਥਾਵਾਚਕ ਜਾਂ ਬਾਣੀ ਅਨੁਸਾਰ', hi: 'गुरबाणी की व्याख्या, कथावाचक या बाणी के अनुसार' },
      'Gurbani explained, by speaker': { pa: 'ਗੁਰਬਾਣੀ ਦੀ ਵਿਆਖਿਆ, ਕਥਾਵਾਚਕ ਅਨੁਸਾਰ', hi: 'गुरबाणी की व्याख्या, कथावाचक के अनुसार' },
      'Kirtan recordings, by ragi or by raga': { pa: 'ਕੀਰਤਨ ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ, ਰਾਗੀ ਜਾਂ ਰਾਗ ਅਨੁਸਾਰ', hi: 'कीर्तन की रिकॉर्डिंग, रागी या राग के अनुसार' },
      'Kirtan and Shabads, by ragi or by raga': { pa: 'ਕੀਰਤਨ ਅਤੇ ਸ਼ਬਦ, ਰਾਗੀ ਜਾਂ ਰਾਗ ਅਨੁਸਾਰ', hi: 'कीर्तन और शबद, रागी या राग के अनुसार' },
      'Kirtan from SikhNet': { pa: 'SikhNet ਤੋਂ ਕੀਰਤਨ', hi: 'SikhNet से कीर्तन' },
    },
  },
  {
    where: 'src/home/NitnemNow.tsx', text: {
      'Read one bani': { pa: 'ਕੋਈ ਇੱਕ ਬਾਣੀ ਪੜ੍ਹੋ', hi: 'कोई एक बाणी पढ़ें' },
    },
  },
  {
    where: 'app/settings.tsx', text: {
      'Change the time': { pa: 'ਸਮਾਂ ਬਦਲੋ', hi: 'समय बदलें' },
      'When something new comes': { pa: 'ਜਦੋਂ ਕੁਝ ਨਵਾਂ ਆਵੇ', hi: 'जब कुछ नया आए' },
      'The words of a line written together, with no space between them.': { pa: 'ਪੰਗਤੀ ਦੇ ਸ਼ਬਦ ਇਕੱਠੇ ਲਿਖੇ ਹੋਏ, ਵਿੱਚ ਖਾਲੀ ਥਾਂ ਤੋਂ ਬਿਨਾਂ।', hi: 'पंक्ति के शब्द एक साथ लिखे हुए, बीच में खाली जगह के बिना।' },
      'Punjabi, Hindi and English keys. When this is off, press the globe in any text box to use them.': { pa: 'ਪੰਜਾਬੀ, ਹਿੰਦੀ ਅਤੇ ਅੰਗਰੇਜ਼ੀ ਦੇ ਅੱਖਰ। ਜਦੋਂ ਇਹ ਬੰਦ ਹੋਵੇ, ਲਿਖਣ ਵਾਲੇ ਕਿਸੇ ਵੀ ਖ਼ਾਨੇ ਵਿੱਚ ਗੋਲੇ ਦਾ ਨਿਸ਼ਾਨ ਦਬਾ ਕੇ ਇਹ ਵਰਤੋ।', hi: 'पंजाबी, हिंदी और अंग्रेज़ी के अक्षर। जब यह बंद हो, लिखने के किसी भी खाने में ग्लोब का निशान दबाकर इन्हें इस्तेमाल करें।' },
      'Normal size': { pa: 'ਸਧਾਰਨ ਆਕਾਰ', hi: 'सामान्य आकार' },
    },
  },
  {
    where: 'src/settings.ts', text: {
      'Looking for new content…': { pa: 'ਨਵੀਂ ਸਮੱਗਰੀ ਵੇਖ ਰਹੇ ਹਾਂ…', hi: 'नई सामग्री देख रहे हैं…' },
      'No connection just now. You see what is saved on this phone. Tap to try again.': { pa: 'ਇਸ ਵੇਲੇ ਇੰਟਰਨੈੱਟ ਨਹੀਂ ਜੁੜ ਰਿਹਾ। ਤੁਸੀਂ ਉਹ ਵੇਖ ਰਹੇ ਹੋ ਜੋ ਇਸ ਫ਼ੋਨ ਉੱਤੇ ਸੰਭਾਲਿਆ ਹੋਇਆ ਹੈ। ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰਨ ਲਈ ਦਬਾਓ।', hi: 'इस समय इंटरनेट नहीं जुड़ रहा। आप वह देख रहे हैं जो इस फ़ोन पर सहेजा हुआ है। फिर कोशिश करने के लिए दबाएँ।' },
    },
  },
  {
    where: 'src/display/DisplaySection.tsx', text: {
      'Size of the words in the app': { pa: 'ਐਪ ਦੇ ਸ਼ਬਦਾਂ ਦਾ ਆਕਾਰ', hi: 'ऐप के शब्दों का आकार' },
      'Size of the meanings': { pa: 'ਅਰਥਾਂ ਦਾ ਆਕਾਰ', hi: 'अर्थों का आकार' },
      'Large': { pa: 'ਵੱਡਾ', hi: 'बड़ा' },
      'Larger': { pa: 'ਹੋਰ ਵੱਡਾ', hi: 'और बड़ा' },
      'Very large': { pa: 'ਬਹੁਤ ਵੱਡਾ', hi: 'बहुत बड़ा' },
      'Largest': { pa: 'ਸਭ ਤੋਂ ਵੱਡਾ', hi: 'सबसे बड़ा' },
      'Light or dark': { pa: 'ਹਲਕਾ ਜਾਂ ਗੂੜ੍ਹਾ', hi: 'हल्का या गहरा' },
      'Less movement on the screen': { pa: 'ਸਕਰੀਨ ਉੱਤੇ ਘੱਟ ਹਿਲਜੁਲ', hi: 'स्क्रीन पर कम हलचल' },
      'The sizes, the colours and the Home page go back to how they were at the start. Continue?': { pa: 'ਆਕਾਰ, ਰੰਗ ਅਤੇ ਮੁੱਖ ਪੰਨਾ ਮੁੜ ਉਵੇਂ ਹੋ ਜਾਣਗੇ ਜਿਵੇਂ ਸ਼ੁਰੂ ਵਿੱਚ ਸਨ। ਅੱਗੇ ਵਧੀਏ?', hi: 'आकार, रंग और होम पेज फिर वैसे हो जाएँगे जैसे शुरू में थे। आगे बढ़ें?' },
    },
  },
  {
    where: 'app/onboarding.tsx', text: {
      'Words of the app': { pa: 'ਐਪ ਦੇ ਸ਼ਬਦ', hi: 'ऐप के शब्द' },
    },
  },
  {
    where: 'app/terms.tsx', text: {
      '1 word': { pa: '1 ਸ਼ਬਦ', hi: '1 शब्द' },
      '{n} words': { pa: '{n} ਸ਼ਬਦ', hi: '{n} शब्द' },
    },
  },
];
