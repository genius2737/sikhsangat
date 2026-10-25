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
// To use real recordings instead: record each note, cut a steady part that loops cleanly, save it as a mono WAV with
// the same file name (e.g. assets/harmonium/C4.wav) and rebuild the app. See docs/HARMONIUM.md.
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'assets', 'harmonium');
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
  const lines = [];
  for (let m = LOW; m <= HIGH; m++) lines.push(`  ${m}: require('../../assets/harmonium/${noteName(m)}.wav'),`);
  const map = `// Generated by scripts/make-harmonium-sounds.js. Do not edit by hand: run the script again.
// The sounds are synthesised (additive synthesis), not recorded. Replace a file with a recording of the same name to change it.
export const NOTE_LOW = ${LOW};
export const NOTE_HIGH = ${HIGH};
export const NOTE_FILES: Record<number, number> = {
${lines.join('\n')}
};
export const TICK = require('../../assets/harmonium/tick.wav');
export const TOCK = require('../../assets/harmonium/tock.wav');
`;
  return { files, map };
}

const { files, map } = build();
if (process.argv.includes('--check')) {
  const stale = Object.keys(files).filter((f) => !fs.existsSync(path.join(OUT, f)) || !fs.readFileSync(path.join(OUT, f)).equals(files[f]));
  const mapStale = !fs.existsSync(MAP) || fs.readFileSync(MAP, 'utf8').replace(/\r\n/g, '\n') !== map;
  if (stale.length || mapStale) { console.error(`Out of date: ${[...stale, ...(mapStale ? ['src/harmonium/sounds.ts'] : [])].join(', ')}`); process.exit(1); }
  console.log(`ok: ${Object.keys(files).length} sound files are up to date`);
} else {
  fs.mkdirSync(OUT, { recursive: true });
  fs.mkdirSync(path.dirname(MAP), { recursive: true });
  let bytes = 0;
  for (const [f, b] of Object.entries(files)) { fs.writeFileSync(path.join(OUT, f), b); bytes += b.length; }
  fs.writeFileSync(MAP, map);
  console.log(`Wrote ${Object.keys(files).length} files to assets/harmonium (${(bytes / 1024 / 1024).toFixed(2)} MB) and src/harmonium/sounds.ts`);
}
