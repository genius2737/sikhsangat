// WAV for short voice clips in a browser (src/gurmukhi/clipRecorder.web.ts): trim the silence around the voice, resample,
// and write 16-bit mono PCM. Pure functions, tested by src/gurmukhi/recorder.test.mjs.

// Keeps the voice and 0.15 s either side of it. The level that counts as voice follows the clip's own loudest part, so a
// quiet microphone still works; a clip with no voice at all comes back empty.
export function trimSilence(x: Float32Array, rate: number): Float32Array {
  const win = Math.max(1, Math.round(rate * 0.02));
  let peak = 0;
  const rms: number[] = [];
  for (let i = 0; i < x.length; i += win) {
    let s = 0;
    const end = Math.min(x.length, i + win);
    for (let j = i; j < end; j++) s += x[j] * x[j];
    const v = Math.sqrt(s / (end - i));
    rms.push(v);
    if (v > peak) peak = v;
  }
  if (peak < 0.005) return new Float32Array(0);
  const gate = Math.max(0.004, peak * 0.08);
  const first = rms.findIndex((v) => v >= gate);
  let last = rms.length - 1;
  while (last > first && rms[last] < gate) last--;
  const pad = Math.round(rate * 0.15);
  return x.slice(Math.max(0, first * win - pad), Math.min(x.length, (last + 1) * win + pad));
}

// Linear resampling is enough for speech at these rates.
export function resample(x: Float32Array, from: number, to: number): Float32Array {
  if (from === to) return x;
  const n = Math.max(1, Math.round((x.length * to) / from));
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const p = (i * from) / to, k = Math.floor(p), f = p - k;
    out[i] = (x[k] ?? 0) * (1 - f) + (x[k + 1] ?? x[k] ?? 0) * f;
  }
  return out;
}

export function wavBytes(x: Float32Array, rate: number): Uint8Array {
  const data = x.length * 2;
  const b = new Uint8Array(44 + data);
  const v = new DataView(b.buffer);
  const str = (at: number, s: string) => { for (let i = 0; i < s.length; i++) b[at + i] = s.charCodeAt(i); };
  str(0, 'RIFF'); v.setUint32(4, 36 + data, true); str(8, 'WAVE');
  str(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  str(36, 'data'); v.setUint32(40, data, true);
  for (let i = 0; i < x.length; i++) { const s = Math.max(-1, Math.min(1, x[i])); v.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true); }
  return b;
}

export function encodeWav(x: Float32Array, from: number, to: number): Blob {
  return new Blob([wavBytes(resample(x, from, to), to) as BlobPart], { type: 'audio/wav' });
}
