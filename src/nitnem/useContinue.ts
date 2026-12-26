// Home's "Continue reading" (M7): the bani left unfinished today, from whatever list it was opened (Sukhmani Sahib as
// well as the daily banis). With none, the next daily bani not read yet for this hour, as "Start reading"; when those are
// all read, nothing. The rules are src/reader/continue.ts and startBani (src/nitnem/now.ts), tested without the app.
import { router } from 'expo-router';
import { ARDAS, NITNEM } from '@/data/nitnem';
import { gutkaParam } from '@/readaudio/gutka';
import { useContent } from '@/content';
import { useReaderState, readToday } from '@/readerState';
import { fraction } from '@/reader/position';
import { unfinishedToday } from '@/reader/continue';
import { baniName } from '@/paath/logic';
import banis from '@/search/banis.json';
import { nitnemGroups, nitnemNow } from './now';

export type ContinueBani = { id: number; going: boolean; at: number; pct: number; name: string; gurmukhi: string; open: () => void };

export function useContinueBani(now: Date): ContinueBani | null {
  const { state: rs } = useReaderState();
  const { on } = useContent();
  // A daily bani opens with its part of the day beside it, as from the Nitnem tab, so its end offers the next one.
  const beside = (b: { when: string }) => gutkaParam(nitnemGroups(NITNEM, on('nitnem_ardas') ? ARDAS : null)[b.when as ReturnType<typeof nitnemNow>]?.map((x) => x.id));
  // A bani read in the Granths and Banis reader can only be opened again while that is switched on.
  const left = unfinishedToday(rs, now.getTime()).find((x) => x.len === null || on('sources'));
  if (left) {
    const own = NITNEM.find((b) => b.id === left.id);
    const listed = (banis.banis as { id: number; gurmukhi: string }[]).find((b) => b.id === left.id);
    const title = own?.title ?? baniName(left.id);
    return {
      id: left.id, going: true, at: left.at, pct: fraction(rs.pos[left.key]), name: title, gurmukhi: own?.gurmukhi ?? listed?.gurmukhi ?? '',
      open: () => router.push((left.len === null
        ? { pathname: '/bani/[id]', params: { id: String(left.id), title, ...(own ? beside(own) : {}) } }
        : { pathname: '/granths/read', params: { kind: 'bani', n: String(left.id), len: left.len } }) as never),
    };
  }
  const next = NITNEM.find((b) => b.when === nitnemNow(now.getHours()) && !readToday(rs, 'bani:' + b.id));
  return next ? { id: next.id, going: false, at: 0, pct: 0, name: next.title, gurmukhi: next.gurmukhi, open: () => router.push({ pathname: '/bani/[id]', params: { id: String(next.id), title: next.title, ...beside(next) } }) } : null;
}
