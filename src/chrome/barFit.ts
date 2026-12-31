// The size of a page's name in the top bar, so that it is never cut or covered by the buttons beside it (question mark, Search or Save,
// Settings). Pure: tested in Node (src/chrome/settingsButton.test.mjs).
const BIG = 19;   // one line, as always
const LEAST = 16; // the least on one line; a longer name takes two lines
const MOST_SCALE = 1.3;
// Two lines have to stand in a bar 56 high (Android). Gurmukhi and Devanagari need 1.9 of their size for the signs above and below.
const TWO = { latin: { size: 17, line: 22 }, indic: { size: 14, line: 27 } };
const PER_LETTER = { latin: 0.57, indic: 0.68 }; // the widest names measured, as a part of the letter size (31 December 2026)

export const isIndic = (s: string) => /[\u0900-\u0a7f]/.test(s);
const letters = (s: string) => [...s.replace(/\p{M}/gu, '')].length;

/** What is left for the name: the width of the bar without Back (56) and the buttons at the right. */
export const barRoom = (width: number, right: number) => Math.max(60, width - 56 - right - 4);

export function barFit(name: string, room: number, scale = 1): { size: number; lines: 1 | 2; line?: number } {
  const k = Math.max(1, Math.min(scale, MOST_SCALE)), kind = isIndic(name) ? 'indic' : 'latin';
  const fits = Math.floor(room / Math.max(1, letters(name) * PER_LETTER[kind]));
  if (fits >= LEAST) return { size: Math.min(BIG * k, fits), lines: 1 };
  // On the narrowest phones (320) a long English name is a little smaller, so that its two lines hold it.
  const size = kind === 'latin' ? Math.max(14, Math.min(TWO.latin.size, Math.floor(room / (letters(name) * PER_LETTER.latin * 0.57)))) : TWO[kind].size;
  return { ...TWO[kind], size, lines: 2 };
}
