// Learn Harmonium: keys and notes, the Sa selector, sargam notation, timing, play-along matching, lessons and saved data.
// Pure functions only (no React, no audio, no storage), so src/harmonium/logic.test.mjs can run them in Node.
// Age groups, the streak and day keys come from Learn Gurmukhi / Punjabi (src/learn/logic.ts), so both sections feel the same.
// Only its types are imported here, which keeps this file loadable on its own in Node; src/harmonium/hooks.ts joins them up.
import type { AgeGroup, Experience } from '../learn/logic';
import type { CourseStep, PartId, Term } from './course';
import { MIDDLE_SA } from './basics.ts';

// ---------- the keyboard ----------
// Three octaves and one key: C3 (key 0) to C6 (key 36). Sa is always on the first white key of each octave, like a
// harmonium with a scale changer: the Sa selector moves the sound, never the fingering.
export const KEY_COUNT = 37;
export { MIDDLE_SA };
export const BASE_MIDI = 48; // C3, the sound of key 0 when Sa is C
export type Labels = 'sargam' | 'western' | 'none';
export const LABELS: { id: Labels; label: string }[] = [
  { id: 'sargam', label: 'Sargam' }, { id: 'western', label: 'Western' }, { id: 'none', label: 'None' },
];
export const isLabels = (v: unknown): v is Labels => LABELS.some((l) => l.id === v);

// The Sa selector: shift in semitones, from G (5 down) to F sharp (6 up). The bundled sounds cover exactly this range.
export const SA_MIN = -5, SA_MAX = 6;
const WESTERN = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const SPOKEN = ['C', 'C sharp', 'D', 'D sharp', 'E', 'F', 'F sharp', 'G', 'G sharp', 'A', 'A sharp', 'B'];
export const SA_OPTIONS: { shift: number; name: string; spoken: string }[] = Array.from({ length: SA_MAX - SA_MIN + 1 }, (_, i) => {
  const shift = SA_MIN + i, pc = (shift + 12) % 12;
  return { shift, name: WESTERN[pc], spoken: SPOKEN[pc] };
});
export const clampShift = (n: unknown) => (typeof n === 'number' && Number.isInteger(n) ? Math.min(SA_MAX, Math.max(SA_MIN, n)) : 0);

export const midiOf = (key: number, shift: number) => BASE_MIDI + key + clampShift(shift);
export const westernName = (midi: number) => `${WESTERN[((midi % 12) + 12) % 12]}${Math.floor(midi / 12) - 1}`;
export const spokenWestern = (midi: number) => `${SPOKEN[((midi % 12) + 12) % 12]} ${Math.floor(midi / 12) - 1}`;
export const isBlack = (key: number) => [1, 3, 6, 8, 10].includes(((key % 12) + 12) % 12);
export const keyOfOffset = (offset: number): number | null => {
  const k = MIDDLE_SA + offset;
  return Number.isInteger(k) && k >= 0 && k < KEY_COUNT ? k : null;
};
export const offsetOfKey = (key: number) => key - MIDDLE_SA;

// The twelve swaras of one octave, by semitones above Sa. Komal (soft, flat) and tivra (sharp) are marked.
export type Swara = { semi: number; name: string; letter: string; komal: boolean; tivra: boolean };
export const SWARAS: Swara[] = [
  { semi: 0, name: 'Sa', letter: 'S', komal: false, tivra: false },
  { semi: 1, name: 'Re', letter: 'r', komal: true, tivra: false },
  { semi: 2, name: 'Re', letter: 'R', komal: false, tivra: false },
  { semi: 3, name: 'Ga', letter: 'g', komal: true, tivra: false },
  { semi: 4, name: 'Ga', letter: 'G', komal: false, tivra: false },
  { semi: 5, name: 'Ma', letter: 'M', komal: false, tivra: false },
  { semi: 6, name: 'Ma', letter: 'M#', komal: false, tivra: true },
  { semi: 7, name: 'Pa', letter: 'P', komal: false, tivra: false },
  { semi: 8, name: 'Dha', letter: 'd', komal: true, tivra: false },
  { semi: 9, name: 'Dha', letter: 'D', komal: false, tivra: false },
  { semi: 10, name: 'Ni', letter: 'n', komal: true, tivra: false },
  { semi: 11, name: 'Ni', letter: 'N', komal: false, tivra: false },
];
export type Octave = 'mandra' | 'madhya' | 'taar' | 'ati-taar';
const OCTAVES: Octave[] = ['mandra', 'madhya', 'taar', 'ati-taar'];
export const OCTAVE_LABEL: Record<Octave, string> = { mandra: 'low', madhya: 'middle', taar: 'high', 'ati-taar': 'top' };
export const swaraOf = (key: number) => SWARAS[((key % 12) + 12) % 12];
export const octaveOf = (key: number): Octave => OCTAVES[Math.min(3, Math.max(0, Math.floor(key / 12)))];

// What a key shows. Komal swaras are underlined and tivra Ma has a mark above, as in printed sargam.
export type KeyLabel = { text: string; komal: boolean; tivra: boolean; octave: Octave };
export function keyLabel(key: number, labels: Labels, shift: number): KeyLabel {
  const s = swaraOf(key), octave = octaveOf(key);
  if (labels === 'none') return { text: '', komal: false, tivra: false, octave };
  if (labels === 'western') return { text: westernName(midiOf(key, shift)), komal: false, tivra: false, octave };
  return { text: s.name, komal: s.komal, tivra: s.tivra, octave };
}
// The word a black key carries above its name in sargam: "komal" (Re, Ga, Dha, Ni) or "tivra" (Ma), so a black key
// never shows only the same name as the white key beside it. Empty for white keys and for Western or no names.
export const markWord = (l: KeyLabel): '' | 'komal' | 'tivra' => (l.komal ? 'komal' : l.tivra ? 'tivra' : '');
// For screen readers: "komal Re, middle octave, sounds D sharp 4".
export function keyName(key: number, shift: number): string {
  const s = swaraOf(key);
  const name = `${s.komal ? 'komal ' : s.tivra ? 'tivra ' : ''}${s.name}`;
  return `${name}, ${OCTAVE_LABEL[octaveOf(key)]} octave, sounds ${spokenWestern(midiOf(key, shift))}`;
}

// ---------- key geometry (one view catches every finger, so this finds the key under each touch) ----------
export type KeyRect = { key: number; x: number; y: number; w: number; h: number; black: boolean };
export type KeyboardLayout = { width: number; height: number; whiteW: number; keys: KeyRect[] };
export const BLACK_RATIO = 0.7; // black key width as a share of a white key; 0.7 x 64 = 45 px, above the 44 px minimum
export function keyboardLayout(whiteW: number, height: number): KeyboardLayout {
  const keys: KeyRect[] = [];
  let white = 0;
  const bw = whiteW * BLACK_RATIO, bh = height * 0.6;
  for (let k = 0; k < KEY_COUNT; k++) {
    if (isBlack(k)) keys.push({ key: k, x: white * whiteW - bw / 2, y: 0, w: bw, h: bh, black: true });
    else { keys.push({ key: k, x: white * whiteW, y: 0, w: whiteW, h: height, black: false }); white++; }
  }
  return { width: white * whiteW, height, whiteW, keys };
}
// Black keys sit on top, so they are checked first.
export function keyAt(layout: KeyboardLayout, x: number, y: number): number | null {
  if (!(y >= 0 && y <= layout.height && x >= 0 && x < layout.width)) return null;
  const inside = (r: KeyRect) => x >= r.x && x < r.x + r.w && y >= r.y && y <= r.y + r.h;
  return (layout.keys.find((r) => r.black && inside(r)) ?? layout.keys.find((r) => !r.black && inside(r)))?.key ?? null;
}
// Left edge of a key's octave, for the octave buttons and for keeping the lit key in view.
export const keyX = (layout: KeyboardLayout, key: number) => layout.keys[Math.min(KEY_COUNT - 1, Math.max(0, key))].x;

// ---------- sargam notation (this app's own simple key; see NOTATION_KEY) ----------
// Tokens are separated by spaces. S R G M P D N are shuddh (natural); r g d n are komal; M# is tivra Ma.
// ' after a note is the high octave, , the low octave (S' high Sa, N, low Ni). :2 gives a note 2 beats (also :0.5).
// - holds the note before it one more beat, _ is a one-beat rest, S+G+P is a chord, | and || are bar lines.
export const NOTATION_KEY: { sign: string; meaning: string }[] = [
  { sign: 'S R G M P D N', meaning: 'Sa Re Ga Ma Pa Dha Ni (shuddh, the natural notes, white keys when Sa is C)' },
  { sign: 'r g d n', meaning: 'Komal (soft) Re, Ga, Dha and Ni, one key lower. Shown underlined on the keys.' },
  { sign: 'M#', meaning: 'Tivra (sharp) Ma, one key higher than Ma. Shown with a mark above.' },
  { sign: "S'  R'", meaning: 'High octave (taar saptak): add a \' after the note' },
  { sign: 'N,  D,', meaning: 'Low octave (mandra saptak): add a , after the note' },
  { sign: 'S:2  G:0.5', meaning: 'How many beats the note lasts (1 if not written)' },
  { sign: '-', meaning: 'Hold the note before it for one more beat' },
  { sign: '_', meaning: 'Rest: one beat of silence (_:2 for two)' },
  { sign: 'S+G+P', meaning: 'A chord: these keys together' },
  { sign: '|  ||', meaning: 'Bar line and end line (only for reading; they take no time)' },
];
const LETTERS: Record<string, number> = { S: 0, r: 1, R: 2, g: 3, G: 4, M: 5, P: 7, d: 8, D: 9, n: 10, N: 11 };
export type NoteEvent = { kind: 'note' | 'chord' | 'rest'; offsets: number[]; beats: number; start: number; text: string };
export type Parsed = { events: NoteEvent[]; beats: number; errors: string[] };
const MAX_TOKENS = 600;

function parseNote(raw: string): { offset: number } | { error: string } {
  const m = /^([SRGMPDNrgdnm])(#?)([',]*)$/.exec(raw);
  if (!m) return { error: 'is not a note' };
  const [, letter, sharp, marks] = m;
  if (letter === 'm') return { error: 'is not a note: write M for Ma or M# for tivra Ma' };
  if (sharp && letter !== 'M') return { error: 'only Ma can be tivra (M#)' };
  if (marks.includes("'") && marks.includes(',')) return { error: "cannot be both high (') and low (,)" };
  const octave = [...marks].reduce((n, c) => n + (c === "'" ? 1 : -1), 0);
  const offset = LETTERS[letter] + (sharp ? 1 : 0) + octave * 12;
  if (keyOfOffset(offset) == null) return { error: 'is outside the three octaves (lowest S, , highest S\'\')' };
  return { offset };
}
export function parseSargam(text: unknown): Parsed {
  const tokens = String(text ?? '').replace(/\|\|?/g, ' ').trim().split(/\s+/).filter(Boolean);
  const events: NoteEvent[] = [];
  const errors: string[] = [];
  if (tokens.length > MAX_TOKENS) return { events: [], beats: 0, errors: [`Too long: at most ${MAX_TOKENS} notes`] };
  let at = 0;
  tokens.forEach((tok, i) => {
    const where = `Note ${i + 1} "${tok}"`;
    if (tok === '-') {
      const last = events[events.length - 1];
      if (!last) { errors.push(`${where}: a hold (-) needs a note before it`); return; }
      last.beats += 1; at += 1; return;
    }
    const [body, len, extra] = tok.split(':');
    let beats = 1;
    if (len !== undefined) {
      beats = Number(len);
      if (extra !== undefined || !/^\d+(\.\d{1,2})?$/.test(len) || !(beats > 0 && beats <= 16)) { errors.push(`${where}: beats after : must be a number from 0.25 to 16`); return; }
    }
    if (body === '_') { events.push({ kind: 'rest', offsets: [], beats, start: at, text: tok }); at += beats; return; }
    const parts = body.split('+');
    const offsets: number[] = [];
    for (const p of parts) {
      const r = parseNote(p);
      if ('error' in r) { errors.push(`${where}: "${p}" ${r.error}`); return; }
      if (!offsets.includes(r.offset)) offsets.push(r.offset);
    }
    events.push({ kind: offsets.length > 1 ? 'chord' : 'note', offsets, beats, start: at, text: tok });
    at += beats;
  });
  if (!errors.length && !events.some((e) => e.kind !== 'rest')) errors.push('Write at least one note');
  // Holds change the beats of an event after its start was fixed, so starts are recomputed once at the end.
  let t = 0;
  for (const e of events) { e.start = t; t += e.beats; }
  return { events: errors.length ? [] : events, beats: errors.length ? 0 : t, errors };
}
// One note as notation text, e.g. offset -1 is "N," and offset 13 is "r'".
export function offsetText(offset: number): string {
  const pc = ((offset % 12) + 12) % 12, oct = Math.floor(offset / 12);
  return SWARAS[pc].letter + (oct > 0 ? "'".repeat(oct) : ','.repeat(-oct));
}

// ---------- timing ----------
export const BPM_MIN = 30, BPM_MAX = 200;
export const clampBpm = (n: unknown, fallback = 70) => (typeof n === 'number' && Number.isFinite(n) ? Math.round(Math.min(BPM_MAX, Math.max(BPM_MIN, n))) : fallback);
export const beatMs = (bpm: number) => 60000 / clampBpm(bpm);
// When each sounding event starts and how long it lasts, in milliseconds. Rests take time but make no sound.
export type Timed = { start: number; dur: number; keys: number[] };
export function schedule(events: NoteEvent[], bpm: number): Timed[] {
  const b = beatMs(bpm);
  return events.filter((e) => e.kind !== 'rest').map((e) => ({ start: e.start * b, dur: e.beats * b, keys: e.offsets.map((o) => MIDDLE_SA + o) }));
}
export const durationMs = (p: Parsed, bpm: number) => p.beats * beatMs(bpm);
// Metronome: the delay to the next beat from a fixed start, so ticks never drift however late a timer fires.
// `after` is the beat struck last: a timer may fire a hair early, and that beat must not be struck again.
export function nextBeat(startMs: number, bpm: number, nowMs: number, after = -1): { index: number; at: number } {
  const b = beatMs(bpm);
  const index = Math.max(0, after + 1, Math.ceil((nowMs - startMs) / b - 1e-9));
  return { index, at: startMs + index * b };
}

// ---------- taal: the clap guide ----------
// Tali (clap) and khali (wave) for common cycles. The first beat of a cycle is the sam.
export type TaalId = 'keherva' | 'dadra' | 'teentaal' | 'rupak';
export type Taal = { id: TaalId; name: string; beats: number; groups: number[]; marks: ('clap' | 'wave')[] };
export const TAALS: Taal[] = [
  { id: 'dadra', name: 'Dadra', beats: 6, groups: [3, 3], marks: ['clap', 'wave'] },
  { id: 'rupak', name: 'Rupak', beats: 7, groups: [3, 2, 2], marks: ['wave', 'clap', 'clap'] },
  { id: 'keherva', name: 'Keherva', beats: 8, groups: [4, 4], marks: ['clap', 'wave'] },
  { id: 'teentaal', name: 'Teentaal', beats: 16, groups: [4, 4, 4, 4], marks: ['clap', 'clap', 'wave', 'clap'] },
];
export const taalOf = (id: unknown) => TAALS.find((t) => t.id === id) ?? null;
export type TaalBeat = { n: number; action: 'clap' | 'wave' | 'tap'; sam: boolean };
export function taalBeats(t: Taal): TaalBeat[] {
  const out: TaalBeat[] = [];
  t.groups.forEach((g, gi) => {
    for (let i = 0; i < g; i++) out.push({ n: out.length + 1, action: i === 0 ? t.marks[gi] : 'tap', sam: out.length === 0 });
  });
  return out;
}

// ---------- play-along: notes in order, with forgiving timing ----------
// A step is one note or chord to play. Rests are skipped. A wrong key never fails a step; it only counts as a slip.
export type Step = { keys: number[]; start: number; beats: number };
export const stepsOf = (events: NoteEvent[]): Step[] => events.filter((e) => e.kind !== 'rest').map((e) => ({ keys: e.offsets.map((o) => MIDDLE_SA + o), start: e.start, beats: e.beats }));
export type Match = { i: number; got: number[]; slips: number; onTime: number; timed: number; done: boolean };
export const START_MATCH: Match = { i: 0, got: [], slips: 0, onTime: 0, timed: 0, done: false };
export type MatchOptions = {
  anyOctave?: boolean; // the same swara in another octave also counts (easy mode, little learners, seniors)
  timing?: { bpm: number; startMs: number; speed?: number }; // slow mode: when beat 0 of the tune was; speed 0.25 to 1 stretches the beats (guided play-along)
};
// Forgiving: half a beat either side, and never less than 400 ms.
export const timingWindow = (bpm: number, speed = 1) => Math.max(400, beatMs(bpm) / (speed > 0 ? speed : 1) / 2);
const same = (a: number, b: number, anyOctave?: boolean) => (anyOctave ? (((a - b) % 12) + 12) % 12 === 0 : a === b);
export function press(steps: Step[], m: Match, key: number, atMs: number, o: MatchOptions = {}): Match {
  if (m.done || m.i >= steps.length) return { ...m, done: true };
  const step = steps[m.i];
  // `got` holds the step's own keys, so one note in two octaves (Sa with high Sa) is two keys to press, also when any octave counts.
  const want = step.keys.filter((k) => !m.got.includes(k));
  const hit = want.find((k) => k === key) ?? want.find((k) => same(key, k, o.anyOctave));
  if (hit === undefined) {
    // Pressing a key of the chord again is not a slip.
    return step.keys.some((k) => same(key, k, o.anyOctave)) ? m : { ...m, slips: m.slips + 1 };
  }
  const got = [...m.got, hit];
  if (got.length < step.keys.length) return { ...m, got };
  let { onTime, timed } = m;
  if (o.timing) {
    const sp = o.timing.speed && o.timing.speed > 0 ? o.timing.speed : 1;
    const due = o.timing.startMs + (step.start * beatMs(o.timing.bpm)) / sp;
    timed++;
    if (Math.abs(atMs - due) <= timingWindow(o.timing.bpm, sp)) onTime++;
  }
  const i = m.i + 1;
  return { i, got: [], slips: m.slips, onTime, timed, done: i >= steps.length };
}
// The keys of a step to light: the ones still to press lead, as the keyboard moves to the first. On a phone held upright
// Sa and Pa are never in view together, and the second key of a chord would glow out of sight.
export const toPressFirst = (keys: number[], got: number[]) => [...keys.filter((k) => !got.includes(k)), ...keys.filter((k) => got.includes(k))];
// Waiting mode passes once every note is played in order. Slow mode also asks for 6 in 10 notes near the beat.
export const ON_TIME_PASS = 0.6;
export function matchPassed(m: Match, steps: Step[]): boolean {
  if (!m.done || m.i < steps.length) return false;
  return m.timed === 0 || m.onTime / m.timed >= ON_TIME_PASS;
}

// ---------- how the instrument feels for this learner ----------
// Built on the Learn Gurmukhi / Punjabi experience: seniors get the largest keys and never a timer, little learners big keys.
export type Feel = { whiteW: number; keyH: number; textScale: number; slowMode: boolean; pump: boolean; anyOctave: boolean; highContrast: boolean };
export function feel(x: Experience): Feel {
  const big = x.age === 'seniors' ? 1.35 : x.age === 'little' ? 1.2 : 1;
  return {
    whiteW: Math.round(64 * big), keyH: Math.round(190 * Math.min(big, 1.2)), textScale: x.textScale,
    slowMode: x.timerAllowed, pump: x.timerAllowed, // both run against the clock, so not for little learners or seniors
    anyOctave: x.easy || x.age === 'little' || x.age === 'seniors', highContrast: x.highContrast,
  };
}

// ---------- bellows ----------
// Plain mode: the bellows set the volume. Pump mode: each pump adds air, and the air slowly runs out.
export const LEAK_PER_SECOND = 0.1;
export const airAfter = (air: number, ms: number) => Math.max(0, Math.min(1, air - (LEAK_PER_SECOND * Math.max(0, ms)) / 1000));
export const pumpAir = (air: number, amount = 0.25) => Math.min(1, Math.max(0, air) + amount);
export const clamp01 = (n: unknown, fallback: number) => (typeof n === 'number' && Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : fallback);

// ---------- content (admin rows, cleaned) ----------
export const LESSON_CODES = ['H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'H7', 'H8', 'H9', 'H10'];
export const TOOLS = ['drone', 'metronome', 'taal', 'record', 'chords', 'notation'] as const;
export type Tool = (typeof TOOLS)[number];
// The owner's own Punjabi and Hindi for a row, from the dashboard (titlePa, titleHi ...). Rows without them, as from an older
// server, have none and show the app's draft or the English (./lessonText.ts).
export type OwnWords = { pa?: { title?: string; goal?: string; about?: string; body?: string[] }; hi?: { title?: string; goal?: string; about?: string; body?: string[] } };
export type Lesson = { id: string; code: string; n: number; title: string; goal: string; body: string[]; tools: Tool[]; own?: OwnWords };
export type Piece = {
  id: string; kind: 'exercise' | 'melody'; type: string; title: string; about: string; lesson: string; required: boolean;
  notation: string; parsed: Parsed; bpm: number; taal: TaalId | null; licence: string; own?: OwnWords;
};
const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
function rowsWithIds(rows: unknown): Record<string, unknown>[] {
  if (!Array.isArray(rows)) return [];
  const seen = new Set<string>();
  return rows.filter((r): r is Record<string, unknown> => {
    if (!r || typeof r !== 'object') return false;
    const id = str((r as Record<string, unknown>).id);
    if (!id || seen.has(id)) return false;
    seen.add(id); return true;
  });
}
const paragraphs = (v: unknown) => str(v).split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
function ownWords(r: Record<string, unknown>): { own?: OwnWords } {
  const of = (l: 'Pa' | 'Hi') => {
    const w = Object.fromEntries(['title', 'goal', 'about'].map((k) => [k, str(r[k + l])]).filter(([, v]) => v));
    const body = paragraphs(r['body' + l]);
    return Object.keys(w).length || body.length ? { ...w, ...(body.length ? { body } : {}) } : undefined;
  };
  const pa = of('Pa'), hi = of('Hi');
  return pa || hi ? { own: { ...(pa ? { pa } : {}), ...(hi ? { hi } : {}) } } : {};
}
export function toLessons(rows: unknown): Lesson[] {
  const seen = new Set<string>();
  return rowsWithIds(rows).map((r) => ({
    id: str(r.id), code: str(r.code).toUpperCase(), n: LESSON_CODES.indexOf(str(r.code).toUpperCase()) + 1, title: str(r.title), goal: str(r.goal),
    body: paragraphs(r.body), ...ownWords(r),
    tools: str(r.tools).split(/[,\s]+/).filter((t): t is Tool => (TOOLS as readonly string[]).includes(t)),
  })).filter((l) => {
    if (l.n < 1 || !l.title || seen.has(l.code)) return false;
    seen.add(l.code); return true;
  }).sort((a, b) => a.n - b.n);
}
function toPieces(rows: unknown, kind: Piece['kind']): Piece[] {
  return rowsWithIds(rows).map((r) => {
    const notation = str(r.notation);
    return {
      id: str(r.id), kind, type: str(r.type) || (kind === 'melody' ? 'melody' : 'exercise'), title: str(r.title), about: str(r.about),
      lesson: str(r.lesson).toUpperCase(), required: str(r.required) !== 'extra practice', notation, parsed: parseSargam(notation),
      bpm: clampBpm(Number(r.tempo) || undefined), taal: taalOf(str(r.taal))?.id ?? null, licence: str(r.licence), ...ownWords(r),
    };
  }).filter((p) => p.title && p.parsed.errors.length === 0);
}
export const toExercises = (rows: unknown) => toPieces(rows, 'exercise');
export const toMelodies = (rows: unknown) => toPieces(rows, 'melody');
export const piecesFor = (pieces: Piece[], code: string) => pieces.filter((p) => p.lesson === code);

// ---------- saved progress (this phone only, like Learn Gurmukhi / Punjabi) ----------
export type PieceState = { passed: boolean; tries: number; best: number }; // best: share of notes on time in slow mode
export type HarmoniumState = {
  v: 1;
  reached: number; // highest lesson open (1..10); earlier lessons stay open
  passed: string[]; // lesson codes passed
  pieces: Record<string, PieceState>;
  steps: string[]; // Start here: ids of the finished tutor steps
  days: string[];
  settings: {
    labels: Labels; shift: number; volume: number; pump: boolean;
    droneSa: boolean; dronePa: boolean; droneVolume: number; bpm: number; taal: TaalId;
  };
};
export const DEFAULT_SETTINGS: HarmoniumState['settings'] = { labels: 'sargam', shift: 0, volume: 0.8, pump: false, droneSa: false, dronePa: false, droneVolume: 0.4, bpm: 70, taal: 'keherva' };
export const EMPTY_HARMONIUM: HarmoniumState = { v: 1, reached: 1, passed: [], pieces: {}, steps: [], days: [], settings: DEFAULT_SETTINGS };
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const LAST = LESSON_CODES.length;
const clampLesson = (n: unknown) => (typeof n === 'number' && Number.isInteger(n) ? Math.min(LAST, Math.max(1, n)) : 1);
// Reads saved data of any shape. Anything that does not fit is dropped or set back to its default, never thrown.
export function parseHarmonium(raw: string | null | undefined): HarmoniumState {
  if (!raw) return EMPTY_HARMONIUM;
  let p: any;
  try { p = JSON.parse(raw); } catch { return EMPTY_HARMONIUM; }
  if (!p || typeof p !== 'object' || Array.isArray(p)) return EMPTY_HARMONIUM;
  const pieces: Record<string, PieceState> = {};
  if (p.pieces && typeof p.pieces === 'object' && !Array.isArray(p.pieces)) {
    for (const [k, s] of Object.entries(p.pieces as Record<string, any>)) {
      if (k.length > 60 || !s || typeof s !== 'object') continue;
      pieces[k] = { passed: s.passed === true, tries: Number.isInteger(s.tries) && s.tries > 0 ? Math.min(s.tries, 1e6) : 0, best: clamp01(s.best, 0) };
    }
  }
  const s = p.settings && typeof p.settings === 'object' ? p.settings : {};
  return {
    v: 1,
    reached: clampLesson(p.reached),
    passed: Array.isArray(p.passed) ? [...new Set<string>(p.passed.filter((c: unknown) => typeof c === 'string' && LESSON_CODES.includes(c)))] : [],
    pieces,
    steps: cleanDone(p.steps),
    days: Array.isArray(p.days) ? [...new Set<string>(p.days.filter((d: unknown) => typeof d === 'string' && DAY.test(d)))].sort().slice(-400) : [],
    settings: {
      labels: isLabels(s.labels) ? s.labels : DEFAULT_SETTINGS.labels,
      shift: clampShift(s.shift),
      volume: clamp01(s.volume, DEFAULT_SETTINGS.volume),
      pump: s.pump === true,
      droneSa: s.droneSa === true, dronePa: s.dronePa === true,
      droneVolume: clamp01(s.droneVolume, DEFAULT_SETTINGS.droneVolume),
      bpm: clampBpm(s.bpm, DEFAULT_SETTINGS.bpm),
      taal: taalOf(s.taal)?.id ?? DEFAULT_SETTINGS.taal,
    },
  };
}

export const lessonOpen = (s: HarmoniumState, n: number) => n >= 1 && n <= s.reached;
// A lesson is done when every piece it needs has been played through. A lesson with no pieces is marked done by hand.
export function lessonDone(s: HarmoniumState, lesson: Lesson, pieces: Piece[]): boolean {
  const need = pieces.filter((p) => p.lesson === lesson.code && p.required);
  return s.passed.includes(lesson.code) || (need.length > 0 && need.every((p) => s.pieces[p.id]?.passed));
}
export function lessonProgress(s: HarmoniumState, lesson: Lesson, pieces: Piece[]): { done: number; total: number } {
  const need = pieces.filter((p) => p.lesson === lesson.code && p.required);
  return { done: need.filter((p) => s.pieces[p.id]?.passed).length, total: need.length };
}
// Saves one play-through. Finishing the last needed piece of the highest open lesson opens the next one.
export function recordPiece(s: HarmoniumState, piece: Piece, passed: boolean, onTimeShare: number, lessons: Lesson[], pieces: Piece[], today: string): HarmoniumState {
  const prev = s.pieces[piece.id] ?? { passed: false, tries: 0, best: 0 };
  const next: HarmoniumState = {
    ...s,
    pieces: { ...s.pieces, [piece.id]: { passed: prev.passed || passed, tries: prev.tries + 1, best: Math.max(prev.best, passed ? clamp01(onTimeShare, 0) : 0) } },
    days: s.days.includes(today) ? s.days : [...s.days, today].sort().slice(-400),
  };
  const lesson = lessons.find((l) => l.code === piece.lesson);
  return lesson && lessonDone(next, lesson, pieces) ? markLesson(next, lesson, today) : next;
}
export function markLesson(s: HarmoniumState, lesson: Lesson, today: string): HarmoniumState {
  const passed = s.passed.includes(lesson.code) ? s.passed : [...s.passed, lesson.code];
  const reached = lesson.n === s.reached && lesson.n < LAST ? lesson.n + 1 : s.reached;
  return { ...s, passed, reached, days: s.days.includes(today) ? s.days : [...s.days, today].sort().slice(-400) };
}

// Kind words, never "wrong". The app does not listen to singing, so nothing here is about the voice.
// `guided` (feat_harm_guided): the ways to practise are then called Demo, Learn and Play along.
export function pieceMessage(age: AgeGroup, m: Match, steps: Step[], guided = false): string {
  const ok = matchPassed(m, steps);
  if (!ok && m.timed > 0 && m.done) return age === 'seniors' ? 'All the notes, in order. Try it in waiting mode, with no clock at all.' : guided ? 'Every note in order. Next time stay a little closer to the beat, or choose Learn, where the light waits for you.' : 'Every note in order. Next time stay a little closer to the beat, or use waiting mode.';
  if (!ok) return 'Keep going, one key at a time.';
  if (age === 'seniors') return 'Beautifully played. Well done.';
  if (age === 'little') return 'You played it all! Super!';
  return m.slips === 0 ? 'Every note in order, first time. Wonderful!' : 'Played in order. Well done.';
}

// ---------- recordings: the keys you played, kept on this phone only ----------
// Not the microphone: a recording is the list of keys pressed and released, played back with the same sounds.
export type KeyEvent = { t: number; k: number; d: 0 | 1 }; // ms from the start, key, 1 down 0 up
export type Recording = { id: string; name: string; at: string; shift: number; ms: number; events: KeyEvent[] };
export const MAX_RECORDINGS = 20, MAX_EVENTS = 4000, MAX_RECORD_MS = 10 * 60 * 1000;
export function parseRecordings(raw: string | null | undefined): Recording[] {
  if (!raw) return [];
  let p: any;
  try { p = JSON.parse(raw); } catch { return []; }
  if (!Array.isArray(p)) return [];
  const seen = new Set<string>();
  return p.filter((r) => r && typeof r === 'object' && typeof r.id === 'string' && r.id.length <= 40 && !seen.has(r.id) && seen.add(r.id) && Array.isArray(r.events))
    .map((r): Recording => {
      const events = cleanEvents(r.events);
      return { id: r.id, name: typeof r.name === 'string' ? r.name.slice(0, 60) : 'Recording', at: typeof r.at === 'string' && DAY.test(r.at.slice(0, 10)) ? r.at.slice(0, 25) : '', shift: clampShift(r.shift), ms: events.length ? events[events.length - 1].t : 0, events };
    })
    .filter((r) => r.events.length > 0)
    .slice(0, MAX_RECORDINGS);
}
// The name of a new recording: the first number whose name is not taken, so deleting an old one never leaves two of one name.
export function freeName(name: (n: number) => string, list: Pick<Recording, 'name'>[]): string {
  let n = list.length + 1;
  while (list.some((r) => r.name === name(n))) n++;
  return name(n);
}
// The end of a recording, `at` ms after it began: keys still down are let go at that moment. Null when no key was
// pressed, so the screen can say that nothing was played instead of keeping, or silently dropping, an empty one.
export function finishTake(events: KeyEvent[], at: number): { ms: number; events: KeyEvent[] } | null {
  const end = Math.max(0, Math.min(at, MAX_RECORD_MS));
  const open = new Set<number>();
  for (const e of events) { if (e.d) open.add(e.k); else open.delete(e.k); }
  const all = cleanEvents([...events, ...[...open].map((k) => ({ t: end, k, d: 0 as const }))]);
  return all.some((e) => e.d === 1) ? { ms: all[all.length - 1].t, events: all } : null;
}
export function cleanEvents(list: unknown): KeyEvent[] {
  if (!Array.isArray(list)) return [];
  return list.filter((e) => e && typeof e === 'object' && Number.isFinite(e.t) && e.t >= 0 && e.t <= MAX_RECORD_MS && Number.isInteger(e.k) && e.k >= 0 && e.k < KEY_COUNT && (e.d === 0 || e.d === 1))
    .map((e) => ({ t: Math.round(e.t), k: e.k, d: e.d as 0 | 1 }))
    .sort((a, b) => a.t - b.t)
    .slice(0, MAX_EVENTS);
}

// ---------- Start here: the step-by-step tutor (steps and words are in src/harmonium/course.ts) ----------
// Text a learner reads in a step, in reading order. Used to check that every word is explained the first time.
export const stepText = (s: CourseStep) => [s.title, ...s.explain, s.doing, ...s.hints, s.recap, s.reminder].join('\n');
// The glossary words a step uses, in glossary order.
export const wordsUsed = (s: CourseStep, glossary: Term[]) => glossary.filter((g) => g.match.test(stepText(s))).map((g) => g.id);
export const stepsIn = (course: CourseStep[], code: string) => course.filter((s) => s.chapter === code);

// Progress: `done` lists the finished step ids. A step is open when every step before it is done, so the open
// steps are always one unbroken run from the start. Unknown ids (from an older app) are ignored.
export function reachedIndex(course: CourseStep[], done: readonly string[]): number {
  const set = new Set(done);
  const i = course.findIndex((s) => !set.has(s.id));
  return i < 0 ? course.length : i;
}
export const stepOpen = (course: CourseStep[], done: readonly string[], i: number) => i >= 0 && i < course.length && i <= reachedIndex(course, done);
export const courseDone = (course: CourseStep[], done: readonly string[]) => reachedIndex(course, done) >= course.length;
// Where Continue goes: the first step not done yet, or the last step once everything is done.
export const nextStep = (course: CourseStep[], done: readonly string[]) => course[Math.min(reachedIndex(course, done), course.length - 1)];
export function chapterProgress(course: CourseStep[], done: readonly string[], code: string): { done: number; total: number; open: boolean } {
  const steps = stepsIn(course, code);
  return { done: steps.filter((s) => done.includes(s.id)).length, total: steps.length, open: stepOpen(course, done, course.indexOf(steps[0])) };
}
// Saves a finished step. A step that is not open yet is not saved: steps cannot be skipped.
export function completeStep(course: CourseStep[], done: readonly string[], id: string): string[] {
  const i = course.findIndex((s) => s.id === id);
  if (!stepOpen(course, done, i) || done.includes(id)) return [...done];
  return [...done, id];
}
export const MAX_STEPS_DONE = 200;
export function cleanDone(list: unknown): string[] {
  if (!Array.isArray(list)) return [];
  return [...new Set(list.filter((x): x is string => typeof x === 'string' && x.length > 0 && x.length <= 40))].slice(0, MAX_STEPS_DONE);
}

// Now you try. Targets are keys (numbers) for key steps and part or line ids (strings) for the others. Nothing
// ever fails: a slip only brings a gentle hint, and the glow stays on the right target until it is pressed.
export type Target = number | string;
export function targetsOf(s: CourseStep): Target[] {
  const t = s.tryIt;
  if (t.kind === 'keys') return stepsOf(parseSargam(t.notation).events).map((e) => e.keys[0]);
  if (t.kind === 'parts') return [...t.parts];
  if (t.kind === 'checks') return t.checks.map((_, i) => `check-${i}`);
  if (t.kind === 'taal') return taalTargets(t.taal, t.cycles);
  return Array.from({ length: Math.max(1, t.strokes) }, () => 'stroke');
}
export type Tutor = { i: number; slips: number; hint: string | null; done: boolean };
export const START_TUTOR: Tutor = { i: 0, slips: 0, hint: null, done: false };
export type TutorOptions = { anyOctave?: boolean; hintAfter?: number };
export function tutorPress(s: CourseStep, targets: Target[], t: Tutor, got: Target, o: TutorOptions = {}): Tutor {
  if (t.done || t.i >= targets.length) return { ...t, done: true };
  const want = targets[t.i];
  const hit = typeof want === 'number' && typeof got === 'number' ? same(got, want, o.anyOctave) : got === want;
  if (hit) {
    const i = t.i + 1;
    return { i, slips: t.slips, hint: null, done: i >= targets.length };
  }
  const slips = t.slips + 1;
  return { ...t, slips, hint: slipHint(s, want, got, slips, o.hintAfter ?? 2) };
}
// First where the right target is; from `hintAfter` slips on, the step's own hints as well, one at a time.
export function slipHint(s: CourseStep, want: Target, got: Target, slips: number, hintAfter = 2): string {
  const after = Math.max(1, hintAfter);
  const own = s.hints.length && slips >= after ? s.hints[(slips - after) % s.hints.length] : null;
  if (typeof want === 'number' && typeof got === 'number') return own ? `${keyHint(want, got)} ${own}` : keyHint(want, got);
  if (s.tryIt.kind === 'parts') {
    const name = (id: Target) => PART_NAMES[id as PartId] ?? 'that part';
    return `That is the ${name(got)}. Now tap the glowing part: the ${name(want)}.`;
  }
  if (s.tryIt.kind === 'checks') return 'Nearly. Tick the glowing line first; the lines go in order.';
  if (s.tryIt.kind === 'taal') {
    const line = `That was ${TAAL_WORD[String(got)] ?? 'a different beat'}. This beat is ${TAAL_WORD[String(want)] ?? 'the next one'}.`;
    return own ? `${line} ${own}` : line;
  }
  return own ?? 'Slide across the pad, then lift your finger.';
}
const PART_NAMES: Record<PartId, string> = { bellows: 'bellows', keys: 'keys', stops: 'stops', drone: 'drone stops' };
export function swaraName(key: number): string {
  const sw = swaraOf(key);
  return `${sw.komal ? 'komal ' : sw.tivra ? 'tivra ' : ''}${sw.name}`;
}
// A key of the drawn keyboard for a screen reader: "high Sa", "komal Re", "low tivra Ma" (the middle octave needs no word).
export function drawnName(key: number): string {
  const o = octaveOf(key);
  return `${o === 'madhya' ? '' : `${OCTAVE_LABEL[o]} `}${swaraName(key)}`;
}
// The lit black keys of a drawing, named in full and once each, lowest first: ["komal Re", "tivra Ma"].
export function blackKeyNames(keys: number[]): string[] {
  const seen = new Set<string>();
  return [...keys].sort((a, b) => a - b).filter(isBlack).map(swaraName).filter((n) => (seen.has(n) ? false : (seen.add(n), true)));
}
// Where the glowing key is from the key that was pressed, in plain words.
export function keyHint(want: number, got: number): string {
  if (want === got) return 'Yes, that one.';
  const was = `That was ${swaraName(got)}.`, side = want > got ? 'right' : 'left';
  if (same(want, got, true)) return `${was} Right note, but the ${OCTAVE_LABEL[octaveOf(want)]} one: look for the glow further to the ${side}.`;
  const d = Math.abs(want - got);
  if (d === 1) return `${was} So close: the glowing key is the very next one to the ${side}.`;
  if (d <= 4) return `${was} The glowing key is a little to the ${side}.`;
  return `${was} The glowing key is further to the ${side}.`;
}
// Counting steps: the beat (1 to 4) each note starts on, and how long it is held.
export function counts(s: CourseStep): { start: number; beats: number }[] {
  if (s.tryIt.kind !== 'keys') return [];
  return stepsOf(parseSargam(s.tryIt.notation).events).map((e) => ({ start: (e.start % 4) + 1, beats: e.beats }));
}
export function countLabel(c: { start: number; beats: number }): string {
  if (c.beats <= 1) return `Count ${c.start}`;
  const nums = Array.from({ length: Math.min(8, Math.round(c.beats)) }, (_, k) => ((c.start - 1 + k) % 4) + 1);
  return `Hold for ${nums.join(', ')}`;
}
// The drawn keyboard: the keys to light, and the keys to draw. Whole octaves from Sa, so the groups of two and
// three black keys are always there to see.
export const keysOf = (notation: string) => [...new Set(stepsOf(parseSargam(notation).events).flatMap((e) => e.keys))];
export function drawRange(keys: number[]): { from: number; to: number } {
  if (!keys.length) return { from: MIDDLE_SA, to: MIDDLE_SA + 12 };
  const lo = Math.min(...keys), hi = Math.max(...keys);
  const from = Math.floor(lo / 12) * 12;
  return { from, to: Math.max(from + 12, Math.ceil(hi / 12) * 12) };
}

// ---------- Toward kirtan (H11 to H13, feat_harmonium_course_v2) ----------
// Taal steps: one target per beat, the action shown with the hands (clap on the tali, wave on the khali, a finger tap
// on the rest), for the given number of cycles.
export const TAAL_WORD: Record<string, string> = { clap: 'a clap (tali)', wave: 'a wave (khali)', tap: 'a finger tap' };
export function taalTargets(id: TaalId, cycles: number): Target[] {
  const tl = taalOf(id);
  if (!tl) return [];
  const one = taalBeats(tl).map((b) => b.action as Target);
  return Array.from({ length: Math.max(1, Math.min(8, Math.floor(cycles) || 1)) }, () => one).flat();
}
// Even beats: every gap between presses within half and one and a half times the middle gap, at a pace between
// 30 and 200 beats a minute. Forgiving on purpose: it only catches rushing, stopping and stumbling.
export function steadyBeats(times: readonly number[]): { ok: boolean; reason: 'ok' | 'few' | 'uneven' | 'pace' } {
  if (times.length < 3) return { ok: true, reason: 'few' };
  const gaps = times.slice(1).map((t, i) => t - times[i]);
  if (gaps.some((g) => !(g >= 0))) return { ok: false, reason: 'uneven' };
  const mid = [...gaps].sort((a, b) => a - b)[Math.floor(gaps.length / 2)];
  if (mid < 300 || mid > 2000) return { ok: false, reason: 'pace' };
  return gaps.every((g) => g >= mid * 0.5 && g <= mid * 1.5) ? { ok: true, reason: 'ok' } : { ok: false, reason: 'uneven' };
}
export const STEADY_HINT: Record<'uneven' | 'pace', string> = {
  uneven: 'Keep the beats even, like walking: no rushing, no long stops. Start again from beat 1.',
  pace: 'Go at a walking pace: about one beat a second. Start again from beat 1.',
};
// Counting steps: how long the key must stay down for target i, in ms. A note of N beats is held for at least
// N - 1/2 beats at the step's own speed; one-beat notes need no hold. Steps without counting never check holds.
export function holdFor(s: CourseStep, i: number): number {
  if (s.tryIt.kind !== 'keys' || !s.tryIt.count) return 0;
  const e = stepsOf(parseSargam(s.tryIt.notation).events)[i];
  return e && e.beats > 1 ? Math.round((e.beats - 0.5) * beatMs(s.bpm)) : 0;
}
// Let go too soon: a gentle hint, the same note again, and it counts as a slip.
export function releasedEarly(t: Tutor, beats: number): Tutor {
  return { ...t, slips: t.slips + 1, hint: `Hold it longer: keep the key down for all ${beats} counts, then let go.` };
}
