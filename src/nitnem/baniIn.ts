// A bani's name in the app language: BaniDB's own Gurmukhi name for a Punjabi reader and BaniDB's own Hindi name for a
// Hindi reader, both unchanged from src/search/banis.json, and the usual English name (`en`) for everyone else. Nothing
// is typed or translated here; a name the owner changed in the dashboard (App words) comes first. An id BaniDB does not list keeps the English name.
import banis from '@/search/banis.json';
import { baniName } from '@/paath/logic';
import { ownBani } from '@/words/own';

const NAMES = new Map((banis.banis as { id: number; gurmukhi: string; hi: string }[]).map((b) => [b.id, { pa: b.gurmukhi, hi: b.hi }]));

export function baniIn(lang: string, id: number | string, en?: string): string {
  const own = lang === 'pa' || lang === 'hi' ? ownBani(lang, id) ?? NAMES.get(Number(id))?.[lang] : ownBani('en', id);
  return own || en || baniName(Number(id));
}
