// One shared audio player for the whole app (Listen screen, mini player, Home card).
// Background playback: audio mode below + the expo-audio config plugin (UIBackgroundModes audio, Android media service).
// Lock-screen / notification controls: AudioPlayer.setActiveForLockScreen.
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { requestNotificationPermissionsAsync, setAudioModeAsync, useAudioPlayer, type AudioStatus } from 'expo-audio';
import {
  EMPTY_SAVED, LOAD_TIMEOUT_MS, STALL_MS, isRecording, parseSaved, phaseOf, queueStep, subtitle,
  type ListenItem, type ListenKind, type Phase, type Saved,
} from './logic';
import { reportFailure } from './report';

export const LISTEN_KEY = 'sangat-saathi:listen:v1';
export const SEEK_SECONDS = 15;

type Listen = {
  item: ListenItem | null;
  phase: Phase;
  error: string | null; // raw native message, or 'timeout'
  stalled: boolean; // buffering for a long time; offer a retry
  currentTime: number;
  duration: number;
  sleepEndsAt: number | null;
  sleepMinutes: number | null; // the option picked, for the selected pill
  sleptAt: number | null; // set when the sleep timer paused playback
  saved: Saved;
  play: (it: ListenItem) => void;
  toggle: () => void;
  pause: () => void;
  stop: () => void;
  retry: () => void;
  seekBy: (seconds: number) => void;
  seekTo: (seconds: number) => void;
  // Library albums: the list a track was started from, for next/previous and playing on when a track ends.
  hasNext: boolean;
  hasPrev: boolean;
  playList: (items: ListenItem[], index: number) => void;
  next: () => void;
  prev: () => void;
  setSleep: (minutes: number | null) => void;
  setTab: (tab: ListenKind) => void;
};

const C = createContext<Listen | null>(null);

export function useListen() {
  const v = useContext(C);
  if (!v) throw new Error('useListen must be used inside <ListenProvider>');
  return v;
}

export function ListenProvider({ children }: { children: React.ReactNode }) {
  const player = useAudioPlayer(null, { updateInterval: 500 });
  const [status, setStatus] = useState<AudioStatus | null>(null);
  const [item, setItem] = useState<ListenItem | null>(null);
  const [want, setWant] = useState(false); // the listener wants sound (as opposed to paused)
  const [error, setError] = useState<string | null>(null);
  const [stalled, setStalled] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [sleepEndsAt, setSleepEndsAt] = useState<number | null>(null);
  const [sleepMinutes, setSleepMinutes] = useState<number | null>(null);
  const [sleptAt, setSleptAt] = useState<number | null>(null);
  const [saved, setSaved] = useState<Saved>(EMPTY_SAVED);
  const loadedSaved = useRef(false);
  const itemRef = useRef<ListenItem | null>(null);
  const sleepRef = useRef<number | null>(null);
  const wasPlaying = useRef(false);
  const askedNotify = useRef(false);
  const [queue, setQueue] = useState<ListenItem[]>([]);
  const queueRef = useRef<ListenItem[]>([]);
  // Called when a track ends; set below once `start` exists. A ref so the status listener never holds a stale queue.
  const onFinish = useRef<() => void>(() => {});

  // Keep playing with the ring/silent switch on and when the app is in the background.
  useEffect(() => {
    setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: 'doNotMix',
      interruptionModeAndroid: 'doNotMix',
      allowsRecording: false,
      shouldRouteThroughEarpiece: false,
    }).catch(() => {});
  }, []);

  useEffect(() => {
    AsyncStorage.getItem(LISTEN_KEY)
      .then((raw) => {
        const disk = parseSaved(raw);
        loadedSaved.current = true;
        // Something may have played before storage answered; keep that and fill the gaps from disk.
        setSaved((cur) => ({ last: cur.last ?? disk.last, tab: cur.tab ?? disk.tab }));
      })
      .catch(() => { loadedSaved.current = true; });
  }, []);
  useEffect(() => {
    if (loadedSaved.current) AsyncStorage.setItem(LISTEN_KEY, JSON.stringify(saved)).catch(() => {});
  }, [saved]);

  const sleepNow = useCallback(() => {
    sleepRef.current = null;
    setSleepEndsAt(null);
    setSleepMinutes(null);
    player.pause();
    setWant(false);
    setSleptAt(Date.now());
  }, [player]);
  // Checked from a timer, from every status update (these keep arriving in the background while audio plays)
  // and when the app comes back to the foreground, so a delayed JS timer can't keep the audio going.
  const checkSleep = useCallback(() => {
    if (sleepRef.current != null && Date.now() >= sleepRef.current) sleepNow();
  }, [sleepNow]);

  useEffect(() => {
    const sub = player.addListener('playbackStatusUpdate', (s: AudioStatus) => {
      setStatus(s);
      if (s.error) {
        setError(s.error);
        setWant(false);
      }
      // Play/pause from the lock screen, headphones or an interruption (phone call) changes what the listener wants.
      if (s.playing !== wasPlaying.current) {
        if (s.playing) setWant(true);
        else if (s.isLoaded && !s.isBuffering) setWant(false);
        wasPlaying.current = s.playing;
      }
      if (s.didJustFinish) {
        setWant(false);
        player.seekTo(0).catch(() => {});
        onFinish.current();
      }
      checkSleep();
    });
    return () => sub.remove();
  }, [player, checkSleep]);

  useEffect(() => {
    if (sleepEndsAt == null) return;
    const id = setInterval(checkSleep, 1000);
    const app = AppState.addEventListener('change', (st) => { if (st === 'active') checkSleep(); });
    return () => { clearInterval(id); app.remove(); };
  }, [sleepEndsAt, checkSleep]);

  const phase = phaseOf({
    hasItem: !!item,
    error,
    want,
    playing: !!status?.playing,
    isLoaded: !!status?.isLoaded,
    isBuffering: !!status?.isBuffering,
  });

  // An official station stream that failed to play here is counted once per attempt, for the dashboard (report.ts).
  const reported = useRef(0);
  useEffect(() => {
    if (phase !== 'error' || !item?.report || reported.current === attempt) return;
    reported.current = attempt;
    reportFailure(item.report, error);
  }, [phase, item, error, attempt]);

  // Watchdog: a stream that never starts is an error; a long stall offers a retry.
  useEffect(() => {
    if (phase !== 'loading' && phase !== 'buffering') { setStalled(false); return; }
    const id = setTimeout(() => {
      if (phase === 'loading') {
        player.pause();
        setWant(false);
        setError('timeout');
      } else setStalled(true);
    }, phase === 'loading' ? LOAD_TIMEOUT_MS : STALL_MS);
    return () => clearTimeout(id);
  }, [phase, attempt, player]);

  const start = useCallback((it: ListenItem) => {
    itemRef.current = it;
    wasPlaying.current = false;
    setItem(it);
    setError(null);
    setStalled(false);
    setSleptAt(null);
    setStatus(null);
    setAttempt((a) => a + 1);
    try {
      player.replace({ uri: it.url, name: it.title });
      player.setActiveForLockScreen(
        true,
        { title: it.title, artist: it.kind === 'radio' ? it.note || 'Live radio' : it.artist || 'Kirtan', albumTitle: (it.kind === 'library' || it.kind === 'vyakhya') && it.theme ? it.theme : 'Sangat Saathi' },
        it.kind === 'radio' ? { isLiveStream: true } : { showSeekForward: true, showSeekBackward: true },
      );
      player.play();
      setWant(true);
    } catch (e) {
      setWant(false);
      setError(String((e as { message?: unknown } | null)?.message || e || 'error'));
    }
    const last = { key: it.key, kind: it.kind, title: it.title, subtitle: subtitle(it), at: Date.now() };
    setSaved((s) => ({ ...s, last }));
    // Android 13+ shows media controls in a notification, which needs this permission.
    if (Platform.OS === 'android' && !askedNotify.current) {
      askedNotify.current = true;
      requestNotificationPermissionsAsync().catch(() => {});
    }
  }, [player]);

  const play = useCallback((it: ListenItem) => {
    const cur = itemRef.current;
    // Something outside the current list (a radio station, a search result) ends the album queue.
    if (!queueRef.current.some((q) => q.key === it.key)) { queueRef.current = []; setQueue([]); }
    // Resume a paused recording where it was. Radio always reconnects, so it plays live and not stale buffer.
    if (cur && cur.key === it.key && cur.url === it.url && isRecording(it.kind) && !error && status?.isLoaded) {
      setSleptAt(null);
      player.play();
      setWant(true);
      return;
    }
    start(it);
  }, [player, start, error, status?.isLoaded]);

  const pause = useCallback(() => { player.pause(); setWant(false); }, [player]);

  const stop = useCallback(() => {
    player.pause();
    try { player.clearLockScreenControls(); } catch {}
    itemRef.current = null;
    sleepRef.current = null;
    queueRef.current = [];
    setQueue([]);
    setItem(null);
    setWant(false);
    setError(null);
    setStalled(false);
    setSleepEndsAt(null);
    setSleepMinutes(null);
    setSleptAt(null);
  }, [player]);

  const retry = useCallback(() => { if (itemRef.current) start(itemRef.current); }, [start]);

  const toggle = useCallback(() => {
    const it = itemRef.current;
    if (!it) return;
    if (phase === 'error') return start(it);
    if (want || status?.playing) pause();
    else play(it);
  }, [phase, want, status?.playing, start, pause, play]);

  const seekBy = useCallback((seconds: number) => {
    if (!status?.isLoaded || !itemRef.current || !isRecording(itemRef.current.kind)) return;
    const to = Math.max(0, Math.min((status.duration || 0) - 1, (status.currentTime || 0) + seconds));
    player.seekTo(to).catch(() => {});
  }, [player, status?.isLoaded, status?.duration, status?.currentTime]);

  const seekTo = useCallback((seconds: number) => {
    if (!status?.isLoaded || !itemRef.current || !isRecording(itemRef.current.kind)) return;
    player.seekTo(Math.max(0, Math.min((status.duration || 0) - 1, seconds))).catch(() => {});
  }, [player, status?.isLoaded, status?.duration]);

  const playList = useCallback((items: ListenItem[], index: number) => {
    const it = items[index];
    if (!it) return;
    queueRef.current = items;
    setQueue(items);
    play(it);
  }, [play]);

  const next = useCallback(() => {
    const it = queueStep(queueRef.current, itemRef.current?.key, 1);
    if (it) start(it);
  }, [start]);

  // Previous restarts the track when it has played a few seconds, like most players; otherwise it goes back one.
  const prev = useCallback(() => {
    const it = queueStep(queueRef.current, itemRef.current?.key, -1);
    if ((status?.currentTime ?? 0) > 3 || !it) { if (status?.isLoaded) player.seekTo(0).catch(() => {}); return; }
    start(it);
  }, [start, player, status?.currentTime, status?.isLoaded]);

  // A finished album track plays on into the next one; the end of the album (or a single track) just stops.
  onFinish.current = () => { const it = queueStep(queueRef.current, itemRef.current?.key, 1); if (it) start(it); };
  const hasNext = !!queueStep(queue, item?.key, 1);
  const hasPrev = !!queueStep(queue, item?.key, -1);

  const setSleep = useCallback((minutes: number | null) => {
    const at = minutes ? Date.now() + minutes * 60000 : null;
    sleepRef.current = at;
    setSleepEndsAt(at);
    setSleepMinutes(minutes || null);
    setSleptAt(null);
  }, []);

  const setTab = useCallback((tab: ListenKind) => setSaved((s) => (s.tab === tab ? s : { ...s, tab })), []);

  const value = useMemo<Listen>(() => ({
    item, phase, error, stalled,
    currentTime: status?.currentTime ?? 0,
    duration: status?.duration ?? 0,
    sleepEndsAt, sleepMinutes, sleptAt, saved,
    play, toggle, pause, stop, retry, seekBy, setSleep, setTab,
    seekTo, hasNext, hasPrev, playList, next, prev,
  }), [item, phase, error, stalled, status?.currentTime, status?.duration, sleepEndsAt, sleepMinutes, sleptAt, saved, play, toggle, pause, stop, retry, seekBy, setSleep, setTab, seekTo, hasNext, hasPrev, playList, next, prev]);

  return <C.Provider value={value}>{children}</C.Provider>;
}
