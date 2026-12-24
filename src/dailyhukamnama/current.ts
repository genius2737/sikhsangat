// The one place both Hukamnama screens get today's Hukamnama from, so date, shabad and time of issue are always the
// same: our server's record (audio and time of issue; only while feat_daily_hukamnama is on) or BaniDB's today,
// whichever is newer. An older copy keeps its own date (isStale in logic.ts).
import { getHukamnamaWithMeta, savedHukamnama, type HukamnamaMeta, type Verse } from '@/api/banidb';
import { API_URL } from '@/content';
import { loadDay, savedDay, type DayResult } from './api';
import { dayFromVerses, indiaDate, pickCurrent, savedFirst } from './logic';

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
