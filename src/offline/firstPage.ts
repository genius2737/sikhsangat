// The moment the first page is drawn (HideSplash in app/_layout.tsx). What a first page can do without waits for it, so that on a
// slow line it does not hold up what the page needs: the long lists of /api/content came down together with the Punjabi and Hindi
// words, and the page waited for both. No app imports, so node can test it (src/offline/load.test.mjs).
let drawn = false;
const waiting = new Set<() => void>();
export function firstPageDrawn(): void { drawn = true; waiting.forEach((f) => f()); waiting.clear(); }
/** Resolves when the first page is drawn, or after `mostMs`. */
export const firstPage = (mostMs: number): Promise<void> => new Promise((done) => {
  if (drawn) { done(); return; }
  const h = setTimeout(done, mostMs);
  waiting.add(() => { clearTimeout(h); done(); });
});
