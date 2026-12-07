#!/usr/bin/env node
// Gathers the even-volume run's numbers into one file the server serves (DATA_DIR/loudness.json), chooses the target
// level from the measured spread, and writes a report with honest counts. Numbers only: no audio, no links.
//
//   node scripts/loudness/collect.cjs --data <DATA_DIR> --results <folder> --report <report.md> [--write]
//
// Without --write it only reports (DATA_DIR is not touched). With --write it also writes DATA_DIR/loudness.json
// (to a temporary file, then moved into place).
//
// Target rule (docs/EVEN-VOLUME.md): the player can only turn a recording down, so the target is set low enough that
// most recordings can reach it: the 10th percentile of the measured integrated loudness, rounded down to 0.5 LU, but
// never below -24 LUFS (quieter than that, phones on speaker are too soft). A recording quieter than the target plays
// at its own level and is listed as "too quiet to reach".
const fs = require('fs');
const path = require('path');
const { isRemovedTrack } = require('../../backend/removed');

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const FLOOR = -24;
const PCT = 0.10;

function percentile(sorted, p) {
  if (!sorted.length) return null;
  const i = Math.max(0, Math.min(sorted.length - 1, Math.floor(p * (sorted.length - 1))));
  return sorted[i];
}

function chooseTarget(values) {
  const sorted = values.filter(Number.isFinite).sort((a, b) => a - b);
  const p = percentile(sorted, PCT);
  if (p == null) return null;
  return Math.max(FLOOR, Math.floor(p * 2) / 2);
}

// failedIds: recordings the run gave up on (dead links, after its retries), read from the run's state.json.
function summarise(allTracks, results, failedIds = new Set()) {
  const tracks = allTracks.filter((t) => !isRemovedTrack(t.id)); // removed by the owner (backend/removed.js)
  const approved = tracks.filter((t) => t.approved);
  const byId = new Map(results.map((r) => [r.id, r]));
  const measured = [], silent = [], noLoud = [], missing = [], failed = [];
  for (const t of approved) {
    const r = byId.get(t.id);
    if (!r) (failedIds.has(t.id) ? failed : missing).push(t);
    else if (r.result === 'measured' && Number.isFinite(r.lufs)) measured.push({ t, r });
    else if (r.result === 'silent') silent.push({ t, r });
    else noLoud.push({ t, r });
  }
  const target = chooseTarget(measured.map((m) => m.r.lufs));
  const tooQuiet = target == null ? [] : measured.filter((m) => m.r.lufs < target).sort((a, b) => a.r.lufs - b.r.lufs);
  const turnedDown = target == null ? [] : measured.filter((m) => m.r.lufs > target);
  const lufs = measured.map((m) => m.r.lufs).sort((a, b) => a - b);
  const heading = {};
  for (const m of measured) {
    const h = (heading[m.t.heading] ||= { n: 0, sum: 0, min: Infinity, max: -Infinity });
    h.n++; h.sum += m.r.lufs; h.min = Math.min(h.min, m.r.lufs); h.max = Math.max(h.max, m.r.lufs);
  }
  return {
    library: tracks.length, approved: approved.length, notApproved: tracks.length - approved.length,
    measured, silent, noLoud, missing, failed, target, tooQuiet, turnedDown, heading,
    spread: lufs.length ? { min: lufs[0], p10: percentile(lufs, 0.1), median: percentile(lufs, 0.5), p90: percentile(lufs, 0.9), max: lufs[lufs.length - 1] } : null,
    peaks: measured.filter((m) => Number.isFinite(m.r.peak) && m.r.peak > 0).length,
  };
}

function fileFor(s) {
  const tracks = {};
  for (const { t, r } of s.measured) tracks[t.id] = { lufs: Math.round(r.lufs * 10) / 10, peak: Number.isFinite(r.peak) ? Math.round(r.peak * 10) / 10 : null };
  return {
    format: 'sangat-saathi-loudness-1',
    collectedAt: new Date().toISOString(),
    target: s.target,
    rule: `10th percentile of the measured integrated loudness, rounded down to 0.5 LU, not below ${FLOOR} LUFS. Turn down only.`,
    counts: { library: s.library, approved: s.approved, measured: s.measured.length, silent: s.silent.length, unmeasurable: s.noLoud.length, failed: (s.failed || []).length, notYet: s.missing.length, tooQuiet: s.tooQuiet.length },
    tracks,
  };
}

function report(s, title) {
  const f = (v) => (v == null ? 'n/a' : `${v.toFixed(1)} LUFS`);
  const L = [`# ${title}`, '', `Written ${new Date().toISOString()}.`, '',
    '| Count | Tracks |', '| --- | --- |',
    `| Library | ${s.library} |`, `| Not approved (not played in the app, not measured) | ${s.notApproved} |`, `| Approved | ${s.approved} |`,
    `| Measured | ${s.measured.length} |`, `| Silent (digital silence) | ${s.silent.length} |`, `| Read but no loudness | ${s.noLoud.length} |`,
    `| Failed (the run gave up after its retries: dead link or no answer) | ${(s.failed || []).length} |`,
    `| **Not measured yet** | **${s.missing.length}** |`, '',
    `Target: **${f(s.target)}** (10th percentile, rounded down to 0.5 LU, floor ${FLOOR} LUFS).`,
    `Turned down to the target: ${s.turnedDown.length}. Too quiet to reach it (left at their own level): ${s.tooQuiet.length}.`,
    `True peak above 0 dBFS (clipping in the recording itself; turning down does not remove it): ${s.peaks}.`, ''];
  if (s.spread) L.push(`Spread: min ${f(s.spread.min)}, 10th percentile ${f(s.spread.p10)}, median ${f(s.spread.median)}, 90th percentile ${f(s.spread.p90)}, max ${f(s.spread.max)}.`, '');
  L.push('| Heading | Measured | Average | Quietest | Loudest |', '| --- | --- | --- | --- | --- |');
  for (const [h, v] of Object.entries(s.heading)) L.push(`| ${h} | ${v.n} | ${f(v.sum / v.n)} | ${f(v.min)} | ${f(v.max)} |`);
  L.push('', `## Too quiet to reach the target (${s.tooQuiet.length})`, '');
  for (const { t, r } of s.tooQuiet) L.push(`- \`${t.id}\` ${r.lufs.toFixed(1)} LUFS | ${t.heading} | ${t.artist || 'artist not known'} | ${t.title}`);
  if (s.failed && s.failed.length) {
    L.push('', `## Failed (${s.failed.length})`, '');
    for (const t of s.failed) L.push(`- \`${t.id}\` | ${t.heading} | ${t.artist || 'artist not known'} | ${t.title}`);
  }
  if (s.silent.length || s.noLoud.length) {
    L.push('', '## Silent or no loudness', '');
    for (const { t, r } of [...s.silent, ...s.noLoud]) L.push(`- \`${t.id}\` ${r.result} | ${t.heading} | ${t.title}`);
  }
  return L.join('\n') + '\n';
}

function readResults(dir) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json'))) {
    try { out.push(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))); } catch {}
  }
  return out;
}

if (require.main === module) {
  const data = arg('--data', 'C:\\Users\\Welcome\\sangat-saathi-work\\data\\backend');
  const dir = arg('--results', '');
  const rep = arg('--report', '');
  if (!dir) { console.error('--results <folder> is required'); process.exit(2); }
  const tracks = JSON.parse(fs.readFileSync(path.join(data, 'library.json'), 'utf8')).tracks || [];
  // The run's own state says which recordings failed for good, so a dead link is not counted as "not yet".
  const failedIds = new Set();
  const st = arg('--state', '');
  if (st && fs.existsSync(st)) {
    try {
      const items = JSON.parse(fs.readFileSync(st, 'utf8').replace(/^﻿/, '')).items || {};
      for (const [k, v] of Object.entries(items)) if (v && v.status === 'failed' && k.startsWith('loud:')) failedIds.add(k.slice(5));
    } catch (e) { console.error('state file not read:', e.message); }
  }
  const s = summarise(tracks, readResults(dir), failedIds);
  const text = report(s, 'Even volume: loudness of the Library recordings');
  if (rep) fs.writeFileSync(rep, text);
  // A part-way run is not a fair sample (it goes artist by artist): its target is not written unless --partial is given,
  // and then the file says so (review finding 6).
  const partial = s.missing.length > 0;
  if (process.argv.includes('--write') && partial && !process.argv.includes('--partial')) {
    console.error(`${s.missing.length} approved recordings are not measured yet: not writing loudness.json (add --partial to write a provisional one).`);
    process.exit(3);
  }
  if (process.argv.includes('--write')) {
    const target = path.join(data, 'loudness.json');
    fs.writeFileSync(target + '.tmp', JSON.stringify({ ...fileFor(s), provisional: partial }));
    fs.renameSync(target + '.tmp', target);
    console.log(`wrote ${target}`);
  }
  console.log(text.split('\n').slice(0, 20).join('\n'));
}
module.exports = { chooseTarget, summarise, fileFor, report, percentile, FLOOR };
