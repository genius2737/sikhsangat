// The one theme file (DESIGN.md): colours, accent rules, type, spacing, radii, shadow and motion. Screens read these
// through '@/ui' (useTheme and friends) and never carry their own colour values. No React here, so tests import it.
// The dashboard keeps a copy of the palettes and accent rules (backend/admin.html); backend/test.js checks they match.
import type { TextStyle, ViewStyle } from 'react-native';

// ---------- Colour ----------
// Cream paper, soft gold, deep navy ink (job 217: cream #F5EFE4, navy #12303F). Keys up to `track` are the original palette shape; screens use them.
export const light = {
  bg: '#F5EFE4', // page: cream
  card: '#FFFDF8', // a surface that really is a card
  ink: '#12303F',
  sub: '#4E5C68',
  line: '#E4DAC6',
  edge: '#D2C5A8', // the thicker bottom edge of a raised card or tile: depth without a shadow
  primary: '#12303F',
  accent: '#E3C06E', // soft gold: fills and the one main action, never text on paper
  onPrimary: '#FDFAF3',
  reader: '#FDFAF3', // reading page
  icon: '#7A5600', // deep gold: icons and small marks
  onAccent: '#12303F',
  mint: '#E6ECE4', // quiet sage wash
  sand: '#F6EBCB', // gold wash
  navy: '#12303F', // anchor blocks
  onNavy: '#F6F0E1',
  onNavySub: '#BFC8D0',
  track: '#E6DCC8',
  sunk: '#EDE5D5', // a recessed band, such as the tab bar or a quiet section
  gold: '#BE9546', // ornament lines only
  danger: '#9E3B2E',
  // illustration (src/art)
  artLine: '#8A6526',
  artFill: '#F3E3B8',
  artFill2: '#DDB866',
  artSky: '#F7E9D8',
};
export type Palette = typeof light;
// The drawn harmonium (src/harmonium/tutor, feat_harm_drawn): sheesham wood, brass knobs, black bellows cloth, ivory and
// ebony keys. The same in both themes, like the plain keys: an instrument does not change colour at night. Flat
// colours only (no gradients); depth comes from darker and lighter bands of the same wood.
export const INSTRUMENT = {
  woodDeep: '#4A2A1A', wood: '#73452A', woodLight: '#93603D', grain: '#5C3520', rail: '#633A23', railEdge: '#A87650',
  brass: '#C9A24E', brassDeep: '#8C6A26', brassLight: '#E6CB86',
  cloth: '#2B2522', clothFold: '#4B413B', clothEdge: '#7A5B3A', grille: '#3A2216',
  ivory: '#FBF6EA', ivoryEdge: '#D6CAB2', ivoryDown: '#E8DDC6', ivoryShade: '#EFE6D4',
  ebony: '#1F1B19', ebonyTop: '#3B3531', ebonyDown: '#4C443E',
  glow: '#E3C06E', glowInk: '#12303F', inkOnIvory: '#12303F', inkOnEbony: '#F6F0E1', saMark: '#7A5600',
};
// Dark is for Amritvela: night navy, parchment ink that does not glare, the same gold.
export const dark: Palette = {
  bg: '#0F1520',
  card: '#18202D',
  ink: '#EBE3D0',
  sub: '#A3ADB9',
  line: '#283244',
  edge: '#3B495F',
  primary: '#E3C06E',
  accent: '#E3C06E',
  onPrimary: '#141B26',
  reader: '#0D121B',
  icon: '#D9B766',
  onAccent: '#12303F',
  mint: '#1B2A27',
  sand: '#332B19',
  navy: '#1B2739',
  onNavy: '#EBE3D0',
  onNavySub: '#B3BECA',
  track: '#283244',
  sunk: '#0B1018',
  gold: '#8C743E',
  danger: '#F0A093',
  artLine: '#CBA85C',
  artFill: '#2E2919',
  artFill2: '#6A5628',
  artSky: '#1A2335',
};

// Design polish palettes (feat_design_polish, job 122), from the Duet design brief: cream space, one navy hero,
// marigold only for the main action and small marks. Secondary text is #566878 on cream and the lighter #A9B8C2 on
// navy, never #566878 on navy. Used only while the switch is on; the palettes above stay as they were.
export const polishLight: Palette = {
  ...light,
  bg: '#F5EFE4', card: '#FFFFFF', ink: '#12303F', sub: '#566878', line: '#E4DAC6', edge: '#D2C5A8',
  primary: '#12303F', accent: '#F2B134', onPrimary: '#FFFFFF', reader: '#F5EFE4', icon: '#7A5600', onAccent: '#12303F',
  mint: '#E6ECE4', sand: '#FBE9BE', navy: '#12303F', onNavy: '#F5EFE4', onNavySub: '#A9B8C2', track: '#E6DCC8', sunk: '#EDE5D5',
};
export const polishDark: Palette = {
  ...dark,
  bg: '#0B1E28', card: '#12303F', ink: '#F5EFE4', sub: '#A9B8C2', line: '#284C5E', edge: '#1C4254',
  primary: '#F2B134', accent: '#F2B134', onPrimary: '#12303F', reader: '#0B1E28', icon: '#F2B134', onAccent: '#12303F',
  mint: '#14342F', sand: '#3A3118', navy: '#12303F', onNavy: '#F5EFE4', onNavySub: '#A9B8C2', track: '#284C5E', sunk: '#08171F',
};

// ---------- Admin accent (config.accent) ----------
export const DEFAULT_ACCENT = '#E3C06E';
// Earlier built-in defaults. Saved in a config they mean "not chosen", so they follow the design.
const LEGACY_DEFAULTS = ['#B7791F', '#F2B134'];
const HEX = /^#[0-9a-fA-F]{6}$/;
const WHITE = '#FFFFFF';
const BLACK = '#000000';

// A valid #RRGGBB (upper case), or the default when the value is empty, malformed or an old default.
export function cleanAccent(v: unknown): string {
  const s = typeof v === 'string' ? v.trim().toUpperCase() : '';
  return HEX.test(s) && !LEGACY_DEFAULTS.includes(s) ? s : DEFAULT_ACCENT;
}
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const toHex = (c: number[]) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
const mix = (a: string, b: string, t: number) => { const x = rgb(a), y = rgb(b); return toHex(x.map((v, i) => v + (y[i] - v) * t)); };
function luminance(hex: string) {
  const [r, g, b] = rgb(hex).map((c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a: string, b: string) {
  const x = luminance(a), y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
// Move c toward `to` (white or black) by the smallest step that makes ok() true.
function nudge(c: string, to: string, ok: (c: string) => boolean) {
  if (ok(c)) return c;
  let lo = 0, hi = 1;
  for (let i = 0; i < 16; i++) { const m = (lo + hi) / 2; if (ok(mix(c, to, m))) hi = m; else lo = m; }
  return mix(c, to, hi);
}
// Readable text on a fill: navy (the design's choice) or white, whichever contrasts more, and the fill
// itself is nudged until that text reaches 4.5:1, so text on the accent is never unreadable.
export function textOn(fill: string, navy = light.navy) {
  const fg = contrast(fill, navy) >= contrast(fill, WHITE) ? navy : WHITE;
  return { fg, fill: nudge(fill, fg === WHITE ? BLACK : WHITE, (c) => contrast(c, fg) >= 4.5) };
}

// Which text colour goes on which surface. Every pair here reaches 4.5:1 (WCAG AA for normal text) in every palette,
// with the design's accent or any admin accent; src/theme.test.mjs checks them all. Secondary text (`sub`) is for paper,
// cards and washes, never the navy blocks, which take `onNavySub`. `gold` and the `art*` colours are never text.
export const TEXT_ON = {
  ink: ['bg', 'card', 'reader', 'sunk', 'sand', 'mint'],
  sub: ['bg', 'card', 'reader', 'sunk', 'sand', 'mint'],
  icon: ['bg', 'card', 'reader', 'sunk', 'sand', 'mint'], // also small text: source lines, links, numbers
  danger: ['bg', 'card', 'reader', 'sunk', 'sand'],
  onPrimary: ['primary'], // the main button's words
  onAccent: ['accent'], // words on the gold fill: always the dark navy ink, never white
  onNavy: ['navy'],
  onNavySub: ['navy'],
  accent: ['navy'], // gold words on the navy player and hero
} as const satisfies Partial<Record<keyof Palette, readonly (keyof Palette)[]>>;
export const AA_TEXT = 4.5;
// Marks that are not text (event dots, small shapes) need 3:1 against what is next to them (WCAG 1.4.11).
export const AA_GRAPHIC = 3;

// The colour itself where it already shows at `min` on every surface; otherwise the nearest shade of it that does,
// darker on light surfaces and lighter on dark ones. Give surfaces of one kind (all light or all dark).
export function showOn(color: string, surfaces: readonly string[], min = AA_GRAPHIC): string {
  const darkSurfaces = surfaces.every((s) => contrast(s, WHITE) > contrast(s, BLACK));
  return nudge(color, darkSurfaces ? WHITE : BLACK, (c) => surfaces.every((s) => contrast(c, s) >= min));
}

// The palette for a mode with the admin accent applied. The design default returns the palette unchanged.
export function accentPalette(base: Palette, isDark: boolean, value: unknown): Palette {
  const want = cleanAccent(value);
  if (want === DEFAULT_ACCENT) return base;
  const reads = (fg: string, ...on: string[]) => on.every((s) => contrast(fg, s) >= AA_TEXT);
  // The accent is also words on the navy blocks (and, in dark mode, on the page), so it needs 4.5:1 there; in light
  // mode it must also stay visible on paper. A fill that light always takes the navy ink, so words on the gold are
  // never white.
  const darkSurfaces = isDark ? [base.navy, base.card, base.bg] : [base.navy];
  let a = nudge(want, WHITE, (c) => reads(c, ...darkSurfaces));
  if (!isDark) a = nudge(a, BLACK, (c) => contrast(c, base.bg) >= 1.5);
  const on = { fg: base.navy, fill: nudge(a, WHITE, (c) => reads(c, base.navy, ...darkSurfaces)) };
  a = on.fill;
  // The gold wash under rows and notes keeps every text colour readable: lifted toward white (light) or the night
  // page (dark) until it does.
  const washText = [base.ink, base.sub, base.danger];
  const sand = isDark ? nudge(mix(a, base.bg, 0.82), BLACK, (c) => washText.every((x) => reads(x, c)))
    : nudge(mix(a, WHITE, 0.73), WHITE, (c) => washText.every((x) => reads(x, c)));
  const p: Palette = { ...base, accent: a, onAccent: on.fg, sand };
  // Icons double as small text (source lines, links, numbers), so they reach 4.5:1 on every surface they sit on:
  // a deeper shade of the accent in light mode, a lighter one in dark mode.
  const iconOn = [base.bg, base.card, base.reader, base.sunk, base.mint, sand];
  const icon = nudge(a, isDark ? WHITE : BLACK, (c) => reads(c, ...iconOn));
  if (isDark) return { ...p, primary: a, onPrimary: textOn(a, base.onPrimary).fg, icon };
  return { ...p, icon };
}

// ---------- Type ----------
// Headings and Gurbani: Tiro (a literary face drawn for Gurmukhi, Devanagari and Latin). Everything else: Mukta Mahee
// (Gurmukhi and Latin) and Mukta (Devanagari), one family by Ek Type. Files and licences: assets/fonts.
// Custom families carry their own weight, so never add fontWeight.
export const fonts = {
  serif: 'TiroGurmukhi_400Regular',
  serifBold: 'TiroGurmukhi_400Regular', // Tiro has one weight: headings step by size
  serifItalic: 'TiroGurmukhi_400Regular_Italic',
  body: 'MuktaMahee_400Regular',
  medium: 'MuktaMahee_500Medium',
  bold: 'MuktaMahee_600SemiBold',
  gurmukhi: 'TiroGurmukhi_400Regular', // reading face
  // Gurbani shown "bold" in the readers is Tiro too: the reading face, larger rather than heavier (job 69).
  gurmukhiBold: 'TiroGurmukhi_400Regular',
  gurmukhiStrong: 'MuktaMahee_700Bold', // heavy Gurmukhi for interface marks and letter lessons, never Gurbani
  devanagari: 'Mukta_400Regular',
  devanagariSerif: 'TiroDevanagariHindi_400Regular', // Hindi reading and headings
};

export const type = {
  display: { fontFamily: fonts.serif, fontSize: 34, lineHeight: 44 },
  title: { fontFamily: fonts.serif, fontSize: 25, lineHeight: 34 },
  heading: { fontFamily: fonts.serif, fontSize: 20, lineHeight: 28 },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 25 },
  bodyStrong: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 25 },
  reading: { fontFamily: fonts.body, fontSize: 18, lineHeight: 30 }, // translations and stories
  label: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 21 },
  small: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20 },
  overline: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 18, letterSpacing: 0.4 },
  gurmukhi: { fontFamily: fonts.gurmukhi, fontSize: 22, lineHeight: 42 },
} satisfies Record<string, TextStyle>;
export type TypeVariant = keyof typeof type;

// Gurmukhi needs room above and below for its vowel signs: a line height of at least 1.9 times the font size
// (owner v5, part 2.9; docs/DESIGN-RULES.md).
export const GURMUKHI_LINE_RATIO = 1.9;
export const GURMUKHI_LINE = (size: number) => Math.ceil(size * GURMUKHI_LINE_RATIO);

// ---------- Space, shape, depth ----------
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 36, xxxl: 56 };
// The radius scale (job 70). Screens take every corner from here and never write a number of their own; nothing a
// person can see has a sharp corner. `round` is for circles (avatars, icon seats, dots) and bars, whose corners are
// half their height.
export const radius = {
  tile: 40, // the arch on an entry tile (phone); `tileArch(width)` scales it up on wide screens
  tileBase: 14, // the soft base of an entry tile
  card: 16, // a raised paper card
  control: 14, // buttons: soft rounded rectangles, not pills
  field: 12, // text fields and search boxes
  chip: 12, // chips, tabs and filters
  sheet: 24, // the top corners of a bottom sheet or dialog
  mark: 8, // small marks and badges
  round: 999, // circles, dots and bars
};
// Depth without a shadow: a card or tile gets a thicker bottom edge in the stronger line colour (`edge` in the palette).
export const edge = { width: 3, line: 1 };
// The arch of an entry tile in proportion to its width: 40 on a phone tile, up to 56 on a wide screen.
export const tileArch = (width: number) => Math.max(radius.tile, Math.min(56, Math.round(width * 0.24)));
// The surface of a raised paper card or tile: 16 px corners (a tile passes its own), a thin line and the thick bottom edge.
export function raised(p: Palette, fill: string = p.card): ViewStyle {
  return { backgroundColor: fill, borderRadius: radius.card, borderWidth: edge.line, borderColor: p.line, borderBottomWidth: edge.width, borderBottomColor: p.edge };
}
export const MIN_TOUCH = 48; // touch targets: at least 48 px (owner v5, part 2.9; docs/DESIGN-RULES.md)
// A page's reading column: full width on a phone, centred and narrow enough to read on a wide web screen.
// The reading width is a person's choice (Settings > Display); DisplayProvider sets it, 640 otherwise.
// With the side menu on a wide screen (src/layout.ts) the reading column is wider, and screens of tiles use `gridColumn`,
// wider again, so their tiles and rows stand side by side. Without it `gridColumn` is the reading column.
let columnWidth = 640;
let gridWidth = 640;
export const setColumnWidth = (w: number, grid = w) => { columnWidth = w; gridWidth = grid; };
export const column = { width: '100%' as const, get maxWidth() { return columnWidth; }, alignSelf: 'center' as const };
export const gridColumn = { width: '100%' as const, get maxWidth() { return gridWidth; }, alignSelf: 'center' as const };
// The longest line of plain text on a screen as wide as `gridColumn` (an introduction over a list): about 100 letters.
export const TEXT_MAX = 760;
// One calm shadow, only for things that float above the page (sheets, menus, a raised card). Never on lists.
export const shadow = { boxShadow: '0px 8px 24px rgba(42, 33, 14, 0.10)' };

// ---------- Motion ----------
// Slow fades. Breathing is for Simran only. Everything stops when the device asks for less motion.
export const motion = {
  quick: 180, // press and toggle feedback
  fade: 420, // content arriving
  slow: 900, // a sky or a flame changing
  breathe: 5200, // one breath, Simran only
  easeOut: [0.22, 1, 0.36, 1] as const, // cubic-bezier
};
