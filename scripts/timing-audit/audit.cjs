#!/usr/bin/env node
// Full-timeline check of every timing file (DATA_DIR/wordsync/*.json): kirtan line timings and paath word timings.
//
//   node scripts/timing-audit/audit.cjs [--data <DATA_DIR>] [--out <report.json>] [--id <track id>] [--json]
//
// What it does: reads each file whole, from the first to the last timestamp, and checks it against the tolerances in
// docs/TIMING-TOLERANCES.md (order, overlaps, lengths, speed, gaps, coverage of the recording, the model's own
// confidence). What it does NOT do: listen to the audio. It cannot tell that a line is lit at the wrong place if the
// file is self-consistent; that needs the audio (the PC kirtan batch's control and margin measures, and a check by ear).
// Every result says "structural" so it is never read as a listening check. Nothing is changed in the data folder.
const fs = require('fs');
const os = require('os');
const path = require('path');

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const DATA = arg('--data', 'C:\\Users\\Welcome\\sangat-saathi-work\\data\\backend');
const OUT = arg('--out', path.join(os.tmpdir(), 'sangat-saathi-timing', 'timing-report.json'));
const ONLY = arg('--id', '');

// Tolerances (docs/TIMING-TOLERANCES.md). Kept here as the single source the report quotes.
const T = {
  overlap: 0.05,          // s: an item may start at most this much before the previous one ended
  kirtanLine: [0.8, 45],  // s: a kept kirtan line occurrence (the batch's own keep rule)
  kirtanLettersPerSec: 14,// letters a second above this is faster than any sung line: likely wrong
  kirtanGap: 120,         // s: a stretch with no line longer than this is flagged (alaap, katha or a missed passage)
  kirtanExplained: 0.25,  // share of the recording inside kept lines below this is flagged
  word: [0.019, 8],       // s: a paath word (one model frame is 0.02 s: CTC marks a word's onset as a spike)
  paathWordsPerMin: [40, 260], // spoken paath pace per line outside this range is flagged
  paathGap: 25,           // s: no word for this long inside a paath is flagged
  paathUnsure: 0.25,      // share of words heard below the confidence threshold above this is flagged
  endSlack: 1.0,          // s: timestamps may run this far past the recording's duration
};

const letters = (s) => (String(s).normalize('NFC').match(/[\u0A05-\u0A39\u0A59-\u0A5E\u0A72-\u0A73]/g) || []).length;

function auditKirtan(j) {
  const issues = [];
  const seq = Array.isArray(j.sequence) ? j.sequence : [];
  const lines = new Map((j.lines || []).map((l) => [l.id, l]));
  const dur = Number(j.duration) || 0;
  let prevEnd = 0, sung = 0, maxGap = 0, gapAt = 0;
  const fast = [];
  seq.forEach((o, i) => {
    const len = o.end - o.start;
    if (!(len > 0)) issues.push(`occurrence ${i + 1}: end not after start`);
    if (o.start < prevEnd - T.overlap) issues.push(`occurrence ${i + 1}: starts ${(prevEnd - o.start).toFixed(2)} s before the previous one ends`);
    if (len < T.kirtanLine[0] || len > T.kirtanLine[1]) issues.push(`occurrence ${i + 1}: length ${len.toFixed(1)} s outside ${T.kirtanLine.join('-')} s`);
    const l = lines.get(o.line_id);
    if (!l) issues.push(`occurrence ${i + 1}: unknown line ${o.line_id}`);
    // A flag, not a failure: the aligner may keep half a line, and this counts the whole line's letters.
    else if (len > 0 && letters(l.gur) / len > T.kirtanLettersPerSec) fast.push(`occurrence ${i + 1} (${(letters(l.gur) / len).toFixed(1)} letters/s at ${Math.round(o.start)} s)`);
    const gap = o.start - prevEnd;
    if (gap > maxGap) { maxGap = gap; gapAt = prevEnd; }
    sung += Math.max(0, len);
    prevEnd = Math.max(prevEnd, o.end);
  });
  if (dur && dur - prevEnd > maxGap) { maxGap = dur - prevEnd; gapAt = prevEnd; }
  if (dur && prevEnd > dur + T.endSlack) issues.push(`timings run ${(prevEnd - dur).toFixed(1)} s past the end of the recording`);
  const explained = dur ? sung / dur : 0;
  const flags = [];
  if (maxGap > T.kirtanGap) flags.push(`longest stretch without a line: ${Math.round(maxGap)} s from ${Math.round(gapAt)} s`);
  if (dur && explained < T.kirtanExplained) flags.push(`only ${Math.round(explained * 100)}% of the recording is inside a kept line`);
  if (fast.length) flags.push(`faster than singing (half a line, or a wrong line): ${fast.join(', ')}`);
  const repeats = seq.length - new Set(seq.map((o) => o.line_id)).size;
  return { kind: 'kirtan', level: 'line', grade: j.grade || '', duration: dur, items: seq.length, distinctLines: new Set(seq.map((o) => o.line_id)).size, repeats, explained: +explained.toFixed(3), longestGap: Math.round(maxGap), issues, flags };
}

function auditPaath(j) {
  const issues = [], flags = [];
  const dur = Number(j.duration) || 0;
  const thr = Number.isFinite(j.threshold) ? j.threshold : -1.5;
  let prevEnd = 0, n = 0, unsure = 0, maxGap = 0, gapAt = 0, fastLines = 0, slowLines = 0, markers = 0, firstStart = 0;
  (j.sequence || []).forEach((line, li) => {
    const ws = Array.isArray(line.words) ? line.words : [];
    ws.forEach((w, wi) => {
      // Verse marks and numbers (॥, ੧੦) are kept in the file as zero-length markers that are not spoken: skip them.
      if (!letters(w.w)) { markers++; return; }
      const len = w.end - w.start;
      const at = `line ${li + 1} word ${wi + 1}`;
      if (!(len > 0)) issues.push(`${at}: end not after start`);
      else if (len < T.word[0] || len > T.word[1]) flags.push(`${at}: word length ${len.toFixed(2)} s`);
      if (w.start < prevEnd - T.overlap) issues.push(`${at}: starts ${(prevEnd - w.start).toFixed(2)} s before the previous word ends`);
      const gap = w.start - prevEnd;
      if (n > 0 && gap > maxGap) { maxGap = gap; gapAt = prevEnd; }
      if (!(w.conf >= thr)) unsure++;
      if (n === 0) firstStart = w.start;
      prevEnd = Math.max(prevEnd, w.end);
      n++;
    });
    const spoken = ws.filter((w) => letters(w.w));
    if (spoken.length >= 3) {
      const span = spoken[spoken.length - 1].end - spoken[0].start;
      const wpm = span > 0 ? (spoken.length / span) * 60 : Infinity;
      if (wpm > T.paathWordsPerMin[1]) fastLines++;
      else if (wpm < T.paathWordsPerMin[0]) slowLines++;
    }
  });
  if (dur && prevEnd > dur + T.endSlack) issues.push(`timings run ${(prevEnd - dur).toFixed(1)} s past the end of the recording`);
  if (maxGap > T.paathGap) flags.push(`longest gap between words: ${Math.round(maxGap)} s from ${Math.round(gapAt)} s`);
  // Coverage of the recording: untimed stretches before the first word and after the last (review finding: these
  // were reported but never flagged). An opening announcement or a closing ardas can explain them; a listen decides.
  if (n && firstStart > T.paathGap) flags.push(`no word timed in the first ${Math.round(firstStart)} s`);
  if (n && dur && dur - prevEnd > T.paathGap) flags.push(`no word timed in the last ${Math.round(dur - prevEnd)} s (timings stop at ${Math.round((100 * prevEnd) / dur)}%)`);
  const unsureShare = n ? unsure / n : 1;
  if (unsureShare > T.paathUnsure) flags.push(`${Math.round(unsureShare * 100)}% of words heard below the confidence threshold`);
  if (fastLines) flags.push(`${fastLines} lines faster than ${T.paathWordsPerMin[1]} words a minute`);
  if (slowLines) flags.push(`${slowLines} lines slower than ${T.paathWordsPerMin[0]} words a minute`);
  return { kind: 'paath', level: 'word', grade: j.grade || '', duration: dur, items: n, markers, unsure: +unsureShare.toFixed(3), coveredTo: +(dur ? prevEnd / dur : 0).toFixed(3), longestGap: Math.round(maxGap), issues, flags };
}

function auditFile(file) {
  let j;
  try { j = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { return { id: path.basename(file, '.json'), result: 'unreadable', issues: [String(e.message)], flags: [] }; }
  const r = j.kind === 'kirtan' ? auditKirtan(j) : auditPaath(j);
  return { id: j.id || path.basename(file, '.json'), text: String(j.bani_or_shabad || '').slice(0, 120), check: 'structural (no listening)', ...r,
    result: r.issues.length ? 'fails' : r.flags.length ? 'needs a listen' : 'passes structural check' };
}

const dir = path.join(DATA, 'wordsync');
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json') && (!ONLY || f === `${ONLY}.json`)).map((f) => path.join(dir, f));
const tracks = files.map(auditFile);
const by = (k) => tracks.reduce((m, t) => ((m[t[k]] = (m[t[k]] || 0) + 1), m), {});
const totals = { files: tracks.length, byKind: by('kind'), byResult: by('result'), tolerances: T };
if (process.argv.includes('--json')) { process.stdout.write(JSON.stringify(ONLY ? tracks[0] || null : { totals, tracks })); process.exit(0); }
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify({ checkedAt: new Date().toISOString(), totals, tracks }, null, 1));
console.log(JSON.stringify({ files: totals.files, byKind: totals.byKind, byResult: totals.byResult }));
const kinds = {};
for (const t of tracks) for (const f of [...t.issues, ...t.flags]) { const k = `${t.kind}: ${f.replace(/[\d.]+/g, 'N')}`; kinds[k] = (kinds[k] || 0) + 1; }
for (const [k, v] of Object.entries(kinds).sort((a, b) => b[1] - a[1]).slice(0, 15)) console.log(`${String(v).padStart(4)}  ${k}`);
console.log(`report: ${OUT}`);
