// Library data from the backend, one small request at a time: headings, then a heading's artists, then an artist's
// albums, then tracks 50 at a time. Answers are kept in memory for this session, so going back costs no data.
import { useCallback, useEffect, useRef, useState } from 'react';
import { API_URL } from '@/content';
import {
  MIN_SEARCH, PAGE_SIZE, appendPage, hasMore, loadingFor, parseAlbums, parseArtists, parseBaniTracks, parseHeadings, parseLibraryBanis, parseTracks, tracksQuery,
  type LibraryAlbum, type LibraryArtist, type LibraryHeading, type LibraryTrack,
} from './logic';
import { parseWords, type WordTimings } from './wordsync';
import { parseKirtanLines, type KirtanTimings } from './kirtansync';
import { aidsFromShabad, aidsOfAng, lineKey, shabadsOf, type LineAids } from './kirtanText';
import { angUrl, angsAhead, keepRecent } from './rowsLogic';
import { keepCopy } from './copies';
import { fetchJson } from '@/api/banidb';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { HttpError, getJson, linesPath, pitchPath, singWordsPath, wordsPath } from './api';
import { parseSingPhrases, type SingPhrases } from '../sing/words.ts';
import { parseTune, type Tune } from './singGuide';
import { dropSavedLines, dropSavedWords, keepLines, keepWords, readSavedLines, readSavedWords } from './offline';

// loading: first answer pending. offline: no connection (or no server in this build). error: the server answered badly.
export type Load = 'loading' | 'ready' | 'offline' | 'error';

// An HttpError means the server answered; anything else means no connection.
const loadOf = (e: unknown): Load => (e instanceof HttpError ? 'error' : 'offline');

const cache = new Map<string, unknown>();

// What the owner changed in the dashboard (GET /api/kirtan-removed): recordings removed, and the ragi names of moved or
// merged ones, so something saved under an old name shows the new one. The last answer is kept for offline.
const REMOVED_KEY = 'sangat-saathi:library:removed:v1';
// removedLists: the Kirtan library's own list rows that were removed (their row ids).
// ready: the kept answer has been read and the server asked (answered or not), so `removed` can be trusted.
export type RecordingChanges = { removed: ReadonlySet<string>; removedLists: ReadonlySet<string>; ready: boolean; ragi: (trackId: string, saved?: string) => string | undefined };
export function useRecordingChanges(): RecordingChanges {
  const [state, setState] = useState<{ ids: ReadonlySet<string>; lists: ReadonlySet<string>; names: Record<string, unknown> }>({ ids: new Set(), lists: new Set(), names: {} });
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let live = true;
    const show = (raw: unknown) => {
      const { ids, lists, names } = (raw || {}) as { ids?: unknown; lists?: unknown; names?: unknown };
      const strings = (v: unknown) => new Set(Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);
      if (live && Array.isArray(ids)) setState({ ids: strings(ids), lists: strings(lists), names: names && typeof names === 'object' ? (names as Record<string, unknown>) : {} });
    };
    (async () => {
      try { show(JSON.parse((await AsyncStorage.getItem(REMOVED_KEY)) || 'null')); } catch { /* nothing kept yet */ }
      if (!API_URL) { if (live) setReady(true); return; }
      try {
        const ctl = new AbortController();
        const timer = setTimeout(() => ctl.abort(), 8000);
        const r = await fetch(`${API_URL}/api/kirtan-removed`, { signal: ctl.signal });
        clearTimeout(timer);
        if (r.ok) {
          const raw = await r.json();
          show(raw);
          await AsyncStorage.setItem(REMOVED_KEY, JSON.stringify(raw));
        }
      } catch { /* offline: the kept answer stands */ }
      if (live) setReady(true);
    })();
    return () => { live = false; };
  }, []);
  return { removed: state.ids, removedLists: state.lists, ready, ragi: (id, saved) => { const n = state.names[id]; return typeof n === 'string' ? n : saved; } };
}
// One cached GET. `path` null means "nothing to load yet".
function useGet<T>(path: string | null, parse: (raw: unknown) => T, empty: T) {
  const [data, setData] = useState<T>(() => (path && cache.has(path) ? parse(cache.get(path)) : empty));
  const [load, setLoad] = useState<Load>(() => loadingFor(path, !!path && cache.has(path)));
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
    if (path && cache.has(path)) { setData(parse(cache.get(path))); setLoad('ready'); } else { setData(empty); setLoad(loadingFor(path, false)); reload(); }
  }, [path, reload]);
  return { data, load, reload };
}

const field = (raw: unknown, k: 'artist' | 'gurmukhi') => { const v = (raw as Record<string, unknown> | null | undefined)?.[k]; return typeof v === 'string' ? v.trim() : ''; };
const parseAlbumPage = (raw: unknown) => ({ artist: field(raw, 'artist'), gurmukhi: field(raw, 'gurmukhi'), albums: parseAlbums(raw) });
const NO_HEADINGS: LibraryHeading[] = [];
const NO_ARTISTS: LibraryArtist[] = [];
const NO_ALBUMS = { artist: '', gurmukhi: '', albums: [] as LibraryAlbum[] };

export const useHeadings = (wanted = true) => useGet(wanted ? 'headings' : null, parseHeadings, NO_HEADINGS);
const NO_BANIS: Record<number, LibraryTrack[]> = {};
const ourBanis = (raw: unknown) => parseLibraryBanis(raw, API_URL);
export const useLibraryBanis = (enabled: boolean) => useGet(enabled ? 'banis' : null, ourBanis, NO_BANIS);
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
  const [answered, setAnswered] = useState<string | null>(null); // the filters the server has answered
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
    fetchPage(k, 0).then(() => { if (key.current === k) { setLoad('ready'); setAnswered(base); } }, (e) => { if (key.current === k) setLoad(loadOf(e)); });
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

  // The tracks after `offset`, for the player: its list goes on past what is loaded on the screen (src/listen/queue.ts).
  const tracksAt = useCallback(async (offset: number) => {
    const page = parseTracks(await getJson(`tracks?${tracksQuery({ ...p, offset, limit: PAGE_SIZE })}`));
    return { items: page.tracks, count: page.tracks.length, total: page.total };
  }, [base]); // p is described entirely by base

  return { tracks, total, tracksAt, answered: answered === base, load, more, loadMore, reload, canLoadMore: load === 'ready' && hasMore(tracks.length, total) };
}

export const searchReady = (q: string) => q.trim().length >= MIN_SEARCH;

// Tracks with word timings for a BaniDB bani (the reader's audio bar). null asks for nothing (library off, not a bani).
const NO_TRACKS: LibraryTrack[] = [];
const ourBaniTracks = (raw: unknown) => parseBaniTracks(raw, API_URL);
export const useBaniTracks = (baniId: number | null) =>
  useGet(baniId ? `bani/${baniId}/tracks` : null, ourBaniTracks, NO_TRACKS);

// Word timings for the track that is playing (null: none). A track saved for offline has its own copy, shown at once and
// kept whenever the server can't be reached (no internet); the server's answer, when it comes, wins. "None" (no timings,
// or hidden in the dashboard) is kept for the session and removes the saved copy; no connection is not kept, so the
// next play asks again. Either way the player just shows no text.
const noTimings = (raw: unknown) => (raw as { none?: unknown } | null)?.none === true; // the server's plain answer: this track has none
const wordsCache = new Map<string, WordTimings | null>();
export const useWords = (id: string | null): WordTimings | null => useWordsState(id).tm;
// The same, plus whether the server said there are none (a 404): true only after it answered, never while it loads.
export function useWordsState(id: string | null): { tm: WordTimings | null; none: boolean } {
  const [tm, setTm] = useState<WordTimings | null>(() => (id && wordsCache.get(id)) || null);
  const [none, setNone] = useState(() => !!id && wordsCache.get(id) === null);
  useEffect(() => {
    if (!id) { setTm(null); setNone(false); return; }
    if (wordsCache.has(id)) { const v = wordsCache.get(id) ?? null; setTm(v); setNone(v === null); return; }
    let live = true, fresh = false;
    setTm(null); setNone(false);
    readSavedWords(id).then((v) => { if (live && !fresh && v) setTm(v); });
    getJson(wordsPath(id)).then(
      (raw) => {
        const v = parseWords(raw, id);
        fresh = true; wordsCache.set(id, v);
        if (live) { setTm(v); setNone(v === null); }
        if (v) keepWords(id, raw); else if (noTimings(raw)) dropSavedWords(id);
      },
      (e) => {
        if (!(e instanceof HttpError && e.status === 404)) return;
        fresh = true; wordsCache.set(id, null);
        if (live) { setTm(null); setNone(true); }
        dropSavedWords(id);
      },
    );
    return () => { live = false; };
  }, [id]);
  return { tm, none };
}

// Kirtan line timings for the track that is playing (null: none, which is most tracks). Kept for the session; "none"
// (no file, not graded A or B, or hidden in the dashboard) is kept too, so the next play does not ask again. No
// connection is not kept. Either way the player simply shows no lines. A recording saved for offline has its own copy,
// as with the words above.
const linesCache = new Map<string, KirtanTimings | null>();
export function useKirtanLines(id: string | null): KirtanTimings | null {
  return useKirtanLinesState(id).tm;
}
// The same, with where the asking stands (the Sing screen says "no lines" or "no connection" instead of waiting).
export type LinesState = 'loading' | 'ready' | 'none' | 'failed';
export function useKirtanLinesState(id: string | null): { tm: KirtanTimings | null; state: LinesState; retry: () => void } {
  const first = (): { tm: KirtanTimings | null; state: LinesState } => {
    if (!id) return { tm: null, state: 'none' };
    if (!linesCache.has(id)) return { tm: null, state: 'loading' };
    const v = linesCache.get(id) ?? null;
    return { tm: v, state: v ? 'ready' : 'none' };
  };
  const [got, setGot] = useState(first);
  const [attempt, setAttempt] = useState(0); // Try again after a failed ask (a failure is never kept, so it asks anew)
  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  useEffect(() => {
    if (!id || linesCache.has(id)) { setGot(first()); return; }
    let live = true, answered = false;
    setGot({ tm: null, state: 'loading' });
    const saved = readSavedLines(id);
    saved.then((v) => { if (live && !answered && v) setGot({ tm: v, state: 'ready' }); });
    getJson(linesPath(id)).then(
      (raw) => {
        const v = parseKirtanLines(raw, id);
        answered = true; linesCache.set(id, v);
        if (live) setGot({ tm: v, state: v ? 'ready' : 'none' });
        if (v) keepLines(id, raw); else if (noTimings(raw)) dropSavedLines(id);
      },
      (e) => {
        if (e instanceof HttpError && e.status === 404) { answered = true; linesCache.set(id, null); dropSavedLines(id); if (live) setGot({ tm: null, state: 'none' }); return; }
        saved.then((v) => { if (live) setGot(v ? { tm: v, state: 'ready' } : { tm: null, state: 'failed' }); });
      },
    );
    return () => { live = false; };
  }, [id, attempt]); // eslint-disable-line react-hooks/exhaustive-deps
  return { ...got, retry };
}

// The tune guide of a kirtan track (feat_sing_guide): the ragi's notes per sung line, measured on the owner's PC. Asked
// for only while the switch is on. A tune found is kept in memory for this session; "no tune yet" is asked again the next
// time the track is opened (the switch may go on, or the file be added, while the app is open), and so is a failed
// fetch (offline). null: none for this track (or not loaded yet).
const tuneCache = new Map<string, Tune | null>();
export type TuneState = 'loading' | 'ready' | 'none' | 'offline' | 'error';
// state: 'none' when the server said this track has no tune guide (yet); 'offline' when it could not be asked; 'error'
// when the server answered badly (a 500 or the like): nothing is claimed about the tune then.
export function useTuneState(id: string | null, enabled: boolean): { tune: Tune | null; state: TuneState } {
  const key = enabled ? id : null;
  const cached = key ? tuneCache.get(key) ?? null : null;
  const [got, setGot] = useState<{ key: string | null; tune: Tune | null; state: TuneState }>(() => ({ key, tune: cached, state: cached ? 'ready' : 'loading' }));
  useEffect(() => {
    if (!key) { setGot({ key, tune: null, state: 'none' }); return; }
    const c = tuneCache.get(key);
    if (c) { setGot({ key, tune: c, state: 'ready' }); return; }
    let live = true;
    setGot({ key, tune: null, state: 'loading' });
    getJson(pitchPath(key)).then(
      (raw) => { const v = parseTune(raw, key); if (v) tuneCache.set(key, v); if (live) setGot({ key, tune: v, state: v ? 'ready' : 'none' }); },
      (e) => { if (live) setGot({ key, tune: null, state: e instanceof HttpError ? (e.status === 404 ? 'none' : 'error') : 'offline' }); },
    );
    return () => { live = false; };
  }, [key]);
  // An answer for another track (just switched) counts as still loading.
  return got.key === key ? { tune: got.tune, state: got.state } : { tune: cached, state: cached ? 'ready' : 'loading' };
}
export function useTune(id: string | null, enabled: boolean): Tune | null {
  return useTuneState(id, enabled).tune;
}

// The Sing screen's word timings (when each word is sung), asked for with the tune guide. null: none for this track
// (the fill then follows the tune), or not loaded yet (state 'loading'). Kept for the session once found.
const singWordsCache = new Map<string, SingPhrases>();
export function useSingWords(id: string | null, enabled: boolean): { words: SingPhrases | null; state: TuneState } {
  const key = enabled ? id : null;
  const cached = key ? singWordsCache.get(key) ?? null : null;
  const [got, setGot] = useState<{ key: string | null; words: SingPhrases | null; state: TuneState }>(() => ({ key, words: cached, state: cached ? 'ready' : key ? 'loading' : 'none' }));
  useEffect(() => {
    if (!key) { setGot({ key, words: null, state: 'none' }); return; }
    const c = singWordsCache.get(key);
    if (c) { setGot({ key, words: c, state: 'ready' }); return; }
    let live = true;
    setGot({ key, words: null, state: 'loading' });
    getJson(singWordsPath(key)).then(
      (raw) => { const v = parseSingPhrases(raw, key); if (v) singWordsCache.set(key, v); if (live) setGot({ key, words: v, state: v ? 'ready' : 'none' }); },
      (e) => { if (live) setGot({ key, words: null, state: e instanceof HttpError ? (e.status === 404 ? 'none' : 'error') : 'offline' }); },
    );
    return () => { live = false; };
  }, [key]);
  return got.key === key ? { words: got.words, state: got.state } : { words: cached, state: cached ? 'ready' : key ? 'loading' : 'none' };
}

// Transliterations and meanings for a kirtan track's lines, from BaniDB (GET /v2/shabads/:id), only for lines whose
// Gurmukhi matches the timing file exactly (src/library/kirtanText.ts). Each shabad is fetched once and kept on the
// phone, so it works offline after the first time. state: 'idle' (nothing asked for), 'loading', 'ready', 'offline'.
export type AidsState = { aids: Map<number, LineAids>; used: Set<string>; state: 'idle' | 'loading' | 'ready' | 'offline' };
const aidsCache = new Map<string, { aids: Map<number, LineAids>; used: Set<string> }>();
const NO_AIDS: AidsState = { aids: new Map(), used: new Set(), state: 'idle' };
export function useKirtanAids(tm: KirtanTimings | null, wanted: boolean): AidsState {
  const key = tm ? tm.id : '';
  const [st, setSt] = useState<AidsState>(NO_AIDS);
  useEffect(() => {
    if (!tm || !wanted) return;
    const hit = aidsCache.get(tm.id);
    if (hit) { setSt({ ...hit, state: 'ready' }); return; }
    let live = true;
    setSt({ aids: new Map(), used: new Set(), state: 'loading' });
    const want = new Map([...tm.lines.values()].map((l) => [l.id, l.gur]));
    const used = new Set<string>();
    const aids = new Map<number, LineAids>();
    Promise.all(shabadsOf(tm.lines.values()).map(async (sid) => {
      const k = `banidb:kshabad:${sid}`;
      let raw: unknown = null;
      try { raw = await fetchJson(`https://api.banidb.com/v2/shabads/${sid}`); keepCopy(AsyncStorage, k, raw).catch(() => {}); }
      catch { try { const c = await AsyncStorage.getItem(k); raw = c ? JSON.parse(c) : null; } catch { raw = null; } }
      if (raw) aidsFromShabad(raw, want, used).forEach((v, id) => aids.set(id, v));
      return !!raw;
    })).then((got) => {
      // Kept for the session only when every shabad answered: a part answer is asked again on the next open.
      if (got.every(Boolean)) aidsCache.set(tm.id, { aids, used });
      if (live) setSt({ aids, used, state: got.some(Boolean) ? 'ready' : 'offline' });
    });
    return () => { live = false; };
  }, [key, wanted]); // eslint-disable-line react-hooks/exhaustive-deps
  // A different track (or none) never shows the last track's aids.
  if (!tm || !wanted) return NO_AIDS;
  return st;
}

// Karaoke in three languages for word-timed (paath) tracks (feat_karaoke_scripts): BaniDB's answer for the ang being
// sung and the next ones, fetched ahead so the lines are ready before they are sung. Each ang is fetched once, kept in
// memory and on the phone (works offline after the first time); a failed ang is retried on the next call, never
// invented. Lines whose Gurmukhi is not exactly BaniDB's get nothing (src/library/kirtanText.ts aidsOfAng).
type AngAids = { aids: Map<string, LineAids>; used: Set<string> };
const angCache = new Map<string, AngAids>(); // by track and ang: which lines match depends on the track
const angBusy = new Set<string>();
export function useAngAids(tm: WordTimings | null, focus: number, wanted: boolean): { get: (ang: number | null, gur: string) => LineAids | null | undefined; used: Set<string>; loading: boolean } {
  const [, tick] = useState(0);
  const angs = tm && wanted ? angsAhead(tm.lines, focus) : [];
  const key = (a: number) => `${tm?.id}:${a}`;
  const need = angs.filter((a) => !angCache.has(key(a)));
  useEffect(() => {
    if (!tm || !wanted) return;
    let live = true;
    for (const ang of angsAhead(tm.lines, focus)) {
      const ck = key(ang);
      const held = angCache.get(ck);
      if (held) keepRecent(angCache, ck, held); // still playing: not the next to be dropped
      if (held || angBusy.has(ck)) continue;
      angBusy.add(ck);
      const k = `banidb:kang:${ang}`;
      (async () => {
        let raw: unknown = null;
        try { raw = await fetchJson(angUrl(ang)); keepCopy(AsyncStorage, k, raw).catch(() => {}); }
        catch { try { const c = await AsyncStorage.getItem(k); raw = c ? JSON.parse(c) : null; } catch { raw = null; } }
        if (raw) {
          const used = new Set<string>();
          keepRecent(angCache, ck, { aids: aidsOfAng(raw, tm.lines.filter((l) => l.ang === ang).map((l) => l.words.map((w) => w.w).join(' ')), used), used });
        }
      })().finally(() => { angBusy.delete(ck); if (live) tick((n) => n + 1); });
    }
    return () => { live = false; };
  }, [tm, wanted, angs.join(',')]); // eslint-disable-line react-hooks/exhaustive-deps
  const used = new Set<string>();
  angs.forEach((a) => angCache.get(key(a))?.used.forEach((u) => used.add(u)));
  return {
    // undefined: this ang is not loaded (yet); null: loaded, but BaniDB has no matching line
    get: (ang, gur) => { const c = ang != null ? angCache.get(key(ang)) : undefined; return c ? c.aids.get(lineKey(gur)) ?? null : undefined; },
    used,
    loading: wanted && need.length > 0,
  };
}
