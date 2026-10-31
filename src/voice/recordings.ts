// Human recordings for Hear it: the real Punjabi sound of a letter, vowel sign, word or note name.
// Only the app owner's own recordings, as small bundled files in assets/voice/ (see docs/VOICE-RECORDING-LIST.md for
// every file name expected). None exist yet, so no Hear it button shows. To add one, put the file in assets/voice/ and
// add a line here, for example:
//   'letter-04-sassa.m4a': require('../../assets/voice/letter-04-sassa.m4a'),
// Never use text-to-speech or a recording copied from another app or site.
export const RECORDINGS: Record<string, number> = {};
export const hasRecording = (file: string) => Object.prototype.hasOwnProperty.call(RECORDINGS, file);
