// Subliminal Affirmation (Chardi Kala): pure helpers, no React and no native modules, so they run under plain Node tests.
// Our own design, wording and code. Everything the person makes (lists, recordings, choices) stays on the phone.
//
// How playing works: a list of short affirmations is shown one at a time. Each one stays on screen for a time set by the
// speed (longer lines get a little more). Where we are is worked out from the time that has passed (positionAt), so a
// late timer, a locked screen or the app going to the background never puts the words and the voice out of step.
//
// Sound is optional. The voice reads the same words that are on screen; a background sound is a Library track streamed
// from its own link. The modes only change volumes (mix), and every volume is capped.

import { readsLikeGurbani } from './gurbani.ts';
import { firstWords } from '../words/own.ts';

export const THEMES = ['calm', 'confidence', 'gratitude', 'health', 'focus', 'sleep', 'courage'] as const;
export type ThemeId = (typeof THEMES)[number];
export const isTheme = (v: unknown): v is ThemeId => typeof v === 'string' && (THEMES as readonly string[]).includes(v);

// A built-in line in the three languages. pa and hi are our own, waiting for a native reader to check them.
type Review = 'needs-review' | 'reviewed';
export type Affirmation = { id: string; theme: ThemeId; en: string; pa: string; hi: string; paStatus: Review; hiStatus: Review };
// A line the person wrote, in one of their lists.
// off: the line is kept but not shown or played. lang: the language the list is written in. base: set on a ready list the
// person has changed (its id is readyId(theme)); reset removes it and the original comes back. at: when it last changed
// (stamped by the store, used to merge two copies of an account).
// own: in a changed ready list, a line the person wrote themselves that happens to be the built-in English.
export type MyItem = { id: string; text: string; off?: boolean; own?: boolean };
export const LANGS = ['en', 'pa', 'hi'] as const;
export type ListLang = (typeof LANGS)[number];
export const isLang = (v: unknown): v is ListLang => typeof v === 'string' && (LANGS as readonly string[]).includes(v);
export type MyList = { id: string; name: string; items: MyItem[]; lang?: ListLang; base?: ThemeId; at?: number };
// What is playing: one theme, or one of the person's lists.
export type Source = { kind: 'theme'; theme: ThemeId } | { kind: 'list'; id: string };
// One line as the player sees it. pa: its Punjabi, for "Show Punjabi too" (empty when the line itself is in Punjabi, and for a
// line the person wrote). rec: where its recording is kept, when that is not under its id (recordingId).
export type Line = { id: string; text: string; pa: string; rec?: string };

export const SPEEDS = { slow: 10000, normal: 7000, quick: 4500 } as const;
export type Speed = keyof typeof SPEEDS;
export const MODES = ['normal', 'whisper', 'silent', 'still'] as const;
export type Mode = (typeof MODES)[number];
export const VOICES = ['off', 'phone', 'mine'] as const;
export type Voice = (typeof VOICES)[number];
export const SLEEP_OPTIONS = [0, 10, 20, 30, 45, 60] as const;
export const TEXT_MIN = 20;
export const TEXT_MAX = 56;
export const TEXT_STEP = 4;
export const TEXT_DEFAULT = 32;
export const MAX_LISTS = 30;
export const MAX_ITEMS = 100;
export const MAX_TEXT = 140;
export const MAX_NAME = 40;

// ---------- volumes ----------
// No volume we set is ever above SAFE_MAX (80% of the phone's own volume), in any mode.
export const SAFE_MAX = 0.8;
// Whisper: the voice sits under the background sound, but never below this, so it can be heard when listened for.
export const WHISPER_MIN = 0.15;
export const WHISPER_RATIO = 0.4;
// Silent (experimental, chosen deliberately): each line flashes softly on screen while the same line is spoken very
// quietly (barely audible) on top of a low background: the chosen track, or else a soft noise bed made in code
// (noiseBedWav). It is ordinary speech at a low volume.
// Still (owner, 30 Dec 2026: shown as "Completely silent"): the words stay on screen as in Normal, and the same line is played moved
// up above what people hear (src/silent/shift.ts, which has its level in itself). Only where the phone can make it.
export const SILENT_VOICE = 0.06;
export const SILENT_BG_MAX = 0.5;
export const NOISE_BED = 0.12;
export const VOLUME_STEP = 0.1;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const round2 = (v: number) => Math.round(v * 100) / 100;
const vol = (v: unknown, fallback: number) => (typeof v === 'number' && Number.isFinite(v) ? round2(clamp(v, 0, SAFE_MAX)) : fallback);

export type BgTrack = { key: string; title: string; url: string; credit: string; heading: string };
export type Reminder = { enabled: boolean; hour: number; minute: number };
export type Prefs = {
  speed: Speed; textSize: number; scheme: SchemeId; dark: boolean; showPunjabi: boolean;
  shuffle: boolean; loop: boolean;
  voice: Voice; voiceVolume: number;
  bg: BgTrack | null; bgVolume: number;
  mode: Mode; silentUnlocked: boolean; // Silent shows up only after the person turns it on, on purpose
  sleepMinutes: number; keepAwake: boolean;
  reminder: Reminder;
  noteSeen: boolean; // the first-use note was read and accepted
  flashNoteSeen: boolean; // the photosensitivity warning for Silent mode's flashing words was read and accepted
};

// The mode actually in use: Silent only when it was turned on deliberately. It does not need a background track:
// without one, the quiet voice sits on the noise bed made in code.
export function effectiveMode(p: Pick<Prefs, 'mode' | 'silentUnlocked'>): Mode {
  if (p.mode === 'silent') return p.silentUnlocked ? 'silent' : 'normal';
  return p.mode;
}

// Which voice reads the lines. Silent mode always has its quiet spoken layer: with "No voice" chosen, the phone's
// voice reads the same line (recordings are still used when "My own voice" is chosen).
export const voiceIn = (mode: Mode, voice: Voice): Voice => ((mode === 'silent' || mode === 'still') && voice === 'off' ? 'phone' : voice);

// The volumes the players get. voice is 0 when the voice is off; bg is 0 without a background track; noise is the
// generated noise bed, used only in Silent mode without a track.
export function mix(p: Pick<Prefs, 'mode' | 'silentUnlocked' | 'bg' | 'voice' | 'voiceVolume' | 'bgVolume'>): { voice: number; bg: number; noise: number; mode: Mode } {
  const mode = effectiveMode(p);
  const wantVoice = p.voice !== 'off';
  let bg = p.bg ? clamp(p.bgVolume, 0, SAFE_MAX) : 0;
  let voice = wantVoice ? clamp(p.voiceVolume, 0, SAFE_MAX) : 0;
  let noise = 0;
  if (mode === 'whisper' && wantVoice) {
    const under = bg > 0 ? bg * WHISPER_RATIO : voice * WHISPER_RATIO;
    voice = clamp(Math.min(voice, under), WHISPER_MIN, SAFE_MAX);
  }
  if (mode === 'silent') {
    bg = Math.min(bg, SILENT_BG_MAX);
    voice = SILENT_VOICE;
    noise = p.bg ? 0 : NOISE_BED;
  }
  if (mode === 'still') voice = SAFE_MAX;
  return { voice: round2(voice), bg: round2(bg), noise: round2(clamp(noise, 0, SAFE_MAX)), mode };
}

// ---------- the noise bed (Silent mode without a track) ----------
// A soft, low "brown" noise made here in code: original, not Gurbani, not recorded music. Returned as a 16-bit mono
// WAV file whose end flows into its start (a short crossfade), so it loops without a click. A fixed seed gives the
// same sound every time. Its peak is kept at NOISE_PEAK of full scale before the player's own (low) volume.
export const NOISE_PEAK = 0.5;
export function noiseBedWav(seconds = 10, rate = 11025, seed = 1): Uint8Array {
  const n = Math.max(1, Math.round(seconds * rate));
  const fade = Math.min(Math.round(rate * 0.5), Math.floor(n / 2));
  let s = (Math.floor(seed) >>> 0) || 1;
  const rnd = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296 * 2 - 1; };
  // brown noise (a leaky running sum of white noise), then a gentle low-pass
  const raw = new Float64Array(n + fade);
  let walk = 0, lp = 0;
  for (let i = 0; i < raw.length; i++) {
    walk = walk * 0.995 + rnd() * 0.1;
    lp += (walk - lp) * 0.2;
    raw[i] = lp;
  }
  const out = raw.slice(0, n);
  for (let i = 0; i < fade; i++) { const t = i / fade; out[i] = out[i] * t + raw[n + i] * (1 - t); }
  let peak = 0;
  for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(out[i]));
  const scale = peak > 0 ? (NOISE_PEAK * 32767) / peak : 0;
  const bytes = new Uint8Array(44 + n * 2);
  const dv = new DataView(bytes.buffer);
  const str = (o: number, t: string) => { for (let i = 0; i < 4; i++) bytes[o + i] = t.charCodeAt(i); };
  str(0, 'RIFF'); dv.setUint32(4, 36 + n * 2, true); str(8, 'WAVE');
  str(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
  dv.setUint32(24, rate, true); dv.setUint32(28, rate * 2, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true);
  str(36, 'data'); dv.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) dv.setInt16(44 + i * 2, Math.round(out[i] * scale), true);
  return bytes;
}

export const percent = (v: number) => `${Math.round(v * 100)}%`;
export const stepVolume = (v: number, dir: 1 | -1) => round2(clamp(v + dir * VOLUME_STEP, 0, SAFE_MAX));

// ---------- timing ----------
// How long one line stays: the speed's time, or more for a long line (about half a second a word, plus a pause),
// so the voice always has time to finish before the next line.
export function durationFor(text: string, speed: Speed): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(SPEEDS[speed] ?? SPEEDS.normal, words * 500 + 2000);
}

// Fades in and out take this long. In Silent mode a line is shown briefly (a soft "flash") and then the screen rests,
// but never shorter than FLASH_MS: nothing on screen ever blinks quickly.
export const FADE_MS = 600;
export const FLASH_MS = 1500;
export function visibleFor(mode: Mode, duration: number): number {
  return mode === 'silent' ? Math.min(duration, FLASH_MS + 2 * FADE_MS) : duration;
}
// How visible the line is `into` ms after it began: a soft fade in, then out before it ends (in Silent mode, after
// the flash). The voice starts on the same tick the line begins, so the word and the voice come together.
// With Reduce Motion there is no fade: the line is simply shown for the same time.
export function flashOpacity(mode: Mode, into: number, duration: number, still: boolean): number {
  const shown = visibleFor(mode, duration);
  if (into < 0 || into >= shown) return 0;
  if (still) return 1;
  return Math.max(0, Math.min(1, (into + 1) / FADE_MS, (shown - into) / FADE_MS));
}
// Never more than 3 flashes a second, even when Next or Previous is tapped quickly.
export const MIN_FLASH_GAP_MS = 334;
export const flashAllowed = (lastStart: number, now: number) => now - lastStart >= MIN_FLASH_GAP_MS;

// Opened by a Start button (?start=1): play at once, but only when there is a line and both notes have been read. Otherwise the
// page waits with its note and Play button, as before.
export const playsAtOnce = (start: unknown, o: { lines: number; noteSeen: boolean; needFlashNote: boolean }) =>
  start === '1' && o.lines > 0 && o.noteSeen && !o.needFlashNote;

export type Position = { index: number; round: number; into: number; done: boolean };
// Where the player is after `elapsed` ms, with each line taking durations[i]. Without loop it stops after one pass.
export function positionAt(durations: number[], elapsed: number, loop: boolean): Position {
  const total = durations.reduce((a, b) => a + b, 0);
  if (!durations.length || total <= 0) return { index: 0, round: 0, into: 0, done: true };
  const t = Math.max(0, elapsed);
  if (!loop && t >= total) return { index: durations.length - 1, round: 0, into: durations[durations.length - 1], done: true };
  const round = Math.floor(t / total);
  let rest = t - round * total;
  for (let i = 0; i < durations.length; i++) {
    if (rest < durations[i]) return { index: i, round, into: rest, done: false };
    rest -= durations[i];
  }
  return { index: durations.length - 1, round, into: 0, done: false };
}
// The elapsed time at which line `index` of the given round starts (for next / previous).
export function startOf(durations: number[], index: number, round = 0): number {
  const total = durations.reduce((a, b) => a + b, 0);
  const i = clamp(index, 0, Math.max(0, durations.length - 1));
  return round * total + durations.slice(0, i).reduce((a, b) => a + b, 0);
}

// A fixed shuffle for a seed (the same seed always gives the same order), so each round has its own order and going
// back a line never jumps somewhere unexpected.
export function shuffled<T>(items: T[], seed: number): T[] {
  const out = items.slice();
  let s = (Math.floor(seed) >>> 0) || 1;
  const rnd = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}
export const orderFor = <T>(lines: T[], shuffle: boolean, seed: number, round: number) => (shuffle ? shuffled(lines, seed + round * 7919) : lines);

// The line showing `elapsed` ms after pressing play. Every round has the same length whatever the order, so the round
// is found first and then that round's order (shuffled per round when asked). start is when this line began, so
// next is start + duration and previous is the line playing just before start.
export type Located<T> = { line: T | null; index: number; round: number; into: number; duration: number; start: number; done: boolean; order: T[] };
export function locate<T extends { text: string }>(lines: T[], o: { speed: Speed; shuffle: boolean; loop: boolean; seed: number }, elapsed: number): Located<T> {
  const total = lines.reduce((a, l) => a + durationFor(l.text, o.speed), 0);
  if (!lines.length || total <= 0) return { line: null, index: 0, round: 0, into: 0, duration: 0, start: 0, done: true, order: [] };
  const t = Math.max(0, elapsed);
  const round = o.loop ? Math.floor(t / total) : 0;
  const order = orderFor(lines, o.shuffle, o.seed, round);
  const durations = order.map((l) => durationFor(l.text, o.speed));
  const p = positionAt(durations, t - round * total, false);
  const start = round * total + startOf(durations, p.index);
  return { line: order[p.index], index: p.index, round, into: p.into, duration: durations[p.index], start, done: !o.loop && p.done, order };
}

// The sleep timer: true once the chosen minutes of playing have passed.
export const sleepDue = (sleepMinutes: number, playedMs: number) => sleepMinutes > 0 && playedMs >= sleepMinutes * 60000;
export function remaining(ms: number) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

// ---------- what is shown and spoken ----------
// Gurbani is read with respect in the Reader; it is never looped here as affirmation text. Lines with its verse
// marks (॥), the Mool Mantar's opening (ੴ) or the Gurmantar are not accepted in a list (Simran is the place for Naam).
// The Roman-letter forms of the same lines are caught too, so typing in English letters is not a way round (audit M4).
const GURBANI_MARKS = /[॥ੴ]|ਵਾਹ[ਿੇ]?ਗੁਰੂ|ਸਤਿ? ?ਨਾਮੁ?|व[ाॉ]ह[िे]?गुर[ुू]|सति? ?नामु?|waheguru|vaheguru|wahiguru|vahiguru|satnam/i;
const ROMAN_MOOL_MANTAR = [
  /\b(ik|ek|ikk)\s*o+a?n+g?\s*kaa?r\b/, // ik oankaar, ek onkar, ik onkaar, ikongkar
  /\bsat+i?\s*naa?mu?\b/, // sat naam, sati naamu
  /\bkart[aā]a?\s*pur[ae]kh/, // karta purakh
  /\bnirbh[ao]u\b.*\bnirvai?r\b/, // nirbhau nirvair
  /\bakaa?l\s*moo?ra?ti?\b/, // akaal moorat
  /\baj(oo|u)n(i|ee)\s*s(ai|e)bh/, // ajooni saibhang
  /\bgur\s*pa?ra?saa?di?\b/, // gur prasad
  /\baad\s*sach\s*jugaad\s*sach\b/, // aad sach jugaad sach
];
// A line that carries one of these signs is Gurbani beyond doubt.
export const hasGurbaniMarks = (text: string) => {
  if (GURBANI_MARKS.test(text)) return true;
  const roman = text.toLowerCase().replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ');
  return ROMAN_MOOL_MANTAR.some((r) => r.test(roman));
};
// The signs, or words that read like Gurbani in Gurmukhi, Devanagari or English letters (./gurbani.ts). Such a line is not
// accepted, shown, spoken or sent to the TV.
export const looksLikeGurbani = (text: string) => hasGurbaniMarks(text) || readsLikeGurbani(text);

export const cleanText = (v: unknown, max = MAX_TEXT) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');
export type TextCheck = { ok: true; text: string } | { ok: false; why: 'empty' | 'gurbani' };
export function checkText(v: unknown): TextCheck {
  const text = cleanText(v);
  if (!text) return { ok: false, why: 'empty' };
  if (looksLikeGurbani(text)) return { ok: false, why: 'gurbani' };
  return { ok: true, text };
}

// A ready list the person has changed (feat_affirm_edit) plays their version; otherwise the original.
export const readyId = (theme: ThemeId) => `r-${theme}`;
export const changedReady = (lists: MyList[], theme: ThemeId) => lists.find((l) => l.base === theme) ?? null;
// A ready line is shown in the language of the page. A line the person wrote is never changed, whatever the page's language.
export function linesFor(source: Source, words: Affirmation[], lists: MyList[], lang: ListLang = 'en'): Line[] {
  if (source.kind === 'theme') {
    const mine = changedReady(lists, source.theme);
    if (mine) return playable(mine, words, lang);
    return words.filter((w) => w.theme === source.theme).map((w) => readyLine(w, lang)).filter((l) => !looksLikeGurbani(l.text));
  }
  const l = lists.find((x) => x.id === source.id);
  return l ? playable(l, words, lang) : [];
}
const readyLine = (w: Affirmation, lang: ListLang): Line => ({ id: w.id, text: w[lang], pa: lang === 'pa' ? '' : w.pa, ...(lang === 'en' ? {} : { rec: `${w.id}-${lang}` }) });
// The built-in line behind an item of a changed ready list, while the person has not changed its words. The list keeps the
// app's own English for it (the first of firstWords: the owner may have reworded it in App words since).
const untouched = (l: MyList | undefined | null, i: MyItem, words: Affirmation[]): Affirmation | null => {
  const w = l?.base ? words.find((x) => x.theme === l.base && x.id === i.id) : undefined;
  return w && !i.own && (i.text === firstWords(w)[0] || i.text === w.en) ? w : null;
};
// Every line of a list as it is shown, switched off ones too.
export const shownLines = (l: MyList, words: Affirmation[], lang: ListLang = 'en'): (Line & { off?: boolean })[] =>
  l.items.map((i) => {
    const w = untouched(l, i, words);
    return { ...(w ? readyLine(w, lang) : { id: i.id, text: i.text, pa: '' }), ...(i.off ? { off: true } : {}) };
  });
// The lines of a list that are switched on.
const playable = (l: MyList, words: Affirmation[], lang: ListLang): Line[] =>
  shownLines(l, words, lang).filter((i) => !i.off && !looksLikeGurbani(i.text));
// The person's recording of a line is of the words they read, so each language of a ready line has its own.
export const recordingId = (l: { id: string; rec?: string }) => l.rec ?? l.id;
export const recordingIds = (id: string) => [id, `${id}-pa`, `${id}-hi`];
// The Punjabi or Hindi of an English line the app itself has (the starter lines of the owner's list, or a ready line).
export function lineIn(en: string, lang: ListLang, known: { en: string; pa: string; hi: string }[]): string {
  if (lang === 'en') return '';
  const plain = (s: string) => s.toLowerCase().replace(/[.\s]+/g, ' ').trim(), want = plain(en);
  return known.find((k) => plain(k.en) === want || plain(firstWords(k)[0]) === want)?.[lang] ?? '';
}
export const countByTheme = (words: Affirmation[]) =>
  Object.fromEntries(THEMES.map((t) => [t, words.filter((w) => w.theme === t).length])) as Record<ThemeId, number>;

// ---------- colours ----------
export const SCHEMES = {
  cream: { light: { bg: '#F5EFE4', fg: '#12303F', sub: '#4F6470' }, dark: { bg: '#0C1718', fg: '#F2EBDD', sub: '#9DB0B1' } },
  marigold: { light: { bg: '#FCE9C4', fg: '#12303F', sub: '#4A5A62' }, dark: { bg: '#2A2110', fg: '#F7D488', sub: '#C9B48A' } },
  mint: { light: { bg: '#E3EEEB', fg: '#12303F', sub: '#465C63' }, dark: { bg: '#0F2421', fg: '#D7EDE7', sub: '#93B3AC' } },
  dusk: { light: { bg: '#ECE6F2', fg: '#2B2140', sub: '#5C5170' }, dark: { bg: '#1B1528', fg: '#EDE4F7', sub: '#ADA2C2' } },
  navy: { light: { bg: '#12303F', fg: '#F5EFE4', sub: '#C3CED3' }, dark: { bg: '#081820', fg: '#F2EBDD', sub: '#B5C4C6' } },
} as const;
export type SchemeId = keyof typeof SCHEMES;
export const SCHEME_IDS = Object.keys(SCHEMES) as SchemeId[];
export const isScheme = (v: unknown): v is SchemeId => typeof v === 'string' && v in SCHEMES;
export const colours = (scheme: SchemeId, dark: boolean) => (SCHEMES[scheme] ?? SCHEMES.cream)[dark ? 'dark' : 'light'];

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const lum = (hex: string) => {
  const [r, g, b] = rgb(hex).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export function contrast(a: string, b: string) {
  const x = lum(a), y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

export const clampTextSize = (v: unknown) =>
  typeof v === 'number' && Number.isFinite(v) ? clamp(Math.round(v / TEXT_STEP) * TEXT_STEP, TEXT_MIN, TEXT_MAX) : TEXT_DEFAULT;

// ---------- saved state ----------
export const DEFAULT_PREFS: Prefs = {
  speed: 'normal', textSize: TEXT_DEFAULT, scheme: 'cream', dark: false, showPunjabi: false,
  shuffle: false, loop: true,
  voice: 'off', voiceVolume: 0.6,
  bg: null, bgVolume: 0.4,
  mode: 'normal', silentUnlocked: false,
  sleepMinutes: 0, keepAwake: true,
  reminder: { enabled: false, hour: 8, minute: 0 },
  noteSeen: false, flashNoteSeen: false,
};
// gone: lists deleted or reset on this phone and when (so a signed-in account does not bring them back).
export type State = { prefs: Prefs; lists: MyList[]; recordings: Record<string, string>; source: Source; gone: Record<string, number> };
export const EMPTY: State = { prefs: DEFAULT_PREFS, lists: [], recordings: {}, source: { kind: 'theme', theme: 'calm' }, gone: {} };

const pick = <T extends string>(v: unknown, options: readonly T[], fallback: T): T => (options.includes(v as T) ? (v as T) : fallback);
const int = (v: unknown, lo: number, hi: number, fallback: number) => (typeof v === 'number' && Number.isInteger(v) && v >= lo && v <= hi ? v : fallback);
const safeId = (v: unknown) => (typeof v === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(v) ? v : '');
// Background sounds are streamed from https links only.
const isHttps = (u: unknown): u is string => typeof u === 'string' && /^https:\/\/\S+$/i.test(u);

// Gurbani is never laid under affirmations (audit H1). Only Library tracks can be a background sound, never from
// the headings that hold Kirtan, Paath, Katha or Dhadi, never the dashboard's kirtan list, and never a track whose
// title names a Bani or Gurbani singing. A saved choice from before this rule (no heading) is dropped.
export const NO_BG_HEADINGS = ['Kirtan and Shabads', 'Nitnem and Paths', 'Katha and Vichar', 'Dhadi and Vaaran'];
const GURBANI_TITLE = /\b(gurbani|bani|shabad|sabad|kirtan|keertan|paath?|japj?i|jaap|sukhmani|rehras|rehraas|sohila|anand|asa di|kirtan sohila|chaupai|savaiye|ardas|katha|dhadi|vaar|waheguru|vaheguru|simran|mool mantar|hukamnama|sahib)\b/i;
export function bgAllowed(t: { key?: unknown; heading?: unknown; title?: unknown }): boolean {
  const key = typeof t.key === 'string' ? t.key : '', heading = typeof t.heading === 'string' ? t.heading.trim() : '';
  const title = typeof t.title === 'string' ? t.title : '';
  return key.startsWith('library:') && !!heading && !NO_BG_HEADINGS.includes(heading) && !GURBANI_TITLE.test(`${title} ${heading}`) && !looksLikeGurbani(title);
}

export function cleanBg(v: any): BgTrack | null {
  if (!v || typeof v !== 'object' || !isHttps(v.url)) return null;
  const title = cleanText(v.title, 120);
  const key = cleanText(v.key, 80);
  const heading = cleanText(v.heading, 60);
  const b = { key, title, url: v.url, credit: cleanText(v.credit, 120), heading };
  return title && key && bgAllowed(b) ? b : null;
}

export function cleanPrefs(v: any): Prefs {
  const d = DEFAULT_PREFS;
  const p = v && typeof v === 'object' ? v : {};
  const silentUnlocked = p.silentUnlocked === true;
  const mode = pick(p.mode, MODES, d.mode);
  return {
    speed: pick(p.speed, Object.keys(SPEEDS) as Speed[], d.speed),
    textSize: clampTextSize(p.textSize),
    scheme: isScheme(p.scheme) ? p.scheme : d.scheme,
    dark: p.dark === true,
    showPunjabi: p.showPunjabi === true,
    shuffle: p.shuffle === true,
    loop: p.loop !== false,
    voice: pick(p.voice, VOICES, d.voice),
    voiceVolume: vol(p.voiceVolume, d.voiceVolume),
    bg: cleanBg(p.bg),
    bgVolume: vol(p.bgVolume, d.bgVolume),
    // Silent never comes back on by itself: without the deliberate switch it falls back to Normal.
    mode: mode === 'silent' && !silentUnlocked ? 'normal' : mode,
    silentUnlocked,
    sleepMinutes: (SLEEP_OPTIONS as readonly number[]).includes(p.sleepMinutes) ? p.sleepMinutes : d.sleepMinutes,
    keepAwake: p.keepAwake !== false,
    reminder: { enabled: p.reminder?.enabled === true, hour: int(p.reminder?.hour, 0, 23, d.reminder.hour), minute: int(p.reminder?.minute, 0, 59, d.reminder.minute) },
    noteSeen: p.noteSeen === true,
    flashNoteSeen: p.flashNoteSeen === true,
  };
}

function cleanList(v: any): MyList | null {
  const id = safeId(v?.id);
  const name = cleanText(v?.name, MAX_NAME);
  if (!id || !name) return null;
  const seen = new Set<string>();
  // Only a line with a sure sign is removed from a saved list. One that only reads like Gurbani stays in the list, where the
  // person can change it, and is not shown or spoken (playable).
  const items = (Array.isArray(v.items) ? v.items : [])
    .map((i: any) => ({ id: safeId(i?.id), text: cleanText(i?.text), ...(i?.off === true ? { off: true } : {}), ...(i?.own === true ? { own: true } : {}) }))
    .filter((i: MyItem) => i.id && i.text && !hasGurbaniMarks(i.text) && !seen.has(i.id) && (seen.add(i.id), true))
    .slice(0, MAX_ITEMS);
  const base = isTheme(v?.base) ? v.base : undefined;
  const at = typeof v?.at === 'number' && Number.isFinite(v.at) && v.at > 0 ? Math.floor(v.at) : undefined;
  return { id, name, items, ...(isLang(v?.lang) ? { lang: v.lang } : {}), ...(base ? { base } : {}), ...(at ? { at } : {}) };
}

export function cleanSource(v: any, lists: MyList[]): Source {
  if (v?.kind === 'list' && lists.some((l) => l.id === v.id)) return { kind: 'list', id: v.id };
  if (v?.kind === 'theme' && isTheme(v.theme)) return { kind: 'theme', theme: v.theme };
  return EMPTY.source;
}

// The person's recordings are saved by file name only: an iPhone gives the app a new folder on every update, so a full path
// written before it points nowhere afterwards. `place` turns a name into today's full path. A list written before this rule
// (24 December 2026) holds full paths: their last part is the name, and the file has moved with the app.
export const VOICE_FOLDER = 'affirmations-voice';
export type Place = (name: string) => string;
const recordingFile = (u: string): string => {
  const parts = u.split('/'), name = parts.pop()!;
  return /^[A-Za-z0-9_-]+\.m4a$/.test(name) && (!parts.length || parts.pop() === VOICE_FOLDER) ? name : '';
};
export const packState = (s: State): string => JSON.stringify({ ...s, recordings: Object.fromEntries(Object.entries(s.recordings).map(([k, u]) => [k, recordingFile(u) || u])) });

// Whatever is on the phone (old, broken or edited by hand) becomes a valid state.
export function cleanState(raw: string | null, place?: Place): State {
  let v: any = null;
  try { v = raw ? JSON.parse(raw) : null; } catch { v = null; }
  if (!v || typeof v !== 'object') return EMPTY;
  const seen = new Set<string>();
  const lists = (Array.isArray(v.lists) ? v.lists : [])
    .map(cleanList)
    .filter((l: MyList | null): l is MyList => !!l && !seen.has(l.id) && (seen.add(l.id), true))
    .slice(0, MAX_LISTS);
  const recordings: Record<string, string> = {};
  if (v.recordings && typeof v.recordings === 'object') {
    for (const [k, v0] of Object.entries(v.recordings)) {
      const name = place && typeof v0 === 'string' ? recordingFile(v0) : '', u = name ? place!(name) : v0;
      if (safeId(k) && typeof u === 'string' && /^file:\/\/\S+$/i.test(u)) recordings[k] = u;
    }
  }
  return { prefs: cleanPrefs(v.prefs), lists, recordings, source: cleanSource(v.source, lists), gone: cleanGone(v.gone) };
}
export function cleanGone(v: any): Record<string, number> {
  const out: Record<string, number> = {};
  if (v && typeof v === 'object' && !Array.isArray(v)) {
    for (const [k, t] of Object.entries(v).slice(0, 200)) if (safeId(k) && typeof t === 'number' && Number.isFinite(t) && t > 0) out[k] = Math.floor(t);
  }
  return out;
}

// ---------- editing lists ----------
// A new id that no list or item uses yet. `now` is passed in so tests are repeatable.
export function newId(prefix: 'l' | 'm', s: State, now: number): string {
  const used = new Set<string>(s.lists.flatMap((l) => [l.id, ...l.items.map((i) => i.id)]));
  let n = 0, id = '';
  do { id = `${prefix}${now.toString(36)}${n ? `-${n}` : ''}`; n++; } while (used.has(id));
  return id;
}

export const move = <T>(arr: T[], from: number, to: number): T[] => {
  if (from === to || from < 0 || to < 0 || from >= arr.length || to >= arr.length) return arr;
  const out = arr.slice();
  const [x] = out.splice(from, 1);
  out.splice(to, 0, x);
  return out;
};
const withList = (s: State, id: string, change: (l: MyList) => MyList | null): State | null => {
  const l = s.lists.find((x) => x.id === id);
  if (!l) return null;
  const next = change(l);
  return next ? { ...s, lists: s.lists.map((x) => (x.id === id ? next : x)) } : null;
};

export function createList(s: State, name: string, id: string, items: MyItem[] = []): State | null {
  const n = cleanText(name, MAX_NAME);
  if (!n || s.lists.length >= MAX_LISTS || s.lists.some((l) => l.id === id)) return null;
  return { ...s, lists: [...s.lists, { id, name: n, items: items.slice(0, MAX_ITEMS) }] };
}
export const renameList = (s: State, id: string, name: string) => {
  const n = cleanText(name, MAX_NAME);
  return n ? withList(s, id, (l) => ({ ...l, name: n })) : null;
};
export function deleteList(s: State, id: string): State | null {
  if (!s.lists.some((l) => l.id === id)) return null;
  const gone = new Set(s.lists.find((l) => l.id === id)!.items.flatMap((i) => recordingIds(i.id)));
  const recordings = Object.fromEntries(Object.entries(s.recordings).filter(([k]) => !gone.has(k)));
  const source: Source = s.source.kind === 'list' && s.source.id === id ? EMPTY.source : s.source;
  return { ...s, lists: s.lists.filter((l) => l.id !== id), recordings, source };
}
export const moveList = (s: State, from: number, to: number): State | null => {
  const lists = move(s.lists, from, to);
  return lists === s.lists ? null : { ...s, lists };
};
export function addItem(s: State, listId: string, text: string, id: string): State | null {
  const c = checkText(text);
  if (!c.ok) return null;
  return withList(s, listId, (l) => (l.items.length >= MAX_ITEMS || l.items.some((i) => i.id === id) ? null : { ...l, items: [...l.items, { id, text: c.text }] }));
}
// `words` and `lang` (a ready list): the built-in words in the page's language written back are the original line again, and
// the built-in English written on a Punjabi or Hindi page is the person's own line, to be shown as it was written.
export function editItem(s: State, listId: string, id: string, text: string, words: Affirmation[] = [], lang: ListLang = 'en'): State | null {
  const c = checkText(text);
  if (!c.ok) return null;
  return withList(s, listId, (l) => {
    if (!l.items.some((i) => i.id === id)) return null;
    const w = l.base ? words.find((x) => x.theme === l.base && x.id === id) : undefined;
    const back = !!w && c.text === w[lang], own = !!w && !back && untouched(l, { id, text: c.text }, words) !== null;
    return { ...l, items: l.items.map((i) => (i.id === id ? { id: i.id, text: back ? firstWords(w!)[0] : c.text, ...(i.off ? { off: true } : {}), ...(own ? { own: true } : {}) } : i)) };
  });
}
export function removeItem(s: State, listId: string, id: string): State | null {
  const next = withList(s, listId, (l) => (l.items.some((i) => i.id === id) ? { ...l, items: l.items.filter((i) => i.id !== id) } : null));
  if (!next) return null;
  const gone = recordingIds(id);
  return { ...next, recordings: Object.fromEntries(Object.entries(next.recordings).filter(([k]) => !gone.includes(k))) };
}
// A removed line put back at its old place (Undo). Its recording is not: the file goes with the line.
export const putItemBack = (s: State, listId: string, item: MyItem, at: number): State | null =>
  withList(s, listId, (l) => (l.items.length >= MAX_ITEMS || l.items.some((i) => i.id === item.id) ? null : { ...l, items: [...l.items.slice(0, at), item, ...l.items.slice(at)] }));
export const moveItem = (s: State, listId: string, from: number, to: number) =>
  withList(s, listId, (l) => { const items = move(l.items, from, to); return items === l.items ? null : { ...l, items }; });

// ---------- feat_affirm_edit: change a ready list, duplicate, language, switch a line off ----------
// First change to a ready list: it becomes the person's own version (same line ids, so recordings stay). The original
// words are never touched: reset removes this version and they come back.
export function ensureReady(s: State, theme: ThemeId, words: Affirmation[], name: string): State {
  if (changedReady(s.lists, theme)) return s;
  const items = words.filter((w) => w.theme === theme).map((w) => ({ id: w.id, text: firstWords(w)[0] }));
  return { ...s, lists: [...s.lists, { id: readyId(theme), name: cleanText(name, MAX_NAME) || theme, items, base: theme, lang: 'en' }] };
}
export function resetReady(s: State, theme: ThemeId): State | null {
  const mine = changedReady(s.lists, theme);
  // Recordings of the original lines are kept: the same line ids come back with the original words.
  return mine ? { ...s, lists: s.lists.filter((l) => l.id !== mine.id) } : null;
}
// A copy with new ids, written under a new name. Recordings are not copied. A copy is the person's own list: of a ready list
// it takes the words as the page shows them (`lang`), and from then on they stay as they are.
export function duplicateList(s: State, listId: string, name: string, now: number, words: Affirmation[] = [], lang: ListLang = 'en'): State | null {
  const l = s.lists.find((x) => x.id === listId);
  if (!l) return null;
  const id = newId('l', s, now);
  const copy = createList(s, name, id, shownLines(l, words, lang).map((i, n) => ({ id: `${id}-${n}`, text: i.text, ...(i.off ? { off: true } : {}) })));
  const of = l.base ? lang : l.lang;
  return copy ? { ...copy, lists: copy.lists.map((x) => (x.id === id && of ? { ...x, lang: of } : x)) } : null;
}
export const setListLang = (s: State, id: string, lang: ListLang) => withList(s, id, (l) => (l.lang === lang ? null : { ...l, lang }));
export const toggleItem = (s: State, listId: string, id: string) =>
  withList(s, listId, (l) => (l.items.some((i) => i.id === id) ? { ...l, items: l.items.map((i) => (i.id === id ? (i.off ? { id: i.id, text: i.text, ...(i.own ? { own: true } : {}) } : { ...i, off: true }) : i)) } : null));
// The built-in words, in the page's language, of one line of a changed ready list that the person has changed. null for a line
// as it was, a line the person added, and their own lists.
export function changedFrom(list: MyList | undefined | null, itemId: string, words: Affirmation[], lang: ListLang = 'en'): string | null {
  const i = list?.items.find((x) => x.id === itemId), was = originalText(list, itemId, words, lang);
  return i && was !== null && !untouched(list, i, words) ? was : null;
}
export function originalText(list: MyList | undefined | null, itemId: string, words: Affirmation[], lang: ListLang = 'en'): string | null {
  if (!list?.base) return null;
  return words.find((w) => w.theme === list.base && w.id === itemId)?.[lang] ?? null;
}
// Puts one line of a ready list back to its built-in words. Nothing changes (null) when it is already the original.
export function restoreItem(s: State, listId: string, id: string, words: Affirmation[]): State | null {
  const l = s.lists.find((x) => x.id === listId);
  if (changedFrom(l, id, words) === null) return null;
  const was = firstWords(words.find((w) => w.theme === l!.base && w.id === id)!)[0];
  return withList(s, listId, (x) => ({ ...x, items: x.items.map((i) => (i.id === id ? { id: i.id, text: was, ...(i.off ? { off: true } : {}) } : i)) }));
}
// Several lines at once (typed with semicolons or on new lines): the ones that fit are added, the rest are counted.
export function addMany(s: State, listId: string, raw: string, now: number): { state: State | null; added: number; skipped: number } {
  const parts = raw.split(/[;\n]+/).map((x) => x.trim()).filter(Boolean);
  let cur: State | null = s, added = 0, skipped = 0;
  parts.forEach((p, n) => {
    const next: State | null = cur && addItem(cur, listId, p, newId('m', cur, now + n));
    if (next) { cur = next; added++; } else skipped++;
  });
  return { state: added ? cur : null, added, skipped };
}
// Marks which lists changed between two states (at = now) and notes deleted ones, so two copies of an account can merge.
export function stamp(before: State, after: State, now: number): State {
  const was = new Map(before.lists.map((l) => [l.id, l]));
  const lists = after.lists.map((l) => (was.get(l.id) === l ? l : { ...l, at: now }));
  const gone = { ...after.gone };
  for (const l of before.lists) if (!after.lists.some((x) => x.id === l.id)) gone[l.id] = now;
  for (const l of after.lists) if (!was.has(l.id)) delete gone[l.id];
  const keep = Object.entries(gone).sort((a, b) => b[1] - a[1]).slice(0, 200);
  return { ...after, lists, gone: Object.fromEntries(keep) };
}

// Copy a theme into a new list the person can change. Ids are new, so their recordings start empty.
export function copyTheme(s: State, theme: ThemeId, words: Affirmation[], name: string, now: number, lang: ListLang = 'en'): State | null {
  const listId = newId('l', s, now);
  const items = words.filter((w) => w.theme === theme).map((w, i) => ({ id: `${listId}-${i}`, text: w[lang] }));
  const next = createList(s, name, listId, items);
  return next && lang !== 'en' ? { ...next, lists: next.lists.map((l) => (l.id === listId ? { ...l, lang } : l)) } : next;
}

// Recordings: the person's own voice for one line, a file in the app's private storage.
export const recordingName = (id: string) => `${id.replace(/[^A-Za-z0-9_-]/g, '')}.m4a`;
export const setRecording = (s: State, id: string, uri: string | null): State => {
  const { [id]: _old, ...rest } = s.recordings;
  return { ...s, recordings: uri ? { ...rest, [id]: uri } : rest };
};
// Which sound goes with a line: the person's recording, else the phone's voice (if chosen), else none.
export function voiceFor(voice: Voice, lineId: string, recordings: Record<string, string>): { kind: 'file'; uri: string } | { kind: 'speech' } | null {
  if (voice === 'off') return null;
  if (voice === 'mine' && recordings[lineId]) return { kind: 'file', uri: recordings[lineId] };
  return { kind: 'speech' };
}
