// Words of Radio, Listen and the player from the check of 30 December 2026, in Punjabi (Gurmukhi) and Hindi. The English is the
// key, as in src/chrome/strings.ts. EVERY Punjabi and Hindi entry is a NEW DRAFT and has NOT been read by a native speaker
// (docs/NATIVE-READER-LIST.md). Labels and names of stations only: no Gurbani, no person's name.
import type { DraftGroup } from '../shellStrings.ts';

export const CHECK4_GROUPS: DraftGroup[] = [
  {
    where: 'app/radio.tsx, app/(tabs)/listen.tsx, src/listen/NowPlaying.tsx (the names of the stations in Punjabi and Hindi; the English name comes from the dashboard, where a Gurmukhi name written on the station goes before these)',
    text: {
      'SGPC Live Kirtan, Sri Harmandir Sahib': { pa: 'ਸਿੱਧਾ ਕੀਰਤਨ, ਸ੍ਰੀ ਹਰਿਮੰਦਰ ਸਾਹਿਬ (SGPC)', hi: 'सीधा कीर्तन, श्री हरिमंदर साहिब (SGPC)' },
      'SGPC Live Kirtan, Sri Harmandir Sahib (YouTube)': { pa: 'ਸਿੱਧਾ ਕੀਰਤਨ, ਸ੍ਰੀ ਹਰਿਮੰਦਰ ਸਾਹਿਬ (YouTube)', hi: 'सीधा कीर्तन, श्री हरिमंदर साहिब (YouTube)' },
      'SGPC, Sri Amritsar': { pa: 'SGPC, ਸ੍ਰੀ ਅੰਮ੍ਰਿਤਸਰ', hi: 'SGPC, श्री अमृतसर' },
      'SGPC, Sri Amritsar (YouTube)': { pa: 'SGPC, ਸ੍ਰੀ ਅੰਮ੍ਰਿਤਸਰ (YouTube)', hi: 'SGPC, श्री अमृतसर (YouTube)' },
      'Live from Sachkhand Sri Harmandir Sahib, Sri Amritsar': { pa: 'ਸੱਚਖੰਡ ਸ੍ਰੀ ਹਰਿਮੰਦਰ ਸਾਹਿਬ, ਸ੍ਰੀ ਅੰਮ੍ਰਿਤਸਰ ਤੋਂ ਸਿੱਧਾ', hi: 'सचखंड श्री हरिमंदर साहिब, श्री अमृतसर से सीधा' },
      'All Gurbani Styles': { pa: 'ਹਰ ਤਰ੍ਹਾਂ ਦਾ ਕੀਰਤਨ', hi: 'हर तरह का कीर्तन' },
      'Western - Non Traditional': { pa: 'ਪੱਛਮੀ ਅੰਦਾਜ਼ ਦਾ ਕੀਰਤਨ', hi: 'पश्चिमी अंदाज़ का कीर्तन' },
      'Classical Raag': { pa: 'ਸ਼ਾਸਤਰੀ ਰਾਗ', hi: 'शास्त्रीय राग' },
      'Sri Akhand Paath Sahib': { pa: 'ਸ੍ਰੀ ਅਖੰਡ ਪਾਠ ਸਾਹਿਬ', hi: 'श्री अखंड पाठ साहिब' },
      'Siri Guru Granth Sahib in English': { pa: 'ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ, ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ', hi: 'श्री गुरु ग्रंथ साहिब जी, अंग्रेज़ी में' },
      'The Classics': { pa: 'ਪੁਰਾਣਾ ਯਾਦਗਾਰੀ ਕੀਰਤਨ', hi: 'पुराना यादगार कीर्तन' },
      'Gurbani Katha - Punjabi': { pa: 'ਗੁਰਬਾਣੀ ਕਥਾ, ਪੰਜਾਬੀ ਵਿੱਚ', hi: 'गुरबाणी कथा, पंजाबी में' },
      'Dukh Nivaran Sahib (Surrey)': { pa: 'ਦੁੱਖ ਨਿਵਾਰਨ ਸਾਹਿਬ (ਸਰੀ)', hi: 'दुख निवारण साहिब (सरी)' },
      'Harman Radio': { pa: 'ਹਰਮਨ ਰੇਡੀਓ', hi: 'हरमन रेडियो' },
      'Gurbani Kirtan 24/7': { pa: 'ਗੁਰਬਾਣੀ ਕੀਰਤਨ, ਦਿਨ ਰਾਤ', hi: 'गुरबाणी कीर्तन, दिन रात' },
    },
  },
];
