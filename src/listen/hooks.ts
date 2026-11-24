import { useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL, useContent } from '@/content';
import { linkItems, toItems } from './logic';

// ---- Kirtan library rows ----
// The Kirtan library list grows with the recorded collection, so it is not in /api/content: it comes from GET
// /api/kirtan (shown rows only, never a live feed: those are Radio stations). It is asked for again when the content
// version changes, kept on the phone for offline use, and until the first answer the bundled starter list
// (content.kirtan) is used. Shared by every screen through a tiny module store, as the calendar's events are.
const KIRTAN_KEY = 'sangat-saathi:listen:kirtan:v1';
let remote: unknown[] | null = null;
let fetchedFor: number | null = null;
let cacheRead: Promise<void> | null = null;
const listeners = new Set<(rows: unknown[] | null) => void>();
const setRemote = (rows: unknown[]) => { remote = rows; listeners.forEach((l) => l(rows)); };

function readCache() {
  cacheRead ??= AsyncStorage.getItem(KIRTAN_KEY)
    .then((raw) => { const v = raw ? JSON.parse(raw) : null; if (Array.isArray(v) && remote === null) setRemote(v); })
    .catch(() => {});
  return cacheRead;
}

async function fetchKirtan(version: number) {
  if (!API_URL || fetchedFor === version) return;
  fetchedFor = version;
  try {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 8000);
    const r = await fetch(`${API_URL}/api/kirtan?v=${version}`, { signal: ctl.signal }); // a new version is a new URL
    clearTimeout(timer);
    if (!r.ok) throw new Error(String(r.status));
    const rows = await r.json();
    if (!Array.isArray(rows)) throw new Error('not a list');
    setRemote(rows);
    AsyncStorage.setItem(KIRTAN_KEY, JSON.stringify(rows)).catch(() => {});
  } catch {
    fetchedFor = null; // try again on the next content refresh; keep what we have
  }
}

export function useKirtanRows(): unknown[] {
  const { content } = useContent();
  const [rows, setRows] = useState(remote);
  useEffect(() => {
    listeners.add(setRows);
    readCache().then(() => setRows(remote));
    return () => { listeners.delete(setRows); };
  }, []);
  useEffect(() => { readCache().then(() => fetchKirtan(content.version)); }, [content.version]);
  return rows ?? content.kirtan;
}

// Radio and kirtan from the admin's content, cleaned (rows without a valid http(s) URL are skipped).
export function useListenItems() {
  const { content } = useContent();
  const kirtanRows = useKirtanRows();
  const radio = useMemo(() => toItems('radio', content.radio), [content.radio]);
  const kirtan = useMemo(() => toItems('kirtan', kirtanRows), [kirtanRows]);
  // Rows set to open the official page: links, not audio (see linkItems).
  const radioLinks = useMemo(() => linkItems('radio', content.radio), [content.radio]);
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
