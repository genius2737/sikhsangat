// The way to the Punjabi and Hindi words of the screens (src/words/all.ts), which are a file of their own on the website: a
// quarter of the first script was words an English reader never sees (docs/WEB-START.md). On a phone the file is in the app
// already and import() only reads it in later; nothing asks the internet for it there.
// The functions below have the names and the answers of the tables' own functions. Before the file is there they answer in
// English, as for a sentence with no line in the table. That is not seen on a page: the app language only becomes Punjabi or
// Hindi once the words are read in (useShownLang.ts, used by src/onboarding/store.tsx), and an English page never asks.
// No app imports, so Node can test it (src/words/words.test.mjs).
import type { Lang } from '@/onboarding/logic';
import type { AccountWords } from '@/accounts/translated';
import type { FavWords, NitnemWords } from '@/favourites/useFavWords';
import type { Lesson, Part } from '../chrome/said.ts';
import type * as All from './all.ts';
import { lazy } from '../offline/lazy.ts';
import { eachWord, fillHoles, hasOwnWords, ownWord, saidOwn, sayWord } from './own.ts';

type Values = Record<string, string | number>;

// The lessons' own words come with the Learn pages (src/learn/lesson.ts), which may be read in before this file or after it.
let lesson: Lesson | undefined;
const file = lazy<typeof All>(() => import('./all.ts').then((m) => { if (lesson) m.addLesson(lesson); return m; }));
export const addLesson = (l: Lesson) => { lesson = l; file.now()?.addLesson(l); };

/** Reads the words of `lang` in. Rejects when they cannot be had (the website, offline); the next call tries again. */
export const loadWords = (lang: Lang): Promise<unknown> => (lang === 'en' ? Promise.resolve() : file.get());
/** Whether a page can be drawn in `lang` now. */
export const hasWords = (lang: Lang): boolean => lang === 'en' || !!file.now();

// How long the first drawing waits for the words when they do not come: then the page opens in English and turns when they
// arrive. They are asked for at the same time as the settings (src/onboarding/store.tsx), so this is not one wait after another.
export const WORDS_WAIT_MS = 6_000;
/** The pause before the words are asked for again after `tries` failures. */
export const wordsRetryMs = (tries: number): number => [2_000, 5_000, 15_000, 30_000][tries] ?? 60_000;

/** Reads the words of `want` in: `show` when a page can turn to it, `without` when it goes on without them for now (they
 *  failed, or did not come in `waitMs`). Asks again after a failure until they are here; `ask()` asks at once. */
export function reachWords(want: Lang, say: { show: () => void; without: () => void }, load = loadWords, waitMs = WORDS_WAIT_MS, retryMs = wordsRetryMs) {
  let live = true, tries = 0;
  let again: ReturnType<typeof setTimeout> | undefined;
  const wait = setTimeout(say.without, waitMs);
  const ask = () => {
    clearTimeout(again);
    load(want).then(
      () => { if (live) { live = false; clearTimeout(wait); clearTimeout(again); say.show(); } },
      () => { if (live) { clearTimeout(wait); clearTimeout(again); again = setTimeout(ask, retryMs(tries++)); say.without(); } },
    );
  };
  ask();
  return { ask: () => { if (live) ask(); }, stop: () => { live = false; clearTimeout(wait); clearTimeout(again); } };
}

let nudged = false; // a word was asked for in a language that nobody read in (a page's own chip): once, so the next drawing has it
const all = (lang: Lang, enabled = true): typeof All | undefined => {
  if (lang === 'en' || !enabled) return undefined;
  const words = file.now();
  if (!words && !nudged) { nudged = true; file.get().catch(() => {}); }
  return words;
};
// One word of a table: the owner's (./own.ts) first, then the table's, then the English. The holes are filled last, so an
// edited word keeps its values.
type InTable = (words: typeof All, lang: Lang, en: string) => string;
const word = (lang: Lang, en: string, values: Values | undefined, enabled: boolean, table: InTable): string =>
  fillHoles(sayWord(enabled ? lang : 'en', en, (l, s) => { const words = all(l as Lang); return words ? table(words, l as Lang, s) : s; }), values);

export const chromeText = (lang: Lang, en: string, values?: Values, enabled = true): string => word(lang, en, values, enabled, (w, l, s) => w.chromeText(l, s));
export const headerTitle = (lang: Lang, en: string, chromeOn: boolean, headerOn: boolean): string => word(lang, en, undefined, chromeOn && headerOn, (w, l, s) => w.headerTitle(l, s, chromeOn, headerOn));
export const saidIn = (lang: Lang, text: string, part?: Part): string => (lang === 'en' ? saidOwn(text) : all(lang)?.saidIn(lang, text, part) ?? text);
export const meaningIn = (lang: Lang, en: string): string => word(lang, en, undefined, true, (w, l, s) => w.meaningIn(l, s));
export const askedIn = (lang: Lang, name: string): string => all(lang)?.askedIn(lang, name) ?? name;
export const surIn = (lang: Lang, names: string): string => all(lang)?.surIn(lang, names) ?? names;
/** A screen's own table: English is walked through only when the owner changed a word. */
export const wordsIn = <T>(lang: Lang, words: T): T => (lang === 'en' ? (hasOwnWords() ? eachWord(words, saidOwn) : words) : all(lang)?.wordsIn(lang, words) ?? words);
export const noteWord = (lang: Lang, name: string): string => all(lang)?.noteWord(lang, name) ?? name;
export const sayTutor = (lang: Lang, en: string, enabled = true): string => lang === 'en' || !enabled ? saidOwn(en) : all(lang)?.sayTutor(lang, en) ?? en;
export const alarmText = (lang: Lang, en: string, values?: Values, enabled = true): string => word(lang, en, values, enabled, (w, l, s) => w.alarmText(l, s));
export const routineText = (lang: Lang, en: string, values?: Values, enabled = true): string => word(lang, en, values, enabled, (w, l, s) => w.routineText(l, s));
export const guidedText = (lang: Lang, en: string, values?: Values, enabled = true): string => word(lang, en, values, enabled, (w, l, s) => w.guidedText(l, s));
/** A word whose Punjabi or Hindi differs from the same English word elsewhere (LISTEN_IN_CONTEXT in src/listen/words.ts). */
export const listenInContext = (lang: Lang, en: string): string => ownWord(lang, en) ?? (lang === 'en' ? undefined : all(lang)?.LISTEN_IN_CONTEXT[en]?.[lang]) ?? en;
/** The words of Saved and of My Nitnem recordings; undefined: the English ones. */
export const favWords = (lang: Lang): FavWords | undefined => (lang === 'pa' ? all(lang)?.FAV_PA : all(lang)?.FAV_HI);
export const nitnemWords = (lang: Lang): NitnemWords | undefined => (lang === 'pa' ? all(lang)?.NITNEM_PA : all(lang)?.NITNEM_HI);
/** The words of the account pages; undefined: the English ones. */
export const accountWords = (lang: Lang): AccountWords | undefined => all(lang)?.accountWords(lang);
export const whenIn = (ts: number, lang: Lang, now?: number): string | undefined => all(lang)?.whenIn(ts, lang, now);
