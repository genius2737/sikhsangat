// Share cards (feat_share_card): a verse or a progress summary drawn as one picture with the app name.
// Pure functions: they return SVG text. Gurmukhi is written through exactly as given (only XML-escaped).
// Original design: cream page, navy band, marigold rule. No sacred symbol is used as decoration.
import { joinClosingMarks } from '../reader/closing.ts';

export const APP_NAME = 'Sangat Saathi';
export const CARD_W = 1080;
export const CARD_H = 1350;
export const WALL_W = 1080; // phone wallpaper (feat_daily_quote), a tall 9:19.5 picture
export const WALL_H = 2340;
const CREAM = '#F5EFE4', NAVY = '#12303F', GOLD = '#F2B134';
const GURMUKHI_FONT = "'Noto Sans Gurmukhi', 'Raavi', 'Gurmukhi MN', sans-serif";
const LATIN_FONT = "'DM Sans', 'Noto Sans Devanagari', 'Segoe UI', Arial, sans-serif";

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

const lines = (rows: string[], x: number, y: number, size: number, gap: number, fill: string, font: string, weight = 400) =>
  rows.map((r, i) => `<text x="${x}" y="${y + i * gap}" font-size="${size}" font-family="${font}" font-weight="${weight}" fill="${fill}" text-anchor="middle">${esc(r)}</text>`).join('');

function frame(inner: string, caption: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${CARD_W}" height="${CARD_H}" viewBox="0 0 ${CARD_W} ${CARD_H}">`
    + `<rect width="${CARD_W}" height="${CARD_H}" fill="${CREAM}"/>`
    + `<rect x="0" y="0" width="${CARD_W}" height="150" fill="${NAVY}"/>`
    + `<text x="${CARD_W / 2}" y="94" font-size="48" font-family="${LATIN_FONT}" font-weight="700" fill="${CREAM}" text-anchor="middle">${esc(APP_NAME)}</text>`
    + `<rect x="440" y="150" width="200" height="8" fill="${GOLD}"/>`
    + inner
    + `<rect x="0" y="${CARD_H - 120}" width="${CARD_W}" height="120" fill="${NAVY}"/>`
    + `<text x="${CARD_W / 2}" y="${CARD_H - 50}" font-size="32" font-family="${LATIN_FONT}" fill="${CREAM}" text-anchor="middle">${esc(caption)}</text>`
    + `</svg>`;
}

// At most max rows; a cut text ends with a mark, so nobody takes a part for the whole verse.
const clip = (rows: string[], max: number) => rows.length > max ? [...rows.slice(0, max - 1), rows[max - 1] + ' …'] : rows;

export type CardVerse = { gurmukhi: string; english?: string; ang?: number };

export function verseCardSvg(v: CardVerse): string {
  const g = clip(wrap(joinClosingMarks(v.gurmukhi), 22), 6);
  const e = v.english ? clip(wrap(v.english, 46), 6) : [];
  const gy = 330, gGap = 120;
  const ey = gy + g.length * gGap + 40;
  const inner = lines(g, CARD_W / 2, gy, 84, gGap, NAVY, GURMUKHI_FONT, 700)
    + lines(e, CARD_W / 2, ey, 36, 54, '#4A5B66', LATIN_FONT);
  return frame(inner, v.ang ? `Ang ${v.ang}` : 'Gurbani');
}

// Wallpaper (feat_daily_quote): the same look as the verse card, made tall for a phone. The upper third is left clear
// for the lock-screen clock. Gurmukhi is written through exactly as given (only XML-escaped); meaning is optional.
export function wallpaperSvg(v: CardVerse): string {
  const g = wrap(v.gurmukhi, 20).slice(0, 7);
  const e = v.english ? wrap(v.english, 38).slice(0, 7) : [];
  const gy = 1000, gGap = 128;
  const ey = gy + g.length * gGap + 50;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WALL_W}" viewBox="0 0 ${WALL_W} ${WALL_H}">`
    + `<rect width="${WALL_W}" height="${WALL_H}" fill="${NAVY}"/>`
    + lines(g, WALL_W / 2, gy, 88, gGap, CREAM, GURMUKHI_FONT, 700)
    + `<rect x="440" y="${gy - 150}" width="200" height="8" fill="${GOLD}"/>`
    + lines(e, WALL_W / 2, ey, 38, 58, '#D9D2C2', LATIN_FONT)
    + `<text x="${WALL_W / 2}" y="${WALL_H - 200}" font-size="34" font-family="${LATIN_FONT}" fill="${GOLD}" text-anchor="middle">${esc((v.ang ? `Ang ${v.ang}  ·  ` : '') + APP_NAME)}</text>`
    + `</svg>`;
}
export type CardProgress = { title: string; done: number; total: number; line?: string };

export function progressCardSvg(p: CardProgress): string {
  const total = Math.max(1, p.total), done = Math.max(0, Math.min(p.done, total));
  const barX = 140, barW = CARD_W - 280, barY = 640;
  const inner = `<text x="${CARD_W / 2}" y="400" font-size="44" font-family="${LATIN_FONT}" fill="#4A5B66" text-anchor="middle">${esc(p.title)}</text>`
    + `<text x="${CARD_W / 2}" y="560" font-size="140" font-family="${LATIN_FONT}" font-weight="700" fill="${NAVY}" text-anchor="middle">${done} / ${total}</text>`
    + `<rect x="${barX}" y="${barY}" width="${barW}" height="36" rx="18" fill="#E3D9C4"/>`
    + `<rect x="${barX}" y="${barY}" width="${Math.round(barW * done / total)}" height="36" rx="18" fill="${GOLD}"/>`
    + (p.line ? lines(wrap(p.line, 40).slice(0, 3), CARD_W / 2, 780, 38, 56, NAVY, LATIN_FONT) : '');
  return frame(inner, 'Learning on ' + APP_NAME);
}

export const cardFileName = (kind: 'verse' | 'progress' | 'wallpaper', when = new Date()) =>
  `sangat-saathi-${kind}-${when.getFullYear()}${String(when.getMonth() + 1).padStart(2, '0')}${String(when.getDate()).padStart(2, '0')}`;

// Phones: this page draws the card on a canvas and posts it back as a PNG data address ('error' if it cannot).
export const rasterHtml = (svg: string) => `<!doctype html><meta charset="utf-8"><body><script>
var send = function (m) { window.ReactNativeWebView.postMessage(m); };
var img = new Image();
img.onload = function () {
  try {
    var c = document.createElement('canvas'); c.width = ${CARD_W}; c.height = ${CARD_H};
    c.getContext('2d').drawImage(img, 0, 0, ${CARD_W}, ${CARD_H});
    send(c.toDataURL('image/png'));
  } catch (e) { send('error'); }
};
img.onerror = function () { send('error'); };
img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(${JSON.stringify(svg).replace(/</g, '\\u003c')});
</script>`;

export const pngBase64 = (message: string) => message.startsWith('data:image/png;base64,') ? message.slice(22) : null;
