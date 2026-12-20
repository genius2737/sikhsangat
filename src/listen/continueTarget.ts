// Where the Continue listening card leads, and whether it is shown at all: each kind of recording belongs to one
// section, and while that section is off the card is not shown for it. Pure, so plain Node tests run it.
import type { ListenKind } from './logic.ts';

export type Sections = { listen: boolean; library: boolean; kirtanLibrary: boolean; sehaj: boolean; vyakhya: boolean };
// `listenRow`: the item is one of the Listen tab's own rows (radio, kirtan), looked up in the current content.
export type Target = { href: string; name: string; listenRow: boolean };

// A Kirtan library list row plays with kind 'kirtan' and the key `kirtan:list:<row id>` (src/kirtanlibrary/logic.ts
// toPlayerItem); a Listen tab row has `kirtan:<row id>`.
export const isKirtanLibraryRow = (key: string) => key.startsWith('kirtan:list:');

export function continueTarget(kind: ListenKind | null, s: Sections, key = ''): Target | null {
  if (kind === 'kirtan' && isKirtanLibraryRow(key)) return s.kirtanLibrary ? { href: '/kirtan-library', name: 'Kirtan library', listenRow: false } : null;
  switch (kind) {
    case 'radio':
      return s.listen ? { href: '/listen', name: 'Listen', listenRow: true } : null;
    case 'kirtan':
      // A kirtan row is a Listen row while Listen is on; with only the Kirtan library on it plays from its snapshot.
      if (s.listen) return { href: '/listen', name: 'Listen', listenRow: true };
      return s.kirtanLibrary ? { href: '/kirtan-library', name: 'Kirtan library', listenRow: false } : null;
    case 'library':
      // Kirtan library tracks are Library tracks of the kirtan heading: either section can play them again.
      if (s.library) return { href: '/library', name: 'Library', listenRow: false };
      return s.kirtanLibrary ? { href: '/kirtan-library', name: 'Kirtan library', listenRow: false } : null;
    case 'sehaj':
      return s.sehaj ? { href: '/sehaj-paath', name: 'Sehaj Paath', listenRow: false } : null;
    case 'vyakhya':
      return s.vyakhya ? { href: '/vyakhya', name: 'Vyakhya', listenRow: false } : null;
    default:
      return null;
  }
}
