#!/usr/bin/env node
// Audio clean (feat_audio_clean): a standalone PC tool, never part of the server. It makes clearer COPIES of audio
// files the owner holds (owner-permitted recordings and the app's own sounds): the voice clearer, background noise
// lower, the voice itself untouched. Originals are only read, never changed, moved or overwritten.
//
//   node scripts/audio-clean/audio-clean.cjs [--in "L:\Gurbani App Data\audio-clean\own-audio"] [--out "L:\Gurbani App Data\audio-clean\clean"] [--force]
//   node scripts/audio-clean/audio-clean.cjs apply <decisions.csv> [--out "L:\Gurbani App Data\audio-clean\clean"]
//
// 1. Only local audio files in the input folder are read. Link-only audio (kirtan, katha, radio: .url, .m3u, .pls, a
//    text file holding an address, ...) is never opened, fetched or processed; it is listed as skipped. This file
//    makes no network requests at all, and nothing is sent to or stored by the server.
// 2. One gentle ffmpeg chain: highpass 80 Hz, lowpass 12 kHz, light afftdn noise reduction, loudnorm (two pass,
//    linear, so the dynamics stay). No pitch, speed, tempo, formant or voice effects (filterChain refuses them).
// 3. Safety check per file: the length within 0.5 percent and the voice band (300 to 3400 Hz) keeps its share of
//    the sound. Otherwise the cleaned copy is deleted and the original is the one to keep.
// 4. A report, <out>/audio-clean-report.csv: before and after loudness (LUFS), noise floor and voice band level.
//    The dashboard's Audio clean page (A and B players, Approve or Reject) reads it from this PC, in the browser.
// 5. apply: the decisions file the dashboard downloads; each rejected copy moves to <out>/rejected/.
// Needs ffmpeg and ffprobe on the PATH (or FFMPEG / FFPROBE set to their full paths). See docs/AUDIO-CLEAN.md.
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const DEFAULT_IN = 'L:\\Gurbani App Data\\audio-clean\\own-audio';
const DEFAULT_OUT = 'L:\\Gurbani App Data\\audio-clean\\clean';
const REPORT_NAME = 'audio-clean-report.csv';
const REJECTED_DIR = 'rejected';
const AUDIO_EXT = ['.wav', '.mp3', '.m4a', '.aac', '.flac', '.ogg', '.opus'];
// Link-only audio and playlists: never opened, never fetched. Listed in the report as skipped.
const LINK_EXT = ['.url', '.webloc', '.m3u', '.m3u8', '.pls', '.xspf', '.asx', '.strm', '.txt', '.json', '.html', '.htm', '.csv'];

// The whole chain, and nothing else. Values are deliberately light.
const CHAIN = { highpassHz: 80, lowpassHz: 12000, nrDb: 10, noiseFloorDb: -50, targetLufs: -16, truePeak: -1.5, lra: 11 };
// The safety limits.
const LIMITS = { maxDurationChangePct: 0.5, maxVoiceShareLossDb: 1.0 };
const VOICE_BAND = { lowHz: 300, highHz: 3400 };
// Filters that change pitch, speed, tempo, formants or the voice itself. None of them may ever be in the chain.
const FORBIDDEN_FILTERS = ['atempo', 'asetrate', 'rubberband', 'aresample', 'asetpts', 'adelay', 'apad', 'atrim', 'areverse',
  'vibrato', 'tremolo', 'chorus', 'flanger', 'aphaser', 'aecho', 'pitch', 'formant', 'speechnorm', 'dynaudnorm', 'compand',
  'acompressor', 'crystalizer', 'aexciter', 'stereowiden', 'extrastereo', 'superequalizer', 'afreqshift', 'aphaseshift', 'arnndn'];

const n2 = (v, d = 2) => (Number.isFinite(v) ? Number(v.toFixed(d)) : null);

// The ffmpeg -af chain. measured: the first loudnorm pass (input_i, input_tp, input_lra, input_thresh, target_offset),
// so the second pass is linear (one gain for the whole file) instead of dynamic.
function filterChain(measured, c = CHAIN) {
  let loud = `loudnorm=I=${c.targetLufs}:TP=${c.truePeak}:LRA=${c.lra}`;
  if (measured && [measured.input_i, measured.input_tp, measured.input_lra, measured.input_thresh, measured.target_offset].every(Number.isFinite)) {
    loud += `:measured_I=${measured.input_i}:measured_TP=${measured.input_tp}:measured_LRA=${measured.input_lra}:measured_thresh=${measured.input_thresh}:offset=${measured.target_offset}:linear=true`;
  }
  // highpassHz, lowpassHz or nrDb set to 0 leaves that filter out (the pilot's lightest settings, 30 Nov 2026).
  const chain = [c.highpassHz ? `highpass=f=${c.highpassHz}` : null, c.lowpassHz ? `lowpass=f=${c.lowpassHz}` : null, c.nrDb ? `afftdn=nr=${c.nrDb}:nf=${c.noiseFloorDb}` : null, loud].filter(Boolean).join(',');
  assertGentle(chain);
  return chain;
}
// Every filter name in a chain, e.g. ['highpass', 'lowpass', 'afftdn', 'loudnorm'].
const filterNames = (chain) => String(chain).split(',').map((f) => f.split('=')[0].trim().toLowerCase()).filter(Boolean);
function assertGentle(chain) {
  const names = filterNames(chain);
  const bad = names.filter((f) => FORBIDDEN_FILTERS.some((x) => f.includes(x)));
  const allowed = ['highpass', 'lowpass', 'afftdn', 'loudnorm'];
  const other = names.filter((f) => !allowed.includes(f));
  if (bad.length || other.length) throw new Error(`audio-clean: only highpass, lowpass, afftdn and loudnorm are allowed (got ${[...bad, ...other].join(', ')})`);
  return true;
}

// What a file in the input folder is: audio to clean, link-only (never opened), or something else.
function classify(name) {
  const ext = path.extname(name).toLowerCase();
  if (AUDIO_EXT.includes(ext)) return 'audio';
  if (LINK_EXT.includes(ext)) return 'link';
  return 'other';
}
// An input given as a web address is refused: this tool never downloads anything.
const isLink = (p) => /^[a-z][a-z0-9+.-]*:\/\//i.test(String(p || '').trim());

// Encoder settings for the cleaned copy, by extension (the same format as the original).
function encoderArgs(ext, probe = {}) {
  switch (ext) {
    case '.mp3': return ['-c:a', 'libmp3lame', '-q:a', '2'];
    case '.m4a': case '.aac': return ['-c:a', 'aac', '-b:a', '192k'];
    case '.ogg': return ['-c:a', 'libvorbis', '-q:a', '6'];
    case '.opus': return ['-c:a', 'libopus', '-b:a', '128k'];
    case '.flac': return ['-c:a', 'flac'];
    case '.wav': return ['-c:a', /s32|s24|flt|dbl/.test(probe.sampleFmt || '') ? 'pcm_s24le' : 'pcm_s16le'];
    default: return [];
  }
}

// ---------- reading ffmpeg's answers (pure, tested on real output) ----------
function parseLoudnorm(stderr) {
  const m = String(stderr).match(/\{[^{}]*"input_i"[^{}]*\}/);
  if (!m) return null;
  try {
    const j = JSON.parse(m[0]);
    const out = {};
    for (const k of ['input_i', 'input_tp', 'input_lra', 'input_thresh', 'target_offset']) out[k] = Number(j[k]);
    return out;
  } catch { return null; }
}
// astats with measure_perchannel=none: the Overall lines only.
function parseAstats(stderr) {
  const text = String(stderr);
  const num = (label) => { const m = text.match(new RegExp(`${label} dB:\\s*(-?inf|-?[0-9.]+)`, 'i')); return !m ? null : /inf/i.test(m[1]) ? -Infinity : Number(m[1]); };
  return { rmsDb: num('RMS level'), noiseFloorDb: num('Noise floor') };
}
// The noise floor: the quiet end (10th percentile) of the 100 ms RMS levels that astats prints per window.
// Digital silence (-inf) is left out, so a file with silent gaps still shows the noise under the voice.
function parseWindowLevels(stderr) {
  return [...String(stderr).matchAll(/lavfi\.astats\.Overall\.RMS_level=(-?inf|-?[0-9.]+)/gi)].map((m) => (/inf/i.test(m[1]) ? -Infinity : Number(m[1]))).filter(Number.isFinite);
}
function percentile(values, p) {
  const v = [...values].filter(Number.isFinite).sort((a, b) => a - b);
  if (!v.length) return null;
  return v[Math.min(v.length - 1, Math.max(0, Math.floor(v.length * p)))];
}
const NOISE_PERCENTILE = 0.1;
function parseProbe(stdout) {
  try {
    const j = JSON.parse(stdout);
    const st = (j.streams || [])[0] || {};
    return { duration: Number(j.format && j.format.duration), sampleRate: Number(st.sample_rate) || null, channels: Number(st.channels) || null, sampleFmt: st.sample_fmt || '', codec: st.codec_name || '' };
  } catch { return null; }
}

// ---------- the safety check (pure) ----------
// before / after: { duration, loudness, noiseFloor, rms, voiceRms }. The voice share is the voice band's level against
// the whole sound (dB); cleaning may raise it (less noise around the voice) but must not lower it.
function voiceShare(m) { return Number.isFinite(m.voiceRms) && Number.isFinite(m.rms) ? m.voiceRms - m.rms : null; }
function safetyCheck(before, after, limits = LIMITS) {
  const reasons = [];
  const changePct = before && after && before.duration > 0 && Number.isFinite(after.duration) ? (Math.abs(after.duration - before.duration) / before.duration) * 100 : null;
  if (changePct == null) reasons.push('length could not be measured');
  else if (changePct > limits.maxDurationChangePct) reasons.push(`length changed by ${n2(changePct, 3)}% (limit ${limits.maxDurationChangePct}%)`);
  const sb = voiceShare(before || {}), sa = voiceShare(after || {});
  const shareChange = sb != null && sa != null ? sa - sb : null;
  if (shareChange == null) reasons.push('voice band could not be measured');
  else if (shareChange < -limits.maxVoiceShareLossDb) reasons.push(`voice band lost ${n2(-shareChange)} dB of its share (limit ${limits.maxVoiceShareLossDb} dB)`);
  return { ok: reasons.length === 0, reasons, durationChangePct: changePct, voiceShareChangeDb: shareChange };
}

// ---------- the report (pure) ----------
const REPORT_COLUMNS = ['file', 'status', 'reason', 'duration_before_s', 'duration_after_s', 'duration_change_pct',
  'loudness_before_lufs', 'loudness_after_lufs', 'noise_floor_before_db', 'noise_floor_after_db',
  'voice_band_before_db', 'voice_band_after_db', 'voice_share_change_db', 'noise_gap_change_db', 'clean_copy'];
// How much further the sound now stands above its noise floor (dB, positive = clearer): loudness minus noise floor,
// after against before. The loudness itself changes with loudnorm, so this is the fair comparison.
const noiseGap = (m) => (m && Number.isFinite(m.loudness) && Number.isFinite(m.noiseFloor) ? m.loudness - m.noiseFloor : null);
function noiseGapChange(before, after) { const b = noiseGap(before), a = noiseGap(after); return b != null && a != null ? a - b : null; }
function csvCell(v) {
  if (v == null || (typeof v === 'number' && !Number.isFinite(v))) return '';
  const s = String(v);
  return /[",\r\n]/.test(s) || /^\s|\s$/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
const csvLine = (cells) => cells.map(csvCell).join(',');
function reportRow(r) {
  const b = r.before || {}, a = r.after || {}, c = r.check || {};
  return {
    file: r.file, status: r.status, reason: r.reason || '',
    duration_before_s: n2(b.duration, 3), duration_after_s: n2(a.duration, 3), duration_change_pct: n2(c.durationChangePct, 3),
    loudness_before_lufs: n2(b.loudness), loudness_after_lufs: n2(a.loudness),
    noise_floor_before_db: n2(b.noiseFloor), noise_floor_after_db: n2(a.noiseFloor),
    voice_band_before_db: n2(b.voiceRms), voice_band_after_db: n2(a.voiceRms), voice_share_change_db: n2(c.voiceShareChangeDb),
    noise_gap_change_db: n2(noiseGapChange(b, a)), clean_copy: r.status === 'cleaned' ? r.file : '',
  };
}
const reportCsv = (results) => [csvLine(REPORT_COLUMNS), ...results.map((r) => { const row = reportRow(r); return csvLine(REPORT_COLUMNS.map((k) => row[k])); })].join('\r\n') + '\r\n';
// A small CSV reader (quotes, doubled quotes, CRLF). Used for the decisions file.
function parseCsv(text) {
  const rows = []; let row = [], cell = '', q = false;
  const s = String(text || '').replace(/^\uFEFF/, '');
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (q) { if (ch === '"') { if (s[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; continue; }
    if (ch === '"') q = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && s[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += ch;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  const [head, ...body] = rows.filter((r) => r.some((c) => c.trim() !== ''));
  if (!head) return [];
  const keys = head.map((h) => h.trim().toLowerCase());
  return body.map((r) => Object.fromEntries(keys.map((k, i) => [k, (r[i] || '').trim()])));
}

// ---------- paths ----------
const inside = (child, parent) => { const rel = path.relative(path.resolve(parent), path.resolve(child)); return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel)); };
function checkFolders(inDir, outDir) {
  if (isLink(inDir) || isLink(outDir)) throw new Error('audio-clean: folders only. Web addresses are never downloaded or processed.');
  if (inside(outDir, inDir) || inside(inDir, outDir)) throw new Error('audio-clean: the output folder must be separate from the input folder (originals are never changed).');
}
// Every file under a folder, relative, with forward slashes.
function walk(dir, base = dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full, base, out);
    else if (e.isFile()) out.push(path.relative(base, full).split(path.sep).join('/'));
  }
  return out.sort((a, b) => a.localeCompare(b));
}

// ---------- ffmpeg ----------
const FFMPEG = process.env.FFMPEG || 'ffmpeg';
const FFPROBE = process.env.FFPROBE || 'ffprobe';
function run(cmd, args) {
  const r = spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, windowsHide: true });
  if (r.error) throw new Error(`${cmd} could not start (${r.error.code || r.error.message}). Install ffmpeg or set ${cmd === FFPROBE ? 'FFPROBE' : 'FFMPEG'}.`);
  return r;
}
function probe(file) {
  const r = run(FFPROBE, ['-v', 'error', '-select_streams', 'a:0', '-show_entries', 'format=duration:stream=sample_rate,channels,sample_fmt,codec_name', '-of', 'json', file]);
  const p = r.status === 0 ? parseProbe(r.stdout) : null;
  if (!p || !(p.duration > 0)) throw new Error('not a readable audio file');
  return p;
}
const analyse = (file, af) => run(FFMPEG, ['-hide_banner', '-nostats', '-i', file, '-map', '0:a:0', '-af', af, '-f', 'null', '-']).stderr;
const ASTATS = 'astats=measure_overall=RMS_level:measure_perchannel=none';
// Measuring only (never in the cleaning chain): 100 ms windows, each with its own RMS level.
const windowsFilter = (sampleRate) => `asetnsamples=n=${Math.max(64, Math.round((sampleRate || 44100) / 10))}:p=0,astats=metadata=1:reset=1:measure_overall=RMS_level:measure_perchannel=none,ametadata=mode=print:key=lavfi.astats.Overall.RMS_level`;
// Length, loudness (LUFS), noise floor and the voice band level of one file. Read only.
function measure(file) {
  const p = probe(file);
  const loud = parseLoudnorm(analyse(file, `loudnorm=I=${CHAIN.targetLufs}:TP=${CHAIN.truePeak}:LRA=${CHAIN.lra}:print_format=json`));
  const all = parseAstats(analyse(file, ASTATS));
  const voice = parseAstats(analyse(file, `highpass=f=${VOICE_BAND.lowHz},lowpass=f=${VOICE_BAND.highHz},${ASTATS}`));
  const noiseFloor = percentile(parseWindowLevels(analyse(file, windowsFilter(p.sampleRate))), NOISE_PERCENTILE);
  return { ...p, loudness: loud ? loud.input_i : null, loudnorm: loud, noiseFloor, rms: all.rmsDb, voiceRms: voice.rmsDb };
}
function cleanOne(src, dest, before) {
  const ext = path.extname(dest).toLowerCase();
  const tmp = dest.slice(0, -ext.length) + '.cleaning' + ext;
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  const args = ['-hide_banner', '-nostats', '-loglevel', 'error', '-y', '-i', src, '-map', '0:a:0', '-vn', '-map_metadata', '0',
    '-af', filterChain(before.loudnorm), ...(before.sampleRate ? ['-ar', String(before.sampleRate)] : []), ...encoderArgs(ext, before), tmp];
  const r = run(FFMPEG, args);
  if (r.status !== 0 || !fs.existsSync(tmp)) { try { fs.rmSync(tmp, { force: true }); } catch {} throw new Error(`ffmpeg failed: ${String(r.stderr).trim().split(/\r?\n/).slice(-1)[0] || r.status}`); }
  return tmp;
}
const fingerprint = (f) => { const s = fs.statSync(f); return `${s.size}:${s.mtimeMs}`; };

// ---------- the run ----------
function cleanFolder({ inDir = DEFAULT_IN, outDir = DEFAULT_OUT, force = false, log = console.log, limits = LIMITS } = {}) {
  checkFolders(inDir, outDir);
  if (!fs.existsSync(inDir)) throw new Error(`audio-clean: input folder not found: ${inDir}`);
  fs.mkdirSync(outDir, { recursive: true });
  const results = [];
  for (const file of walk(inDir)) {
    const kind = classify(file);
    if (kind === 'link') { results.push({ file, status: 'skipped', reason: 'link-only audio: never opened, fetched or processed' }); continue; }
    if (kind !== 'audio') { results.push({ file, status: 'skipped', reason: 'not an audio file' }); continue; }
    if (/\.cleaning\.[^.]+$/i.test(file)) continue;
    const src = path.join(inDir, file), dest = path.join(outDir, file);
    const printBefore = fingerprint(src);
    let r;
    try {
      const before = measure(src);
      if (!force && fs.existsSync(dest)) {
        const after = measure(dest), check = safetyCheck(before, after, limits);
        r = check.ok ? { file, status: 'cleaned', reason: 'cleaned earlier (use --force to make it again)', before, after, check }
          : { file, status: 'rejected', reason: `the copy made earlier fails the safety check: ${check.reasons.join('; ')}. Keep the original (or run again with --force).`, before, after, check };
      } else {
        const tmp = cleanOne(src, dest, before);
        const after = measure(tmp), check = safetyCheck(before, after, limits);
        if (check.ok) { fs.renameSync(tmp, dest); r = { file, status: 'cleaned', reason: '', before, after, check }; }
        else { fs.rmSync(tmp, { force: true }); r = { file, status: 'rejected', reason: `safety check: ${check.reasons.join('; ')}. Keep the original.`, before, after, check }; }
      }
    } catch (e) {
      r = { file, status: 'failed', reason: `${e.message}. Keep the original.` };
    }
    if (fingerprint(src) !== printBefore) throw new Error(`audio-clean: the original changed while reading it: ${file}. Stopped.`);
    results.push(r);
    log(`${r.status.padEnd(8)} ${file}${r.reason ? `  (${r.reason})` : ''}`);
  }
  const reportPath = path.join(outDir, REPORT_NAME);
  fs.writeFileSync(reportPath, reportCsv(results));
  return { results, reportPath };
}

// apply: the decisions file from the dashboard (columns file, decision). Each rejected copy moves to <out>/rejected/;
// approved copies stay where they are. Only files inside the output folder are ever moved; originals are not touched.
function applyDecisions(decisionsFile, { outDir = DEFAULT_OUT, log = console.log } = {}) {
  const rows = parseCsv(fs.readFileSync(decisionsFile, 'utf8'));
  const done = { approved: 0, rejected: 0, missing: 0, refused: 0 };
  for (const row of rows) {
    const file = String(row.file || '').replace(/\\/g, '/'), decision = String(row.decision || '').toLowerCase();
    const src = path.resolve(outDir, file), rejectedRoot = path.join(outDir, REJECTED_DIR);
    if (!file || !inside(src, outDir) || inside(src, rejectedRoot) || classify(file) !== 'audio') { done.refused++; log(`refused  ${file}`); continue; }
    if (decision === 'approve' || decision === 'approved') { done.approved++; continue; }
    if (decision !== 'reject' && decision !== 'rejected') continue;
    if (!fs.existsSync(src)) { done.missing++; continue; }
    const dest = path.join(rejectedRoot, file);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.renameSync(src, dest); done.rejected++; log(`rejected ${file} -> ${REJECTED_DIR}/`);
  }
  return done;
}

function parseArgs(argv) {
  const o = { cmd: 'clean', inDir: DEFAULT_IN, outDir: DEFAULT_OUT, force: false, file: '' };
  const a = [...argv];
  if (a[0] === 'apply') { o.cmd = 'apply'; a.shift(); }
  for (let i = 0; i < a.length; i++) {
    if (a[i] === '--in') o.inDir = a[++i];
    else if (a[i] === '--out') o.outDir = a[++i];
    else if (a[i] === '--force') o.force = true;
    else if (a[i] === '--help' || a[i] === '-h') o.cmd = 'help';
    else if (!a[i].startsWith('--') && o.cmd === 'apply' && !o.file) o.file = a[i];
    else throw new Error(`audio-clean: unknown argument ${a[i]}`);
  }
  return o;
}

if (require.main === module) {
  try {
    const o = parseArgs(process.argv.slice(2));
    if (o.cmd === 'help') console.log('node scripts/audio-clean/audio-clean.cjs [--in "L:\\Gurbani App Data\\audio-clean\\own-audio"] [--out "L:\\Gurbani App Data\\audio-clean\\clean"] [--force]\nnode scripts/audio-clean/audio-clean.cjs apply <decisions.csv> [--out "L:\\Gurbani App Data\\audio-clean\\clean"]\nSee docs/AUDIO-CLEAN.md.');
    else if (o.cmd === 'apply') {
      if (!o.file) throw new Error('audio-clean apply: give the decisions file from the dashboard');
      const d = applyDecisions(o.file, { outDir: o.outDir });
      console.log(`approved ${d.approved}, moved to rejected ${d.rejected}, not found ${d.missing}, refused ${d.refused}`);
    } else {
      // The first time, the usual folder is made, so that the owner only has to fill it.
      if (o.inDir === DEFAULT_IN && !fs.existsSync(DEFAULT_IN) && fs.existsSync(path.parse(DEFAULT_IN).root)) {
        fs.mkdirSync(DEFAULT_IN, { recursive: true });
        console.log(`Made the folder ${DEFAULT_IN}. Put your recordings in it, then run this again.`);
        process.exit(0);
      }
      const { results, reportPath } = cleanFolder(o);
      const c = (s) => results.filter((r) => r.status === s).length;
      console.log(`\ncleaned ${c('cleaned')}, rejected ${c('rejected')}, failed ${c('failed')}, skipped ${c('skipped')}. Report: ${reportPath}`);
    }
  } catch (e) { console.error(e.message); process.exit(1); }
}

module.exports = {
  DEFAULT_IN, DEFAULT_OUT, REPORT_NAME, REJECTED_DIR, AUDIO_EXT, LINK_EXT, CHAIN, LIMITS, VOICE_BAND, FORBIDDEN_FILTERS, REPORT_COLUMNS,
  filterChain, filterNames, assertGentle, classify, isLink, encoderArgs, parseLoudnorm, parseAstats, parseProbe, parseWindowLevels, percentile, noiseGapChange,
  voiceShare, safetyCheck, reportRow, reportCsv, csvCell, parseCsv, inside, checkFolders, walk, measure, cleanFolder, applyDecisions, parseArgs,
};
