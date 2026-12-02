#!/usr/bin/env node
// Noise-cleaning pilot (owner item, 30 Nov 2026): the existing audio-clean chain, at the lightest setting that helps,
// on a few owner-permitted SikhLive pilot files. Originals are only read; copies go to a separate folder. Nothing is
// published and nothing the app plays changes.
//
//   node scripts/audio-clean/pilot.cjs --lib "G:\Gurbani App Data\audio-library" --id <id> [--id <id> ...]
//
// Per file (decisions measured, not guessed):
//  - Noise: afftdn is tried at nr 6, 9 and 12 dB (its noise floor set to the file's own quiet level) on two 60 s
//    excerpts; the lightest that lowers the quiet windows by at least HELP_DB is used. If even 12 does not, the file
//    has no real noise and is left unchanged (no copy).
//  - Low-pass 12 kHz: only where the band above 12 kHz is hiss (as loud in the pauses as in the music). Where it holds
//    real sound (louder in the music), a low-pass would dull it, so it is left out. Files sampled at 24 kHz or less
//    have nothing above 12 kHz, so it never applies.
//  - High-pass 80 Hz: only for real rumble (low band as loud in the pauses as in the music); otherwise the tabla's
//    bass stays.
//  - Level: two-pass loudnorm to TARGET (the app's even-volume target), linear where the peaks allow.
//  - The tool's own safety check (length, voice band) on every copy; a copy that fails is deleted.
// Also writes 30 s excerpts with and without the 12 kHz low-pass, for the ear check, and pilot-report.json / .csv.
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const T = require('./audio-clean.cjs');

const TARGET = -19.5;
const NR_STEPS = [6, 9, 12];
const HELP_DB = 3; // the quiet windows must drop at least this much for the noise reduction to count as helping
const CONTENT_DB = 6; // a band this much louder in the music than in the pauses is sound, not noise
const QUIET_P = 0.01, LOUD_P = 0.9;

const run = (args) => {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', ...args], { encoding: 'utf8', maxBuffer: 1 << 28, windowsHide: true });
  if (r.error) throw r.error;
  return r;
};
const windowsAf = (sr, pre) => `${pre ? pre + ',' : ''}asetnsamples=n=${Math.round(sr / 10)}:p=0,astats=metadata=1:reset=1:measure_overall=RMS_level:measure_perchannel=none,ametadata=mode=print:key=lavfi.astats.Overall.RMS_level`;
const windows = (input, sr, pre) => T.parseWindowLevels(run([...input, '-map', '0:a:0', '-af', windowsAf(sr, pre), '-f', 'null', '-']).stderr);
const q = (w, p) => T.percentile(w, p);

// Levels per 100 ms window, all paired by index, for the whole file: full band, above 12 kHz, under 80 Hz.
function bands(file, sr) {
  const inp = ['-i', file];
  const all = windows(inp, sr), hf = sr > 26000 ? windows(inp, sr, 'highpass=f=12000,highpass=f=12000') : null, lf = windows(inp, sr, 'lowpass=f=80,lowpass=f=80');
  // The quiet windows: the quietest 5% of the full band; the loud: the top half. Each band read in those same windows.
  const idx = all.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]);
  const quietI = idx.slice(0, Math.max(1, Math.floor(idx.length * 0.05))).map((x) => x[1]);
  const loudI = idx.slice(Math.floor(idx.length * 0.5)).map((x) => x[1]);
  const med = (arr, ii) => { const v = ii.map((i) => arr[i]).filter(Number.isFinite).sort((a, b) => a - b); return v.length ? v[Math.floor(v.length / 2)] : null; };
  return {
    floor: q(all, QUIET_P), loudWin: q(all, LOUD_P),
    hfQuiet: hf ? med(hf, quietI) : null, hfLoud: hf ? med(hf, loudI) : null,
    lfQuiet: med(lf, quietI), lfLoud: med(lf, loudI),
  };
}

// The noise-reduction trial on two 60 s excerpts (the start, where a recording often has its pause, and the middle).
function trial(file, sr, dur, nf) {
  const starts = [0, Math.max(0, dur / 2 - 30)];
  const res = { base: [], nr: {} };
  for (const ss of starts) {
    const inp = ['-ss', String(ss), '-t', '60', '-i', file];
    const w0 = windows(inp, sr);
    res.base.push({ quiet: q(w0, 0.05), mid: q(w0, 0.5) });
    for (const nr of NR_STEPS) {
      const w = windows(inp, sr, `afftdn=nr=${nr}:nf=${nf}`);
      (res.nr[nr] = res.nr[nr] || []).push({ quiet: q(w, 0.05), mid: q(w, 0.5) });
    }
  }
  // Drop in the quiet windows (best excerpt) and the change in the middle of the music (worst excerpt).
  const out = {};
  for (const nr of NR_STEPS) {
    const drops = res.nr[nr].map((x, i) => res.base[i].quiet - x.quiet);
    const midChange = res.nr[nr].map((x, i) => Math.abs(res.base[i].mid - x.mid));
    out[nr] = { quietDrop: Math.max(...drops), musicChange: Math.max(...midChange) };
  }
  return out;
}

function decide(m, b, tr) {
  const sr = m.sampleRate;
  const pick = NR_STEPS.find((nr) => tr[nr].quietDrop >= HELP_DB && tr[nr].musicChange < 1.5);
  // Under -75 dBFS there is nothing up there to keep or to remove (an mp3 encoder's own cut-off).
  const hfIsContent = b.hfLoud != null && b.hfQuiet != null && b.hfLoud > -75 && b.hfLoud - b.hfQuiet >= CONTENT_DB;
  const lowpass = sr > 26000 && b.hfQuiet != null && b.hfQuiet > -75 && !hfIsContent ? 12000 : 0;
  const rumble = b.lfQuiet != null && b.lfQuiet > -55 && b.lfLoud - b.lfQuiet < CONTENT_DB;
  return {
    nr: pick || 0, lowpass, highpass: rumble ? 80 : 0, hfIsContent,
    why: [
      pick ? `noise: nr ${pick} is the lightest that lowers the pauses by ${tr[pick].quietDrop.toFixed(1)} dB` : `no real noise: even nr 12 lowers the pauses only ${tr[12].quietDrop.toFixed(1)} dB`,
      sr <= 26000 ? `low-pass not needed (sampled at ${sr} Hz: nothing above ${sr / 2000} kHz)` : lowpass ? 'low-pass 12 kHz: the band above it is hiss (as loud in the pauses as in the music)' : hfIsContent ? `no low-pass: the band above 12 kHz is sound (${(b.hfLoud - b.hfQuiet).toFixed(1)} dB louder in the music), a low-pass would dull it` : 'no low-pass: nothing above 12 kHz to remove',
      rumble ? 'high-pass 80 Hz: rumble in the pauses' : 'no high-pass: the low band is part of the sound (voice, tabla), not rumble',
    ],
  };
}

function render(src, dest, d, m, extra = []) {
  const c = { ...T.CHAIN, highpassHz: d.highpass, lowpassHz: d.lowpass, nrDb: d.nr, noiseFloorDb: d.nf, targetLufs: TARGET };
  const pre = T.filterChain(null, c).split(',').filter((f) => !f.startsWith('loudnorm')).join(',');
  const first = T.parseLoudnorm(run([...extra, '-i', src, '-map', '0:a:0', '-af', `${pre ? pre + ',' : ''}loudnorm=I=${TARGET}:TP=${c.truePeak}:LRA=${c.lra}:print_format=json`, '-f', 'null', '-']).stderr);
  const chain = T.filterChain(first, c);
  const tmp = dest.replace(/\.mp3$/, '.making.mp3');
  const r = run(['-loglevel', 'error', '-y', ...extra, '-i', src, '-map', '0:a:0', '-vn', '-map_metadata', '0', '-af', chain, '-ar', String(m.sampleRate), ...T.encoderArgs('.mp3', m), tmp]);
  if (r.status !== 0) { fs.rmSync(tmp, { force: true }); throw new Error('ffmpeg: ' + String(r.stderr).trim().split(/\r?\n/).pop()); }
  fs.renameSync(tmp, dest);
  // Was it linear (one gain for the whole file)? loudnorm says so when it is not possible within the peak limit.
  return { chain, linear: !!first && first.input_tp + (TARGET - first.input_i) <= c.truePeak };
}

function main() {
  const a = process.argv.slice(2);
  const opt = (k) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : undefined; };
  const lib = opt('--lib');
  const ids = a.flatMap((x, i) => (a[i - 1] === '--id' ? [x] : []));
  if (!lib || !ids.length) { console.error('usage: --lib <audio-library folder> --id <id> [--id ...]'); process.exit(2); }
  const inDir = path.join(lib, 'files'), outDir = path.join(lib, 'cleaned'), lpDir = path.join(outDir, 'lowpass-check');
  T.checkFolders(inDir, outDir);
  const recs = T.parseCsv(fs.readFileSync(path.join(lib, 'pilot-record.csv'), 'utf8'));
  // --borderline: for files left unchanged where nr 12 still lowered the pauses by 1 dB or more, the first 30 s at
  // nr 12 and as recorded, both at the target level, so the owner can hear whether there is noise worth removing.
  if (a.includes('--borderline')) {
    const report = JSON.parse(fs.readFileSync(path.join(outDir, 'pilot-report.json'), 'utf8'));
    const tDir = path.join(outDir, 'borderline-check');
    fs.mkdirSync(tDir, { recursive: true });
    for (const row of report) {
      if (!ids.includes(row.id) || row.status !== 'unchanged' || !(row.trial[12].quietDrop >= 1)) continue;
      const src = path.join(inDir, row.file), m = T.measure(src), cut = ['-ss', '0', '-t', '30'];
      render(src, path.join(tDir, row.id + '-as-recorded.mp3'), { ...row.decision, nr: 0 }, m, cut);
      render(src, path.join(tDir, row.id + '-nr12.mp3'), { ...row.decision, nr: 12 }, m, cut);
      row.borderline = { asRecorded: 'borderline-check/' + row.id + '-as-recorded.mp3', nr12: 'borderline-check/' + row.id + '-nr12.mp3' };
      console.log(row.id + ': borderline excerpts made');
    }
    fs.writeFileSync(path.join(outDir, 'pilot-report.json'), JSON.stringify(report, null, 1));
    return;
  }
  fs.mkdirSync(lpDir, { recursive: true });
  const report = [];
  for (const id of ids) {
    const rec = recs.find((r) => r.id === id);
    if (!rec) throw new Error(`${id} is not in pilot-record.csv: only pilot files are processed`);
    const src = path.join(inDir, rec.file);
    const before = fs.statSync(src);
    const m = T.measure(src);
    const b = bands(src, m.sampleRate);
    const nf = Math.round(Math.max(-80, Math.min(-25, b.floor)));
    const tr = trial(src, m.sampleRate, m.duration, nf);
    const d = { ...decide(m, b, tr), nf };
    const row = { id, artist: rec.artist, title: rec.title, file: rec.file, sampleRate: m.sampleRate, duration: m.duration, kbps: null,
      lufsBefore: m.loudness, floorBefore: b.floor, hfQuiet: b.hfQuiet, hfLoud: b.hfLoud, lfQuiet: b.lfQuiet, lfLoud: b.lfLoud, trial: tr, decision: d };
    console.log(`${id}: ${d.why.join('; ')}`);
    // The 12 kHz ear check, where it can matter (more than 24 kHz sampling): the same 30 s, with and without it.
    if (m.sampleRate > 26000) {
      const ss = ['-ss', String(Math.max(0, m.duration / 2 - 15)), '-t', '30'];
      for (const [tag, lp] of [['with-12k-lowpass', 12000], ['without-lowpass', 0]]) {
        render(src, path.join(lpDir, `${id}-${tag}.mp3`), { ...d, lowpass: lp }, m, ss);
      }
      const hfOf = (f) => T.parseAstats(run(['-i', f, '-af', 'highpass=f=12000,highpass=f=12000,astats=measure_overall=RMS_level:measure_perchannel=none', '-f', 'null', '-']).stderr).rmsDb;
      row.lowpassCheck = { withHf: hfOf(path.join(lpDir, `${id}-with-12k-lowpass.mp3`)), withoutHf: hfOf(path.join(lpDir, `${id}-without-lowpass.mp3`)) };
    }
    if (!d.nr) {
      row.status = 'unchanged'; row.reason = d.why[0];
    } else {
      const dest = path.join(outDir, rec.file);
      const r = render(src, dest, d, m);
      const after = T.measure(dest);
      const check = T.safetyCheck(m, after);
      const ba = bands(dest, after.sampleRate);
      Object.assign(row, { chain: r.chain, linear: r.linear, lufsAfter: after.loudness, floorAfter: ba.floor, check });
      if (!check.ok) { fs.rmSync(dest, { force: true }); row.status = 'rejected'; row.reason = check.reasons.join('; '); }
      else { row.status = 'cleaned'; row.reason = d.why.join('; '); row.clean = rec.file; }
    }
    const now = fs.statSync(src);
    if (now.size !== before.size || now.mtimeMs !== before.mtimeMs) throw new Error(`${id}: the original changed`);
    report.push(row);
    console.log(`  -> ${row.status}${row.lufsAfter != null ? `, ${row.lufsBefore.toFixed(1)} -> ${row.lufsAfter.toFixed(1)} LUFS, pauses ${b.floor.toFixed(1)} -> ${row.floorAfter.toFixed(1)} dB` : ''}`);
    fs.writeFileSync(path.join(outDir, 'pilot-report.json'), JSON.stringify(report, null, 1));
  }
  const cols = ['id', 'artist', 'title', 'status', 'reason', 'sampleRate', 'duration', 'lufsBefore', 'lufsAfter', 'floorBefore', 'floorAfter', 'chain'];
  fs.writeFileSync(path.join(outDir, 'pilot-report.csv'), [cols.join(','), ...report.map((r) => cols.map((k) => T.csvCell(typeof r[k] === 'number' ? Number(r[k].toFixed(2)) : r[k])).join(','))].join('\r\n') + '\r\n');
}
if (require.main === module) main();
module.exports = { decide, NR_STEPS, HELP_DB, CONTENT_DB, TARGET };
