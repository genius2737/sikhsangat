// Gurbani text from the public BaniDB API (https://api.banidb.com/v2). Please credit BaniDB in the app.
// Shapes verified against live responses on 2026-10-21 and again on 2026-12-22 by scripts/banidb/verify.mjs, which runs
// this file's own functions against the live API (docs/BANIDB-VERIFY.md). Trimmed fixtures: scripts/banidb/fixtures/.
//   /hukamnamas/today -> { date: { gregorian: {year,month,date} }, shabadIds, shabads: [{ shabadInfo: { pageNo }, verses: [line] }] }
//   /angs/:n/G        -> { page: [line] }
//   /banis/:id        -> { baniInfo, verses: [{ existsSGPC, existsMedium, existsTaksal, existsBuddhaDal, verse: line }] }
//   /search/:q        -> { verses: [line] }
// where line = { verseId, verse: { unicode }, translation: { en: { bdb, ssk, ms } }, transliteration: { en, english }, pageNo }
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getJson } from './retry';
import { mapSearch, searchUrl, type Page } from '../search/firstletter';
import { networkOrSaved, oncePerRun, savedOrNetwork } from '../offline/load';

const BASE = 'https://api.banidb.com/v2';
// ang and line (pageNo, lineNo) let the reader match a verse to a recording's word timings; copies cached before they
// were kept don't have them. In Dasam Granth banis they are the Dasam Granth page and BaniDB's running line counter, not
// an SGGS Ang: never show them as one (sggsAng in src/library/wordsync.ts tells the two apart).
// hindi and hindiTranslit are filled wherever BaniDB returns them (SGGS by Ang, Nitnem banis, Hukamnama: checked live
// 2026-12-01, translation.hi.ss / .sts and transliteration.hi). punjabi is Prof. Sahib Singh's (translation.pu.ss.unicode); where he has none,
// the Faridkot Teeka's or BaniDB's own, as in the Granths screens (src/sources/logic.ts), and `meant: false` marks that (a Hukamnama's
// heading is known by it, src/dailyhukamnama/logic.ts).
export type Verse = { header?: number; paragraph?: number; id: string; gurmukhi: string; english: string; translit: string; ang?: number; line?: number; punjabi?: string; hindi?: string; hindiTranslit?: string; meant?: boolean };

// The first non-empty text, without the spaces BaniDB sometimes leaves at either end (a Punjabi meaning ending "। "),
// as every other BaniDB mapper in the app (src/sources, src/pothi, backend) reads it. Nothing inside is changed.
const pick = (...v: unknown[]): string => v.find((x): x is string => typeof x === 'string' && x.trim().length > 0)?.trim() ?? '';

export function toVerse(raw: any, i = 0): Verse {
  // Bani items wrap the line one level deeper ({ verse: { verseId, verse: {...} } }); other endpoints return the line itself.
  const line = raw?.verse?.verseId != null || raw?.verse?.verse ? raw.verse : raw;
  const en = line?.translation?.en ?? {};
  const tl = line?.transliteration ?? {};
  const v: Verse = {
    id: String(line?.verseId ?? raw?.verseId ?? raw?.id ?? i),
    gurmukhi: pick(line?.verse?.unicode, line?.unicode, line?.gurmukhi?.unicode),
    english: pick(en.bdb, en.ssk, en.ms, line?.translation?.english?.default),
    translit: pick(tl.en, tl.english, tl.english?.text),
  };
  // BaniDB's own structure of a bani (heading lines, paragraphs): used by the Sections pane, never shown as text.
  if (Number.isInteger(raw?.header)) v.header = raw.header;
  if (Number.isInteger(raw?.paragraph)) v.paragraph = raw.paragraph;
  if (Number.isInteger(line?.pageNo)) v.ang = line.pageNo;
  if (Number.isInteger(line?.lineNo)) v.line = line.lineNo;
  const hindi = pick(line?.translation?.hi?.ss, line?.translation?.hi?.sts);
  const hindiTranslit = pick(tl.hi, tl.hindi);
  const pu = line?.translation?.pu, singh = pick(pu?.ss?.unicode), punjabi = singh || pick(pu?.ft?.unicode, pu?.bdb?.unicode);
  if (punjabi) v.punjabi = punjabi;
  if (punjabi && !singh) v.meant = false;
  if (hindi) v.hindi = hindi;
  // BaniDB fills the Hindi transliteration with the Gurmukhi itself where it has none: kept only when it is Devanagari.
  if (hindiTranslit && /[\u0900-\u097F]/.test(hindiTranslit)) v.hindiTranslit = hindiTranslit;
  return v;
}

// Every BaniDB request goes through here: 10 s limit, two retries, errors never cached (src/api/retry.ts).
export const fetchJson = (url: string): Promise<any> => getJson(url);

const read = async <T>(k: string): Promise<T | null> => {
  try { const s = await AsyncStorage.getItem('banidb:' + k); return s ? JSON.parse(s) : null; } catch { return null; }
};
const write = (k: string, v: unknown) => {
  try { AsyncStorage.setItem('banidb:' + k, JSON.stringify(v)).catch(() => {}); } catch {}
};

// Cache keys from before the data-layer fix (banidb:hukam:<date>, banidb:bani:<id> with no length) are never read now.
// Safe to call on every start: it only removes keys in those exact shapes.
const OLD_KEY = /^banidb:(hukam:\d{4}-\d{2}-\d{2}|bani:\d+)$/;
export async function removeOldCache(): Promise<number> {
  try {
    const old = (await AsyncStorage.getAllKeys()).filter((k) => OLD_KEY.test(k));
    if (old.length) await AsyncStorage.multiRemove(old);
    return old.length;
  } catch { return 0; }
}

// The copy on the phone at once, refreshed behind it once while the app is open (src/offline/load.ts savedOrNetwork);
// the network when there is none. An empty result counts as a failure so it never overwrites a good cache.
const refresh = oncePerRun();
async function cached<T>(key: string, url: string, map: (j: any) => T[], allowEmpty = false): Promise<T[]> {
  const { value } = await savedOrNetwork(async () => {
    const out = map(await fetchJson(url));
    if (!out.length && !allowEmpty) throw new Error('BaniDB returned no verses');
    write(key, out);
    if (key.startsWith('bani:')) noteSaved(key);
    return out;
  }, async () => {
    const c = await read<T[]>(key);
    return Array.isArray(c) && (allowEmpty || c.length) ? c : null;
  }, { refreshAfterMs: refresh(key) });
  return value;
}

const lines = (list: any) => (Array.isArray(list) ? list : []).map((x: any, i: number) => toVerse(x, i)).filter((v) => v.gurmukhi);

// ---------- Hukamnama ----------

export type HukamnamaMeta = {
  verses: Verse[];
  fromCache: boolean; // true when this copy came from the device rather than a fresh download
  date: string | null; // YYYY-MM-DD of the Hukamnama as reported by BaniDB
  ang: number | null; // Ang (page) of the first shabad
  shabadIds: number[];
  fetchedAt: string; // ISO time this copy was downloaded
};

const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const localDate = () => ymd(new Date());
// The Hukamnama changes at Amritvela in Amritsar, so "is this copy today's" is asked in India time.
const indiaDate = () => new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);

function apiDate(j: any): string | null {
  const g = j?.date?.gregorian;
  if (!g?.year || !g?.month || !g?.date) return null;
  return `${g.year}-${String(g.month).padStart(2, '0')}-${String(g.date).padStart(2, '0')}`;
}

export function toHukamnama(j: any): Omit<HukamnamaMeta, 'fromCache'> {
  const shabads = Array.isArray(j?.shabads) ? j.shabads : [];
  const verses = shabads.flatMap((s: any) => lines(s?.verses));
  const first = shabads[0];
  const ang = first?.shabadInfo?.pageNo ?? first?.shabadInfo?.source?.pageNo ?? first?.verses?.[0]?.pageNo;
  return {
    verses,
    date: apiDate(j),
    ang: typeof ang === 'number' ? ang : null,
    shabadIds: Array.isArray(j?.shabadIds) ? j.shabadIds : shabads.map((s: any) => s?.shabadInfo?.shabadId).filter(Boolean),
    fetchedAt: new Date().toISOString(),
  };
}

const HUKAM_KEY = 'hukam:latest';

// Today's Hukamnama with metadata. A saved copy dated today (or later, for users west of Amritsar) is returned without a
// network call; otherwise the API is asked and, if that fails, the most recent saved copy comes back with fromCache: true.
// Pass { force: true } to skip the saved copy (pull to refresh).
export async function getHukamnamaWithMeta(opts: { force?: boolean } = {}): Promise<HukamnamaMeta> {
  const saved = await read<Omit<HukamnamaMeta, 'fromCache'>>(HUKAM_KEY);
  if (!opts.force && saved?.verses?.length && saved.date && saved.date >= indiaDate()) return { ...saved, fromCache: true };
  // An older saved copy is shown when BaniDB fails or is slow (its date says it is not today's: isStale in
  // src/dailyhukamnama/logic.ts); today's, once it arrives, is saved for the next open.
  const { value, fromSaved } = await networkOrSaved(async () => {
    const fresh = toHukamnama(await fetchJson(`${BASE}/hukamnamas/today`));
    if (!fresh.verses.length) throw new Error('BaniDB returned no verses');
    write(HUKAM_KEY, fresh);
    return fresh;
  }, async () => (saved?.verses?.length ? saved : null), opts.force ? { graceMs: 60_000 } : {});
  return { ...value, fromCache: fromSaved };
}

// The last Hukamnama kept on this device, without asking the network (src/dailyhukamnama/current.ts shows it at once).
export async function savedHukamnama(): Promise<HukamnamaMeta | null> {
  const saved = await read<Omit<HukamnamaMeta, 'fromCache'>>(HUKAM_KEY);
  return saved?.verses?.length ? { ...saved, fromCache: true } : null;
}

export const getHukamnama = (): Promise<Verse[]> => getHukamnamaWithMeta().then((m) => m.verses);
// The Hukamnama of one past day (YYYY-MM-DD), for an item saved before its lines were kept. Never cached here.
export const getHukamnamaOn = async (date: string) => toHukamnama(await fetchJson(`${BASE}/hukamnamas/${date.split('-').map(Number).join('/')}`));

// ---------- Angs, banis, search ----------

// Bani length (recension). Without ?length BaniDB returns every variant mixed together, so always pick one.
// s = SGPC (Sikh Rehat Maryada), m = medium, t = Taksal, xt = Buddha Dal (longest).
export type BaniLength = 's' | 'm' | 't' | 'xt';
const LENGTH_FLAG: Record<BaniLength, string> = { s: 'existsSGPC', m: 'existsMedium', t: 'existsTaksal', xt: 'existsBuddhaDal' };

// BaniDB answers 404 for a bani id it does not have (checked live 2026-12-23 for 999999, 0 and NaN). An id that cannot be
// one (/bani/abc gives NaN) gets the same not-found answer here, without asking, so the reader never blames the connection.
const baniUrl = (id: number, length: BaniLength) => `${BASE}/banis/${id}?length=${length}`;
// ?length=s, m and t come back already filtered (no flags on the items). ?length=xt comes back as the full list with
// each item's flags (checked 2026-12-22), so this filter is what makes the Buddha Dal version: Rehras Sahib has
// 530 items there, 524 of them marked existsBuddhaDal.
const baniLines = (length: BaniLength) => (j: any) => lines((Array.isArray(j?.verses) ? j.verses : []).filter((x: any) => x?.[LENGTH_FLAG[length]] !== 0));
const askBani = async (id: number, length: BaniLength) => baniLines(length)(await fetchJson(baniUrl(id, length)));
export const getBani = (id: number, length: BaniLength = 's') =>
  !Number.isInteger(id) || id < 1 ? Promise.reject(Object.assign(new Error('No such bani'), { status: 404 })) : cached(`bani:${id}:${length}`, baniUrl(id, length), baniLines(length));

// The banis already on the phone in the given length (by their keys: the texts themselves are not read).
export async function savedBanis(length: BaniLength = 's'): Promise<Set<number>> {
  try {
    const re = new RegExp(`^banidb:bani:(\\d+):${length}$`);
    return new Set((await AsyncStorage.getAllKeys()).map((k) => re.exec(k)?.[1]).filter(Boolean).map(Number));
  } catch { return new Set(); }
}

// BaniDB asks that copies kept on a device are renewed at least every 90 days, so corrections reach everybody. Opening a
// bani renews it already (cached above); this renews the ones nobody opened, from 75 days on, a few at a time, oldest
// first. A copy with no date yet (saved before 27 Dec 2026) starts its count today. When BaniDB cannot be reached the old
// copy stays and is asked for again another time. Called on Wi-Fi only, after the Nitnem banis are saved (src/offline/SaveNitnem.tsx).
const DATES_KEY = 'banidb-dates:v1', DAY = 86_400_000;
export const RENEW_AFTER_DAYS = 75, RENEW_AT_ONCE = 10;
let dates: Promise<Record<string, number>> | null = null;
const datesOf = () => (dates ??= AsyncStorage.getItem(DATES_KEY).then((s) => { const v = s ? JSON.parse(s) : {}; return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }).catch(() => ({})));
const keepDates = (d: Record<string, number>) => AsyncStorage.setItem(DATES_KEY, JSON.stringify(d)).catch(() => {});
function noteSaved(key: string) { datesOf().then((d) => { d[key] = Date.now(); return keepDates(d); }).catch(() => {}); }
export async function renewOldBanis(go: () => Promise<boolean> = async () => true, now = Date.now()): Promise<number> {
  try {
    const d = await datesOf(), keys = (await AsyncStorage.getAllKeys()).filter((k) => /^banidb:bani:\d+:(s|m|t|xt)$/.test(k)).map((k) => k.slice(7));
    let changed = false;
    // No date, or one from a clock that was ahead: the count starts now.
    for (const k of keys) if (!Number.isFinite(d[k]) || d[k] > now) { d[k] = now; changed = true; }
    for (const k of Object.keys(d)) if (!keys.includes(k)) { delete d[k]; changed = true; }
    if (changed) await keepDates(d);
    const old = keys.filter((k) => now - d[k] >= RENEW_AFTER_DAYS * DAY).sort((a, b) => d[a] - d[b]).slice(0, RENEW_AT_ONCE);
    let done = 0;
    for (const k of old) {
      if (!(await go())) break;
      const [, id, length] = k.split(':');
      const got: Verse[] | number = await askBani(Number(id), length as BaniLength).catch((e) => Number(e?.status) || 0);
      if (typeof got === 'number') { if (got >= 400 && got < 500 && got !== 429) continue; break; } // refused: the next one; no connection, or BaniDB is away: another time
      if (!got.length) continue;
      write(k, got); d[k] = now; done++;
      await keepDates(d);
    }
    return done;
  } catch { return 0; }
}

// ---------- SGGS reader (app/sggs.tsx) ----------
// Checked against the live API on 2026-10-21:
//   /angs/:n/G -> { count, navigation: { previous, next }, page: [line] }, line also has pageNo and lineNo.
//     Ang 0 is a 404, but Ang 1431 quietly returns Ang 1430, so the range is checked here before asking.
//   /search/:q?searchtype=1&source=G&results=20&page=p -> { resultsInfo: { totalResults, pages: { page, totalPages } }, verses: [line] }
//     q may be Gurmukhi letters (ਸਨਕਪ) or the GurbaniAkhar keys for them (snkp). No match is a 200 with verses: [].
// These never cache: src/sggsState.ts keeps its own offline copies of the last 20 Angs.

export const ANG_COUNT = 1430;

export async function fetchAngVerses(ang: number): Promise<Verse[]> {
  if (!Number.isInteger(ang) || ang < 1 || ang > ANG_COUNT) throw new Error('No such Ang');
  const out = lines((await fetchJson(`${BASE}/angs/${ang}/G`))?.page);
  if (!out.length) throw new Error('BaniDB returned no verses');
  return out;
}

export type SearchHit = Verse & { ang: number | null };
export type SearchPage = { hits: SearchHit[]; total: number; page: number; pages: number };

// First-letter search anywhere in a line (searchtype 1), Guru Granth Sahib only.
export async function searchFirstLettersPage(q: string, page = 1): Promise<SearchPage> {
  const j = await fetchJson(`${BASE}/search/${encodeURIComponent(q)}?searchtype=1&source=G&results=20&page=${page}`);
  const hits = (Array.isArray(j?.verses) ? j.verses : [])
    .map((x: any, i: number) => {
      const ang = x?.pageNo ?? x?.verse?.pageNo;
      return { ...toVerse(x, i), ang: typeof ang === 'number' ? ang : null };
    })
    .filter((v: SearchHit) => v.gurmukhi);
  const info = j?.resultsInfo;
  return { hits, total: Number(info?.totalResults) || hits.length, page, pages: Number(info?.pages?.totalPages) || 1 };
}

// Shabad search (feat_search_firstletter): first letters, whole words or the English meaning, Guru Granth Sahib only.
// The request and the reading of the answer are in src/search/firstletter.ts (tested without the network).
export async function searchShabadsPage(q: string, type: 1 | 2 | 3, page = 1): Promise<Page> {
  return mapSearch(await fetchJson(searchUrl(q, type, page)), page);
}

// An old getAng() (now removed) kept every Ang it ever loaded under banidb:ang:<n>. The SGGS screen never
// reads them, so those copies are dead weight. Removes them and returns how many there were.
export async function removeAngCache(): Promise<number> {
  try {
    const old = (await AsyncStorage.getAllKeys()).filter((k) => /^banidb:ang:\d+$/.test(k));
    if (old.length) await AsyncStorage.multiRemove(old);
    return old.length;
  } catch { return 0; }
}
