// Display settings (feat_display_settings, off by default): the choices and their limits. Pure, no imports, so the
// settings store and `npm run test:display` can use it directly.
export const APP_STEPS = [1, 1.25, 1.5, 1.75, 2] as const; // app words
export const TRANSLATION_STEPS = [1, 1.2, 1.4, 1.7, 2] as const; // meanings and transliteration under a Gurbani line
export const LINE_STEPS = [1, 1.2, 1.4] as const; // reader line spacing; never below the Gurmukhi minimum
export const LAYOUTS = ['auto', 'phone', 'wide'] as const;
export const READING_WIDTHS = { narrow: 560, normal: 640, wide: 800, full: 960 } as const;
export const HOME_SECTIONS = ['picture', 'hukamnama', 'nitnemNow', 'reading', 'simran', 'listening', 'news', 'story', 'explore'] as const;

export type Layout = (typeof LAYOUTS)[number];
export type ReadingWidth = keyof typeof READING_WIDTHS;
export type HomeSection = (typeof HOME_SECTIONS)[number];

export type DisplayPrefs = {
  appText: number;
  translationSize: number;
  lineSpacing: number;
  homeOrder: HomeSection[];
  homeHidden: HomeSection[];
  layout: Layout;
  readingWidth: ReadingWidth;
  themeSystem: boolean; // follow the phone's light or dark setting (the light or dark choice is `dark` in Settings)
  reduceMotion: boolean;
};

export const DISPLAY_DEFAULTS: DisplayPrefs = {
  appText: 1, translationSize: 1, lineSpacing: 1,
  homeOrder: [...HOME_SECTIONS], homeHidden: [],
  layout: 'auto', readingWidth: 'normal', themeSystem: false, reduceMotion: false,
};

const step = (v: unknown, steps: readonly number[]) => (steps.includes(v as number) ? (v as number) : steps[0]);
const known = (v: unknown): HomeSection[] =>
  Array.isArray(v) ? [...new Set(v.filter((x): x is HomeSection => (HOME_SECTIONS as readonly unknown[]).includes(x)))] : [];

// A saved order keeps its places; a section added later goes in after the one it follows by default.
function cleanOrder(v: unknown): HomeSection[] {
  const out = known(v);
  HOME_SECTIONS.forEach((id, i) => {
    if (out.includes(id)) return;
    const before = HOME_SECTIONS.slice(0, i).reverse().find((x) => out.includes(x));
    out.splice(before ? out.indexOf(before) + 1 : 0, 0, id);
  });
  return out;
}

export function cleanDisplay(raw: Record<string, unknown>): DisplayPrefs {
  return {
    appText: step(raw.appText, APP_STEPS),
    translationSize: step(raw.translationSize, TRANSLATION_STEPS),
    lineSpacing: step(raw.lineSpacing, LINE_STEPS),
    homeOrder: cleanOrder(raw.homeOrder),
    homeHidden: known(raw.homeHidden),
    layout: (LAYOUTS as readonly unknown[]).includes(raw.layout) ? (raw.layout as Layout) : 'auto',
    readingWidth: Object.hasOwn(READING_WIDTHS, String(raw.readingWidth)) ? (raw.readingWidth as ReadingWidth) : 'normal',
    themeSystem: raw.themeSystem === true,
    reduceMotion: raw.reduceMotion === true,
  };
}

// Swap a section with its neighbour among those listed on this phone (switched-off features are not listed).
export function moveSection(order: HomeSection[], listed: HomeSection[], id: HomeSection, by: -1 | 1): HomeSection[] {
  const seen = order.filter((x) => listed.includes(x));
  const other = seen[seen.indexOf(id) + by];
  if (!seen.includes(id) || !other) return order;
  return order.map((x) => (x === id ? other : x === other ? id : x));
}

// How wide the page (the whole app on a website) and the reading column are.
export function widths(layout: Layout, reading: ReadingWidth) {
  if (layout === 'phone') return { page: 480, column: 480 };
  const page = layout === 'wide' ? 1280 : 960;
  return { page, column: Math.min(page, Math.round(READING_WIDTHS[reading] * (layout === 'wide' ? 1.5 : 1))) };
}

// A text's size and line height at the app text size. `nested` text with no size of its own keeps its parent's.
export function scaledText(style: { fontSize?: number; lineHeight?: number }, k: number, nested: boolean) {
  if (k === 1) return null;
  const size = style.fontSize ?? (nested ? undefined : 14);
  return {
    ...(size === undefined ? null : { fontSize: size * k }),
    ...(style.lineHeight === undefined ? null : { lineHeight: Math.ceil(style.lineHeight * k) }),
  };
}

// The line height a text needs for Gurmukhi vowel signs (`ratio` times its size), or null when it has no Gurmukhi or
// already has the room. Labels carry line heights drawn for English, which cut the lower signs off a one-line title.
export function gurmukhiLine(style: { fontSize?: number; lineHeight?: number }, children: unknown, ratio: number): number | null {
  const { fontSize, lineHeight } = style;
  if (fontSize === undefined || lineHeight === undefined || lineHeight >= fontSize * ratio) return null;
  const has = (c: unknown): boolean => (typeof c === 'string' ? /[਀-੿]/.test(c) : Array.isArray(c) && c.some(has));
  return has(children) ? Math.ceil(fontSize * ratio) : null;
}

// A line limit at `k` times the usual text size: from LARGE_TEXT there is none, so the lines wrap in place of being cut.
export const LARGE_TEXT = 1.3;
export const linesShown = (n: number, k: number): number | undefined => (k >= LARGE_TEXT ? undefined : n);

// Letters across the letter table: five, as the paintee is written, and fewer once their names no longer fit under them.
export const letterColumns = (k: number) => (k < LARGE_TEXT ? 5 : k < 1.75 ? 4 : 3);

// How many entry tiles fit across: larger words take fewer columns.
// A phone has three across (owner, 29 Dec 2026: less space, more functions); a narrow one, or larger text, two.
export const tileColumns = (available: number, k: number) => (available >= 1240 * k ? 6 : available >= 860 * k ? 5 : available >= 520 * k ? 4 : available >= 312 * k ? 3 : k === 1 || available >= 230 * k ? 2 : 1);

// On a phone the entries are flat buttons, the icon beside the name (owner, 31 Dec 2026: the tall round ones take more
// space): two in a row, or one where the names no longer fit in half a row. A tablet or a computer keeps the arches.
export const flatColumns = (available: number, k: number) => (available >= 520 ? 0 : available >= 276 * k ? 2 : 1);
