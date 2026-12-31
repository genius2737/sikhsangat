// The silent paath of Sankat Mochan Shabad (owner, 29 Dec 2026): a shabad repeated very softly behind everything else. It has a
// player of its own, so kirtan, videos or any other page of the app never end it, and it mixes with the sound of other apps, so
// they do not end it either. It goes on with the screen off: on Android through the media service (its notice has the controls),
// on an iPhone through the audio background mode (a call pauses every app's sound there; it goes on after it), on the web while
// the page is open. Only Stop, the number asked for, or closing the app ends it. Rules: ./silent.ts.
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';
import { requestNotificationPermissionsAsync, setAudioModeAsync, useAudioPlayer, type AudioStatus } from 'expo-audio';
import { useListen } from '@/listen/PlayerProvider';
import { lockScreenTaken } from '@/listen/trackButtonsNative';
import { roundsWait } from '@/listen/rounds';
import { onPhone, silentOf } from '@/silent/make';
import { LEVEL, played, type Loud, type Quiet } from './silent';
import { countOne } from './practice';

export type Ask = { tag: string; title: string; artist: string; url: string; total: number; once: number; sings: number; rate: number; loud: Exclude<Loud, 'aloud'>; at?: number };
type Api = { quiet: Quiet | null; loud: Loud; paused: boolean; levels: string; sounding: () => boolean; begin: (a: Ask) => void; tune: (o: { rate?: number; loud?: Exclude<Loud, 'aloud'>; total?: number }) => void; goOn: () => void; stop: () => Promise<void>; where: () => number };
const Ctx = createContext<Api>({ quiet: null, loud: 'aloud', paused: false, levels: '', sounding: () => false, begin: () => {}, tune: () => {}, goOn: () => {}, stop: async () => {}, where: () => 0 });
export const useSilent = () => useContext(Ctx);

const MIX = { playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'mixWithOthers', allowsRecording: false, shouldRouteThroughEarpiece: false } as const;
const ALONE = { ...MIX, interruptionMode: 'doNotMix' } as const; // the app's other players (src/listen/PlayerProvider.tsx)
const LOOK_MS = 5000;
// The recording from the phone itself, when it is one of our short ones: a day of it needs no internet. Slow to come: from the server meanwhile.
const HOME_MS = 12000;
const near = (url: string, once: number) => (Platform.OS === 'web' || once > 600 || !url.includes('/api/rakhya/paath/') ? Promise.resolve(url)
  : Promise.race([onPhone(url).catch(() => url), new Promise<string>((r) => setTimeout(() => r(url), HOME_MS))]));

export function SilentProvider({ children }: { children: React.ReactNode }) {
  const player = useAudioPlayer(null, { updateInterval: 1000 });
  const { item: other, phase } = useListen();
  const [quiet, setQuiet] = useState<Quiet | null>(null);
  const [loud, setLoud] = useState<Loud>('aloud');
  const [paused, setPaused] = useState(false);
  const [levels, setLevels] = useState(''); // of the silent sound, for its moving bars; '' while it is not ready
  const now = useRef<{ q: Quiet; ask: Ask } | null>(null);
  const seen = useRef(0); // when it was last known to be playing; 0: not playing
  const placeAt = useRef(0); // seconds to go to once the recording has loaded: it goes on where it was heard aloud
  const loads = useRef(0), loadedAt = useRef(0);
  const busy = useRef(false); // the next sound is being fetched or made: what the player still holds is the old one, and is left alone
  const tries = useRef(0), again = useRef<ReturnType<typeof setTimeout> | null>(null);

  const mix = () => setAudioModeAsync(MIX).catch(() => {});
  const load = useCallback(() => {
    if (!now.current) return;
    seen.current = 0;
    loadedAt.current = Date.now();
    const turn = ++loads.current;
    busy.current = true;
    setLevels('');
    const { url, loud: how, once, sings } = now.current.ask;
    const later = () => { if (turn !== loads.current) return; busy.current = false; if (now.current && !again.current) again.current = setTimeout(() => { again.current = null; tries.current++; load(); }, roundsWait(tries.current)); };
    // Silent: never the ordinary recording in its place, not even for a moment. When it cannot be made now, it is tried again.
    if (how === 'silent') { try { player.pause(); } catch {} }
    Promise.all([how === 'silent' ? silentOf(url) : near(url, once * sings).then((uri) => ({ uri, levels: '' })), mix()]).then(([sound]) => {
      // The newest wish: the loudness or the speed may have been changed while the phone answered. (It once gave up here, and
      // a second quick choice left the page silent until the person went back and started again; owner, 29 Dec 2026.)
      const a = now.current?.ask;
      if (!a || turn !== loads.current) return;
      busy.current = false;
      loadedAt.current = Date.now();
      setLevels(sound.levels);
      try {
        player.replace({ uri: sound.uri, name: a.title });
        player.loop = true;
        player.volume = LEVEL[a.loud];
        player.setPlaybackRate(a.rate, 'high');
        player.play();
      } catch {}
    }, later);
  }, [player]);

  const end = useCallback(() => {
    now.current = null;
    loads.current++; // what is still being fetched or made is not played any more
    busy.current = false;
    seen.current = 0;
    if (again.current) { clearTimeout(again.current); again.current = null; }
    try { player.pause(); player.clearLockScreenControls(); } catch {}
    placeAt.current = 0;
    setQuiet(null); setPaused(false); setLoud('aloud'); setLevels('');
    return setAudioModeAsync(ALONE).catch(() => {});
  }, [player]);

  const begin = useCallback((a: Ask) => {
    now.current = { ask: a, q: { tag: a.tag, title: a.title, url: a.url, total: a.total, done: 0, heard: (a.at || 0) % Math.max(1, a.once), once: a.once, rate: a.rate } };
    placeAt.current = a.at || 0;
    tries.current = 0;
    setQuiet(now.current.q); setLoud(a.loud); setPaused(false);
    load();
    if (Platform.OS === 'android') requestNotificationPermissionsAsync().catch(() => {});
  }, [load]);

  const tune = useCallback((o: { rate?: number; loud?: Exclude<Loud, 'aloud'>; total?: number }) => {
    const n = now.current;
    if (!n) return;
    const other = !!o.loud && (o.loud === 'silent') !== (n.ask.loud === 'silent'); // another sound, at the same place
    if (other) { try { placeAt.current = player.currentTime || placeAt.current; } catch {} tries.current = 0; }
    n.ask = { ...n.ask, ...o };
    n.q = { ...n.q, rate: n.ask.rate, total: n.ask.total };
    setQuiet(n.q); setLoud(n.ask.loud);
    if (other) { load(); return; }
    try { player.volume = LEVEL[n.ask.loud]; player.setPlaybackRate(n.ask.rate, 'high'); } catch {}
  }, [player, load]);

  const goOn = useCallback(() => { if (now.current) { setPaused(false); if (busy.current) return; mix().then(() => { try { if (!busy.current) player.play(); } catch {} }); } }, [player]);

  useEffect(() => {
    const sub = player.addListener('playbackStatusUpdate', (s: AudioStatus) => {
      const n = now.current;
      if (!n || busy.current) return;
      if (s.error) {
        // The internet or the server is away: again and again, and the count goes on from where it was.
        seen.current = 0;
        if (!again.current) again.current = setTimeout(() => { again.current = null; tries.current++; load(); }, roundsWait(tries.current));
        return;
      }
      if (placeAt.current > 0 && s.isLoaded) { const to = placeAt.current; placeAt.current = 0; if (!(s.duration > 0) || to < s.duration - 1) player.seekTo(to).catch(() => {}); }
      // The true length, once it is known: the list has whole seconds only.
      if (s.duration > 0 && Number.isFinite(s.duration)) n.q = { ...n.q, once: s.duration / n.ask.sings };
      const at = Date.now(), on = s.playing && s.isLoaded && !s.isBuffering;
      if (on && seen.current) {
        const r = played(n.q, at - seen.current);
        n.q = r.next;
        for (let i = 0; i < r.counted; i++) countOne(n.q.tag);
        if (r.counted) { tries.current = 0; setQuiet(n.q); }
        if (r.over) { end(); return; }
      }
      else if (on && !n.q.heard) n.q = { ...n.q, heard: Math.min(s.currentTime, n.q.once) }; // the first report comes a moment after the start
      if (on) setPaused(false);
      seen.current = on ? at : 0;
    });
    return () => sub.remove();
  }, [player, load, end]);

  // Another part of the app may have stopped every sound for a moment (a recording, a video, its own sound mode): it goes on by
  // itself. A pause pressed on the lock screen or in the notice, with the app out of sight, is the person's own and is kept.
  const running = !!quiet;
  useEffect(() => {
    if (!running) return;
    let behind = AppState.currentState !== 'active';
    const look = () => {
      if (!now.current || again.current) return;
      if (busy.current) { if (Date.now() - loadedAt.current > 90000) load(); return; } // no answer came at all
      if (player.playing) return;
      // Nothing loaded for a while: the phone let the player go. It is loaded anew, at the place where it was.
      if (!player.isLoaded) {
        if (Date.now() - loadedAt.current > 20000) { const { q } = now.current; placeAt.current = q.heard % Math.max(1, q.once); load(); }
        return;
      }
      if (behind) { setPaused(true); return; }
      mix().then(() => { if (now.current && !behind && !busy.current) try { player.play(); } catch {} });
    };
    const id = setInterval(look, LOOK_MS);
    const app = AppState.addEventListener('change', (st) => {
      if (Platform.OS === 'web') return; // a hidden browser tab is not a closed one
      if (st === 'active' && behind && now.current && !player.playing) setPaused(true);
      behind = st !== 'active' || (behind && !player.playing);
    });
    return () => { clearInterval(id); app.remove(); };
  }, [running, player, load]);

  // The other player sets its own sound mode when it starts; ours is put back, or the next app to play would end this one. The
  // notice on the phone belongs to what is heard; when nothing else is open it is ours, which keeps this alive with the screen off.
  const free = !other || !(phase === 'playing' || phase === 'buffering' || phase === 'loading');
  useEffect(() => { if (running) { const id = setTimeout(mix, 800); return () => clearTimeout(id); } }, [running, phase]);
  useEffect(() => {
    const a = now.current?.ask;
    if (!running || !free || !a) return;
    try { lockScreenTaken(); player.setActiveForLockScreen(true, { title: a.title, artist: a.artist, albumTitle: 'Sangat Saathi' }); } catch {}
  }, [running, free, player, quiet?.tag]);

  const api = useMemo(() => ({ quiet, loud, paused, levels, sounding: () => { try { return !!now.current && player.playing && player.isLoaded; } catch { return false; } }, begin, tune, goOn, stop: end, where: () => { try { return now.current ? player.currentTime || 0 : 0; } catch { return 0; } } }), [quiet, loud, paused, levels, begin, tune, goOn, end, player]);
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}
