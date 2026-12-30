// Find in this text (feat_reader_find): which lines of the open bani, Ang or Hukamnama hold the typed words.
// The one matcher (backend/searchkey.js) does the matching, so Gurmukhi, roman and Hindi spellings all find a line.
// The text is only read, never changed.
import { filterRows } from '../../backend/searchkey.js';
import { gurmukhiInitials, latinInitials } from './sections.ts';

export const FIND_MAX = 50;
export type FindLine = { gurmukhi: string; translit?: string; english?: string; punjabi?: string; hindi?: string };

// First letters of words that follow each other (ਸਨਕਪ, snkp), as the row of More says and the Sections search does. Three
// at least: two letters are the start of a word.
const MIN_FIRST = 3;
function firstLetters(lines: FindLine[], query: string): number[] {
  const q = query.normalize('NFC').trim();
  const typed = /^[\u0A00-\u0A7F\s]+$/.test(q) ? gurmukhiInitials([...q.replace(/\s/g, '')].join(' ')) : '';
  const latin = /^[a-z\s]+$/i.test(q) ? q.replace(/\s/g, '').toLowerCase() : '';
  if ([...typed].length < MIN_FIRST && latin.length < MIN_FIRST) return [];
  return lines.flatMap((v, i) => ((typed ? gurmukhiInitials(v.gurmukhi).includes(typed) : !!v.translit && latinInitials(v.translit).includes(latin)) ? [i] : []));
}

// The indexes of the matching lines, in reading order.
export function findLines(lines: FindLine[], query: string): number[] {
  if (!query.trim()) return [];
  const rows = lines.map((v, i) => ({ v, i }));
  const words = (filterRows(rows, query, ({ v }: { v: FindLine }) => [v.gurmukhi, v.translit, v.english, v.punjabi, v.hindi].filter(Boolean).join(' ')) as { i: number }[])
    .map((r) => r.i);
  return words.length ? words : firstLetters(lines, query);
}
