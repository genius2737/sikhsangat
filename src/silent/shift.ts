// The completely silent voice (owner, 30 Dec 2026: "completely silent, and still the same vibrations of a voice"). The same recording,
// word for word, moved up as a whole above what grown-up ears hear: a sound of f Hz becomes one of 18,500 + f Hz. The speaker
// really plays it, all the time, at an even strength; nothing of it is left where people hear. Single sideband without a carrier,
// not the FM or AM of US patent 5,159,703 at 14.5 kHz: that one is heard as a whistle, and a carrier beside the voice can make a
// speaker give the voice back. Why, and what is not proven: docs/RAKHYA.md, "Completely silent".
// Pure, no React: run by src/silent/shift.test.mjs. The same steps in Kotlin, for the phone: modules/sangat-bgvoice/.../Shift.kt.
export const OUT_RATE = 48000;
export const BASE = 18500; // where 0 Hz of the voice comes to be
const MID = 1650, HALF = 1350; // of the voice 300 to 3,000 Hz is kept, as in a telephone: enough for every word
// A quarter of the most a file can hold: about ten times the Whisper's level in the file, and well under what is advised as the
// most for the public near 20 kHz (70 dB), also with the phone's sound turned up, at a hand's length from its speaker.
export const PEAK = 0.25;
const EVEN_S = 0.02, AHEAD_S = 0.03, FADE_S = 0.02;

type Stage = [b0: number, b1: number, b2: number, a1: number, a2: number];
// A Butterworth low-pass of the 8th order, as four stages.
export function lowpass(rate: number, cut = HALF): Stage[] {
  const w = (2 * Math.PI * cut) / rate, c = Math.cos(w);
  return [1, 3, 5, 7].map((k) => {
    const al = Math.sin(w) * Math.cos((k * Math.PI) / 16), a0 = 1 + al; // sin w / 2Q, Q = 1 / (2 cos(k pi / 16))
    return [(1 - c) / 2 / a0, (1 - c) / a0, (1 - c) / 2 / a0, (-2 * c) / a0, (1 - al) / a0];
  });
}

// One pass over the recording. `peak` 0: only measures, and answers the highest point; else writes the finished sound to `out`.
function pass(x: Float32Array, rate: number, level: number, peak: number, out: Int16Array | null, from: Pass, until: number): Pass {
  const f = lowpass(rate), keep = 1 - Math.exp(-1 / (EVEN_S * rate)), floor = level * level * 0.02;
  const down = (2 * Math.PI * MID) / rate, up = (2 * Math.PI * (BASE + MID)) / OUT_RATE, step = rate / OUT_RATE;
  const total = out ? out.length : 0, fade = Math.round(FADE_S * OUT_RATE);
  const { zi, zq, hi, hq, ri, rq, rp } = from, wait = ri.length;
  let { i, power, top, o } = from;
  for (; i < until; i++) {
    const s = i < x.length ? x[i] : 0, a = down * i;
    let vi = s * Math.cos(a), vq = -s * Math.sin(a);
    for (let k = 0; k < 4; k++) {
      const [b0, b1, b2, a1, a2] = f[k], j = k * 2;
      let y = b0 * vi + zi[j]; zi[j] = b1 * vi - a1 * y + zi[j + 1]; zi[j + 1] = b2 * vi - a2 * y; vi = y;
      y = b0 * vq + zq[j]; zq[j] = b1 * vq - a1 * y + zq[j + 1]; zq[j + 1] = b2 * vq - a2 * y; vq = y;
    }
    // Even strength: soft words come up, the pauses between them stay pauses. The voice waits a moment behind the measuring, so that
    // the first sound of a word is not much stronger than the rest: the whole can then be stronger.
    power += keep * (vi * vi + vq * vq - power);
    const r = i % wait, bi = ri[r], bq = rq[r], g = 1 / Math.sqrt(Math.max(power, rp[r]) + floor);
    ri[r] = vi; rq[r] = vq; rp[r] = power;
    vi = bi * g; vq = bq * g;
    if (!out) { const m = vi * vi + vq * vq; if (m > top) top = m; continue; }
    hi[0] = hi[1]; hi[1] = hi[2]; hi[2] = hi[3]; hi[3] = vi;
    hq[0] = hq[1]; hq[1] = hq[2]; hq[2] = hq[3]; hq[3] = vq;
    // The four points are at-3 to at; what lies between at-2 and at-1 is written now.
    const at = i - wait;
    for (; o < total; o++) {
      const t = o * step - (at - 2);
      if (t >= 1) break;
      const p = cubic(hi, t), q = cubic(hq, t), b = (up * o) % (2 * Math.PI);
      const edge = Math.min(1, (o + 1) / fade, (total - o) / fade);
      out[o] = Math.round(32767 * Math.max(-1, Math.min(1, peak * edge * (p * Math.cos(b) - q * Math.sin(b)))));
    }
  }
  return { ...from, i, power, top, o };
}
type Pass = { i: number; power: number; top: number; o: number; zi: Float64Array; zq: Float64Array; hi: Float64Array; hq: Float64Array; ri: Float64Array; rq: Float64Array; rp: Float64Array };
const begin = (wait: number): Pass => ({ ri: new Float64Array(wait), rq: new Float64Array(wait), rp: new Float64Array(wait), i: 0, power: 0, top: 0, o: 0, zi: new Float64Array(8), zq: new Float64Array(8), hi: new Float64Array(4), hq: new Float64Array(4) });
const cubic = (h: Float64Array, t: number) => {
  const a = h[1], b = (h[2] - h[0]) / 2, c = h[0] - 2.5 * h[1] + 2 * h[2] - h[3] / 2, d = (h[3] - h[0]) / 2 + 1.5 * (h[1] - h[2]);
  return a + t * (b + t * (c + t * d));
};

// The whole recording (one channel), at any rate, as 16-bit samples at 48,000 a second, of the same length in time.
// `rest` is awaited between the parts, so that a page stays alive meanwhile.
export async function silentVoice(x: Float32Array, rate: number, rest: () => Promise<unknown> = async () => {}): Promise<Int16Array> {
  let sum = 0;
  for (let i = 0; i < x.length; i++) sum += x[i] * x[i];
  const level = Math.sqrt(sum / Math.max(1, x.length)) || 1, PART = rate * 4, wait = Math.round(AHEAD_S * rate), end = x.length + 4 + wait;
  const out = new Int16Array(Math.floor((x.length / rate) * OUT_RATE));
  let m = begin(wait);
  while (m.i < end) { m = pass(x, rate, level, 0, null, m, Math.min(end, m.i + PART)); await rest(); }
  let w = begin(wait);
  while (w.i < end) { w = pass(x, rate, level, PEAK / Math.sqrt(m.top || 1), out, w, Math.min(end, w.i + PART)); await rest(); }
  return out;
}

// How strong the voice is, for the moving bars of the page (./Bars.tsx): one figure 0 to 9 for every twelfth of a second of the
// very recording that is playing, as text. Nothing is made up: in a pause between the words they rest.
export const BARS_A_SECOND = 12;
export function strengths(x: Float32Array, rate: number): string {
  const n = Math.ceil((x.length / rate) * BARS_A_SECOND), each = rate / BARS_A_SECOND, rms: number[] = [];
  for (let k = 0; k < n; k++) {
    const a = Math.floor(k * each), b = Math.min(x.length, Math.floor((k + 1) * each));
    let sum = 0;
    for (let i = a; i < b; i++) sum += x[i] * x[i];
    rms.push(Math.sqrt(sum / Math.max(1, b - a)));
  }
  const top = Math.max(1e-6, ...rms);
  return rms.map((v) => Math.min(9, Math.round(9 * Math.sqrt(v / top)))).join('');
}
// The bars at one moment: the newest at the end.
export function barsAt(levels: string, sec: number, count: number): number[] {
  const at = Math.floor(sec * BARS_A_SECOND);
  return Array.from({ length: count }, (_, i) => Number(levels[at - count + 1 + i]) || 0);
}

export const barsNow = (figures: string, count: number): number[] => Array.from({ length: count }, (_, i) => Number(figures[i]) || 0);

export function wavOf(pcm: Int16Array, rate = OUT_RATE): Uint8Array<ArrayBuffer> {
  const bytes = new Uint8Array(44 + pcm.length * 2), v = new DataView(bytes.buffer);
  const word = (at: number, s: string) => { for (let i = 0; i < s.length; i++) bytes[at + i] = s.charCodeAt(i); };
  word(0, 'RIFF'); v.setUint32(4, 36 + pcm.length * 2, true); word(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); word(36, 'data'); v.setUint32(40, pcm.length * 2, true);
  bytes.set(new Uint8Array(pcm.buffer, pcm.byteOffset, pcm.byteLength), 44);
  return bytes;
}
