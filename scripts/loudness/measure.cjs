#!/usr/bin/env node
// Measures one recording's loudness with ffmpeg's EBU R128 meter (integrated loudness in LUFS, loudness range, true
// peak), streaming it from its own link. Nothing is saved but the numbers: ffmpeg reads the stream and writes no audio
// anywhere (output "-f null"). Used by the even-volume run (scripts/loudness/loudness.ps1, docs/EVEN-VOLUME.md).
//
//   node scripts/loudness/measure.cjs --data <DATA_DIR> --id <library id> --results <folder>
//   node scripts/loudness/measure.cjs --url <https link> [--results <folder> --id <id>]   (a single test)
//
// Prints one JSON line: { result: 'measured' | 'silent' | 'no-loudness', id, lufs, lra, peak, seconds, ms }.
// Exit 0 when ffmpeg read the whole recording; 1 when it could not (dead link, network): the runner retries those.
// ffmpeg runs at below-normal priority so the PC and the owner's live app stay responsive.
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const FFMPEG = process.env.FFMPEG || 'ffmpeg';
const TIMEOUT_MS = Number(process.env.LOUDNESS_TIMEOUT_MS || 15 * 60 * 1000);

// Reads ffmpeg's ebur128 summary (printed at the end, on stderr).
function parseSummary(text) {
  const tail = text.slice(Math.max(0, text.lastIndexOf('Summary:')));
  const num = (re) => { const m = tail.match(re); return m ? Number(m[1]) : null; };
  const lufs = num(/I:\s+(-?[\d.]+|-inf)\s+LUFS/);
  const lra = num(/LRA:\s+(-?[\d.]+)\s+LU/);
  const peakM = tail.match(/Peak:\s+(-?[\d.]+|-inf)\s+dBFS/);
  const peak = peakM ? (peakM[1] === '-inf' ? -Infinity : Number(peakM[1])) : null;
  // The length ffmpeg read, from its last progress line ("time=00:12:33.02").
  const times = [...text.matchAll(/time=(\d+):(\d+):(\d+(?:\.\d+)?)/g)];
  const last = times[times.length - 1];
  const seconds = last ? Number(last[1]) * 3600 + Number(last[2]) * 60 + Number(last[3]) : null;
  // The length the input says it has ("Duration: 00:12:33.02"), to catch a stream that ended early.
  const dm = text.match(/Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/);
  // An MP3 length "estimated from bitrate" can be well off for variable bitrate, so it is not used for the check.
  const duration = dm && !/estimating duration from bitrate/i.test(text) ? Number(dm[1]) * 3600 + Number(dm[2]) * 60 + Number(dm[3]) : null;
  return { found: tail.startsWith('Summary:'), lufs, lra, peak, seconds, duration };
}

// ffmpeg's integrated loudness of digital silence is -70 LUFS (its gate floor).
function classify(s) {
  if (!s.found || s.lufs == null || Number.isNaN(s.lufs)) return 'no-loudness';
  if (s.lufs <= -69.9) return 'silent';
  return 'measured';
}

function run(url) {
  return new Promise((resolve) => {
    const args = ['-hide_banner', '-nostdin', '-loglevel', 'info', '-stats_period', '30',
      '-reconnect', '1', '-reconnect_streamed', '1', '-reconnect_delay_max', '5', '-rw_timeout', '30000000',
      '-i', url, '-vn', '-af', 'ebur128=peak=true:framelog=quiet', '-f', 'null', '-'];
    const p = spawn(FFMPEG, args, { windowsHide: true });
    try { os.setPriority(p.pid, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch {}
    let err = '';
    p.stderr.on('data', (d) => { err += d; if (err.length > 400000) err = err.slice(-200000); });
    p.stdout.resume();
    const timer = setTimeout(() => { try { p.kill(); } catch {} }, TIMEOUT_MS);
    p.on('error', (e) => { clearTimeout(timer); resolve({ code: -1, err: String(e.message) }); });
    p.on('close', (code) => { clearTimeout(timer); resolve({ code, err }); });
  });
}

async function main() {
  let url = arg('--url', '');
  const id = arg('--id', '');
  const results = arg('--results', '');
  if (!url) {
    const data = arg('--data', '');
    if (!data || !id) { console.error('--data <DATA_DIR> --id <id>, or --url <link>'); process.exit(2); }
    const t = (JSON.parse(fs.readFileSync(path.join(data, 'library.json'), 'utf8')).tracks || []).find((x) => x.id === id);
    if (!t) { console.error(`no Library track ${id}`); process.exit(2); }
    url = t.url;
  }
  if (!/^https:\/\//.test(url)) { console.error('only https links are measured'); process.exit(2); }
  const t0 = Date.now();
  const { code, err } = await run(url);
  const s = parseSummary(err);
  const out = { result: classify(s), id, lufs: s.lufs, lra: s.lra, peak: Number.isFinite(s.peak) ? s.peak : null, seconds: s.seconds, ms: Date.now() - t0, at: new Date().toISOString() };
  // A stream cut off part way (a reconnect that gave up ends like a normal end) would give a number for part of the
  // recording: read less than 97% of the stated length (and more than 5 s short) is a failure, retried by the runner.
  if (code === 0 && s.found && s.duration && s.seconds != null && s.seconds < s.duration * 0.97 && s.duration - s.seconds > 5) {
    console.error(`read ${s.seconds.toFixed(1)} s of ${s.duration.toFixed(1)} s: the stream ended early`);
    process.exit(1);
  }
  if (code !== 0 || !s.found) {
    const why = (err.split(/\r?\n/).filter((l) => /error|failed|invalid|not found|denied|timed out|404|403/i.test(l)).slice(-2).join(' | ') || `ffmpeg exit ${code}`).slice(0, 300);
    console.error(why);
    process.exit(1);
  }
  if (results && id) {
    fs.mkdirSync(results, { recursive: true });
    const f = path.join(results, `${id}.json`);
    fs.writeFileSync(f + '.tmp', JSON.stringify(out));
    fs.renameSync(f + '.tmp', f);
  }
  console.log(JSON.stringify(out));
}

if (require.main === module) main().catch((e) => { console.error(e.message); process.exit(1); });
module.exports = { parseSummary, classify };
