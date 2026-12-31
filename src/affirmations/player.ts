// The Subliminal Affirmation player: which line shows, the voice that reads it, and the background sound under it.
// Where we are comes from the time played (locate in ./logic), checked four times a second and whenever the app comes
// back to the front, so a late timer in the background never puts the words and the voice out of step.
// Background sound: a Library track streamed from its own link on a player of our own, looping, with lock-screen
// controls, so playing carries on with the screen off. The shared Listen player is paused when this one starts.
// Silent mode: the line flashes and the same line is spoken very quietly at the same moment (the voice starts on the
// tick the line begins), over the track or, without one, the soft noise bed made in code (./noise).
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import * as Speech from 'expo-speech';
import { useAudioPlayer } from 'expo-audio';
import { useListen } from '@/listen/PlayerProvider';
import { lockScreenTaken } from '@/listen/trackButtonsNative';
import { flashAllowed, locate, mix, recordingId, sleepDue, voiceFor, voiceIn, type Line, type Prefs } from './logic';
import { noiseBedUri } from './noise';
import { CAN_SILENT_LINE, silentLine, silentOf } from '@/silent/make';
import type { SilentNow } from './bgvoiceStore';
import { langOf, voiceForText } from './speak';
import { useVoices } from './voices';

const TICK_MS = 250;

export type Player = {
  playing: boolean; done: boolean; slept: boolean;
  line: Line | null; index: number; order: Line[]; into: number; duration: number;
  volumes: ReturnType<typeof mix>;
  silentNow: SilentNow | null; // the completely silent line that is playing, for its bars
  sleepLeftMs: number | null;
  play: () => void; pause: () => void; stop: () => void; toggle: () => void; next: () => void; previous: () => void; restart: () => void;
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
  const volumes = useMemo(() => mix(prefs.mode === 'still' && !CAN_SILENT_LINE ? { ...prefs, mode: 'whisper' } : prefs), [prefs.mode, prefs.silentUnlocked, prefs.bg, prefs.voice, prefs.voiceVolume, prefs.bgVolume]);

  const setElapsed = useCallback((ms: number) => {
    clock.current.base = Math.max(0, ms);
    clock.current.since = Date.now();
    setNow(Date.now());
  }, []);

  // The phone's voices, when the voice may be asked for: a Punjabi or Hindi line is read only by a voice of its language.
  const voices = useVoices(voiceIn(volumes.mode, prefs.voice) !== 'off');
  const [silentNow, setSilentNow] = useState<SilentNow | null>(null);
  const turn = useRef(0);
  const stopVoice = useCallback(() => {
    turn.current++;
    setSilentNow(null);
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
    // One sound at a time: kirtan or radio in the shared player pauses while Subliminal Affirmation plays.
    if (listen.phase === 'playing' || listen.phase === 'buffering' || listen.phase === 'loading') listen.pause();
  }, [lines.length, pos.done, slept, listen]);

  // Kirtan or radio started while the affirmations play: they stop, and never play over it (H16).
  useEffect(() => { if (listen.phase === 'playing' && playingRef.current) pause(); }, [listen.phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = useCallback(() => (playingRef.current ? pause() : play()), [pause, play]);
  // Next and Previous start a new line, so they never come faster than 3 a second (no quick flashing in Silent mode).
  const lastSkip = useRef(0);
  const skipOk = () => { const now = Date.now(); if (!flashAllowed(lastSkip.current, now)) return false; lastSkip.current = now; return true; };
  const next = useCallback(() => { if (!skipOk()) return; const p = locate(lines, opts, elapsed()); setElapsed(p.start + p.duration); }, [lines, opts.speed, opts.shuffle, opts.loop, setElapsed]);
  const previous = useCallback(() => {
    if (!skipOk()) return;
    const p = locate(lines, opts, elapsed());
    // A few seconds into a line, previous starts it again; at its start, it goes back one.
    if (p.into > 2000 || p.start === 0) return setElapsed(p.start);
    setElapsed(locate(lines, opts, p.start - 1).start);
  }, [lines, opts.speed, opts.shuffle, opts.loop, setElapsed]);
  const restart = useCallback(() => { clock.current.sleepFrom = 0; setElapsed(0); }, [setElapsed]);
  // Stop always works: every sound is silenced at once (not only through the effects below), and the list goes back
  // to its first line.
  const stop = useCallback(() => {
    playingRef.current = false;
    setPlaying(false);
    stopVoice();
    try { bg.pause(); } catch {}
    clock.current = { base: 0, since: Date.now(), sleepFrom: 0 };
    setNow(Date.now());
  }, [stopVoice, bg]);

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
  // A Punjabi or Hindi line waits for the list of voices; an English one never did.
  const waits = voices === null && !!pos.line && langOf(pos.line.text) !== 'en';
  const lineKey = playing && pos.line && !waits ? `${pos.round}:${pos.index}:${pos.line.id}` : '';
  useEffect(() => {
    if (!lineKey || !pos.line) return;
    stopVoice();
    const how = voiceFor(voiceIn(volumes.mode, prefs.voice), recordingId(pos.line), recordings);
    if (!how || volumes.voice <= 0) return;
    const by = how.kind === 'speech' ? voiceForText(pos.line.text, voices) : null;
    if (how.kind === 'speech' && !by) return; // shown, not read: the page says so (VoiceNote)
    if (volumes.mode === 'still') {
      // Never the ordinary voice in its place: a line that cannot be made is left out.
      const my = turn.current, volume = volumes.voice;
      (how.kind === 'file' ? silentOf(how.uri) : silentLine(pos.line.text, by!.voice, prefs.speed === 'slow' ? 0.85 : 0.95)).then((s) => {
        if (my !== turn.current) return;
        voice.replace({ uri: s.uri }); voice.volume = volume; voice.play();
        setSilentNow({ levels: s.levels, startedAt: Date.now(), seconds: s.seconds });
      }).catch(() => {});
      return;
    }
    if (how.kind === 'file') {
      try { voice.replace({ uri: how.uri }); voice.volume = volumes.voice; voice.play(); } catch {}
    } else {
      Speech.speak(pos.line.text, { voice: by!.voice || undefined, language: by!.language, volume: volumes.voice, rate: prefs.speed === 'slow' ? 0.85 : 0.95 });
    }
  }, [lineKey, volumes.mode === 'still']);
  useEffect(() => { try { voice.volume = volumes.voice; } catch {} }, [voice, volumes.voice]);

  // The background sound: streamed from its link, looping, while playing. In Silent mode without a track, the noise
  // bed made in code loops instead, at its own low volume.
  const [noiseUrl, setNoiseUrl] = useState('');
  const wantNoise = volumes.noise > 0;
  useEffect(() => { if (wantNoise && !noiseUrl) noiseBedUri().then(setNoiseUrl).catch(() => {}); }, [wantNoise, noiseUrl]);
  const bgUrl = prefs.bg?.url ?? (wantNoise ? noiseUrl : '');
  const bgVolume = prefs.bg ? volumes.bg : volumes.noise;
  const bgTitle = prefs.bg?.title ?? 'Soft noise';
  const loadedUrl = useRef('');
  useEffect(() => {
    try {
      if (!playing || !bgUrl) { bg.pause(); return; }
      if (loadedUrl.current !== bgUrl) {
        bg.replace({ uri: bgUrl, name: bgTitle });
        loadedUrl.current = bgUrl;
        lockScreenTaken(); // kirtan's Next and Previous leave the lock screen
        bg.setActiveForLockScreen(true, { title: 'Positive affirmations', artist: bgTitle, albumTitle: 'Sangat Saathi' });
      }
      bg.loop = true;
      bg.volume = bgVolume;
      bg.play();
    } catch {}
  }, [playing, bgUrl, bg]);
  useEffect(() => { try { bg.volume = bgVolume; } catch {} }, [bg, bgVolume]);

  // Leaving the player stops everything it started.
  useEffect(() => () => {
    turn.current++;
    Speech.stop().catch(() => {});
    try { bg.pause(); bg.clearLockScreenControls(); } catch {}
    try { voice.pause(); } catch {}
  }, [bg, voice]);

  return {
    playing, done: pos.done && !playing, slept,
    line: pos.line, index: pos.index, order: pos.order, into: pos.into, duration: pos.duration,
    volumes, silentNow,
    sleepLeftMs: prefs.sleepMinutes > 0 ? Math.max(0, prefs.sleepMinutes * 60000 - played) : null,
    play, pause, stop, toggle, next, previous, restart,
  };
}
