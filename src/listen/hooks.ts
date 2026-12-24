import { useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL, useContent } from '@/content';
import { linkItems, toItems } from './logic';
import { useAnswering } from './useUnavailable';

// ---- Kirtan library and Radio stations rows ----
// Neither list is in /api/content, which must stay small: the Kirtan library grows with the recorded collection and
// comes from GET /api/kirtan (shown rows only, never a live feed: those are Radio stations); Radio stations, with each
// station's official stream or embed player address, come from GET /api/radio. Each is asked for again when the
// content version changes, kept on the phone for offline use, and until the first answer the bundled starter list
// (content.kirtan, content.radio) is used. Shared by every screen through a tiny module store, as the calendar's events are.
function remoteList(path: string, key: string) {
  let remote: unknown[] | null = null;
  let fetchedFor: number | null = null;
  let cacheRead: Promise<void> | null = null;
  const listeners = new Set<(rows: unknown[] | null) => void>();
  const setRemote = (rows: unknown[]) => { remote = rows; listeners.forEach((l) => l(rows)); };
  const readCache = () => {
    cacheRead ??= AsyncStorage.getItem(key)
      .then((raw) => { const v = raw ? JSON.parse(raw) : null; if (Array.isArray(v) && remote === null) setRemote(v); })
      .catch(() => {});
    return cacheRead;
  };
  const fetchRows = async (version: number) => {
    if (!API_URL || fetchedFor === version) return;
    fetchedFor = version;
    try {
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), 8000);
      const r = await fetch(`${API_URL}${path}?v=${version}`, { signal: ctl.signal }); // a new version is a new URL
      clearTimeout(timer);
      if (!r.ok) throw new Error(String(r.status));
      const rows = await r.json();
      if (!Array.isArray(rows)) throw new Error('not a list');
      setRemote(rows);
      AsyncStorage.setItem(key, JSON.stringify(rows)).catch(() => {});
    } catch {
      fetchedFor = null; // try again on the next content refresh; keep what we have
    }
  };
  return function useRows(bundled: unknown[], version: number): unknown[] {
    const [rows, setRows] = useState(remote);
    useEffect(() => {
      listeners.add(setRows);
      readCache().then(() => setRows(remote));
      return () => { listeners.delete(setRows); };
    }, []);
    useEffect(() => { readCache().then(() => fetchRows(version)); }, [version]);
    return rows ?? bundled;
  };
}
const useKirtanList = remoteList('/api/kirtan', 'sangat-saathi:listen:kirtan:v1');
const useRadioList = remoteList('/api/radio', 'sangat-saathi:listen:radio:v1');

export function useKirtanRows(): unknown[] {
  const { content } = useContent();
  return useKirtanList(content.kirtan, content.version);
}
// Radio stations (the Radio screen and Listen > Radio).
export function useRadioRows(): unknown[] {
  const { content } = useContent();
  return useRadioList(content.radio, content.version);
}

// Radio and kirtan from the admin's content, cleaned (rows without a valid http(s) URL are skipped).
// answering: without the stations that do not answer now (the Listen tab); keep: the one open on the screen stays.
export function useListenItems(answering = false, keep = '') {
  const { content } = useContent();
  const kirtanRows = useKirtanRows();
  const allStations = useRadioRows();
  const some = useAnswering(allStations, keep);
  const radioRows = answering ? some : allStations;
  const radio = useMemo(() => toItems('radio', radioRows), [radioRows]);
  const kirtan = useMemo(() => toItems('kirtan', kirtanRows), [kirtanRows]);
  // Rows set to open the official page: links, not audio (see linkItems).
  const radioLinks = useMemo(() => linkItems('radio', radioRows), [radioRows]);
  const kirtanLinks = useMemo(() => linkItems('kirtan', kirtanRows), [kirtanRows]);
  return { radio, kirtan, radioLinks, kirtanLinks, all: useMemo(() => [...radio, ...kirtan], [radio, kirtan]) };
}

// Re-renders every second while `active` (sleep timer countdown).
export function useNow(active: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [active]);
  return now;
}
