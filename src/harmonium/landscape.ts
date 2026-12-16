// Learn Harmonium, sideways: the layout maths for the landscape playing screens, when the web version asks the person
// to turn the phone, and the orientation lock that makes sure no other screen stays stuck sideways.
// Pure code with no imports (no React, no Expo), so src/harmonium/landscape.test.mjs runs it in Node.
// The numbers below mirror src/harmonium/logic.ts (22 white keys, black keys 0.7 of a white key) and MIN_TOUCH in
// src/ui.tsx; the tests check they still agree.

export const WHITE_KEYS = 22; // 37 keys from low Sa to top Sa: 22 white, 15 black
export const MIN_KEY = 44; // smallest tap target, in points
export const BLACK_RATIO = 0.7;
export const MIN_WHITE = Math.ceil(MIN_KEY / BLACK_RATIO); // 63: the narrowest white key whose black keys are still 44 wide
export const MAX_WHITE = 110; // on a big screen the whole row fits; past this the keys would only look odd
export const BAR_H = 52; // the small top bar: a 44 pt row plus 8 pt below
export const STRIP_H = 52; // the strip under the keys (44 pt plus its 8 pt margin), only when not every key fits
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
export function landscapeLayout(o: { width: number; height: number; insets: Insets; minWhite: number; panel: boolean }): LandscapeLayout {
  const ins = o.insets;
  const left = GUTTER + Math.max(0, ins.left), right = GUTTER + Math.max(0, ins.right);
  const avail = Math.max(0, o.width - left - right);
  const minWhite = Math.max(MIN_WHITE, Math.round(o.minWhite) || 0);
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

// Web: browsers allow an orientation lock only in some cases (usually full screen on Android, never in iOS Safari).
// When the phone is still upright, ask the person to turn it, unless they chose to play upright.
export const needsTurnOverlay = (o: { web: boolean; width: number; height: number; dismissed: boolean }) =>
  o.web && o.height > o.width && !o.dismissed;

// The orientation lock. Each playing screen holds it while focused; it is landscape only while someone holds it and
// the app is in front, and goes back to the normal (upright) lock otherwise. A failed call falls back to upright,
// and calls run one after another so a quick leave and return cannot finish in the wrong order.
export type OrientationDriver = { landscape: () => Promise<unknown>; normal: () => Promise<unknown> };
export type Orientation = 'landscape' | 'normal';
export function createOrientationLock(driver: OrientationDriver) {
  let holders = 0, background = false, applied: Orientation = 'normal';
  let chain: Promise<void> = Promise.resolve();
  const call = (f: () => Promise<unknown>) => { try { return Promise.resolve(f()); } catch (e) { return Promise.reject(e); } };
  const apply = () => {
    const want: Orientation = holders > 0 && !background ? 'landscape' : 'normal';
    if (want === applied) return chain;
    applied = want;
    chain = chain
      .then(() => call(want === 'landscape' ? driver.landscape : driver.normal))
      .then(() => undefined, () => { applied = 'normal'; return call(driver.normal).then(() => undefined, () => undefined); });
    return chain;
  };
  return {
    // Returns the release; calling it twice is harmless.
    hold() {
      holders++;
      apply();
      let done = false;
      return () => { if (done) return; done = true; holders = Math.max(0, holders - 1); apply(); };
    },
    setBackground(b: boolean) { background = b; apply(); },
    // Lets go of everything, e.g. after an error.
    reset() { holders = 0; return apply(); },
    get state(): Orientation { return applied; },
    get holders() { return holders; },
    settled: () => chain,
  };
}
