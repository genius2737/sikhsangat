// Granths and Banis (feat_sources): BaniDB requests, the copies kept on the phone, and the reader's choices.
// Nothing here goes to our own server: the phone asks BaniDB directly and keeps what the person read (at most
// MAX_SAVED texts, most recently read first) so it opens again without internet, like the Guru Granth Sahib reader.
import { useEffect, useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fetchJson } from '@/api/banidb';
import { oncePerRun, savedOrNetwork } from '@/offline/load';
import {
  LANGS, PACES, baniVerses, buildFolders, chapterText, chapters, cleanLast, isSourceId, keertanHeaders, keertanIndex, keertanShabadPath, lengthChoices, maryadas,
  pageOf, parseSearch, searchPath, shabadPage, touchKey,
  type BaniLength, type Lang, type LastTo, type Pace, type SearchSource, type SourceId, type SourceVerse,
} from './logic';

const BASE = 'https://api.banidb.com/v2';
const KEY = 'sangat-saathi:sources:v1';
const copyKey = (k: string) => `${KEY}:copy:${k}`;

// BaniDB allows 100 requests a minute from one address. The app never sends more than one every 400 ms. A failed
// request is retried by fetchJson (src/api/retry.ts) and nothing about the failure is kept, so Try again asks again.
const GAP_MS = 400;
let lastAt = 0;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function ask(path: string): Promise<any> {
  const gap = lastAt + GAP_MS - Date.now();
  lastAt = Math.max(Date.now(), lastAt + GAP_MS);
  if (gap > 0) await wait(gap);
  return fetchJson(BASE + path);
}
// ---------- state: choices and the list of saved copies ----------
// `to`: where it opens again. One kept before 30 Dec 2026 has only its words, so it can be named but not offered.
export type Last = { label: string; at: number; to?: LastTo };
export type Aid = 'punjabi' | 'english' | 'hindi' | 'hindiTranslit' | 'translit';
export type SourcesState = {
  lang: Lang;
  aids: Record<Aid, boolean>; // this screen's own choices before the shared ones (src/reading/choice.ts); kept to be carried over
  pace: Pace;
  picked: boolean; // a language chip was tapped; until then the screens follow the app language
  saved: string[]; // copy keys, most recently read first
  last: Record<string, Last>; // per source / folder: the last text opened there
};
const DEFAULT: SourcesState = {
  lang: 'en', aids: { punjabi: false, english: true, hindi: false, hindiTranslit: false, translit: false }, pace: 60, picked: false, saved: [], last: {},
};
let state: SourcesState = DEFAULT;
let loading: Promise<void> | null = null;
let loaded = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
let saveTimer: ReturnType<typeof setTimeout> | null = null;
const save = () => {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => { AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {}); }, 300);
};

function clean(raw: any): SourcesState {
  const r = raw && typeof raw === 'object' ? raw : {};
  const aids = { ...DEFAULT.aids };
  for (const k of Object.keys(aids) as Aid[]) if (typeof r.aids?.[k] === 'boolean') aids[k] = r.aids[k];
  const last: SourcesState['last'] = {};
  for (const [k, v] of Object.entries(r.last && typeof r.last === 'object' ? r.last : {})) {
    const x = v as any;
    if (typeof x?.label === 'string' && typeof x?.at === 'number') { const to = cleanLast(x.to); last[k] = { label: x.label, at: x.at, ...(to ? { to } : null) }; }
  }
  return {
    lang: (LANGS as string[]).includes(r.lang) ? r.lang : DEFAULT.lang,
    aids,
    pace: (PACES as readonly number[]).includes(r.pace) ? r.pace : DEFAULT.pace,
    picked: r.picked === true,
    saved: Array.isArray(r.saved) ? r.saved.filter((k: unknown) => typeof k === 'string').slice(0, 200) : [],
    last,
  };
}

function load(): Promise<void> {
  if (!loading) {
    loading = AsyncStorage.getItem(KEY)
      .then((s) => {
        const disk = clean(s ? JSON.parse(s) : null);
        // Anything changed before the load finished wins over what was on disk.
        state = state === DEFAULT ? disk : { ...disk, ...state, saved: [...state.saved, ...disk.saved.filter((k) => !state.saved.includes(k))], last: { ...disk.last, ...state.last } };
      })
      .catch(() => {})
      .finally(() => { loaded = true; emit(); });
  }
  return loading;
}
function update(fn: (s: SourcesState) => SourcesState) { state = fn(state); emit(); save(); }

export function useSources() {
  useEffect(() => { load(); }, []);
  const s = useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => state, () => state);
  return { state: s, ready: loaded };
}
// Back to the app's own language is no choice of its own: the pages follow the app again when its language changes.
export const setLang = (lang: Lang, app?: Lang) => update((s) => ({ ...s, lang, picked: lang !== app }));
export const setPace = (pace: Pace) => update((s) => ({ ...s, pace }));
export const setLast = (where: string, label: string, to: LastTo) => update((s) => ({ ...s, last: { ...s.last, [where]: { label, at: Date.now(), to } } }));

// The copy on the phone at once, if any (marked fromCache so the reader can say so), refreshed behind it once while the
// app is open; else the network (src/offline/load.ts savedOrNetwork).
const refresh = oncePerRun();
async function kept<T>(key: string, path: string, map: (j: any) => T, isEmpty: (v: T) => boolean): Promise<{ value: T; fromCache: boolean }> {
  await load();
  const { value, fromSaved } = await savedOrNetwork(async () => {
    const value = map(await ask(path));
    if (isEmpty(value)) throw Object.assign(new Error('BaniDB returned nothing'), { status: 404 });
    AsyncStorage.setItem(copyKey(key), JSON.stringify(value)).catch(() => {});
    const { order, dropped } = touchKey(state.saved, key);
    update((s) => ({ ...s, saved: order }));
    if (dropped.length) AsyncStorage.multiRemove(dropped.map(copyKey)).catch(() => {});
    return value;
  }, async () => {
    const c = await AsyncStorage.getItem(copyKey(key));
    return c ? (JSON.parse(c) as T) : null;
  }, { refreshAfterMs: refresh(key) });
  return { value, fromCache: fromSaved };
}
export const isSaved = (s: SourcesState, key: string) => s.saved.includes(key);

// ---------- texts ----------
export type Unit = { verses: SourceVerse[]; previous: number | null; next: number | null; source: SourceId | null; writer?: string; fromCache: boolean };

export async function getPage(src: SourceId, n: number): Promise<Unit> {
  const r = await kept(`page:${src}:${n}`, `/angs/${n}/${src}`, pageOf, (v) => !v.verses.length);
  return { verses: r.value.verses, previous: r.value.nav.previous, next: r.value.nav.next, source: src, fromCache: r.fromCache };
}

// One shabad of N or R (or an Amrit Keertan shabad): previous / next only while they stay in the same source,
// which is checked when that shabad is opened.
export async function getShabad(id: number, src?: SourceId): Promise<Unit> {
  const r = await kept(`shabad:${id}`, `/shabads/${id}`, (j) => shabadPage(j, src), (v) => !v.verses.length);
  if (src && r.value.source && r.value.source !== src) throw Object.assign(new Error('Not in this source'), { status: 404 });
  return { verses: r.value.verses, previous: r.value.nav.previous, next: r.value.nav.next, source: r.value.source, writer: r.value.writer, fromCache: r.fromCache };
}

// A bani with every version's verses, kept once; the chosen version is picked on the phone.
export async function getBani(id: number) {
  const r = await kept(`bani:${id}`, `/banis/${id}`, (j) => ({
    items: (Array.isArray(j?.verses) ? j.verses : []).map((x: any) => ({
      header: x?.header, paragraph: x?.paragraph, existsSGPC: x?.existsSGPC, existsMedium: x?.existsMedium, existsTaksal: x?.existsTaksal, existsBuddhaDal: x?.existsBuddhaDal, verse: x?.verse,
    })),
    source: isSourceId(j?.baniInfo?.source?.sourceId) ? (j.baniInfo.source.sourceId as SourceId) : null,
    name: typeof j?.baniInfo?.unicode === 'string' ? j.baniInfo.unicode : '',
    translit: typeof j?.baniInfo?.en === 'string' ? j.baniInfo.en : '',
  }), (v) => !v.items.length);
  return { ...r.value, fromCache: r.fromCache, choices: lengthChoices(r.value.items) };
}
// The banis of this reader already on the phone.
export async function savedListedBanis(): Promise<Set<number>> {
  await load();
  return new Set(state.saved.map((k) => /^bani:(\d+)$/.exec(k)?.[1]).filter(Boolean).map(Number));
}
export const baniText = (items: any[], len: BaniLength) => baniVerses({ verses: items }, len);

export async function getBaniList() {
  const r = await kept('banis', '/banis', (j) => (Array.isArray(j) ? j : []), (v) => !v.length);
  return { list: r.value, folders: buildFolders(r.value), fromCache: r.fromCache };
}

export const getKeertanHeaders = () => kept('keertan', '/amritkeertan', keertanHeaders, (v) => !v.length);
export const getKeertanIndex = (header: number) => kept(`keertan:${header}`, `/amritkeertan/index/${header}`, keertanIndex, (v) => !v.length);
export async function getKeertanShabad(id: number): Promise<Unit> {
  // A new copy key: copies kept under keertan-shabad: may hold the wrong shabad (see keertanShabadPath).
  const r = await kept(`ak:${id}`, keertanShabadPath(id), (j) => shabadPage(j), (v) => !v.verses.length);
  return { verses: r.value.verses, previous: null, next: null, source: r.value.source, fromCache: r.fromCache };
}

export const getMaryadas = () => kept('rehats', '/rehats', maryadas, (v) => !v.length);
export const getChapters = (id: number) => kept(`rehat:${id}`, `/rehats/${id}`, chapters, (v) => !v.length);
export const getChapter = (id: number, ch: number) =>
  kept(`chapter:${id}:${ch}`, `/rehats/${id}/chapters/${ch}`, (j) => chapterText(j?.chapters?.[0]?.chapterContent), (v) => !v.length); // a new key: copies under rehat: have the headings run into the text

// Searches are never kept: they need BaniDB.
export async function search(q: string, src: SearchSource, page = 1) {
  return parseSearch(await ask(searchPath(q, src, page)), page);
}
