// Original icon drawings for <Icon>: path data on a 24 grid. Plain lines; no Sikh sacred symbol is ever an icon.
// No imports, so glyphs.test.mjs can check every icon name the app uses has a drawing.

const circle = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const dot = (x: number, y: number) => `M${x} ${y}h0.01`;
const box = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}Z`;

const RING = circle(12, 12, 9);
const HEART = 'M12 19.5C6.5 15.8 3.5 12.7 3.5 9.2A4.2 4.2 0 0 1 12 7.4a4.2 4.2 0 0 1 8.5 1.8c0 3.5-3 6.600-8.5 10.300Z';
const MARK = 'M6.5 4h11v16.5L12 16l-5.5 4.5Z';
const STAR = 'M12 3.8l2.4 5.1 5.6.7-4.1 3.9 1.1 5.5-5-2.8-5 2.8 1.1-5.5L4 9.6l5.6-.7Z';
const SPEAKER = 'M4 9.5h3.2L12 5.5v13l-4.8-4H4Z';
const NOTE = circle(7, 17.5, 2.5) + 'M9.5 17.5V6l9-2v11.5' + circle(16, 15.5, 2.5);
const PERSON = circle(12, 8, 3.5) + 'M5.5 20c.5-4 3-6.2 6.5-6.2s6 2.2 6.5 6.2';
const OPEN_POTHI = 'M12 7.5C10 5.8 7 5.5 3.5 6v12c3.500-.5 6.500-.2 8.500 1.500 2-1.700 5-2 8.500-1.500V6C17 5.500 14 5.800 12 7.500ZM12 7.500v12';
const CHECK = 'M5 12.5l4.5 4.500L19 7.5';
const GLOBE = RING + 'M3 12h18M12 3c-3 2.5-4 5.5-4 9s1 6.500 4 9M12 3c3 2.500 4 5.500 4 9s-1 6.500-4 9';
const PLAY = 'M8 5.5l11 6.500-11 6.500Z';
const BARS = box(7, 5.5, 2.6, 13, 1) + box(14.4, 5.5, 2.6, 13, 1);

// name -> drawing. `line` is stroked only; `fill` is filled; `knockout` is the colour of lines cut into a fill.
type Glyph = { line?: string; fill?: string; knockout?: string };
const line = (d: string): Glyph => ({ line: d });
// The mark inside a filled shape: paper on a dark shape, night on a light one. In dark mode the icon itself is cream, and a
// paper tick on it was a plain white dot.
export function cutOn(color: string | undefined): string {
  const m = /^#([0-9a-f]{6}|[0-9a-f]{3})/i.exec(color ?? ''); if (!m) return PAPER_CUT;
  const h = m[1].length === 3 ? m[1].replace(/./g, '$&$&') : m[1];
  const [r, g, b] = [0, 2, 4].map((i) => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.36 ? '#0B1E28' : PAPER_CUT;
}
const PAPER_CUT = '#FFFDF8';
const solid = (d: string, cut?: string): Glyph => ({ fill: d, line: cut, knockout: cut ? PAPER_CUT : undefined });

export const GLYPHS = {
  // places and navigation
  home: line('M4 20.5v-9C4 8 8 6.5 12 3.5c4 3 8 4.5 8 8v9ZM9.500 20.500v-5a2.500 2.500 0 0 1 5 0v5'),
  call: line('M6.5 3.5h3l1.5 4.5-2 1.5c1.2 2.6 3 4.4 5.5 5.5l1.5-2 4.5 1.5v3c0 1.5-1 2.5-2.5 2.5C10.5 19.5 4.5 13.5 4 6c0-1.5 1-2.5 2.5-2.5Z'),
  navigate: line('M20 4L4 11l7 2 2 7Z'),
  grid: line(box(4, 4, 6.5, 6.5, 2) + box(13.5, 4, 6.5, 6.5, 3.2) + box(4, 13.5, 6.5, 6.5, 3.2) + box(13.5, 13.5, 6.5, 6.5, 2)),
  wifi: line('M3 9c5-5 13-5 18 0M6.5 13c3-3 8-3 11 0M10 16.5c1.2-1.2 2.8-1.2 4 0M12 19.5h0.01'),
  mala: line([[12, 4], [16.9, 5.9], [19.6, 10.4], [18.9, 15.6], [15, 19.2], [9, 19.2], [5.1, 15.6], [4.4, 10.4], [7.1, 5.9]].map(([x, y]) => circle(x, y, 1.6)).join('')),
  'star-outline': line(STAR),
  diya: line('M3.5 13.500h17c-1 4-4.500 6-8.500 6s-7.500-2-8.500-6ZM12 10.500c-1.700-1.200-2-3.200 0-6 2 2.800 1.700 4.800 0 6Z'),
  book: line(OPEN_POTHI),
  reader: line(box(5, 3.5, 14, 17, 2) + 'M8.500 8h7M8.500 12h7M8.500 16h4'),
  'document-text': line('M6 3.500h8l4 4v13H6ZM14 3.500v4h4M9 12h6M9 16h6'),
  library: line('M5 4.500v15M9 4.500v15M13 5.500l5.500 14M3.500 20.500h17'),
  albums: line(box(4, 8, 16, 12, 2) + 'M6.500 5.500h11M8.500 3h7'),
  bookmark: line(MARK),
  bookmarks: line('M4.5 7.500h10v13L9.500 17l-5 3.500ZM9 4h10.500v13'),
  images: line(box(3.5, 7, 14, 13, 2) + 'M3.500 17l4-4 3.500 3.500 2.500-2.500 4 4M7 4h12a1.500 1.500 0 0 1 1.500 1.500V16' + circle(12.5, 11, 1.2)),
  calendar: line(box(4, 5.5, 16, 15, 2.5) + 'M4 10h16M8.500 3.500v4M15.500 3.500v4'),
  today: solid(box(4, 5.5, 16, 15, 2.5), 'M8 12h4v4H8Z'),
  map: line('M3.500 6.500l5.500-2.500 6 2.500 5.500-2.500v13.500L15 20l-6-2.500-5.500 2.500ZM9 4v13.500M15 6.500V20'),
  pin: line('M12 21c-4.500-4.500-6.500-7.800-6.500-10.800a6.500 6.500 0 0 1 13 0c0 3-2 6.300-6.500 10.800Z' + circle(12, 10, 2.2)),
  earth: line(GLOBE),
  globe: line(GLOBE),
  alarm: line(circle(12, 13, 7.5) + 'M12 9v4l2.5 2M3.5 6.5l3-3M20.5 6.5l-3-3'),
  business: line('M5 20.500V10c0-3.500 3.500-4.500 7-7 3.500 2.500 7 3.500 7 7v10.500M3.500 20.500h17M10 20.500V15a2 2 0 0 1 4 0v5.500M12 9v.01'),
  school: line('M2.500 9.500L12 5l9.500 4.500L12 14ZM6.500 11.500v5c3 2.500 8 2.500 11 0v-5M21.500 9.500V15'),
  newspaper: line(box(3.5, 5, 17, 14, 2) + 'M7 9h5v4H7ZM15 9h2.500M15 13h2.500M7 16h10.500'),
  chatbubbles: line('M4 5h11v8H9l-3.500 3v-3H4ZM18 9h2v8h-1.500v3L15 17h-4.500'),
  'git-network': line(circle(12, 5.5, 2.2) + circle(6, 18, 2.2) + circle(18, 18, 2.2) + 'M12 7.700v4.300M6 15.800V12h12v3.800'),
  'git-compare': line(circle(6, 6, 2.2) + circle(18, 18, 2.2) + 'M6 8.200V14a4 4 0 0 0 4 4h4M18 15.800V10a4 4 0 0 0-4-4h-4'),
  // people
  person: line(PERSON),
  man: line(PERSON),
  woman: line(PERSON),
  body: line(circle(12, 5, 2) + 'M5 9h14M12 9v6M12 15l-3 6M12 15l3 6'),
  walk: line(circle(13, 4.5, 2) + 'M13 8l-2 6M12 9.500l-4 2.500v3M13 9.500l4 3.500M11 14l-3 6.500M11 14l4 3v3.500'),
  people: line(circle(9, 8.5, 3) + 'M3.500 19.500c.4-3.500 2.600-5.500 5.500-5.500s5.100 2 5.500 5.500' + circle(16.500, 9.500, 2.4) + 'M16 14.200c2.600 0 4.200 1.700 4.500 4.800'),
  happy: line(RING + 'M8.500 14.500c1.8 2 5.200 2 7 0' + dot(9, 10) + dot(15, 10)),
  'hand-left': line('M8 12V6a1.500 1.500 0 0 1 3 0v5M11 11V4.500a1.500 1.500 0 0 1 3 0V11M14 11V6a1.500 1.500 0 0 1 3 0v8c0 4-2.500 6.500-6 6.500-2.500 0-4-1.200-6-4.500L3.500 13c-.8-1.800 1.500-2.800 2.500-1.200L8 14.500'),
  'hand-right': line('M16 12V6a1.500 1.500 0 0 0-3 0v5M13 11V4.500a1.500 1.500 0 0 0-3 0V11M10 11V6a1.500 1.500 0 0 0-3 0v8c0 4 2.500 6.500 6 6.500 2.500 0 4-1.200 6-4.500l1.500-3c.8-1.800-1.500-2.800-2.500-1.200L16 14.500'),
  ear: line('M7 9a5.500 5.500 0 0 1 11 0c0 3.500-3.500 4-3.500 7.500a3.500 3.500 0 0 1-7 0M10 9.500a2.500 2.500 0 0 1 5 0c0 1.800-2 2-2.500 3.500'),
  footsteps: line('M8 3.500c1.700 0 2.500 2 2.500 4.500S9.500 12 8 12s-2.500-1.500-2.500-4S6.300 3.500 8 3.500ZM6 15h4a2 2 0 0 1-4 0ZM16 8.500c1.700 0 2.500 2 2.500 4.500S17.500 17 16 17s-2.500-1.500-2.500-4 .8-4.500 2.500-4.500ZM14 20h4a2 2 0 0 1-4 0Z'),
  // sound
  'musical-notes': line(NOTE),
  'musical-note': line(circle(9, 17.5, 3) + 'M12 17.500V4c1 2.500 5 2.500 5.500 6'),
  headset: line('M4.500 14v-2a7.500 7.500 0 0 1 15 0v2' + box(3.5, 13.5, 4, 6.5, 1.8) + box(16.5, 13.5, 4, 6.5, 1.8)),
  mic: line(box(9, 3.5, 6, 11, 3) + 'M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3M8.500 21h7'),
  recording: line(circle(7, 12, 3.8) + circle(17, 12, 3.8) + 'M7 15.800h10'),
  radio: line(box(3.5, 9, 17, 11, 2) + circle(9, 14.5, 3) + 'M15 12.500h3M15 16.500h3M7 9l10-5.500'),
  play: solid(PLAY),
  'play-outline': line(PLAY),
  pause: solid(BARS),
  stop: solid(box(6, 6, 12, 12, 2)),
  'play-circle': solid(RING, 'M10 8.500l5.500 3.500-5.500 3.500Z'),
  'play-circle-outline': line(RING + 'M10 8.500l5.500 3.500-5.500 3.500Z'),
  'pause-circle': solid(RING, 'M10 9v6M14 9v6'),
  'pause-circle-outline': line(RING + 'M10 9v6M14 9v6'),
  'play-back': solid('M11.500 6.500L3.500 12l8 5.500ZM20.500 6.500l-8 5.500 8 5.500Z'),
  'play-forward': solid('M3.500 6.500l8 5.500-8 5.500ZM12.500 6.500l8 5.500-8 5.500Z'),
  'play-skip-back': solid('M18.500 5.500L8.500 12l10 6.500ZM5.500 6v12'),
  'play-skip-forward': solid('M5.500 5.500l10 6.500-10 6.500ZM18.500 6v12'),
  shuffle: line('M3.500 7h3.500l8 10h5.500M3.500 17H7l2.500-3M13.500 10L15 7h5.500M18 4.500L20.500 7 18 9.500M18 14.500l2.500 2.500-2.500 2.500'),
  repeat: line('M4.500 11V9.500a3 3 0 0 1 3-3h12M17 4l2.500 2.500L17 9M19.500 13v1.500a3 3 0 0 1-3 3h-12M7 20l-2.500-2.500L7 15'),
  'volume-high': line(SPEAKER + 'M15 9.500a3.500 3.500 0 0 1 0 5M17.500 7a7 7 0 0 1 0 10'),
  'volume-medium': line(SPEAKER + 'M15 9.500a3.500 3.500 0 0 1 0 5'),
  'volume-low': line(SPEAKER + 'M15 10.500a2 2 0 0 1 0 3'),
  'volume-mute': line(SPEAKER + 'M15.500 9.500l5 5M20.500 9.500l-5 5'),
  // arrows
  'arrow-back': line('M20 12H4.500M10.500 6l-6 6 6 6'),
  'arrow-forward': line('M4 12h15.500M13.500 6l6 6-6 6'),
  'arrow-up': line('M12 20V4.500M6 10.500l6-6 6 6'),
  'arrow-down': line('M12 4v15.500M6 13.500l6 6 6-6'),
  'arrow-up-circle': line(RING + 'M12 16.500v-9M8 11.500l4-4 4 4'),
  'arrow-forward-circle': line(RING + 'M7.500 12h9M12.500 8l4 4-4 4'),
  'chevron-back': line('M14.500 5.500L8 12l6.500 6.500'),
  'chevron-forward': line('M9.500 5.500L16 12l-6.500 6.500'),
  'chevron-up': line('M5.500 14.500L12 8l6.500 6.500'),
  'chevron-down': line('M5.500 9.500L12 16l6.500-6.500'),
  'chevron-down-circle': line(RING + 'M8 10.500l4 4 4-4'),
  'chevron-up-circle': line(RING + 'M8 13.500l4-4 4 4'),
  'return-down-back': line('M19.500 5v6a3 3 0 0 1-3 3H5M9 10l-4 4 4 4'),
  open: line('M11 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-5M14 4h6v6M20 4l-8.500 8.500'),
  download: line('M12 4v11M7 10.500l5 5 5-5M5 20h14'),
  push: line('M12 20V9M7 13.500l5-5 5 5M5 4h14'),
  save: line('M5 4h11l3 3v13H5ZM8 4v5h7V4M8 20v-6h8v6'),
  archive: line(box(3.5, 4.5, 17, 4.5, 1) + 'M5 9v10.500h14V9M10 13h4'),
  refresh: line('M19 12a7 7 0 1 1-2.300-5.200M17.500 3v4.500H13'),
  'refresh-circle': line(RING + 'M16 12a4 4 0 1 1-1.300-3M15.500 6.500v3h-3'),
  link: line('M9.500 14.500l5-5M10.500 7l2-2a4.200 4.200 0 0 1 6 6l-2 2M13.500 17l-2 2a4.200 4.200 0 0 1-6-6l2-2'),
  // marks
  add: line('M12 5v14M5 12h14'),
  remove: line('M5 12h14'),
  close: line('M6 6l12 12M18 6L6 18'),
  'close-circle': solid(RING, 'M9 9l6 6M15 9l-6 6'),
  checkmark: line(CHECK),
  'checkmark-circle': solid(RING, 'M8 12.500l2.800 2.800L16 9.500'),
  checkbox: solid(box(4, 4, 16, 16, 3.5), 'M8 12.500l2.800 2.800L16 9.500'),
  square: line(box(4, 4, 16, 16, 3.5)),
  ellipse: solid(circle(12, 12, 6)),
  'ellipse-outline': line(RING),
  'radio-button-off': line(RING),
  'radio-button-on': { line: RING, fill: circle(12, 12, 4) },
  heart: solid(HEART),
  'heart-outline': line(HEART),
  'heart-dislike': line(HEART + 'M4 4l16 16'),
  'bookmark-filled': solid(MARK),
  star: solid(STAR),
  flag: line('M6 21V4M6 5h11l-2.500 3.500L17 12H6'),
  'information-circle': line(RING + 'M12 11v5.500' + dot(12, 7.8)),
  at: line(circle(12, 12, 3.5) + 'M15.500 8.500v5a2.500 2.500 0 0 0 5 0V12a8.500 8.500 0 1 0-3.500 6.900'),
  // things
  search: line(circle(10.5, 10.5, 6.5) + 'M15.500 15.500L20.500 20.500'),
  // a toothed wheel, so it is never taken for the sun of the Hukamnama
  settings: line(circle(12, 12, 3) + 'M18.7 10.2L21.1 10.4L21.1 13.6L18.7 13.8L18 15.4L19.5 17.3L17.3 19.5L15.4 18L13.8 18.7L13.6 21.1L10.4 21.1L10.2 18.7L8.6 18L6.7 19.5L4.5 17.3L6 15.4L5.3 13.8L2.9 13.6L2.9 10.4L5.3 10.2L6 8.6L4.5 6.7L6.7 4.5L8.6 6L10.2 5.3L10.4 2.9L13.6 2.9L13.8 5.3L15.4 6L17.3 4.5L19.5 6.7L18 8.6Z'),
  options: line('M4 7h9M17 7h3M4 17h3M11 17h9' + circle(15, 7, 2) + circle(9, 17, 2)),
  list: line('M9 6.500h11M9 12h11M9 17.500h11' + dot(4.5, 6.5) + dot(4.5, 12) + dot(4.5, 17.5)),
  eye: line('M2.500 12c2.500-4.500 5.800-6.500 9.500-6.500s7 2 9.500 6.500c-2.500 4.500-5.800 6.500-9.500 6.500S5 16.500 2.500 12Z' + circle(12, 12, 3)),
  key: line(circle(8, 14, 4.5) + 'M11.500 11l8-7.500M16 7.500l2.500 2.500'),
  time: line(RING + 'M12 7v5l3.500 2'),
  sunny: line(circle(12, 12, 4) + 'M12 2.500v2.500M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300L7 7M17 17l1.700 1.700M5.300 18.700L7 17M17 7l1.700-1.700'),
  moon: line('M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10Z'),
  cloud: line('M7 18.500a4 4 0 0 1-.5-8 5.500 5.500 0 0 1 10.600-1A4.500 4.500 0 0 1 17 18.500Z'),
  umbrella: line('M3 12a9 9 0 0 1 18 0ZM12 12v6.500a2 2 0 0 1-4 0'),
  water: line('M12 3.500c4 5 6 8 6 10.800a6 6 0 0 1-12 0c0-2.800 2-5.800 6-10.800Z'),
  flame: line('M12 3c1 4 5.500 5.500 5.500 11a5.500 5.500 0 0 1-11 0c0-2.500 1-4 2.500-5.500 0 2 1 3 2 3.500C10.500 9 11 5.500 12 3Z'),
  flower: line('M12 6c2.500 2 2.500 7 0 10-2.500-3-2.500-8 0-10ZM12 16c-1-3-4.500-5.500-8-5.500.5 4 4 6.500 8 5.500ZM12 16c1-3 4.500-5.500 8-5.500-.5 4-4 6.500-8 5.500ZM6 19.500h12'),
  leaf: line('M5 19C4 11 10 4.500 20 4.500c0 9-5 15-13 14.500M5 19c2.500-5 6-7.500 10-9'),
  brush: line('M20 4c-5 3-8 6-10 9.500l2 2C15.500 13.500 18 10 20 4ZM9 15c-2.500 0-3 2.500-5.500 4.500 3 1.500 7.500.5 7.500-2.500'),
  'color-wand': line('M4 20L15 9M17 3.500v3M17 11.500v1.500M11.500 7H13M20 7h1.500M13.500 3.500L15 5M20 10.500l1.500 1.500'),
  construct: line('M14.500 5a4.500 4.500 0 0 0-4 6.300L4 17.800 6.200 20l6.500-6.500A4.500 4.500 0 0 0 19 8l-3 2.500-2.500-2.500L16 5Z'),
  build: line('M14.500 5a4.500 4.500 0 0 0-4 6.300L4 17.800 6.200 20l6.500-6.500A4.500 4.500 0 0 0 19 8l-3 2.500-2.500-2.500L16 5Z'),
  barbell: line('M3.500 10v4M7 7.500v9M17 7.500v9M20.500 10v4M7 12h10'),
  scale: line('M12 4v16M7 20h10M5 7h14M5 7l-2.500 6a2.800 2.800 0 0 0 5 0ZM19 7l-2.500 6a2.800 2.800 0 0 0 5 0Z'),
  bag: line('M5 8.500h14l-1 12H6ZM9 11V7a3 3 0 0 1 6 0v4'),
  card: line(box(3.5, 5.5, 17, 13, 2.5) + 'M3.500 10h17M7 15h4'),
  car: line('M4 16.500v-4L6 7h12l2 5.500v4ZM4 12.500h16M6.500 16.500v2.500M17.500 16.500v2.500'),
  server: line(box(4, 4.5, 16, 6.5, 2) + box(4, 13, 16, 6.5, 2) + dot(7.5, 7.8) + dot(7.5, 16.3)),
  code: line('M8.500 7L3.500 12l5 5M15.500 7l5 5-5 5'),
  bug: line(box(8, 8, 8, 12, 4) + 'M9.500 8a2.500 2.500 0 0 1 5 0M3.500 9l4.500 2.500M20.500 9L16 11.500M3 15h5M16 15h5M5 21l3.500-3M19 21l-3.5-3'),
  text: line('M5 7V5h14v2M12 5v14M9 19h6'),
  backspace: line('M8.500 5.500H20.500v13h-12L3 12ZM11 9.500l5 5M16 9.500l-5 5'),
  // added in job 69 (names written in double quotes that the first scan missed)
  'add-circle': line(RING + 'M12 8v8M8 12h8'),
  'remove-circle': line(RING + 'M8 12h8'),
  'alert-circle': line(RING + 'M12 7.500v5.500' + dot(12, 16.300)),
  'help-circle': line(RING + 'M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.8.400-1 1-1 1.700' + dot(12, 16.500)),
  'arrow-down-circle': line(RING + 'M12 7.500v9M8 12.500l4 4 4-4'),
  bulb: line('M9 17.500h6M10 20.500h4M8.500 14.500C7 13.300 6 11.600 6 9.500a6 6 0 0 1 12 0c0 2.100-1 3.800-2.500 5v1H8.500Z'),
  'chatbox-ellipses': line('M4 5h16v11H10l-4.500 3.500V16H4Z' + dot(8.500, 10.500) + dot(12, 10.500) + dot(15.500, 10.500)),
  'chatbubble-ellipses': line('M12 4.500c4.700 0 8.500 3 8.500 6.800s-3.800 6.800-8.500 6.800c-1 0-2-.1-2.900-.4L4.500 19.500l1.300-3.600C4.300 14.700 3.500 13.100 3.500 11.300 3.500 7.500 7.300 4.500 12 4.500Z' + dot(8.500, 11.300) + dot(12, 11.300) + dot(15.500, 11.300)),
  'cloud-offline': line('M7 18.500a4 4 0 0 1-.5-8 5.500 5.500 0 0 1 10.600-1A4.500 4.500 0 0 1 17 18.500ZM4 4l16 16'),
  'cloud-upload': line('M7 18.500a4 4 0 0 1-.5-8 5.500 5.500 0 0 1 10.600-1A4.500 4.500 0 0 1 17 18.500M12 19.500v-7M9 15l3-3 3 3'),
  contract: line('M4 9.500h5.500V4M20 9.500h-5.500V4M4 14.500h5.500V20M20 14.500h-5.500V20'),
  expand: line('M4 9.500V4h5.500M20 9.500V4h-5.500M4 14.500V20h5.500M20 14.500V20h-5.500'),
  copy: line(box(8.5, 8.5, 11.5, 11.5, 2) + 'M15.500 8.500V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7.500a2 2 0 0 0 2 2h2.500'),
  create: line('M15.500 4.500l4 4L9 19H5v-4ZM13 7l4 4M4 21h16'),
  flash: line('M13.500 3L5.500 13.500H12L10.500 21l8-10.500H12Z'),
  folder: line('M3.500 6.500a2 2 0 0 1 2-2H10l2 2.500h6.500a2 2 0 0 1 2 2v8.500a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2Z'),
  'folder-open': line('M3.500 18.500V6.500a2 2 0 0 1 2-2H10l2 2.500h5.500a2 2 0 0 1 2 2V10M3.500 18.500L6.500 11h15l-3 7.500Z'),
  'game-controller': line('M7.500 7.500h9c2.500 0 4 2 4.500 5.500.4 3-.5 5-2.200 5-1.500 0-2.300-2-3.800-3H9c-1.500 1-2.300 3-3.800 3C3.500 18 2.600 16 3 13c.5-3.500 2-5.500 4.500-5.500ZM7.500 10.500v3M6 12h3' + dot(15.500, 11) + dot(17, 13)),
  hourglass: line('M6.500 3.500h11M6.500 20.500h11M8 3.500c0 4 1.500 6 4 8.500 2.500-2.500 4-4.500 4-8.500M8 20.500c0-4 1.500-6 4-8.500 2.500 2.500 4 4.500 4 8.500'),
  image: line(box(3.5, 5, 17, 14, 2) + 'M3.500 16l4.500-4.500 4 4 2.500-2.500 6 6' + circle(15.5, 9.5, 1.5)),
  language: line('M3.500 6h9M8 4v2M10.500 6c-.5 3.500-3 6.500-6.500 8M6 9.500c1 2 2.500 3.500 4.500 4.500M12 20l4-9.500 4 9.500M13.500 16.500h5'),
  'lock-closed': line(box(5, 10.5, 14, 10, 2.5) + 'M8 10.500V8a4 4 0 0 1 8 0v2.500M12 14.500v2.500'),
  'log-in': line('M13 4h4.500a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H13M4 12h10M10 8l4 4-4 4'),
  megaphone: line('M4 10v4h3l9 4.500v-13L7 10ZM7 14l1.500 5.500h2.500L10 15M19 9.500v5'),
  'mic-off': line(box(9, 3.5, 6, 11, 3) + 'M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3M8.500 21h7M4 4l16 16'),
  notifications: line('M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 2h-15ZM10 20.500a2 2 0 0 0 4 0'),
  'person-add': line(circle(10, 8, 3.5) + 'M3.500 20c.5-4 3-6.200 6.500-6.200 1.500 0 2.800.4 3.800 1.200M18 13v6M15 16h6'),
  'phone-landscape': line(box(3, 7, 18, 10, 2.5) + 'M17.500 10.500v3'),
  print: line('M7 9V4h10v5M7 17H4.500V9h15v8H17M7 14h10v6.500H7Z'),
  send: line('M4 12L20 4.500 15.500 20l-3.500-6.500ZM12 13.500L20 4.500'),
  share: line(circle(17.5, 5.5, 2.5) + circle(6.5, 12, 2.5) + circle(17.5, 18.5, 2.5) + 'M8.700 10.800l6.600-4M8.700 13.200l6.600 4'),
  'shield-checkmark': line('M12 3.500l7 2.500v5.500c0 4.500-3 7.800-7 9-4-1.200-7-4.500-7-9V6ZM8.500 12l2.500 2.500 4.500-5'),
  speedometer: line('M4 17a8 8 0 1 1 16 0M12 17l3.500-5M7 17h.01M17 17h.01M12 9v.01'),
  'stats-chart': line('M5 20V13M10 20V8M15 20v-5M20 20V4M3.500 20.500h17'),
  'swap-horizontal': line('M4 8.500h15M15.500 5l3.500 3.500-3.500 3.500M20 15.500H5M8.500 12L5 15.500 8.500 19'),
  'swap-vertical': line('M8.500 4v15M5 15.500L8.500 19l3.500-3.500M15.500 20V5M12 8.500L15.500 5 19 8.500'),
  'thumbs-down': line('M8 4.500h8.500a2 2 0 0 1 2 1.600l1.200 6.400a2 2 0 0 1-2 2.400H13.500l.8 3.600a1.800 1.800 0 0 1-3.300 1.300L8 14.500ZM8 4.500H4.500v10H8'),
  trash: line('M4.500 6.500h15M9.500 6.500V4.500h5v2M6.500 6.500l1 13.500h9l1-13.500M10 10.500v6M14 10.500v6'),
  tv: line(box(3, 5, 18, 12, 2) + 'M8 20.500h8M12 17v3.500'),
  unlink: line('M10.500 7l2-2a4.200 4.200 0 0 1 6 6l-2 2M13.500 17l-2 2a4.200 4.200 0 0 1-6-6l2-2M4 4l16 16'),
  videocam: line(box(3, 6.5, 12.5, 11, 2) + 'M15.500 10.500l5.500-3v9l-5.500-3'),
  // Listening (job 74): one drawing for each place, so no two entries on More look alike.
  tanpura: line(circle(8.5, 16.5, 4.5) + 'M11.700 13.300L19 6M17.500 4.500l2.500 2.500M15.500 6.500l2 2' + dot(8.500, 16.500)),
  vaja: line(box(3.500, 9, 17, 10, 2) + 'M3.500 13h17M7.500 13v6M12 13v6M16.500 13v6M6 9V6.500h12V9'),
  'paath-audio': line('M3.500 5.500h9v13h-9ZM6 9.500h4M6 12.500h4M6 15.500h2M15.500 9c1.500 1.800 1.500 4.200 0 6M18.500 6.500c3 3.200 3 7.800 0 11'),
  disc: line(RING + circle(12, 12, 2.5) + 'M12 6a6 6 0 0 0-6 6'),
  sunrise: line('M3 18h18M7 18a5 5 0 0 1 10 0M12 6v3M5 10l2 2M19 10l-2 2'),
} satisfies Record<string, Glyph>;

type Base = keyof typeof GLYPHS;
export type IconName = Base | `${Base}-outline`;

// Names Ionicons draws solid that the app also shows in a "chosen" state.
const SOLID: Record<string, Glyph> = { bookmark: GLYPHS['bookmark-filled'] };
// Other Ionicons names the app uses for a drawing above.
const ALIAS: Record<string, Base> = { location: 'pin' };

export const hasGlyph = (name: string): boolean => {
  const bare = name.replace(/-outline$/, '');
  return name in GLYPHS || bare in GLYPHS || bare in ALIAS;
};

// "x-outline" is always the plain line drawing of x; a bare name may be solid.
export function glyphFor(name: string): Glyph {
  const all = GLYPHS as Record<string, Glyph>;
  if (SOLID[name]) return SOLID[name];
  if (all[name]) return all[name];
  const bare = name.replace(/-outline$/, '');
  return all[bare] ?? all[ALIAS[bare]] ?? all['ellipse-outline'];
}
