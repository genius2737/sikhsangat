// What the app carries in its own bundle of the sakhis: the approved English stories only. Stories marked
// "needs review", and the Punjabi, Hindi and sources fields, come only from the server once feat_sakhis_more shows them
// (backend/review.js gateRows does the same on the server). No imports, so Node can test it.
const WAITING = ['titlePa', 'summaryPa', 'bodyPa', 'lessonPa', 'titleHi', 'summaryHi', 'bodyHi', 'lessonHi', 'sources'];

export function approvedSakhis<T extends Record<string, unknown>>(rows: T[]): T[] {
  return rows.filter((r) => r && r.review !== 'needs review').map((r) => {
    const o: Record<string, unknown> = { ...r };
    for (const k of WAITING) delete o[k];
    delete o.review;
    return o as T;
  });
}
