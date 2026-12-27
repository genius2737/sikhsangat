// Learn Harmonium home, progress and tutor tips (feat_harm_home): the pure part. No React, no storage, no imports, so
// src/harmhome/logic.test.mjs can load it in Node. Everything here is about the learner's own practice on this phone.

// ---------- which entries the home lists ----------
// The entries belong to other parts of Learn Harmonium, each behind its own switch. They are listed only when that switch
// is exactly 'on' in the saved settings: a switch that does not exist yet (the part is not merged) counts as off, unlike
// the app's usual `on()` which treats a missing switch as on.
export const flagOn = (config: Record<string, unknown> | undefined | null, name: string) => !!config && config[`feat_${name}`] === 'on';

export type EntryId = 'course' | 'guided' | 'drone' | 'game';
export type Entry = { id: EntryId; flag: string; route: string; icon: 'calendar' | 'musical-notes' | 'tanpura' | 'game-controller'; title: string; detail: string };
export const ENTRIES: Entry[] = [
  { id: 'course', flag: 'harm_course', route: '/harmonium/days', icon: 'calendar', title: '30-day course', detail: 'One short lesson a day, one after the other' },
  { id: 'guided', flag: 'harm_guided', route: '/harmonium/practice', icon: 'musical-notes', title: 'Guided play', detail: 'The keys light up and you follow, at a speed you choose' },
  { id: 'drone', flag: 'harm_drone', route: '/harmonium/drone', icon: 'tanpura', title: 'Drone and patterns', detail: 'Practise patterns over a steady Sa drone' },
  { id: 'game', flag: 'harm_game', route: '/harmonium/game', icon: 'game-controller', title: 'Timing game', detail: 'Press each note on the beat and beat your best score' },
];
export const visibleEntries = (config: Record<string, unknown> | undefined | null) => ENTRIES.filter((e) => flagOn(config, e.flag));

// ---------- days (calendar dates, no time zones) ----------
const DAY = /^\d{4}-\d{2}-\d{2}$/;
export const isDay = (s: unknown): s is string => {
  if (typeof s !== 'string' || !DAY.test(s)) return false;
  const [y, m, d] = s.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
};
export function addDays(day: string, n: number): string {
  const [y, m, d] = day.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, '0')}-${String(t.getUTCDate()).padStart(2, '0')}`;
}

// ---------- saved progress: time practised and the best game score ----------
// Days done and the practice streak already live in Learn Harmonium's own progress (`days`); this adds the two things it
// does not keep. Saved on this phone only.
export type HomeProgress = { v: 1; seconds: Record<string, number>; best: number | null; bestDay: string | null };
export const EMPTY_PROGRESS: HomeProgress = { v: 1, seconds: {}, best: null, bestDay: null };
export const MAX_DAY_SECONDS = 6 * 3600; // nobody practises more than six hours; a forgotten open screen cannot run it up
export const MAX_SCORE = 1_000_000;
export const KEEP_DAYS = 400;

const cleanSeconds = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.min(MAX_DAY_SECONDS, Math.round(v)) : 0);
const cleanScore = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.min(MAX_SCORE, Math.round(v)) : null);

function trim(seconds: Record<string, number>): Record<string, number> {
  const keys = Object.keys(seconds).sort();
  return keys.length <= KEEP_DAYS ? seconds : Object.fromEntries(keys.slice(-KEEP_DAYS).map((k) => [k, seconds[k]]));
}

// Reads saved data of any shape. Anything that does not fit is dropped, never thrown.
export function parseProgress(raw: string | null | undefined): HomeProgress {
  if (!raw) return EMPTY_PROGRESS;
  let p: any;
  try { p = JSON.parse(raw); } catch { return EMPTY_PROGRESS; }
  if (!p || typeof p !== 'object' || Array.isArray(p)) return EMPTY_PROGRESS;
  const seconds: Record<string, number> = {};
  if (p.seconds && typeof p.seconds === 'object' && !Array.isArray(p.seconds)) {
    for (const [k, v] of Object.entries(p.seconds as Record<string, unknown>)) {
      const s = cleanSeconds(v);
      if (isDay(k) && s > 0) seconds[k] = s;
    }
  }
  const best = cleanScore(p.best);
  return { v: 1, seconds: trim(seconds), best, bestDay: best !== null && isDay(p.bestDay) ? p.bestDay : null };
}

export function addSeconds(p: HomeProgress, day: string, secs: number): HomeProgress {
  const add = typeof secs === 'number' && Number.isFinite(secs) ? Math.round(secs) : 0;
  if (!isDay(day) || add <= 0) return p;
  return { ...p, seconds: trim({ ...p.seconds, [day]: Math.min(MAX_DAY_SECONDS, (p.seconds[day] ?? 0) + add) }) };
}

// A game score is kept only if it beats the best so far.
export function recordScore(p: HomeProgress, score: number, day: string): HomeProgress {
  const s = cleanScore(score);
  if (s === null || !isDay(day)) return p;
  if (p.best !== null && s <= p.best) return p;
  return { ...p, best: s, bestDay: day };
}

export const totalSeconds = (p: HomeProgress) => Object.values(p.seconds).reduce((a, b) => a + b, 0);
// The last seven days, today included.
export function weekSeconds(p: HomeProgress, today: string): number {
  let t = 0;
  for (let i = 0; i < 7; i++) t += p.seconds[addDays(today, -i)] ?? 0;
  return t;
}
// Days with practice: the days Learn Harmonium counted (a step, a piece) and the days the instrument was open for a while.
export const MIN_PRACTICE_SECONDS = 30;
export function practiceDays(harmDays: string[], p: HomeProgress): string[] {
  const set = new Set(harmDays.filter(isDay));
  for (const [d, s] of Object.entries(p.seconds)) if (s >= MIN_PRACTICE_SECONDS) set.add(d);
  return [...set].sort();
}

export type Duration = { kind: 'none' } | { kind: 'under' } | { kind: 'min'; m: number } | { kind: 'hm'; h: number; m: number };
export function duration(seconds: number): Duration {
  const s = Math.max(0, Math.floor(seconds) || 0);
  if (s === 0) return { kind: 'none' };
  const mins = Math.floor(s / 60);
  if (mins === 0) return { kind: 'under' };
  if (mins < 60) return { kind: 'min', m: mins };
  return { kind: 'hm', h: Math.floor(mins / 60), m: mins % 60 };
}

// ---------- the daily practice reminder ----------
export type PracticeReminder = { enabled: boolean; hour: number; minute: number };
export const DEFAULT_REMINDER: PracticeReminder = { enabled: false, hour: 18, minute: 0 };
const clampInt = (v: unknown, min: number, max: number, fallback: number) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : fallback;
export function cleanReminder(v: any): PracticeReminder {
  return { enabled: v?.enabled === true, hour: clampInt(v?.hour, 0, 23, DEFAULT_REMINDER.hour), minute: clampInt(v?.minute, 0, 59, DEFAULT_REMINDER.minute) };
}
export function parseReminder(raw: string | null | undefined): PracticeReminder {
  if (!raw) return DEFAULT_REMINDER;
  try { return cleanReminder(JSON.parse(raw)); } catch { return DEFAULT_REMINDER; }
}

// ---------- tutor tips: what the learner is doing now ----------
// The tutor is the rules in src/harmonium/coach.ts (no AI service, no network). This adds the one short tip that fits the
// screen: the chapter being learned, the kind of pattern being played, or the note missed most. The text is returned as the
// English sentence plus its values, which the screen puts in the app language (src/harmhome/strings.ts).
export type Where = 'home' | 'step' | 'piece' | 'drone' | 'game';
export type TipContext = {
  where: Where;
  chapter?: string | null; // 'H7'
  pieceType?: string | null; // 'alankar', 'scale' ...
  slips?: number; // slips in the piece being played now
  topMissed?: { name: string; octave: string; count: number } | null; // from Practice what I missed
  practisedToday?: boolean;
};
export type Tip = { id: string; en: string; values?: Record<string, string | number> };

const CHAPTER_TIP: Record<string, string> = {
  H1: 'Look at each part first, then touch it. There is no hurry.',
  H2: 'Keep each stroke of the bellows long and even. Short jerky strokes make the sound uneven.',
  H3: 'Sa is the white key just left of the group of two black keys. Press it again and again until your finger finds it without looking.',
  H4: 'Say each note out loud as you press it: Sa, Re, Ga. Saying and pressing together helps you remember.',
  H5: 'A komal note is the black key just before its white key. Tivra Ma is the black key just after Ma.',
  H6: 'Going up (aroh) and coming down (avroh) should sound equally even. Count a steady beat in your head.',
  H7: 'One finger for each key: thumb is 1, little finger is 5. Move your whole hand only at the end of a pattern.',
  H8: 'Listen to the drone first. When your note matches Sa it sounds calm and still.',
  H9: 'Count out loud: 1 2 3 4. A slow, steady beat is better than a fast, uneven one.',
  H10: 'Read one note at a time, and look ahead to the next while you press the one you are on.',
  H11: 'Keep your hands going on every beat of the taal, even where the keys are quiet.',
  H12: 'Find a Sa that is comfortable for your own voice: sing it low and easy, then set the Sa selector to match.',
  H13: 'A few minutes of the same riyaz every day, played slowly, is worth more than one long hour.',
};
const TYPE_TIP: Record<string, string> = {
  finger: 'Press with one finger at a time, and lift it fully before the next press.',
  octave: 'The same note higher or lower: the black keys repeat in twos and threes, so Sa is always just left of a group of two.',
  scale: 'Give every note the same length, and make sure the last note rings as long as the first.',
  alankar: 'An alankar is one small pattern moved up the scale. Play the first pattern slowly until it is even, then let the same shape climb.',
  notation: 'Read the whole line before you press. Each letter is a note, and a dash holds the note before it.',
  rhythm: 'Tap the beat with your foot or hand before you start, and keep it the same all the way through.',
  voice: 'Sing the note quietly first, then press the key and listen to check that they match.',
  'komal-tivra': CHAPTER_TIP.H5, // the komal and tivra exercises are chapter H5's own; same sentence, same drafts
};
// `octave` is the phrase already built ("middle octave", from OCTAVE_PHRASES), so it can be put in the app language.
export const MISSED_TIP = '{name} ({octave}) is the note you have missed most, {count} times. Open Practice what I missed for a short round on it.';
export const OCTAVE_PHRASES = ['low octave', 'middle octave', 'high octave', 'top octave'] as const;
// Key numbers follow src/harmonium/logic.ts: 0 to 11 low, 12 to 23 middle, 24 to 35 high, 36 the top Sa.
export const octavePhrase = (key: number) => OCTAVE_PHRASES[Math.min(3, Math.max(0, Math.floor(key / 12)))];
export const SLIPS_TIP ='Many slips are fine. Choose Waiting mode: the light waits for you and there is no clock.';
const MANY_SLIPS = 4;

export function tutorTip(c: TipContext): Tip | null {
  if (c.where === 'drone') return { id: 'drone', en: 'Hold one note against the drone and listen for the beating to slow down and disappear. That is when you are in tune with Sa.' };
  if (c.where === 'game') return { id: 'game', en: 'Aim to be steady, not fast. Press each note on the beat, and let the next beat come to you.' };
  if (c.where === 'piece') {
    if ((c.slips ?? 0) >= MANY_SLIPS) return { id: 'slips', en: SLIPS_TIP };
    const t = c.pieceType ? TYPE_TIP[c.pieceType] : undefined;
    if (t) return { id: `type-${c.pieceType}`, en: t };
    const ch = c.chapter ? CHAPTER_TIP[c.chapter] : undefined;
    return ch ? { id: `chapter-${c.chapter}`, en: ch } : null;
  }
  if (c.where === 'step') {
    const ch = c.chapter ? CHAPTER_TIP[c.chapter] : undefined;
    return ch ? { id: `chapter-${c.chapter}`, en: ch } : null;
  }
  // home: the note missed most first, then what the next step is about, then a gentle word about today
  if (c.topMissed && c.topMissed.count >= 2) {
    return { id: 'missed', en: MISSED_TIP, values: { name: c.topMissed.name, octave: c.topMissed.octave, count: c.topMissed.count } };
  }
  const ch = c.chapter ? CHAPTER_TIP[c.chapter] : undefined;
  if (ch) return { id: `chapter-${c.chapter}`, en: ch };
  if (c.practisedToday === false) return { id: 'today', en: 'A few quiet minutes today is enough. Little and often works best.' };
  return null;
}
export const TIP_TEXTS: string[] = [
  ...Object.values(CHAPTER_TIP), ...Object.values(TYPE_TIP), SLIPS_TIP,
  'Hold one note against the drone and listen for the beating to slow down and disappear. That is when you are in tune with Sa.',
  'Aim to be steady, not fast. Press each note on the beat, and let the next beat come to you.',
  MISSED_TIP,
  'A few quiet minutes today is enough. Little and often works best.',
];
