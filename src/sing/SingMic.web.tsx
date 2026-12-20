// The Sing screen's microphone in a web browser: one microphone stream gives the singer's note (Web Audio, ten times a
// second) and, when Record is on, the take (the browser's own recorder), kept in the page until the next session or
// leaving the screen. Nothing is uploaded. Pausing the music pauses the take, so it stays in step.
import { useEffect, useRef } from 'react';
import { detectPitch, WINDOW, type Pitch } from '@/harmonium/coach';
import type { MicProps } from './SingMic';

type WebkitWindow = Window & { webkitAudioContext?: typeof AudioContext };
let lastUrl = '';
// One audio context for the page, made and resumed inside the tap that starts singing (or the microphone test): some
// browsers (Safari on iPhone above all) keep a context made outside a tap silent, so the note would never be heard.
let shared: AudioContext | null = null;
export function primeMic() {
  try {
    const Ctx = (window.AudioContext || (window as WebkitWindow).webkitAudioContext) as typeof AudioContext | undefined;
    if (!Ctx) return;
    if (!shared || shared.state === 'closed') shared = new Ctx();
    if (shared.state === 'suspended') shared.resume().catch(() => {});
  } catch {}
}

export default function SingMic({ record, paused, onPitch, onFail, onTake, onStart }: MicProps) {
  const live = useRef({ record, paused, onPitch, onFail, onTake, onStart });
  live.current = { record, paused, onPitch, onFail, onTake, onStart };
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
    let on = true, timer: ReturnType<typeof setInterval> | null = null, ctx: AudioContext | null = null, media: MediaStream | null = null, source: MediaStreamAudioSourceNode | null = null;
    const parts: Blob[] = [];
    let delivered = false;
    const deliver = (uri: string | null, secs: number) => { if (!delivered) { delivered = true; live.current.onTake(uri, secs); } };
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } })
      .then(async (m) => {
        media = m;
        if (!on) { m.getTracks().forEach((t) => t.stop()); return; }
        primeMic();
        ctx = shared;
        if (ctx && ctx.state === 'suspended') await ctx.resume().catch(() => {});
        if (!on) { m.getTracks().forEach((t) => t.stop()); return; }
        if (!ctx || ctx.state !== 'running') { live.current.onFail('unavailable'); return; }
        const analyser = ctx.createAnalyser();
        analyser.fftSize = WINDOW;
        source = ctx.createMediaStreamSource(m);
        source.connect(analyser);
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
        // The take (and the note) start now: the screen lines the take up with the music from this moment.
        live.current.onStart?.();
      })
      .catch((e) => { if (on) live.current.onFail(e && e.name === 'NotAllowedError' ? 'denied' : 'unavailable'); });
    return () => {
      on = false;
      if (timer) clearInterval(timer);
      const r = rec.current;
      rec.current = null;
      const finish = () => {
        media?.getTracks().forEach((t) => t.stop());
        try { source?.disconnect(); } catch {}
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
