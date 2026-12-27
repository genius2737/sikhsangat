import { useCallback, useMemo, useRef } from 'react';
import { useContent } from '@/content';
import { useChromeLang, useChrome } from '@/chrome/useChrome';
import { chromeText } from '@/words/words';
import { dateIn, pageLocale } from '@/chrome/dates';
import { bornText } from '@/gurus/logic';
import { useEvents } from '@/calendar/hooks';
import { useLocalIndex } from '@/search/hooks';
import { searchIndex, type Item } from '@/search/logic';
import { buildBook, reply, type Book, type Lists, type Reply } from './find';

// Only lists whose section is on, and in them only what the owner approved (the server sends nothing else). A list that waits is not an answer.
const LISTS: [keyof Lists, string][] = [['topics', 'topics'], ['questions', 'questions'], ['about_sikhism', 'about_sikhism'], ['sikh_terms', 'sikh_terms'], ['gurus', 'gurus'], ['guru_facts', 'guru_facts'],
  ['historic_gurdwaras', 'historic_gurdwaras'], ['personalities', 'personalities'], ['sakhis', 'sakhis'], ['journeys', 'journeys']];
const inTheLang = (l: string, en: string) => chromeText(l as 'en', en, undefined, true);

/** ask(question): the answer and the nearest pages. The book of pages is made at the first question, and again when a list changes. */
export function useAsk(): (question: string) => Reply & { also: Item[] } {
  const { content, on } = useContent();
  const lang = useChromeLang(), ct = useChrome(), events = useEvents(), index = useLocalIndex();
  const flags = LISTS.map(([, f]) => (on(f) ? 1 : 0)).join('') + (on('calendar') ? 1 : 0);
  const parts = useMemo(() => ({ content, events, flags }), [content, events, flags]);
  const made = useRef<{ parts: typeof parts; book: Book } | null>(null);
  return useCallback((question: string) => {
    if (made.current?.parts !== parts) {
      const lists: Lists = { events: on('calendar') ? events : [] };
      for (const [k, f] of LISTS) if (on(f)) lists[k] = (content as unknown as Record<string, unknown>)[k];
      made.current = { parts, book: buildBook(lists, inTheLang) };
    }
    const r = reply(question, made.current.book, lang, {
      tr: inTheLang, born: (text, l) => bornText(text, (en) => inTheLang(l, en), l),
      date: (iso, l) => { const [y, m, d] = iso.split('-').map(Number); return dateIn({ y, m, d }, pageLocale(l), { weekday: true, year: true }); },
    });
    // The app's own pages and banis with that name ("Japji Sahib"): something to open when no text answers.
    const also = r.words ? searchIndex(index(), r.words, { limit: 12 }).filter((h) => (h.item.kind === 'bani' || h.item.kind === 'go') && h.score >= 0.6 && h.item.target && 'pathname' in h.item.target && h.item.target.pathname !== '/ask').slice(0, 3).map((h) => h.item) : [];
    return { ...r, also };
  }, [parts, lang, index, ct]); // eslint-disable-line react-hooks/exhaustive-deps
}
