// The More tab in sections (14 Dec review: "More has 40 buttons with no grouping"; round 3, 21 Dec 2026).
// Pure, no imports, so the tests run it in Node (src/more/sections.test.mjs) and other screens can reuse the grouping.
//
// Each tile is named by the place it opens. The tiles themselves (icon, words, switch) stay in app/(tabs)/more.tsx,
// whose tile list is typed by MoreRoute, so a tile cannot be added there without a place here, or lost from here.
// Every tile keeps its own feat_ switch; a section whose tiles are all off is not shown (shownSections).
// '/gutkas' stands for Gutkas and Pothi Sahib, or Kirtan Pothi when only feat_pothi is on (one tile, never both).

export const MORE_SECTIONS = [
  { id: 'gurbani', title: 'Gurbani and reading', routes: ['/sggs', '/granths', '/hukamnama', '/daily-hukamnama', '/daily-quote', '/status-cards', '/gutkas'] },
  { id: 'listen', title: 'Listen', routes: ['/kirtan-library', '/kirtan-karaoke', '/paath', '/library', '/sikhnet-play', '/radio'] },
  { id: 'katha', title: 'Katha and videos', routes: ['/katha', '/vyakhya', '/dhadi', '/speeches', '/videos', '/amritvela'] },
  { id: 'learn', title: 'Learn', routes: ['/learn', '/harmonium', '/voice', '/ask'] },
  { id: 'life', title: 'Sikh history and life', routes: ['/sakhis', '/gurus', '/history', '/calendar', '/gurdwaras', '/news', '/names', '/kirat'] },
  // Punjabi and Sikh Professionals sits here too, for the same reason: the life section is full. The Family tree is kept on this phone only, so it sits with Your things (Sikh history and life holds eight tiles at most).
  { id: 'yours', title: 'Your things', routes: ['/professionals', '/favorites', '/familytree', '/seva', '/affirmations', '/account', '/settings'] },
  { id: 'about', title: 'Help and about', routes: ['/feedback', '/credits'] },
] as const;

export type MoreSection = (typeof MORE_SECTIONS)[number];
export type MoreSectionId = MoreSection['id'];
export type MoreRoute = MoreSection['routes'][number];

// Every place More can open, in the order the sections show them.
export const MORE_ROUTES: readonly MoreRoute[] = MORE_SECTIONS.flatMap((s) => [...s.routes]);

// Tiles that were near copies of another (owner, 26 Dec 2026): the second opens a page where both are found, so while its
// tile shows, the first is not drawn beside it. With the second switched off the first has its own tile again.
//   Today's Hukamnama: the same page as Hukamnama (app/hukamnama.tsx).
//   Status cards: the other half of Pangti of the day, one Gurbani line as a picture (src/dailyquote/CardPages.tsx).
//   Vyakhya: katha by bani and Ang, the first row of Katha, whose search lists its recordings already (app/katha.tsx).
//   Gurus: the first thing in Sikh History (app/history.tsx).
export const JOINED: Partial<Record<MoreRoute, MoreRoute>> = {
  '/daily-hukamnama': '/hukamnama', '/status-cards': '/daily-quote', '/vyakhya': '/katha', '/gurus': '/history',
};

// Which section a place is in (null for a place More does not show).
export function sectionOf(route: string): MoreSectionId | null {
  const s = MORE_SECTIONS.find((x) => (x.routes as readonly string[]).includes(route));
  return s ? s.id : null;
}

// The sections as they show: only the tiles that are on (has(route) is true) and not joined into another that is on, and no empty section.
export function shownSections(has: (route: MoreRoute) => boolean): { id: MoreSectionId; title: string; routes: MoreRoute[] }[] {
  return MORE_SECTIONS.map((s) => ({ id: s.id, title: s.title, routes: (s.routes as readonly MoreRoute[]).filter((r) => has(r) && !(JOINED[r] && has(JOINED[r]!))) })).filter((s) => s.routes.length > 0);
}
