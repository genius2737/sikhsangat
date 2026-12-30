// A short voice clip (a letter or a word, a few seconds) on the phone: record, hear it back, redo, and read it as base64
// to send. Used by the pronunciation tutor (kept on the phone, deleted on leaving) and by Record the letters
// (feat_gurmukhi_record, sent only when the recorder chooses to). The web version is clipRecorder.web.ts: same API.
// The phone records AAC in an .m4a file, which plays on every phone and in every browser.
import { useCallback, useEffect, useRef, useState } from 'react';
import { File } from 'expo-file-system';
import {
  RecordingPresets, getRecordingPermissionsAsync, requestRecordingPermissionsAsync, setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus, useAudioRecorder,
} from 'expo-audio';
import { explainFirst } from '@/onboarding/explain';
import { drop as leaveFloor, take } from '@/voice/floor';

// silent: the last take held no sound (a wrong microphone, or it was stopped at once), so the screen can say so.
export type ClipState = 'idle' | 'recording' | 'ready' | 'silent' | 'denied' | 'unavailable';
export type ClipRecorder = {
  state: ClipState; canRecord: boolean; playing: boolean; ms: number;
  start: () => Promise<void>; stop: () => Promise<void>; discard: () => void; play: () => void; stopPlaying: () => void;
  base64: () => Promise<string | null>;
};
export const MAX_CLIP_MS = 5000;
// The app's player mode (src/listen/PlayerProvider.tsx), given back in full after a clip: expo-audio fills any key left
// out with its default, so a short mode would stop the kirtan player when the screen locks and break its lock-screen
// controls (which need doNotMix).
const PLAYBACK = { playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix', interruptionModeAndroid: 'doNotMix', allowsRecording: false, shouldRouteThroughEarpiece: false } as const;

let nextId = 0;
export function useClipRecorder(maxMs = MAX_CLIP_MS): ClipRecorder {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const player = useAudioPlayer(null);
  const status = useAudioPlayerStatus(player);
  const [state, setState] = useState<ClipState>('idle');
  const [ms, setMs] = useState(0);
  const [playing, setPlaying] = useState(false);
  const uri = useRef<string | null>(null);
  const began = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const live = useRef(true);
  const id = useRef(`take${nextId++}`).current; // its name on the one-sound floor (src/voice/floor.ts)
  const busy = useRef(false);

  const drop = () => { if (uri.current) { try { new File(uri.current).delete(); } catch { /* already gone */ } uri.current = null; } };
  const recording = useRef(false);
  // Ends a recording in progress without keeping it, and gives the phone's audio back to playing (on an iPhone a mode
  // left on "recording" sends later sound to the earpiece).
  const halt = useCallback(async () => {
    if (timer.current) { clearTimeout(timer.current); timer.current = null; }
    if (recording.current) {
      recording.current = false;
      try { await recorder.stop(); if (recorder.uri) new File(recorder.uri).delete(); } catch { /* already stopped or gone */ }
    }
    await setAudioModeAsync(PLAYBACK).catch(() => {});
  }, [recorder]);
  const haltRef = useRef(halt);
  haltRef.current = halt;
  // Bumped by Discard and by leaving: a start still waiting (the permission question, the recorder being prepared)
  // then records nothing, so the microphone never opens after the card has gone.
  const gen = useRef(0);
  useEffect(() => { live.current = true; return () => { live.current = false; leaveFloor(id); gen.current++; haltRef.current().finally(drop); }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (playing && status.didJustFinish) setPlaying(false); }, [status.didJustFinish, playing]);

  const stop = useCallback(async () => {
    if (timer.current) { clearTimeout(timer.current); timer.current = null; }
    if (!recording.current) return;
    recording.current = false;
    try { await recorder.stop(); uri.current = recorder.uri; } catch { uri.current = null; }
    await setAudioModeAsync(PLAYBACK).catch(() => {});
    if (!live.current) return;
    const took = Date.now() - began.current;
    setMs(took);
    setState(uri.current && took >= 300 ? 'ready' : 'silent');
  }, [recorder]);
  const stopRef = useRef(stop);
  stopRef.current = stop;

  const start = useCallback(async () => {
    if (busy.current || recording.current) return;
    busy.current = true;
    const mine = gen.current;
    try {
      const ok = (await getRecordingPermissionsAsync()).granted || ((await explainFirst('microphone')) && (await requestRecordingPermissionsAsync()).granted);
      if (gen.current !== mine) return;
      if (!ok) { if (live.current) setState('denied'); return; }
      try { player.pause(); } catch { /* nothing playing */ }
      setPlaying(false);
      take(id, () => { stopRef.current(); }); // nothing else sounds into the microphone
      drop();
      await setAudioModeAsync({ ...PLAYBACK, allowsRecording: true });
      await recorder.prepareToRecordAsync();
      if (gen.current !== mine) { await setAudioModeAsync(PLAYBACK).catch(() => {}); return; }
      recorder.record();
      recording.current = true;
      began.current = Date.now();
      if (live.current) { setMs(0); setState('recording'); }
      timer.current = setTimeout(() => { stopRef.current(); }, maxMs);
    } catch {
      recording.current = false;
      await setAudioModeAsync(PLAYBACK).catch(() => {});
      if (live.current) setState('unavailable');
    } finally { busy.current = false; }
  }, [recorder, player, maxMs, id]);

  const discard = useCallback(() => {
    gen.current++;
    halt().finally(drop);
    try { player.pause(); } catch { /* nothing playing */ }
    setPlaying(false); setMs(0); setState('idle');
  }, [player, halt]);
  const play = useCallback(() => {
    if (!uri.current) return;
    take(id, () => { try { player.pause(); } catch { /* nothing playing */ } setPlaying(false); });
    try { player.replace({ uri: uri.current }); player.play(); setPlaying(true); } catch { setPlaying(false); }
  }, [player, id]);
  const stopPlaying = useCallback(() => { try { player.pause(); } catch { /* nothing playing */ } setPlaying(false); }, [player]);
  const base64 = useCallback(async () => (uri.current ? new File(uri.current).base64().catch(() => null) : null), []);

  return { state, canRecord: true, playing, ms, start, stop, discard, play, stopPlaying, base64 };
}
