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

export type ClipState = 'idle' | 'recording' | 'ready' | 'denied' | 'unavailable';
export type ClipRecorder = {
  state: ClipState; canRecord: boolean; playing: boolean; ms: number;
  start: () => Promise<void>; stop: () => Promise<void>; discard: () => void; play: () => void; stopPlaying: () => void;
  base64: () => Promise<string | null>;
};
export const MAX_CLIP_MS = 5000;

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
  const busy = useRef(false);

  const drop = () => { if (uri.current) { try { new File(uri.current).delete(); } catch { /* already gone */ } uri.current = null; } };
  useEffect(() => { live.current = true; return () => { live.current = false; if (timer.current) clearTimeout(timer.current); try { recorder.stop(); } catch { /* not recording */ } drop(); }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (playing && status.didJustFinish) setPlaying(false); }, [status.didJustFinish, playing]);

  const stop = useCallback(async () => {
    if (timer.current) { clearTimeout(timer.current); timer.current = null; }
    if (state !== 'recording') return;
    try { await recorder.stop(); uri.current = recorder.uri; } catch { uri.current = null; }
    await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: false }).catch(() => {});
    if (!live.current) return;
    setMs(Date.now() - began.current);
    setState(uri.current ? 'ready' : 'idle');
  }, [recorder, state]);
  const stopRef = useRef(stop);
  stopRef.current = stop;

  const start = useCallback(async () => {
    if (busy.current || state === 'recording') return;
    busy.current = true;
    try {
      const ok = (await getRecordingPermissionsAsync()).granted || ((await explainFirst('microphone')) && (await requestRecordingPermissionsAsync()).granted);
      if (!ok) { if (live.current) setState('denied'); return; }
      try { player.pause(); } catch { /* nothing playing */ }
      setPlaying(false);
      drop();
      await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
      began.current = Date.now();
      if (live.current) { setMs(0); setState('recording'); }
      timer.current = setTimeout(() => { stopRef.current(); }, maxMs);
    } catch { if (live.current) setState('unavailable'); } finally { busy.current = false; }
  }, [recorder, player, state, maxMs]);

  const discard = useCallback(() => { try { player.pause(); } catch { /* nothing playing */ } setPlaying(false); drop(); setMs(0); setState('idle'); }, [player]);
  const play = useCallback(() => {
    if (!uri.current) return;
    try { player.replace({ uri: uri.current }); player.play(); setPlaying(true); } catch { setPlaying(false); }
  }, [player]);
  const stopPlaying = useCallback(() => { try { player.pause(); } catch { /* nothing playing */ } setPlaying(false); }, [player]);
  const base64 = useCallback(async () => (uri.current ? new File(uri.current).base64().catch(() => null) : null), []);

  return { state, canRecord: true, playing, ms, start, stop, discard, play, stopPlaying, base64 };
}
