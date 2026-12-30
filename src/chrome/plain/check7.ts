// Words of the check of the Gurus, sakhis, history, topics, terms, questions and pictures (30 December 2026), in Punjabi (Gurmukhi)
// and Hindi. The English sentence is the key, as in src/chrome/strings.ts. EVERY Punjabi and Hindi entry is a NEW DRAFT and has
// NOT been read by a native speaker (docs/NATIVE-READER-LIST.md). Names and labels only: no Gurbani.
import type { DraftGroup } from '../shellStrings.ts';

export const CHECK7_GROUPS: DraftGroup[] = [
  {
    where: 'app/sakhis.tsx, app/sakhi/[id].tsx (whom a story is about: src/data/seed/sakhis.json)', text: {
      'Bibi Bhani Ji': { pa: 'ਬੀਬੀ ਭਾਨੀ ਜੀ', hi: 'बीबी भानी जी' },
    },
  },
  {
    where: 'app/history.tsx', text: {
      'Short pages about people, places and ideas': { pa: 'ਸ਼ਖ਼ਸੀਅਤਾਂ, ਅਸਥਾਨਾਂ ਅਤੇ ਵਿਚਾਰਾਂ ਬਾਰੇ ਛੋਟੇ ਪੰਨੇ', hi: 'लोगों, स्थानों और विचारों पर छोटे पन्ने' },
    },
  },
  {
    where: 'src/data/seed/pictures.json (who made a picture, when, and its licence: sharing a picture, Credits)', text: {
      'Photographer not known': { pa: 'ਫ਼ੋਟੋ ਖਿੱਚਣ ਵਾਲੇ ਦਾ ਪਤਾ ਨਹੀਂ', hi: 'फ़ोटो खींचने वाला ज्ञात नहीं' },
      'Painter not known, British Museum': { pa: 'ਚਿੱਤਰਕਾਰ ਦਾ ਪਤਾ ਨਹੀਂ, ਬ੍ਰਿਟਿਸ਼ ਮਿਊਜ਼ੀਅਮ', hi: 'चित्रकार ज्ञात नहीं, ब्रिटिश म्यूज़ियम' },
      'about 1909': { pa: 'ਲਗਭਗ 1909', hi: 'लगभग 1909' },
      'about 1700 to 1730': { pa: 'ਲਗਭਗ 1700 ਤੋਂ 1730', hi: 'लगभग 1700 से 1730' },
      'Public domain': { pa: 'ਸਭ ਦੇ ਵਰਤਣ ਲਈ ਖੁੱਲ੍ਹੀ (public domain)', hi: 'सबके उपयोग के लिए खुली (public domain)' },
      'Public domain (given free by the photographer)': { pa: 'ਸਭ ਦੇ ਵਰਤਣ ਲਈ ਖੁੱਲ੍ਹੀ (ਫ਼ੋਟੋ ਖਿੱਚਣ ਵਾਲੇ ਨੇ ਮੁਫ਼ਤ ਦਿੱਤੀ)', hi: 'सबके उपयोग के लिए खुली (फ़ोटो खींचने वाले ने मुफ़्त दी)' },
    },
  },
];
