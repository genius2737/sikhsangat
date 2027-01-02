// Where the Continue listening card leads, and whether it is shown at all: each kind of recording belongs to one
// section, and while that section is off the card is not shown for it. Pure, so plain Node tests run it.
import type { ListenKind } from './logic.ts';
import { cleanHome, hukamnamaHome, kindOfKey } from './home.ts';

export type Sections = { listen: boolean; library: boolean; kirtanLibrary: boolean; sehaj: boolean; vyakhya: boolean; amritvela?: boolean; hukamnama?: boolean; sangrand?: boolean };
// `listenRow`: the item is one of the Listen tab's own rows (radio, kirtan), looked up in the current content.
export type Target = { href: string; name: string; listenRow: boolean };

// A Kirtan library list row plays with kind 'kirtan' and the key `kirtan:list:<row id>` (src/kirtanlibrary/logic.ts
// toPlayerItem), one of our own recordings there `kirtan:local:<id>`; a Listen tab row has `kirtan:<row id>`.
export const isKirtanLibraryRow = (key: string) => /^kirtan:(list|local):/.test(key);

// A recording that belongs to no list of the app's own: one on a katha, dhadi, speeches, videos or SikhNet Play page
// ('page:'), a row of those lists that plays by itself ('links:') and a direct link ('link:'). It goes back to the page
// it was started from (`home`, src/listen/home.ts).
const FROM_A_PAGE = /^(page|links|link):/;

export function continueTarget(given: ListenKind | null, s: Sections, key = '', home = ''): Target | null {
  const kind = given && kindOfKey(given, key);
  if (FROM_A_PAGE.test(key)) { const href = cleanHome(home); return href ? { href, name: 'its own page', listenRow: false } : null; }
  if (key.startsWith('private:')) return null; // the owner's private library needs its sign-in, so it is played from there
  if (kind === 'kirtan' && isKirtanLibraryRow(key)) return s.kirtanLibrary ? { href: '/kirtan-library', name: 'Kirtan library', listenRow: false } : null;
  switch (kind) {
    case 'radio':
      return s.listen ? { href: '/listen', name: 'Listen', listenRow: true } : null;
    case 'kirtan':
      // A kirtan row is a Listen row while Listen is on; with only the Kirtan library on it plays from its snapshot.
      if (s.listen) return { href: '/listen', name: 'Listen', listenRow: true };
      return s.kirtanLibrary ? { href: '/kirtan-library', name: 'Kirtan library', listenRow: false } : null;
    case 'library':
      if (s.kirtanLibrary && cleanHome(home).startsWith('/kirtan-library')) return { href: cleanHome(home), name: 'Kirtan library', listenRow: false }; // where it was started
      // Kirtan library tracks are Library tracks of the kirtan heading: either section can play them again.
      if (s.library) return { href: '/library', name: 'Library', listenRow: false };
      return s.kirtanLibrary ? { href: '/kirtan-library', name: 'Kirtan library', listenRow: false } : null;
    case 'sehaj':
      return s.sehaj ? { href: '/sehaj-paath', name: 'Sehaj Paath', listenRow: false } : null;
    case 'vyakhya':
      return s.vyakhya ? { href: '/vyakhya', name: 'Vyakhya', listenRow: false } : null;
    case 'amritvela':
      return s.amritvela ? { href: '/amritvela', name: 'Amritvela Trust', listenRow: false } : null;
    case 'hukamnama':
      return s.hukamnama ? { href: cleanHome(home) || hukamnamaHome(key), name: 'Hukamnama', listenRow: false } : null;
    case 'sangrand':
      return s.sangrand ? { href: '/sangrand', name: 'Sangrand', listenRow: false } : null;
    default:
      return null;
  }
}
