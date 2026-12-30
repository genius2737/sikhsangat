// Pure helpers for the Guru Granth Sahib reader. No React Native imports, so scripts can run them in Node.
import { asciiDigits } from '../../backend/keyboard.js';
import { cleanLetters } from '../search/firstletter.ts';

export const FIRST_ANG = 1;
export const LAST_ANG = 1430;
export const CACHE_SIZE = 20; // Angs kept on the phone for offline reading
export const MIN_QUERY = 2; // first-letter searches shorter than this match too much to be useful

export const clampAng = (n: number) => Math.min(LAST_ANG, Math.max(FIRST_ANG, Math.round(n)));
export const isAng = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n) && n >= FIRST_ANG && n <= LAST_ANG;

// Gurmukhi (੦-੯) and Hindi digits count as numbers too, so "੭੦੦" opens Ang 700.

// What the jump-to-Ang field holds: an Ang, or a message saying what's wrong.
export function parseAng(text: string): { ang: number } | { error: string } {
  const s = asciiDigits(text.trim());
  if (!s) return { error: 'Enter an Ang number.' };
  if (!/^\d+$/.test(s)) return { error: 'Use numbers only, from 1 to 1430.' };
  const n = parseInt(s, 10);
  if (!isAng(n)) return { error: 'Guru Granth Sahib has Angs 1 to 1430.' };
  return { ang: n };
}

// The Ang a link names (/sggs?ang=700), or null for the index. A parameter given twice arrives as an array: the first
// one counts. Anything else that is not an Ang (missing, a number type, an object) opens the index too.
export function angParam(v: unknown): number | null {
  const s = Array.isArray(v) ? v[0] : v;
  if (typeof s !== 'string') return null;
  const r = parseAng(s);
  return 'ang' in r ? r.ang : null;
}

// The line a link names (/sggs?ang=12&line=345, from the Search screen): BaniDB's verse id, digits only, or null.
// Given twice, the first counts, as with the Ang.
export function lineParam(v: unknown): string | null {
  const s = Array.isArray(v) ? v[0] : v;
  return typeof s === 'string' && /^\d{1,9}$/.test(s.trim()) ? s.trim() : null;
}

// Every Ang has its own address, /sggs?ang=700 (M10). Going to an Ang from the menu opens a new screen over it, so Back
// (the arrow, the phone's Back, the browser's) returns to the menu. From one Ang to the next only the address changes, so
// Back never walks through every Ang read. An Ang opened straight from its address has only Home under it: Back shows
// the menu first, in the same screen. From any other screen (Saved, Search, Sehaj Paath) Back returns to that screen.
export const angMove = (from: number | null): 'push' | 'replace' => (from == null ? 'push' : 'replace');
type RouteLike = { name?: string; params?: unknown } | undefined;
export function angBack(under: RouteLike): 'back' | 'angs' {
  return !under || under.name === '(tabs)' ? 'angs' : 'back';
}
export const menuUnder = (under: RouteLike) => under?.name === 'sggs' && angParam((under.params as { ang?: unknown } | undefined)?.ang) == null;

// First-letter queries: letters only, no spaces, punctuation or vowel signs. Gurmukhi letters or GurbaniAkhar keys (snkp)
// both work. The same cleaning as the shabad search box (src/search/firstletter.ts), so "ਸਿਨਕਪ" finds what "ਸਨਕਪ" finds
// in both; before, this box sent the sihari on to BaniDB and found nothing.
export const cleanQuery = (q: string) => cleanLetters(q);

// Most recently used first, at most `max` entries, no repeats.
export function touch(order: number[], ang: number, max = CACHE_SIZE): { order: number[]; dropped: number[] } {
  const next = [ang, ...order.filter((a) => a !== ang)];
  return { order: next.slice(0, max), dropped: next.slice(max) };
}

// Gurmukhi letters among Hindi words ("जैसे ਸਨਕਪ"): neither of the app's faces draws both.
export const bothScripts = (s: string) => /[\u0A05-\u0A39]/.test(s) && /[\u0904-\u0939]/.test(s);
