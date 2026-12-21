// Karaoke from the Library (feat_karaoke_library): which timing a track has and whether it is verified. Word timing
// files and kirtan line timings come from an automatic audio check; only a file that says verified: true was checked
// by ear. Everything else carries the label, so nobody reads a guess as certain.
export const NOT_VERIFIED_LABEL = 'Timing not verified'; // developer note: shown with ?debug=1 only (src/debug.ts)
export const NOT_VERIFIED_NOTE = 'Timing not verified: found by an automatic audio check, not listened through, so the highlight may drift.'; // developer note: shown with ?debug=1 only (src/debug.ts)
export const OPEN_KARAOKE = 'Open karaoke';

export type TimingKind = 'words' | 'lines' | '';

// The label for a track's timing, or '' when it is verified or the track has no timing at all.
export function timingLabel(kind: TimingKind, verified: boolean): string {
  return kind && !verified ? NOT_VERIFIED_LABEL : '';
}

// Whether a playing track can open karaoke: it has word or line timing loaded.
export const canOpenKaraoke = (words: { lines: unknown[] } | null, lines: { sequence: unknown[] } | null) =>
  !!(words && words.lines.length) || !!(lines && lines.sequence.length);
