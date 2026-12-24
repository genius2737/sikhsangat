// Lists that belong to the app but not to its first script (H1): the starter lists, the baby names and the starter links
// were read in before anything showed, though most openings never use them. Each is a file of its own on the website,
// loaded by `import()` the first time a page asks; on a phone it is in the app already and only read in later.
// No app imports, so node can test it (src/offline/lazy.test.mjs).

export type Lazy<T> = { now: () => T | undefined; get: () => Promise<T> };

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

// Whether a part is still on its way (the website) or was handed over at once (a phone, src/page/areas.ts). By `then`, not by
// Promise: a phone's engine can have two kinds of Promise.
export const onItsWay = <T,>(v: T | Promise<T>): v is Promise<T> => typeof (v as { then?: unknown } | null)?.then === 'function';

// The wait for the first answer about what is switched on, when this phone has no saved copy of it (L12): 2 seconds on
// Home, which then draws from the starter content and takes the answer in when it comes. A page opened by its own address
// keeps the full 8 seconds: the starter settings have many pages off, and it would say so and then change its mind.
export const HOME_WAIT_MS = 2_000;
export const firstWaitMs = (path: string | null | undefined, full: number): number => (!path || path === '/' ? HOME_WAIT_MS : full);
