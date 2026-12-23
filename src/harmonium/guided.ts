// Guided keyboard and play-along (feat_harm_guided): the rules, with no React and no network, so
// src/harmonium/guided.test.mjs can run them in Node. Everything here works offline.
//   - speed: 0.25x to 1x for the demo and the play-along
//   - demoPlan: the app plays the piece first, then hands over to the learner
//   - both names on a key: sargam with the Western note beside it
//   - fit all keys on screen, or scroll
//   - finger numbers, only for the alankar drills (NOT checked by a teacher yet: see WORKER-REPORT.md)
import { FIT_MIN_WHITE, WHITE_KEYS } from './landscape.ts';
import { keyLabel, midiOf, schedule, westernName, type NoteEvent, type Parsed } from './logic.ts';

// ---------- speed ----------
export const SPEED_MIN = 0.25, SPEED_MAX = 1;
export const SPEEDS = [0.25, 0.5, 0.75, 1] as const;
// Any saved or typed value becomes a speed between 0.25 and 1, in steps of 0.05. Anything else is full speed.
export const clampSpeed = (n: unknown): number =>
  typeof n === 'number' && Number.isFinite(n) ? Math.round(Math.min(SPEED_MAX, Math.max(SPEED_MIN, n)) * 20) / 20 : 1;
export const speedLabel = (v: number): string => `${Number((clampSpeed(v)).toFixed(2))}x`;
// Beats a minute you actually hear at this speed (the tempo of the piece times the speed).
export const heardBpm = (bpm: number, speed: number) => Math.round(bpm * clampSpeed(speed) * 10) / 10;

// ---------- saved choices (this phone only) ----------
export type GuidedPrefs = {
  both: boolean; // sargam with the Western name beside it
  fit: boolean; // fit every key on the screen (when they can all fit), else scroll along the keys
  speed: number; // 0.25 to 1
  fingers: boolean; // finger numbers on the alankar drills
};
export const DEFAULT_GUIDED: GuidedPrefs = { both: false, fit: false, speed: 1, fingers: true };
export function parseGuided(raw: string | null | undefined): GuidedPrefs {
  if (!raw) return DEFAULT_GUIDED;
  let p: any;
  try { p = JSON.parse(raw); } catch { return DEFAULT_GUIDED; }
  if (!p || typeof p !== 'object' || Array.isArray(p)) return DEFAULT_GUIDED;
  return { both: p.both === true, fit: p.fit === true, speed: clampSpeed(p.speed), fingers: p.fingers !== false };
}

// ---------- demo first, then the learner ----------
export type DemoItem = { i: number; at: number; end: number; keys: number[] };
export type DemoPlan = { items: DemoItem[]; handoverAt: number };
export const DEMO_LEAD_MS = 300; // a breath before the first note
export const DEMO_TAIL_MS = 400; // a short pause after the last note, then it is the learner's turn
// When each note of the piece lights and sounds in the demo at this speed, and when the learner's turn starts.
// Slower speed stretches every start and every length (a quarter speed takes four times as long).
export function demoPlan(events: NoteEvent[], bpm: number, speed: number): DemoPlan {
  const v = clampSpeed(speed), sch = schedule(events, bpm);
  const items = sch.map((e, i) => ({ i, at: DEMO_LEAD_MS + e.start / v, end: DEMO_LEAD_MS + (e.start + e.dur * 0.9) / v, keys: e.keys }));
  const last = sch[sch.length - 1];
  const total = DEMO_LEAD_MS + (last ? (last.start + last.dur) / v : 0);
  return { items, handoverAt: Math.round(total + DEMO_TAIL_MS) };
}

// ---------- both names on one key ----------
export type BothNames = { sargam: string; western: string };
export function bothNames(key: number, shift: number): BothNames {
  return { sargam: keyLabel(key, 'sargam', shift).text, western: westernName(midiOf(key, shift)) };
}

// ---------- fit all keys, or scroll ----------
export { FIT_MIN_WHITE };
export type Fit = { possible: boolean; whiteW: number };
// `avail` is the width the key row may use. All 22 white keys fit when each is at least FIT_MIN_WHITE wide.
export function fitAll(avail: number): Fit {
  const w = Math.floor((Number.isFinite(avail) ? avail : 0) / WHITE_KEYS);
  return w >= FIT_MIN_WHITE ? { possible: true, whiteW: Math.min(110, w) } : { possible: false, whiteW: 0 };
}
// The white key width to draw: the learner's own size, or the fitted size when they chose fit and it is possible.
export const keyWidth = (own: number, avail: number, wantFit: boolean) => {
  const f = wantFit ? fitAll(avail) : null;
  return f && f.possible ? { whiteW: f.whiteW, fits: true } : { whiteW: own, fits: false };
};

// ---------- finger numbers, alankar drills only ----------
// Right hand, thumb 1 to little finger 5 (the numbers the course teaches in "Finger numbers"). One hand position covers
// five neighbouring notes of the scale; when the tune leaves it, the hand moves so the new note falls under finger 1
// (going up) or finger 5 (going down). Only plain runs of shuddh notes get numbers; a chord, a komal or tivra note, or
// anything else gives none for the whole drill, rather than a wrong number.
const DEGREE: Record<number, number> = { 0: 0, 2: 1, 4: 2, 5: 3, 7: 4, 9: 5, 11: 6 };
export function alankarFingers(type: string, parsed: Parsed): number[] | null {
  if (type !== 'alankar') return null;
  const degrees: number[] = [];
  for (const e of parsed.events) {
    if (e.kind === 'rest') continue;
    if (e.kind !== 'note' || e.offsets.length !== 1) return null;
    const o = e.offsets[0], deg = DEGREE[((o % 12) + 12) % 12];
    if (deg === undefined) return null;
    degrees.push(Math.floor(o / 12) * 7 + deg);
  }
  if (!degrees.length) return null;
  // A drill whose leaps are wider than one hand (Sa to Dha and back, again and again) would move the hand nearly every
  // note: that needs a stretch a teacher shows in person, so it gets no numbers rather than jumpy ones.
  const plan = handPlan(degrees);
  return plan.moves * MAX_MOVE_SHARE > degrees.length ? null : plan.fingers;
}
export const MAX_MOVE_SHARE = 4; // at most one hand move for every four notes
// The notes from i on that one hand position can cover (at most five neighbouring notes), lowest and highest.
function reach(degrees: number[], i: number): { lo: number; hi: number } {
  let lo = degrees[i], hi = degrees[i];
  for (let j = i + 1; j < degrees.length; j++) {
    const nlo = Math.min(lo, degrees[j]), nhi = Math.max(hi, degrees[j]);
    if (nhi - nlo > 4) break;
    lo = nlo; hi = nhi;
  }
  return { lo, hi };
}
// Where the hand sits (the note under the thumb) for each note, and how often it moves. When the tune leaves the hand,
// the hand moves once to cover as many of the coming notes as it can, so a zigzag drill does not jump on every note.
// Going up, the thumb goes to the lowest of those notes (room above); going down, finger 5 goes to the highest.
export function handPlan(degrees: number[]): { fingers: number[]; moves: number } {
  if (!degrees.length) return { fingers: [], moves: 0 };
  // A drill that starts by going down puts its first notes under finger 5 and below, so there is room to go down.
  const next = degrees.find((d) => d !== degrees[0]);
  const first = reach(degrees, 0);
  let anchor = next !== undefined && next < degrees[0] ? first.hi - 4 : first.lo;
  let moves = 0;
  const fingers = degrees.map((d, i) => {
    if (d > anchor + 4) { anchor = reach(degrees, i).lo; moves++; }
    else if (d < anchor) { anchor = reach(degrees, i).hi - 4; moves++; }
    return d - anchor + 1;
  });
  return { fingers, moves };
}
// The finger for the key lit now: steps and the fingers line up one to one.
export function fingerFor(fingers: number[] | null, stepIndex: number): number | null {
  return fingers && stepIndex >= 0 && stepIndex < fingers.length ? fingers[stepIndex] : null;
}
