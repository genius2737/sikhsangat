// Status cards: fetches the Gurbani line for a card from BaniDB (never typed here). Today's card uses the same current
// Hukamnama as the Hukamnama screens; the other cards use one BaniDB bani (SOURCES in logic.ts). Phones keep the last
// copy of a bani (src/api/banidb.ts), so a card still works offline once it has been loaded.
import { getBani } from '@/api/banidb';
import { loadCurrent } from '@/dailyhukamnama/current';
import { TEXT as HUKAM, isStale, type Lang } from '@/dailyhukamnama/logic';
import { NO_RULE, type Rule } from '@/dailyquote/alone';
import { CREDIT, SOURCES, labelFor, pickHukamLine, pickLine, tr, type CardContent, type Occasion } from './logic';

export type Loaded = { content: CardContent; older: boolean } | null; // null: no line could be chosen

const localDay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export async function loadCard(o: Occasion, lang: Lang, variant: number, serverDay: boolean, rule: Rule = NO_RULE): Promise<Loaded> {
  const src = SOURCES[o.kind];
  const base = { label: labelFor(o, lang), angWord: HUKAM.ang[lang], credit: CREDIT[lang] };
  if (src.type === 'hukamnama') {
    const r = await loadCurrent(serverDay);
    const p = pickHukamLine(r.day.lines, r.day.date, r.day.ang, lang, variant, rule);
    if (!p) return null;
    return { content: { ...base, gurmukhi: p.gurmukhi, meaning: p.meaning, ang: p.ang, source: tr('hukamSource', lang) }, older: isStale(r.day.date) };
  }
  const verses = await getBani(src.id, 's');
  // An event's line stays the same all through its days; the fixed cards change with the day.
  const seed = o.eventId ? o.key : `${o.key}:${localDay()}`;
  const p = pickLine(verses.map((v) => ({ gurmukhi: v.gurmukhi, ang: v.ang, line: v.line, header: v.header, english: v.english, punjabi: v.punjabi, hindi: v.hindi })), seed, lang, variant, rule);
  if (!p) return null;
  return { content: { ...base, gurmukhi: p.gurmukhi, meaning: p.meaning, ang: p.ang, source: src.name }, older: false };
}
