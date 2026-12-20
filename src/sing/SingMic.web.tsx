// The Sing screen's microphone in a web browser: one microphone stream gives the singer's note (Web Audio, ten times a
// second) and, when Record is on, the take (the browser's own recorder), kept in the page until the next session or
// leaving the screen. Nothing is uploaded. Pausing the music pauses the take, so it stays in step.
import { useEffect, useRef } from 'react';
import { detectPitch, WINDOW, type Pitch } from '@/harmonium/coach';
import type { MicProps } from './SingMic';

type WebkitWindow = Window & { webkitAudioContext?: typeof AudioContext };
let lastUrl = '';

export default function SingMic({ record, paused, onPitch, onFail, onTake }: MicProps) {
  const live = useRef({ record, paused, onPitch, onFail, onTake });
  live.current = { record, paused, onPitch, onFail, onTake };
  const rec = useRef<MediaRecorder | null>(null);
  const kept = useRef(0); // seconds recorded
  const ranFrom = useRef(0);

  useEffect(() => {
    const r = rec.current;
    if (!r) return;
    try {
      if (paused && r.state === 'recording') { r.pause(); kept.current += (Date.now() - ranFrom.current) / 1000; }
      if (!paused && r.state === 'paused') { r.resume(); ranFrom.current = Date.now(); }
    } catch {}
  }, [paused]);

  useEffect(() => {
    const has = typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && !!(window.AudioContext || (window as WebkitWindow).webkitAudioContext);
    if (!has) { live.current.onFail('unavailable'); live.current.onTake(null, 0); return; }
    let on = true, timer: ReturnType<typeof setInterval> | null = null, ctx: AudioContext | null = null, media: MediaStream | null = null;
    const parts: Blob[] = [];
    let delivered = false;
    const deliver = (uri: string | null, secs: number) => { if (!delivered) { delivered = true; live.current.onTake(uri, secs); } };
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } })
      .then((m) => {
        media = m;
        if (!on) { m.getTracks().forEach((t) => t.stop()); return; }
        const Ctx = (window.AudioContext || (window as WebkitWindow).webkitAudioContext) as typeof AudioContext;
        ctx = new Ctx();
        const analyser = ctx.createAnalyser();
        analyser.fftSize = WINDOW;
        ctx.createMediaStreamSource(m).connect(analyser);
        const buf = new Float32Array(WINDOW);
        timer = setInterval(() => {
          if (!ctx || live.current.paused) return;
          analyser.getFloatTimeDomainData(buf);
          live.current.onPitch(detectPitch(buf, ctx.sampleRate));
        }, 100);
        if (live.current.record && typeof MediaRecorder !== 'undefined') {
          try {
            const r = new MediaRecorder(m);
            r.ondataavailable = (e) => { if (e.data && e.data.size) parts.push(e.data); };
            r.start(1000);
            if (live.current.paused) r.pause();
            ranFrom.current = Date.now();
            rec.current = r;
          } catch { rec.current = null; }
        }
      })
      .catch((e) => { if (on) live.current.onFail(e && e.name === 'NotAllowedError' ? 'denied' : 'unavailable'); });
    return () => {
      on = false;
      if (timer) clearInterval(timer);
      const r = rec.current;
      rec.current = null;
      const finish = () => {
        media?.getTracks().forEach((t) => t.stop());
        ctx?.close().catch(() => {});
      };
      if (r && r.state !== 'inactive') {
        const secs = kept.current + (r.state === 'recording' ? (Date.now() - ranFrom.current) / 1000 : 0);
        r.onstop = () => {
          finish();
          if (!parts.length) return deliver(null, 0);
          if (lastUrl) URL.revokeObjectURL(lastUrl);
          lastUrl = URL.createObjectURL(new Blob(parts, { type: r.mimeType || 'audio/webm' }));
          deliver(lastUrl, secs);
        };
        try { r.stop(); } catch { finish(); deliver(null, 0); }
      } else { finish(); deliver(null, 0); }
    };
  }, []);
  return null;
}
