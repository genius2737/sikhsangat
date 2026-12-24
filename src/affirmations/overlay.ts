// Positive affirmations over other apps (Android only): pure rules, no React and no native modules, so Node tests run them.
// The drawing is done by the Android helper (modules/sangat-bgvoice, OverlayLayer.kt) inside the foreground service. This file
// decides whether it may run and builds what the helper is told: the next lines in the order the voice reads them, and the
// timing. Every value goes through the same clamps as the in-app layer (./everywhere.ts CAPS), and the helper clamps again.
import { BAND, clampSize, cleanLine, colourFor, planFor, type EverywhereLine, type Prefs } from './everywhere.ts';
import { cleanBatteryStop, lineForSlot, type AllDay, type Schedule } from './bgvoice.ts';
import { looksLikeGurbani } from './logic.ts';

// The helper keeps going on its own for this many lines (and then starts the window over) if the app is closed.
export const WINDOW_SLOTS = 600;
// While the app is alive it sends a fresh window well before the old one runs out.
export const REFRESH_AFTER = 300;

export type OverlayVoice = { on: boolean; volume: number; rate: number; voiceId: string };
export type OverlayConfig = {
  lines: string[]; first: number; startedAt: number; seed: number; gapMs: number; fadeMs: number; holdMs: number;
  peak: number; sizeSp: number; colour: string; bandFrom: number; bandSpan: number; still: boolean;
  draw: boolean; // false: nothing is drawn over other apps (off, not allowed, or the app is playing audio), but the timing still runs
  voice: OverlayVoice; // the phone voice for when the app has been closed (the app speaks it itself while it is open)
  // Run all day: the chosen hours and the battery stop, which the helper also keeps after the app is closed. null: not chosen.
  allDay: { on: true; schedule: Schedule; stopBelow: number } | null;
  // Hold the wake lock (and audio focus) only while the voice is on; words alone need no CPU with the screen off.
  keepAwake: boolean;
};

// The slot (one line each) the clock is in, counted from Start: the voice speaks on the same slots.
export const slotNow = (now: number, startedAt: number, gapMs: number) => Math.max(0, Math.floor((now - startedAt) / Math.max(1, gapMs)));

export function buildOverlay(a: {
  pool: EverywhereLine[]; seed: number; startedAt: number; now: number; prefs: Prefs; dark: boolean; still: boolean; draw: boolean; voice: OverlayVoice;
  allDay?: AllDay; keepAwake?: boolean;
}): OverlayConfig | null {
  const plan = planFor(a.prefs.speed, a.prefs.intervalSec, a.prefs.opacity);
  const first = Math.max(1, slotNow(a.now, a.startedAt, plan.gap));
  const lines: string[] = [];
  for (let i = 0; i < WINDOW_SLOTS && a.pool.length; i++) {
    const l = lineForSlot(a.pool, a.seed, first + i);
    const text = l ? cleanLine(l.text) : '';
    if (text && !looksLikeGurbani(text)) lines.push(text);
  }
  if (!lines.length) return null;
  const [from, span] = BAND[a.prefs.place] ?? BAND.any;
  return {
    lines, first, startedAt: a.startedAt, seed: a.seed, gapMs: plan.gap, fadeMs: plan.fade, holdMs: plan.hold, peak: plan.peak,
    sizeSp: clampSize(a.prefs.size), colour: colourFor(a.prefs.colour, a.dark), bandFrom: from, bandSpan: span, still: a.still,
    draw: a.draw, voice: a.voice,
    allDay: a.allDay?.on ? { on: true, schedule: { ...a.allDay.schedule }, stopBelow: cleanBatteryStop(a.allDay.stopBelow) } : null,
    keepAwake: a.keepAwake ?? a.voice.on,
  };
}
export const needsRefresh = (c: OverlayConfig, now: number) => slotNow(now, c.startedAt, c.gapMs) >= c.first + REFRESH_AFTER;

// Why the row on the settings screens says what it says, and whether the words may go over other apps right now.
export type OverState = 'ok' | 'off' | 'notAndroid' | 'noModule' | 'notInBuild' | 'noNotice' | 'needPermission';
export function overlayState(i: { os: 'android' | 'ios' | 'web'; hasNative: boolean; inBuild: boolean; wanted: boolean; noticeAccepted: boolean; granted: boolean }): OverState {
  if (i.os !== 'android') return 'notAndroid';
  if (!i.hasNative) return 'noModule';
  if (!i.inBuild) return 'notInBuild';
  if (!i.wanted) return 'off';
  if (!i.noticeAccepted) return 'noNotice';
  if (!i.granted) return 'needPermission';
  return 'ok';
}
// While kirtan or radio plays in the app, or a reader is the last thing opened, the same "over reading and audio" choice
// the in-app layer follows decides: off by default, so nothing is drawn then.
export const mayDrawOver = (prefs: Pick<Prefs, 'overReader'>, appAudioPlaying: boolean) => prefs.overReader || !appAudioPlaying;
