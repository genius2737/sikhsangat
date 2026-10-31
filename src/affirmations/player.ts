// The Positive Words player: which line shows, the voice that reads it, and the background sound under it.
// Where we are comes from the time played (locate in ./logic), checked four times a second and whenever the app comes
// back to the front, so a late timer in the background never puts the words and the voice out of step.
// Background sound: a Library track streamed from its own link on a player of our own, looping, with lock-screen
// controls, so playing carries on with the screen off. The shared Listen player is paused when this one starts.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import * as Speech from 'expo-speech';
import { useAudioPlayer } from 'expo-audio';
import { useListen } from '@/listen/PlayerProvider';
import { locate, mix, sleepDue, voiceFor, type Line, type Prefs } from './logic';

const TICK_MS = 250;

export type Player = {
  playing: boolean; done: boolean; slept: boolean;
  line: Line | null; index: number; order: Line[]; into: number; duration: number;
  volumes: ReturnType<typeof mix>;
  sleepLeftMs: number | null;
  play: () => void; pause: () => void; toggle: () => void; next: () => void; previous: () => void; restart: () => void;
};

export function useAffirmationPlayer(lines: Line[], prefs: Prefs, recordings: Record<string, string>): Player {
  const listen = useListen();
  const bg = useAudioPlayer(null, { updateInterval: 1000 });
  const voice = useAudioPlayer(null);
  const [playing, setPlaying] = useState(false);
  const [slept, setSlept] = useState(false);
  const [, setNow] = useState(0);
  // elapsed = base + (playing ? now - since : 0). sleepFrom: elapsed when the sleep timer was set or play started.
  const clock = useRef({ base: 0, since: 0, sleepFrom: 0 });
  const seed = useRef(Math.floor(Math.random() * 1e6) + 1);
  const playingRef = useRef(false);
  playingRef.current = playing;

  const elapsed = () => clock.current.base + (playingRef.current ? Date.now() - clock.current.since : 0);
  const opts = { speed: prefs.speed, shuffle: prefs.shuffle, loop: prefs.loop, seed: seed.current };
  const pos = locate(lines, opts, elapsed());
  const volumes = useMemo(() => mix(prefs), [prefs.mode, prefs.silentUnlocked, prefs.bg, prefs.voice, prefs.voiceVolume, prefs.bgVolume]);

  const setElapsed = useCallback((ms: number) => {
    clock.current.base = Math.max(0, ms);
    clock.current.since = Date.now();
    setNow(Date.now());
  }, []);

  const stopVoice = useCallback(() => {
    Speech.stop().catch(() => {});
    try { voice.pause(); } catch {}
  }, [voice]);

  const pause = useCallback(() => {
    if (!playingRef.current) return;
    clock.current.base = elapsed();
    playingRef.current = false;
    setPlaying(false);
    stopVoice();
  }, [stopVoice]);

  const play = useCallback(() => {
    if (!lines.length) return;
    if (pos.done) clock.current.base = 0;
    clock.current.since = Date.now();
    if (slept || pos.done) clock.current.sleepFrom = clock.current.base;
    setSlept(false);
    playingRef.current = true;
    setPlaying(true);
    // One sound at a time: kirtan or radio in the shared player pauses while Positive Words plays.
    if (listen.phase === 'playing' || listen.phase === 'buffering' || listen.phase === 'loading') listen.pause();
  }, [lines.length, pos.done, slept, listen]);

  const toggle = useCallback(() => (playingRef.current ? pause() : play()), [pause, play]);
  const next = useCallback(() => { const p = locate(lines, opts, elapsed()); setElapsed(p.start + p.duration); }, [lines, opts.speed, opts.shuffle, opts.loop, setElapsed]);
  const previous = useCallback(() => {
    const p = locate(lines, opts, elapsed());
    // A few seconds into a line, previous starts it again; at its start, it goes back one.
    if (p.into > 2000 || p.start === 0) return setElapsed(p.start);
    setElapsed(locate(lines, opts, p.start - 1).start);
  }, [lines, opts.speed, opts.shuffle, opts.loop, setElapsed]);
  const restart = useCallback(() => { clock.current.sleepFrom = 0; setElapsed(0); }, [setElapsed]);

  // A new list or a new speed starts from the top, so the lines never jump around.
  useEffect(() => { clock.current = { base: 0, since: Date.now(), sleepFrom: 0 }; setNow(Date.now()); }, [lines, prefs.speed, prefs.shuffle, prefs.loop]);
  // Changing the sleep timer counts from now.
  useEffect(() => { clock.current.sleepFrom = elapsed(); }, [prefs.sleepMinutes]);

  // The clock: re-render four times a second while playing, and when the app comes back to the front.
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setNow(Date.now()), TICK_MS);
    const app = AppState.addEventListener('change', (s) => { if (s === 'active') setNow(Date.now()); });
    return () => { clearInterval(id); app.remove(); };
  }, [playing]);

  // The end of the list (without loop) and the sleep timer stop playing.
  const played = elapsed() - clock.current.sleepFrom;
  useEffect(() => {
    if (!playing) return;
    if (pos.done) pause();
    else if (sleepDue(prefs.sleepMinutes, played)) { pause(); setSlept(true); }
  });

  // The voice reads each new line once, as it appears.
  const lineKey = playing && pos.line ? `${pos.round}:${pos.index}:${pos.line.id}` : '';
  useEffect(() => {
    if (!lineKey || !pos.line) return;
    stopVoice();
    const how = voiceFor(prefs.voice, pos.line.id, recordings);
    if (!how || volumes.voice <= 0) return;
    if (how.kind === 'file') {
      try { voice.replace({ uri: how.uri }); voice.volume = volumes.voice; voice.play(); } catch {}
    } else {
      Speech.speak(pos.line.text, { volume: volumes.voice, rate: prefs.speed === 'slow' ? 0.85 : 0.95 });
    }
  }, [lineKey]);
  useEffect(() => { try { voice.volume = volumes.voice; } catch {} }, [voice, volumes.voice]);

  // The background sound: streamed from its link, looping, while playing.
  const bgUrl = prefs.bg?.url ?? '';
  const loadedUrl = useRef('');
  useEffect(() => {
    try {
      if (!playing || !bgUrl) { bg.pause(); return; }
      if (loadedUrl.current !== bgUrl) {
        bg.replace({ uri: bgUrl, name: prefs.bg?.title });
        loadedUrl.current = bgUrl;
        bg.setActiveForLockScreen(true, { title: 'Positive Words', artist: prefs.bg?.title ?? '', albumTitle: 'Sangat Saathi' });
      }
      bg.loop = true;
      bg.volume = volumes.bg;
      bg.play();
    } catch {}
  }, [playing, bgUrl, bg]);
  useEffect(() => { try { bg.volume = volumes.bg; } catch {} }, [bg, volumes.bg]);

  // Leaving the player stops everything it started.
  useEffect(() => () => {
    Speech.stop().catch(() => {});
    try { bg.pause(); bg.clearLockScreenControls(); } catch {}
    try { voice.pause(); } catch {}
  }, [bg, voice]);

  return {
    playing, done: pos.done && !playing, slept,
    line: pos.line, index: pos.index, order: pos.order, into: pos.into, duration: pos.duration,
    volumes,
    sleepLeftMs: prefs.sleepMinutes > 0 ? Math.max(0, prefs.sleepMinutes * 60000 - played) : null,
    play, pause, toggle, next, previous, restart,
  };
}
