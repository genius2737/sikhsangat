// PC tool (C-3). Copy into the wordsync toolkit folder (it runs emis.cjs and wordsync.cjs from there).
// Realign a paath track from the point where its bani really starts: node realign.cjs <id> <baniId> <offsetSec>
// Streams the audio from <offset> into <id>/audio.mp3 (deleted afterwards), fetches the BaniDB text, runs the model
// (emis.cjs) and the alignment (wordsync.cjs align), then adds the offset back to every time and writes
// G:\Gurbani App Data\timing-fix\wordsync\<id>.json. The live data folder is only read.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const [id, bani, off] = process.argv.slice(2);
const offset = Number(off);
const lib = JSON.parse(fs.readFileSync('C:/Users/Welcome/sangat-saathi-work/data/backend/library.json', 'utf8').replace(/^\uFEFF/, ''));
const t = (Array.isArray(lib) ? lib : lib.tracks || lib.items || Object.values(lib).find(Array.isArray)).find((x) => x.id === id);
const here = __dirname, dir = path.join(here, id);
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });
const run = (args, env = {}) => execFileSync('node', args, { cwd: here, env: { ...process.env, ...env }, stdio: ['ignore', 'inherit', 'inherit'] });
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', t.url, '-ss', String(offset), '-c:a', 'libmp3lame', '-q:a', '2', path.join(dir, 'audio.mp3')]);
run(['wordsync.cjs', 'text', id, 'bani', bani]);
run(['emis.cjs', dir], { SGGS_ASSETS: 'D:/Claude/SGGS_Shared', THREADS: '4' });
run(['wordsync.cjs', 'align', id]);
const w = JSON.parse(fs.readFileSync(path.join(dir, 'words.json'), 'utf8'));
const r2 = (x) => Math.round(x * 100) / 100;
for (const l of w.sequence) for (const x of l.words) { x.start = r2(x.start + offset); x.end = r2(x.end + offset); }
// The alignment writes the cut clip's own length; the file must carry the whole recording's.
if (typeof w.duration === 'number') w.duration = r2(w.duration + offset);
w.method = `${w.method}; aligned from ${offset} s, where the bani starts (before it: ${process.env.BEFORE || 'other text or no speech'}; heard by the model, C-3)`;
const outDir = 'G:/Gurbani App Data/timing-fix/wordsync';
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, id + '.json'), JSON.stringify(w, null, 1));
// The report's times are from the start of the clip: say so at the top (C-3 review).
fs.writeFileSync(path.join('G:/Gurbani App Data/timing-fix', id + '-report.txt'), `NOTE: this report comes from the clip cut at ${offset} s. Every time below is from the start of that clip: add ${offset} s for the time in the recording (the JSON file has the real times).\n\n` + fs.readFileSync(path.join(dir, 'report.txt'), 'utf8'));
fs.rmSync(path.join(dir, 'audio.mp3'), { force: true });
console.log('written', id);
