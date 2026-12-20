// Saved pages: which pages the server has saved (GET /api/saved-pages), and one saved page (GET /api/saved-pages/page).
//  - The list is asked for once at start-up (loadSavedPages, from app/_layout.tsx) and again every 30 minutes and when
//    asked; it is kept on the device so links decide the same way offline. savedHas(url) answers at once from it.
//  - A page that was opened is kept on the device (the last 12), so it opens again without the internet.
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '@/content';
import { cleanKeys, cleanPage, savedKey, type SavedPage } from './logic';
import { setSavedCopyCheck } from '@/links/useWebDead';

const LIST_KEY = 'sangat.savedPages.keys.v1';
const PAGE_PREFIX = 'sangat.savedPages.page.v1:';
const RECENT_KEY = 'sangat.savedPages.recent.v1';
const KEEP_PAGES = 12;
const REFRESH_MS = 30 * 60 * 1000;
const TIMEOUT_MS = 25000;

let keys = new Set<string>();
const memory = new Map<string, SavedPage>(); // pages opened in this session
let loadedAt = 0; // when the server's list last arrived
let tried = false; // the list has been asked for once (answered or not): links may decide now
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();
const notify = () => { for (const l of listeners) l(); };
let version = 0;
// Pages the server said are not saved, and when: a list answer fetched before that (one already on its way) does not
// bring them back.
const forgotten = new Map<string, number>();
function setKeys(next: string[], fetchedAt = Infinity) {
  if (forgotten.size) next = next.filter((k) => !(forgotten.has(k) && forgotten.get(k)! >= fetchedAt));
  const s = new Set(next);
  if (s.size === keys.size && next.every((k) => keys.has(k))) return;
  keys = s; version++; notify();
}
function markTried() { if (!tried) { tried = true; version++; notify(); } }
// The server says this page has no saved copy (or saved pages are off): it leaves the list at once.
export function forgetSaved(url: string) {
  const k = savedKey(url);
  if (!k) return;
  forgotten.set(k, Date.now());
  memory.delete(k);
  dropKept(k);
  if (!keys.has(k)) return;
  const next = [...keys].filter((x) => x !== k);
  setKeys(next);
  AsyncStorage.setItem(LIST_KEY, JSON.stringify({ keys: next })).catch(() => {});
}

// True when the page at this address has a saved copy (the list as last read; false before it is read).
export const savedHas = (url: string) => { const k = savedKey(url); return !!k && keys.has(k); };
// The website's lists leave out links they cannot show, except pages with a saved copy (src/links/useWebDead.ts).
setSavedCopyCheck(savedHas);
// True when at least one page of this site (bare host, such as 'sikh-history.com') has a saved copy.
export const anySaved = (site: string) => { const pre = `https://${site}/`; for (const k of keys) if (k.startsWith(pre)) return true; return false; };

export function loadSavedPages(force = false): Promise<void> {
  if (loading) return loading;
  if (!force && loadedAt && Date.now() - loadedAt < REFRESH_MS) return Promise.resolve();
  const run = async () => {
    // The kept list first, so links decide at once (and offline); then the server's.
    if (!loadedAt) {
      try { const kept = await AsyncStorage.getItem(LIST_KEY); if (kept) setKeys(cleanKeys(JSON.parse(kept))); } catch { /* none kept */ }
    }
    if (!API_URL) { loadedAt = Date.now(); return; }
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS);
    const asked = Date.now();
    try {
      const r = await fetch(`${API_URL}/api/saved-pages`, { signal: ctl.signal });
      // A server without saved pages (turned off, or an older one) answers 404: it has none, the kept list goes too.
      if (r.status === 404) { setKeys([]); memory.clear(); await AsyncStorage.removeItem(LIST_KEY).catch(() => {}); }
      else if (r.ok) {
        const list = cleanKeys(await r.json());
        setKeys(list, asked);
        await AsyncStorage.setItem(LIST_KEY, JSON.stringify({ keys: [...keys] })).catch(() => {});
      }
      loadedAt = Date.now();
    } catch { /* offline: the kept list stays, asked again next time */ } finally { clearTimeout(timer); }
  };
  loading = run().finally(() => { loading = null; markTried(); });
  return loading;
}

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
// { ready, has }: has(url) is savedHas; components using it draw again when the list changes.
export function useSavedPages(): { ready: boolean; has: (url: string) => boolean } {
  const v = useSyncExternalStore(subscribe, () => version, () => version);
  useEffect(() => { loadSavedPages().catch(() => {}); }, []);
  const has = useCallback((url: string) => savedHas(url), [v]); // eslint-disable-line react-hooks/exhaustive-deps
  return { ready: tried || keys.size > 0, has };
}

// ---------- one page ----------
async function keptPage(key: string): Promise<SavedPage | null> {
  try { const s = await AsyncStorage.getItem(PAGE_PREFIX + key); return s ? cleanPage(JSON.parse(s), key) : null; } catch { return null; }
}
// One at a time, so two pages opened in quick succession never overwrite each other's place in the recent list, and a
// page the server took away is removed after any keeping of it that was already waiting.
let keeping: Promise<void> = Promise.resolve();
function keepPage(p: SavedPage): Promise<void> {
  keeping = keeping.then(() => keepPageNow(p)).catch(() => {});
  return keeping;
}
function dropKept(key: string): Promise<void> {
  keeping = keeping.then(async () => {
    await AsyncStorage.removeItem(PAGE_PREFIX + key).catch(() => {});
    let recent: unknown = [];
    try { recent = JSON.parse((await AsyncStorage.getItem(RECENT_KEY)) || '[]'); } catch { recent = []; }
    if (Array.isArray(recent) && recent.includes(key)) await AsyncStorage.setItem(RECENT_KEY, JSON.stringify(recent.filter((k) => k !== key))).catch(() => {});
  }).catch(() => {});
  return keeping;
}
async function keepPageNow(p: SavedPage) {
  let recent: string[] = [];
  try { recent = JSON.parse((await AsyncStorage.getItem(RECENT_KEY)) || '[]'); } catch { recent = []; }
  if (!Array.isArray(recent)) recent = [];
  recent = [p.key, ...recent.filter((k) => typeof k === 'string' && k !== p.key)];
  const drop = recent.slice(KEEP_PAGES);
  recent = recent.slice(0, KEEP_PAGES);
  await AsyncStorage.multiRemove(drop.map((k) => PAGE_PREFIX + k)).catch(() => {});
  const text = JSON.stringify(p);
  for (let tries = 0; tries < 3; tries++) {
    try { await AsyncStorage.setItem(PAGE_PREFIX + p.key, text); break; } catch {
      // The device's storage is full: the oldest kept pages go first, and it is tried again.
      const old = recent.splice(Math.max(1, recent.length - 4));
      await AsyncStorage.multiRemove(old.map((k) => PAGE_PREFIX + k)).catch(() => {});
      if (tries === 2) { recent = recent.filter((k) => k !== p.key); }
    }
  }
  await AsyncStorage.setItem(RECENT_KEY, JSON.stringify(recent)).catch(() => {});
}

export type PageView = { state: 'loading' } | { state: 'ready'; page: SavedPage } | { state: 'failed'; why: 'notSaved' | 'offline' | 'failed' | 'noServer' };

export function useSavedPage(url: string): { view: PageView; retry: () => void } {
  const key = savedKey(url);
  const [tries, setTries] = useState(0);
  const [view, setView] = useState<PageView>(() => (memory.has(key) ? { state: 'ready', page: memory.get(key)! } : { state: 'loading' }));
  useEffect(() => {
    let live = true;
    if (!key) { setView({ state: 'failed', why: 'notSaved' }); return; }
    const had = memory.get(key);
    if (had && tries === 0) { setView({ state: 'ready', page: had }); return; }
    setView({ state: 'loading' });
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS);
    (async () => {
      const kept = await keptPage(key);
      if (!API_URL) {
        if (!live) return;
        setView(kept ? { state: 'ready', page: kept } : { state: 'failed', why: 'noServer' });
        return;
      }
      try {
        const r = await fetch(`${API_URL}/api/saved-pages/page?url=${encodeURIComponent(key)}`, { signal: ctl.signal, ...(tries ? { cache: 'no-store' as RequestCache } : {}) });
        if (!live) return;
        if (r.status === 404) {
          const b = (await r.json().catch(() => null)) as { reason?: string } | null;
          if (!live) return;
          // Not saved, or saved pages turned off (the server says so): a copy kept on the device is not shown either,
          // and the page leaves the list, so its links work as before.
          if (b && (b.reason === 'not-saved' || b.reason === 'off')) {
            forgetSaved(key);
            if (live) setView({ state: 'failed', why: 'notSaved' });
            return;
          }
          setView(kept ? { state: 'ready', page: kept } : { state: 'failed', why: 'failed' });
          return;
        }
        if (!r.ok) { setView(kept ? { state: 'ready', page: kept } : { state: 'failed', why: 'failed' }); return; }
        const p = cleanPage(await r.json(), key);
        if (!live) return;
        if (!p) { setView(kept ? { state: 'ready', page: kept } : { state: 'failed', why: 'failed' }); return; }
        memory.set(key, p);
        if (memory.size > 30) memory.delete(memory.keys().next().value as string);
        setView({ state: 'ready', page: p });
        keepPage(p).catch(() => {});
      } catch {
        if (!live) return;
        const offline = typeof navigator !== 'undefined' && (navigator as { onLine?: boolean }).onLine === false;
        setView(kept ? { state: 'ready', page: kept } : { state: 'failed', why: offline ? 'offline' : 'failed' });
      } finally { clearTimeout(timer); }
    })();
    return () => { live = false; ctl.abort(); clearTimeout(timer); };
  }, [key, tries]);
  const retry = useCallback(() => { memory.delete(key); setTries((n) => n + 1); }, [key]);
  return { view, retry };
}
