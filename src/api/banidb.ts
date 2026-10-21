// Gurbani text from the public BaniDB API (https://api.banidb.com/v2). Please credit BaniDB in the app.
// Response shapes differ per endpoint, so the mapper reads defensively. Verify against live responses.
import AsyncStorage from '@react-native-async-storage/async-storage';

const BASE = 'https://api.banidb.com/v2';
export type Verse = { id: string; gurmukhi: string; english: string; translit: string };

const pick = (...v: any[]) => v.find((x) => typeof x === 'string' && x.length) ?? '';

export function toVerse(raw: any, i = 0): Verse {
  const v = raw?.verse ?? raw?.line ?? raw;
  return {
    id: String(raw?.verseId ?? raw?.id ?? v?.id ?? i),
    gurmukhi: pick(v?.verse?.unicode, v?.unicode, v?.gurmukhi?.unicode, raw?.verse?.verse?.unicode),
    english: pick(
      raw?.translation?.en?.bdb, v?.translation?.en?.bdb,
      raw?.translation?.english?.default, v?.translation?.english?.default,
    ),
    translit: pick(
      raw?.transliteration?.en, v?.transliteration?.en,
      raw?.transliteration?.english?.text, v?.transliteration?.english?.text,
      typeof raw?.transliteration?.english === 'string' ? raw.transliteration.english : '',
    ),
  };
}

async function cached<T>(key: string, url: string, map: (j: any) => T): Promise<T> {
  const k = 'banidb:' + key;
  try {
    const r = await fetch(url);
    if (!r.ok) throw new Error(String(r.status));
    const out = map(await r.json());
    AsyncStorage.setItem(k, JSON.stringify(out)).catch(() => {});
    return out;
  } catch (e) {
    const s = await AsyncStorage.getItem(k).catch(() => null);
    if (s) return JSON.parse(s);
    throw e;
  }
}

export const getHukamnama = () =>
  cached('hukam:' + new Date().toISOString().slice(0, 10), `${BASE}/hukamnamas/today`,
    (j) => (j.hukamnama ?? j.shabads ?? []).map((x: any, i: number) => toVerse(x, i)));

export const getAng = (ang: number) =>
  cached('ang:' + ang, `${BASE}/angs/${ang}/G`, (j) => (j.page ?? []).map((x: any, i: number) => toVerse(x, i)));

export const getBani = (id: number) =>
  cached('bani:' + id, `${BASE}/banis/${id}`, (j) => (j.verses ?? []).map((x: any, i: number) => toVerse(x, i)));

export const searchFirstLetters = (q: string) =>
  cached('fl:' + q, `${BASE}/search/${encodeURIComponent(q)}?searchtype=1&source=G&results=20`,
    (j) => (j.verses ?? []).map((x: any, i: number) => ({ ...toVerse(x, i), ang: x?.pageNo ?? x?.verse?.pageNo })));
