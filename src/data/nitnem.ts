// BaniDB bani ids, verified against GET https://api.banidb.com/v2/banis on 2026-10-21 (see scripts/samples/banis.json),
// and again on 2026-12-22 with line counts per length (scripts/banidb/verify.mjs, src/api/banidb.test.mjs).
// `token` is BaniDB's own slug for the bani; scripts/check-banidb.js uses it to re-check the ids.
// `gurmukhi` is BaniDB's `gurmukhiUni` name for the bani, unchanged; the check script compares it too.
import { liveBani } from '../words/own.ts';

export const NITNEM = [
  { id: 2, token: 'japji', title: 'Japji Sahib', gurmukhi: 'ਜਪੁਜੀ ਸਾਹਿਬ', when: 'Morning' },
  { id: 4, token: 'jaap', title: 'Jaap Sahib', gurmukhi: 'ਜਾਪੁ ਸਾਹਿਬ', when: 'Morning' },
  { id: 6, token: 'svaiye', title: 'Tav-Prasad Savaiye', gurmukhi: 'ਤ੍ਵ ਪ੍ਰਸਾਦਿ ਸਵੱਯੇ (ਸ੍ਰਾਵਗ ਸੁੱਧ)', when: 'Morning' },
  { id: 9, token: 'chaupai', title: 'Chaupai Sahib', gurmukhi: 'ਬੇਨਤੀ ਚੌਪਈ ਸਾਹਿਬ', when: 'Morning' },
  { id: 10, token: 'anand', title: 'Anand Sahib', gurmukhi: 'ਅਨੰਦੁ ਸਾਹਿਬ', when: 'Morning' },
  { id: 21, token: 'rehras', title: 'Rehras Sahib', gurmukhi: 'ਰਹਰਾਸਿ ਸਾਹਿਬ', when: 'Evening' },
  { id: 23, token: 'sohila', title: 'Kirtan Sohila', gurmukhi: 'ਸੋਹਿਲਾ ਸਾਹਿਬ', when: 'Night' },
].map(liveBani); // the owner's own name of a bani, where there is one (dashboard, App words)

// Ardas (feat_nitnem_ardas, on by default since 21 Dec 2026): BaniDB bani 24, the same bani Gutkas and Pothi Sahib opens, closes the day's Nitnem. Kept apart from NITNEM so the list
// above stays the seven Nitnem banis; scripts/check-banidb.js checks this entry with them. The title is the usual spelling, not BaniDB's "aradhaas".
export const ARDAS = liveBani({ id: 24, token: 'ardas', title: 'Ardas', gurmukhi: 'ਅਰਦਾਸ', when: 'Night' } as const);
