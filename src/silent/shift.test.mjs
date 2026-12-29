// Run: node src/silent/shift.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { barsAt, BARS_A_SECOND, BASE, OUT_RATE, PEAK, silentVoice, strengths, wavOf } from './shift.ts';

// Words are short bursts of a voice: a buzz of 140 Hz with its overtones, half a second long, with rests between.
const voice = (rate, sec) => Float32Array.from({ length: rate * sec }, (_, i) => {
  const t = i / rate;
  if (t % 1 > 0.5) return 0;
  let v = 0;
  for (let k = 1; k * 140 < 7000; k++) v += Math.sin(2 * Math.PI * 140 * k * t + k * k) / k;
  return v * 0.1 * Math.sin(2 * Math.PI * (t % 1)) ** 2;
});
// How strong the sound is between two pitches, in dB under the most a file can hold (a spectrum of 4,096 points, averaged).
const N = 4096, WIN = Float64Array.from({ length: N }, (_, i) => { const a = (2 * Math.PI * i) / N; return 0.35875 - 0.48829 * Math.cos(a) + 0.14128 * Math.cos(2 * a) - 0.01168 * Math.cos(3 * a); });
const POWER = WIN.reduce((a, w) => a + w * w, 0);
function spectrum(x) {
  const out = new Float64Array(N / 2);
  let parts = 0;
  for (let from = 0; from + N <= x.length; from += N / 2, parts++) {
    const re = Float64Array.from(WIN, (w, i) => (w * x[from + i]) / 32768), im = new Float64Array(N);
    for (let i = 1, j = 0; i < N; i++) { let b = N >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) [re[i], re[j]] = [re[j], re[i]]; }
    for (let len = 2; len <= N; len *= 2) for (let i = 0; i < N; i += len) for (let k = 0; k < len / 2; k++) {
      const a = (-2 * Math.PI * k) / len, c = Math.cos(a), d = Math.sin(a), p = i + k, q = p + len / 2, r = re[q] * c - im[q] * d, t = re[q] * d + im[q] * c;
      re[q] = re[p] - r; im[q] = im[p] - t; re[p] += r; im[p] += t;
    }
    for (let k = 0; k < N / 2; k++) out[k] += (2 * (re[k] ** 2 + im[k] ** 2)) / (N * POWER);
  }
  return (lo, hi) => { let sum = 0; for (let k = Math.ceil((lo * N) / OUT_RATE); k < (hi * N) / OUT_RATE; k++) sum += out[k] / parts; return 10 * Math.log10(sum + 1e-20); };
}

for (const rate of [16000, 22050, 24000, 44100, 48000]) {
  test(`from ${rate}: nothing is left where people hear, and the voice is above it, as long as it was`, async () => {
    const x = voice(rate, 4), y = await silentVoice(x, rate);
    assert.equal(y.length, OUT_RATE * 4);
    const s = spectrum(y), loud = s(BASE, 22000), heard = s(0, 15000);
    assert.ok(loud > -36, `the voice: ${loud}`);
    assert.ok(heard < -78, `under 15 kHz: ${heard}`);
    const most = y.reduce((a, v) => Math.max(a, Math.abs(v)), 0) / 32768;
    assert.ok(most <= PEAK * 1.05 && most > PEAK * 0.9, `never stronger than it should be, and not weaker: ${most}`);
    assert.ok(Math.abs(y[0]) < 50 && Math.abs(y.at(-1)) < 50, 'it begins and ends softly, so that the repeat has no click');
  });
}
test('every pitch of the voice is there, moved by the same amount', async () => {
  const x = Float32Array.from({ length: 48000 }, (_, i) => 0.2 * Math.sin((2 * Math.PI * 1000 * i) / 48000));
  const y = await silentVoice(x, 48000);
  const s = spectrum(y);
  assert.ok(s(BASE + 950, BASE + 1050) > -20); assert.ok(s(BASE - 1050, BASE - 950) < -60, 'one side only'); assert.ok(s(BASE - 50, BASE + 50) < -60, 'no carrier');
});
test('a soft reading comes out as strong as a loud one', async () => {
  const x = voice(24000, 3), rms = (y) => Math.sqrt(y.reduce((s, v) => s + v * v, 0) / y.length);
  const a = rms(await silentVoice(x, 24000)), b = rms(await silentVoice(x.map((v) => v / 20), 24000));
  assert.ok(Math.abs(a / b - 1) < 0.02);
});
test('silence stays silence', async () => { assert.ok((await silentVoice(new Float32Array(8000), 8000)).every((v) => v === 0)); });
test('the bars are the voice: they move in the words and rest between them', () => {
  const l = strengths(voice(16000, 3), 16000);
  assert.equal(l.length, 3 * BARS_A_SECOND); assert.match(l, /9/);
  assert.ok(Number(l[3]) > 5 && l[8] === '0', l);
  assert.deepEqual(barsAt('123', 2 / BARS_A_SECOND, 4), [0, 1, 2, 3]); assert.deepEqual(barsAt('123', 9, 2), [0, 0]); assert.deepEqual(barsAt('', 0, 2), [0, 0]);
});
test('the file is a WAV of 48,000 a second', () => {
  const v = new DataView(wavOf(new Int16Array([1, -2])).buffer);
  assert.equal(v.byteLength, 48); assert.equal(v.getUint32(24, true), 48000); assert.equal(v.getInt16(46, true), -2);
});
test('the phone does the same steps with the same figures (Shift.kt)', () => {
  const kt = readFileSync(new URL('../../modules/sangat-bgvoice/android/src/main/java/expo/modules/sangatbgvoice/Shift.kt', import.meta.url), 'utf8');
  const ts = readFileSync(new URL('./shift.ts', import.meta.url), 'utf8');
  for (const n of ['BASE', 'MID', 'HALF', 'PEAK', 'EVEN_S', 'AHEAD_S', 'FADE_S']) assert.equal(Number(kt.match(new RegExp(`${n} = ([\\d.]+)`))[1]), Number(ts.match(new RegExp(`${n} = ([\\d.]+)`))[1]), n);
});
test('silent never falls back to the voice aloud', () => {
  const s = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
  assert.match(s('../rakhya/Silent.tsx'), /how === 'silent' \? silentOf\(url\) : near/);
  assert.doesNotMatch(s('./make.ts') + s('./make.web.ts'), /catch\([^)]*=> url\)/);
  assert.match(s('../../app/affirmations/voice.tsx'), /if \(vp\.loud === 'silent'\) \{[\s\S]*?test\.say[\s\S]*?return;\s*\}\s*Speech\.speak/);
});
