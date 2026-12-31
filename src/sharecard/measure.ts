// How wide a text stands on a card, from the letters' own widths (widths.ts, written from the fonts), and its rows broken by
// that. Counting letters alone gave a line full of vowel signs far too little of the card.
import { GURBANI, HINDI, PLAIN } from './widths.ts';

export type Face = 'gurbani' | 'plain' | 'hindi';
const table = (runs: typeof GURBANI) => new Map(runs.flatMap(([from, list]) => list.map((w, i) => [from + i, w] as const)).filter(([, w]) => w >= 0));
const FACES: Record<Face, Map<number, number>> = { gurbani: table(GURBANI), plain: table(PLAIN), hindi: table(HINDI) };
const WIDEST = 700; // a letter the font does not have: the device draws it, so it is taken as a wide one
// Width in px at `size`. A conjunct is counted as its separate letters, so the answer is a little more than drawn, never less.
export const widthOf = (text: string, size: number, face: Face): number => {
  const f = FACES[face];
  let w = 0;
  for (const ch of text) w += f.get(ch === '\u00a0' ? 32 : ch.codePointAt(0)!) ?? WIDEST;
  return (w * size) / 1000;
};

const greedy = (words: string[], room: number, wide: (s: string) => number): string[] => {
  const out: string[] = [];
  let row = '';
  for (const w of words) { const next = row ? row + ' ' + w : w; if (row && wide(next) > room) { out.push(row); row = w; } else row = next; }
  if (row) out.push(row);
  return out;
};
// The text in as few rows as the room allows, the rows about as long as each other (no last row of one word). Only ordinary
// spaces break: a verse's closing mark stays with its word. null when a single word is wider than the room.
export function rowsFor(text: string, room: number, size: number, face: Face): string[] | null {
  const words = text.split(/[ \t\r\n]+/).filter(Boolean), wide = (s: string) => widthOf(s, size, face);
  if (words.some((w) => wide(w) > room)) return null;
  let best = greedy(words, room, wide), lo = Math.max(0, ...words.map(wide)), hi = room;
  const most = best.length;
  if (most < 2) return best;
  while (hi - lo > size * 0.1) {
    const mid = (lo + hi) / 2, rows = greedy(words, mid, wide);
    if (rows.length <= most) { best = rows; hi = mid; } else lo = mid;
  }
  return best;
}
