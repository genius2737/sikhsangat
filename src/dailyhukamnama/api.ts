// Today's Hukamnama (feat_daily_hukamnama): the day's record and the archive from our server, with the last copies kept
// on the phone for offline. Text and links only; the audio itself is streamed from SGPC by the player, never saved.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '@/content';
import { cleanArchive, cleanDay, indiaDate, isDate, savedFirst, type ArchiveItem, type HukamDay } from './logic';

const DAY_KEY = (date: string) => `sangat-saathi:daily-hukamnama:day:${date}`;
const LATEST_KEY = 'sangat-saathi:daily-hukamnama:latest';
const ARCHIVE_KEY = 'sangat-saathi:daily-hukamnama:archive';
const TIMEOUT_MS = 10_000;

export class NoServer extends Error { constructor() { super('no server'); } }
export class NotYet extends Error { constructor() { super('not yet'); } }

async function getJson(path: string): Promise<any> {
  if (!API_URL) throw new NoServer();
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS);
  try {
    const r = await fetch(`${API_URL}${path}`, { signal: ctl.signal, headers: { Accept: 'application/json' } });
    if (r.status === 404) throw new NotYet();
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return await r.json();
  } finally { clearTimeout(timer); }
}
const readCache = async (k: string) => { try { const s = await AsyncStorage.getItem(k); return s ? JSON.parse(s) : null; } catch { return null; } };
const writeCache = (k: string, v: unknown) => { AsyncStorage.setItem(k, JSON.stringify(v)).catch(() => {}); };

export type DayResult = { day: HukamDay; fromCache: boolean };

// 'today' or a date. Network first; offline, the saved copy of that date (or, for today, the latest saved day).
export async function loadDay(which: 'today' | string): Promise<DayResult> {
  try {
    const day = cleanDay(await getJson(`/api/hukamnama/${which}`));
    if (!day) throw new Error('The answer had no Hukamnama');
    writeCache(DAY_KEY(day.date), day);
    if (which === 'today') writeCache(LATEST_KEY, day);
    return { day, fromCache: false };
  } catch (e) {
    if (e instanceof NoServer || e instanceof NotYet) throw e;
    const saved = cleanDay(await readCache(which === 'today' ? LATEST_KEY : DAY_KEY(which)));
    if (saved) return { day: saved, fromCache: true };
    throw e;
  }
}

// The copy kept on the phone, without asking the server: the latest saved day, or that of a date.
export async function savedDay(which: 'today' | string): Promise<DayResult | null> {
  const day = cleanDay(await readCache(which === 'today' ? LATEST_KEY : DAY_KEY(which)));
  return day && { day, fromCache: true };
}
// One earlier day: its saved copy at once, the server's record (audio or timings added since) behind it.
export const openDay = (date: string, onFresh?: (r: DayResult) => void) =>
  savedFirst<DayResult>(() => savedDay(date), () => loadDay(date), { good: () => true, onFresh });

// `asOf`: the day (India) this list was true on. Offline it is the day the copy was kept, so no later day is called missing.
export async function loadArchive(): Promise<{ items: ArchiveItem[]; asOf: string }> {
  try {
    const items = cleanArchive(await getJson('/api/hukamnama/archive?limit=60'));
    const asOf = indiaDate();
    writeCache(ARCHIVE_KEY, { items, asOf });
    return { items, asOf };
  } catch {
    const kept = await readCache(ARCHIVE_KEY);
    const items = cleanArchive(kept);
    return { items, asOf: isDate(kept?.asOf) ? kept.asOf : items[0]?.date ?? indiaDate() };
  }
}
