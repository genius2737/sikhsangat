// Listen to me in a web browser: the browser's own microphone and Web Audio, the pitch found by
// src/harmonium/coach.ts. Nothing is recorded or saved. If the browser has no microphone (or it is refused),
// Listen to me says so and the on-screen keys work as before; it never throws.
import { useEffect, useRef } from 'react';
import { detectPitch, WINDOW, type Pitch } from './coach';

export type MicAnswer = 'granted' | 'denied' | 'unavailable';
// Older Safari only has the prefixed constructor.
type WebkitWindow = Window & { webkitAudioContext?: typeof AudioContext };
const hasMic = () => typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && typeof window !== 'undefined' && !!(window.AudioContext || (window as WebkitWindow).webkitAudioContext);

// The browser asks when listening starts, so this only checks that a microphone can be asked for.
export async function askMic(): Promise<MicAnswer> {
  return hasMic() ? 'granted' : 'unavailable';
}

export function MicStream({ onPitch, onFail }: { onPitch: (p: Pitch | null) => void; onFail: (why: 'denied' | 'unavailable') => void }) {
  const pitch = useRef(onPitch);
  pitch.current = onPitch;
  const fail = useRef(onFail);
  fail.current = onFail;
  useEffect(() => {
    if (!hasMic()) { fail.current('unavailable'); return; }
    let live = true, timer: ReturnType<typeof setInterval> | null = null, ctx: AudioContext | null = null, media: MediaStream | null = null;
    // iPhone: the keys ask for a kind of sound (notePlayer.web.ts) in which Safari gives no microphone, so ask for both while listening.
    const session = (navigator as any).audioSession, was = session?.type;
    try { if (session) session.type = 'play-and-record'; } catch {}
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } })
      .then((m) => {
        media = m;
        if (!live) { m.getTracks().forEach((t) => t.stop()); return; }
        const Ctx = (window.AudioContext || (window as WebkitWindow).webkitAudioContext) as typeof AudioContext;
        ctx = new Ctx();
        const analyser = ctx.createAnalyser();
        analyser.fftSize = WINDOW;
        ctx.createMediaStreamSource(m).connect(analyser);
        const buf = new Float32Array(WINDOW);
        timer = setInterval(() => {
          if (!ctx) return;
          analyser.getFloatTimeDomainData(buf);
          pitch.current(detectPitch(buf, ctx.sampleRate));
        }, 100);
      })
      .catch((e) => { if (live) fail.current(e && e.name === 'NotAllowedError' ? 'denied' : 'unavailable'); });
    return () => {
      live = false;
      if (timer) clearInterval(timer);
      media?.getTracks().forEach((t) => t.stop());
      ctx?.close().catch(() => {});
      try { if (session) session.type = was; } catch {}
    };
  }, []);
  return null;
}
