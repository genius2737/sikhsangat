// A short voice clip in a web browser: the browser's microphone, kept as a WAV file (16-bit, 22,050 Hz, mono), which
// plays in every browser and on every phone, unlike the WebM a browser's own recorder makes. Silence before and after
// the voice is trimmed. Same API as clipRecorder.ts. Nothing is sent anywhere by this file.
import { useCallback, useEffect, useRef, useState } from 'react';
import { drop as leaveFloor, take } from '@/voice/floor';
import { encodeWav, trimSilence } from './wav';

// silent: the last take held no voice (a wrong microphone, or it was stopped at once), so the screen can say so.
export type ClipState = 'idle' | 'recording' | 'ready' | 'silent' | 'denied' | 'unavailable';
export type ClipRecorder = {
  state: ClipState; canRecord: boolean; playing: boolean; ms: number;
  start: () => Promise<void>; stop: () => Promise<void>; discard: () => void; play: () => void; stopPlaying: () => void;
  base64: () => Promise<string | null>;
};
export const MAX_CLIP_MS = 5000;
const RATE = 22050;
type WebkitWindow = Window & { webkitAudioContext?: typeof AudioContext };
const canAsk = () => typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && typeof window !== 'undefined' && !!(window.AudioContext || (window as WebkitWindow).webkitAudioContext);

let nextId = 0;
export function useClipRecorder(maxMs = MAX_CLIP_MS): ClipRecorder {
  const [state, setState] = useState<ClipState>(canAsk() ? 'idle' : 'unavailable');
  const [ms, setMs] = useState(0);
  const [playing, setPlaying] = useState(false);
  const rec = useRef<{ ctx: AudioContext; media: MediaStream; node: ScriptProcessorNode; chunks: Float32Array[]; rate: number } | null>(null);
  const wav = useRef<Blob | null>(null);
  const url = useRef<string | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const live = useRef(true);
  const id = useRef(`take${nextId++}`).current; // its name on the one-sound floor (src/voice/floor.ts)
  const starting = useRef(false);
  const stale = useRef(false); // discarded while the microphone was being asked for

  const close = () => {
    const r = rec.current;
    rec.current = null;
    if (!r) return null;
    try { r.node.disconnect(); } catch { /* already */ }
    r.media.getTracks().forEach((t) => t.stop());
    r.ctx.close().catch(() => {});
    return r;
  };
  const forget = () => {
    if (audio.current) { audio.current.pause(); audio.current = null; }
    if (url.current) { URL.revokeObjectURL(url.current); url.current = null; }
    wav.current = null;
  };
  useEffect(() => { live.current = true; return () => { live.current = false; leaveFloor(id); if (timer.current) clearTimeout(timer.current); close(); forget(); }; }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const stop = useCallback(async () => {
    if (timer.current) { clearTimeout(timer.current); timer.current = null; }
    const r = close();
    if (!r || !live.current) return;
    const total = r.chunks.reduce((n, c) => n + c.length, 0);
    const all = new Float32Array(total);
    let at = 0;
    for (const c of r.chunks) { all.set(c, at); at += c.length; }
    const voice = trimSilence(all, r.rate);
    if (!voice.length) { setState('silent'); setMs(0); return; }
    wav.current = encodeWav(voice, r.rate, RATE);
    url.current = URL.createObjectURL(wav.current);
    setMs(Math.round((voice.length / r.rate) * 1000));
    setState('ready');
  }, []);
  const stopRef = useRef(stop);
  stopRef.current = stop;

  const start = useCallback(async () => {
    if (rec.current || starting.current || !canAsk()) { if (!canAsk()) setState('unavailable'); return; }
    starting.current = true; // a second tap while the browser asks for the microphone starts nothing
    forget();
    setPlaying(false);
    let media: MediaStream;
    try {
      media = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    } catch (e) { starting.current = false; stale.current = false; if (live.current) setState(e && (e as Error).name === 'NotAllowedError' ? 'denied' : 'unavailable'); return; }
    starting.current = false;
    if (!live.current || stale.current) { stale.current = false; media.getTracks().forEach((t) => t.stop()); return; }
    take(id, () => { stopRef.current(); }); // nothing else sounds into the microphone
    const Ctx = (window.AudioContext || (window as WebkitWindow).webkitAudioContext) as typeof AudioContext;
    const ctx = new Ctx();
    const node = ctx.createScriptProcessor(4096, 1, 1);
    const chunks: Float32Array[] = [];
    node.onaudioprocess = (ev) => { chunks.push(new Float32Array(ev.inputBuffer.getChannelData(0))); };
    ctx.createMediaStreamSource(media).connect(node);
    node.connect(ctx.destination); // a script node only runs while connected; it writes silence, so nothing is heard
    ctx.resume().catch(() => {}); // some browsers start a context paused until a tap
    rec.current = { ctx, media, node, chunks, rate: ctx.sampleRate };
    setMs(0);
    setState('recording');
    timer.current = setTimeout(() => { stopRef.current(); }, maxMs);
  }, [maxMs, id]);

  // Also ends a recording in progress (or one still waiting for the microphone) without keeping it.
  const discard = useCallback(() => {
    if (timer.current) { clearTimeout(timer.current); timer.current = null; }
    if (starting.current) stale.current = true;
    close(); forget(); setPlaying(false); setMs(0); setState(canAsk() ? 'idle' : 'unavailable');
  }, []);
  const play = useCallback(() => {
    if (!url.current) return;
    take(id, () => { if (audio.current) audio.current.pause(); if (live.current) setPlaying(false); });
    if (audio.current) audio.current.pause();
    const a = new Audio(url.current);
    a.onended = () => { if (live.current) setPlaying(false); };
    audio.current = a;
    a.play().then(() => setPlaying(true), () => setPlaying(false));
  }, [id]);
  const stopPlaying = useCallback(() => { if (audio.current) audio.current.pause(); setPlaying(false); }, []);
  const base64 = useCallback(async () => {
    if (!wav.current) return null;
    const buf = new Uint8Array(await wav.current.arrayBuffer());
    let bin = '';
    for (let i = 0; i < buf.length; i += 8192) bin += String.fromCharCode.apply(null, Array.from(buf.subarray(i, i + 8192)));
    return btoa(bin);
  }, []);

  return { state, canRecord: canAsk(), playing, ms, start, stop, discard, play, stopPlaying, base64 };
}
