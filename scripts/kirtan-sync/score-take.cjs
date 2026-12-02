#!/usr/bin/env node
// Word check of a sing-along take, on the PC: did the singer sing the words of the lines they sang over?
//
//   node scripts/kirtan-sync/score-take.cjs --take <exported take file> --track <library id> --from <s> --to <s>
//        [--data <DATA_DIR>] [--work C:\SGGS_Work\wordsync] [--assets D:\Claude\SGGS_Shared] [--json]
//
// --from/--to: where in the kirtan recording the take started and ended (shown on the take's feedback in the app).
// How: the mms-300m CTC model (the same one and the same threshold, -1.5, as the word and kirtan sync) hears the take;
// the words of the sung lines inside [from, to], in this recording's sung order, are force-aligned to it; a word is
// "heard" when its confidence is at or above the threshold. As a control, the same number of words from a different
// Shabad are aligned to the same take: if the control is heard too (the model "hears" any text in it), the take
// cannot be judged and no word score is given.
// The phone app cannot do this (no Gurmukhi speech model runs on it), so this is the only word check; it is a check,
// not a listening by a person. Nothing is uploaded; the take is read where it is and a temporary copy deleted.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const TAKE = arg('--take', '');
const TRACK = arg('--track', '');
const FROM = Number(arg('--from', 'NaN')), TO = Number(arg('--to', 'NaN'));
const DATA = arg('--data', 'C:\\Users\\Welcome\\sangat-saathi-work\\data\\backend');
const WORK = arg('--work', 'C:\\SGGS_Work\\wordsync');
const ASSETS = arg('--assets', process.env.SGGS_ASSETS || (fs.existsSync('C:\\SGGS_Shared\\model_int8.onnx') ? 'C:\\SGGS_Shared' : 'D:\\Claude\\SGGS_Shared'));
const THRESHOLD = -1.5;
// The take is judged only when the model tells texts apart on it: the control (wrong words) heard in under this share.
// Above it the model "hears" any text in the take, so neither a high nor a low score would mean anything.
const MAX_CONTROL = 0.35;
// Words lead the overall score (the same weights as src/library/singing.ts; timing comes from the app's feedback).
const WEIGHTS = { words: 0.7, timing: 0.2, pitch: 0.1 };

function fail(msg) { console.error(msg); process.exit(2); }
if (!TAKE || !fs.existsSync(TAKE)) fail('--take <file> is required and must exist');
if (!TRACK) fail('--track <library id> is required');
if (!(TO > FROM)) fail('--from and --to (seconds in the kirtan recording) are required, from before to');
const C = require(path.join(WORK, 'core.js'));

const tm = JSON.parse(fs.readFileSync(path.join(DATA, 'wordsync', `${TRACK}.json`), 'utf8'));
if (tm.kind !== 'kirtan') fail(`${TRACK} has no kirtan line timing`);
const lines = new Map(tm.lines.map((l) => [l.id, l]));
const sung = tm.sequence.filter((o) => o.end > FROM && o.start < TO);
if (!sung.length) fail('No sung line of this recording is inside --from to --to.');
const RAHAO = '\u0A30\u0A39\u0A3E\u0A09';
const wordsOf = (gurLines) => {
  const out = [];
  gurLines.forEach((g, li) => g.split(/\s+/).filter(Boolean).forEach((w) => {
    if (C.isMarkerWord(w) || w.includes(RAHAO)) return;
    out.push({ li, text: w, rom: C.romanize(w) });
  }));
  return out.filter((w) => w.rom);
};
const expected = wordsOf(sung.map((o) => lines.get(o.line_id).gur));

// Control text: lines of another Shabad (the first other kirtan timing file with a different shabad), as many words.
function controlWords(n) {
  const own = new Set(tm.lines.map((l) => l.shabad));
  const fixed = arg('--control', ''); // a chosen control recording's id (the real-audio check uses it)
  for (const f of fixed ? [`${fixed}.json`] : fs.readdirSync(path.join(DATA, 'wordsync')).sort()) {
    if (f === `${TRACK}.json`) continue;
    let j; try { j = JSON.parse(fs.readFileSync(path.join(DATA, 'wordsync', f), 'utf8')); } catch { continue; }
    if (j.kind !== 'kirtan' || j.lines.some((l) => own.has(l.shabad))) continue;
    const w = wordsOf(j.lines.map((l) => l.gur));
    if (w.length >= n) return { from: j.id, words: w.slice(0, n) };
  }
  return null;
}

function emissionsOf(file) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'score-take-'));
  try {
    fs.copyFileSync(file, path.join(dir, 'audio.mp3')); // emis.cjs reads audio.mp3; ffmpeg reads any format by content
    const r = spawnSync(process.execPath, [path.join(WORK, 'emis.cjs'), dir], { env: { ...process.env, SGGS_ASSETS: ASSETS }, encoding: 'utf8', timeout: 30 * 60000 });
    // Thrown, not exited, so the finally below always deletes the copy of the singer's voice.
    if (r.status !== 0) throw new Error(`The model could not hear the take: ${(r.stderr || '').split('\n').filter(Boolean).slice(-2).join(' | ')}`);
    const info = JSON.parse(fs.readFileSync(path.join(dir, 'emis.json'), 'utf8'));
    const b = fs.readFileSync(path.join(dir, 'emis.f32'));
    return { ...info, emis: new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)), T: info.frames };
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

function heardShare(words, E) {
  const ws = words.map((w) => ({ ...w }));
  C.alignAll(ws, E.emis, E.T, E.V, { starScore: -0.02 });
  const heard = ws.filter((w) => w.f0 >= 0 && w.conf >= THRESHOLD).length;
  return { share: ws.length ? heard / ws.length : 0, heard, total: ws.length, words: ws };
}

let E;
try { E = emissionsOf(TAKE); } catch (e) { fail(e.message); }
const right = heardShare(expected, E);
const ctl = controlWords(expected.length);
const control = ctl ? heardShare(ctl.words, E) : null;
const margin = control ? right.share - control.share : null;
const judged = control != null && control.share < MAX_CONTROL;
// Corrected for chance: what the model "hears" of a wrong text on this take is taken off, so a take of other words
// with a 30% control does not score 30 (review finding). 0 when the right words do no better than the wrong ones.
const words = judged ? Math.round(100 * Math.max(0, (right.share - control.share) / (1 - control.share))) : null;
const perLine = sung.map((o, i) => {
  const ws = right.words.filter((w) => w.li === i);
  return { at: o.start, words: ws.length, heard: ws.filter((w) => w.f0 >= 0 && w.conf >= THRESHOLD).length };
});
const timing = arg('--timing', '') === '' ? null : Number(arg('--timing'));
let overall = null;
if (words != null) {
  let s = WEIGHTS.words * words, w = WEIGHTS.words;
  if (timing != null && Number.isFinite(timing)) { s += WEIGHTS.timing * timing; w += WEIGHTS.timing; }
  overall = Math.round(s / w);
}
const out = {
  track: TRACK, take: path.basename(TAKE), from: FROM, to: TO, takeSeconds: +E.duration.toFixed(1),
  sungLines: sung.length, expectedWords: right.total, heardWords: right.heard, heardShare: +right.share.toFixed(3),
  control: control ? { from: ctl.from, heardShare: +control.share.toFixed(3) } : null, margin: margin == null ? null : +margin.toFixed(3),
  words, timing, overall,
  verdict: judged ? `Words: ${words} / 100 (${right.heard} of ${right.total} words heard, after taking off the ${Math.round(100 * (control ? control.share : 0))}% the model also hears of a wrong text).`
    : control ? `Not judged: the model heard ${Math.round(100 * control.share)}% of a wrong text in this take too, so it cannot tell words apart here.` : 'Not judged: no control text was found.',
  check: 'automatic (mms-300m CTC), not a listening by a person', perLine,
};
if (process.argv.includes('--json')) process.stdout.write(JSON.stringify(out));
else {
  console.log(out.verdict);
  console.log(`right words heard ${Math.round(100 * right.share)}%, control (another Shabad) ${control ? Math.round(100 * control.share) + '%' : 'none'}`);
  if (overall != null) console.log(`Overall: ${overall} / 100 (words ${WEIGHTS.words * 100}%${timing != null ? `, timing ${WEIGHTS.timing * 100}%` : ''})`);
}
