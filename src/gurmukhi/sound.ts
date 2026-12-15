// Gurmukhi sound (feat_gurmukhi_sound): which voice speaks a letter, sign, barakhadi cell or word. Pure logic, no screens.
// Source order, never faked:
//   1. a recording the owner uploaded in the dashboard (approved, with a licence note),
//   2. the phone's own Punjabi (pa-IN) voice, always labelled "computer voice",
//   3. otherwise nothing: the screen says "Sound not added yet".
import { LETTERS, VOWELS, type Letter } from '../data/gurmukhi.ts';

export type Clip = { text: string; url: string; speaker?: string };
export type Source =
  | { kind: 'recording'; url: string; speaker: string }
  | { kind: 'voice' }
  | { kind: 'none' };

export type Speed = 'normal' | 'slow';
export const RATE: Record<Speed, number> = { normal: 1, slow: 0.6 };

const nfc = (s: string) => s.normalize('NFC');

// The server's answer, checked: only well-formed clips, found by their Gurmukhi text.
export function buildLookup(raw: unknown): Map<string, Clip> {
  const map = new Map<string, Clip>();
  const clips = raw && typeof raw === 'object' ? (raw as { clips?: unknown }).clips : null;
  if (!clips || typeof clips !== 'object') return map;
  for (const c of Object.values(clips as Record<string, unknown>)) {
    const o = c as Partial<Clip> | null;
    if (!o || typeof o.text !== 'string' || typeof o.url !== 'string' || !o.text || !o.url.startsWith('/api/gurmukhi-sound/file/')) continue;
    map.set(nfc(o.text), { text: o.text, url: o.url, speaker: typeof o.speaker === 'string' ? o.speaker : '' });
  }
  return map;
}

export function pickSource(text: string, lookup: Map<string, Clip>, base: string, voice: boolean): Source {
  const clip = lookup.get(nfc(text));
  if (clip) return { kind: 'recording', url: base + clip.url, speaker: clip.speaker || '' };
  return voice ? { kind: 'voice' } : { kind: 'none' };
}

// The words under the speaker button. A computer voice is always named as one; nothing is ever passed off as a person.
export function sourceLabel(s: Source): string {
  if (s.kind === 'recording') return s.speaker ? `Recording: ${s.speaker}` : 'Recording';
  if (s.kind === 'voice') return 'Computer voice';
  return 'Sound not added yet';
}

// ---------- Mouth position (English; a Punjabi speaker must confirm every line) ----------
// LETTERS is in painti order: three vowel carriers, s and h, then rows of five (plain, puff of air, voiced, tonal, nasal),
// then y, r, l, v and rh.
const ROW_HINT = [
  'Back of the tongue touches the soft part of the roof of the mouth.', // k row
  'The middle of the tongue touches the hard roof of the mouth.', // ch row
  'The tongue tip curls back and touches the roof of the mouth.', // curled-back row
  'The tongue tip touches the back of the upper teeth.', // tooth row
  'The lips close and then open.', // lip row
];
const STEP_HINT = [
  '', // plain
  'Let out a small puff of air as you say it.', // puff of air
  '', // voiced
  'Say it with a low, falling tone on the vowel after it.', // tonal
  'Let the sound come out through the nose.', // nasal
];
const SINGLE_HINT: Record<string, string> = {
  'ੳ': 'Mouth relaxed. This letter only carries a vowel.',
  'ਅ': 'Mouth relaxed and open. This letter only carries a vowel.',
  'ੲ': 'Mouth relaxed. This letter only carries a vowel.',
  'ਸ': 'Tongue tip near the upper teeth. Push air through the gap.',
  'ਹ': 'Open the mouth a little and breathe out from the throat.',
  'ਯ': 'The middle of the tongue lifts towards the roof of the mouth.',
  'ਰ': 'The tongue tip taps the ridge just behind the upper teeth.',
  'ਲ': 'The tongue tip touches the ridge behind the upper teeth. Air passes on both sides.',
  'ਵ': 'The lips come close and almost touch the teeth.',
  'ੜ': 'The tongue tip curls back and flicks forward quickly.',
};

export function mouthHint(letter: Letter): string {
  if (SINGLE_HINT[letter.glyph]) return SINGLE_HINT[letter.glyph];
  const i = LETTERS.findIndex((l) => l.glyph === letter.glyph);
  if (i < 5 || i > 29) return '';
  const k = i - 5;
  return [ROW_HINT[Math.floor(k / 5)], STEP_HINT[k % 5]].filter(Boolean).join(' ');
}

// ---------- Barakhadi: every consonant with every vowel sign ----------
export type Cell = { text: string; letter: Letter; signName: string };
export const CONSONANTS: Letter[] = LETTERS.slice(3); // the three vowel carriers are left out
export function barakhadiRow(letter: Letter): Cell[] {
  return VOWELS.map((v) => ({ text: letter.glyph + v.sign, letter, signName: v.name }));
}

// ---------- Tutor: hear, repeat, compare ----------
export type TutorStep = 'hear' | 'repeat' | 'compare';
export const TUTOR_STEPS: TutorStep[] = ['hear', 'repeat', 'compare'];
export const nextStep = (s: TutorStep): TutorStep => TUTOR_STEPS[Math.min(TUTOR_STEPS.indexOf(s) + 1, TUTOR_STEPS.length - 1)];
