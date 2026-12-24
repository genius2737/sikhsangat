// "Continue reading" (M7): only a bani left unfinished today, whatever list it was opened from (Sukhmani Sahib from Gutkas
// as well as the daily banis). Reader keys: bani:<id> (the Nitnem reader) and src:bani:<id>:<length> (Granths and Banis).
// Pure, so scripts/test-reader.mjs runs it in Node.
import { localDay, type Position } from './position.ts';

export type Unfinished = { key: string; id: number; len: string | null; at: number };
type Read = { pos: Record<string, Position>; read: Record<string, string[]> };

export function unfinishedToday(rs: Read, now = Date.now()): Unfinished[] {
  const today = localDay(now);
  const done = rs.read[today] ?? [];
  const out: Unfinished[] = [];
  for (const [key, p] of Object.entries(rs.pos)) {
    const m = /^(?:bani:(\d+)|src:bani:(\d+):([a-z]+))$/.exec(key);
    if (!m || p.done || !(p.at > 0) || localDay(p.at) !== today || done.includes(key) || (p.verse <= 0 && p.ratio <= 0)) continue;
    out.push({ key, id: Number(m[1] ?? m[2]), len: m[3] ?? null, at: p.at });
  }
  return out.sort((a, b) => b.at - a.at);
}
