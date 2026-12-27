// Learn Harmonium, sideways: the layout maths for the landscape playing screens, when the web version asks the person
// to turn the phone, and the orientation lock that makes sure no other screen stays stuck sideways.
// Pure code with no imports (no React, no Expo), so src/harmonium/landscape.test.mjs runs it in Node.
// The numbers below mirror src/harmonium/logic.ts (22 white keys, black keys 0.7 of a white key) and MIN_TOUCH in
// src/ui.tsx; the tests check they still agree.

export const WHITE_KEYS = 22; // 37 keys from low Sa to top Sa: 22 white, 15 black
export const MIN_KEY = 44; // smallest tap target, in points
export const FIT_MIN_WHITE = 36; // feat_harm_guided "fit all keys": the narrowest white key it will make (black keys are then 25 wide)
export const BLACK_RATIO = 0.7;
export const MIN_WHITE = Math.ceil(MIN_KEY / BLACK_RATIO); // 63: the narrowest white key whose black keys are still 44 wide
export const MAX_WHITE = 110; // on a big screen the whole row fits; past this the keys would only look odd
export const BAR_H = 52; // the small top bar: a 44 pt row plus 8 pt below
export const STRIP_H = 56; // the strip under the keys (MIN_TOUCH, 48 pt, plus its 8 pt margin), only when not every key fits
export const GUTTER = 8;
export const MIN_KEY_H = 120;
export const MAX_KEY_H = 360;
export const PANEL_SHARE = 0.38; // with Settings open, the panel above the keys gets about this share of the room

export type Insets = { top: number; bottom: number; left: number; right: number };
export type LandscapeLayout = {
  whiteW: number; // width of a white key (whole points)
  blackW: number;
  keyH: number;
  visibleWhites: number; // white keys in view at once
  fitsAll: boolean; // every key in view, so the strip is not needed
  keysW: number; // width of the key row on screen
  padLeft: number; // space left of the keys: gutter, notch and any leftover so the row sits in the middle
  padRight: number;
  panelH: number; // height for the settings and lesson panel when it is open (0 when closed)
};

// The key row runs across the whole width between the notches. Every key stays at least 44 points wide: if all 22
// white keys fit at that size they all show, otherwise as many whole keys as fit show and the strip moves along.
// minWhite is the learner's own key size (bigger for little learners and seniors) and is never shrunk.
// fit (the learner chose "Fit all keys"): the keys may go down to FIT_MIN_WHITE so that all 22 show when they can.
// When even that is too narrow the keys keep the learner's own size and scroll, as without the choice.
export function landscapeLayout(o: { width: number; height: number; insets: Insets; minWhite: number; panel: boolean; fit?: boolean }): LandscapeLayout {
  const ins = o.insets;
  const left = GUTTER + Math.max(0, ins.left), right = GUTTER + Math.max(0, ins.right);
  const avail = Math.max(0, o.width - left - right);
  const own = Math.max(MIN_WHITE, Math.round(o.minWhite) || 0);
  const minWhite = o.fit && avail / WHITE_KEYS >= FIT_MIN_WHITE ? Math.min(own, FIT_MIN_WHITE) : own;
  const fit = avail / WHITE_KEYS;
  let whiteW: number, visible: number;
  if (fit >= minWhite) { whiteW = Math.min(MAX_WHITE, Math.floor(fit)); visible = WHITE_KEYS; }
  else { visible = Math.max(1, Math.floor(avail / minWhite)); whiteW = Math.max(minWhite, Math.floor(avail / visible)); }
  const fitsAll = visible >= WHITE_KEYS;
  const keysW = Math.min(avail, visible * whiteW) || visible * whiteW;
  const spare = Math.max(0, avail - keysW);
  const padLeft = left + Math.floor(spare / 2), padRight = right + Math.ceil(spare / 2);

  const room = Math.max(0, o.height - Math.max(0, ins.top) - BAR_H - (fitsAll ? 0 : STRIP_H) - GUTTER - Math.max(0, ins.bottom) - GUTTER);
  const cap = Math.min(MAX_KEY_H, room);
  const want = o.panel ? Math.round(room * (1 - PANEL_SHARE)) : room;
  const keyH = Math.max(Math.min(MIN_KEY_H, room), Math.min(cap, Math.max(MIN_KEY_H, want)));
  const panelH = o.panel ? Math.max(0, room - keyH) : 0;
  return { whiteW, blackW: whiteW * BLACK_RATIO, keyH, visibleWhites: visible, fitsAll, keysW, padLeft, padRight, panelH };
}

// Upright (the phone not turned): the keys keep to a bottom area, about a fifth of the height, so the lesson text
// above them has room. `want` is the learner's own key height; never under MIN_KEY_H.
export const UPRIGHT_SHARE = 0.2;
export const ROOMY_H = 760; // from this height there is also room for the Low, Middle and High buttons
export const uprightKeyH = (height: number, want: number) => Math.round(Math.max(MIN_KEY_H, Math.min(want, height * UPRIGHT_SHARE)));

// The whole upright keyboard area (padding, keys, the strip that moves along them, and the Low / Middle / High
// buttons when they fit) never takes more than UPRIGHT_MAX of the screen's height, so the lesson text above always
// has the larger part (14 Dec review: "the keyboard covers most of the screen"). Only some keys show at once; the
// strip and the octave buttons move along the rest. On a very short window the keys get shorter, never under
// MIN_UPRIGHT_KEY_H, which is still a full 44 pt target.
export const UPRIGHT_MAX = 0.4;
export const UPRIGHT_PAD = 17; // the 1 pt line above the keyboard, 8 above the keys and 8 below the last row
export const OCTAVE_ROW_H = 56; // the Low / Middle / High buttons: 48 pt plus their 8 pt margin
export const MIN_UPRIGHT_KEY_H = 72;
export type UprightLayout = { keyH: number; octaves: boolean; total: number; budget: number };
export function uprightLayout(o: { height: number; want: number; bottomInset?: number }): UprightLayout {
  const inset = Math.max(0, o.bottomInset ?? 0);
  const budget = Math.floor(o.height * UPRIGHT_MAX);
  const fixed = UPRIGHT_PAD + STRIP_H + inset;
  const room = Math.max(MIN_UPRIGHT_KEY_H, budget - fixed);
  const keyH = Math.max(MIN_UPRIGHT_KEY_H, Math.min(uprightKeyH(o.height, o.want), room));
  const octaves = o.height >= ROOMY_H && budget - fixed - keyH >= OCTAVE_ROW_H;
  return { keyH, octaves, total: fixed + keyH + (octaves ? OCTAVE_ROW_H : 0), budget };
}

// The buttons that stay above the keys (PlayingScreen's `dock`), sideways: they take their height from the panel, and only
// when the words above them keep at least two buttons' height. Otherwise they stand first inside the panel.
export const DOCK_H = 68;
export const dockFits = (panelH: number) => panelH >= DOCK_H + 2 * 52;

// Web: browsers allow an orientation lock only in some cases (usually full screen on Android, never in iOS Safari).
// When the phone is still upright, ask the person to turn it, unless they chose to play upright. A tablet held upright is
// already as wide as a phone on its side, so it is not asked.
const ROOMY_W = 700;
export const needsTurnOverlay = (o: { web: boolean; width: number; height: number; dismissed: boolean }) =>
  o.web && o.height > o.width && o.width < ROOMY_W && !o.dismissed;

// The orientation lock. Each playing screen holds it while focused; it is landscape only while someone holds it and
// the app is in front, and goes back to the normal (upright) lock otherwise. A failed call falls back to upright,
// and calls run one after another so a quick leave and return cannot finish in the wrong order.
// A lesson step holds the lock as 'free' instead: the screen follows the phone (upright when held upright, sideways
// when turned), so a step never turns the phone or asks for it. Landscape wins while any screen holds that.
export type OrientationDriver = { landscape: () => Promise<unknown>; normal: () => Promise<unknown>; free?: () => Promise<unknown> };
export type Orientation = 'landscape' | 'free' | 'normal';
export function createOrientationLock(driver: OrientationDriver) {
  let holders = 0, free = 0, background = false, applied: Orientation = 'normal';
  let chain: Promise<void> = Promise.resolve();
  const call = (f: () => Promise<unknown>) => { try { return Promise.resolve(f()); } catch (e) { return Promise.reject(e); } };
  const apply = () => {
    const want: Orientation = background ? 'normal' : holders > 0 ? 'landscape' : free > 0 && driver.free ? 'free' : 'normal';
    if (want === applied) return chain;
    applied = want;
    const run = want === 'landscape' ? driver.landscape : want === 'free' && driver.free ? driver.free : driver.normal;
    chain = chain
      .then(() => call(run))
      .then(() => undefined, () => { applied = 'normal'; return call(driver.normal).then(() => undefined, () => undefined); });
    return chain;
  };
  return {
    // Returns the release; calling it twice is harmless. kind 'free': follow the phone (a lesson step).
    hold(kind: 'landscape' | 'free' = 'landscape') {
      if (kind === 'free') free++; else holders++;
      apply();
      let done = false;
      return () => {
        if (done) return; done = true;
        if (kind === 'free') free = Math.max(0, free - 1); else holders = Math.max(0, holders - 1);
        apply();
      };
    },
    setBackground(b: boolean) { background = b; apply(); },
    // Lets go of everything, e.g. after an error.
    reset() { holders = 0; free = 0; return apply(); },
    get state(): Orientation { return applied; },
    get holders() { return holders + free; },
    settled: () => chain,
  };
}
