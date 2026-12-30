// Gurmukhi sound (feat_gurmukhi_sound): which voice speaks a letter, sign, Painti Akhri cell or word. Pure logic, no screens.
// Source order, never faked:
//   1. a recording the owner uploaded in the dashboard (approved, with a licence note),
//   2. the phone's own Punjabi (pa-IN) voice, always labelled "computer voice",
//   3. the phone's or browser's Hindi (hi-IN) voice reading the same sounds in Devanagari, labelled as a Hindi computer
//      voice close to Punjabi. Never for the tonal letters (ਘ ਝ ਢ ਧ ਭ, and ਹ under a letter), which Hindi says another way,
//      nor for ੴ: those wait for a recording or a Punjabi voice,
//   4. otherwise nothing (and always nothing but a recording for Gurbani: src/learn/sacred.ts): the screen says "Sound not added yet".
import { LETTERS, VOWELS, type Letter } from '../data/gurmukhi.ts';
import { mayVoice } from '../learn/sacred.ts';

export type Clip = { text: string; url: string; speaker?: string };
export type Source =
  | { kind: 'recording'; url: string; speaker: string }
  | { kind: 'voice' }
  | { kind: 'hindi'; text: string }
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

export function pickSource(text: string, lookup: Map<string, Clip>, base: string, voice: boolean, hindi = false): Source {
  const clip = lookup.get(nfc(text));
  if (clip) return { kind: 'recording', url: base + clip.url, speaker: clip.speaker || '' };
  if (!mayVoice(text)) return { kind: 'none' }; // Gurbani and sacred names: a person's recording, or nothing
  if (voice) return { kind: 'voice' };
  const d = hindi ? toDevanagari(text) : null;
  return d ? { kind: 'hindi', text: d } : { kind: 'none' };
}

// Gurmukhi and Devanagari share one layout in Unicode (a Gurmukhi letter is its Devanagari letter + 0x100), so a word's
// sounds can be written for a Hindi voice letter by letter. Null when the text has a sound Hindi does not have.
const TONAL = /[\u0A18\u0A1D\u0A22\u0A27\u0A2D]|\u0A4D\u0A39|\u0A74/; // ਘ ਝ ਢ ਧ ਭ, pairin ਹ, ੴ
const CARRIED: [RegExp, string][] = [
  [/\u0A05\u0A3E/g, '\u0906'], [/\u0A05\u0A48/g, '\u0910'], [/\u0A05\u0A4C/g, '\u0914'], // ਅਾ ਅੈ ਅੌ
  [/\u0A73\u0A41/g, '\u0909'], [/\u0A73\u0A42/g, '\u090A'], [/\u0A73\u0A4B/g, '\u0913'], [/\u0A73/g, '\u0909'], // ੳੁ ੳੂ ੳੋ ੳ
  [/\u0A72\u0A3F/g, '\u0907'], [/\u0A72\u0A40/g, '\u0908'], [/\u0A72\u0A47/g, '\u090F'], [/\u0A72/g, '\u0907'], // ੲਿ ੲੀ ੲੇ ੲ
];
export function toDevanagari(text: string): string | null {
  let t = nfc(String(text || '')).trim();
  if (!t || TONAL.test(t)) return null;
  for (const [re, to] of CARRIED) t = t.replace(re, to);
  // Addak doubles the letter after it: ੱਪ is प्प. A puff-of-air letter is doubled as its plain letter first: ੱਥ is त्थ.
  const PLAIN: Record<string, string> = { '\u0A16': '\u0A15', '\u0A1B': '\u0A1A', '\u0A20': '\u0A1F', '\u0A25': '\u0A24', '\u0A2B': '\u0A2A' };
  t = t.replace(/\u0A71([\u0A15-\u0A39\u0A59-\u0A5E])(\u0A3C?)/g, (_m, c: string, nukta: string) => `${nukta ? c : PLAIN[c] ?? c}${nukta}\u0A4D${c}${nukta}`).replace(/\u0A71/g, '');
  let out = '';
  for (const ch of t) {
    const c = ch.codePointAt(0)!;
    if (c === 0x0A70 || c === 0x0A02) out += '\u0902'; // tippi and bindi: the nasal mark
    else if (c === 0x0A51 || c === 0x0A75) continue; // udaat and yakash: no Hindi mark
    else if (c >= 0x0A01 && c <= 0x0A6F) out += String.fromCodePoint(c - 0x100);
    else if (c >= 0x0900 && c <= 0x097F) out += ch; // a Devanagari letter made above, or a danda
    else if (/\s/.test(ch)) out += ' ';
    else return null;
  }
  // ਸ਼ and ਲ਼ come apart under NFC (ਸ + ਼); Hindi has their own letters, श and ळ.
  return out.normalize('NFC').replace(/\u0938\u093C/g, '\u0936').replace(/\u0932\u093C/g, '\u0933');
}

// The words under the speaker button. A computer voice is always named as one; nothing is ever passed off as a person.
export function sourceLabel(s: Source): string {
  if (s.kind === 'recording') return s.speaker ? `Recording: ${s.speaker}` : 'Recording';
  if (s.kind === 'voice') return 'Computer voice';
  if (s.kind === 'hindi') return 'Hindi computer voice, close to the Punjabi sound';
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

// ---------- Painti Akhri: every consonant with every vowel sign ----------
export type Cell = { text: string; letter: Letter; signName: string };
export const CONSONANTS: Letter[] = LETTERS.slice(3); // the three vowel carriers are left out
export function barakhadiRow(letter: Letter): Cell[] {
  return VOWELS.map((v) => ({ text: letter.glyph + v.sign, letter, signName: v.name }));
}

// ---------- Tutor: hear, repeat, compare ----------
export type TutorStep = 'hear' | 'repeat' | 'compare';
export const TUTOR_STEPS: TutorStep[] = ['hear', 'repeat', 'compare'];
export const nextStep = (s: TutorStep): TutorStep => TUTOR_STEPS[Math.min(TUTOR_STEPS.indexOf(s) + 1, TUTOR_STEPS.length - 1)];
