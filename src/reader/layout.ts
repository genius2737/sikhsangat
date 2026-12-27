// How the reader shares the screen between Gurbani and its controls. Pure: no imports, so scripts/test-reader.mjs runs
// it in Node. The rule: Gurbani keeps at least TEXT_SHARE of the screen's height, at every text size. The bar and the
// player take what is left: the player folds to one line, the bar stays one row and its words stop growing, and a panel
// the reader opens (Text, Find, the whole player) scrolls inside the room there is.
export const TEXT_SHARE = 0.6;
export const PLAYER_LINE = 62; // the player folded to one line: a 48 px button and the bar's own padding
export const BAR_ROW = 52; // a bar button, never less
export const BAR_TEXT = 14; // the bar's words at the normal size
export const BAR_TEXT_MIN = 11; // smaller than this is not readable: the icons stand alone (each keeps its spoken name)
export const BAR_TEXT_GROW = 1.3; // the most the bar's words follow the app text size
const TOUCH = 48;
const GAP = 4;
const SIDES = 16; // the bar's padding, left and right together
const ICON = 22; // the icon and the space under it
const PANEL_MIN = 150; // a panel with less room than this takes the bar's place too

export type ReaderOpen = 'none' | 'panel' | 'player'; // panel: Text or Find; player: the whole player
export type ReaderRoom = {
  window: number; // the window's height
  area: number; // the height the reader itself has (under the title)
  width: number; // the width of the bar
  inset: number; // the phone's bottom edge
  labels: string[]; // the bar's words
  scale: number; // app text size x the phone's own text size
  player: boolean; // there is a recording to play
  playLabel?: string; // the word under Play when it stands in the bar
  floating?: number; // height of the app's floating mini player over this reader, 0 for none
  strip: boolean; // a Follow along or Read aloud strip is showing
  open: ReaderOpen;
};
export type ReaderLayout = {
  text: number; // the least height Gurbani has
  controls: number; // the most height everything under it may take
  bar: { show: boolean; height: number; size: number; lines: 0 | 1 | 2; scroll: boolean }; // lines 0: icons only
  player: 'none' | 'line' | 'full' | 'button'; // button: Play stands in the bar, there is no room for the line
  playerMax: number; stripMax: number; panelMax: number;
  spare: number; // what is left over, for a short note
};

// How wide a word is drawn, about: Gurmukhi and Devanagari letters are wider, and their vowel signs take no width.
const wide = (s: string) => /[\u0900-\u097F\u0A00-\u0A7F]/.test(s);
const widthOf = (s: string, size: number) => [...s.normalize('NFC').replace(/[\u0A01\u0A02\u0A3C\u0A41-\u0A4D\u0A70\u0A71\u0900-\u0902\u093C\u0941-\u0948\u094D]/g, '')].length * size * (wide(s) ? 0.72 : 0.56);
const lineHeight = (labels: string[], size: number) => Math.ceil(size * (labels.some(wide) ? 1.9 : 1.43));
// Two lines may break at a space or after a hyphen.
// (No look-behind in the pattern: Safari before 16.4 cannot read one, and then no page of the website opens there.)
const words = (s: string) => s.match(/[^\s-]+-*|-+/g) ?? [];
const fits = (label: string, size: number, room: number, lines: 1 | 2) => {
  if (widthOf(label, size) <= room) return true;
  // As many words as fit on the first line, as the screen breaks them; the rest on the second.
  const w = words(label);
  let k = w.length - 1;
  while (k > 1 && widthOf(w.slice(0, k).join(' '), size) > room) k--;
  return lines === 2 && k > 0 && widthOf(w.slice(0, k).join(' '), size) <= room && widthOf(w.slice(k).join(' '), size) <= room;
};

const barHeight = (inside: number, inset: number) => 7 + inside + Math.max(inset, 6); // the top line and padding, a row, the bottom edge

function barFor(r: ReaderRoom, most: number): ReaderLayout['bar'] {
  const n = Math.max(1, r.labels.length);
  const each = (r.width - SIDES - GAP * (n - 1)) / n;
  const scroll = each < TOUCH; // more buttons than fit at 48 px: the row moves sideways, it never wraps
  const room = Math.max(TOUCH, each) - 6;
  const top = BAR_TEXT * Math.min(Math.max(r.scale, 1), BAR_TEXT_GROW);
  for (let size = top; size >= BAR_TEXT_MIN; size -= 0.5) {
    for (const lines of [1, 2] as const) {
      const height = barHeight(Math.max(BAR_ROW, ICON + lines * lineHeight(r.labels, size)), r.inset);
      if (height <= most && r.labels.every((l) => fits(l, size, room, lines))) return { show: true, height, size, lines, scroll };
    }
  }
  return { show: true, height: barHeight(BAR_ROW, r.inset), size: 0, lines: 0, scroll };
}

export function readerLayout(r: ReaderRoom): ReaderLayout {
  // While the phone's keyboard is up the reader has less than that share of the screen: then the share is of what is left.
  // Where a screen's own row above the text (the Ang box) leaves only just the share, the bar still gets its one row.
  const least = barHeight(BAR_ROW, r.inset);
  const share = Math.ceil(r.window * TEXT_SHARE);
  const text = r.area >= share ? Math.min(share, r.area - least) : Math.ceil(r.area * TEXT_SHARE);
  const controls = Math.max(0, r.area - text);
  // Another recording plays in the floating mini player: it stands on the same room.
  const floating = r.floating ?? 0;
  return readerLayoutIn(r, text, Math.max(0, controls - floating), least);
}

function readerLayoutIn(r: ReaderRoom, text: number, controls: number, least: number): ReaderLayout {
  const lineToo = r.player && !(r.strip && controls < least + PLAYER_LINE + 90) && controls >= least + PLAYER_LINE;
  const open = r.open === 'player' && !r.player ? 'none' : r.open;
  if (open !== 'none') {
    const bar = barFor(r, controls);
    const show = controls - bar.height >= PANEL_MIN;
    const max = controls - (show ? bar.height : 0);
    return {
      text, controls, bar: { ...bar, show, height: show ? bar.height : 0 },
      player: open === 'player' ? 'full' : 'none', playerMax: open === 'player' ? max : 0, panelMax: open === 'panel' ? max : 0, stripMax: 0,
      spare: 0,
    };
  }
  const labels = r.player && !lineToo ? [r.playLabel ?? '', ...r.labels] : r.labels;
  const bar = barFor({ ...r, labels }, controls - (lineToo ? PLAYER_LINE : 0) - (r.strip ? Math.min(90, controls - least - (lineToo ? PLAYER_LINE : 0)) : 0));
  const left = Math.max(0, controls - bar.height - (lineToo ? PLAYER_LINE : 0));
  return {
    text, controls, bar, player: !r.player ? 'none' : lineToo ? 'line' : 'button', playerMax: lineToo ? PLAYER_LINE : 0,
    stripMax: r.strip ? left : 0, panelMax: 0, spare: r.strip ? 0 : left,
  };
}

// The folded player's words follow the app text size only as far as the bar's do, so the line stays one line high.
export const barText = (size: number, scale: number) => size * Math.min(Math.max(scale, 1), BAR_TEXT_GROW);

// The bar and the player step aside while the person scrolls on through the text, and come back on a scroll up, a tap,
// at the start and at the end. `from` is where the present direction began. Scrolls the reader makes itself (following a
// recording, auto-scroll, going to a line) change nothing.
export const TUCK_AFTER = 32;
export type Tuck = { hidden: boolean; from: number };
export function tuckAfterScroll(was: Tuck, s: { y: number; viewport: number; content: number; controls: number; byHand: boolean }): Tuck {
  if (!s.byHand) return { hidden: was.hidden, from: s.y };
  // Shown at the end: showing them takes height from the text, so that height is allowed for or they would flicker.
  if (s.y <= 24 || (s.content > 0 && s.y + s.viewport >= s.content - 80 - s.controls)) return { hidden: false, from: s.y };
  if (was.hidden) {
    const from = Math.max(was.from, s.y);
    return from - s.y > TUCK_AFTER ? { hidden: false, from: s.y } : { hidden: true, from };
  }
  const from = Math.min(was.from, s.y);
  return s.y - from > TUCK_AFTER ? { hidden: true, from: s.y } : { hidden: false, from };
}

// L1: a recording that has not started after this long is said to need another tap, instead of a button that turns on.
export const SLOW_START_MS = 5_000;
export const waitingLong = (since: number, now: number) => since > 0 && now - since >= SLOW_START_MS;
