// One shared audio player for the whole app (Listen screen, mini player, Home card).
// Background playback: audio mode below + the expo-audio config plugin (UIBackgroundModes audio, Android media service).
// Lock-screen / notification controls: AudioPlayer.setActiveForLockScreen, and Next / Previous there and on headsets by
// ./trackButtons (docs/LOCK-SCREEN.md).
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { makeResume, resumeAt, shouldWrite, type Resume } from './resume';
import { loadResume, onResumeCleared, saveResume } from './resumeStore';
import { requestNotificationPermissionsAsync, setAudioModeAsync, useAudioPlayer, type AudioStatus } from 'expo-audio';
import {
  EMPTY_SAVED, LOAD_TIMEOUT_MS, NO_TRIES, STATION_RETRIES, afterDrop, STALL_MS, STATION_RETRY_MS, autoRetry, isRecording, parseSaved, phaseOf, reportOf, subtitle, triesAfterStart, triesOf, webReport,
  type ListenItem, type ListenKind, type Phase, type Saved, type StationTries,
} from './logic';
import { reportFailure } from './report';
import { attach as attachSession, metaOf, sessionOf, setPositionState } from './mediaSession';
import { sound } from './oneSound';
import { buttonsFor, lockScreen, pressGate, soundHold } from './trackButtons';
import { nativeButtons, onLockScreenTaken, onTrackButton } from './trackButtonsNative';
import type { BoostState } from './boost';
import { applyBoost, primeBoost, boostAvailable } from './boostAudio';
import { DEFAULT_VOLUME, VOLUME_KEY, effectiveGain, parseVolume, setLevel, trackGain as gainFor, volumeSupportOf, type VolumeSetting, type VolumeSupport } from './volume';
import { API_URL, useContent } from '@/content';
import {
  DEFAULT_END, END_OF_LIST, effectiveMode, joined, MAX_SKIPS, nearEnd, RESTART_AT, SEEK_STEP, STOP_AFTER_SKIPS, afterFailure, backTo, nextOf, onEnd, parseModes, prevOf, previousRestarts, pushHistory, seekTarget, skipNote,
  type Collection, type EndMode, type EndModes, type QueueMore,
} from './queue';
import { isSilentError, longest, offered, playsSilent, possible, SILENT_KEY, SILENT_TEXT, whyOf, type Why } from '@/silent/choice';
import { CAN_SILENT, KEEPS_PITCH, canRead, live, trackEnv } from '@/silent/trackEnv';
import { silentTracks } from '@/silent/tracks';
import type { Levels } from '@/silent/Bars';
import { afterLines, afterPiece, bounds, changed, cleanSpeed, ofRounds, placedAt, roundsWait, wordSpeed, type Piece, type Rounds } from './rounds';

export const LISTEN_KEY = 'sangat-saathi:listen:v1';
// v2: v1 had kept the old defaults with every choice (kirtan on Shuffle, or on Stop after Repeat was turned off).
export const MODES_KEY = 'sangat-saathi:listen-modes:v2';
// Back and Forward inside a recording (the lock screen uses the same step).
export const SEEK_SECONDS = SEEK_STEP;

type Listen = {
  item: ListenItem | null;
  phase: Phase;
  error: string | null; // raw native message, or 'timeout'
  stalled: boolean; // buffering for a long time; offer a retry
  retrying: boolean; // a station failed and is being tried again by itself
  currentTime: number;
  duration: number;
  sleepEndsAt: number | null;
  sleepMinutes: number | null; // the option picked, for the selected pill
  sleptAt: number | null; // set when the sleep timer paused playback
  saved: Saved;
  resume: Resume | null; // feat_resume_listening: where the last recording stopped (this phone only)
  playResume: (it: ListenItem) => void; // play it from the saved position (from the start when none)
  play: (it: ListenItem) => void;
  toggle: () => void;
  pause: () => void;
  stop: () => void;
  retry: () => void;
  seekBy: (seconds: number) => void;
  seekTo: (seconds: number) => void;
  // The list a track was started from (a Kirtan library view, a Library album, a vyakhya series), for Next, Previous,
  // the queue picker and playing on when a track ends (src/listen/queue.ts).
  hasNext: boolean;
  hasPrev: boolean;
  queue: ListenItem[];
  collection: Collection;
  repeatAll: boolean; // feat_repeat_all is on: the Repeat all choice is offered
  endMode: EndMode; // what happens when the current recording ends, for this collection
  setEndMode: (m: EndMode) => void;
  note: string | null; // "Skipped a recording that would not play", "End of the list.", the stop message after MAX_SKIPS
  // more: the pages after these, for a list longer than what is loaded (queue.ts pagesAfter).
  playList: (items: ListenItem[], index: number, opts?: { collection?: Collection; auto?: boolean; more?: QueueMore }) => void;
  playAt: (key: string) => void; // pick a track from the queue directly
  // One shabad again and again, a set number of times (src/listen/rounds.ts). onRound is called after each time through.
  rounds: Rounds | null;
  playRounds: (r: Rounds, onRound: (tag: string) => void, at?: number) => void; // at: seconds, to go on from there
  // Another voice, speed or number while the repeat of this shabad (tag) plays: it goes on with what is left. Nothing happens to
  // the repeat of any other shabad.
  changeRounds: (tag: string, to: { pieces?: Piece[]; speed?: number; total?: number }) => void;
  next: () => void;
  prev: () => void;
  setSleep: (minutes: number | null) => void;
  volume: number; // 0 to 1, the karaoke mix: the track's level (lowered to sing over it). Not the listener's Volume.
  setVolume: (v: number) => void;
  // Practice speed (feat_sing_slow, src/library/KirtanSpeed.tsx): 1 is normal; slower keeps the pitch. Not saved: a new
  // track always starts at normal speed.
  speed: number;
  setSpeed: (v: number) => void;
  // Music only (feat_sing_backing, src/library/KirtanBacking.tsx): play the same track from another address (its
  // music-only copy, or back to the recording) from the same moment, playing or paused as it was. The track stays the
  // same item (same key, lines, tune guide, speed and queue); only what is heard changes.
  swapSource: (url: string) => void;
  // Sing (app/sing/[id].tsx): play a track from another address from its first moment (its music-only copy), as if
  // swapSource had been chosen: the track stays the same item, and With the ragi brings the recording's own address back.
  playAs: (it: ListenItem, url: string) => void;
  // The listener's own Volume (src/listen/volume.ts): saved, changes only the app's sound.
  appVolume: number;
  muted: boolean;
  setAppVolume: (v: number) => void;
  setMuted: (m: boolean) => void;
  volumeSupport: VolumeSupport; // 'mute-only' where the browser ignores a page's volume (iPhone / iPad web)
  evenVolume: boolean; // the Even volume switch (request B), on by default
  setEvenVolume: (on: boolean) => void;
  trackGain: number; // the even-volume gain applied to the current recording, 1 when off or not measured
  boost: boolean; // the Louder switch (src/listen/boost.ts), off by default
  setBoost: (on: boolean) => void;
  boostAvailable: boolean; // the website on a computer or Android; not the phone app or iPhone / iPad
  boostState: BoostState; // 'blocked': on, but this recording cannot be boosted
  // What is known about the current recording's loudness: measured (with its numbers), not measured, still asking, or
  // not a recording that can be measured (radio, a station, a non-Library list).
  loudness: { state: 'measured'; lufs: number; target: number } | { state: 'not-measured' | 'asking' | 'unavailable' | 'n/a' };
  playFrom: (seconds: number) => void; // seek there and play (sing along, hear a take back)
  setTab: (tab: ListenKind) => void;
  // Normal sound or Silent (feat_silent_sound, src/silent/choice.ts, docs/SILENT-SOUND.md). step is null while the recording
  // plays with its normal sound; everything else of this player goes by the recording itself, never by the made file.
  silent: {
    offered: boolean; // the choice is there for this recording
    step: null | 'making' | 'on' | 'failed';
    why?: Why; // of 'failed'
    levels: Levels; // of the bars
    at: () => number; // seconds into the recording while it sounds, else -1
    set: (on: boolean) => void; // the same place, playing or paused as it was
  };
  playAloud: (it: ListenItem) => void; // always heard, whatever is chosen (the alarm)
};

// One for the whole app, so that what was made stays while the pages change.
const tracks = silentTracks(trackEnv);

const C = createContext<Listen | null>(null);

// How often the player was made quiet (Pause, the sleep timer, another sound of the app). Next ragi looks at it: recordings that
// arrive after that are not started any more (./useRagi.ts).
let hushes = 0;
export const hushCount = () => hushes;

export function useListen() {
  const v = useContext(C);
  if (!v) throw new Error('useListen must be used inside <ListenProvider>');
  return v;
}

// On the web expo-audio's play() drops the browser's promise, so a start the browser blocks (no tap yet, e.g. the alarm
// screen) was an uncaught error. The screen's own Play button still starts it.
function playSafely(player: { play: () => void }) {
  const media = (player as { media?: HTMLMediaElement }).media;
  if (Platform.OS === 'web' && media) {
    media.play = () => { const p = HTMLMediaElement.prototype.play.call(media); p.catch(() => {}); return p; };
  }
  player.play();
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
  const resumeOn = useContent().on('resume_listening');
  const [resume, setResume] = useState<Resume | null>(null);
  const resumeRef = useRef<Resume | null>(null);
  const pendingFrom = useRef(0); // seconds to jump to once the track has loaded
  const pendingKey = useRef(''); // the track that jump is for
  // Music only (swapSource): per track key, the recording's own address and the address chosen instead. Play, Repeat
  // one, Prev and the queue keep the chosen one for that track; the Continue card always keeps the recording's own.
  const sources = useRef(new Map<string, { original: string; url: string }>());
  // While a swapped source loads, the position it will jump to, so the lines, tune and turns never see 0:00.
  const [swapAt, setSwapAt] = useState<number | null>(null);
  const itemRef = useRef<ListenItem | null>(null);
  const sleepRef = useRef<number | null>(null);
  const wasPlaying = useRef(false);
  const askedNotify = useRef(false);
  const [queue, setQueue] = useState<ListenItem[]>([]);
  const queueRef = useRef<ListenItem[]>([]);
  const moreRef = useRef<QueueMore | null>(null); // the pages of this list that are not loaded yet
  const asking = useRef<QueueMore | null>(null);
  const shuffleAsked = useRef(-1);
  // Called when a track ends; set below once `start` exists. A ref so the status listener never holds a stale queue.
  const onFinish = useRef<() => void>(() => {});
  const startRef = useRef<(it: ListenItem, auto?: boolean) => void>(() => {});
  const [collection, setCollection] = useState<Collection>('other');
  const collectionRef = useRef<Collection>('other');
  const [modes, setModes] = useState<EndModes>(DEFAULT_END);
  const modesRef = useRef<EndModes>(DEFAULT_END);
  const repeatAll = useContent().on('repeat_all'); // on() adds the feat_ prefix itself
  const allowAllRef = useRef(false);
  allowAllRef.current = repeatAll;
  const loadedModes = useRef(false);
  const historyRef = useRef<string[]>([]);
  const [rounds, setRoundsState] = useState<Rounds | null>(null);
  const roundsRef = useRef<Rounds | null>(null);
  const roundsPlaced = useRef(false); // the piece now loaded has been sent to its beginning
  const roundsMoved = useRef(0); // until when the listener's own move along the recording is still being reported
  const roundsQuiet = useRef(0); // right after a seek the player still reports the old moment
  const onRound = useRef<(tag: string) => void>(() => {});
  const setRounds = useCallback((r: Rounds | null) => { roundsRef.current = r; setRoundsState(r); }, []);
  const roundsStep = useRef<(s: AudioStatus) => boolean>(() => false); // set below once `start` exists
  const failedRef = useRef<Set<string>>(new Set());
  const skipsRef = useRef(0); // tracks skipped in a row because they would not play
  const autoRef = useRef(false); // the current track was reached by playing on, not by a tap
  const [note, setNote] = useState<string | null>(null);
  // The phone's lock screen, notification and headset buttons (./trackButtons).
  const lock = useMemo(() => lockScreen(player, nativeButtons(player), metaOf), [player]);
  const [gate] = useState(() => pressGate());
  // Android: a call must stop the recording also after a jump or a slow moment (soundHold in ./trackButtons).
  const hold = useMemo(() => soundHold(player, Platform.OS === 'android'), [player]);
  // One sound at a time (./oneSound): this player pauses when any other sound of the app starts, and stops them when it does.
  const quiet = useRef(() => {});
  // Silent. chosenRef is the person's choice, kept on the phone; silentSound what it comes to for the recording that is loaded.
  const silentOn = useContent().on('silent_sound');
  const chosenRef = useRef<boolean | null>(null); // null: nothing chosen since the app opened
  const canSilent = useRef(false);
  canSilent.current = silentOn && CAN_SILENT;
  const aloudKey = useRef(''); // the recording that was started to be heard: singing with it, the alarm
  type SilentSound = { step: 'making' | 'on' | 'failed'; why?: Why; levels: string; seconds: number; live?: boolean };
  const [silentSound, setSilentSound] = useState<SilentSound | null>(null);
  // While the silent sound is being made, or could not be, the player still holds what was there before: it is mute, and
  // nothing it reports counts. Never the normal sound in its place, not even for a moment.
  const held = useRef<'' | 'making' | 'failed'>('');
  // Silent while it plays (src/silent/trackEnv.ts live): whether the player moves the sound up now. Told before a recording is loaded.
  const liveOn = useRef(false);
  const setLive = useCallback((on: boolean) => {
    if (liveOn.current === on) return true;
    if (!live?.set(player, on)) return false;
    liveOn.current = on;
    return true;
  }, [player]);
  const making = useRef(0); // the newest wish: what was asked for before it is not played any more
  const ahead = useRef<{ from: string; mode: EndMode; it: ListenItem } | null>(null); // the next of the list, made ahead of its time
  const [turn] = useState(() => sound(() => quiet.current()));
  useEffect(() => turn.off, [turn]);
  // Made quiet since the last start. A failure that is reported only after that (a station that was still loading) neither tries
  // it again nor goes on to the next recording.
  const hushed = useRef(false);
  // Every play that the app itself decides on goes through here.
  const playNow = useCallback(() => { hushed.current = false; turn.starts(); hold.chosen(); playSafely(player); }, [player, hold, turn]);
  // Which of Next and Previous the list has for this item right now (the same rule as hasNext and hasPrev below).
  const lockButtons = (it: ListenItem) => {
    const mode = effectiveMode(modesRef.current[collectionRef.current], allowAllRef.current);
    const p = { queue: queueRef.current, current: it, history: historyRef.current, failed: failedRef.current, rand: () => 0 };
    return buttonsFor({ kind: it.kind, hasNext: !!nextOf(mode, p), hasPrev: !!prevOf(mode, p) });
  };
  // Just after a seek from the app the player reports "not playing" while it loads the new position (on the web the
  // media element drops its ready state). For up to SEEK_GRACE_MS that counts as buffering, ended early by the first
  // "playing" status. A "not playing" held back that way is checked again when the window ends, so a real pause (lock
  // screen, headphones, a call) inside it is still seen, at most SEEK_GRACE_MS late.
  const seekGrace = useRef(0);
  const heldBack = useRef(false);
  const lastStatus = useRef<AudioStatus | null>(null);
  const graceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const SEEK_GRACE_MS = 3000;
  // Bumped by every start, pause and stop, so a play waiting for its seek (playFrom, Repeat) is dropped if the
  // listener paused or changed track meanwhile.
  const playToken = useRef(0);
  const hush = useCallback(() => { hushes++; hushed.current = true; playToken.current++; player.pause(); setWant(false); }, [player]);
  // The level and Mute to give a new source the moment it is made (set every render, below), so a track never starts
  // loud for a moment before the effect applies them (review finding 3, 29 Nov 2026).
  const gainRef = useRef(1);
  const mutedRef = useRef(true);
  const armGrace = useCallback(() => {
    seekGrace.current = Date.now() + SEEK_GRACE_MS;
    if (graceTimer.current) clearTimeout(graceTimer.current);
    graceTimer.current = setTimeout(() => {
      graceTimer.current = null;
      const s = lastStatus.current;
      if (heldBack.current && s && s.isLoaded && !s.playing && !s.isBuffering) setWant(false);
      heldBack.current = false;
    }, SEEK_GRACE_MS + 100);
  }, []);
  useEffect(() => () => { if (graceTimer.current) clearTimeout(graceTimer.current); }, []);

  useEffect(() => {
    AsyncStorage.getItem(MODES_KEY)
      .then((raw) => { const m = parseModes(raw, true); modesRef.current = m; setModes(m); })
      .catch(() => {})
      .finally(() => { loadedModes.current = true; });
  }, []);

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
    hush(); // also a station that is about to be tried again stays quiet
    setSleptAt(Date.now());
  }, [hush]);
  // Checked from a timer, from every status update (these keep arriving in the background while audio plays)
  // and when the app comes back to the foreground, so a delayed JS timer can't keep the audio going.
  const checkSleep = useCallback(() => {
    if (sleepRef.current != null && Date.now() >= sleepRef.current) sleepNow();
  }, [sleepNow]);

  const stationTries = useRef<StationTries>(NO_TRIES);
  const drops = useRef<StationTries>(NO_TRIES); // how often this station's stream closed by itself soon after it began
  useEffect(() => {
    const sub = player.addListener('playbackStatusUpdate', (told: AudioStatus) => {
      const s = Platform.OS === 'web' ? webReport(told, (player as { media?: HTMLMediaElement }).media) : told;
      if (held.current) { if (s.playing) player.pause(); checkSleep(); return; } // Play on the lock screen meanwhile, too
      setStatus(s);
      lastStatus.current = s;
      if (itemRef.current) hold.heard(s);
      if (s.playing) { seekGrace.current = 0; heldBack.current = false; }
      if (s.error) {
        setError(s.error);
        setWant(false);
        setSwapAt(null);
      }
      // Play/pause from the lock screen, headphones or an interruption (phone call) changes what the listener wants.
      // The dead-link count resets only once a track has really played (past its first second). On the web expo-audio
      // reports playing as soon as play() is called, before a dead source fails, which once reset it on every track.
      if (s.playing && s.isLoaded && s.currentTime > 1) skipsRef.current = 0;
      // The same for a station's tries: on the web a silent one was counted as playing at every try, so it was tried for ever and
      // "Try again" with its plain sentence never came.
      if (s.playing && s.isLoaded && (Platform.OS !== 'web' || s.currentTime > 1)) stationTries.current = NO_TRIES;
      if (s.playing !== wasPlaying.current) {
        // Also Play on the lock screen or a headset. Not a late report of a start that has been paused since: it would stop the
        // sound that paused it.
        if (s.playing) { setWant(true); if (!player.paused) { hushed.current = false; turn.starts(); } }
        // Inside the window after an app seek: held back and checked again when it ends (armGrace).
        else if (s.isLoaded && !s.isBuffering) {
          if (Date.now() > seekGrace.current) setWant(false);
          else heldBack.current = true;
        }
        wasPlaying.current = s.playing;
      }
      if (roundsRef.current && roundsStep.current(s)) { checkSleep(); return; }
      if (s.didJustFinish && itemRef.current?.kind === 'radio') {
        const it = itemRef.current, quiet = hushed.current;
        setWant(false);
        checkSleep(); // the sleep timer may end at this very moment
        if (quiet || hushed.current) return;
        const { again, n } = afterDrop(s.currentTime, triesOf(drops.current, it.key));
        drops.current = { key: it.key, n };
        if (again) { startRef.current(it, true); return; }
        stationTries.current = { key: it.key, n: STATION_RETRIES }; // it was tried again already: the plain message now
        setError('ended');
        return;
      }
      if (s.didJustFinish) {
        setWant(false);
        player.seekTo(0).catch(() => {});
        onFinish.current();
      }
      checkSleep();
    });
    return () => sub.remove();
  }, [player, checkSleep, hold, turn]);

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

  // Anything of the app's own lists that failed to play here is counted once per attempt, for the dashboard (report.ts).
  const reported = useRef(0);
  useEffect(() => {
    if (phase !== 'error' || !item || reported.current === attempt || roundsTries.current > 0 || isSilentError(error) || silentSound) return; // a repeat that keeps trying is told once
    reported.current = attempt;
    reportFailure(reportOf(item), error);
  }, [phase, item, error, attempt]);

  // A station that fails is tried again by itself (STATION_RETRIES, STATION_RETRY_MS) before the message shows; a tap
  // on Play or Try again starts the count afresh. Recordings are never retried by themselves.
  const [retrying, setRetrying] = useState(false);
  useEffect(() => {
    if (phase !== 'error' || !item) { setRetrying(false); return; }
    const n = triesOf(stationTries.current, item.key);
    if (hushed.current || !autoRetry(item.kind, n)) { setRetrying(false); return; }
    setRetrying(true);
    const it = item, tok = playToken.current;
    const id = setTimeout(() => {
      // Paused meanwhile, by the sleep timer or because another sound of the app started: it does not come back by itself.
      if (playToken.current !== tok) { setRetrying(false); return; }
      stationTries.current = { key: it.key, n: n + 1 };
      start(it, true);
    }, STATION_RETRY_MS);
    return () => clearTimeout(id);
  }, [phase, item, attempt]); // eslint-disable-line react-hooks/exhaustive-deps

  // A shabad that is being repeated is not given up when the internet or the server goes away for a while: it is tried again
  // and again, and the count goes on from where it was (src/listen/rounds.ts). Stop ends it.
  const roundsTries = useRef(0), roundsAt = useRef(0);
  useEffect(() => {
    if (!item || hushed.current || !roundsRef.current || !ofRounds(roundsRef.current, item.key) || !(phase === 'error' || stalled)) return;
    setRetrying(true);
    const it = item, tok = playToken.current;
    const id = setTimeout(() => {
      if (playToken.current !== tok) { setRetrying(false); return; } // paused meanwhile, as above
      if (!roundsRef.current || !ofRounds(roundsRef.current, it.key)) return;
      roundsTries.current++;
      start(it, true);
    }, roundsWait(roundsTries.current));
    return () => clearTimeout(id);
  }, [phase, stalled, item, attempt]); // eslint-disable-line react-hooks/exhaustive-deps

  // Watchdog: a stream that never starts is an error; a long stall offers a retry.
  useEffect(() => {
    if (silentSound?.step === 'making') { setStalled(false); return; } // making it takes as long as it takes (it has limits of its own)
    if (phase !== 'loading' && phase !== 'buffering') { setStalled(false); return; }
    const id = setTimeout(() => {
      if (phase === 'loading') {
        player.pause();
        setWant(false);
        setError('timeout');
      } else setStalled(true);
    }, phase === 'loading' ? LOAD_TIMEOUT_MS : STALL_MS);
    return () => clearTimeout(id);
  }, [phase, attempt, player, silentSound?.step]);

  // Second watchdog, on the position itself (C-2 tester): expo-audio's web player reports playing and loaded as soon as
  // play() is called, so a link that is accepted and never answers sat on "Playing" for good. If the position has not
  // moved for LOAD_TIMEOUT_MS while "playing", it never started: an error with Retry. Stuck later on: offer a retry.
  const lastMove = useRef({ t: -1, at: Date.now() });
  // Has this track played at all in this attempt? Only one that never moved is an error; a seek back near the start
  // that then stalls is a stall with Retry (C-4 review).
  const everMoved = useRef(false);
  useEffect(() => { everMoved.current = false; }, [item?.key, attempt]);
  useEffect(() => {
    const ct = status?.currentTime ?? 0;
    if (Math.abs(ct - lastMove.current.t) > 0.05) {
      // Playing forward a little, not a jump (a seek or a resumed position is not proof the stream plays).
      if (lastMove.current.t >= 0 && ct > lastMove.current.t && ct - lastMove.current.t < 2) everMoved.current = true;
      lastMove.current = { t: ct, at: Date.now() };
      setStalled(false);
    }
  }, [status?.currentTime]);
  useEffect(() => {
    if (phase !== 'playing') return;
    lastMove.current = { t: status?.currentTime ?? 0, at: Date.now() };
    const id = setInterval(() => {
      const still = Date.now() - lastMove.current.at;
      if (!everMoved.current && still > LOAD_TIMEOUT_MS) { player.pause(); setWant(false); setError('timeout'); }
      else if (everMoved.current && still > STALL_MS) setStalled(true);
    }, 1000);
    return () => clearInterval(id);
  }, [phase, attempt, player]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!resumeOn) { resumeRef.current = null; setResume(null); return; }
    loadResume().then((r) => { if (!resumeRef.current) { resumeRef.current = r; setResume(r); } });
  }, [resumeOn]);
  // Jump to the saved position once the resumed track has loaded.
  useEffect(() => {
    if (pendingFrom.current > 0 && status?.isLoaded) {
      const to = pendingFrom.current;
      pendingFrom.current = 0;
      if (pendingKey.current !== itemRef.current?.key) { setSwapAt(null); return; }
      armGrace();
      player.seekTo(to).then(() => setSwapAt(null), () => setSwapAt(null));
    }
  }, [status?.isLoaded, player, armGrace]);
  // Save the position about every 10 s while a recording plays, and once when it is paused.
  useEffect(() => {
    if (!resumeOn || !item || !isRecording(item.kind) || !status?.isLoaded || pendingFrom.current > 0) return;
    const pos = Math.floor(status.currentTime);
    const prev = resumeRef.current;
    const due = phase === 'paused' ? !(prev && prev.key === item.key && prev.pos === pos) && shouldWrite(null, item.key, pos) : shouldWrite(prev, item.key, pos);
    if (!due) return;
    // The Continue card keeps what it needs to play the recording again when it is not a Listen row (Kirtan library,
    // Library, Sehaj, vyakhya): only an https address; a saved copy on the phone is found by the offline store.
    // A saved copy plays from a file:// address: the https copy kept earlier for this track stays.
    const own = sources.current.get(item.key); // Music only: the Continue card keeps the recording's own address
    const base = own && own.url === item.url ? { ...item, url: own.original } : item;
    const keep = /^https:\/\//i.test(base.url) ? base : prev && prev.key === item.key ? prev.item : undefined;
    const r = makeResume(item.key, item.kind, pos, status.duration || 0, Date.now(), keep);
    resumeRef.current = r;
    setResume(r);
    saveResume(r);
  }, [resumeOn, item, phase, status?.isLoaded, status?.currentTime, status?.duration]);

  // Loads this recording into the player, in the sound that is chosen. go: play it (else it waits, paused). seconds: its length,
  // when it is known. first: it is a new one, so the lock screen gets its title.
  const put = useCallback((it: ListenItem, go: boolean, seconds: number, first: boolean) => {
    const tok = ++making.current;
    const begin = (uri: string, alive = false) => {
      const still = held.current === 'making';
      held.current = '';
      wasPlaying.current = false;
      hold.change();
      // Paused first: on the web expo-audio's replace() would otherwise start the new element itself, at volume 1 and
      // unmuted, before the next line sets its level (tester finding, 29 Nov). playNow() below starts it at the right level.
      try { player.pause(); } catch {}
      if (!alive) setLive(false);
      player.replace({ uri, name: it.title });
      // The silent sound has its level in itself (src/rakhya/silent.ts LEVEL).
      try { player.volume = still ? 1 : gainRef.current; player.muted = still ? false : mutedRef.current; } catch {}
      if (first) lock.show(it, lockButtons(it));
      if (go) { playNow(); setWant(true); } else setWant(false);
    };
    const silent = playsSilent({ on: canSilent.current, can: CAN_SILENT, recording: isRecording(it.kind), rounds: !!roundsRef.current, chosen: !!chosenRef.current, aloud: aloudKey.current === it.key });
    if (!silent) { held.current = ''; tracks.need([]); setSilentSound(null); begin(it.url); return; }
    held.current = 'making';
    try { player.pause(); player.volume = 0; player.muted = true; } catch {}
    hushed.current = !go;
    setWant(go);
    setSilentSound({ step: 'making', levels: '', seconds });
    tracks.need([it.url]);
    const sounds = (s: SilentSound, uri: string) => {
      go = !hushed.current; // paused or played meanwhile
      setStatus(null);
      setSilentSound(s);
      setAttempt((a) => a + 1);
      try { begin(uri, s.live); } catch (e) { setWant(false); setError(String(e)); }
    };
    tracks.get(it.url, seconds).then((s) => {
      if (tok === making.current) sounds({ step: 'on', levels: s.levels, seconds: s.seconds }, s.uri);
    }, (e) => {
      if (tok !== making.current) return;
      let why = whyOf(e);
      // Too long to be made ahead: made while it plays. The player is mute until the phone has said that it does so.
      if (why === 'long' && live) {
        if (setLive(true)) { sounds({ step: 'on', levels: '', seconds, live: true }, it.url); return; }
        why = 'read';
      }
      held.current = 'failed';
      setSilentSound({ step: 'failed', why, levels: '', seconds });
      setWant(false);
      setError(`silent:${why}`);
    });
  }, [player, lock, playNow, setLive]); // lockButtons reads refs only

  const start = useCallback((given: ListenItem, auto = false, aloud = false) => {
    aloudKey.current = aloud ? given.key : '';
    const chosen = sources.current.get(given.key);
    const it = chosen && chosen.original === given.url ? { ...given, url: chosen.url } : given;
    setSwapAt(null);
    autoRef.current = auto;
    stationTries.current = triesAfterStart(stationTries.current, auto);
    playToken.current++;
    hushed.current = false;
    if (!auto) { skipsRef.current = 0; drops.current = NO_TRIES; setNote(null); }
    historyRef.current = pushHistory(historyRef.current, it.key);
    itemRef.current = it;
    if (roundsRef.current && !ofRounds(roundsRef.current, it.key)) setRounds(null); // something else was chosen
    roundsPlaced.current = false;
    gate.started();
    wasPlaying.current = false;
    setItem(it);
    setError(null);
    setStalled(false);
    setSleptAt(null);
    setStatus(null);
    lastStatus.current = null;
    setAttempt((a) => a + 1);
    try {
      put(it, true, 0, true);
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
  }, [gate, put]);
  startRef.current = start;

  const play = useCallback((it: ListenItem) => {
    const cur = itemRef.current;
    // Something outside the current list (a radio station, a search result) ends the album queue.
    if (!queueRef.current.some((q) => q.key === it.key)) {
      queueRef.current = []; setQueue([]); moreRef.current = null;
      collectionRef.current = 'other'; setCollection('other');
    }
    // Play while it is still being made silent: it starts as soon as it is ready.
    if (cur && cur.key === it.key && held.current === 'making') { hushed.current = false; setSleptAt(null); turn.starts(); setWant(true); return; }
    // Resume a paused recording where it was. Radio always reconnects, so it plays live and not stale buffer.
    const chosen = sources.current.get(it.key);
    const sameSource = !!cur && (cur.url === it.url || (!!chosen && chosen.original === it.url && cur.url === chosen.url));
    if (cur && cur.key === it.key && sameSource && isRecording(it.kind) && !error && status?.isLoaded) {
      setSleptAt(null);
      lock.back(cur, lockButtons(cur));
      playNow();
      setWant(true);
      return;
    }
    start(it);
  }, [playNow, lock, start, error, status?.isLoaded, turn]);

  useEffect(() => onResumeCleared(() => { resumeRef.current = null; pendingFrom.current = 0; setResume(null); }), []);
  const playResume = useCallback((it: ListenItem) => {
    const from = resumeOn && isRecording(it.kind) ? resumeAt(resumeRef.current, it.key) : 0;
    const cur = itemRef.current;
    // Already loaded here: play() continues where it is. Otherwise start it and jump once it has loaded.
    if (from > 0 && !(cur && cur.key === it.key && status?.isLoaded && !error)) { pendingFrom.current = from; pendingKey.current = it.key; }
    play(it);
  }, [resumeOn, play, error, status?.isLoaded]);

  const pause = hush;
  quiet.current = () => { if (itemRef.current) pause(); };

  const playAs = useCallback((it: ListenItem, url: string) => {
    if (url && url !== it.url) sources.current.set(it.key, { original: it.url, url }); else sources.current.delete(it.key);
    queueRef.current = [it]; setQueue([it]); moreRef.current = null;
    collectionRef.current = 'kirtan'; setCollection('kirtan');
    start(it, false, true); // to sing with it, it is always heard
  }, [start]);

  const swapSource = useCallback((url: string) => {
    const it = itemRef.current;
    if (!it || !url || it.url === url || !isRecording(it.kind)) return;
    const was = sources.current.get(it.key);
    const original = was ? was.original : it.url;
    if (url === original) sources.current.delete(it.key); else sources.current.set(it.key, { original, url });
    reload.current({ ...it, url }, want);
  }, [want]);

  // The same recording from another file (music only, or made silent, or back), at the same moment, playing or paused as it was.
  const reload = useRef<(next: ListenItem, go: boolean) => void>(() => {});
  reload.current = (next, go) => {
    const last = lastStatus.current;
    // Not loaded yet (or still being made silent): the place it was about to go to.
    const waiting = pendingFrom.current > 0 && pendingKey.current === next.key;
    const pos = waiting ? pendingFrom.current : last?.isLoaded && !held.current ? last.currentTime || 0 : 0;
    autoRef.current = false; // the person's own choice: a failure is shown, not skipped
    const seconds = silentSound?.seconds || (status?.isLoaded ? status.duration : 0) || 0;
    itemRef.current = next;
    // As start() does: the old source's pause must not read as the listener pausing, and the load is watched afresh.
    wasPlaying.current = false;
    armGrace();
    setItem(next);
    setError(null);
    setStalled(false);
    setStatus(null);
    lastStatus.current = null;
    setSwapAt(pos > 0 ? pos : null);
    setAttempt((a) => a + 1);
    playToken.current++;
    // The same moment once the new address has loaded (the jump that a resume uses), then play only if it was playing.
    pendingFrom.current = pos; pendingKey.current = next.key;
    try { put(next, go, seconds, false); } catch (e) {
      setWant(false);
      setError(String((e as { message?: unknown } | null)?.message || e || 'error'));
    }
  };

  const chooseSilent = useCallback((yes: boolean) => {
    chosenRef.current = yes;
    AsyncStorage.setItem(SILENT_KEY, yes ? 'on' : 'off').catch(() => {});
    failedRef.current = new Set(); // what could not be silent can be heard, and the other way round
    ahead.current = null;
    aloudKey.current = '';
    const it = itemRef.current;
    if (!it || !isRecording(it.kind) || roundsRef.current) return;
    // A press on either after a failure plays it; else it stays as it was.
    reload.current(it, want || !!error);
  }, [want, error]);
  useEffect(() => { AsyncStorage.getItem(SILENT_KEY).then((v) => { 
    if (v !== 'on' || chosenRef.current !== null) return;
    chosenRef.current = true;
    if (itemRef.current && isRecording(itemRef.current.kind) && !roundsRef.current) reload.current(itemRef.current, !hushed.current); // it had started already
  }).catch(() => {}); }, []);
  // The switch went off in the dashboard while it was playing silently.
  useEffect(() => { if (!silentOn && silentSound && itemRef.current) reload.current(itemRef.current, false); }, [silentOn]); // eslint-disable-line react-hooks/exhaustive-deps

  const playAloud = useCallback((it: ListenItem) => {
    if (itemRef.current?.key === it.key && !silentSound) { play(it); return; }
    queueRef.current = []; setQueue([]); moreRef.current = null;
    collectionRef.current = 'other'; setCollection('other');
    start(it, false, true);
  }, [play, start, silentSound]);

  const stop = useCallback(() => {
    playToken.current++;
    making.current++;
    held.current = '';
    ahead.current = null;
    tracks.need([]);
    setSilentSound(null);
    setSwapAt(null);
    player.pause();
    lock.clear();
    setRounds(null);
    itemRef.current = null;
    sleepRef.current = null;
    queueRef.current = [];
    moreRef.current = null;
    setQueue([]);
    failedRef.current = new Set();
    skipsRef.current = 0;
    setNote(null);
    setItem(null);
    setWant(false);
    setError(null);
    setStalled(false);
    setSleepEndsAt(null);
    setSleepMinutes(null);
    setSleptAt(null);
  }, [player, lock]);

  const retry = useCallback(() => { stationTries.current = { key: '', n: 0 }; if (itemRef.current) start(itemRef.current, false, aloudKey.current === itemRef.current.key); }, [start]);

  const toggle = useCallback(() => {
    const it = itemRef.current;
    if (!it) return;
    if (phase === 'error') return start(it, false, aloudKey.current === it.key);
    if (want || status?.playing) pause();
    else play(it);
  }, [phase, want, status?.playing, start, pause, play]);

  // Moved along while it is still being made silent: it begins there.
  const moveHeld = useRef((_s: number, _by: boolean) => {});
  moveHeld.current = (s, by) => {
    const it = itemRef.current, all = silentSound?.seconds || 0;
    if (!it || !all) return;
    const to = seekTarget((by && pendingKey.current === it.key ? pendingFrom.current : 0) + s, all);
    pendingFrom.current = to; pendingKey.current = it.key; setSwapAt(to);
  };
  const seekBy = useCallback((seconds: number) => {
    if (held.current) { moveHeld.current(seconds, true); return; }
    if (!status?.isLoaded || !itemRef.current || !isRecording(itemRef.current.kind)) return;
    armGrace();
    roundsMoved.current = Date.now() + 1500;
    player.seekTo(seekTarget((status.currentTime || 0) + seconds, status.duration)).catch(() => {});
  }, [player, status?.isLoaded, status?.duration, status?.currentTime]);

  const seekTo = useCallback((seconds: number) => {
    if (held.current) { moveHeld.current(seconds, false); return; }
    if (!status?.isLoaded || !itemRef.current || !isRecording(itemRef.current.kind)) return;
    armGrace();
    roundsMoved.current = Date.now() + 1500;
    player.seekTo(seekTarget(seconds, status.duration)).catch(() => {});
  }, [player, status?.isLoaded, status?.duration]);

  // auto: the list was started by the player's own choice (Next Ragi), not a tap on that track, so a first one that will
  // not play is skipped by the bounded rule (afterFailure) instead of showing its error.
  const playList = useCallback((items: ListenItem[], index: number, opts?: { collection?: Collection; auto?: boolean; more?: QueueMore }) => {
    const it = items[index];
    if (!it) return;
    // The same list again (a tap on another row of it) keeps what failed; a new list starts clean.
    const same = items.length === queueRef.current.length && items.every((x, i) => x.key === queueRef.current[i]?.key);
    if (!same) failedRef.current = new Set();
    queueRef.current = items;
    setQueue(items);
    moreRef.current = opts?.more ?? null;
    const c = opts?.collection ?? 'other';
    collectionRef.current = c;
    setCollection(c);
    if (opts?.auto) { skipsRef.current = 0; setNote(null); start(it, true); } else play(it);
  }, [play, start]);

  // The rounds, on every report of the player: to the beginning of the shabad once its recording has loaded, and on to the
  // next piece or the next time through when its part has been heard. true: this report is dealt with.
  roundsStep.current = (s) => {
    const r = roundsRef.current, cur = itemRef.current;
    if (!r || !cur || r.pieces[r.at].item.key !== cur.key || !s.isLoaded || !(s.duration > 0)) return false;
    if (s.playing && s.currentTime > 1) roundsTries.current = 0;
    const { start: from, end } = bounds(r.pieces[r.at], s.duration);
    const go = (to: number) => {
      roundsQuiet.current = Date.now() + 1500;
      setWant(true);
      armGrace();
      const tok = ++playToken.current;
      const on = () => { if (playToken.current === tok) playNow(); };
      player.seekTo(Math.max(RESTART_AT, to)).then(on, on);
    };
    if (!roundsPlaced.current) {
      roundsPlaced.current = true;
      // It goes on where another player of the app had it (Sankat Mochan: the loudness changed while it played).
      const at = roundsAt.current; roundsAt.current = 0;
      if (at > from + 1 && at < (end ?? s.duration) - 1) { setRounds(placedAt(r, at, s.duration)); go(at); return true; }
      if (from > 0) { go(from); return true; }
      return false;
    }
    const finish = () => {
      setRounds(null); playToken.current++; player.pause(); setWant(false);
      if (s.didJustFinish) player.seekTo(0).catch(() => {}); // so that Play in the small player is heard again (as after any recording)
    };
    // One recording with the line sung many times: each is counted as it is heard, and the last one asked for ends it.
    if ((r.pieces[r.at].sings || 0) > 1) {
      if (Date.now() < roundsQuiet.current && !s.didJustFinish) return false;
      const { next, counted, over } = afterLines(r, s.currentTime, s.duration, s.didJustFinish, Date.now() < roundsMoved.current);
      for (let i = 0; i < counted; i++) onRound.current(r.tag);
      if (over) { finish(); return true; }
      if (counted || next.sung !== (r.sung || 0)) setRounds(next);
      if (!s.didJustFinish) return false;
      go(from);
      return true;
    }
    if (!s.didJustFinish && (end === null || s.currentTime < end || Date.now() < roundsQuiet.current)) return false;
    const { next: after, round, over } = afterPiece(r);
    if (round) onRound.current(r.tag);
    if (over) { finish(); return true; }
    setRounds(after);
    if (after.pieces[after.at].item.key === cur.key) go(from);
    else start(after.pieces[after.at].item, true);
    return true;
  };
  const playRounds = useCallback((r: Rounds, done: (tag: string) => void, at = 0) => {
    onRound.current = done;
    roundsAt.current = at;
    moreRef.current = null;
    const first = r.pieces[r.at].item;
    queueRef.current = [first]; setQueue([first]);
    collectionRef.current = 'other'; setCollection('other');
    setRounds(r);
    start(first);
  }, [start, setRounds]);

  const changeRounds = useCallback((tag: string, to: { pieces?: Piece[]; speed?: number; total?: number }) => {
    const r = roundsRef.current, n = r && r.tag === tag ? changed(r, to) : null;
    if (!r || !n) return;
    if (n.pieces === r.pieces) { setRounds(n); return; }
    const first = n.pieces[0].item, held = phase === 'paused';
    queueRef.current = [first]; setQueue([first]);
    roundsTries.current = 0;
    setRounds(n);
    start(first);
    if (held) pause(); // it was paused: the new voice waits for Play too
  }, [start, pause, setRounds, phase]);

  const modeNow = () => effectiveMode(modesRef.current[collectionRef.current], allowAllRef.current);
  const pickArgs = () => ({ queue: queueRef.current, current: itemRef.current, history: historyRef.current, failed: failedRef.current });

  // In Shuffle the next one is picked early, so that it can be made silent ahead of its time: then that one follows.
  const readied = () => {
    const a = ahead.current;
    return a && modeNow() === 'shuffle' && a.mode === 'shuffle' && a.from === itemRef.current?.key && queueRef.current.some((x) => x.key === a.it.key) ? a.it : null;
  };

  const setEndMode = useCallback((m: EndMode) => {
    const nextModes = { ...modesRef.current, [collectionRef.current]: m };
    modesRef.current = nextModes;
    setModes(nextModes);
    AsyncStorage.setItem(MODES_KEY, JSON.stringify(nextModes)).catch(() => {});
  }, []);

  const playAt = useCallback((key: string) => {
    const it = queueRef.current.find((x) => x.key === key);
    if (!it) return;
    failedRef.current.delete(key); // picked by hand: give it another try
    start(it);
  }, [start]);

  // Next is the listener's own choice: it always moves (in shuffle a random pick), whatever happens at the end.
  const next = useCallback(() => {
    const it = readied() ?? nextOf(modeNow(), pickArgs());
    if (it) start(it);
    else setNote(END_OF_LIST);
  }, [start]);

  // Previous restarts the track when it has played a few seconds, like most players; otherwise it goes back one
  // (in shuffle, to the one played before).
  const restarted = useRef({ key: '', at: 0 }); // when Previous last sent this recording to its start
  const prev = useCallback(() => {
    const it = prevOf(modeNow(), pickArgs());
    const key = itemRef.current?.key ?? '';
    const ago = restarted.current.key === key ? Date.now() - restarted.current.at : null;
    if (!it || previousRestarts(status?.currentTime ?? 0, ago)) {
      if (status?.isLoaded) { restarted.current = { key, at: Date.now() }; player.seekTo(0).catch(() => {}); }
      return;
    }
    restarted.current = { key: '', at: 0 };
    // Going back steps back through the history: what came after the one we return to is dropped, so pressing
    // Previous again goes further back instead of to the track just left.
    historyRef.current = backTo(historyRef.current, it.key);
    start(it);
  }, [start, player, status?.currentTime, status?.isLoaded]);

  // The end of a recording: play on as the setting says (src/listen/queue.ts onEnd). Repeat plays the same one again.
  onFinish.current = () => {
    const cur = itemRef.current;
    const mode = modeNow();
    const it = readied() ?? onEnd(mode, pickArgs());
    if (it && cur && it.key === cur.key) {
      autoRef.current = true;
      setWant(true);
      // Play only once the seek to the start has finished (on iOS play during a seek can start from the end).
      armGrace();
      const tok = ++playToken.current;
      const go = () => { if (playToken.current === tok) playNow(); };
      player.seekTo(RESTART_AT).then(go, go);
    } else if (it) { setNote(null); start(it, true); }
    else if (mode !== 'stop' && queueRef.current.length > 1) setNote(END_OF_LIST);
  };

  // A track that would not play: when it was reached by playing on, skip to another one, at most MAX_SKIPS in a row
  // (src/listen/queue.ts afterFailure), so a list of dead links never loops. A tapped track shows its error instead.
  const handledFail = useRef(0);
  useEffect(() => {
    if (phase !== 'error' || !item || handledFail.current === attempt) return;
    handledFail.current = attempt;
    failedRef.current.add(item.key);
    if (hushed.current) return;
    const act = afterFailure({ auto: autoRef.current, queueSize: queueRef.current.length, skipsInARow: skipsRef.current });
    if (act === 'skip') {
      const mode = modeNow();
      const it = onEnd(mode === 'shuffle' ? 'shuffle' : 'next', pickArgs());
      if (it && it.key !== item.key) {
        skipsRef.current += 1;
        setNote(isSilentError(error) ? SILENT_TEXT.skipped : skipNote(skipsRef.current));
        start(it, true);
        return;
      }
      // Nothing left in the list that has not failed: say so, after the skips.
      if (skipsRef.current > 0) { setNote(isSilentError(error) ? END_OF_LIST : `${skipNote(skipsRef.current)} ${END_OF_LIST}`); return; }
    }
    if (autoRef.current && skipsRef.current >= MAX_SKIPS) setNote(STOP_AFTER_SKIPS);
  }, [phase, item, attempt, start]);

  const endMode = effectiveMode(modes[collection], repeatAll);
  const probe = { queue, current: item, history: historyRef.current, failed: failedRef.current, rand: () => 0 };
  const hasNext = !!nextOf(endMode, probe);
  const hasPrev = !!prevOf(endMode, probe);

  // The list's next page, before it runs out. A page that does not come is asked for again at the next recording.
  useEffect(() => {
    const more = moreRef.current;
    if (!item || !more || asking.current === more || !nearEnd(endMode, queueRef.current.findIndex((x) => x.key === item.key), queueRef.current.length)) return;
    if (endMode === 'shuffle') { if (shuffleAsked.current === attempt) return; shuffleAsked.current = attempt; } // one page for each recording
    asking.current = more;
    more().then((p) => {
      if (asking.current === more) asking.current = null;
      if (moreRef.current !== more) return; // another list was started meanwhile
      if (p.done) moreRef.current = null;
      queueRef.current = joined(queueRef.current, p.items);
      setQueue([...queueRef.current]); // always a new list: a page with nothing to play leads on to the one after it
    }, () => { if (asking.current === more) asking.current = null; });
  }, [item, endMode, attempt, queue]);

  // The next of the list is made silent while this one plays, so that the list goes on by itself, also with the screen off.
  const readyNow = silentSound?.step === 'on' && phase === 'playing';
  useEffect(() => {
    const cur = itemRef.current;
    if (!readyNow || !cur) return;
    const mode = modeNow();
    const it = ahead.current && ahead.current.from === cur.key && ahead.current.mode === mode && mode === 'shuffle' ? ahead.current.it : onEnd(mode, pickArgs());
    if (!it || it.key === cur.key || !isRecording(it.kind)) { ahead.current = null; tracks.need([cur.url]); return; }
    ahead.current = { from: cur.key, mode, it };
    const own = sources.current.get(it.key), url = own && own.original === it.url ? own.url : it.url;
    tracks.need([cur.url, url]);
    tracks.get(url, 0, silentSound!.live ? 0 : silentSound!.seconds).catch(() => {}); // what cannot be made is said when its turn comes
  }, [readyNow, item, queue, endMode]); // eslint-disable-line react-hooks/exhaustive-deps

  const setSleep = useCallback((minutes: number | null) => {
    const at = minutes ? Date.now() + minutes * 60000 : null;
    sleepRef.current = at;
    setSleepEndsAt(at);
    setSleepMinutes(minutes || null);
    setSleptAt(null);
  }, []);

  const setTab = useCallback((tab: ListenKind) => setSaved((s) => (s.tab === tab ? s : { ...s, tab })), []);

  // The karaoke mix: the track's level for singing along over it (src/library/KirtanSing.tsx). Not saved: each start
  // is at full.
  const [volume, setVolumeState] = useState(1);
  const setVolume = useCallback((v: number) => setVolumeState(Math.max(0, Math.min(1, v))), []);
  // The practice speed belongs to the track it was chosen on: any other track (the next in a list, a new one) plays at
  // normal speed from its first moment, with no in-between render at the old speed.
  const [speedFor, setSpeedFor] = useState<{ v: number; key: string | null }>({ v: 1, key: null });
  const chosenSpeed = speedFor.key != null && speedFor.key === (item?.key ?? null) ? speedFor.v : 1;
  const wordsSpeed = rounds ? wordSpeed(rounds.pieces[rounds.at], rounds.speed) : chosenSpeed; // the count of a shabad has its own speed (src/listen/rounds.ts)
  const speed = silentSound && !KEEPS_PITCH ? 1 : wordsSpeed; // slowed down with its pitch, the silent sound would be heard
  const setSpeed = useCallback((v: number) => setSpeedFor({ v: v >= 0.5 && v <= 1 ? v : 1, key: itemRef.current?.key ?? null }), []);
  // The listener's Volume, Mute and Even volume, saved between sessions (src/listen/volume.ts).
  const [vol, setVol] = useState<VolumeSetting>(DEFAULT_VOLUME);
  // Until storage answers (a few milliseconds) the player stays muted, so a saved Mute is never broken by a track that
  // starts first; a change made in that time is kept and applied on top of the saved setting, not on the default
  // (review finding 4, 29 Nov 2026).
  const [volReady, setVolReady] = useState(false);
  const loadedVol = useRef(false);
  const earlyVol = useRef<((v: VolumeSetting) => VolumeSetting)[]>([]);
  useEffect(() => {
    const done = (disk: VolumeSetting) => {
      loadedVol.current = true;
      const merged = earlyVol.current.reduce((a, f) => f(a), disk);
      if (earlyVol.current.length) AsyncStorage.setItem(VOLUME_KEY, JSON.stringify(merged)).catch(() => {});
      earlyVol.current = [];
      setVol(merged);
      setVolReady(true);
    };
    AsyncStorage.getItem(VOLUME_KEY).then((raw) => done(parseVolume(raw)), () => done({ ...DEFAULT_VOLUME }));
  }, []);
  const saveVol = useCallback((f: (v: VolumeSetting) => VolumeSetting) => {
    if (!loadedVol.current) earlyVol.current.push(f);
    setVol((cur) => {
      const n = f(cur);
      if (loadedVol.current) AsyncStorage.setItem(VOLUME_KEY, JSON.stringify(n)).catch(() => {});
      return n;
    });
  }, []);
  const setAppVolume = useCallback((v: number) => saveVol((c) => ({ ...c, level: setLevel(v), muted: false })), [saveVol]);
  const setMuted = useCallback((m: boolean) => saveVol((c) => ({ ...c, muted: m })), [saveVol]);
  const setEvenVolume = useCallback((on: boolean) => saveVol((c) => ({ ...c, even: on })), [saveVol]);
  // primeBoost runs inside the press, which is when a browser lets an audio engine start.
  const setBoost = useCallback((on: boolean) => { if (on) primeBoost(); saveVol((c) => ({ ...c, boost: on })); }, [saveVol]);
  const [boostState, setBoostState] = useState<BoostState>('off');
  const volumeSupport = useMemo<VolumeSupport>(() => volumeSupportOf({
    os: Platform.OS,
    userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
    maxTouchPoints: typeof navigator !== 'undefined' ? navigator.maxTouchPoints : 0,
  }), []);
  // Even volume (request B): the measured loudness of a Library recording and the target, from the server
  // (backend/loudness.js). Asked for when the recording starts and for its neighbours in the list, kept for the session
  // (a recording that was not measured is remembered as such; a failed request is asked again next time). While the
  // answer is awaited the recording is held silent, for at most ASK_HOLD_MS, so a loud one does not start loud and then
  // drop (review finding 3); past that, or offline, it plays at its own level and the panel says the numbers could not
  // be fetched ('failed', review finding 2).
  type Loud = { lufs: number; target: number } | null | 'failed';
  const ASK_HOLD_MS = 1500;
  const loudCache = useRef(new Map<string, Loud>());
  const loudAsked = useRef(new Set<string>());
  const [loud, setLoud] = useState<{ id: string; v: Loud } | null>(null);
  const askLoud = useCallback((id: string) => {
    if (!API_URL) { if (itemRef.current?.kind === 'library' && itemRef.current.id === id) setLoud({ id, v: 'failed' }); return; }
    if (loudCache.current.has(id) || loudAsked.current.has(id)) return;
    loudAsked.current.add(id);
    // At most 8 s per question, so a hanging request can never keep a recording waiting.
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 8000);
    fetch(`${API_URL}/api/loudness/${encodeURIComponent(id)}`, { signal: ctl.signal })
      .then((r) => (r.ok ? r.json() : r.status === 404 ? null : Promise.reject(new Error(String(r.status)))))
      .then((j) => {
        const v: Loud = j && typeof j.lufs === 'number' && typeof j.target === 'number' ? { lufs: j.lufs, target: j.target } : null;
        if (loudCache.current.size > 2000) loudCache.current.clear();
        loudCache.current.set(id, v);
        if (itemRef.current?.kind === 'library' && itemRef.current.id === id) setLoud({ id, v });
      })
      .catch(() => { if (itemRef.current?.kind === 'library' && itemRef.current.id === id) setLoud((cur) => (cur && cur.id === id && cur.v !== 'failed' ? cur : { id, v: 'failed' })); })
      .finally(() => { clearTimeout(timer); loudAsked.current.delete(id); });
  }, []);
  useEffect(() => {
    if (!item || item.kind !== 'library') return;
    const hit = loudCache.current.get(item.id);
    let hold: ReturnType<typeof setTimeout> | null = null;
    if (hit !== undefined) setLoud({ id: item.id, v: hit });
    else {
      askLoud(item.id);
      const id = item.id;
      hold = setTimeout(() => setLoud((cur) => (cur && cur.id === id ? cur : { id, v: 'failed' })), ASK_HOLD_MS);
    }
    const at = queueRef.current.findIndex((q) => q.key === item.key);
    for (const q of [queueRef.current[at + 1], queueRef.current[at - 1]]) if (q && q.kind === 'library') askLoud(q.id);
    return () => { if (hold) clearTimeout(hold); };
  }, [item, askLoud]);
  const mine = item && item.kind === 'library' && loud && loud.id === item.id ? loud.v : undefined;
  const measured = mine && mine !== 'failed' ? mine : null;
  const trackGain = vol.even && measured ? gainFor(measured, measured.target) : 1;
  const loudness: Listen['loudness'] = !item || item.kind !== 'library' ? { state: 'n/a' }
    : measured ? { state: 'measured', lufs: measured.lufs, target: measured.target }
    : mine === 'failed' ? { state: 'unavailable' } : mine === null ? { state: 'not-measured' } : { state: 'asking' };
  // On iPhone / iPad web a volume below 1 is ignored, so only Mute is applied there (the panel says so).
  const gain = effectiveGain({ level: volumeSupport === 'full' ? vol.level : 1, muted: vol.muted, mix: volume, track: trackGain });
  // Held silent while the even-volume numbers are awaited (at most ASK_HOLD_MS), only where a level can be set.
  // Not while an Android phone has the app in the background (Next on the lock screen, or a track that ends there): the
  // timer that ends the hold stops with the screen off, so a slow answer would leave the track silent.
  const holding = !silentSound && vol.even && volumeSupport === 'full' && loudness.state === 'asking' && !(Platform.OS === 'android' && AppState.currentState !== 'active');
  const mutedNow = vol.muted || !volReady || holding;
  gainRef.current = gain;
  mutedRef.current = mutedNow;
  // Each new source is a new media element on the web (expo-audio replace), so this runs on every item and attempt.
  useEffect(() => {
    // Silent has its own level, whatever the Volume and Mute of the normal sound are; while it is being made nothing sounds.
    const own = silentSound && (silentSound.step === 'on' ? { v: 1, m: false } : { v: 0, m: true });
    try { player.volume = own ? own.v : gain; } catch {}
    try { player.muted = own ? own.m : mutedNow; } catch {}
  }, [item, attempt, player, gain, mutedNow, silentSound?.step]);
  // Practice speed: a new track starts at normal speed. The player is only touched once a speed other than normal has
  // been chosen, so nothing changes for anyone who never uses it.
  const speedUsed = useRef(false);
  useEffect(() => {
    if (speed !== 1) speedUsed.current = true;
    if (!speedUsed.current) return;
    try { player.setPlaybackRate(speed, 'high'); } catch {}
  }, [item, attempt, player, speed]);
  // Louder, after the level above: nothing at all happens to the player until the switch has been turned on.
  const canBoost = boostAvailable(volumeSupport);
  useEffect(() => {
    let live = true;
    applyBoost(player, canBoost && vol.boost && !!item && !silentSound).then((s) => { if (live) setBoostState(s); });
    return () => { live = false; };
  }, [item, attempt, player, vol.boost, canBoost, !silentSound]);
  // When the silent hold ends near the start, go back to the very start, so the opening words heard while silent are
  // not lost (review of 8181f90).
  const wasHolding = useRef<string | null>(null);
  const timeNow = useRef(0);
  timeNow.current = status?.currentTime ?? 0;
  useEffect(() => {
    const key = item?.key ?? null;
    if (holding) { wasHolding.current = key; return; }
    if (wasHolding.current && wasHolding.current === key && timeNow.current > 0.05 && timeNow.current < 3) {
      armGrace();
      player.seekTo(0).catch(() => {});
    }
    wasHolding.current = null;
  }, [holding, item, player, armGrace]);
  // Phone lock screen, notification and headsets: Next and Previous follow the list, Shuffle and Repeat all while a track
  // plays, and a press does exactly what the player's own buttons do. No timer here: with the screen off an Android phone
  // stops the app's timers, but events like this one still arrive while the sound plays.
  useEffect(() => {
    if (item) lock.update(buttonsFor({ kind: item.kind, hasNext, hasPrev }));
  }, [lock, item, hasNext, hasPrev]);
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const offPress = onTrackButton((a, at) => {
      if (a === 'unavailable') lock.unavailable();
      // The sound has started already. expo-audio asks the phone for it (audio focus) only in its own play, so that a call or
      // another player stops it.
      else if (a === 'play') { if (itemRef.current) hold.ask(); }
      else if (itemRef.current && gate.allow(a, at)) { try { if (a === 'next') ctl.current.next(); else ctl.current.prev(); } finally { gate.done(); } }
    });
    const offTaken = onLockScreenTaken(lock.lost);
    return () => { offPress(); offTaken(); };
  }, [lock, gate, hold]);
  // Web lock screen / notification controls (feat_lockscreen_controls): the browser Media Session. Title, ragi and state
  // update with the track; the position is refreshed on the 500 ms status, not on every render.
  const lockOn = useContent().on('lockscreen_controls');
  const playingNow = phase === 'playing';
  const hasDuration = (status?.duration ?? 0) > 0;
  const ctl = useRef({ play: () => {}, pause: () => {}, next: () => {}, prev: () => {}, seekBy: (_s: number) => {}, seekTo: (_s: number) => {} });
  ctl.current = { play: () => { if (itemRef.current) play(itemRef.current); }, pause, next, prev, seekBy, seekTo };
  useEffect(() => {
    if (Platform.OS !== 'web' || !lockOn) return;
    return attachSession(sessionOf(), item, {
      playing: playingNow, hasNext, hasPrev, duration: timeDur.current.d, position: timeDur.current.t,
    }, {
      play: () => ctl.current.play(), pause: () => ctl.current.pause(), next: () => ctl.current.next(), prev: () => ctl.current.prev(),
      seekBy: (s) => ctl.current.seekBy(s), seekTo: (s) => ctl.current.seekTo(s),
    });
  }, [lockOn, item, playingNow, hasNext, hasPrev, hasDuration]);
  const timeDur = useRef({ t: 0, d: 0 });
  timeDur.current = { t: status?.currentTime ?? 0, d: status?.duration ?? 0 };
  // The lock screen's position bar: the browser moves it on by itself while playing, so it is set again only every few
  // seconds of playing and after a seek or a pause (a jump into another 5 s step), never on every 500 ms status.
  const step = Math.floor((status?.currentTime ?? 0) / 5);
  useEffect(() => {
    if (Platform.OS !== 'web' || !lockOn || !item || item.kind === 'radio') return;
    setPositionState(sessionOf(), timeDur.current.d, timeDur.current.t);
  }, [lockOn, item, step, playingNow, hasDuration]);

  // A play from the app (not a seek by the listener): counts "not playing" just after it as buffering.
  const playFrom = useCallback((seconds: number) => {
    armGrace();
    setWant(true);
    const tok = ++playToken.current;
    const go = () => { if (playToken.current === tok) playNow(); };
    player.seekTo(Math.max(RESTART_AT, seconds)).then(go, go);
  }, [player, armGrace, playNow]);

  // Is the choice there? Asked of the file's site only when the length is right (the website; on the phone it is always yes).
  const ask = { on: silentOn, can: CAN_SILENT, recording: !!item && isRecording(item.kind), rounds: !!rounds };
  const seconds = status?.isLoaded && status.duration > 0 ? status.duration : 0;
  const mostSilent = longest(trackEnv.most, !!live);
  const askUrl = possible(ask) && !silentSound && seconds > 0 && seconds <= mostSilent ? item!.url : '';
  const [readable, setReadable] = useState({ url: '', ok: false });
  useEffect(() => {
    if (!askUrl) return;
    let live = true;
    canRead(askUrl).then((ok) => { if (live) setReadable({ url: askUrl, ok }); });
    return () => { live = false; };
  }, [askUrl]);
  const silentShown = offered({ ...ask, silentNow: !!silentSound, seconds, most: mostSilent, readable: readable.url && readable.url === item?.url ? readable.ok : null });
  const liveBars = useCallback((sec: number, count: number) => live?.bars(player, sec, count) ?? '', [player]);
  const silent = useMemo<Listen['silent']>(() => ({
    offered: silentShown, step: silentSound?.step ?? null, why: silentSound?.why, levels: silentSound?.live ? liveBars : silentSound?.levels ?? '', set: chooseSilent,
    at: () => { try { return !held.current && player.playing && player.isLoaded ? player.currentTime : -1; } catch { return -1; } },
  }), [silentShown, silentSound, chooseSilent, liveBars, player]);

  const value = useMemo<Listen>(() => ({
    silent, playAloud,
    item, phase, error, stalled, retrying,
    currentTime: swapAt ?? status?.currentTime ?? 0,
    duration: status?.duration || silentSound?.seconds || 0,
    sleepEndsAt, sleepMinutes, sleptAt, saved, resume, playResume,
    play, toggle, pause, stop, retry, seekBy, setSleep, setTab,
    seekTo, hasNext, hasPrev, queue, collection, endMode, repeatAll, setEndMode, note, playList, playAt, rounds, playRounds, changeRounds, next, prev,
    volume, setVolume, playFrom, speed, setSpeed, swapSource, playAs,
    appVolume: vol.level, muted: vol.muted, setAppVolume, setMuted, volumeSupport, evenVolume: vol.even, setEvenVolume, trackGain, loudness,
    boost: vol.boost, setBoost, boostAvailable: canBoost, boostState,
  }), [silent, playAloud, silentSound, vol, setAppVolume, setMuted, volumeSupport, setEvenVolume, trackGain, setBoost, canBoost, boostState, loudness.state, measured, item, phase, error, stalled, status?.currentTime, swapAt, status?.duration, sleepEndsAt, sleepMinutes, sleptAt, saved, resume, playResume, play, toggle, pause, stop, retry, seekBy, setSleep, setTab, seekTo, hasNext, hasPrev, queue, collection, endMode, repeatAll, setEndMode, note, playList, playAt, rounds, playRounds, changeRounds, next, prev, volume, setVolume, playFrom, speed, setSpeed, swapSource, playAs, retrying]);

  return <C.Provider value={value}>{children}</C.Provider>;
}
