// The More tab in sections (14 Dec review: "More has 40 buttons with no grouping"; round 3, 21 Dec 2026).
// Pure, no imports, so the tests run it in Node (src/more/sections.test.mjs) and other screens can reuse the grouping.
//
// Each tile is named by the place it opens. The tiles themselves (icon, words, switch) stay in app/(tabs)/more.tsx,
// whose tile list is typed by MoreRoute, so a tile cannot be added there without a place here, or lost from here.
// Every tile keeps its own feat_ switch; a section whose tiles are all off is not shown (shownSections).
// '/gutkas' stands for Gutkas and Pothi Sahib, or Kirtan Pothi when only feat_pothi is on (one tile, never both).

// Order (27 December 2026, streamlined: what is opened every day first, then one kind of thing in each section): nothing was
// removed and no switch changed, tiles only moved. The old and the new order are side by side in docs/SIKH-WORLD-GAPS.md.
export const MORE_SECTIONS = [
  // Paath audio, and the Library's folder Nitnem and Paths, stand with the Granths (owner, 29 Dec 2026), not in Listen.
  { id: 'gurbani', title: 'Gurbani and reading', routes: ['/hukamnama', '/daily-hukamnama', '/gutkas', '/rakhya', '/sggs', '/granths', '/paath', '/library/artists', '/daily-quote', '/status-cards'] },
  { id: 'listen', title: 'Listen', routes: ['/radio', '/amritvela', '/meditative', '/kirtan-library', '/library', '/sikhnet-play', '/kirtan-karaoke'] },
  { id: 'katha', title: 'Katha and videos', routes: ['/katha', '/vyakhya', '/videos', '/dhadi', '/speeches'] },
  { id: 'learn', title: 'Learn', routes: ['/learn', '/harmonium', '/voice', '/ask'] },
  // Gurdwaras and News are never in one section (owner, 29 Dec 2026).
  { id: 'history', title: 'History and Gurdwaras', routes: ['/history', '/sakhis', '/gurus', '/gurdwaras'] },
  { id: 'news', title: 'Calendar and news', routes: ['/calendar', '/news'] },
  { id: 'sangat', title: 'Sangat', routes: ['/kirat', '/professionals', '/names'] },
  { id: 'yours', title: 'Your things', routes: ['/favorites', '/seva', '/affirmations', '/familytree', '/account'] },
  { id: 'about', title: 'Settings and help', routes: ['/settings', '/feedback', '/credits'] },
] as const;

export type MoreSection = (typeof MORE_SECTIONS)[number];
export type MoreSectionId = MoreSection['id'];
export type MoreRoute = MoreSection['routes'][number];

// Every place More can open, in the order the sections show them.
export const MORE_ROUTES: readonly MoreRoute[] = MORE_SECTIONS.flatMap((s) => [...s.routes]);

// Tiles that were near copies of another (owner, 26 Dec 2026): the second opens a page where both are found, so while its
// tile shows, the first is not drawn beside it. With the second switched off the first has its own tile again.
//   Today's Hukamnama: the same page as Hukamnama (app/hukamnama.tsx).
//   Pangti of the day: a row under the day's Hukamnama, the shabad it is a line of (app/hukamnama.tsx; owner, 29 Dec 2026).
//   Vyakhya: katha by bani and Ang, the first row of Katha, whose search lists its recordings already (app/katha.tsx).
//   Gurus: the first thing in Sikh History (app/history.tsx).
//   Guru Granth Sahib: the first of the Granths (app/granths/index.tsx), and Sakhis: a row of Sikh History (owner, 29 Dec 2026).
//   SikhNet Play: a row of the Kirtan library, where the same words can be looked for in it already.
//   Library: katha, dhadi and Sikh songs, a row of the Kirtan library and of the Listen tab; its paths have their own tile (owner, 29 Dec 2026).
export const JOINED: Partial<Record<MoreRoute, MoreRoute>> = {
  '/daily-hukamnama': '/hukamnama', '/daily-quote': '/hukamnama', '/vyakhya': '/katha', '/gurus': '/history',
  '/sggs': '/granths', '/sakhis': '/history', '/sikhnet-play': '/kirtan-library',
  '/library': '/kirtan-library',
};

// Which section a place is in (null for a place More does not show).
export function sectionOf(route: string): MoreSectionId | null {
  const s = MORE_SECTIONS.find((x) => (x.routes as readonly string[]).includes(route));
  return s ? s.id : null;
}

// The heading over the tiles this person opens most (src/more/used.ts), above every section.
export const MOST_TITLE = 'You open most';

// The sections as they show: only the tiles that are on (has(route) is true) and not joined into another that is on, and no empty section.
// `top`: the tiles that stand under MOST_TITLE now; they moved there, so their own section does not show them a second time.
export function shownSections(has: (route: MoreRoute) => boolean, top: readonly MoreRoute[] = []): { id: MoreSectionId; title: string; routes: MoreRoute[] }[] {
  return MORE_SECTIONS.map((s) => ({ id: s.id, title: s.title, routes: (s.routes as readonly MoreRoute[]).filter((r) => has(r) && !top.includes(r) && !(JOINED[r] && has(JOINED[r]!))) })).filter((s) => s.routes.length > 0);
}
