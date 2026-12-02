// PC tool (C-3). Copy into the wordsync toolkit folder (it runs emis.cjs from there).
// Listens with the model to one stretch of a Library track: node probe.cjs <id> <fromSec> <seconds>
// Streams that stretch with ffmpeg into <id>-probe/audio.mp3 (deleted afterwards), runs emis.cjs, then prints per 5 s:
// loudness (RMS dB) and the model's greedy letters, so a gap can be told apart as silence, music or missed words.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const [id, from, secs] = process.argv.slice(2);
const lib = JSON.parse(fs.readFileSync('C:/Users/Welcome/sangat-saathi-work/data/backend/library.json', 'utf8').replace(/^\uFEFF/, ''));
const t = (Array.isArray(lib) ? lib : lib.tracks || lib.items || Object.values(lib).find(Array.isArray)).find((x) => x.id === id);
const dir = path.join(__dirname, id + '-probe');
fs.mkdirSync(dir, { recursive: true });
const mp3 = path.join(dir, 'audio.mp3');
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', t.url, '-ss', from, '-t', secs, '-c:a', 'libmp3lame', '-q:a', '2', mp3]);
execFileSync('node', [path.join(__dirname, 'emis.cjs'), dir], { env: { ...process.env, SGGS_ASSETS: 'D:/Claude/SGGS_Shared' }, stdio: ['ignore', 'ignore', 'inherit'] });
const vocab = JSON.parse(fs.readFileSync('D:/Claude/SGGS_Shared/vocab.json', 'utf8'));
const sym = Object.fromEntries(Object.entries(vocab).map(([k, v]) => [v, k]));
const e = new Float32Array(fs.readFileSync(path.join(dir, 'emis.f32')).buffer.slice(0));
const V = 31, F = Math.floor(e.length / V);
// RMS per 5 s from the same stretch.
const pcm = execFileSync('ffmpeg', ['-v', 'error', '-i', mp3, '-ac', '1', '-ar', '8000', '-f', 'f32le', '-'], { maxBuffer: 1 << 28 });
const s = new Float32Array(pcm.buffer, pcm.byteOffset, pcm.byteLength / 4);
for (let w = 0; w * 250 < F; w++) {
  let out = '', last = -1;
  for (let f = w * 250; f < Math.min(F, (w + 1) * 250); f++) {
    let b = 0; for (let k = 1; k < V; k++) if (e[f * V + k] > e[f * V + b]) b = k;
    if (b !== last && b > 3) out += sym[b]; if (b !== last && b === 0 && out && !out.endsWith(' ')) {} last = b;
  }
  let sq = 0, n = 0; for (let k = w * 40000; k < Math.min(s.length, (w + 1) * 40000); k++) { sq += s[k] * s[k]; n++; }
  const db = n ? (10 * Math.log10(sq / n + 1e-12)).toFixed(0) : '-';
  const at = Number(from) + w * 5;
  console.log(`${String(Math.floor(at / 60)).padStart(2, '0')}:${String(at % 60).padStart(2, '0')}  ${String(db).padStart(4)} dB  ${out}`);
}
fs.rmSync(dir, { recursive: true, force: true });
