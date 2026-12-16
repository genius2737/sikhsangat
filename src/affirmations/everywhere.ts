// Background affirmations on every screen (feat_affirm_everywhere, off by default): pure rules, no React and no native
// modules, so they run under plain Node tests. The words come and go faintly behind whatever screen is open.
//
// SAFETY LIMITS: the same as the TV overlay. They are constants here, not settings: every value that reaches the screen
// goes through a clamp below, and nothing the person or the dashboard sets can get past them.
//   at most 2 lines a second (in practice far fewer), at least 500 ms apart, opacity 0.22 at most, a fade of at least
//   180 ms in and out, no saturated red, never the whole screen (one short faint line), never a millisecond flash.
// Only the owner's own list (dashboard: Background affirmations) is shown. Never BaniDB or Gurbani text.
// The app makes no claim that this does anything to the mind: it is called "background affirmations".
import { looksLikeGurbani } from './logic.ts';

export const CAPS = { maxPerSecond: 2, minGapMs: 500, maxOpacity: 0.22, minFadeMs: 180 } as const;

const finite = (v: unknown, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
export const clampOpacity = (v: unknown) => Math.min(CAPS.maxOpacity, Math.max(0, finite(v, 0)));
export const clampFade = (ms: unknown) => Math.max(CAPS.minFadeMs, finite(ms, CAPS.minFadeMs));
export const clampGap = (ms: unknown) => Math.max(CAPS.minGapMs, finite(ms, CAPS.minGapMs));

export const SPEEDS = ['slow', 'normal', 'quick'] as const;
export type Speed = (typeof SPEEDS)[number];
// Time from the start of one line to the start of the next. Even "quick" is one line every 4 seconds.
const GAP: Record<Speed, number> = { slow: 14000, normal: 8000, quick: 4000 };
export const FADE_MS = 1200;
export const HOLD_MS = 1800;
export const PEAK = 0.18; // under the 0.22 cap, so the cap is never the thing doing the work

export type Plan = { gap: number; fade: number; hold: number; peak: number; total: number };
// A line's whole life: fade in, hold, fade out. The gap is never shorter than that, so only one line shows at a time.
export function planFor(speed: unknown, intervalSec?: unknown, opacity: unknown = PEAK): Plan {
  const fade = clampFade(FADE_MS);
  const hold = Math.max(0, HOLD_MS);
  const total = fade * 2 + hold;
  const base = typeof intervalSec === 'number' && Number.isFinite(intervalSec) && intervalSec > 0 ? intervalSec * 1000
    : (SPEEDS as readonly string[]).includes(speed as string) ? GAP[speed as Speed] : GAP.normal;
  return { gap: clampGap(Math.max(base, total)), fade, hold, peak: clampOpacity(opacity), total };
}
// How faint the words are. The choice only moves between these values; the cap (0.22) is applied again on top.
export const STRENGTHS = ['softer', 'normal', 'clearer'] as const;
export type Strength = (typeof STRENGTHS)[number];
export const STRENGTH: Record<Strength, number> = { softer: 0.1, normal: PEAK, clearer: CAPS.maxOpacity };
// Lines an hour at this plan: the plain read-out on the settings page. Never more than 2 a second, so far below the cap.
export const perHour = (plan: Plan) => Math.floor(3600000 / plan.gap);
export const everySeconds = (plan: Plan) => Math.round(plan.gap / 1000);

// Opacity `into` ms after a line began (0 outside its life). With a still plan (reduced motion) there is no fade: a steady
// faint line for fade*2+hold ms, changed slowly (the gap), never flickering.
export function opacityAt(into: number, plan: Plan, still = false): number {
  if (!(into >= 0) || into >= plan.total) return 0;
  if (still) return clampOpacity(plan.peak);
  const up = Math.min(1, into / plan.fade);
  const down = Math.min(1, (plan.total - into) / plan.fade);
  return clampOpacity(plan.peak * Math.min(up, down));
}

// Allows a new line only when the caps hold: at least 500 ms since the last start and fewer than 2 starts in any 1000 ms.
export function createLimiter() {
  const starts: number[] = [];
  return {
    allow(now: number): boolean {
      while (starts.length && now - starts[0] >= 1000) starts.shift();
      if (starts.length && now - starts[starts.length - 1] < CAPS.minGapMs) return false;
      if (starts.length >= CAPS.maxPerSecond) return false;
      starts.push(now);
      return true;
    },
  };
}

// ---------- the owner's list ----------
export const MAX_LINE = 60;
export const MAX_LINES = 200;
export type EverywhereLine = { id: string; text: string; category: string };
export const cleanLine = (v: unknown) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, MAX_LINE) : '');
// Rows from the dashboard (affirm_lines). Hidden rows, empty rows and anything that looks like Gurbani are dropped.
export function cleanRows(rows: unknown): EverywhereLine[] {
  if (!Array.isArray(rows)) return [];
  const seen = new Set<string>();
  const out: EverywhereLine[] = [];
  for (let i = 0; i < rows.length && out.length < MAX_LINES; i++) {
    const r = rows[i];
    if (!r || typeof r !== 'object') continue;
    const text = cleanLine((r as any).text);
    if (!text || looksLikeGurbani(text) || (r as any).active === 'no') continue;
    const k = text.toLowerCase();
    if (seen.has(k)) continue;
    seen.add(k);
    const category = cleanLine((r as any).category).slice(0, 30) || 'general';
    out.push({ id: String((r as any).id ?? i), text, category });
  }
  return out;
}
export const categoriesOf = (lines: EverywhereLine[]) => Array.from(new Set(lines.map((l) => l.category))).sort();
// The chosen list, without the lines the person unticked.
export const linesFor = (lines: EverywhereLine[], category: string, unticked: string[] = []) =>
  lines.filter((l) => (category === 'all' || l.category === category) && !unticked.includes(l.id));
// Another line than the last one when there is a choice. `rnd` is 0 up to (not including) 1.
export function pickLine(lines: EverywhereLine[], lastId: string | null, rnd: number): EverywhereLine | null {
  if (!lines.length) return null;
  const pool = lines.length > 1 ? lines.filter((l) => l.id !== lastId) : lines;
  return pool[Math.min(pool.length - 1, Math.floor(Math.max(0, Math.min(0.999999, finite(rnd, 0))) * pool.length))];
}

// ---------- the person's own lists (feat_affirm_edit) ----------
// The same lists as the player (ready lists, changed ready lists, own lists). They go through the same cleaning as the
// owner's rows: 60 letters at most, no Gurbani, no repeats. Lines switched off never reach this function.
export function cleanUserLines(lines: { id: string; text: string }[]): EverywhereLine[] {
  const seen = new Set<string>();
  const out: EverywhereLine[] = [];
  for (const l of lines) {
    const text = cleanLine(l.text);
    const k = text.toLowerCase();
    if (!text || looksLikeGurbani(text) || seen.has(k) || out.length >= MAX_LINES) continue;
    seen.add(k);
    out.push({ id: l.id, text, category: 'mine' });
  }
  return out;
}
// What `list` in the prefs means: '' = the dashboard list, 'theme:calm' = a ready list, 'list:<id>' = one of the person's lists.
export type ListChoice = { kind: 'owner' } | { kind: 'theme'; theme: string } | { kind: 'list'; id: string };
export function parseChoice(v: unknown): ListChoice {
  if (typeof v === 'string') {
    if (/^theme:[a-z]{3,20}$/.test(v)) return { kind: 'theme', theme: v.slice(6) };
    if (/^list:[A-Za-z0-9_-]{1,40}$/.test(v)) return { kind: 'list', id: v.slice(5) };
  }
  return { kind: 'owner' };
}

// ---------- where it may show ----------
// Screens that show Gurbani text or play kirtan: nothing is drawn over them unless the owner turns on `overReader`.
const READER = [
  /^\/(sggs|hukamnama|daily-hukamnama|nitnem|simran|sehaj-paath|gurmukhi|kirtan-karaoke|pothi|paath|bani|sakhi|vyakhya)(\/|$)/,
  /^\/granths\/(read|keertan|rehat|source|banis|folder)(\/|$)/,
  /^\/library\/(karaoke|album)(\/|$)/,
];
export const isReaderPath = (path: string) => READER.some((re) => re.test(path || ''));

// What a person can switch off screen by screen: the first part of the address.
export const SCREEN_GROUPS = ['home', 'listen', 'library', 'learn', 'harmonium', 'more', 'settings', 'other'] as const;
export type ScreenGroup = (typeof SCREEN_GROUPS)[number];
export function groupOf(path: string): ScreenGroup {
  const seg = (path || '/').split('?')[0].split('/').filter(Boolean)[0] || '';
  if (seg === '' || seg === 'index') return 'home';
  if (seg === 'listen' || seg === 'radio') return 'listen';
  if (seg === 'library' || seg === 'kirtan-library') return 'library';
  if (seg === 'learn' || seg === 'voice') return 'learn';
  if (seg === 'harmonium') return 'harmonium';
  if (seg === 'more') return 'more';
  if (seg === 'settings' || seg === 'affirmations') return 'settings';
  return 'other';
}

export type ShowCtx = { path: string; typing: boolean; playing: boolean };
export type Prefs = {
  on: boolean; paused: boolean; speed: Speed; category: string; excluded: ScreenGroup[];
  overReader: boolean; // a separate sub-switch, off by default: allow on reading screens and while audio plays
  noticeAccepted: boolean; // the photosensitivity notice was read and accepted
  list: string; // '' = the dashboard list; 'theme:calm' or 'list:<id>' = the person's lists (feat_affirm_edit)
  // Look and timing. Every one is clamped again where it is used, so none can pass the caps.
  unticked: string[]; // ids of lines the person does not want
  intervalSec: number | null; // a line every N seconds; null = use `speed`
  place: Place; size: number; opacity: number; colour: ColourChoice;
};
export const PLACES = ['any', 'top', 'middle', 'low'] as const;
export type Place = (typeof PLACES)[number];
export const COLOURS = ['auto', 'cream', 'navy', 'gold'] as const;
export type ColourChoice = (typeof COLOURS)[number];
export const SIZE_RANGE = { min: 16, max: 40, default: 22 } as const;
export const SIZES = ['small', 'medium', 'large'] as const; // the quick choices; the voice screen steps between them
export type Size = (typeof SIZES)[number];
export const SIZE_PX: Record<Size, number> = { small: 18, medium: 22, large: 28 };
export const INTERVAL_RANGE = { min: 5, max: 600, default: 10 } as const; // seconds; 5 s is above one line's whole life
export const clampSize = (v: unknown) => Math.round(Math.min(SIZE_RANGE.max, Math.max(SIZE_RANGE.min, finite(v, SIZE_RANGE.default))));
export const clampInterval = (v: unknown) => Math.round(Math.min(INTERVAL_RANGE.max, Math.max(INTERVAL_RANGE.min, finite(v, INTERVAL_RANGE.default))));
export const DEFAULT_PREFS: Prefs = {
  on: false, paused: false, speed: 'normal', category: 'all', excluded: [], overReader: false, noticeAccepted: false,
  list: '', unticked: [], intervalSec: null, place: 'any', size: SIZE_RANGE.default, opacity: PEAK, colour: 'auto',
};

// The layer starts only when the feature switch is on, the person turned it on and accepted the notice.
export const mayRun = (feature: boolean, p: Prefs, reducedMotionHidesAll = false) => feature && p.on && !p.paused && p.noticeAccepted && !reducedMotionHidesAll;
// Whether a line may be shown right now on this screen.
export function mayShowHere(p: Prefs, c: ShowCtx): boolean {
  if (c.typing) return false; // never over a text box
  if (p.excluded.includes(groupOf(c.path))) return false;
  if (!p.overReader && (isReaderPath(c.path) || c.playing)) return false;
  return true;
}

// What the layer is doing on the screen at `path`, so a row or a screen can say why nothing shows.
export type Status = 'off' | 'paused' | 'noLines' | 'hiddenHere' | 'on';
export function statusOf(p: Prefs, lineCount: number, path: string): Status {
  if (!p.on || !p.noticeAccepted) return 'off';
  if (p.paused) return 'paused';
  if (!lineCount) return 'noLines';
  return p.excluded.includes(groupOf(path)) ? 'hiddenHere' : 'on';
}
// English keys for the screen's translator (src/chrome/strings.ts).
export const STATUS_TEXT: Record<Status, string> = {
  off: 'Off. Nothing is shown until you switch it on here.',
  paused: 'Paused, so nothing is shown.',
  noLines: 'On, but the list has no lines, so nothing is shown.',
  hiddenHere: 'On, but switched off for this screen.',
  on: 'On. Faint words show behind screens, not over Gurbani.',
};

export function cleanPrefs(raw: unknown): Prefs {
  let v: any = raw;
  if (typeof raw === 'string') { try { v = JSON.parse(raw); } catch { v = null; } }
  if (!v || typeof v !== 'object') return DEFAULT_PREFS;
  return {
    on: v.on === true, paused: v.paused === true,
    speed: (SPEEDS as readonly string[]).includes(v.speed) ? v.speed : 'normal',
    category: typeof v.category === 'string' && v.category ? v.category.slice(0, 30) : 'all',
    excluded: Array.isArray(v.excluded) ? v.excluded.filter((g: unknown): g is ScreenGroup => (SCREEN_GROUPS as readonly string[]).includes(g as string)) : [],
    overReader: v.overReader === true,
    noticeAccepted: v.noticeAccepted === true,
    list: typeof v.list === 'string' && parseChoice(v.list).kind !== 'owner' ? v.list : '',
    unticked: Array.isArray(v.unticked) ? v.unticked.filter((x: unknown): x is string => typeof x === 'string' && x.length <= 80).slice(0, MAX_LINES) : [],
    intervalSec: typeof v.intervalSec === 'number' && Number.isFinite(v.intervalSec) ? clampInterval(v.intervalSec) : null,
    place: (PLACES as readonly string[]).includes(v.place) ? v.place : 'any',
    size: clampSize(v.size),
    opacity: v.opacity === undefined ? PEAK : clampOpacity(v.opacity),
    colour: (COLOURS as readonly string[]).includes(v.colour) ? v.colour : 'auto',
  };
}

// ---------- where on the screen ----------
// A faint line in the middle band, never at the very top (header) or bottom (tab bar). Returns percentages.
export const BAND: Record<Place, [number, number]> = { any: [18, 56], top: [18, 18], middle: [38, 18], low: [58, 16] }; // [from, span] in % of the height
export function placeFor(rnd1: number, rnd2: number, place: Place = 'any') {
  const r = (x: number) => Math.min(0.999, Math.max(0, finite(x, 0.5)));
  const [from, span] = BAND[place] ?? BAND.any;
  return { top: from + r(rnd1) * span, left: 8 + r(rnd2) * 30 }; // % from the top, % from the left (the line is wide, so it stays in view)
}

// Colour: a calm cream or navy by theme, never saturated red.
export const WORD_COLOUR = { light: '#172A3D', dark: '#F5EFE4' } as const;
export const FIXED_COLOUR = { cream: '#F5EFE4', navy: '#172A3D', gold: '#E3C06E' } as const;
export const colourFor = (choice: ColourChoice, dark: boolean) => (choice === 'auto' ? (dark ? WORD_COLOUR.dark : WORD_COLOUR.light) : FIXED_COLOUR[choice] ?? WORD_COLOUR.light);
