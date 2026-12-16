// Developer notes (waiting for review, timing not verified, native speaker checks, source codes, folder paths, the
// build line) are for the owner, not for users. The website shows them only when it was opened with ?debug=1; the
// phone apps never do. Kept for the visit, so moving between screens does not lose it.
export const debugAsked = (search: string): boolean => /[?&]debug=1(&|$)/.test(search);

export const DEBUG: boolean = (() => {
  try {
    const w = globalThis as { location?: { search?: string }; sessionStorage?: { getItem(k: string): string | null; setItem(k: string, v: string): void } };
    if (debugAsked(w.location?.search ?? '')) { w.sessionStorage?.setItem('sangat-saathi:debug', '1'); return true; }
    return w.sessionStorage?.getItem('sangat-saathi:debug') === '1';
  } catch { return false; }
})();
