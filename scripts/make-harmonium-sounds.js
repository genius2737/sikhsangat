#!/usr/bin/env node
// Generates the Learn Harmonium sounds by additive synthesis. No samples, no downloads: every file is computed here.
// Run from the repo root: node scripts/make-harmonium-sounds.js   (add --check to only verify the files are up to date)
//
// Writes assets/harmonium/<note>.wav (G2 ... Fs6, one per semitone), tick.wav and tock.wav (metronome),
// and src/harmonium/sounds.ts (the require() list the app bundles). The output is deterministic, so running it
// again gives byte-identical files.
//
// Each note is a seamless loop of a reed-organ style tone: two reeds a little apart (they beat gently, once per loop),
// a rich set of harmonics with a soft top, and a breath of bellows noise. The loop is crossfaded end-into-start so
// it can repeat forever without a click. The soft attack and release are added when the note plays (a short volume
// ramp in src/harmonium/audio.ts), because a looping file cannot have its own start and end.
//
// The richer reed set (feat_harm_reed_sound, off by default) is written to assets/harmonium/reed/ by the same run:
// see "Reed sound" below. Both sets are synthesised: nothing is recorded and nothing is downloaded.
//
// To use real recordings instead: record each note, cut a steady part that loops cleanly, save it as a mono WAV with
// the same file name (e.g. assets/harmonium/C4.wav) and rebuild the app. See docs/HARMONIUM.md.
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'assets', 'harmonium');
const REED_OUT = path.join(OUT, 'reed');
const MAP = path.join(ROOT, 'src', 'harmonium', 'sounds.ts');
const RATE = 22050; // mono, 16-bit: small enough to bundle, and every harmonic used stays far below half of this
const LOW = 43, HIGH = 90; // G2 to F#6: three octaves from C3, shifted down 5 or up 6 semitones by the Sa selector
const LOOP_SECONDS = 0.8;
const FADE = 1800; // samples crossfaded at the loop point (about 80 ms)

const NAMES = ['C', 'Cs', 'D', 'Ds', 'E', 'F', 'Fs', 'G', 'Gs', 'A', 'As', 'B'];
const noteName = (midi) => `${NAMES[midi % 12]}${Math.floor(midi / 12) - 1}`;
const freqOf = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

// A small seeded generator, so the noise (and so the files) are the same on every run.
function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296 - 0.5; };
}

// Harmonic strengths of one reed: a falling slope with a gentle bump around 1.2 kHz (the "nasal" reed colour),
// and a soft roll-off above 4 kHz so high notes do not sound harsh.
function harmonics(f) {
  const out = [];
  for (let h = 1; h * f < 0.42 * RATE && h <= 24; h++) {
    const hz = h * f;
    const slope = 1 / Math.pow(h, 0.85);
    const bump = 1 + 0.9 * Math.exp(-Math.pow((hz - 1200) / 700, 2));
    const top = 1 / (1 + Math.pow(hz / 4000, 3));
    const evenDip = h % 2 === 0 ? 0.75 : 1; // reeds are a little stronger on odd harmonics
    out.push({ h, a: slope * bump * top * evenDip });
  }
  return out;
}

function renderNote(midi) {
  const f = freqOf(midi);
  // A whole number of cycles close to LOOP_SECONDS, so the crossfade joins nearly matching waves.
  const cycles = Math.max(1, Math.round(f * LOOP_SECONDS));
  const n = Math.round((cycles / f) * RATE);
  const loopSec = n / RATE;
  const beat = 1 / loopSec; // the second reed is this much sharper: exactly one slow beat per loop
  const parts = harmonics(f);
  const noise = rng(midi * 7919);
  const total = n + FADE;
  const raw = new Float64Array(total);
  // Phases are fixed per harmonic (not all zero), which spreads the peaks and keeps the level even.
  const ph = parts.map((p, i) => (i * 2.399) % (2 * Math.PI));
  let lp = 0;
  for (let i = 0; i < total; i++) {
    const t = i / RATE;
    let v = 0;
    for (let k = 0; k < parts.length; k++) {
      const { h, a } = parts[k];
      v += a * Math.sin(2 * Math.PI * h * f * t + ph[k]);
      v += 0.55 * a * Math.sin(2 * Math.PI * h * (f + beat) * t + ph[k] * 1.7);
    }
    lp += 0.08 * (noise() - lp); // low-passed bellows air
    raw[i] = v + lp * 0.6;
  }
  // Crossfade: the tail after the loop end blends into the start, so sample n-1 runs straight into sample 0.
  const out = new Float64Array(n);
  for (let i = 0; i < n; i++) out[i] = raw[i];
  for (let i = 0; i < FADE; i++) {
    const w = Math.sin((i / FADE) * Math.PI / 2); // equal-power
    out[i] = raw[i] * w + raw[n + i] * Math.cos((i / FADE) * Math.PI / 2);
  }
  return normalise(out, 0.32, 0.7);
}

// Even loudness across the range (by RMS), never above the peak limit, so several keys together do not clip.
function normalise(x, rms, peak) {
  let sum = 0, max = 0;
  for (const v of x) { sum += v * v; max = Math.max(max, Math.abs(v)); }
  const g = Math.min(rms / Math.sqrt(sum / x.length || 1), peak / (max || 1));
  return x.map((v) => v * g);
}

// Metronome: a short wooden click (tick, the first beat of a cycle is "tock", a little lower and stronger).
function renderClick(freq, len, level) {
  const n = Math.round(len * RATE);
  const noise = rng(Math.round(freq));
  const out = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    const env = Math.min(1, i / 40) * Math.exp(-t * 60); // soft attack (2 ms), quick release
    out[i] = env * (Math.sin(2 * Math.PI * freq * t) + 0.4 * Math.sin(2 * Math.PI * freq * 2.7 * t) + 0.25 * noise());
  }
  return normalise(out, 1, level);
}

// ---------- Reed sound (feat_harm_reed_sound): a richer, still synthesised harmonium voice ----------
// Three reeds per key, as on a harmonium with more than one reed bank: the main reed, a second reed tuned a little
// sharp (the slow beating that makes a harmonium sound alive), and from about D3 up a quieter bass reed an octave
// below. Each reed is bright and nasal (a free reed's many harmonics, with the hollow body of the reed chamber
// around 900 Hz and 2.5 kHz), each harmonic moves slowly in level, the bellows pressure wavers a little, and air
// noise is pulsed by the reed opening and closing.
//
// Clean loop by construction: the loop length (n samples, about one second) is chosen so the main reed makes a whole,
// even number of cycles in it (k), with a pitch error far under one cent. Then every partial (the harmonics of all
// three reeds, the beating, the level changes and the air noise, filtered round the loop) repeats exactly every n
// samples, so the last sample runs straight into the first: no crossfade and no click.
//
// The bellows attack and release are two short one-shot sounds (bellows-in.wav, the pallet opening and the first
// rush of air; bellows-out.wav, the pallet closing), played by src/harmonium/audio.ts over the key's own curved
// fade in and fade out (src/harmonium/envelope.ts).
const REED_LOOP_MIN = 0.9, REED_LOOP_MAX = 1.1; // seconds
const REED_TOP = 0.45 * RATE; // no partial at or above this (well under half the sample rate: no aliasing)

// The loop plan of one key: n samples, k cycles of the main reed (even, for the bass reed), m beats per loop.
function reedPlan(midi) {
  const f = freqOf(midi);
  let best = null;
  for (let n = Math.round(REED_LOOP_MIN * RATE); n <= Math.round(REED_LOOP_MAX * RATE); n++) {
    const c = (f * n) / RATE;
    const k = 2 * Math.round(c / 2);
    const err = Math.abs(c - k) / k;
    if (!best || err < best.err) best = { n, k, err };
  }
  const { n, k } = best;
  const sounding = (k * RATE) / n;
  // Beats: about 1 a second low down, 2 in the middle, 3 at the top (a wider beat on low notes, as on real reeds).
  const m = Math.max(1, Math.min(3, Math.round((0.9 + f / 300) * (n / RATE))));
  return { f, n, k, m, sounding, cents: 1200 * Math.log2(sounding / f) };
}

// Strength of harmonic h of a reed whose harmonic sits at hz.
function reedSpectrum(hz, h) {
  const slope = 1 / Math.pow(h, 0.6);
  const body = 1 + 1.3 * Math.exp(-Math.pow((hz - 900) / 380, 2));
  const presence = 1 + 0.7 * Math.exp(-Math.pow((hz - 2500) / 800, 2));
  const top = 1 / (1 + Math.pow(hz / 5200, 4));
  const even = h % 2 === 0 ? 0.82 : 1;
  return slope * body * presence * top * even;
}

// Every partial of a key: cycles per loop (c), strength (a), phase (ph), and its slow level change (s cycles a loop).
function reedPartials(plan) {
  const { k, m, n } = plan;
  const hzOf = (c) => (c * RATE) / n;
  const bass = Math.max(0, Math.min(1, (plan.f - 150) / 150)) * 0.4;
  const reeds = [
    { base: k, level: 1, seed: 0 }, // main reed
    { base: k + m, level: 0.72, seed: 1 }, // second reed, a little sharp
    ...(bass > 0 ? [{ base: k / 2, level: bass, seed: 2 }] : []), // bass reed, an octave below
  ];
  const out = [];
  for (const r of reeds) {
    let count = 0;
    while (count < 48 && hzOf((count + 1) * r.base) < REED_TOP) count++;
    for (let h = 1; h <= count; h++) {
      const i = out.length;
      out.push({
        c: h * r.base,
        a: r.level * reedSpectrum(hzOf(h * r.base), h),
        // Quadratic (Schroeder) phases: the harmonics never all peak at once, so the wave stays even and every key
        // can be as loud as the others under the same peak limit. (A phase that grows in a straight line with h
        // only shifts the wave in time and makes tall spikes.)
        ph: ((Math.PI * h * h) / count + r.seed * 1.618) % (2 * Math.PI),
        s: 1 + ((h + r.seed) % 2), // 1 or 2 slow swells a loop
        sp: (i * 0.731) % (2 * Math.PI),
      });
    }
  }
  return out;
}

// One key of the reed set, as a seamless loop of n samples.
function renderReed(midi) {
  const plan = reedPlan(midi);
  const { n, k } = plan;
  // Exact tables: a partial with c whole cycles a loop is sinT[(c * i) % n], so it is periodic in n to the sample.
  const sinT = new Float64Array(n), cosT = new Float64Array(n);
  for (let i = 0; i < n; i++) { sinT[i] = Math.sin((2 * Math.PI * i) / n); cosT[i] = Math.cos((2 * Math.PI * i) / n); }
  const at = (c, i, ph) => sinT[(c * i) % n] * Math.cos(ph) + cosT[(c * i) % n] * Math.sin(ph);
  const tone = new Float64Array(n);
  for (const p of reedPartials(plan)) {
    const cp = Math.cos(p.ph), sp = Math.sin(p.ph), cs = Math.cos(p.sp), ss = Math.sin(p.sp);
    for (let i = 0; i < n; i++) {
      const j = (p.c * i) % n, q = (p.s * i) % n;
      const swell = 1 + 0.06 * (sinT[q] * cs + cosT[q] * ss);
      tone[i] += p.a * swell * (sinT[j] * cp + cosT[j] * sp);
    }
  }
  // Bellows pressure: a small, slow waver (one and three times a loop).
  for (let i = 0; i < n; i++) tone[i] *= 1 + 0.012 * sinT[i % n] + 0.006 * at(3, i, 1.1);
  // Air: white noise filtered round the loop (two passes, so the filter has settled where the loop joins), then
  // pulsed by the reed (loudest while it is open), mixed well under the tone.
  const noise = rng(midi * 104729);
  const white = new Float64Array(n);
  for (let i = 0; i < n; i++) white[i] = noise();
  const air = new Float64Array(n);
  let lo = 0, prevLo = 0, hi = 0;
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < n; i++) {
      lo += 0.25 * (white[i] - lo); // soften the top
      hi = 0.97 * (hi + lo - prevLo); // take away the rumble
      prevLo = lo;
      if (pass === 1) air[i] = hi;
    }
  }
  let toneSum = 0, airSum = 0;
  for (let i = 0; i < n; i++) {
    const open = Math.pow((1 + cosT[(k * i) % n]) / 2, 2);
    air[i] *= 0.35 + 0.65 * open;
    toneSum += tone[i] * tone[i];
    airSum += air[i] * air[i];
  }
  const airGain = airSum > 0 ? 0.035 * Math.sqrt(toneSum / airSum) : 0;
  const out = new Float64Array(n);
  let mean = 0;
  for (let i = 0; i < n; i++) { out[i] = tone[i] + air[i] * airGain; mean += out[i] / n; }
  for (let i = 0; i < n; i++) out[i] -= mean; // no DC offset (the mean of a periodic signal: still periodic)
  // The same level on every key (0.175 RMS is reachable by all of them under the 0.7 peak limit, so none is held back).
  return normalise(out, 0.175, 0.7);
}

// Bellows one-shots: filtered air with a soft low thump. They start and end at silence.
function renderBellows(len, dark, attackMs, decay, thumpHz, thump, peak, seed) {
  const n = Math.round(len * RATE);
  const noise = rng(seed);
  const out = new Float64Array(n);
  let lo = 0;
  const fadeOut = Math.round(0.012 * RATE);
  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    lo += dark * (noise() - lo);
    const env = Math.min(1, t / (attackMs / 1000)) * Math.exp(-t * decay) * Math.min(1, (n - 1 - i) / fadeOut);
    out[i] = env * (lo + thump * Math.sin(2 * Math.PI * thumpHz * t) * Math.exp(-t * decay * 1.5));
  }
  return normalise(out, 1, peak);
}
const renderBellowsIn = () => renderBellows(0.16, 0.08, 4, 30, 70, 0.5, 0.5, 4242);
const renderBellowsOut = () => renderBellows(0.22, 0.05, 10, 18, 55, 0.3, 0.35, 2424);

function wav(samples) {
  const data = Buffer.alloc(samples.length * 2);
  samples.forEach((v, i) => data.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(v * 32767))), i * 2));
  const head = Buffer.alloc(44);
  head.write('RIFF', 0); head.writeUInt32LE(36 + data.length, 4); head.write('WAVE', 8);
  head.write('fmt ', 12); head.writeUInt32LE(16, 16); head.writeUInt16LE(1, 20); head.writeUInt16LE(1, 22);
  head.writeUInt32LE(RATE, 24); head.writeUInt32LE(RATE * 2, 28); head.writeUInt16LE(2, 32); head.writeUInt16LE(16, 34);
  head.write('data', 36); head.writeUInt32LE(data.length, 40);
  return Buffer.concat([head, data]);
}

function build() {
  const files = {};
  for (let m = LOW; m <= HIGH; m++) files[noteName(m) + '.wav'] = wav(renderNote(m));
  files['tick.wav'] = wav(renderClick(1500, 0.06, 0.6));
  files['tock.wav'] = wav(renderClick(1000, 0.08, 0.8));
  for (let m = LOW; m <= HIGH; m++) files[`reed/${noteName(m)}.wav`] = wav(renderReed(m));
  files['reed/bellows-in.wav'] = wav(renderBellowsIn());
  files['reed/bellows-out.wav'] = wav(renderBellowsOut());
  const lines = [], reedLines = [];
  for (let m = LOW; m <= HIGH; m++) lines.push(`  ${m}: require('../../assets/harmonium/${noteName(m)}.wav'),`);
  for (let m = LOW; m <= HIGH; m++) reedLines.push(`  ${m}: require('../../assets/harmonium/reed/${noteName(m)}.wav'),`);
  const map = `// Generated by scripts/make-harmonium-sounds.js. Do not edit by hand: run the script again.
// The sounds are synthesised (additive synthesis), not recorded. Replace a file with a recording of the same name to change it.
export const NOTE_LOW = ${LOW};
export const NOTE_HIGH = ${HIGH};
export const NOTE_FILES: Record<number, number> = {
${lines.join('\n')}
};
export const TICK = require('../../assets/harmonium/tick.wav');
export const TOCK = require('../../assets/harmonium/tock.wav');
// The richer reed set (feat_harm_reed_sound): three reeds per key, seamless loops, and the bellows one-shots.
export const REED_FILES: Record<number, number> = {
${reedLines.join('\n')}
};
export const BELLOWS_IN = require('../../assets/harmonium/reed/bellows-in.wav');
export const BELLOWS_OUT = require('../../assets/harmonium/reed/bellows-out.wav');
`;
  return { files, map };
}

module.exports = { RATE, LOW, HIGH, REED_LOOP_MIN, REED_LOOP_MAX, REED_TOP, freqOf, noteName, reedPlan, reedPartials, renderReed, renderBellowsIn, renderBellowsOut, renderNote, build };
function main() {
  const { files, map } = build();
  if (process.argv.includes('--check')) {
    const stale = Object.keys(files).filter((f) => !fs.existsSync(path.join(OUT, f)) || !fs.readFileSync(path.join(OUT, f)).equals(files[f]));
    const mapStale = !fs.existsSync(MAP) || fs.readFileSync(MAP, 'utf8').replace(/\r\n/g, '\n') !== map;
    if (stale.length || mapStale) { console.error(`Out of date: ${[...stale, ...(mapStale ? ['src/harmonium/sounds.ts'] : [])].join(', ')}`); process.exit(1); }
    console.log(`ok: ${Object.keys(files).length} sound files are up to date`);
  } else {
    fs.mkdirSync(REED_OUT, { recursive: true });
    fs.mkdirSync(path.dirname(MAP), { recursive: true });
    let bytes = 0;
    for (const [f, b] of Object.entries(files)) { fs.writeFileSync(path.join(OUT, f), b); bytes += b.length; }
    fs.writeFileSync(MAP, map);
    console.log(`Wrote ${Object.keys(files).length} files to assets/harmonium and assets/harmonium/reed (${(bytes / 1024 / 1024).toFixed(2)} MB) and src/harmonium/sounds.ts`);
  }
}
if (require.main === module) main();
