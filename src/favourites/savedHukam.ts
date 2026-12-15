// A saved Hukamnama is kept as the shabad itself (date, Ang, lines exactly as BaniDB sent them), so it opens that
// shabad later, not today's. One storage entry per date. No React Native imports, so Node can test it.
import type { Verse } from '../api/banidb';

// `recovered`: saved before lines were kept, so they were asked from BaniDB for the saved date.
export type SavedHukam = { date: string; ang: number | null; verses: Verse[]; recovered?: boolean };
export type Box = { getItem(k: string): Promise<string | null>; setItem(k: string, v: string): Promise<unknown> };

export const PREFIX = 'sangat-saathi:saved-hukamnama:';
export const hukamKey = (date: string) => `hukamnama:${date}`;
export const dateOfKey = (key: string): string | null => /^hukamnama:(\d{4}-\d{2}-\d{2})$/.exec(key)?.[1] ?? null;

export function cleanSnapshot(raw: unknown): SavedHukam | null {
  const o = raw as Partial<SavedHukam> | null;
  if (!o || typeof o.date !== 'string' || !dateOfKey(hukamKey(o.date)) || !Array.isArray(o.verses)) return null;
  const verses = o.verses.filter((v) => v && typeof v.gurmukhi === 'string' && v.gurmukhi);
  if (!verses.length) return null;
  return { date: o.date, ang: typeof o.ang === 'number' ? o.ang : null, verses, ...(o.recovered ? { recovered: true } : {}) };
}

export async function readSaved(box: Box, date: string): Promise<SavedHukam | null> {
  try { return cleanSnapshot(JSON.parse((await box.getItem(PREFIX + date)) ?? 'null')); } catch { return null; }
}
export async function keepSaved(box: Box, snap: unknown): Promise<void> {
  const clean = cleanSnapshot(snap);
  if (clean && !(await readSaved(box, clean.date))) await box.setItem(PREFIX + clean.date, JSON.stringify(clean));
}

// The kept copy, or (for items saved before copies were kept) BaniDB's Hukamnama of that date, which is then kept.
// An answer for any other date is refused: a saved item must never turn into a different shabad.
export async function loadSaved(box: Box, date: string, fetchDate: (date: string) => Promise<{ date: string | null; ang: number | null; verses: Verse[] }>): Promise<SavedHukam> {
  const kept = await readSaved(box, date);
  if (kept) return kept;
  const got = await fetchDate(date);
  const snap = got.date === date ? cleanSnapshot({ date, ang: got.ang, verses: got.verses, recovered: true }) : null;
  if (!snap) throw new Error('BaniDB has no Hukamnama for that date');
  await box.setItem(PREFIX + date, JSON.stringify(snap)).catch(() => {});
  return snap;
}

// Copies whose saved item has been removed.
export function orphans(storageKeys: readonly string[], favorites: readonly string[]): string[] {
  const kept = new Set(favorites.map(dateOfKey));
  return storageKeys.filter((k) => k.startsWith(PREFIX) && !kept.has(k.slice(PREFIX.length)));
}
