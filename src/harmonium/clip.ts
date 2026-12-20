// Hear the ragi (feat_harmonium_shabads): plays one sung line of a Library recording, from its start to its end, then
// stops. Kirtan from Listen is paused first so two recordings never play together. Streams from the recording's own link.
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useListen } from '@/listen/PlayerProvider';

export type ClipState = { playing: string | null; loading: string | null; failed: string | null };

export function useClip() {
  const player = useAudioPlayer(null);
  const status = useAudioPlayerStatus(player);
  const listen = useListen();
  const pauseListen = useRef(listen.pause);
  pauseListen.current = listen.pause;
  const [st, setSt] = useState<ClipState>({ playing: null, loading: null, failed: null });
  // seeked: the clock has been seen near the line's start, so an old time (from the line played before) is not taken as its end.
  const want = useRef<{ key: string; url: string; start: number; end: number; seeking: boolean; seeked: boolean } | null>(null);
  const source = useRef('');

  const stop = useCallback(() => {
    want.current = null;
    try { player.pause(); } catch { /* not loaded yet */ }
    setSt((s) => ({ ...s, playing: null, loading: null }));
  }, [player]);

  const play = useCallback((key: string, url: string, start: number, end: number) => {
    pauseListen.current();
    want.current = { key, url, start, end, seeking: false, seeked: false };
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
      player.play();
      setSt({ playing: w.key, loading: null, failed: null });
    }).catch(() => { if (want.current === w) { want.current = null; setSt({ playing: null, loading: null, failed: w.key }); } });
  }, [status.isLoaded, player, st.loading]);

  // The line is over: stop there.
  useEffect(() => {
    const w = want.current;
    if (!w || st.playing !== w.key) return;
    if (!w.seeked) { if (status.currentTime >= w.start - 0.5 && status.currentTime < w.end) w.seeked = true; return; }
    if (status.currentTime >= w.end) stop();
  }, [status.currentTime, st.playing, stop]);

  // A recording that cannot be reached: say so after a while instead of waiting for ever.
  useEffect(() => {
    if (!st.loading) return;
    const key = st.loading;
    const timer = setTimeout(() => { if (want.current?.key === key && !status.playing) { want.current = null; setSt({ playing: null, loading: null, failed: key }); } }, 20_000);
    return () => clearTimeout(timer);
  }, [st.loading, status.playing]);

  // Quiet when the app leaves the screen or the foreground.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => { if (s !== 'active') stop(); });
    return () => { sub.remove(); try { player.pause(); } catch { /* already gone */ } };
  }, [player, stop]);

  return { ...st, play, stop };
}
