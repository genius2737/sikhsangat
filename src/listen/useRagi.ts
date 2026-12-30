// Next Ragi / Previous Ragi and the ragi picker for the player card (src/listen/NowPlaying.tsx). The rules are in
// src/listen/ragi.ts; this hook loads what they need from the Library and starts a ragi's recordings.
// - The playing track's ragi and heading: GET /api/library/track/:id (Kirtan library rows carry only the name).
// - Every ragi in that heading: GET /api/library/artists?heading= (all of them, not the page on screen).
// - A ragi's recordings: GET /api/library/tracks?artist=&heading= (the first 50 per artist id; with Shuffle a random page).
// - A screen that lists one ragi's tracks passes `page`, so that it follows the chosen ragi (ragiRecordings).
// Works for Library recordings while the Library or the Kirtan library is on (with only the Kirtan library on, the
// backend answers these calls for the kirtan heading only). Otherwise the card says why there are no ragi buttons.
import { useCallback, useEffect, useRef, useState } from 'react';
import { useContent } from '@/content';
import { getJson } from '@/library/api';
import { PAGE_SIZE, parseTrack, parseTracks, toListenItem, tracksQuery } from '@/library/logic';
import { hushCount, useListen } from './PlayerProvider';
import { collectionOf, pagesAfter } from './queue';
import { backToRagi, isRagi, prevFromHistory, pushRagi, ragiList, ragiRecordings, ragiState, ragiStep, ragiWord, startIndex, type Ragi, type RagiShown } from './ragi';

type Where = { artistId: string; heading: string };
// Kept for 10 minutes, so names or credits changed in the dashboard show without restarting the app.
const TTL = 10 * 60 * 1000;
type Hit<T> = { v: T; at: number };
const trackCache = new Map<string, Hit<Where | null>>();
const listCache = new Map<string, Hit<Ragi[]>>();
const fresh = <T,>(m: Map<string, Hit<T>>, k: string): Hit<T> | undefined => { const h = m.get(k); if (h && Date.now() - h.at < TTL) return h; if (h) m.delete(k); return undefined; };
// The ragis heard, for Previous Ragi: kept for the whole app session, whichever screen shows the player.
let heard: string[] = [];
// Bumped by every Next / Previous / chosen ragi: a slower answer to an older press is dropped.
let goSeq = 0;

// What a screen showing a ragi tells the player card. artist: the ragi it shows. list: it lists their tracks (album:
// the one on screen, null for all of them). follow: show the ragi now playing.
export type RagiPage = { artist?: string; list?: { album: string | null }; follow: (g: RagiShown) => void };

export type RagiNav = {
  supported: boolean; // a Library recording with a known ragi and a ragi list
  word: { one: string; cap: string };
  current: Ragi | null;
  shown: (r: Ragi) => boolean; // already playing, and the screen shows them: choosing them again does nothing
  list: Ragi[];
  on: boolean; // Next Ragi (and the list) can be used
  prevOn: boolean; // Previous Ragi has somewhere to go
  prevFrom: 'history' | 'list' | null;
  reason: string;
  busy: boolean;
  message: string | null;
  next: () => void;
  prev: () => void;
  choose: (r: Ragi) => void;
};

export function useRagi(page?: RagiPage): RagiNav {
  const pageRef = useRef(page);
  pageRef.current = page;
  const { item, playList, endMode } = useListen();
  const { on } = useContent();
  const libOn = on('library');
  const id = (libOn || on('kirtan_library')) && item?.kind === 'library' ? item.id : null;
  const [where, setWhere] = useState<Where | null>(id ? fresh(trackCache, id)?.v ?? null : null);
  const [list, setList] = useState<Ragi[]>([]);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [tick, setTick] = useState(0); // a re-render once a cache is filled, so `loaded` is read again
  // What is playing now: a ragi answer that arrives after the listener moved on (another track, Stop) is dropped.
  const keyRef = useRef<string | null>(item?.key ?? null);
  keyRef.current = item?.key ?? null;
  const homeRef = useRef<string | undefined>(undefined);
  homeRef.current = item?.home;

  useEffect(() => {
    let live = true;
    setFailed(false); setMessage(null);
    if (!id) { setWhere(null); return; }
    const hit = fresh(trackCache, id);
    if (hit) { setWhere(hit.v); return; }
    setWhere(null); // never the last track's ragi while this one's loads
    getJson(`track/${encodeURIComponent(id)}`)
      .then((raw) => {
        const t = parseTrack(raw);
        const w = t && t.artist && t.artistId ? { artistId: t.artistId, heading: t.heading } : null;
        trackCache.set(id, { v: w, at: Date.now() });
        if (live) { setWhere(w); setTick((n) => n + 1); }
      })
      // With only the Kirtan library on, a track of another heading is not served: it simply has no ragi buttons.
      .catch(() => { if (!live) return; setWhere(null); if (libOn) setFailed(true); else { trackCache.set(id, { v: null, at: Date.now() }); setTick((n) => n + 1); } });
    return () => { live = false; };
  }, [id, libOn]);

  const heading = where?.heading ?? null;
  useEffect(() => {
    let live = true;
    if (heading == null) { setList([]); return; }
    const hit = fresh(listCache, heading);
    if (hit) { setList(hit.v); return; }
    setList([]);
    getJson(`artists?heading=${encodeURIComponent(heading)}`)
      .then((raw) => { const l = ragiList(raw); listCache.set(heading, { v: l, at: Date.now() }); if (live) { setList(l); setTick((n) => n + 1); } })
      .catch(() => { if (live) { setList([]); setFailed(true); } });
    return () => { live = false; };
    // id: a list that failed to load is tried again on the next track of the same heading.
  }, [heading, id]);

  const collection = collectionOf(heading);
  const word = ragiWord(collection);
  const shuffle = endMode === 'shuffle';
  const current = where ? list.find((r) => isRagi(r, where.artistId)) ?? null : null;
  const state = ragiState(list, word.one);

  // The ragi heard now joins the history (also when the track was picked anywhere else in the app).
  useEffect(() => { if (current) heard = pushRagi(heard, current.id); }, [current?.id]);

  const go = useCallback(async (r: Ragi | null, history: 'push' | 'back' | 'list' = 'push') => {
    if (!r || heading == null) return;
    const seq = ++goSeq;
    const from = keyRef.current, quiet = hushCount();
    // Also when it was paused meanwhile, or another sound of the app started: it does not come back by itself.
    const stale = () => seq !== goSeq || keyRef.current !== from || hushCount() !== quiet;
    setBusy(true); setMessage(null);
    try {
      const where = pageRef.current;
      const got = await ragiRecordings(r, async (artist, album, offset) => parseTracks(await getJson(`tracks?${tracksQuery({ artist, album, heading, offset, limit: PAGE_SIZE })}`)),
        { list: where?.list, shuffle });
      if (stale()) return;
      // Started in the Kirtan library: the player's way back stays there.
      const home = homeRef.current?.startsWith('/kirtan-library') ? { home: '/kirtan-library' } : {};
      const items = got.tracks.map((t) => ({ ...toListenItem(t), ...home }));
      const i = startIndex(items.length, shuffle);
      if (i < 0) {
        listCache.delete(heading); // the list may be out of date (a name changed in the dashboard)
        setMessage(`No recordings of ${r.name} can be played right now.`);
        return;
      }
      heard = history === 'back' ? backToRagi(heard, r.id) : history === 'list' ? [r.id] : pushRagi(heard, r.id);
      const rest = got.rest;
      playList(items, i, { collection, auto: true, more: rest && pagesAfter(async (offset) => {
        const p = parseTracks(await getJson(`tracks?${tracksQuery({ artist: rest.artist, album: rest.album, heading, offset, limit: PAGE_SIZE })}`));
        return { items: p.tracks.map((t) => ({ ...toListenItem(t), ...home })), count: p.tracks.length, total: p.total };
      }, rest.next, rest.start) });
      where?.follow({ artistId: got.artistId, name: r.name, heading, album: got.album });
    } catch {
      if (!stale()) setMessage(`The recordings of ${r.name} could not be loaded. Check the connection and try again.`);
    } finally {
      if (seq === goSeq) setBusy(false);
    }
  }, [heading, shuffle, collection, playList]);

  const cur = where?.artistId ?? null;
  // A reason only once what it rests on has loaded (no flash of "no list" while loading).
  void tick;
  const loaded = !!id && !!fresh(trackCache, id) && (where == null || !!fresh(listCache, where.heading));
  const reason = !id ? '' : failed ? `The ${word.one} list could not be loaded.` : !loaded ? ''
    : where == null ? `This recording has no known ${word.one}, so Next ${word.cap} is not offered.` : state.reason;
  const prevTarget = state.on ? ragiStep(list, cur, -1, { shuffle, history: heard }) : null;
  const prevFrom = prevTarget ? (prevFromHistory(list, cur, heard, prevTarget) ? 'history' : 'list') : null;
  const ready = state.on && !busy && loaded;
  return {
    supported: !!id && !!where && list.length > 0,
    word,
    current,
    shown: (r: Ragi) => current?.id === r.id && (!page?.artist || isRagi(r, page.artist)),
    list,
    on: ready,
    prevOn: ready && !!prevTarget,
    prevFrom,
    reason: reason || (ready && !prevTarget ? `Previous ${word.cap}: no earlier ${word.one} heard yet.` : ''),
    busy,
    message,
    next: () => go(ragiStep(list, cur, 1, { shuffle, history: heard })),
    prev: () => {
      const r = ragiStep(list, cur, -1, { shuffle, history: heard });
      if (!r) { setMessage(`No earlier ${word.one} heard yet.`); return; }
      go(r, prevFromHistory(list, cur, heard, r) ? 'back' : 'list');
    },
    choose: (r: Ragi) => go(r),
  };
}
