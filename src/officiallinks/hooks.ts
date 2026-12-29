import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL, useContent } from '@/content';
import { lazy, type Lazy } from '@/offline/lazy';
import { bundled, cleanRows, type LinkRow, type ListId } from './logic';

// GET /api/links/:list, asked again when the content version changes and kept on the phone for offline use. With no saved
// copy, and when the server has not answered within 2 seconds (or there is no server), the bundled starter list is used
// until it does, shown rows only. A 404 means the owner switched the list off on the server: the screen then shows nothing
// from it. Each starter list is a file of its own, loaded only then (H1): together they are 1 MB no other page uses.
const BUNDLED: Record<ListId, Lazy<unknown[]>> = {
  kirtan_links: lazy(() => import('@/data/seed/kirtan_links.json')),
  katha_links: lazy(() => import('@/data/seed/katha_links.json')),
  videos_links: lazy(() => import('@/data/seed/videos_links.json')),
  speeches_links: lazy(() => import('@/data/seed/speeches_links.json')),
  dhadi_links: lazy(() => import('@/data/seed/dhadi_links.json')),
  paath_links: lazy(() => import('@/data/seed/paath_links.json')),
  history_links: lazy(() => import('@/data/seed/history_links.json')),
  amritvela_links: lazy(() => import('@/data/seed/amritvela_links.json')),
  rakhya_links: lazy(() => import('@/data/seed/rakhya_links.json')),
  // Without our own recordings, which only the server can offer: their address on the live server must not stand in the app (phone-build.yml checks).
  meditative_links: lazy(() => import('@/data/seed/meditative_app.json')),
};
const BUNDLED_AFTER_MS = 2000;
const KEY = (list: ListId) => `sangat-saathi:links:${list}:v1`;
// 'loading': nothing to show yet. 'failed': neither the server nor the starter list could be had.
export type LinksState = 'loading' | 'bundled' | 'saved' | 'ready' | 'off' | 'failed';

const cache = new Map<ListId, { rows: LinkRow[]; state: LinksState; fetchedFor: number | null }>();

const NOTHING: { rows: LinkRow[]; state: LinksState; fetchedFor: number | null } = { rows: [], state: 'loading', fetchedFor: null };

export function useOfficialLinks(list: ListId): { rows: LinkRow[]; state: LinksState } {
  const { content } = useContent();
  const first = cache.get(list) ?? NOTHING;
  const [view, setView] = useState(first);
  useEffect(() => {
    let live = true;
    const put = (v: typeof first) => { cache.set(list, v); if (live) setView(v); };
    // The starter list, only while there is nothing better: an answer that comes meanwhile wins.
    const showBundled = async () => {
      const nothing = () => !cache.has(list) || cache.get(list)!.state === 'failed';
      if (!nothing()) { if (live) setView(cache.get(list)!); return; } // another part of the page has it already
      const rows = await BUNDLED[list].get().catch(() => null);
      if (nothing()) put(rows ? { rows: bundled(rows), state: 'bundled', fetchedFor: null } : { rows: [], state: 'failed', fetchedFor: null });
      else if (live) setView(cache.get(list)!);
    };
    (async () => {
      const had = cache.get(list);
      if (had) { if (live) setView(had); } else {
        const raw = await AsyncStorage.getItem(KEY(list)).catch(() => null);
        if (raw) { try { put({ rows: cleanRows(JSON.parse(raw), API_URL), state: 'saved', fetchedFor: null }); } catch { /* a bad copy is ignored */ } }
      }
      const now = cache.get(list) ?? first;
      if (!API_URL) { await showBundled(); return; }
      if (now.fetchedFor === content.version) return;
      const slow = setTimeout(showBundled, BUNDLED_AFTER_MS);
      try {
        const ctl = new AbortController();
        const timer = setTimeout(() => ctl.abort(), 10000);
        const r = await fetch(`${API_URL}/api/links/${list}?v=${content.version}`, { signal: ctl.signal });
        clearTimeout(timer);
        if (r.status === 404) { put({ rows: [], state: 'off', fetchedFor: content.version }); AsyncStorage.removeItem(KEY(list)).catch(() => {}); return; }
        if (!r.ok) throw new Error(String(r.status));
        const body = await r.json();
        put({ rows: cleanRows(body, API_URL), state: 'ready', fetchedFor: content.version });
        AsyncStorage.setItem(KEY(list), JSON.stringify(body)).catch(() => {});
      } catch { await showBundled(); /* or keep the saved rows; the server is asked again on the next content version */ } finally { clearTimeout(slow); }
    })();
    return () => { live = false; };
  }, [list, content.version]);
  return { rows: view.rows, state: view.state };
}
