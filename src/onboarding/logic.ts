// Welcome tour, Welcome screen and permission explainers (feat_onboarding, off by default). Pure pieces, no imports, so
// `node src/onboarding/logic.test.mjs` can run them. The screens are app/onboarding.tsx and app/welcome.tsx.

export type Lang = 'pa' | 'hi' | 'en';
export const LANGS: Lang[] = ['pa', 'hi', 'en'];
export const LANG_NAMES: Record<Lang, string> = { pa: 'ਪੰਜਾਬੀ', hi: 'हिन्दी', en: 'English' }; // each in its own script

export const STEPS = ['language', 'size', 'reminders', 'nitnem', 'listen', 'simran', 'pothi', 'learn', 'respect'] as const;
export type Step = (typeof STEPS)[number];

export type Saved = { done: boolean; lang: Lang; permissions: string[] };
export const DEFAULT_SAVED: Saved = { done: false, lang: 'en', permissions: [] };
export const PERMISSIONS = ['notifications', 'location', 'microphone'] as const;
export type Permission = (typeof PERMISSIONS)[number];

// Saved data of any shape, checked: a wrong type falls back to its default.
export function cleanSaved(raw: unknown): Saved {
  const s = (raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}) as Record<string, unknown>;
  return {
    done: s.done === true,
    lang: LANGS.includes(s.lang as Lang) ? (s.lang as Lang) : 'en',
    permissions: Array.isArray(s.permissions) ? PERMISSIONS.filter((p) => (s.permissions as unknown[]).includes(p)) : [],
  };
}

// The app language a phone's own languages ask for, first choice first ('pa-Guru-IN', 'pa_IN', 'hi', 'en-GB'): the first one
// the app has, else English. Punjabi written in Shahmukhi (Pakistan, the Arabic script) is not answered with Gurmukhi.
export function phoneLang(tags: readonly string[]): Lang {
  for (const tag of tags) {
    const [base, ...rest] = tag.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
    if (base === 'pa' && rest.some((r) => r === 'arab' || r === 'pk')) continue;
    if (LANGS.includes(base as Lang)) return base as Lang;
  }
  return 'en';
}

export const stepIndex = (step: Step) => STEPS.indexOf(step);
export const nextStep = (step: Step): Step | null => STEPS[stepIndex(step) + 1] ?? null; // null: the last step, so finish
export const prevStep = (step: Step): Step | null => STEPS[stepIndex(step) - 1] ?? null; // null: the first step, so leave

// The meaning switches that follow the chosen language: that language first, English as the second where it is not the first.
export function meaningSettings(lang: Lang): { punjabi: boolean; hindi: boolean; english: boolean } {
  return { punjabi: lang === 'pa', hindi: lang === 'hi', english: true };
}

// Text sizes in the live preview step: the same limits as Settings.
export const stepFont = (current: number, dir: 1 | -1, min: number, max: number, step: number) =>
  Math.max(min, Math.min(max, Math.round(current) + dir * step));

// ---- Texts: built-in per language, with the dashboard's edits laid over them. ----
export type Texts = Record<string, string>;
export type AllTexts = Record<Lang, Texts>;
const MAX_TEXT = 400;

// Edits from the server: only known keys, strings only, trimmed, never empty, never longer than MAX_TEXT.
export function cleanEdits(raw: unknown, keys: string[]): Partial<AllTexts> {
  const out: Partial<AllTexts> = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const lang of LANGS) {
    const src = (raw as Record<string, unknown>)[lang];
    if (!src || typeof src !== 'object' || Array.isArray(src)) continue;
    const t: Texts = {};
    for (const k of keys) {
      const v = (src as Record<string, unknown>)[k];
      if (typeof v === 'string' && v.trim()) t[k] = v.trim().slice(0, MAX_TEXT);
    }
    out[lang] = t;
  }
  return out;
}

export function mergeTexts(base: AllTexts, edits: Partial<AllTexts> | null | undefined): AllTexts {
  return { pa: { ...base.pa, ...edits?.pa }, hi: { ...base.hi, ...edits?.hi }, en: { ...base.en, ...edits?.en } };
}

export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (m, k) => (k in values ? String(values[k]) : m));

// ---- When each screen shows ----
// `path`: the address now on screen. `asked`: the person asked for the tour again in Settings.
export type Gate = { flagOn: boolean; ready: boolean; saved: Saved; path: string; asked?: boolean };
const atHome = (path: string) => path === '/' || path === '';

// The tour shows once, only while the switch is on, and only after the saved state has been read. It waits for Home (H2): a
// new person who opens a shared bani, or any other page's own address, reads that page first, and the tour starts when
// they come to Home, that day or a later one. Before, the tour took the page's place and the link was lost.
export const showOnboarding = (g: Gate) => g.flagOn && g.ready && !g.saved.done && (!!g.asked || atHome(g.path));

// The Welcome screen: straight after the tour, and again on a later start only when the owner chose "every start"
// (config onboarding_welcome = 'signedout') and the person is signed out; then it waits for Home too, so it never takes
// the place of a shared page. Once per run, so Continue as guest never loops.
export function showWelcome(g: Gate & { signedIn: boolean; mode: string; shownThisRun: boolean; justFinished: boolean }) {
  if (!g.flagOn || !g.ready || !g.saved.done || g.shownThisRun) return false;
  return g.justFinished || (g.mode === 'signedout' && !g.signedIn && atHome(g.path));
}

// An explainer shows before the phone's own prompt: the first time only, and only while the switch is on.
export const needsExplainer = (flagOn: boolean, saved: Saved, p: Permission) => flagOn && !saved.permissions.includes(p);
export const withPermission = (saved: Saved, p: Permission): Saved =>
  saved.permissions.includes(p) ? saved : { ...saved, permissions: [...saved.permissions, p] };

// The Apple button belongs to iPhone only; Google is on every platform.
export const showApple = (os: string) => os === 'ios';

// ---------- the reminder switch on the tour (src/onboarding/ReminderStep.tsx) ----------
// One switch sets the Amrit Vela and Nitnem daily reminders; the Hukamnama reminder (Settings) is left as it is.

export type ReminderStage = 'idle' | 'ask' | 'set' | 'blocked' | 'notAllowed' | 'noBrowser';
export type NotifyPermission = 'granted' | 'denied' | 'blocked' | 'unsupported' | 'default';
type TourReminders = { amrit: { enabled: boolean }; nitnem: { enabled: boolean } };

export const withTourReminders = <R extends TourReminders>(r: R, on: boolean): R =>
  ({ ...r, amrit: { ...r.amrit, enabled: on }, nitnem: { ...r.nitnem, enabled: on } });

// Switched on, after only checking permission: 'turnOn' when already allowed; 'ask' shows the reason and a Continue
// button; a phone or browser that will not ask again says so at once instead of offering a button that cannot help.
export const stageOnSwitch = (p: NotifyPermission): 'turnOn' | ReminderStage =>
  p === 'granted' ? 'turnOn' : p === 'unsupported' ? 'noBrowser' : p === 'blocked' ? 'blocked' : 'ask';

// After the phone's or browser's own question was answered.
export const stageAfterAsk = (p: NotifyPermission): 'turnOn' | ReminderStage =>
  p === 'granted' ? 'turnOn' : p === 'unsupported' ? 'noBrowser' : p === 'blocked' ? 'blocked' : 'notAllowed';
