// The app's own volume (owner request A, 29 Nov 2026) and the even-volume gain (request B). Pure logic, no React, so
// the tests run it directly (src/listen/volume.test.mjs).
//
// What one recording's loudness ends up as, from the player's point of view:
//   gain = muted ? 0 : appVolume x mix x trackGain
//  - appVolume: the listener's Volume setting, 0 to 1, saved between sessions. It changes only the app's sound, never the
//    phone's own volume.
//  - mix: the karaoke "Track" level while recording or hearing a take back (src/library/KirtanSing.tsx), else 1.
//  - trackGain: the even-volume gain for this recording (1 when off or not measured). A player can only turn sound down,
//    so it is never above 1.
// The singer's take is played at voiceVolume x appVolume (and muted with it), so the two keep their balance when the
// listener turns the whole app down.

export const VOLUME_KEY = 'sangat-saathi:volume:v1';
export const VOLUME_STEP = 0.1;
// boost: the Louder switch (src/listen/boost.ts), off unless the listener turns it on.
export const DEFAULT_VOLUME = { level: 1, muted: false, even: true, boost: false };
export type VolumeSetting = { level: number; muted: boolean; even: boolean; boost: boolean };

const clamp01 = (v: number) => (Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 1);
// Whole percent, so ten taps of + from 0 land on exactly 1 and the label never reads 99%.
const round = (v: number) => Math.round(clamp01(v) * 100) / 100;

export function parseVolume(raw: string | null | undefined): VolumeSetting {
  if (!raw) return { ...DEFAULT_VOLUME };
  try {
    const o = JSON.parse(raw) as Partial<VolumeSetting> | null;
    if (!o || typeof o !== 'object') return { ...DEFAULT_VOLUME };
    return {
      level: typeof o.level === 'number' ? round(o.level) : DEFAULT_VOLUME.level,
      muted: o.muted === true,
      even: o.even !== false,
      boost: o.boost === true,
    };
  } catch {
    return { ...DEFAULT_VOLUME };
  }
}

export const stepLevel = (v: number, dir: 1 | -1) => round(Math.round(clamp01(v) / VOLUME_STEP + dir) * VOLUME_STEP);
export const setLevel = (v: number) => round(v);
export const percent = (v: number) => `${Math.round(clamp01(v) * 100)}%`;

// What the listener hears, 0 to 1.
export function effectiveGain(o: { level: number; muted: boolean; mix?: number; track?: number }) {
  if (o.muted) return 0;
  return clamp01(o.level) * clamp01(o.mix ?? 1) * clamp01(o.track ?? 1);
}

// The on-screen text for the Volume button and panel.
export function volumeLabel(s: { level: number; muted: boolean }) {
  return s.muted ? 'Muted' : percent(s.level);
}

// Where the browser ignores a page's volume setting. On iPhone and iPad every browser is Safari's engine and Apple
// keeps media volume for the side buttons only: the setting is read back as 1 (expo-audio warns about it). Mute does
// work there. iPadOS reports itself as a Mac, so a Mac with a touch screen counts as an iPad.
export type VolumeSupport = 'full' | 'mute-only';
export function volumeSupportOf(env: { os: string; userAgent?: string; maxTouchPoints?: number }): VolumeSupport {
  if (env.os !== 'web') return 'full';
  const ua = env.userAgent || '';
  if (/iPad|iPhone|iPod/.test(ua)) return 'mute-only';
  if (/Macintosh/.test(ua) && (env.maxTouchPoints || 0) > 1) return 'mute-only';
  return 'full';
}

export const VOLUME_TEXT = {
  button: 'Volume',
  mute: 'Mute',
  unmute: 'Unmute',
  quieter: 'Quieter',
  louder: 'Louder',
  appOnly: "Sets the recordings this app plays (Listen, Library, Paath, Katha, karaoke, Learn clips), not your phone's volume. The harmonium and Affirmations keep their own sound settings; spoken voices follow the phone's volume.",
  iosWeb: "On iPhone and iPad the browser uses only the phone's side buttons for volume, so this page cannot set a level. Mute works.",
  evenOn: 'Even volume',
  evenNote: 'Turns louder recordings down to match the others. It cannot make a quiet one louder.',
  boostName: 'Louder boost',
  boostNote: 'Makes quiet recordings louder, with a limiter so loud parts do not distort badly. Background noise gets louder too. Start with your volume low.',
  boostBlocked: 'This recording cannot be boosted here, so it plays at its normal level.',
};

// --- Even volume (request B) ---
// The numbers come from the PC measuring run (scripts/loudness, docs/EVEN-VOLUME.md); the server serves only those.
// target: the integrated loudness (LUFS) every measured recording is brought down to. A recording quieter than the
// target is left at its own level (gain 1): the player cannot boost it.
export type Loudness = { lufs: number; peak?: number };
export function trackGain(m: Loudness | null | undefined, target: number | null | undefined) {
  if (!m || typeof m.lufs !== 'number' || !Number.isFinite(m.lufs) || typeof target !== 'number' || !Number.isFinite(target)) return 1;
  // Silence or a broken measure (ffmpeg reports -70 for digital silence): leave it alone.
  if (m.lufs <= -60) return 1;
  const g = Math.pow(10, (target - m.lufs) / 20);
  return Math.round(Math.min(1, Math.max(0.05, g)) * 1000) / 1000;
}

// What the app can set on a provider's embedded player. Phones show it in a WebView, and on iPhone / iPad that is
// Safari's engine, which ignores a page's volume level, like iPhone browsers: YouTube can still be muted through its
// own mute call; SoundCloud's widget has no mute call, so nothing the app sets reaches it there.
export type EmbedWho = 'YouTube' | 'SoundCloud';
export type PanelSupport = 'full' | 'mute-only' | 'none';
export function embedSupportOf(who: EmbedWho, os: string, browser: VolumeSupport): PanelSupport {
  const apple = os === 'ios' || browser === 'mute-only';
  if (!apple) return 'full';
  return who === 'YouTube' ? 'mute-only' : 'none';
}
