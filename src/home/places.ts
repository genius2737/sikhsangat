// The six tiles under Home's picture, and which places then need no second tile in Explore, lower on the page.
// Pure, no imports, so Node can test it (src/home/places.test.mjs).
export type QuickPlace = '/nitnem' | '/sggs' | '/rakhya' | '/gurdwaras' | '/simran' | '/calendar' | '/sakhis';

// Simran has its own row on Home and its own tab, so it takes a tile only when Gurdwaras is switched off.
export const quickPlaces = (on: (flag: string) => boolean): QuickPlace[] => [
  ...(on('nitnem') ? ['/nitnem' as const] : []),
  ...(on('sggs') ? ['/sggs' as const] : []),
  ...(on('rakhya') ? ['/rakhya' as const] : []),
  ...(on('gurdwaras') ? ['/gurdwaras' as const] : on('simran') ? ['/simran' as const] : []),
  ...(on('calendar') ? ['/calendar' as const] : []),
  ...(on('sakhis') ? ['/sakhis' as const] : []),
];

// The places that already stand higher on this person's Home: the tiles (drawn with the picture) and the News row.
export const standAbove = (listed: readonly string[], polish: boolean, quick: readonly string[]): Set<string> =>
  new Set([...(polish && listed.includes('picture') ? quick : []), ...(listed.includes('news') ? ['/news'] : [])]);
