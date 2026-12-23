// The Sing screen's microphone on a phone: one stream gives both the singer's note (ten times a second, for the pitch
// lane and the score) and, when Record is on, the take itself, kept as a WAV file in the app's cache until the next
// session or leaving the screen. Nothing is uploaded. While paused nothing is kept, so the take stays in step with the
// music. The web version is src/sing/SingMic.web.tsx.
import { useEffect, useRef } from 'react';
import { setAudioModeAsync, useAudioStream } from 'expo-audio';
import { File, Paths } from 'expo-file-system';
import { Collector, detectPitch, toMono, type Pitch } from '@/harmonium/coach';
import { floatTo16, wavOf } from './wav';

const PLAYBACK = { playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix', interruptionModeAndroid: 'doNotMix', allowsRecording: false, shouldRouteThroughEarpiece: false } as const;
const MAX_SAMPLES = 24000 * 60 * 15; // fifteen minutes

export type MicProps = {
  record: boolean; paused: boolean;
  onPitch: (p: Pitch | null) => void;
  onFail: (why: 'denied' | 'unavailable') => void;
  // Called once when the component goes away: the take's address (null when nothing was kept) and its length in seconds.
  onTake: (uri: string | null, seconds: number) => void;
  // Called once the microphone is really listening (and recording, when Record is on): the take's first moment.
  onStart?: () => void;
};
// The web needs its audio context made inside the tap (SingMic.web.tsx); a phone does not.
export function primeMic() {}

export default function SingMic({ record, paused, onPitch, onFail, onTake, onStart }: MicProps) {
  const collector = useRef(new Collector());
  const chunks = useRef<Int16Array[]>([]);
  const count = useRef(0);
  const rate = useRef(24000);
  const live = useRef({ record, paused, onPitch, onFail, onTake, onStart });
  live.current = { record, paused, onPitch, onFail, onTake, onStart };
  const { stream } = useAudioStream({
    sampleRate: 24000, channels: 1, encoding: 'float32',
    onBuffer: (b) => {
      const mono = toMono(b.data, b.channels, 'float32');
      if (live.current.paused) return;
      if (live.current.record && count.current < MAX_SAMPLES) { rate.current = b.sampleRate; chunks.current.push(floatTo16(mono)); count.current += mono.length; }
      const w = collector.current.push(mono, b.sampleRate);
      if (w) live.current.onPitch(detectPitch(w, collector.current.rate));
    },
  });
  useEffect(() => {
    let on = true;
    (async () => {
      try {
        await setAudioModeAsync({ ...PLAYBACK, allowsRecording: true }).catch(() => {});
        if (on) {
          await stream.start();
          // Left while the start was pending: the clean-up's stop() came first, so stop it again here, or the
          // microphone would stay open after the screen has gone (audio audit, Dec 2026).
          if (on) live.current.onStart?.(); else { try { stream.stop(); } catch {} }
        }
      } catch {
        if (on) live.current.onFail('unavailable');
      }
    })();
    return () => {
      on = false;
      try { stream.stop(); } catch {}
      setAudioModeAsync(PLAYBACK).catch(() => {});
      let uri: string | null = null;
      const seconds = count.current / (rate.current || 24000);
      if (live.current.record && count.current > rate.current) {
        try {
          const f = new File(Paths.cache, 'sing-take.wav');
          if (f.exists) f.delete();
          f.create();
          f.write(wavOf(chunks.current, rate.current));
          uri = f.uri;
        } catch { uri = null; }
      }
      chunks.current = []; count.current = 0;
      live.current.onTake(uri, seconds);
    };
  }, [stream]);
  return null;
}
