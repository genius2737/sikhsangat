#!/usr/bin/env node
// Real-audio check of score-take.cjs (PC only: needs the model and the kirtan batch's kept audio).
//   node scripts/kirtan-sync/score-take.check.cjs [--n 3]
// For n kirtan tracks with line timing and kept audio: cuts ~45 s of the ragi singing timed lines (the right words),
// the same length from a different Shabad's recording (wrong words), and pink noise; scores each against the right
// lines. Expected: right well above wrong, noise about 0. Clips are made in a temp folder and deleted.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const N = Number(arg('--n', '3'));
const DATA = arg('--data', 'C:\\Users\\Welcome\\sangat-saathi-work\\data\\backend');
const KIRTAN = arg('--kirtan', 'C:\\SGGS_Work\\wordsync\\kirtan');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'score-check-'));
const run = (cmd, args) => spawnSync(cmd, args, { encoding: 'utf8', timeout: 30 * 60000 });

const timed = fs.readdirSync(path.join(DATA, 'wordsync')).map((f) => {
  try { return JSON.parse(fs.readFileSync(path.join(DATA, 'wordsync', f), 'utf8')); } catch { return null; }
}).filter((j) => j && j.kind === 'kirtan' && j.grade === 'A' && fs.existsSync(path.join(KIRTAN, j.id, 'audio.mp3')));
const picks = [];
for (const j of timed) {
  // A window from the first occurrence after 60 s (past the opening alaap) covering about 45 s of lines, each line
  // sung for at least 4 s. Shorter repeats are usually half a line (a refrain's second half), which the scorer counts
  // as the whole line and so under-scores: a known limit (docs/KARAOKE-PRACTICE.md), not what this check tests.
  const i0 = j.sequence.findIndex((o) => o.start > 60 && o.end - o.start >= 4);
  if (i0 < 0) continue;
  let i1 = i0; while (i1 + 1 < j.sequence.length && j.sequence[i1 + 1].end - j.sequence[i0].start < 45 && j.sequence[i1 + 1].end - j.sequence[i1 + 1].start >= 4) i1++;
  if (i1 - i0 < 1) continue;
  picks.push({ j, from: Math.floor(j.sequence[i0].start), to: Math.ceil(j.sequence[i1].end) });
  if (picks.length >= N) break;
}
const results = [];
for (const p of picks) {
  const own = new Set(p.j.lines.map((l) => l.shabad));
  // The wrong clip and the control text come from two other recordings of two other Shabads.
  const others = timed.filter((k) => k.id !== p.j.id && !k.lines.some((l) => own.has(l.shabad)));
  const other = others[0];
  const control = others.find((k) => !k.lines.some((l) => other.lines.some((m) => m.shabad === l.shabad)));
  const len = p.to - p.from;
  const clips = {
    right: ['-ss', String(p.from), '-t', String(len), '-i', path.join(KIRTAN, p.j.id, 'audio.mp3')],
    wrong: ['-ss', String(p.from), '-t', String(len), '-i', path.join(KIRTAN, other.id, 'audio.mp3')],
    noise: ['-f', 'lavfi', '-i', `anoisesrc=d=${len}:c=pink:a=0.2`],
  };
  const row = { track: p.j.id, from: p.from, to: p.to, wrongFrom: other.id, controlFrom: control.id };
  for (const [k, a] of Object.entries(clips)) {
    const f = path.join(tmp, `${p.j.id}-${k}.m4a`);
    const c = run('ffmpeg', ['-v', 'error', '-y', ...a, '-vn', '-ac', '1', f]);
    if (c.status !== 0) { row[k] = `clip failed: ${c.stderr.trim().slice(0, 120)}`; continue; }
    const r = run(process.execPath, [path.join(__dirname, 'score-take.cjs'), '--take', f, '--track', p.j.id, '--from', String(p.from), '--to', String(p.to), '--data', DATA, '--control', control.id, '--json']);
    try { const j = JSON.parse(r.stdout); row[k] = { words: j.words, heard: j.heardShare, control: j.control && j.control.heardShare }; }
    catch { row[k] = `failed: ${(r.stderr || '').trim().slice(0, 160)}`; }
  }
  results.push(row);
  console.log(JSON.stringify(row));
}
fs.rmSync(tmp, { recursive: true, force: true });
// What the scorer claims: the right words score clearly above wrong words on the same lines, and noise scores ~0.
// Not claimed: a fixed level for right singing; slow, drawn-out singing scores lower (45 on 18d1b73ef5fd, 2026-11-28).
const ok = results.length > 0 && results.every((r) => r.right.words != null && r.wrong.words != null && r.right.words - r.wrong.words >= 30 && r.noise.words != null && r.noise.words <= 10);
console.log(ok ? `\nscore-take real-audio check passed on ${results.length} tracks` : '\nscore-take real-audio check FAILED');
process.exit(ok ? 0 : 1);
