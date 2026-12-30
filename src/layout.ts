// How wide a page may be, and where the menu stands. Pure: no React Native imports, so node runs the tests directly
// (npm run test:layout).
//
// On a phone the screen is the page and nothing here changes it. On a wide screen (a website window, or a tablet held
// sideways) from WIDE_MIN_WIDTH on, the bottom tab bar becomes a side menu at the left edge, and the screens use the
// rest of the width: reading screens a comfortable reading column (READING_WIDE), screens of tiles a wider one
// (GRID_WIDE) so their tiles and rows stand side by side. Below that width a website window keeps the app in a centred
// column, and the bottom bar's buttons line up with the screen's column (barInset), never wider than it.

export const PAGE_MAX_WIDTH = 960;
export const WIDE_MIN_WIDTH = 1024; // the side menu from this width
export const TABLET_MIN_SHORT_SIDE = 600; // a phone's short side is under 600 even on the largest phones
export const SIDE_NAV_WIDTH = 248; // the app name and each place with its icon, at the larger text sizes
export const READING_WIDE = 820; // a comfortable line: a Gurbani line of 6 to 9 words, a meaning of 70 to 80 letters
export const GRID_WIDE = 1280; // screens of tiles and lists: four or five tiles, two or three columns of rows (listColumns)
export const SECTIONS_PANE_WIDTH = 300; // the reader's Sections pane when it stands beside the text
export const READING_USUAL = 640; // the width nobody chose: "Normal" in Settings > Display (READING_WIDTHS in src/display/logic.ts)
export const READING_MIN = 640; // the narrowest the text may get to make room for that pane
const EDGE = 48; // a column never touches the edges of the area it sits in (24 px each side)

export type Os = string; // Platform.OS: 'web', 'ios', 'android' (and 'windows', 'macos')

// Desktop layout (feat_desktop_layout, off by default; docs/DESKTOP-LAYOUT.md): a website window from
// DESKTOP_MIN_WIDTH on gets the side menu (even with feat_desktop_menu off), and a reading column whose text lines are
// at most about DESKTOP_TEXT_MAX: the column is DESKTOP_READING wide and the screens pad their text 20 to 24 px each
// side. Below DESKTOP_MIN_WIDTH nothing changes, and phones and tablets never take it (they keep feat_desktop_menu's
// own rules).
export const DESKTOP_MIN_WIDTH = 900;
export const DESKTOP_TEXT_MAX = 720;
export const DESKTOP_READING = DESKTOP_TEXT_MAX + 48; // the reader pads its text 24 px each side (src/Reader.tsx)

// A tablet, not a phone: by its short side, so a phone held sideways is still a phone.
export const isTablet = (width: number, height: number) => Math.min(width, height) >= TABLET_MIN_SHORT_SIDE;

// The desktop layout is in force: the switch on, a website, the window DESKTOP_MIN_WIDTH or wider, and the person has
// not chosen "Phone layout" in Settings > Display.
export function desktopLayout(opts: { flagOn: boolean; os: Os; width: number; layout?: string }) {
  const { flagOn, os, width, layout } = opts;
  return flagOn && os === 'web' && layout !== 'phone' && width >= DESKTOP_MIN_WIDTH;
}

// The side menu: a website window or a tablet at WIDE_MIN_WIDTH or wider. `layout` is the Display setting; "Phone
// layout" keeps the phone's bottom bar everywhere. `flagOn` is feat_desktop_menu; `desktopOn` is feat_desktop_layout,
// which brings the menu to a website window from DESKTOP_MIN_WIDTH.
export function sideNav(opts: { flagOn: boolean; os: Os; width: number; height: number; layout?: string; desktopOn?: boolean }) {
  const { flagOn, os, width, height, layout, desktopOn = false } = opts;
  if (desktopLayout({ flagOn: desktopOn, os, width, layout })) return true;
  if (!flagOn || layout === 'phone' || width < WIDE_MIN_WIDTH) return false;
  return os === 'web' || ((os === 'ios' || os === 'android') && isTablet(width, height));
}

// The frame around the whole app. Phones: the screen. A website window: a centred column no wider than `max` (the
// Display setting's page width). With the side menu the frame is the whole window: the menu stands at its left edge and
// each screen centres its own column in the rest.
export const pageFrame = (os: Os, max = PAGE_MAX_WIDTH, side = false) =>
  side ? ({ flex: 1, width: '100%' as const, flexDirection: 'row' as const })
    : os === 'web' ? ({ flex: 1, width: '100%' as const, maxWidth: max, alignSelf: 'center' as const }) : ({ flex: 1 });

// The width the screens draw in: the window (or the page frame on a website) less the side menu.
export function contentWidth(opts: { os: Os; width: number; page: number; side: boolean }) {
  const { os, width, page, side } = opts;
  if (side) return Math.max(0, width - SIDE_NAV_WIDTH);
  return os === 'web' ? Math.min(width, page) : width;
}

// The two columns a screen reads in. `chosen` is the reading width from Settings > Display (640 unless changed).
// With the side menu a reading screen gets at least READING_WIDE and a screen of tiles GRID_WIDE, never more than the
// content area less its edges; a wider chosen width is kept. Without the side menu both stay the chosen width, as before.
// `desktop` (feat_desktop_layout in force): the reading column is DESKTOP_READING instead of READING_WIDE, so a line of
// text is about DESKTOP_TEXT_MAX at most; a wider width the person chose in Settings > Display is still kept, and so is a
// narrower one ("Narrow", which did nothing on a computer).
export function columns(opts: { chosen: number; content: number; side: boolean; desktop?: boolean }) {
  const { chosen, content, side, desktop = false } = opts;
  if (!side) return { reading: chosen, grid: chosen };
  const room = Math.max(320, content - EDGE);
  const reading = Math.min(chosen < READING_USUAL ? chosen : Math.max(chosen, desktop ? DESKTOP_READING : READING_WIDE), room);
  return { reading, grid: Math.min(Math.max(reading, GRID_WIDE), room) };
}

// How many columns a list of rows or cards takes in the width it has (ListGroup and Cols in src/ui.tsx): one everywhere the
// reading column is used, two or three in the wide `gridColumn`, so a list never stands as one thin column in an empty
// window. `k`: the app text size, larger words need more room.
export const listColumns = (available: number, k = 1) => (available >= 1240 * k ? 3 : available >= 860 * k ? 2 : 1);

// A dialog stands along the bottom edge of a phone and in the middle of anything wider (src/page/sheet.ts).
export const sheetCentred = (width: number) => width >= 700;

// How far the bar's buttons and the header's title and search button move in from the frame's edges so they line up
// with a screen's column (the bar is as wide as the frame; the screen's column is narrower).
export const barInset = (frame: number, column: number) => Math.max(0, Math.round((frame - column) / 2));

// The app's normal orientation lock: phones stay upright; a tablet turns freely, so it can be held sideways and get the
// side menu. The harmonium's playing screens lock sideways and come back to this.
export const normalOrientation = (width: number, height: number): 'portrait' | 'any' => (isTablet(width, height) ? 'any' : 'portrait');

// Which side-menu entry is the screen being looked at: the entry whose address is the path, or the start of it
// ("/learn/letters" is under "/learn"). Home is only "/" itself.
// The banis, their recordings and the Gutkas are Nitnem's own pages at addresses of their own.
const UNDER: Record<string, string[]> = { '/nitnem': ['/bani', '/paath', '/gutkas'] };
export function activeEntry(path: string, hrefs: string[]): string | null {
  const p = path.replace(/\/+$/, '') || '/';
  let best: string | null = null;
  for (const h of hrefs) {
    const x = h.replace(/\/+$/, '') || '/';
    const hit = x === '/' ? p === '/' : [x, ...(UNDER[x] ?? [])].some((a) => p === a || p.startsWith(a + '/'));
    if (hit && (!best || x.length > best.length)) best = x;
  }
  return best;
}

// The side menu's places: the bottom tab bar's own, with the same icons and names, each only while its switch is on.
// More is last and always there: the More screen holds every other place in its groups.
export type NavEntry = { href: string; label: string; icon: string; flag?: string };
export const SIDE_NAV_ENTRIES: NavEntry[] = [
  { href: '/', label: 'Home', icon: 'home' },
  { href: '/nitnem', label: 'Nitnem', icon: 'book', flag: 'nitnem' },
  { href: '/listen', label: 'Listen', icon: 'musical-notes', flag: 'listen' },
  { href: '/simran', label: 'Simran', icon: 'mala', flag: 'simran' },
  { href: '/more', label: 'More', icon: 'grid' },
];
export const sideNavEntries = (all: NavEntry[], on: (flag: string) => boolean) => all.filter((e) => !e.flag || on(e.flag));

// The reader's Sections pane stands as a column beside the text only when the area the screen draws in has room for the
// pane and a full reading column; otherwise it is a sheet that slides over the text when asked for. A 960 px website
// frame is too narrow: a 300 px pane there took a third of the screen and squeezed the Gurbani lines.
export const paneBeside = (area: number) => area >= SECTIONS_PANE_WIDTH + READING_MIN + EDGE;

// The side menu is not drawn over screens that take the whole window on purpose: the first-run tour and welcome, and
// the harmonium's playing screens, whose key row is sized to the window's width (src/harmonium/landscape.ts) and would
// run under a 248 px menu.
export const FULL_WINDOW_PATHS = ['/onboarding', '/welcome', '/harmonium/play', '/harmonium/instrument', '/harmonium/step', '/harmonium/missed', '/harmonium/tutor-play', '/harmonium/game-play'];
export const menuShown = (path: string) => !FULL_WINDOW_PATHS.some((p) => path === p || path.startsWith(p + '/'));

// How far the floating mini player stands above the bottom edge: above the tab bar on a tab, but with the side menu the
// tab bar is hidden, so it sits at the bottom edge like on any other screen. Mirrors the bar's height in
// app/(tabs)/_layout.tsx.
export const tabBarHeight = (bottomInset: number) => 64 + Math.max(bottomInset, 20);
export const miniPlayerBottom = (o: { inTabs: boolean; side: boolean; bottomInset: number; gap: number }) =>
  (o.inTabs && !o.side ? tabBarHeight(o.bottomInset) : o.bottomInset) + o.gap;
