// Find in this text (feat_reader_find): which lines of the open bani, Ang or Hukamnama hold the typed words.
// The one matcher (backend/searchkey.js) does the matching, so Gurmukhi, roman and Hindi spellings all find a line.
// The text is only read, never changed.
import { filterRows } from '../../backend/searchkey.js';

export const FIND_MAX = 50;
export type FindLine = { gurmukhi: string; translit?: string; english?: string; punjabi?: string; hindi?: string };

// The indexes of the matching lines, in reading order.
export function findLines(lines: FindLine[], query: string): number[] {
  if (!query.trim()) return [];
  const rows = lines.map((v, i) => ({ v, i }));
  return (filterRows(rows, query, ({ v }: { v: FindLine }) => [v.gurmukhi, v.translit, v.english, v.punjabi, v.hindi].filter(Boolean).join(' ')) as { i: number }[])
    .map((r) => r.i);
}
