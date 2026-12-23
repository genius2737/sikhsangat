// How a key of the reed sound (feat_harm_reed_sound) starts and stops. Pure rules, no sound, so they can be tested
// (src/harmonium/reed.test.mjs). src/harmonium/audio.ts uses them; with the switch off it keeps its own straight
// 30 ms / 160 ms fades and none of this runs.
//
// A real harmonium key opens a pallet: there is a small rush of air, and the reed takes a moment to speak, so the
// sound swells in along a soft S-curve instead of a straight line. Letting go closes the pallet: the reed stops
// quickly but the air in the chamber dies away, so the level falls fast at first and then trails off.

export const REED_ATTACK_MS = 70;
export const REED_RELEASE_MS = 240;
// The bellows one-shots (assets/harmonium/reed/bellows-in.wav and bellows-out.wav) play at this share of the key's level.
export const BELLOWS_IN_SHARE = 0.45;
export const BELLOWS_OUT_SHARE = 0.3;
// Keys pressed (or let go) within this time of each other share one rush of air, as a chord does on a real harmonium.
export const PUFF_GAP_MS = 45;

const clamp01 = (p: number) => (p <= 0 ? 0 : p >= 1 ? 1 : p);

// Share of the way from silence to full, p from 0 (key pressed) to 1 (attack done): a smooth S-curve.
export function reedAttack(p: number): number {
  const x = clamp01(p);
  return x * x * (3 - 2 * x);
}

// Share of the level still sounding, p from 0 (key let go) to 1 (release done): falls fast, then trails off.
export function reedRelease(p: number): number {
  const x = clamp01(p);
  return (1 - x) * (1 - x);
}

// The level at p of the way from `from` to `to`: the attack curve when rising, the release curve when falling.
export function shapedLevel(from: number, to: number, p: number): number {
  if (to >= from) return from + (to - from) * reedAttack(p);
  return to + (from - to) * reedRelease(p);
}

// Whether a new rush of air should sound: not if one started less than PUFF_GAP_MS ago.
export const shouldPuff = (now: number, last: number, gap = PUFF_GAP_MS) => now - last >= gap;
