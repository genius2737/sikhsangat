// Listen to me on a phone: live microphone samples from expo-audio's stream (already in the app, free, no extra
// package), turned into a pitch on the phone by src/harmonium/coach.ts. Nothing is recorded or saved: each buffer
// is checked and dropped. The web version is src/harmonium/mic.web.ts.
import { useEffect, useRef } from 'react';
import { explainFirst } from '@/onboarding/explain';
import { getRecordingPermissionsAsync, requestRecordingPermissionsAsync, setAudioModeAsync, useAudioStream } from 'expo-audio';
import { Collector, detectPitch, toMono, type Pitch } from './coach';

export type MicAnswer = 'granted' | 'denied' | 'unavailable';

// Asks once, with the reason already on screen. A "no" is kept by the phone; the learner can change it in Settings.
export async function askMic(): Promise<MicAnswer> {
  try {
    if ((await getRecordingPermissionsAsync()).granted) return 'granted';
    if (!(await explainFirst('microphone'))) return 'denied'; // the short explainer first (feat_onboarding)
    return (await requestRecordingPermissionsAsync()).granted ? 'granted' : 'denied';
  } catch {
    return 'unavailable';
  }
}

// The playback settings the Listen player uses (src/listen/PlayerProvider.tsx), put back when listening stops.
const PLAYBACK = { playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix', interruptionModeAndroid: 'doNotMix', allowsRecording: false, shouldRouteThroughEarpiece: false } as const;

// Mounted only while Listen to me is on. Sends a pitch (or null for silence) about ten times a second.
export function MicStream({ onPitch, onFail }: { onPitch: (p: Pitch | null) => void; onFail: (why: 'denied' | 'unavailable') => void }) {
  const collector = useRef(new Collector());
  const pitch = useRef(onPitch);
  pitch.current = onPitch;
  const fail = useRef(onFail);
  fail.current = onFail;
  const { stream } = useAudioStream({
    sampleRate: 24000, channels: 1, encoding: 'float32',
    onBuffer: (b) => {
      const w = collector.current.push(toMono(b.data, b.channels, 'float32'), b.sampleRate);
      if (w) pitch.current(detectPitch(w, collector.current.rate));
    },
  });
  useEffect(() => {
    let live = true;
    (async () => {
      try {
        // Keep sound coming from the loudspeaker while the microphone is open.
        await setAudioModeAsync({ ...PLAYBACK, allowsRecording: true }).catch(() => {});
        if (live) await stream.start();
      } catch {
        if (live) fail.current('unavailable');
      }
    })();
    return () => {
      live = false;
      try { stream.stop(); } catch {}
      setAudioModeAsync(PLAYBACK).catch(() => {});
    };
  }, [stream]);
  return null;
}
