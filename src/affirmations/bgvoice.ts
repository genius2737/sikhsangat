// Background voice (feat_bg_voice, off by default): pure rules, no React and no native modules, so Node tests can run them.
// A calm voice reads the person's active lines quietly while background affirmations run. It is an ordinary voice at a
// low volume, or, where the person chooses it (owner, 29 and 30 Dec 2026), Softly, or Very soft or a Whisper, and then it goes on
// behind everything else, or Completely silent: the same words, moved up above what people hear (src/silent/shift.ts). The page
// says plainly what each one is. NO sped-up sound, NO millisecond flashes, and no claim about the mind.
// The on-screen safety caps stay in ./everywhere (500 ms, 180 ms fades, 2 a second, opacity 0.22, notice).
import { CAPS, INTERVAL_RANGE, clampInterval, planFor } from './everywhere.ts';
import { shuffled } from './logic.ts';

// ---------- voice ----------
export const VOICE_SOURCES = ['device', 'mine'] as const; // 'device' is labelled "computer voice" in the app
export type VoiceSource = (typeof VOICE_SOURCES)[number];
export const VOICE_SPEEDS = ['slow', 'normal', 'quick'] as const;
export type VoiceSpeed = (typeof VOICE_SPEEDS)[number];
export const RATE: Record<VoiceSpeed, number> = { slow: 0.8, normal: 0.95, quick: 1.1 };
// Low but always audible: the slider cannot go to silence (use the voice tick to turn it off) and has a calm ceiling.
export const VOLUME = { min: 0.05, max: 0.6, default: 0.25, step: 0.05 } as const;
export const MIX_MAX = 1;
const finite = (v: unknown, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const round2 = (n: number) => Math.round(n * 100) / 100;
export const clampVoiceVolume = (v: unknown) => round2(Math.min(VOLUME.max, Math.max(VOLUME.min, finite(v, VOLUME.default))));
export const clampMix = (v: unknown, d: number) => round2(Math.min(MIX_MAX, Math.max(0, finite(v, d))));
// How loud: as set, softly, or 30 or 40 dB under the normal sound, or completely silent (that sound has its level in itself). The last
// three are behind: they never wait for other sound.
export const LOUDS = ['heard', 'soft', 'softer', 'whisper', 'silent'] as const;
export type Loud = (typeof LOUDS)[number];
export const SOFT = 0.12;
export const BEHIND: Record<Exclude<Loud, 'heard' | 'soft'>, number> = { softer: 0.03, whisper: 0.01, silent: 1 };
export const isBehind = (p: { loud?: Loud }) => !!p.loud && p.loud in BEHIND;
// Where the silent sound cannot be made (a browser, an iPhone, an older build) that choice is not shown, and one kept from before is
// the Whisper it used to be.
export const loudHere = (loud: Loud, canSilent: boolean): Loud => (loud === 'silent' && !canSilent ? 'whisper' : loud);
export const effectiveVolume = (p: Pick<BgVoicePrefs, 'source' | 'volume' | 'ownVolume'> & { loud?: Loud }) =>
  p.loud === 'softer' || p.loud === 'whisper' || p.loud === 'silent' ? BEHIND[p.loud] : p.loud === 'soft' ? SOFT : round2(Math.min(VOLUME.max, clampVoiceVolume(p.volume) * (p.source === 'mine' ? clampMix(p.ownVolume, 1) : 1)));

// ---------- other sound ----------
// The voice is never heard over kirtan, paath or any other sound (H16): it stops. For a phone call or a spoken direction it
// stops for that moment ('moment') and goes on after it. When another player starts ('other') it stays stopped until the person
// presses Play, because the quiet between two shabads is not the end of the kirtan. The person's own Pause ('user') is
// never undone by the phone.
export type PauseWhy = 'user' | 'other' | 'moment' | null;
export type Pause = { paused: boolean; why: PauseWhy };
export type VoiceEvent = 'play' | 'pause' | 'stop' | 'other-sound' | 'focus-lost' | 'focus-duck' | 'focus-back' | 'focus-held' | 'tick';
export function nextPause(p: Pause, e: VoiceEvent): Pause {
  if (e === 'play') return { paused: false, why: null };
  if (e === 'pause') return { paused: true, why: 'user' };
  if (e === 'other-sound') return p.paused && p.why !== 'moment' ? p : { paused: true, why: 'other' };
  if (e === 'focus-lost' || e === 'focus-duck') return p.paused ? p : { paused: true, why: 'moment' };
  if (e === 'focus-back') return p.why === 'moment' ? { paused: false, why: null } : p;
  return p;
}

// ---------- schedule and battery (Run all day) ----------
export type Schedule = { on: boolean; start: number; end: number }; // minutes after midnight; end may be earlier (overnight)
export const DEFAULT_SCHEDULE: Schedule = { on: false, start: 21 * 60, end: 6 * 60 };
export const cleanMinutes = (v: unknown, d: number) => Math.min(1439, Math.max(0, Math.round(finite(v, d))));
export function inSchedule(s: Schedule, date: Date): boolean {
  if (!s.on) return true;
  const now = date.getHours() * 60 + date.getMinutes();
  if (s.start === s.end) return true; // the same time twice means the whole day
  return s.start < s.end ? now >= s.start && now < s.end : now >= s.start || now < s.end;
}
export const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
export const BATTERY_STOPS = [0, 10, 15, 20, 30] as const; // 0 = do not stop for battery
export const cleanBatteryStop = (v: unknown) => ((BATTERY_STOPS as readonly number[]).includes(v as number) ? (v as number) : 20);
// Stop below the chosen level unless the phone is charging. An unknown level never stops it.
export const batteryStops = (level: number | null, charging: boolean, stopBelow: number) =>
  stopBelow > 0 && !charging && typeof level === 'number' && level >= 0 && level <= 1 && level * 100 < stopBelow;

export type AllDay = { on: boolean; schedule: Schedule; stopBelow: number; warningSeen: boolean };
export const DEFAULT_ALL_DAY: AllDay = { on: false, schedule: DEFAULT_SCHEDULE, stopBelow: 20, warningSeen: false };

// ---------- the settings ----------
export type BgVoicePrefs = {
  voiceOn: boolean; // "Enable voice when affirmations are running"
  source: VoiceSource; voiceId: string; speed: VoiceSpeed;
  volume: number; ownVolume: number; bgSoundVolume: number;
  loud: Loud;
  minimiseOnStart: boolean; // only shown where the phone app can do it
  overOtherApps: boolean; // Android only: also show the words briefly over other apps (needs Display over other apps)
  allDay: AllDay;
  // Android only, off by default: if the words were On when the phone turned off, turn them On again after it restarts
  // (BootReceiver in modules/sangat-bgvoice). Off stays Off.
  restartAfterBoot: boolean;
};
export const DEFAULT_BGVOICE: BgVoicePrefs = {
  voiceOn: false, source: 'device', voiceId: '', speed: 'normal', volume: VOLUME.default, ownVolume: 1, bgSoundVolume: 0.3, loud: 'heard',
  minimiseOnStart: false, overOtherApps: false, allDay: DEFAULT_ALL_DAY, restartAfterBoot: false,
};
export function cleanBgVoice(raw: unknown): BgVoicePrefs {
  let v: any = raw;
  if (typeof raw === 'string') { try { v = JSON.parse(raw); } catch { v = null; } }
  if (!v || typeof v !== 'object') return DEFAULT_BGVOICE;
  const a = v.allDay && typeof v.allDay === 'object' ? v.allDay : {};
  const s = a.schedule && typeof a.schedule === 'object' ? a.schedule : {};
  return {
    voiceOn: v.voiceOn === true,
    source: (VOICE_SOURCES as readonly string[]).includes(v.source) ? v.source : 'device',
    voiceId: typeof v.voiceId === 'string' ? v.voiceId.slice(0, 200) : '',
    speed: (VOICE_SPEEDS as readonly string[]).includes(v.speed) ? v.speed : 'normal',
    volume: clampVoiceVolume(v.volume), ownVolume: clampMix(v.ownVolume, 1), bgSoundVolume: clampMix(v.bgSoundVolume, 0.3), loud: (LOUDS as readonly string[]).includes(v.loud) ? v.loud : 'heard',
    minimiseOnStart: v.minimiseOnStart === true,
    overOtherApps: v.overOtherApps === true,
    allDay: {
      on: a.on === true, warningSeen: a.warningSeen === true, stopBelow: cleanBatteryStop(a.stopBelow ?? 20),
      schedule: { on: s.on === true, start: cleanMinutes(s.start, DEFAULT_SCHEDULE.start), end: cleanMinutes(s.end, DEFAULT_SCHEDULE.end) },
    },
    restartAfterBoot: v.restartAfterBoot === true,
  };
}

// ---------- timing read-outs ----------
// One line every `sec` seconds. The time a line stays is the whole fade-in, hold and fade-out of the on-screen plan,
// and is never below the 500 ms floor.
export const perHour = (sec: unknown) => Math.floor(3600 / clampInterval(sec));
export const shownForMs = (sec: unknown) => Math.max(CAPS.minGapMs, planFor('normal', clampInterval(sec)).total);

// ---------- which line, when ----------
// The voice and the faint on-screen line pick the same line for the same moment: the line is a function of the time slot
// since Start, so a skipped tick on one side can never push the two out of step.
export const slotOf = (now: number, start: number, gapMs: number) => Math.max(0, Math.round((now - start) / Math.max(CAPS.minGapMs, gapMs)));
export function lineForSlot<T extends { id: string; text: string }>(pool: T[], seed: number, slot: number): T | null {
  const n = pool.length;
  if (!n) return null;
  // Two lines just take turns. Otherwise each round is its own shuffle; if it would start with the line the last round
  // ended on, its first two lines swap (which never changes a round's last line, so no history is needed).
  if (n === 2) return shuffled(pool, seed)[slot % 2];
  const round = Math.floor(slot / n);
  const order = shuffled(pool, seed + round * 7919);
  if (n > 2 && round > 0 && order[0].id === shuffled(pool, seed + (round - 1) * 7919)[n - 1].id) [order[0], order[1]] = [order[1], order[0]];
  return order[slot % n];
}

// ---------- what this device can do ----------
export type Platform = 'web' | 'android' | 'ios';
export type Caps = { voice: boolean; screenOff: 'native' | 'installed-web' | 'none'; runAllDay: boolean; overOtherApps: boolean; minimise: boolean };
// `native` = the Android helper (foreground service) is in this build.
export function capsFor(os: Platform, native: boolean, installedWeb = false): Caps {
  if (os === 'android') return { voice: true, screenOff: native ? 'native' : 'none', runAllDay: native, overOtherApps: native, minimise: native };
  if (os === 'ios') return { voice: true, screenOff: 'native', runAllDay: false, overOtherApps: false, minimise: false };
  return { voice: true, screenOff: installedWeb ? 'installed-web' : 'none', runAllDay: false, overOtherApps: false, minimise: false };
}

// ---------- can it start, and what is on ----------
export type StartCheck = { ok: true } | { ok: false; why: 'feature' | 'noLines' | 'notice' };
export const mayStart = (feature: boolean, lines: number, noticeAccepted: boolean): StartCheck =>
  !feature ? { ok: false, why: 'feature' } : lines < 1 ? { ok: false, why: 'noLines' } : !noticeAccepted ? { ok: false, why: 'notice' } : { ok: true };
// Run all day may run only inside the schedule and above the battery stop.
export const allDayMayRun = (a: AllDay, now: Date, level: number | null, charging: boolean) =>
  a.on && inSchedule(a.schedule, now) && !batteryStops(level, charging, a.stopBelow);

export const INTERVAL_LIMITS = INTERVAL_RANGE;
