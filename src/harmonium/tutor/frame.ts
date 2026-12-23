// The drawn harmonium (feat_harm_drawn): the measurements of the instrument for a given box, held upright or sideways.
// Pure code with no imports, so src/harmonium/tutor/frame.test.mjs runs it in Node. The key numbers mirror
// src/harmonium/logic.ts (37 keys, 22 white, black keys 0.7 of a white key); the tests check they still agree.
//
// Seen from where the player sits, top to bottom: the bellows at the back, the board with the row of stops, the keys,
// and the front rail. Wooden cheeks close the two ends. When not every key fits, the cheeks are wide enough for a
// 48 point button each that moves the keys lower or higher.

export const WHITE_KEYS = 22;
export const KEY_COUNT = 37;
export const BLACK_RATIO = 0.7;
export const MIN_TOUCH = 48; // MIN_TOUCH in src/theme.ts
export const MIN_KEY = 44; // the smallest key a finger can find (black keys included)
export const MIN_WHITE = Math.ceil(MIN_KEY / BLACK_RATIO); // 63
export const FIT_MIN_WHITE = 36; // "fit all keys" (feat_harm_guided) may narrow the keys to this
export const MAX_WHITE = 110;
export const MIN_KEYS_H = 72; // the keys never get shorter than this, even in a very small box
export const THIN_CHEEK = 10;

export type Orientation = 'upright' | 'sideways';
export const orientationOf = (width: number, height: number): Orientation => (width > height ? 'sideways' : 'upright');

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const num = (v: unknown, fallback = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : fallback);

export type Stop = { cx: number; cy: number; r: number; drone: boolean };
export type Frame = {
  orientation: Orientation;
  width: number;
  height: number; // bellowsH + boardH + keysH + railH
  bellowsH: number; // the folded bellows at the back
  boardH: number; // the board that carries the stops
  keysH: number;
  railH: number; // the front rail under the keys
  cheekW: number; // each end
  keysX: number; // where the window of keys starts inside the body
  keysW: number; // the window of keys (whole white keys only)
  whiteW: number;
  visibleWhites: number;
  fitsAll: boolean;
  stops: Stop[];
};

// Heights. Upright, the bellows and the board are taller (there is height to spare and the instrument reads as a box);
// sideways the keys get nearly everything.
function heights(o: Orientation, h: number) {
  const bellowsH = o === 'sideways' ? clamp(Math.round(h * 0.09), 10, 26) : clamp(Math.round(h * 0.16), 14, 56);
  const boardH = o === 'sideways' ? clamp(Math.round(h * 0.11), 18, 34) : clamp(Math.round(h * 0.13), 20, 40);
  const railH = clamp(Math.round(h * 0.05), 6, 14);
  const keysH = Math.max(MIN_KEYS_H, Math.round(h) - bellowsH - boardH - railH);
  return { bellowsH, boardH, railH, keysH };
}

// How many whole white keys fit in `avail`, and how wide each is. The learner's own size (minWhite) is never shrunk,
// except to FIT_MIN_WHITE when they chose to fit all keys and all 22 can fit at that size.
function keyRow(avail: number, minWhite: number, fit: boolean) {
  const own = Math.max(MIN_WHITE, Math.round(minWhite) || 0);
  const least = fit && avail / WHITE_KEYS >= FIT_MIN_WHITE ? Math.min(own, FIT_MIN_WHITE) : own;
  const per = avail / WHITE_KEYS;
  if (per >= least) return { whiteW: Math.min(MAX_WHITE, Math.floor(per)), visible: WHITE_KEYS };
  const visible = Math.max(1, Math.floor(avail / least));
  return { whiteW: Math.max(least, Math.floor(avail / visible)), visible };
}

// A real harmonium has a row of stops: most open a set of reeds, a few at the ends hold a drone. The count follows
// the width (about one knob for every 64 points of keys), never fewer than 3 or more than 11.
export function stopsFor(x: number, w: number, boardY: number, boardH: number): Stop[] {
  const n = clamp(Math.floor(w / 64), 3, 11);
  const r = clamp(Math.round(boardH * 0.3), 5, 11);
  const step = w / n;
  return Array.from({ length: n }, (_, i) => ({
    cx: Math.round(x + step * (i + 0.5)), cy: Math.round(boardY + boardH / 2), r, drone: n >= 5 && (i === 0 || i === n - 1),
  }));
}

export function harmoniumFrame(opts: { width: unknown; height: unknown; orientation?: Orientation; minWhite?: unknown; fit?: boolean }): Frame {
  const width = Math.max(0, Math.round(num(opts.width)));
  const height = Math.max(0, num(opts.height));
  const orientation = opts.orientation ?? orientationOf(width, height);
  const minWhite = num(opts.minWhite, MIN_WHITE);
  const fit = !!opts.fit;
  const hs = heights(orientation, height);

  // Try thin cheeks first; if not every key fits, the cheeks widen to hold the two buttons and the row is worked out again.
  let cheekW = THIN_CHEEK;
  let row = keyRow(Math.max(0, width - 2 * cheekW), minWhite, fit);
  if (row.visible < WHITE_KEYS) {
    cheekW = MIN_TOUCH;
    row = keyRow(Math.max(0, width - 2 * cheekW), minWhite, fit);
  }
  const keysW = row.visible * row.whiteW;
  // What is left over widens the cheeks, so the wood always fills the box and the keys sit in the middle.
  const spare = Math.max(0, width - 2 * cheekW - keysW);
  cheekW += Math.floor(spare / 2);
  const keysX = cheekW + (spare % 2);
  const boardY = hs.bellowsH;
  return {
    orientation, width, height: hs.bellowsH + hs.boardH + hs.keysH + hs.railH, ...hs,
    cheekW, keysX, keysW, whiteW: row.whiteW, visibleWhites: row.visible, fitsAll: row.visible >= WHITE_KEYS,
    stops: stopsFor(keysX, keysW, boardY, hs.boardH),
  };
}

// ---------- the window of keys ----------
// x is how far the window has moved along the full row of keys (0 = the lowest key at the left edge).
const total = (whiteW: number) => WHITE_KEYS * whiteW;
export const maxStart = (whiteW: number, viewW: number) => Math.max(0, total(whiteW) - viewW);
// Always a whole number of white keys, so a key is never cut in half at the left edge.
export const snapStart = (x: number, whiteW: number, viewW: number) =>
  whiteW > 0 ? clamp(Math.round(num(x) / whiteW) * whiteW, 0, maxStart(whiteW, viewW)) : 0;

// Keep a key in view: if it is already inside the window nothing moves, otherwise it comes to the middle.
export function follow(x: number, keyLeft: number, keyW: number, whiteW: number, viewW: number): number {
  if (keyLeft >= x && keyLeft + keyW <= x + viewW) return x;
  return snapStart(keyLeft + keyW / 2 - viewW / 2, whiteW, viewW);
}

// The cheek buttons: one octave (7 white keys) at a time, or the whole window when it shows fewer keys than that.
export function step(x: number, dir: -1 | 1, whiteW: number, viewW: number): number {
  const by = Math.min(7, Math.max(1, Math.floor(viewW / whiteW) - 1)) * whiteW;
  return snapStart(x + dir * by, whiteW, viewW);
}
export const canStep = (x: number, dir: -1 | 1, whiteW: number, viewW: number) =>
  dir < 0 ? x > 0 : x < maxStart(whiteW, viewW);

// ---------- drawing ----------
// The bellows: pleat lines across the back. `open` (0 to 1) spreads them a little while air is being used, as the
// bellows open when the player is pumping. Returned as y positions inside the bellows band.
export function bellowsFolds(h: number, open: number): number[] {
  const n = clamp(Math.floor(h / 5), 2, 9);
  const o = clamp(num(open), 0, 1);
  const top = h * (0.28 - 0.2 * o); // the folds spread up into the band as it opens
  const span = h - 2 - top;
  return Array.from({ length: n }, (_, i) => Math.round((top + (span * (i + 1)) / (n + 1)) * 10) / 10);
}

// Wood grain: a few long, gently wavy lines along the board. The same seed always gives the same grain, so the
// instrument never shimmers between renders. Each path stays inside the w x h box.
export function grainPaths(w: number, h: number, seed: number, count: number): string[] {
  let s = (Math.abs(Math.floor(num(seed))) % 2147483646) + 1;
  const rand = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  const out: string[] = [];
  if (!(w > 0 && h > 0)) return out;
  const n = clamp(Math.round(count), 0, 40);
  for (let i = 0; i < n; i++) {
    const y0 = h * (0.1 + 0.8 * rand());
    const amp = Math.min(h * 0.08, 3) * (0.4 + rand());
    const waves = 1 + Math.floor(rand() * 3);
    const seg = w / (waves * 2);
    let d = `M0 ${y0.toFixed(1)}`;
    for (let k = 0; k < waves * 2; k++) {
      const yy = clamp(y0 + (k % 2 ? -amp : amp), 0.5, h - 0.5);
      d += `Q${(seg * (k + 0.5)).toFixed(1)} ${yy.toFixed(1)} ${(seg * (k + 1)).toFixed(1)} ${y0.toFixed(1)}`;
    }
    out.push(d);
  }
  return out;
}

// The light on the next key: two soft bands around it, drawn as plain outlines with falling opacity (no gradient).
export type Glow = { x: number; y: number; w: number; h: number; opacity: number; width: number };
export function glowRings(r: { x: number; y: number; w: number; h: number }, pad = 3): Glow[] {
  return [
    { x: r.x - pad * 2, y: r.y, w: r.w + pad * 4, h: r.h + pad * 2, opacity: 0.35, width: pad * 2 },
    { x: r.x - pad, y: r.y, w: r.w + pad * 2, h: r.h + pad, opacity: 0.85, width: pad },
  ];
}
