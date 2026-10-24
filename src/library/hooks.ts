// Library data from the backend, one small request at a time: headings, then a heading's artists, then an artist's
// albums, then tracks 50 at a time. Answers are kept in memory for this session, so going back costs no data.
import { useCallback, useEffect, useRef, useState } from 'react';
import { API_URL } from '@/content';
import {
  MIN_SEARCH, PAGE_SIZE, appendPage, hasMore, parseAlbums, parseArtists, parseBaniTracks, parseHeadings, parseTracks, tracksQuery,
  type LibraryAlbum, type LibraryArtist, type LibraryHeading, type LibraryTrack,
} from './logic';
import { parseWords, type WordTimings } from './wordsync';

const TIMEOUT_MS = 12000;

// loading: first answer pending. offline: no connection (or no server in this build). error: the server answered badly.
export type Load = 'loading' | 'ready' | 'offline' | 'error';

class HttpError extends Error { constructor(public status: number) { super(String(status)); } }

async function getJson(path: string): Promise<unknown> {
  if (!API_URL) throw new TypeError('no server');
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS);
  try {
    const r = await fetch(`${API_URL}/api/library/${path}`, { signal: ctl.signal });
    if (!r.ok) throw new HttpError(r.status);
    return await r.json();
  } finally {
    clearTimeout(timer);
  }
}
// fetch rejects with a TypeError (or an abort) when there is no connection; an HttpError means the server answered.
const loadOf = (e: unknown): Load => (e instanceof HttpError ? 'error' : 'offline');

const cache = new Map<string, unknown>();

// One cached GET. `path` null means "nothing to load yet".
function useGet<T>(path: string | null, parse: (raw: unknown) => T, empty: T) {
  const [data, setData] = useState<T>(() => (path && cache.has(path) ? parse(cache.get(path)) : empty));
  const [load, setLoad] = useState<Load>(() => (path && cache.has(path) ? 'ready' : 'loading'));
  const current = useRef(path);
  const reload = useCallback(async () => {
    if (!path) return;
    current.current = path;
    if (!cache.has(path)) setLoad('loading');
    try {
      const raw = await getJson(path);
      cache.set(path, raw);
      if (current.current === path) { setData(parse(raw)); setLoad('ready'); }
    } catch (e) {
      if (current.current === path) setLoad(cache.has(path) ? 'ready' : loadOf(e));
    }
  }, [path]); // parse is a module-level function at every call site
  useEffect(() => {
    current.current = path;
    if (path && cache.has(path)) { setData(parse(cache.get(path))); setLoad('ready'); } else { setData(empty); reload(); }
  }, [path, reload]);
  return { data, load, reload };
}

const parseAlbumPage = (raw: unknown) => ({ artist: String((raw as any)?.artist ?? ''), albums: parseAlbums(raw) });
const NO_HEADINGS: LibraryHeading[] = [];
const NO_ARTISTS: LibraryArtist[] = [];
const NO_ALBUMS = { artist: '', albums: [] as LibraryAlbum[] };

export const useHeadings = () => useGet('headings', parseHeadings, NO_HEADINGS);
export const useArtists = (heading: string) => useGet(`artists?heading=${encodeURIComponent(heading)}`, parseArtists, NO_ARTISTS);
export const useAlbums = (artist: string, heading: string) =>
  useGet(artist ? `albums?artist=${encodeURIComponent(artist)}${heading ? `&heading=${encodeURIComponent(heading)}` : ''}` : null, parseAlbumPage, NO_ALBUMS);

// Tracks, one page of 50 at a time: loadMore() fetches the next page (call it from onEndReached).
// A search waits 300 ms after typing stops. Older answers are ignored when the filters change.
export function useTracks(p: { heading?: string; artist?: string; album?: string | null; q?: string }, enabled = true) {
  const base = tracksQuery({ ...p, offset: 0 }).replace(/&?offset=0&limit=\d+$/, '');
  const [tracks, setTracks] = useState<LibraryTrack[]>([]);
  const [total, setTotal] = useState(0);
  const [load, setLoad] = useState<Load>('loading');
  const [more, setMore] = useState<'idle' | 'loading' | 'error'>('idle');
  const key = useRef('');
  const shown = useRef<LibraryTrack[]>([]);

  const fetchPage = useCallback(async (k: string, offset: number) => {
    const path = `tracks?${tracksQuery({ ...p, offset, limit: PAGE_SIZE })}`;
    const raw = cache.has(path) ? cache.get(path) : await getJson(path);
    cache.set(path, raw);
    const page = parseTracks(raw);
    if (key.current !== k) return;
    shown.current = offset ? appendPage(shown.current, page) : page.tracks;
    setTracks(shown.current);
    setTotal(page.total);
  }, [base]); // p is described entirely by base

  const reload = useCallback(() => {
    const k = `${base}#${Date.now()}`;
    key.current = k; shown.current = [];
    setTracks([]); setTotal(0); setMore('idle'); setLoad('loading');
    fetchPage(k, 0).then(() => { if (key.current === k) setLoad('ready'); }, (e) => { if (key.current === k) setLoad(loadOf(e)); });
  }, [base, fetchPage]);

  useEffect(() => {
    if (!enabled) { key.current = ''; setTracks([]); setTotal(0); setLoad('ready'); return; }
    const timer = setTimeout(reload, p.q ? 300 : 0);
    return () => clearTimeout(timer);
  }, [enabled, reload, p.q]);

  const loadMore = useCallback(() => {
    if (load !== 'ready' || more === 'loading' || !hasMore(shown.current.length, total)) return;
    const k = key.current;
    setMore('loading');
    fetchPage(k, shown.current.length).then(() => { if (key.current === k) setMore('idle'); }, () => { if (key.current === k) setMore('error'); });
  }, [load, more, total, fetchPage]);

  return { tracks, total, load, more, loadMore, reload, canLoadMore: load === 'ready' && hasMore(tracks.length, total) };
}

export const searchReady = (q: string) => q.trim().length >= MIN_SEARCH;

// Tracks with word timings for a BaniDB bani (the reader's audio bar). null asks for nothing (library off, not a bani).
const NO_TRACKS: LibraryTrack[] = [];
export const useBaniTracks = (baniId: number | null) =>
  useGet(baniId ? `bani/${baniId}/tracks` : null, parseBaniTracks, NO_TRACKS);

// Word timings for the track that is playing (null: none). A 404 (no timings, or hidden in the dashboard) is kept for
// the session; no connection is not, so the next play asks again. Either way the player just shows no text.
const wordsCache = new Map<string, WordTimings | null>();
export function useWords(id: string | null): WordTimings | null {
  const [tm, setTm] = useState<WordTimings | null>(() => (id && wordsCache.get(id)) || null);
  useEffect(() => {
    if (!id) { setTm(null); return; }
    if (wordsCache.has(id)) { setTm(wordsCache.get(id) ?? null); return; }
    let live = true;
    setTm(null);
    getJson(`track/${encodeURIComponent(id)}/words`).then(
      (raw) => { const v = parseWords(raw, id); wordsCache.set(id, v); if (live) setTm(v); },
      (e) => { if (e instanceof HttpError && e.status === 404) wordsCache.set(id, null); },
    );
    return () => { live = false; };
  }, [id]);
  return tm;
}
