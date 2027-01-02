// Normal sound or Silent, for every recording of the shared player (owner, 31 Dec 2026: "wherever there is audio, two options only").
// When the choice is offered, and what is said when a recording cannot be made silent. Pure, no React: run by
// src/silent/choice.test.mjs. The making: ./tracks.ts; the player: src/listen/PlayerProvider.tsx; why: docs/SILENT-SOUND.md.
export const MOST_SECONDS = 20 * 60; // the phone's own limit for what is made ahead (SilentVoice.kt MOST_SECONDS); the website keeps the same
export const SILENT_KEY = 'sangat-saathi:silent-sound:v1';
export const WARNED_KEY = 'sangat-saathi:silent-warned:v1';

// long: over the limit. host: the site does not let the browser read its file. net: it could not be fetched.
// read: it cannot be read as sound. later: only not now (made ahead it would push out the one that plays). gone: no longer asked for.
export type Why = 'long' | 'host' | 'net' | 'read' | 'later' | 'gone';
export class Cannot extends Error {
  why: Why;
  constructor(why: Why) { super(`silent:${why}`); this.why = why; }
}
export const whyOf = (e: unknown): Why => (e instanceof Cannot ? e.why : 'read');
// The player's error while Silent is chosen. It is not a dead recording: it is never told to the dashboard as one.
export const isSilentError = (error: string | null | undefined) => !!error && error.startsWith('silent:');
export const canTryAgain = (why: Why | undefined) => why === 'net' || why === 'read';

// Can this recording be asked for in Silent at all? Not live radio, not the repeat of Sankat Mochan (it has its own steps).
export type Ask = { on: boolean; can: boolean; recording: boolean; rounds: boolean };
export const possible = (a: Ask) => a.on && a.can && a.recording && !a.rounds;
// Is the choice shown? Once Silent is what plays, always, so that one can go back. Else when the length is known and right, and
// the file can be read (null: not known yet).
export const offered = (a: Ask & { silentNow: boolean; seconds: number; most: number; readable: boolean | null }) =>
  possible(a) && (a.silentNow || (a.seconds > 0 && a.seconds <= a.most && a.readable === true));
// The longest that can be silent: no limit where the phone does it while it plays (live, src/silent/trackEnv.ts).
export const longest = (most: number, live: boolean) => (live ? Infinity : most);
// aloud: this one was started to be heard (singing with it, the alarm).
export const playsSilent = (a: Ask & { chosen: boolean; aloud: boolean }) => possible(a) && a.chosen && !a.aloud;

export const SILENT_TEXT = {
  group: 'Which sound',
  normal: 'Normal sound',
  silent: 'Silent',
  making: 'Making it silent…',
  makingNote: 'This can take up to a minute. It then starts by itself.',
  makingHeld: 'When it is ready, press Play.',
  held: 'It is ready. Press Play.',
  playing: 'It is playing silently. The bars show the sound.',
  bars: 'The sound that is playing now, as moving bars',
  volume: 'Keep the volume at about half. Use the speaker of the phone or computer: many Bluetooth speakers leave this sound out.',
  about: 'About this sound',
  understand: 'I understand',
  cancel: 'Cancel',
  close: 'Close',
  playNormal: 'Play with normal sound',
  failedShort: 'It is not playing: it could not be made silent.',
  miniFailed: 'Not silent · tap to choose',
  miniPlaying: 'Silent · playing',
  skipped: 'Skipped a recording that cannot be silent.',
} as const;
export const FAIL_TEXT: Record<Why, string> = {
  long: 'This recording is too long to be silent here. The longest is {n} minutes. The Android app has no limit.',
  host: 'This recording cannot be made silent on the website.',
  net: 'The recording could not be fetched. Check your internet and try again.',
  read: 'This recording could not be made silent.',
  later: 'This recording could not be made silent.',
  gone: 'This recording could not be made silent.',
};

// What to know before the first time, the same words wherever Silent is chosen (handover, 30 Dec 2026: silent-research, part 11).
export type Plays = 'recording' | 'paath' | 'line';
export const WARNING = {
  title: 'Very high sound (most adults do not hear it)',
  what: {
    recording: 'The same recording plays, moved up to a very high pitch.',
    paath: 'The same paath plays, moved up to a very high pitch.',
    line: 'The same line plays, moved up to a very high pitch.',
  } satisfies Record<Plays, string>,
  proof: 'No study has shown that a voice nobody hears helps. Reading or listening with attention is the paath itself.',
  who: 'Children, young people, dogs and cats may hear it, and pets often hear it clearly. Keep the phone at least 1 metre away from everyone, 2 metres at night, and never under a pillow. Do not play it near a baby, or where a pet cannot leave the room.',
  stop: 'Stop if anyone hears it, gets a headache or ringing in the ears, or if a pet becomes restless.',
  care: 'This is not a treatment. In illness, see a doctor.',
} as const;
