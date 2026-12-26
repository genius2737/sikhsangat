// The one place the Hukamnama page, Home, the Pangti and the status cards get today's Hukamnama from, so date, shabad and time of issue are always the
// same: our server's record (audio and time of issue; only while feat_daily_hukamnama is on) or BaniDB's today,
// whichever is newer. An older copy keeps its own date (isStale in logic.ts).
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getHukamnamaOn, getHukamnamaWithMeta, savedHukamnama, type HukamnamaMeta, type Verse } from '@/api/banidb';
import { API_URL } from '@/content';
import { loadSaved, readSaved, snapshotOfDay, type SavedHukam } from '@/favourites/savedHukam';
import { NotYet, loadDay, openDay, savedDay, type DayResult } from './api';
import { dayFromVerses, indiaDate, pickCurrent, savedFirst, withRecord, type HukamDay } from './logic';

export type Current = DayResult & { verses: Verse[] | null }; // verses: BaniDB's own lines, when it has this day

const choose = (server: DayResult | null, meta: HukamnamaMeta | null): Current | null => {
  const day = meta ? dayFromVerses(meta) : null;
  const best = pickCurrent<DayResult>(server, day && meta ? { day, fromCache: meta.fromCache } : null);
  return best && { ...best, verses: meta && meta.date === best.day.date ? meta.verses : null };
};

async function fromNetwork(useServer: boolean): Promise<Current> {
  const [s, b] = await Promise.allSettled([useServer ? loadDay('today') : Promise.resolve(null), getHukamnamaWithMeta()]);
  const best = choose(s.status === 'fulfilled' ? s.value : null, b.status === 'fulfilled' ? b.value : null);
  if (!best) throw s.status === 'rejected' ? s.reason : b.status === 'rejected' ? b.reason : new Error('No Hukamnama');
  return best;
}

// The copy on the phone opens first (savedFirst in logic.ts): before, a saved Hukamnama of today waited up to 10 seconds
// for a slow server. `onFresh` is given the network's answer when it comes later and says something else.
export function loadCurrent(serverOn: boolean, onFresh?: (c: Current) => void): Promise<Current> {
  const useServer = serverOn && !!API_URL;
  return savedFirst<Current>(
    async () => { const [s, b] = await Promise.all([useServer ? savedDay('today') : null, savedHukamnama()]); return choose(s, b); },
    () => fromNetwork(useServer),
    { good: (c) => c.day.date >= indiaDate(), onFresh },
  );
}

// ---------- what the Hukamnama page shows (app/hukamnama.tsx) ----------
// `verses`: the lines as the reader takes them. `recovered`: a day saved before its lines were kept, asked from BaniDB again.
export type Opened = { day: HukamDay; verses: Verse[]; fromCache: boolean; recovered?: boolean };
const opened = (r: DayResult, verses?: Verse[] | null): Opened => ({ day: r.day, fromCache: r.fromCache, verses: verses ?? snapshotOfDay(r.day)?.verses ?? [] });

export const openToday = async (serverOn: boolean, onFresh: (o: Opened) => void): Promise<Opened> => {
  const c = await loadCurrent(serverOn, (f) => onFresh(opened(f, f.verses)));
  return opened(c, c.verses);
};

// One earlier day. A saved one opens from its own kept copy at once, and gets its audio from the server's record behind it.
// Any other comes from the server's record, or from BaniDB for that date when the server has none (or is not there).
export async function openDate(date: string, serverOn: boolean, saved: boolean, onFresh: (o: Opened) => void): Promise<Opened> {
  const useServer = serverOn && !!API_URL;
  const own = (s: SavedHukam): Opened | null => { const day = dayFromVerses(s); return day && { day, verses: s.verses, fromCache: false, recovered: s.recovered }; };
  const kept = await readSaved(AsyncStorage, date);
  const mine = kept && own(kept);
  if (mine) {
    const more = (r: DayResult) => { const day = withRecord(mine.day, r.day); if (day !== mine.day) onFresh({ ...mine, day }); };
    if (useServer) openDay(date, more).then(more).catch(() => {});
    return mine;
  }
  let failed: unknown = null;
  if (useServer) { try { return opened(await openDay(date, (f) => onFresh(opened(f)))); } catch (e) { failed = e; } }
  try {
    const got = saved ? await loadSaved(AsyncStorage, date, getHukamnamaOn) : await getHukamnamaOn(date);
    const o = got.date === date ? own({ ...got, date }) : null; // an answer for another day is refused
    if (!o) throw new NotYet();
    return o;
  } catch (e) { throw failed ?? e; }
}
