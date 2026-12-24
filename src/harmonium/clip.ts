// Hear the ragi (feat_harmonium_shabads): plays one sung line of a Library recording, from its start to its end, then
// stops. Kirtan from Listen is paused first so two recordings never play together. Streams from the recording's own link.
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useListen } from '@/listen/PlayerProvider';
import { clipTick, watchClip, type ClipWatch } from './shabads';

export type ClipState = { playing: string | null; loading: string | null; failed: string | null };

export function useClip() {
  const player = useAudioPlayer(null);
  const status = useAudioPlayerStatus(player);
  const listen = useListen();
  const pauseListen = useRef(listen.pause);
  pauseListen.current = listen.pause;
  const [st, setSt] = useState<ClipState>({ playing: null, loading: null, failed: null });
  const want = useRef<{ key: string; url: string; start: number; end: number; seeking: boolean; watch: ClipWatch } | null>(null);
  const source = useRef('');
  const loaded = useRef(false);
  loaded.current = status.isLoaded;

  const stop = useCallback(() => {
    want.current = null;
    try { player.pause(); } catch { /* not loaded yet */ }
    setSt((s) => ({ ...s, playing: null, loading: null }));
  }, [player]);

  const play = useCallback((key: string, url: string, start: number, end: number) => {
    pauseListen.current();
    want.current = { key, url, start, end, seeking: false, watch: watchClip(Date.now()) };
    setSt({ playing: null, loading: key, failed: null });
    try {
      if (source.current !== url) { source.current = url; player.replace({ uri: url }); } else { player.pause(); }
    } catch { want.current = null; setSt({ playing: null, loading: null, failed: key }); }
  }, [player]);

  // Once the recording is loaded: go to the line and play it.
  useEffect(() => {
    const w = want.current;
    if (!w || w.seeking || !status.isLoaded) return;
    w.seeking = true;
    Promise.resolve(player.seekTo(w.start)).then(() => {
      if (want.current !== w) return;
      w.watch = watchClip(Date.now());
      player.play(); // the button says Stop only once the clock moves: see the watch below
    }).catch(() => { if (want.current === w) { want.current = null; setSt({ playing: null, loading: null, failed: w.key }); } });
  }, [status.isLoaded, player, st.loading]);

  // The clock decides (clipTick): the line is being heard, is over, or never started. One that cannot start, or stops
  // part way, goes back to "Hear the ragi" and says so, instead of showing Stop for ever (M60).
  const look = useCallback((clock: number) => {
    const w = want.current;
    if (!w) return;
    const { watch, act } = clipTick(w.watch, w.seeking ? clock : w.watch.t, w, Date.now());
    w.watch = watch;
    if (act === 'over') stop();
    else if (act === 'failed') {
      want.current = null;
      if (!loaded.current) source.current = ''; // never loaded: fetch it afresh on the next try
      try { player.pause(); } catch { /* not loaded */ }
      setSt({ playing: null, loading: null, failed: w.key });
    } else if (act === 'heard') setSt((s) => (s.playing === w.key ? s : { playing: w.key, loading: null, failed: null }));
  }, [player, stop]);
  const clock = useRef(0);
  clock.current = status.currentTime;
  useEffect(() => { look(status.currentTime); }, [status.currentTime, look]);
  const busy = !!(st.loading || st.playing);
  useEffect(() => {
    if (!busy) return;
    const id = setInterval(() => look(clock.current), 1000);
    return () => clearInterval(id);
  }, [busy, look]);
  // The recording itself ended inside the line.
  useEffect(() => { if (status.didJustFinish && want.current?.watch.heard) stop(); }, [status.didJustFinish, stop]);

  // Quiet when the app leaves the screen or the foreground.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => { if (s !== 'active') stop(); });
    return () => { sub.remove(); try { player.pause(); } catch { /* already gone */ } };
  }, [player, stop]);

  return { ...st, play, stop };
}
