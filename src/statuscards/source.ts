// Status cards: fetches the Gurbani line for a card from BaniDB (never typed here). Today's card uses the same current
// Hukamnama as the Hukamnama screens; the other cards use one BaniDB bani (SOURCES in logic.ts). Phones keep the last
// copy of a bani (src/api/banidb.ts), so a card still works offline once it has been loaded.
import { getBani } from '@/api/banidb';
import { loadWords } from '@/words/words';
import { baniIn } from '@/nitnem/baniIn';
import { loadCurrent, type Current } from '@/dailyhukamnama/current';
import { TEXT as HUKAM, dayLabel, hukamOf, isStale, type Lang } from '@/dailyhukamnama/logic';
import { pageLocale } from '@/chrome/dates';
import { NO_RULE, type Rule } from '@/dailyquote/alone';
import { CREDIT, SOURCES, labelFor, pickHukamLine, pickLine, tr, type CardContent, type Occasion } from './logic';

export type Loaded = { content: CardContent; older: boolean; of: number } | null; // null: no line could be chosen; of: how many there are to choose from

const localDay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export async function loadCard(o: Occasion, lang: Lang, variant: number, serverDay: boolean, rule: Rule = NO_RULE, onFresh?: (l: Loaded) => void): Promise<Loaded> {
  const src = SOURCES[o.kind];
  await loadWords(lang).catch(() => {}); // the day's name in a language other than the app's
  const base = { label: labelFor(o, lang), angWord: HUKAM.ang[lang], credit: CREDIT[lang] };
  if (src.type === 'hukamnama') {
    const card = (r: Current): Loaded => {
      const p = pickHukamLine(r.day.lines, r.day.date, r.day.ang, lang, variant, rule);
      if (!p) return null;
      // An earlier day's line never goes out into the world as today's: the card then has that day's date in both places.
      const older = isStale(r.day.date), date = pageLocale(lang);
      return { content: { ...base, ...(older ? { label: dayLabel(r.day.date, date) } : {}), gurmukhi: p.gurmukhi, meaning: p.meaning, ang: p.ang, source: older ? hukamOf(r.day.date, lang, date) : tr('hukamSource', lang) }, older, of: p.of };
    };
    // The copy on the phone first; today's own, when it comes later, takes its place.
    return card(await loadCurrent(serverDay, onFresh && ((r) => onFresh(card(r)))));
  }
  const verses = await getBani(src.id, 's');
  // An event's line stays the same all through its days; the fixed cards change with the day.
  const seed = o.eventId ? o.key : `${o.key}:${localDay()}`;
  const p = pickLine(verses.map((v) => ({ gurmukhi: v.gurmukhi, ang: v.ang, line: v.line, header: v.header, english: v.english, punjabi: v.punjabi, hindi: v.hindi })), seed, lang, variant, rule);
  if (!p) return null;
  return { content: { ...base, gurmukhi: p.gurmukhi, meaning: p.meaning, ang: p.ang, source: baniIn(lang, src.id, src.name) }, older: false, of: p.of };
}
