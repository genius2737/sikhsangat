// Lists that belong to the app but not to its first script (H1): the starter lists, the baby names and the starter links
// were read in before anything showed, though most openings never use them. Each is a file of its own on the website,
// loaded by `import()` the first time a page asks; on a phone it is in the app already and only read in later.
// No app imports, so node can test it (src/offline/lazy.test.mjs).

export type Lazy<T> = { now: () => T | undefined; get: () => Promise<T> };

// Whether a part is still on its way (the website) or was handed over at once (a phone, src/page/areas.ts). By `then`, not by
// Promise: a phone's engine can have two kinds of Promise.
export const onItsWay = <T,>(v: T | Promise<T>): v is Promise<T> => typeof (v as { then?: unknown } | null)?.then === 'function';

// One load however many ask at once, and the same list ever after. A failed load (no internet on the website) is
// forgotten, so the next ask tries again.
export function lazy<T>(load: () => Promise<unknown>): Lazy<T> {
  let value: T | undefined;
  let asked: Promise<T> | null = null;
  return {
    now: () => value,
    get: () => (asked ??= load().then(
      (m) => (value = (m && typeof m === 'object' && 'default' in m ? (m as { default: T }).default : m) as T),
      (e) => { asked = null; throw e; },
    )),
  };
}

// The wait behind the splash for the first answer about what is switched on, when this phone has no saved copy of it (L12, and
// the owner's job 3 of 24 Dec 2026). Then the app draws with the starter settings and takes the answer in when it comes:
//   1 second for a page opened by its own address. A page the starter settings have off does not say so: it waits for the
//     answer inside the app, with its name and Back in the top bar (src/page/FirstWait.tsx, src/page/waitRules.ts).
//   2 seconds for Home and the pages below, whose rows or words change with what is switched on: a row that comes in late
//     moves the one a person is about to tap. The same on a phone set to Punjabi or Hindi (otherWords): with the tour
//     switched on the words turn into that language with the answer.
export const HOME_WAIT_MS = 2_000;
export const PAGE_WAIT_MS = 1_000;
export const CHANGING_PAGES = ['/', '/more', '/listen', '/settings', '/history', '/granths', '/gutkas', '/daily-quote', '/privacy'];
export const isHome = (path: string | null | undefined): boolean => !path || path === '/';
export const firstWaitMs = (path: string | null | undefined, full: number, otherWords = false): number =>
  Math.min(full, isHome(path) || otherWords || CHANGING_PAGES.includes(path!.replace(/\/+$/, '')) ? HOME_WAIT_MS : PAGE_WAIT_MS);
