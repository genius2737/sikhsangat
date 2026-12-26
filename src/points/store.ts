// Points on this phone (feat_points): keeps the queue (./queue.ts), sends it while signed in, and reads back what the
// Seva screens show. A guest's points are worked out here by the server's own formula; nothing leaves the phone.
// Offline everything is still recorded and goes up the next time.
import { useCallback, useEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { API_URL, useContent } from '@/content';
import { call, currentSession, useAccount } from '@/accounts/sync';
import { signedIn } from '@/accounts/logic';
import { cleanConfig, compute, DEFAULT_CONFIG, overview, type Overview, type PointsConfig } from '../../backend/points.js';
import {
  afterSend, countMalas, empty, finish, keepHere, KEY, moveTo, needsOffer, nextBatch, offerCount, parse, phoneZone, resetMalas,
  since, reading, spend, timeKey, type Local,
} from './queue';

const CACHE_KEY = 'sangat-saathi:points:cache:v1'; // { config, me, meFor }: the server's last answers
export type Profile = { optIn: boolean; nickname?: string; country?: string };
export type Me = { overview: Overview; profile: Profile; hiddenByAdmin: boolean; rank: { week: number | null; month: number | null; season: number | null; all: number | null } | null };

type State = { ready: boolean; local: Local; config: PointsConfig; me: Me | null; meFor: string; offline: boolean; syncing: boolean };
let state: State = { ready: false, local: empty(), config: DEFAULT_CONFIG, me: null, meFor: '', offline: false, syncing: false };
const listeners = new Set<() => void>();
const set = (patch: Partial<State>) => { state = { ...state, ...patch }; listeners.forEach((l) => l()); };
const subscribe = (l: () => void) => { listeners.add(l); load(); return () => { listeners.delete(l); }; };

let loading: Promise<void> | null = null;
function load() {
  loading ??= AsyncStorage.multiGet([KEY, CACHE_KEY]).then(([[, raw], [, cached]]) => {
    let c: any = {};
    try { c = JSON.parse(cached || '{}') || {}; } catch { /* a damaged copy is fetched again */ }
    let config = DEFAULT_CONFIG;
    try { config = cleanConfig(c.config); } catch { /* keep the proposed numbers */ }
    set({ local: parse(raw), config, me: c.me?.overview ? c.me : null, meFor: typeof c.meFor === 'string' ? c.meFor : '', ready: true });
  }).catch(() => set({ ready: true }));
  return loading;
}
// Every change waits for the saved copy first, so an early one cannot wipe it.
async function change(fn: (l: Local) => Local) {
  await load();
  const local = fn(state.local);
  if (local === state.local) return false;
  set({ local });
  await AsyncStorage.setItem(KEY, JSON.stringify(local)).catch(() => {});
  return true;
}
const saveCache = () => AsyncStorage.setItem(CACHE_KEY, JSON.stringify({ config: state.config, me: state.me, meFor: state.meFor })).catch(() => {});

const api = (method: string, path: string, body?: unknown, token?: string) => call(method, path, body, token, '/api/points');

let running: Promise<void> | null = null;
export function sync(): Promise<void> {
  running ??= (async () => {
    try {
      await load();
      if (!API_URL) return;
      set({ syncing: true });
      set({ config: cleanConfig((await api('GET', '/config')).config) });
      const s = await currentSession();
      if (signedIn(s)) {
        // Events made before this account wait for the person's answer on the Seva screen.
        if (!needsOffer(state.local, s.username)) {
          await change((l) => (l.owner === s.username ? l : moveTo(l, s.username)));
          for (let batch = nextBatch(state.local); batch.length; batch = nextBatch(state.local)) {
            const r = await api('POST', '/events', { events: batch }, s.token);
            // One the server finds too old stays on the phone (it is not sent again); other refusals are dropped.
            const refused = (r.rejected as { id: string; reason: string }[]).filter((x) => x.reason !== 'too old').map((x) => x.id);
            await change((l) => afterSend(l, batch.map((e) => e.id), refused));
          }
        }
        set({ me: await api('GET', '/me', undefined, s.token), meFor: s.username });
      }
      set({ offline: false });
      await saveCache();
    } catch {
      set({ offline: true });
    } finally { set({ syncing: false }); running = null; }
  })();
  return running;
}

export async function saveProfile(profile: Profile) {
  const s = await currentSession();
  if (!signedIn(s)) throw new Error('signed out');
  set({ me: await api('PUT', '/profile', profile, s.token), meFor: s.username });
  await saveCache();
}
export const leaderboard = async (period: string) => {
  const s = await currentSession();
  return api('GET', `/leaderboard?period=${period}&limit=100`, undefined, signedIn(s) ? s.token : undefined) as Promise<{ season: number; total: number; entries: { rank: number; nickname: string; points: number }[]; me: { rank: number; points: number } | null }>;
};

// The sign-in offer on the Seva screen.
export const moveGuestEvents = (username: string) => change((l) => moveTo(l, username)).then(sync);
export const keepGuestEvents = (username: string) => change((l) => keepHere(l, username)).then(sync);

// ---------- recording (the Simran counter and the bani reader) ----------
// A send already under way may have passed the new event by, so another follows it.
const done = (changed: boolean) => { if (changed) (running ?? Promise.resolve()).then(sync); };
export async function simranCounted(day: string, count: number) {
  await change((l) => spend(l, 'mala', since(l, 'mala')));
  const before = state.local.events.length;
  await change((l) => countMalas(l, day, count, state.config));
  done(state.local.events.length > before);
}
export const simranReset = (day: string) => change((l) => resetMalas(l, day));
// "Start over" taken back: the malas already credited count as credited again, so none is credited twice.
export const simranBack = (day: string, count: number) => change((l) => ({ ...l, malas: { ...l.malas, [day]: Math.floor(count / 108) } }));

// A paath counts when it has been read to the end, after at least its shortest believable time. Time is gathered only
// while the bani is on screen. Call the returned function whenever the reader may be at the end.
export function usePaathPoints(baniId: number | undefined, isAtEnd: () => boolean) {
  const { on } = useContent();
  const live = on('points') && !!baniId;
  const atEnd = useRef(isAtEnd);
  atEnd.current = isAtEnd;
  const last = useRef(0);
  const counted = useRef(false); // this reading's paath has been taken
  const tick = useCallback(() => {
    if (!live || !last.current) return;
    const now = Date.now(), sec = (now - last.current) / 1000, ended = atEnd.current();
    last.current = now;
    const r = reading(counted.current, ended);
    counted.current = r.counted;
    if (!r.gathers) return;
    change((l) => spend(l, timeKey('paath', baniId), sec, now))
      .then(() => (ended ? change((l) => finish(l, 'paath', baniId, state.config)).then((taken) => { if (taken) counted.current = true; done(taken); }) : undefined));
  }, [live, baniId]);
  useFocusEffect(useCallback(() => {
    if (!live) return;
    last.current = Date.now();
    const h = setInterval(tick, 15000);
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') last.current = Date.now(); else { tick(); last.current = 0; } });
    return () => { tick(); last.current = 0; clearInterval(h); sub.remove(); };
  }, [live, tick]));
  return tick;
}

// Sends what is waiting when the app opens and comes back. Mounted once, in app/_layout.tsx.
export function usePointsSync() {
  const { on } = useContent();
  const enabled = on('points');
  const { session } = useAccount();
  useEffect(() => {
    if (!enabled) return;
    sync();
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') sync(); });
    return () => sub.remove();
  }, [enabled, session?.token]);
}

// What the screens read. Signed in, the server's figures (they cover every phone); a guest's are worked out here.
export function usePoints() {
  const s = useSyncExternalStore(subscribe, () => state);
  const { session, signedIn: inNow } = useAccount();
  const me = inNow && session && s.meFor === session.username ? s.me : null;
  const minute = Math.floor(Date.now() / 60000); // a new day shows without a new event
  const mine = useMemo(() => me?.overview ?? overview(compute(s.local.events, s.config, phoneZone())), [me, s.local.events, s.config, minute]);
  return {
    ready: s.ready, offline: s.offline, syncing: s.syncing, config: s.config, me, overview: mine,
    username: inNow && session ? session.username : '',
    offer: inNow && session && needsOffer(s.local, session.username) ? offerCount(s.local) : 0,
    waiting: inNow ? offerCount(s.local) : 0,
  };
}
