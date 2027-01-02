// Status cards: fetches the Gurbani of a card from BaniDB (never typed here). Today's card uses the same current
// Hukamnama as the Hukamnama screens; the other cards use one BaniDB bani (SOURCES in logic.ts). Phones keep the last
// copy of a bani (src/api/banidb.ts), so a card still works offline once it has been loaded.
import { getBani } from '@/api/banidb';
import { loadWords } from '@/words/words';
import { baniIn } from '@/nitnem/baniIn';
import { loadCurrent, openDate } from '@/dailyhukamnama/current';
import { TEXT as HUKAM, dayLabel, hukamOf, isStale, type HukamDay, type Lang } from '@/dailyhukamnama/logic';
import { pageLocale } from '@/chrome/dates';
import { NO_RULE, type Rule } from '@/dailyquote/alone';
import { CREDIT, SOURCES, firstChoice, fromHukam, fromVerses, labelFor, pickLine, tr, type CardContent, type CardLine, type Occasion } from './logic';
import { nearLines } from './closing';
import { takeLines } from './handoff';

// The text and which of its lines the card starts with. id: the text itself, so a choice of lines never moves to another day's.
export type Loaded = {
  id: string; lines: CardLine[]; start: number[]; closing: boolean; // closing: `start` is the closing lines
  words: Pick<CardContent, 'label' | 'source' | 'angWord' | 'credit'>;
  meaning?: Lang; // what the reader showed under the line, when the person had chosen it there
  older: boolean; of: number; // of: how many lines "Another line" goes through
} | null; // null: no line could be chosen

const localDay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export async function loadCard(o: Occasion, lang: Lang, variant: number, serverDay: boolean, rule: Rule = NO_RULE, onFresh?: (l: Loaded) => void): Promise<Loaded> {
  const src = SOURCES[o.kind];
  await loadWords(lang).catch(() => {}); // the day's name in a language other than the app's
  const words = { label: labelFor(o, lang), angWord: HUKAM.ang[lang], credit: CREDIT[lang] };
  if (src.type === 'own') {
    const h = await takeLines();
    return h && { id: h.id, lines: h.lines, start: h.chosen, closing: false, words: { ...words, label: tr('gurbani', lang), source: h.title }, meaning: h.meaning, older: false, of: 1 };
  }
  if (src.type === 'hukamnama') {
    const card = (day: HukamDay): Loaded => {
      const lines = fromHukam(day.lines, day.ang), start = firstChoice(lines);
      if (!start.length) return null;
      // The day's date is on every card: a picture is passed on for years, and an earlier day's never goes out as today's.
      const old = !!o.date || isStale(day.date), date = pageLocale(lang);
      return { id: `hukam:${day.date}`, lines, start, closing: true, older: old && !o.date, of: 1,
        words: { ...words, label: dayLabel(day.date, date), source: old ? hukamOf(day.date, lang, date) : tr('hukamSource', lang) } };
    };
    if (o.date) return card((await openDate(o.date, serverDay, false, (r) => onFresh?.(card(r.day)))).day);
    // The copy on the phone first; today's own, when it comes later, takes its place.
    return card((await loadCurrent(serverDay, onFresh && ((r) => onFresh(card(r.day))))).day);
  }
  const verses = await getBani(src.id, 's');
  // An event's line stays the same all through its days; the fixed cards change with the day.
  const seed = o.eventId ? o.key : `${o.key}:${localDay()}`;
  const lines = verses.map((v) => ({ gurmukhi: v.gurmukhi, ang: v.ang, line: v.line, header: v.header, english: v.english, punjabi: v.punjabi, hindi: v.hindi }));
  const p = pickLine(lines, seed, variant, rule);
  if (!p) return null;
  const near = nearLines(lines, p.at);
  return { id: `bani:${src.id}:${p.at}`, lines: fromVerses(near.part), start: [near.at], closing: false, words: { ...words, source: baniIn(lang, src.id, src.name) }, older: false, of: p.of };
}
