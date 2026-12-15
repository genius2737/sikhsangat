// The one place both Hukamnama screens get today's Hukamnama from, so date, shabad and time of issue are always the
// same: our server's record (audio and time of issue; only while feat_daily_hukamnama is on) or BaniDB's today,
// whichever is newer. An older copy keeps its own date (isStale in logic.ts).
import { getHukamnamaWithMeta, type Verse } from '@/api/banidb';
import { API_URL } from '@/content';
import { loadDay, type DayResult } from './api';
import { dayFromVerses, pickCurrent } from './logic';

export type Current = DayResult & { verses: Verse[] | null }; // verses: BaniDB's own lines, when it has this day

export async function loadCurrent(serverOn: boolean): Promise<Current> {
  const [s, b] = await Promise.allSettled([serverOn && API_URL ? loadDay('today') : Promise.resolve(null), getHukamnamaWithMeta()]);
  const server = s.status === 'fulfilled' ? s.value : null;
  const meta = b.status === 'fulfilled' ? b.value : null;
  const day = meta ? dayFromVerses(meta) : null;
  const best = pickCurrent<DayResult>(server, day && meta ? { day, fromCache: meta.fromCache } : null);
  if (!best) throw s.status === 'rejected' ? s.reason : b.status === 'rejected' ? b.reason : new Error('No Hukamnama');
  return { ...best, verses: meta && meta.date === best.day.date ? meta.verses : null };
}