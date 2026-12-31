// The silent sound's Kotlin against src/silent/shift.ts, on a computer: Shift.kt gives what shift.ts gives, and ShiftLive.kt (Silent while
// it plays) the same sound piece by piece. Needs Java and the Kotlin compiler (KOTLINC=<path>, or on the PATH; GitHub's machines have it).
// Run: node scripts/phone/shift-check.mjs
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { OUT_RATE, silentVoice, strengths } from '../../src/silent/shift.ts';
const here = fileURLToPath(new URL('.', import.meta.url)), kt = join(here, '../../modules/sangat-bgvoice/android/src/main/java/expo/modules/sangatbgvoice/');
const dir = mkdtempSync(join(tmpdir(), 'shift-')), jar = join(dir, 'check.jar');
execFileSync(process.env.KOTLINC || 'kotlinc', ['-nowarn', join(kt, 'Shift.kt'), join(kt, 'ShiftLive.kt'), join(here, 'shift-check.kt'), '-include-runtime', '-d', jar], { stdio: ['ignore', 'ignore', 'inherit'] });

// Words of a deep and a high voice in turn, soft and strong, with rests, over a quiet drone: like a paath with a tanpura.
const voice = (rate, sec) => { let p = 0; return Int16Array.from({ length: Math.round(rate * sec) }, (_, i) => {
  const t = i / rate, w = t % 1, at = Math.floor(t);
  p += (at % 2 ? 210 : 110) * (1 + 0.03 * Math.sin(2 * Math.PI * 5 * t)) / rate;
  let v = 0;
  for (let k = 1; k * 230 < Math.min(rate / 2, 7000); k++) v += Math.sin(2 * Math.PI * k * p) / k;
  v *= w > 0.6 ? 0 : 0.12 * [1, 0.3, 0.6, 1.8][at % 4] * Math.min(1, w * 60, (0.6 - w) * 60);
  return Math.round(32767 * (v + 0.004 * Math.sin(2 * Math.PI * 220 * t)));
}); };
// Power between two pitches, in dB under the most a file can hold (4,096 points, a window with very low sides).
const N = 4096, WIN = Float64Array.from({ length: N }, (_, i) => { const a = (2 * Math.PI * i) / N; return 0.35875 - 0.48829 * Math.cos(a) + 0.14128 * Math.cos(2 * a) - 0.01168 * Math.cos(3 * a); });
const POWER = WIN.reduce((a, w) => a + w * w, 0);
function between(x, lo, hi) {
  let sum = 0, parts = 0;
  for (let from = 0; from + N <= x.length; from += N / 2, parts++) {
    const re = Float64Array.from(WIN, (w, i) => (w * x[from + i]) / 32768), im = new Float64Array(N);
    for (let i = 1, j = 0; i < N; i++) { let b = N >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) [re[i], re[j]] = [re[j], re[i]]; }
    for (let n = 2; n <= N; n <<= 1) for (let k = 0; k < n / 2; k++) {
      const c = Math.cos((-2 * Math.PI * k) / n), s = Math.sin((-2 * Math.PI * k) / n);
      for (let i = k; i < N; i += n) { const j = i + n / 2, r = re[j] * c - im[j] * s, q = re[j] * s + im[j] * c; re[j] = re[i] - r; im[j] = im[i] - q; re[i] += r; im[i] += q; }
    }
    for (let i = Math.ceil((lo * N) / OUT_RATE); i < (hi * N) / OUT_RATE; i++) sum += (2 * (re[i] ** 2 + im[i] ** 2)) / (N * POWER);
  }
  return 10 * Math.log10(sum / parts + 1e-15);
}
const pcm = (f, skip = 0) => { const b = readFileSync(f); return new Int16Array(b.buffer.slice(b.byteOffset + skip, b.byteOffset + b.length)); };
// The outline of the sound (the words as they come and go), and how alike two outlines are.
const outline = (x) => Array.from({ length: Math.floor(x.length / 480) }, (_, k) => Math.sqrt(x.subarray(k * 480, k * 480 + 480).reduce((a, v) => a + v * v, 0) / 480));
const alike = (a, b) => { const n = Math.min(a.length, b.length), m = (v) => v.slice(0, n).reduce((s, x) => s + x, 0) / n, p = m(a), q = m(b); let ab = 0, aa = 0, bb = 0; for (let i = 0; i < n; i++) { ab += (a[i] - p) * (b[i] - q); aa += (a[i] - p) ** 2; bb += (b[i] - q) ** 2; } return ab / Math.sqrt(aa * bb); };

for (const rate of [8000, 16000, 22050, 24000, 32000, 44100, 48000]) {
  const x = voice(rate, 12.345), raw = join(dir, `${rate}`), secs = x.length / rate;
  writeFileSync(raw, Buffer.from(x.buffer));
  const said = execFileSync('java', ['-cp', jar, 'Shift_checkKt', raw, String(rate), raw], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  const ts = await silentVoice(Float32Array.from(x, (v) => v / 32768), rate), whole = pcm(`${raw}.whole.wav`, 44), live = pcm(`${raw}.live`), jump = pcm(`${raw}.jump`);
  assert.equal(whole.length, ts.length);
  let most = 0; for (let i = 0; i < ts.length; i++) most = Math.max(most, Math.abs(ts[i] - whole[i]));
  assert.ok(most <= 1, `Shift.kt is not shift.ts at ${rate}: ${most}`);
  assert.equal(live.length, Math.floor((x.length * OUT_RATE) / rate), 'as long as the recording');
  assert.equal(jump.length, Math.floor(((x.length - rate * 2) * OUT_RATE) / rate), 'after a jump too');
  const low = between(live, 20, 15000), mid = between(live, 15000, 18000), high = between(live, 18000, 23900), file = between(whole, 18000, 23900), fileLow = between(whole, 20, 15000), top = live.reduce((a, v) => Math.max(a, Math.abs(v)), 0);
  const same = alike(outline(whole), outline(live)), m = Object.fromEntries([...said.matchAll(/(\w+)=(-?[\d.]+)/g)].map((q) => [q[1], Number(q[2])]));
  console.log(`${rate}: under 15 kHz ${low.toFixed(1)} dB, 15 to 18 kHz ${mid.toFixed(1)}, over 18 kHz ${high.toFixed(1)} (the file way ${fileLow.toFixed(1)} and ${file.toFixed(1)}), peak ${(top / 32767).toFixed(3)}, outline ${same.toFixed(3)}, ${said.match(/ms (\d+)/)[1]} ms for ${secs.toFixed(0)} s, own measure ${m.under15k} / ${m.over18k}`);
  assert.ok(low < fileLow + 1.5, 'as little where people hear as a recording made whole'); assert.ok(high - mid > 40);
  assert.ok(Math.abs(high - file) < 1.5, 'as strong as a recording made whole');
  assert.ok(top <= 0.27 * 32767, 'the limit holds'); assert.ok(same > 0.95, 'the same words at the same moments');
  assert.ok(Math.abs(m.over18k - high) < 1 && m.over18k - m.under15k > 45, 'the check of the emulator measures right');
  const [bars, bars2] = [...said.matchAll(/bars2? (\d+)/g)].map((q) => q[1]), all = strengths(Float32Array.from(x, (v) => v / 32768), rate);
  assert.equal(bars.length, 60); assert.ok(alike([...bars].map(Number), [...all.slice(Math.floor((secs - 0.01) * 12) - 59)].map(Number)) > 0.9, 'the bars are of the same moments');
  assert.ok(alike([...bars].map(Number), [...bars2].map(Number)) > 0.98, 'and after a jump');
}
console.log('All good');
