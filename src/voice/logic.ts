// Hear your lessons rules: what is said for each step, the speaking queue (play, pause, repeat, wait for the learner),
// when the voice must stay quiet, the voice choice, saved preferences and the names of human recordings.
// Pure functions; apart from the guard on sacred words, imports are type-only: the scripts come in as an argument (`V`, the ./scripts module), so
// src/voice/logic.test.mjs can run this file in Node. Nothing here downloads, records or sends anything.
import type * as Scripts from './scripts';
import type { CourseStep } from '../harmonium/course';
import type { Page, StepSpec } from '../data/course';
import type { Letter, Sign, VowelSign } from '../data/gurmukhi';
import { plainName } from '../data/gurmukhi.ts';
import { mayVoice } from '../learn/sacred.ts';

export type V = typeof Scripts;
export type Lang = 'hi-IN' | 'en-IN';
export type Speed = 'normal' | 'slow';
export const LANGS: { id: Lang; label: string; native: string }[] = [
  { id: 'hi-IN', label: 'Hindi', native: 'हिंदी' },
  { id: 'en-IN', label: 'Indian English', native: 'English (India)' },
];
const short = (lang: Lang): 'hi' | 'en' => (lang === 'hi-IN' ? 'hi' : 'en');

// ---------- saved preferences (on this phone only) ----------
// lang null: not chosen here, so the voice follows the app language.
export type VoicePrefs = { on: boolean; lang: Lang | null; speed: Speed; auto: boolean };
export const DEFAULT_PREFS: VoicePrefs = { on: false, lang: null, speed: 'normal', auto: false };
// The voice for an app language. There is no Punjabi voice in the tutor; Hindi is the nearest to it.
export const voiceLangFor = (app: string): Lang => (app === 'hi' || app === 'pa' ? 'hi-IN' : 'en-IN');
export function parsePrefs(raw: string | null | undefined): VoicePrefs {
  let s: Record<string, unknown> = {};
  try { const v = raw ? JSON.parse(raw) : null; if (v && typeof v === 'object' && !Array.isArray(v)) s = v; } catch { /* bad data: defaults */ }
  return {
    on: s.on === true,
    // Older versions saved Hindi for everyone who touched any switch, so Hindi counts as chosen only with the mark.
    lang: s.lang === 'en-IN' ? 'en-IN' : s.lang === 'hi-IN' && s.picked === true ? 'hi-IN' : null,
    speed: s.speed === 'slow' ? 'slow' : 'normal',
    auto: s.auto === true,
  };
}
export const savePrefs = (p: VoicePrefs): string => JSON.stringify({ ...p, picked: p.lang !== null });
export const rateOf = (speed: Speed) => (speed === 'slow' ? 0.72 : 0.95);

// ---------- text to sentences ----------
const GURMUKHI = /[਀-੿]/;
// Sacred words are never given to the phone voice, in any script or language (src/learn/sacred.ts holds the list), and no
// Gurmukhi at all is given to these Hindi and English voices.
export const isSacred = (text: string) => GURMUKHI.test(text) || !mayVoice(text);

// Gurmukhi and symbols are taken out of a line before a voice reads it (the Gurmukhi stays on screen).
export function clean(text: string): string {
  return text
    .replace(/[਀-੿]+/g, ' ')
    .replace(/[◌+=|_*]/g, ' ')
    .replace(/\(\s*\)/g, ' ')
    .replace(/[()]/g, ' ')
    .replace(/\s+([,.;:!?।])/g, '$1')
    .replace(/([,;:])(?=[.!?।])/g, '')
    .replace(/^[\s,.;:!?।-]+/, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}
// One sentence per spoken item, so the sentence on screen can be lit while it is spoken.
export function sentences(text: string): string[] {
  // No look-behind in the pattern: Safari before 16.4 cannot read one, and then no page of the website opens there.
  return text.replace(/([।.!?])\s+/g, '$1\u0001').split('\u0001').map((s) => s.trim()).filter(Boolean);
}
export type Item = { text: string; kind: 'say' | 'next' };
// Lines to items: split, cleaned, and anything sacred or empty dropped.
export function toItems(lines: string[], kind: Item['kind'] = 'say'): Item[] {
  const out: Item[] = [];
  for (const line of lines) for (const s of sentences(line)) {
    const c = clean(s);
    if (c && /[\p{L}\p{N}]/u.test(c) && !isSacred(c)) out.push({ text: c, kind });
  }
  return out;
}

// A "what next" line is kept whole (it may be two short sentences), so it can be replaced as one.
export function nextItem(line: string): Item | null {
  const c = clean(line);
  return c && /[\p{L}\p{N}]/u.test(c) && !isSacred(c) ? { text: c, kind: 'next' } : null;
}

// ---------- the speaking queue ----------
// `at` is the sentence being spoken (or next to speak). Pause keeps it, so Play goes on from the same sentence.
export type Status = 'idle' | 'playing' | 'paused' | 'done';
export type Queue = { items: Item[]; at: number; status: Status };
export const EMPTY_QUEUE: Queue = { items: [], at: 0, status: 'idle' };
export const load = (items: Item[], auto: boolean): Queue => ({ items, at: 0, status: auto && items.length ? 'playing' : 'idle' });
export const play = (q: Queue): Queue => (!q.items.length ? q : q.at >= q.items.length ? { ...q, at: 0, status: 'playing' } : { ...q, status: 'playing' });
export const pause = (q: Queue): Queue => (q.status === 'playing' ? { ...q, status: 'paused' } : q);
export const repeat = (q: Queue): Queue => (q.items.length ? { ...q, at: 0, status: 'playing' } : q);
export const stop = (q: Queue): Queue => ({ ...q, at: 0, status: q.items.length ? 'idle' : q.status });
// One sentence finished: on to the next, or done.
export function spoken(q: Queue): Queue {
  if (q.status !== 'playing') return q;
  const at = q.at + 1;
  return at >= q.items.length ? { ...q, at, status: 'done' } : { ...q, at };
}
// What to do next has changed (a new target, or the learner acted): unsaid "what next" lines are dropped,
// the new one is added, and it is said by itself only with Auto-read on.
export function prompt(q: Queue, item: Item | null, auto: boolean): Queue {
  const keep = q.items.filter((it, i) => i < q.at || it.kind !== 'next');
  const at = Math.min(q.at, keep.length);
  const items = item ? [...keep, item] : keep;
  if (at >= items.length) return { items, at, status: q.status === 'playing' || q.status === 'done' ? 'done' : q.status };
  const status: Status = q.status === 'playing' || (item && auto) ? 'playing' : q.status === 'done' ? 'paused' : q.status;
  return { items, at, status };
}
// The learner pressed a key or tapped: a "Now press Sa" still waiting is out of date.
export const acted = (q: Queue): Queue => prompt(q, null, false);

// Reasons the voice must be quiet right now. It never speaks over the microphone (Listen to me), over a note the
// learner is holding, or over the app's own Listen playback. A sentence cut off by these starts again afterwards.
export type Quiet = { mic: boolean; note: boolean; listen: boolean; screen: boolean };
export const QUIET_NONE: Quiet = { mic: false, note: false, listen: false, screen: false };
export const isQuiet = (b: Quiet) => b.mic || b.note || b.listen || !b.screen;
export const canSpeak = (q: Queue, b: Quiet) => q.status === 'playing' && q.at < q.items.length && !isQuiet(b);
export const current = (q: Queue): Item | null => (q.at < q.items.length ? q.items[q.at] : null);

// ---------- the voice on this phone ----------
export type PhoneVoice = { identifier: string; language: string; quality?: string; name?: string };
const norm = (l: string) => (l || '').replace(/_/g, '-').toLowerCase();
const matches = (v: PhoneVoice, lang: Lang) => {
  const l = norm(v.language), want = norm(lang), base = want.slice(0, 2);
  return l === want || l === (base === 'hi' ? 'hin-ind' : 'eng-ind');
};
const sameLanguage = (v: PhoneVoice, lang: Lang) => {
  const l = norm(v.language), base = norm(lang).slice(0, 2);
  return l === base || l.startsWith(base + '-') || (base === 'hi' && l.startsWith('hin'));
};
// The best voice for the language: the exact one (hi-IN), the better quality first; for Hindi, any Hindi voice.
export function pickVoice(voices: PhoneVoice[], lang: Lang): PhoneVoice | null {
  const good = (v: PhoneVoice) => (v.quality === 'Enhanced' ? 0 : 1);
  const exact = voices.filter((v) => matches(v, lang)).sort((a, b) => good(a) - good(b));
  if (exact.length) return exact[0];
  if (lang === 'hi-IN') return voices.filter((v) => sameLanguage(v, lang)).sort((a, b) => good(a) - good(b))[0] ?? null;
  return null;
}
// 'missing' shows the note on how to add a voice. An empty list (some browsers) is 'unknown': the voice is tried.
export function voiceStatus(voices: PhoneVoice[] | null, lang: Lang): 'ok' | 'missing' | 'unknown' {
  if (!voices || !voices.length) return 'unknown';
  if (pickVoice(voices, lang)) return 'ok';
  return lang === 'en-IN' && voices.some((v) => sameLanguage(v, lang)) ? 'ok' : 'missing';
}
// Speaking Hindi text with no Hindi voice would come out as nonsense, so it waits for a voice (or English).
export const mayPlay = (status: 'ok' | 'missing' | 'unknown', lang: Lang) => !(status === 'missing' && lang === 'hi-IN');

// ---------- Learn Harmonium, Start here ----------
// The name of a key in the voice's language: komal and tivra, and low or high outside the middle octave.
export function swaraWord(key: number, middleSa: number, lang: Lang, v: V): string {
  const off = key - middleSa;
  const i = ((off % 12) + 12) % 12, oct = Math.floor(off / 12);
  const L = v.LINES[short(lang)];
  const name = (lang === 'hi-IN' ? v.SWARA_HI : v.SWARA_EN)[i];
  return oct < 0 ? `${L.low} ${name}` : oct > 0 ? `${L.high} ${name}` : name;
}
const hiOf = (step: CourseStep, v: V) => v.HARMONIUM_HI[step.id];
// Learn: the explanation, then "press Now you try" (said, then the voice waits).
export function harmoniumLearn(step: CourseStep, lang: Lang, v: V): Item[] {
  const hi = lang === 'hi-IN' ? hiOf(step, v) : null;
  return [...toItems(hi ? hi.explain : step.explain), ...toItems([v.LINES[short(lang)].learnNext], 'next')];
}
// Now you try: what to do (the "what next" line comes from harmoniumPrompt as the learner goes).
export function harmoniumTry(step: CourseStep, lang: Lang, v: V): Item[] {
  const hi = lang === 'hi-IN' ? hiOf(step, v) : null;
  return toItems([hi ? hi.doing : step.doing]);
}
// The next thing to do in Now you try. `target` is the key (a number) or the part / check / stroke being waited for.
export function harmoniumPrompt(step: CourseStep, target: number | string | undefined, done: number, total: number, middleSa: number, lang: Lang, v: V, partLabel?: string): Item | null {
  if (target === undefined || done >= total) return null;
  const L = v.LINES[short(lang)];
  const t = step.tryIt;
  let line = '';
  if (t.kind === 'keys' && typeof target === 'number') line = L.press(swaraWord(target, middleSa, lang, v));
  else if (t.kind === 'parts' && typeof target === 'string') line = L.tap(lang === 'hi-IN' ? v.PART_HI[target] ?? target : (partLabel ?? target).toLowerCase());
  else if (t.kind === 'checks') line = L.tick((lang === 'hi-IN' ? hiOf(step, v)?.checks?.[done] : undefined) ?? t.checks[done] ?? '');
  else if (t.kind === 'pump') line = L.pump(total - done);
  else if (t.kind === 'taal' && typeof target === 'string') line = L.beat(v.TAAL_WORDS[short(lang)][target] ?? target);
  return line ? nextItem(line) : null;
}
// After a slip on a key: kind words and the key again.
export function harmoniumSlip(target: number, middleSa: number, lang: Lang, v: V): Item | null {
  return nextItem(v.LINES[short(lang)].slip(swaraWord(target, middleSa, lang, v)));
}
export function harmoniumRecap(step: CourseStep, last: boolean, lang: Lang, v: V): Item[] {
  const L = v.LINES[short(lang)];
  const hi = lang === 'hi-IN' ? hiOf(step, v) : null;
  return [...toItems([L.welldone, hi ? hi.recap : step.recap]), ...toItems([last ? L.allDone : L.nextStep], 'next')];
}

// ---------- Learn Gurmukhi / Punjabi ----------
// A Gurmukhi letter as the Devanagari letter with the same sound (only for letters: the Hindi voice says their
// names and plain sounds, never Punjabi words).
export function toDevanagari(glyph: string): string {
  if (glyph === 'ੳ') return 'उ';
  if (glyph === 'ੲ') return 'इ';
  return Array.from(glyph).map((ch) => {
    const c = ch.codePointAt(0)!;
    return c >= 0x0a05 && c <= 0x0a5c ? String.fromCodePoint(c - 0x100) : '';
  }).join('');
}
type LetterLike = Pick<Letter, 'glyph' | 'name' | 'sound' | 'examples' | 'note'>;
function letterPage(l: LetterLike, lang: Lang, v: V): string[] {
  // A computer voice stumbles over the dots in ḍaḍḍa, so it is given the plain letters.
  if (lang === 'en-IN') return [v.BUILT_EN.letter(plainName(l.name), l.sound), ...(l.examples.length ? [v.BUILT_EN.example] : []), ...(l.note ? [l.note] : []), v.BUILT_EN.writing];
  const B = v.BUILT_HI;
  const name = v.LETTER_NAME_HI[l.glyph] ?? toDevanagari(l.glyph);
  const sound = B.carrier[l.glyph] ?? (v.TONAL.includes(l.glyph) ? B.tonal : B.sound(toDevanagari(l.glyph)));
  const rare = l.glyph === 'ਙ' || l.glyph === 'ਞ';
  return [B.letter(name), sound, ...(rare ? [B.rare] : []), ...(l.examples.length ? [B.example] : []), B.writing];
}
const isWordsPage = (p: Page) => /^(Words you can read|Everyday words)/.test(p.title);
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
// One page of a course step: its words (for a written page), or a script built for the page the course made from
// the data. Then "press Next" or, on the last page, "start the quick check". Sacred pages get a fixed line only.
export function punjabiPage(step: StepSpec, index: number, page: Page, last: boolean, lang: Lang, v: V, letters: LetterLike[]): Item[] {
  const s = short(lang);
  const written = index < step.pages.length;
  let lines: string[];
  if (step.kind === 'gurbani' || step.kind === 'moolmantar') {
    lines = written ? (lang === 'hi-IN' ? v.PUNJABI_HI : v.PUNJABI_EN_FIXED)[step.id]?.[index] ?? [] : v.SACRED_PAGE[s];
  } else if (written) {
    lines = lang === 'hi-IN' ? v.PUNJABI_HI[step.id]?.[index] ?? [] : [page.title + '.', ...page.body].flatMap((l) => sentences(l).map((x) => v.PUNJABI_EN_SAID[x] ?? x));
  } else if (step.kind === 'letters') {
    const l = letters.find((y) => y.glyph === page.big);
    lines = l ? letterPage(l, lang, v) : [];
  } else if (step.kind === 'vowel' && !isWordsPage(page)) {
    const name = step.vowel ?? '';
    lines = lang === 'hi-IN' ? [name === 'mukta' ? v.BUILT_HI.plain : v.BUILT_HI.syllables(v.VOWEL_NAME_HI[name] ?? name)] : [v.BUILT_EN.syllables(cap(name))];
  } else {
    lines = lang === 'hi-IN' ? v.BUILT_HI.words : v.BUILT_EN.words;
  }
  const L = v.LINES[s];
  const end = step.kind === 'gurbani' || step.kind === 'moolmantar' ? L.lastRead : L.lastPage; // the Gurbani steps are read along, with no check
  return [...toItems(lines), ...toItems([last ? end : L.nextPage], 'next')];
}

// A game's intro, said when it opens.
export function gameIntro(game: string, title: string, about: string, lang: Lang, v: V): Item[] {
  const s = short(lang);
  return toItems([lang === 'hi-IN' ? v.GAME_HI[game] ?? '' : `${title}. ${about}`, v.GAME_END[s]]);
}

// The coach after a miss (src/learn/coach.ts CoachNote, only the parts used here).
export type NoteLike = { why: string; fix: string; tip: string; cheer: string; showMe: boolean; focus: string | null; big: { id: string } | null; picked: { id: string } | null };
function unitHi(id: string | null | undefined, v: V): { kind: string; name: string } | null {
  if (!id) return null;
  const kind = id.slice(0, 2), rest = id.slice(2);
  if (kind === 'L:') return { kind, name: v.LETTER_NAME_HI[rest] ?? toDevanagari(rest) };
  if (kind === 'V:') return { kind, name: rest === 'mukta' ? '' : v.VOWEL_NAME_HI[rest] ?? rest };
  if (kind === 'S:') return { kind, name: v.SIGN_NAME_HI[rest.startsWith('pairin') ? 'pairin' : rest] ?? rest };
  return null;
}
export function coachLines(note: NoteLike, lang: Lang, v: V): Item[] {
  if (lang === 'en-IN') return toItems([note.why, note.tip, note.fix, note.showMe ? 'You can press Show me.' : '', note.cheer]);
  const C = v.COACH_HI;
  const f = unitHi(note.focus, v), p = unitHi(note.picked?.id, v);
  const look = !f ? '' : f.kind === 'L:' ? C.letter(f.name) : f.kind === 'V:' ? (f.name ? C.vowel(f.name) : C.mukta) : C.sign(f.name);
  const picked = p && p.name && note.picked?.id !== note.focus ? C.picked(p.name) : '';
  return toItems([C.cheer[note.showMe ? 2 : note.big ? 1 : 0], look, picked, C.fix[f?.kind ?? 'any'] ?? C.fix.any, note.showMe ? C.showMe : '']);
}

// ---------- human recordings (assets/voice/) ----------
// Real Punjabi sounds come only from a person's own recording, never from text-to-speech. The file names below are
// what docs/VOICE-RECORDING-LIST.md asks a Punjabi speaker to record; Hear it shows only for files that exist.
export const slug = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const pad = (n: number) => String(n).padStart(2, '0');
export const letterClip = (i: number, name: string) => `letter-${pad(i + 1)}-${slug(name)}.m4a`;
export const nuktaClip = (name: string) => `letter-${slug(name)}.m4a`;
export const vowelClip = (name: string) => `vowel-${slug(name)}.m4a`;
export const signClip = (id: string) => `sign-${slug(id)}.m4a`;
export const sargamClip = (name: string) => `sargam-${slug(name)}.m4a`;
export type Clip = { file: string; kind: 'letter' | 'vowel' | 'sign' | 'word' | 'sargam'; gurmukhi: string; say: string; note?: string };
export function clipList(d: { letters: Letter[]; vowels: VowelSign[]; signs: Sign[]; nukta: Letter[]; swara: Record<string, string> }): Clip[] {
  const out: Clip[] = [];
  d.letters.forEach((l, i) => out.push({ file: letterClip(i, l.name), kind: 'letter', gurmukhi: l.glyph, say: `the letter's name, ${l.name}`, note: l.sound }));
  d.nukta.forEach((l) => out.push({ file: nuktaClip(l.name), kind: 'letter', gurmukhi: l.glyph, say: `the letter's name, ${l.name}`, note: l.sound }));
  out.push({ file: vowelClip('mukta'), kind: 'vowel', gurmukhi: 'ਕ', say: 'the name "mukta", then ਕ said with its short a', note: 'no vowel sign' });
  d.vowels.forEach((v) => out.push({ file: vowelClip(v.name), kind: 'vowel', gurmukhi: 'ਕ' + v.sign, say: `the sign's name, ${v.name}, then ਕ${v.sign}`, note: v.sound }));
  d.signs.forEach((s) => out.push({ file: signClip(s.id), kind: 'sign', gurmukhi: s.shown, say: `the sign's name, ${s.name}, then ${s.shown}`, note: s.what }));
  for (const [name, pa] of Object.entries(d.swara)) out.push({ file: sargamClip(name), kind: 'sargam', gurmukhi: pa, say: `the note name ${name}, as sung in Punjabi` });
  // Example words, each word once, with a unique file name.
  const seen = new Set<string>(), files = new Set(out.map((c) => c.file));
  const words = [
    ...d.letters.flatMap((l) => l.examples), ...d.vowels.map((v) => v.example), ...d.signs.flatMap((s) => s.examples), ...d.nukta.flatMap((l) => l.examples),
  ];
  for (const w of words) {
    if (seen.has(w.word)) continue;
    seen.add(w.word);
    let file = `word-${slug(w.roman)}.m4a`;
    for (let n = 2; files.has(file); n++) file = `word-${slug(w.roman)}-${n}.m4a`;
    files.add(file);
    out.push({ file, kind: 'word', gurmukhi: w.word, say: `the word ${w.roman}`, note: w.meaning });
  }
  return out;
}
// The recordings that belong with a course page (a letter, its example word, a vowel sign or a sign).
export function pageClips(step: StepSpec, index: number, page: Page, clips: Clip[]): Clip[] {
  if (step.kind === 'gurbani' || step.kind === 'moolmantar') return [];
  const by = (g: string, kind: Clip['kind']) => clips.find((c) => c.kind === kind && c.gurmukhi === g);
  const out: (Clip | undefined)[] = [];
  if (index >= step.pages.length && step.kind === 'letters' && page.big) out.push(by(page.big, 'letter'));
  if (index < step.pages.length && step.kind === 'vowel' && step.vowel) out.push(clips.find((c) => c.file === vowelClip(step.vowel!)));
  if (index < step.pages.length && step.kind === 'sign' && step.sign) out.push(clips.find((c) => c.kind === 'sign' && (c.file === signClip(step.sign!) || c.file.startsWith(signClip(step.sign!).replace('.m4a', '-')))));
  return out.filter((c): c is Clip => !!c);
}
// The note names in a harmonium step's Gurmukhi line (for example ਸਾ ਰੇ ਗਾ).
export function sargamClips(pa: string | undefined, swara: Record<string, string>, clips: Clip[]): Clip[] {
  if (!pa) return [];
  const words = pa.split(/[\s,]+/);
  return Object.entries(swara).filter(([, g]) => words.includes(g)).map(([name]) => clips.find((c) => c.file === sargamClip(name))).filter((c): c is Clip => !!c);
}
