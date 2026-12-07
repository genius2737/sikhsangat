import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL, useContent } from '@/content';
import kirtanLinks from '@/data/seed/kirtan_links.json';
import kathaLinks from '@/data/seed/katha_links.json';
import videosLinks from '@/data/seed/videos_links.json';
import speechesLinks from '@/data/seed/speeches_links.json';
import dhadiLinks from '@/data/seed/dhadi_links.json';
import paathLinks from '@/data/seed/paath_links.json';
import historyLinks from '@/data/seed/history_links.json';
import amritvelaLinks from '@/data/seed/amritvela_links.json';
import { bundled, cleanRows, type LinkRow, type ListId } from './logic';

// GET /api/links/:list, asked again when the content version changes and kept on the phone for offline use. Until the
// first answer (and in a build with no server) the bundled starter list is used, shown rows only. A 404 means the
// owner switched the list off on the server: the screen then shows nothing from it.
const BUNDLED: Record<ListId, unknown[]> = {
  kirtan_links: kirtanLinks, katha_links: kathaLinks, videos_links: videosLinks, speeches_links: speechesLinks, dhadi_links: dhadiLinks,
  paath_links: paathLinks, history_links: historyLinks, amritvela_links: amritvelaLinks,
};
const KEY = (list: ListId) => `sangat-saathi:links:${list}:v1`;
export type LinksState = 'bundled' | 'saved' | 'ready' | 'off';

const cache = new Map<ListId, { rows: LinkRow[]; state: LinksState; fetchedFor: number | null }>();

export function useOfficialLinks(list: ListId): { rows: LinkRow[]; state: LinksState } {
  const { content } = useContent();
  const first = cache.get(list) ?? { rows: bundled(BUNDLED[list]), state: 'bundled' as LinksState, fetchedFor: null };
  const [view, setView] = useState(first);
  useEffect(() => {
    let live = true;
    const put = (v: typeof first) => { cache.set(list, v); if (live) setView(v); };
    (async () => {
      const had = cache.get(list);
      if (!had) {
        const raw = await AsyncStorage.getItem(KEY(list)).catch(() => null);
        if (raw) { try { put({ rows: cleanRows(JSON.parse(raw)), state: 'saved', fetchedFor: null }); } catch { /* a bad copy is ignored */ } }
      }
      const now = cache.get(list) ?? first;
      if (!API_URL || now.fetchedFor === content.version) return;
      try {
        const ctl = new AbortController();
        const timer = setTimeout(() => ctl.abort(), 10000);
        const r = await fetch(`${API_URL}/api/links/${list}?v=${content.version}`, { signal: ctl.signal });
        clearTimeout(timer);
        if (r.status === 404) { put({ rows: [], state: 'off', fetchedFor: content.version }); AsyncStorage.removeItem(KEY(list)).catch(() => {}); return; }
        if (!r.ok) throw new Error(String(r.status));
        const body = await r.json();
        put({ rows: cleanRows(body), state: 'ready', fetchedFor: content.version });
        AsyncStorage.setItem(KEY(list), JSON.stringify(body)).catch(() => {});
      } catch { /* keep the saved or bundled rows; try again on the next content version */ }
    })();
    return () => { live = false; };
  }, [list, content.version]);
  return { rows: view.rows, state: view.state };
}
