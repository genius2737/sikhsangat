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
];
