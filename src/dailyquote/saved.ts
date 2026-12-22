// Saved quotes (feat_saved_quotes): Pangtis of the day the person saved, listed on the Saved screen. Kept on this phone
// only (src/dailyquote/savedStore.ts). The Gurmukhi and the meanings are kept exactly as BaniDB gave them for that day,
// so the list works offline and nothing is ever rewritten. Pure functions: run by src/dailyquote/meaning.test.mjs.
import type { Pangti } from './logic.ts';
import { meaningsOf, type Meanings } from './meaning.ts';

export type SavedQuote = { key: string; gurmukhi: string; meanings: Meanings; ang: number | null; date: string; savedAt: number };
export const MAX_SAVED_QUOTES = 300;
export const SAVED_QUOTES_KEY = 'sangat-saathi:saved-quotes:v1';

const DATE = /^\d{4}-\d{2}-\d{2}$/;
// One key per line of one day: the same Pangti saved twice is one item.
export const quoteKey = (p: { date: string; lineId: number }) => `${p.date}:${p.lineId}`;

export const toSaved = (p: Pangti, now = Date.now()): SavedQuote =>
  ({ key: quoteKey(p), gurmukhi: p.gurmukhi, meanings: { ...p.meanings }, ang: p.ang, date: p.date, savedAt: now });

// Saved data of any version (an array or its JSON text): every item checked, duplicates and broken items dropped,
// newest first, at most MAX_SAVED_QUOTES.
export function cleanSavedQuotes(raw: unknown): SavedQuote[] {
  let r: unknown = raw;
  if (typeof raw === 'string') { try { r = JSON.parse(raw); } catch { r = null; } }
  if (!Array.isArray(r)) return [];
  const seen = new Set<string>();
  const out: SavedQuote[] = [];
  for (const x of r as any[]) {
    if (!x || typeof x !== 'object') continue;
    const key = typeof x.key === 'string' ? x.key : '';
    const gurmukhi = typeof x.gurmukhi === 'string' ? x.gurmukhi : '';
    const date = typeof x.date === 'string' && DATE.test(x.date) ? x.date : '';
    if (!key || key.length > 40 || !gurmukhi.trim() || !date || seen.has(key)) continue;
    seen.add(key);
    const ang = typeof x.ang === 'number' && Number.isInteger(x.ang) && x.ang > 0 && x.ang < 2000 ? x.ang : null;
    const savedAt = typeof x.savedAt === 'number' && Number.isFinite(x.savedAt) && x.savedAt > 0 ? x.savedAt : 0;
    const m = x.meanings && typeof x.meanings === 'object' ? x.meanings : {};
    out.push({ key, gurmukhi, meanings: meaningsOf({ english: m.en, punjabi: m.pa, hindi: m.hi }), ang, date, savedAt });
  }
  return out.sort((a, b) => b.savedAt - a.savedAt).slice(0, MAX_SAVED_QUOTES);
}

export const isSavedQuote = (list: SavedQuote[], key: string) => list.some((q) => q.key === key);
export const removeQuote = (list: SavedQuote[], key: string) => list.filter((q) => q.key !== key);
// Saved, or taken out again when it already is (the card's one Save button).
export function toggleQuote(list: SavedQuote[], q: SavedQuote): SavedQuote[] {
  if (isSavedQuote(list, q.key)) return removeQuote(list, q.key);
  return [q, ...list].slice(0, MAX_SAVED_QUOTES);
}
