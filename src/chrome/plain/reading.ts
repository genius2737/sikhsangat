// Plainer words for Nitnem, the readers, Granths, Hukamnama and Saved (the ease-of-use pass of 27 Dec 2026), in Punjabi (Gurmukhi) and
// Hindi. The English sentence is the key, as in src/chrome/strings.ts. EVERY Punjabi and Hindi entry is a NEW DRAFT and has
// NOT been read by a native speaker (docs/NATIVE-READER-LIST.md). Labels and sentences only: no Gurbani, no person's name.
import type { DraftGroup } from '../shellStrings.ts';

export const READING_GROUPS: DraftGroup[] = [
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
];
