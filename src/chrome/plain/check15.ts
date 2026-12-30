// The words of the deep check of 30 Dec 2026, part 15 (Kirtan library, Library, karaoke, My private library, Sing), in Punjabi (Gurmukhi)
// and Hindi. The English sentence is the key, as in src/chrome/strings.ts. EVERY Punjabi and Hindi entry is a NEW DRAFT and has NOT
// been read by a native speaker (docs/NATIVE-READER-LIST.md). Labels only: no Gurbani, no person's name.
import type { DraftGroup } from '../shellStrings.ts';

export const CHECK15_GROUPS: DraftGroup[] = [
  {
    where: 'app/my-library.tsx (My private library: the search box, and the recordings whose ragi or reciter is not known)',
    text: {
      'Search your recordings': { pa: 'ਆਪਣੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਵਿੱਚ ਲੱਭੋ', hi: 'अपनी रिकॉर्डिंग में खोजें' },
      'Ragi not identified': { pa: 'ਰਾਗੀ ਦਾ ਪਤਾ ਨਹੀਂ', hi: 'रागी का पता नहीं' },
      'Reciter not identified': { pa: 'ਪਾਠੀ ਦਾ ਪਤਾ ਨਹੀਂ', hi: 'पाठी का पता नहीं' },
    },
  },
  {
    where: 'app/library/karaoke.tsx, src/library/components.tsx (Sing along with nothing playing; a Library page with no internet, on the website)',
    text: {
      'Open the Kirtan library and tap Sing along under a recording to sing with it.': { pa: 'ਕੀਰਤਨ ਲਾਇਬ੍ਰੇਰੀ ਖੋਲ੍ਹੋ ਅਤੇ ਕਿਸੇ ਰਿਕਾਰਡਿੰਗ ਦੇ ਹੇਠਾਂ "ਨਾਲ ਗਾਓ" ਦਬਾਓ।', hi: 'कीर्तन लाइब्रेरी खोलें और किसी रिकॉर्डिंग के नीचे "साथ गाएँ" दबाएँ।' },
      'Connect to load {what}.': { pa: '{what} ਖੋਲ੍ਹਣ ਲਈ ਇੰਟਰਨੈੱਟ ਨਾਲ ਜੁੜੋ।', hi: '{what} खोलने के लिए इंटरनेट से जुड़ें।' },
    },
  },
  {
    where: 'app/sing/[id].tsx (the result, when one line was sung)',
    text: {
      "On the ragi's tune {score}% of the time your voice was heard, over one line.": { pa: 'ਇੱਕ ਪੰਕਤੀ ਵਿੱਚ, {score}% ਸਮਾਂ ਤੁਹਾਡੀ ਆਵਾਜ਼ ਰਾਗੀ ਦੀ ਧੁਨ ਉੱਤੇ ਸੁਣੀ ਗਈ।', hi: 'एक पंक्ति में, {score}% समय आपकी आवाज़ रागी की धुन पर सुनी गई।' },
    },
  },
  {
    where: 'src/library/SyncedText.tsx (the player: the words of a paath, lit in time)',
    text: { 'Gurbani, lit as it is read.': { pa: 'ਗੁਰਬਾਣੀ, ਜਿਵੇਂ-ਜਿਵੇਂ ਪੜ੍ਹੀ ਜਾਂਦੀ ਹੈ ਰੌਸ਼ਨ ਹੁੰਦੀ ਹੈ।', hi: 'गुरबाणी, जैसे-जैसे पढ़ी जाती है रोशन होती है।' } },
  },
  {
    where: 'src/ask/Pages.tsx (Ask: which page an answer comes from; the same words as that page\'s own name)', text: {
      'Sikh terms': { pa: 'ਸਿੱਖ ਸ਼ਬਦਾਵਲੀ', hi: 'सिख शब्दावली' },
    },
  },
  {
    where: 'src/listen/logic.ts (the line under a Sehaj Paath recording in the player; the same words as the page\'s own name)', text: {
      'Sehaj Paath': { pa: 'ਸਹਿਜ ਪਾਠ', hi: 'सहज पाठ' },
    },
  },
];
