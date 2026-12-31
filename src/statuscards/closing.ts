// Which lines of a text stand on a status card: the closing lines of the Hukamnama at the start, or the lines a person
// chooses. Whole BaniDB lines only, in their own order: nothing here cuts, joins or changes a line. docs/STATUS-CARDS.md says
// where the rule comes from. Pure functions: closing.test.mjs runs them on the BaniDB texts saved in the repo.

import { headingFrom } from '../dailyhukamnama/logic.ts';

export const MAX_LINES = 4;
export type TextLine = { gurmukhi: string; heading: boolean };
export type CardLine = TextLine & { ang: number | null; english: string; punjabi: string; hindi: string };
export type BaniLine = { gurmukhi: string; ang?: number; line?: number; header?: number; english?: string; punjabi?: string; hindi?: string };
// Here and not in logic.ts: the reader needs it to hand its lines over (handoff.ts), and reads in nothing more (docs/WEB-START.md).
export const fromVerses = (lines: readonly BaniLine[]): CardLine[] => lines.map((l) => ({
  gurmukhi: l.gurmukhi, heading: headingFrom({ ...l, meant: l.punjabi ? true : null }), ang: l.ang ?? null, english: l.english ?? '', punjabi: l.punjabi ?? '', hindi: l.hindi ?? '',
}));

// A verse ends at its number (॥੪॥, ॥੪॥੨॥੯॥), which may have one to three words after it (ਰਹਾਉ, ਰਹਾਉ ਦੂਜਾ, ਸੁਧੁ ਕੀਚੇ).
const NUMBER = /॥\s*[੦-੯0-9]+\s*॥/g;
export function endsVerse(line: string): boolean {
  const all = [...line.matchAll(NUMBER)], last = all[all.length - 1];
  if (!last) return false;
  const rest = line.slice(last.index! + last[0].length).split(/[\s॥।੦-੯0-9]+/).filter(Boolean);
  return rest.length <= 3;
}
const isRahao = (line: string) => endsVerse(line) && /ਰਹਾਉ/.test(line.slice(line.search(NUMBER)));
// The scribe's word after a finished text (ਸੁਧੁ, ਸੁਧੁ ਕੀਚੇ) when BaniDB gives it a line of its own: not a line of the shabad.
const isNote = (line: string) => /^[॥।\s]*ਸੁਧੁ?(\s+ਕੀਚੇ)?[॥।੦-੯\s]*$/.test(line);
const names = (line: string) => /ਨਾਨਕ/.test(line);

// The places (in `lines`) of the lines that close the text. The Sikh Rehat Maryada has a Hukam end with the end of the shabad, at
// the line with the name "Nanak"; in a Vaar, at the end of the pauri, which BaniDB gives last.
//   1. The closing verse: from after the previous verse's number, or after a heading, to the last line, when that is 2 to 4 lines.
//   2. A closing verse of one line has the verse before it added, when the two together are at most 4 lines.
//   3. The text ends in a Rahao without the name, and the verse before has it: both, when they are at most 4 lines.
//   4. Longer than that, or no numbers: the last two lines.
export function closingLines(lines: readonly TextLine[]): number[] {
  let end = lines.length - 1;
  while (end >= 0 && (lines[end].heading || !lines[end].gurmukhi.trim() || isNote(lines[end].gurmukhi))) end--;
  if (end < 0) return [];
  const startOf = (last: number) => {
    let i = last;
    while (i > 0 && !lines[i - 1].heading && lines[i - 1].gurmukhi.trim() && !endsVerse(lines[i - 1].gurmukhi)) i--;
    return i;
  };
  const range = (from: number) => Array.from({ length: end - from + 1 }, (_, i) => from + i);
  const joined = (i: number) => i > 0 && !lines[i - 1].heading && !!lines[i - 1].gurmukhi.trim();
  const lastTwo = () => range(joined(end) ? end - 1 : end);
  if (!endsVerse(lines[end].gurmukhi)) return lastTwo();
  const start = startOf(end), verse = range(start);
  if (verse.length > MAX_LINES) return lastTwo();
  const said = verse.some((i) => names(lines[i].gurmukhi));
  if (joined(start) && (verse.length === 1 || (isRahao(lines[end].gurmukhi) && !said))) {
    const both = range(startOf(start - 1));
    if (both.length <= MAX_LINES && (verse.length === 1 || both.some((i) => names(lines[i].gurmukhi)))) return both;
  }
  return verse;
}

// ---------- the person's own choice ----------
// Up to four lines that stand next to each other in the text, so that a sentence is never put together from two places. A heading
// between two lines parts them. Pressing the line before or after the chosen ones adds it; pressing the first or the last of
// them takes it off; pressing any other line starts there. One line always stays.
export type Tapped = { chosen: number[]; full: boolean }; // full: four are chosen already, so the line was not added
export function tapLine(chosen: readonly number[], at: number, lines: readonly TextLine[]): Tapped {
  const now = [...chosen].sort((a, b) => a - b), first = now[0], last = now[now.length - 1];
  if (!lines[at] || lines[at].heading) return { chosen: now, full: false };
  if (now.includes(at)) return { chosen: now.length === 1 ? now : at === first ? now.slice(1) : at === last ? now.slice(0, -1) : [at], full: false };
  if (at !== first - 1 && at !== last + 1) return { chosen: [at], full: false };
  if (now.length >= MAX_LINES) return { chosen: now, full: true };
  return { chosen: at < first ? [at, ...now] : [...now, at], full: false };
}
// Of a long bani, the lines near `at`: enough to choose from, and `at` in the part. The Hukamnama is always whole.
export function nearLines<T>(lines: readonly T[], at: number, before = 20, after = 40): { part: T[]; at: number } {
  const from = Math.max(0, at - before);
  return { part: lines.slice(from, at + after), at: at - from };
}
// A saved or handed-over choice, checked against the text: in order, next to each other, at most four, no heading. null: not one.
export function cleanChosen(v: unknown, lines: readonly TextLine[]): number[] | null {
  if (!Array.isArray(v) || !v.length || v.length > MAX_LINES) return null;
  const c = [...v].sort((a, b) => a - b);
  return c.every((x, i) => Number.isInteger(x) && lines[x] && !lines[x].heading && (i === 0 || x === c[i - 1] + 1)) ? c : null;
}
