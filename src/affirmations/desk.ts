// Affirmations on a computer (feat_affirm_small_window): pure rules, no React and no browser, so plain Node tests run them.
// One line at a time in a small window of the browser that stays over other programs (Document Picture-in-Picture), or in
// the page itself. EVERY SAFETY LIMIT IS THE ONE IN ./everywhere.ts (CAPS, planFor, createLimiter): nothing here can raise
// one. At most a line every 4 seconds, opacity 0.22 at most, slow fades, and the moving-words notice accepted first.
import { createLimiter, everySeconds, planFor, SPEEDS, STRENGTH, STRENGTHS, type Plan, type Speed, type Strength } from './everywhere.ts';

export type DeskLine = { id: string; text: string; pa: string };
// The words are looked at in a window of their own, so they start at the clearest of the three allowed strengths.
export type DeskPrefs = { speed: Speed; strength: Strength };
export function cleanDeskPrefs(raw: unknown): DeskPrefs {
  let v: any = raw;
  if (typeof raw === 'string') { try { v = JSON.parse(raw); } catch { v = null; } }
  return { speed: SPEEDS.includes(v?.speed) ? v.speed : 'normal', strength: STRENGTHS.includes(v?.strength) ? v.strength : 'clearer' };
}
export const deskPlan = (speed: Speed, strength: Strength): Plan => planFor(speed, null, STRENGTH[strength] ?? STRENGTH.normal);

// The next line: every line once in a new order, then again; the same line never twice in a row while there are others.
export function deskOrder(lines: readonly DeskLine[], lastId: string | null, rand: () => number): DeskLine[] {
  const out = [...lines];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(Math.min(0.999999, Math.max(0, rand())) * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  if (out.length > 1 && out[0].id === lastId) out.push(out.shift()!);
  return out;
}

// What is drawn now. `up` false is the fade out (or nothing yet); `still` is reduced motion: no fade, changed slowly.
export type DeskFrame = { line: DeskLine | null; up: boolean; resting: boolean };
export type DeskOptions = { lines: readonly DeskLine[]; plan: Plan };
type Clock = { set: (fn: () => void, ms: number) => unknown; clear: (id: unknown) => void; now: () => number };

// The show itself: calls `draw` with each frame. The clock is given, so the small window can use its own timers (a browser
// slows the timers of a tab that is out of sight, and the small window is not).
export function createDesk(options: () => DeskOptions, draw: (f: DeskFrame) => void, clock: Clock, rand: () => number = Math.random) {
  const limiter = createLimiter();
  let timer: unknown = null, live = true, resting = false, last: string | null = null, order: DeskLine[] = [], from: readonly DeskLine[] = [], line: DeskLine | null = null;
  const later = (fn: () => void, ms: number) => { timer = clock.set(() => { timer = null; if (live) fn(); }, ms); };
  const tick = () => {
    const { lines, plan } = options();
    if (resting || !lines.length || !limiter.allow(clock.now())) { later(tick, plan.gap); return; }
    if (from !== lines) { from = lines; order = []; }
    if (!order.length) order = deskOrder(lines, last, rand);
    line = order.shift()!; last = line.id;
    draw({ line, up: true, resting });
    later(() => { draw({ line, up: false, resting }); later(tick, plan.gap - plan.fade - plan.hold); }, plan.fade + plan.hold);
  };
  draw({ line: null, up: false, resting });
  later(tick, 600);
  return {
    // Gurbani open or playing in the app: the line on show fades out and no other comes until it ends.
    rest(v: boolean) { if (live && v !== resting) { resting = v; draw({ line, up: false, resting }); } },
    stop() { live = false; if (timer !== null) clock.clear(timer); timer = null; draw({ line: null, up: false, resting: false }); },
  };
}
export const deskEvery = (plan: Plan) => everySeconds(plan);
