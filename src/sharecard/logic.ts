// Share cards (feat_share_card): a verse or a progress summary drawn as one picture with the app name.
// Pure functions: they return SVG text. Gurmukhi is written through exactly as given (only XML-escaped).
// Original design: cream page, navy band, marigold rule. No sacred symbol is used as decoration.
import { joinClosingMarks, tidyMeaning } from '../reader/closing.ts';

export const APP_NAME = 'Sangat Saathi';
export const CARD_W = 1080;
export const CARD_H = 1350;
export const WALL_W = 1080; // phone wallpaper (feat_daily_quote), a tall 9:19.5 picture
export const WALL_H = 2340;
const CREAM = '#F5EFE4', NAVY = '#12303F', GOLD = '#F2B134';

// The app's own letters first (src/theme.ts fonts), the device's behind them: Gurbani in the reading face, everything else
// in the plain one, Hindi in its own. Each family carries its own weight, so no weight is written beside it.
export const CARD_FONTS = ['TiroGurmukhi_400Regular', 'MuktaMahee_400Regular', 'MuktaMahee_600SemiBold', 'Mukta_400Regular'] as const;
export type CardFont = (typeof CARD_FONTS)[number];
export const GURBANI_FONT = "TiroGurmukhi_400Regular, 'Noto Sans Gurmukhi', Raavi, 'Gurmukhi MN', serif";
export const cardFont = (words: string, strong = false) => (/[\u0904-\u0939\u093E-\u094D]/.test(words)
  ? "Mukta_400Regular, 'Noto Sans Devanagari', Mangal, sans-serif"
  : `${strong ? 'MuktaMahee_600SemiBold' : 'MuktaMahee_400Regular'}, 'Noto Sans Gurmukhi', Raavi, 'Gurmukhi MN', 'Segoe UI', Arial, sans-serif`);
export const fontsIn = (svg: string): CardFont[] => CARD_FONTS.filter((f) => svg.includes(`font-family="${f}`));
// The font files written into the picture itself (base64), so it draws the same on every device.
export const putFonts = (svg: string, data: Partial<Record<CardFont, string>>) => {
  const faces = CARD_FONTS.filter((f) => data[f]).map((f) => `@font-face{font-family:${f};src:url(data:font/ttf;base64,${data[f]}) format('truetype')}`).join('');
  return faces ? svg.replace(/^<svg[^>]*>/, (open) => `${open}<defs><style>${faces}</style></defs>`) : svg;
};

export const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Greedy word wrap by character count (Gurmukhi words are about the same width as Latin ones at these sizes).
export function wrap(text: string, max: number): string[] {
  const out: string[] = [];
  let line = '';
  for (const w of text.split(/[ \t\r\n]+/).filter(Boolean)) {
    if (line && (line + ' ' + w).length > max) { out.push(line); line = w; } else line = line ? line + ' ' + w : w;
  }
  if (line) out.push(line);
  return out;
}

const lines = (rows: string[], x: number, y: number, size: number, gap: number, fill: string, font?: string) =>
  rows.map((r, i) => `<text x="${x}" y="${y + i * gap}" font-size="${size}" font-family="${font ?? cardFont(r)}" fill="${fill}" text-anchor="middle">${esc(r)}</text>`).join('');

function frame(inner: string, caption: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${CARD_W}" height="${CARD_H}" viewBox="0 0 ${CARD_W} ${CARD_H}">`
    + `<rect width="${CARD_W}" height="${CARD_H}" fill="${CREAM}"/>`
    + `<rect x="0" y="0" width="${CARD_W}" height="150" fill="${NAVY}"/>`
    + `<text x="${CARD_W / 2}" y="94" font-size="48" font-family="${cardFont(APP_NAME, true)}" fill="${CREAM}" text-anchor="middle">${esc(APP_NAME)}</text>`
    + `<rect x="440" y="150" width="200" height="8" fill="${GOLD}"/>`
    + inner
    + `<rect x="0" y="${CARD_H - 120}" width="${CARD_W}" height="120" fill="${NAVY}"/>`
    + `<text x="${CARD_W / 2}" y="${CARD_H - 50}" font-size="32" font-family="${cardFont(caption)}" fill="${CREAM}" text-anchor="middle">${esc(caption)}</text>`
    + `</svg>`;
}

// At most max rows; a cut text ends with a mark, so nobody takes a part for the whole verse.
const clip = (rows: string[], max: number) => rows.length > max ? [...rows.slice(0, max - 1), rows[max - 1] + ' …'] : rows;

// The biggest of a few sizes at which the whole text fits `room` px: Gurbani and its meaning are made smaller, never cut.
// `width` is the row's width in letters at the first size. Only a text too long even for the smallest is cut, with the mark.
type Block = { rows: string[]; size: number; gap: number; cut?: boolean };
export function fitBlock(text: string, width: number, room: number, sizes: readonly number[], leading: number): Block {
  const at = (size: number): Block => ({ rows: wrap(text, Math.floor((width * sizes[0]) / size)), size, gap: Math.round(size * leading) });
  for (const size of sizes) { const b = at(size); if (b.rows.length * b.gap <= room) return b; }
  const last = at(sizes[sizes.length - 1]);
  return { ...last, rows: clip(last.rows, Math.max(1, Math.floor(room / last.gap))), cut: true };
}
// A Punjabi or Hindi meaning written as the reader shows it, with the room its vowel signs need.
export const isIndic = (s: string) => /[\u0900-\u0a7f]/.test(s);
export const cardMeaning = (s: string) => (isIndic(s) ? tidyMeaning(s) : s);

// The line and its meaning under it, between the first baseline and `end`: the line takes less room only when its meaning would
// otherwise not be whole.
type Look = { width: number; sizes: readonly number[]; leading: number };
function pair(v: CardVerse, y: number, end: number, line: Look, small: Look, rooms: readonly number[], between: number) {
  const m = cardMeaning(v.english ?? '');
  const at = (room: number) => {
    const g = fitBlock(joinClosingMarks(v.gurmukhi), line.width, room, line.sizes, line.leading), ey = y + g.rows.length * g.gap + between;
    return { g, ey, e: m ? fitBlock(m, small.width, end - ey, small.sizes, isIndic(m) ? 1.7 : small.leading) : null };
  };
  return rooms.map(at).find((x) => !x.g.cut && !x.e?.cut) ?? at(rooms[0]);
}

export type CardVerse = { gurmukhi: string; english?: string; ang?: number; angWord?: string };

export function verseCardSvg(v: CardVerse): string {
  const gy = 330;
  const { g, e, ey } = pair(v, gy, CARD_H - 120, { width: 22, sizes: [84, 74, 64, 56, 48], leading: 1.43 }, { width: 46, sizes: [36, 32, 28, 24], leading: 1.5 }, [720, 600, 500, 420, 340], 40);
  const inner = lines(g.rows, CARD_W / 2, gy, g.size, g.gap, NAVY, GURBANI_FONT)
    + (e ? lines(e.rows, CARD_W / 2, ey, e.size, e.gap, '#4A5B66') : '');
  return frame(inner, v.ang ? `${v.angWord ?? 'Ang'} ${v.ang}` : 'Gurbani');
}

// Wallpaper (feat_daily_quote): the same look as the verse card, made tall for a phone. The upper third is left clear
// for the lock-screen clock. Gurmukhi is written through exactly as given (only XML-escaped); meaning is optional.
export function wallpaperSvg(v: CardVerse): string {
  const gy = 1000;
  const { g, e, ey } = pair(v, gy, WALL_H - 240, { width: 20, sizes: [88, 78, 68, 60, 52], leading: 1.46 }, { width: 38, sizes: [38, 34, 30, 26], leading: 1.53 }, [900, 760, 640, 520], 50);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WALL_W}" height="${WALL_H}" viewBox="0 0 ${WALL_W} ${WALL_H}">`
    + `<rect width="${WALL_W}" height="${WALL_H}" fill="${NAVY}"/>`
    + lines(g.rows, WALL_W / 2, gy, g.size, g.gap, CREAM, GURBANI_FONT)
    + `<rect x="440" y="${gy - 150}" width="200" height="8" fill="${GOLD}"/>`
    + (e ? lines(e.rows, WALL_W / 2, ey, e.size, e.gap, '#D9D2C2') : '')
    + `<text x="${WALL_W / 2}" y="${WALL_H - 200}" font-size="34" font-family="${cardFont(v.angWord ?? '')}" fill="${GOLD}" text-anchor="middle">${esc((v.ang ? `${v.angWord ?? 'Ang'} ${v.ang}  ·  ` : '') + APP_NAME)}</text>`
    + `</svg>`;
}
export type CardProgress = { title: string; done: number; total: number; line?: string };

export function progressCardSvg(p: CardProgress): string {
  const total = Math.max(1, p.total), done = Math.max(0, Math.min(p.done, total));
  const barX = 140, barW = CARD_W - 280, barY = 640;
  const inner = `<text x="${CARD_W / 2}" y="400" font-size="44" font-family="${cardFont(p.title)}" fill="#4A5B66" text-anchor="middle">${esc(p.title)}</text>`
    + `<text x="${CARD_W / 2}" y="560" font-size="140" font-family="${cardFont('', true)}" fill="${NAVY}" text-anchor="middle">${done} / ${total}</text>`
    + `<rect x="${barX}" y="${barY}" width="${barW}" height="36" rx="18" fill="#E3D9C4"/>`
    + `<rect x="${barX}" y="${barY}" width="${Math.round(barW * done / total)}" height="36" rx="18" fill="${GOLD}"/>`
    + (p.line ? lines(wrap(p.line, 40).slice(0, 3), CARD_W / 2, 780, 38, 56, NAVY) : '');
  return frame(inner, 'Learning on ' + APP_NAME);
}

export const cardFileName = (kind: 'verse' | 'progress' | 'wallpaper', when = new Date()) =>
  `sangat-saathi-${kind}-${when.getFullYear()}${String(when.getMonth() + 1).padStart(2, '0')}${String(when.getDate()).padStart(2, '0')}`;

// Phones: this page draws the card on a canvas and posts it back as a PNG data address ('error' if it cannot).
export const rasterHtml = (svg: string, w = CARD_W, h = CARD_H) => `<!doctype html><meta charset="utf-8"><body><script>
var send = function (m) { window.ReactNativeWebView.postMessage(m); };
var img = new Image();
img.onload = function () {
  try {
    var c = document.createElement('canvas'); c.width = ${w}; c.height = ${h};
    c.getContext('2d').drawImage(img, 0, 0, ${w}, ${h});
    send(c.toDataURL('image/png'));
  } catch (e) { send('error'); }
};
img.onerror = function () { send('error'); };
img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(${JSON.stringify(svg).replace(/</g, '\\u003c')});
</script>`;

export const pngBase64 = (message: string) => message.startsWith('data:image/png;base64,') ? message.slice(22) : null;
