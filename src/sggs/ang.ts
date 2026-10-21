// Pure helpers for the Guru Granth Sahib reader. No React Native imports, so scripts can run them in Node.

export const FIRST_ANG = 1;
export const LAST_ANG = 1430;
export const CACHE_SIZE = 20; // Angs kept on the phone for offline reading
export const MIN_QUERY = 2; // first-letter searches shorter than this match too much to be useful

export const clampAng = (n: number) => Math.min(LAST_ANG, Math.max(FIRST_ANG, Math.round(n)));
export const isAng = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n) && n >= FIRST_ANG && n <= LAST_ANG;

// Gurmukhi digits (੦-੯) count as numbers too, so "੭੦੦" opens Ang 700.
const toAscii = (s: string) => s.replace(/[੦-੯]/g, (d) => String(d.charCodeAt(0) - 0x0a66));

// What the jump-to-Ang field holds: an Ang, or a message saying what's wrong.
export function parseAng(text: string): { ang: number } | { error: string } {
  const s = toAscii(text.trim());
  if (!s) return { error: 'Enter an Ang number.' };
  if (!/^\d+$/.test(s)) return { error: 'Use numbers only, from 1 to 1430.' };
  const n = parseInt(s, 10);
  if (!isAng(n)) return { error: 'Guru Granth Sahib has Angs 1 to 1430.' };
  return { ang: n };
}

// First-letter queries: letters only, no spaces or punctuation. Gurmukhi letters or GurbaniAkhar keys (snkp) both work.
export const cleanQuery = (q: string) => q.replace(/[\s\d੦-੯.,;:!?'"()\-॥।]/g, '');

// Most recently used first, at most `max` entries, no repeats.
export function touch(order: number[], ang: number, max = CACHE_SIZE): { order: number[]; dropped: number[] } {
  const next = [ang, ...order.filter((a) => a !== ang)];
  return { order: next.slice(0, max), dropped: next.slice(max) };
}
