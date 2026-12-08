// Why each kirtan line timing is grade A or B. Read only: it reads timing files and prints, it never writes them.
//   node grade-report.cjs summary <wordsync dir> [library.json]   counts, failed checks, what the screen shows, B list
//   node grade-report.cjs compare <old lines.json> <new lines.json>
// The thresholds are the ones the batch grades with (kirtan-lines.cjs GRADE); none is repeated here.
const fs = require('fs'), path = require('path');
const K = require('./kirtan-lines.cjs');

const CHECKS = [
  ['conf', 'avgConf', (m, g) => m.avgConf >= g.conf],
  ['cover', 'cover', (m, g) => m.cover >= g.cover],
  ['control', 'controlRatio', (m, g) => m.controlRatio >= g.control],
  ['margin', 'margin', (m, g) => m.margin <= g.margin],
  ['lines', 'occurrences', (m, g) => m.occurrences >= g.lines],
];
const failed = (m, level = 'A') => CHECKS.filter(([, , ok]) => !ok(m, K.GRADE[level])).map(([name]) => name);

// What the player does with a file: the share of the recording with a lit line, and the longest stretch with none.
function onScreen(file) {
  let lit = 0, gap = 0, at = 0;
  for (const s of [...file.sequence].sort((a, b) => a.start - b.start)) {
    gap = Math.max(gap, s.start - at);
    lit += Math.max(0, s.end - Math.max(s.start, at));
    at = Math.max(at, s.end);
  }
  return { lit: lit / file.duration, gap: Math.max(gap, file.duration - at) };
}

// Two timings of one recording, looked at every half second: of the time the old file lights a line, how often the new
// one lights the same line, another line, or none.
function compare(before, after, step = 0.5) {
  const at = (f, t) => { const s = f.sequence.find((x) => t >= x.start && t < x.end); return s ? s.line_id : null; };
  let n = 0, same = 0, other = 0;
  for (let t = step / 2; t < before.duration; t += step) {
    const a = at(before, t);
    if (a === null) continue;
    n++;
    const b = at(after, t);
    if (b === a) same++; else if (b !== null) other++;
  }
  return n ? { same: same / n, other: other / n, none: (n - same - other) / n } : { same: 0, other: 0, none: 0 };
}

const median = (a) => { const s = [...a].sort((x, y) => x - y), h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2; };
const pct = (x) => `${Math.round(x * 100)}%`;
const readJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));

function summary(dir, libraryFile) {
  const titles = new Map(libraryFile ? readJson(libraryFile).tracks.map((t) => [t.id, `${t.title} (${t.artist})`]) : []);
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => readJson(path.join(dir, f))).filter((j) => j.kind === 'kirtan');
  const by = (g) => files.filter((f) => f.grade === g);
  const out = [`kirtan line timings: ${files.length}; A ${by('A').length}; B ${by('B').length}`];
  out.push(`stored grade differs from today's rule: ${files.filter((f) => f.grade !== K.grade(f.metrics)).length}`);
  for (const g of ['A', 'B']) {
    const s = by(g).map(onScreen), m = by(g).map((f) => f.metrics);
    out.push(`${g}: median lit ${pct(median(s.map((x) => x.lit)))}, median longest gap ${Math.round(median(s.map((x) => x.gap)))} s, median conf ${median(m.map((x) => x.avgConf)).toFixed(2)}, cover ${pct(median(m.map((x) => x.cover)))}, control ${median(m.map((x) => x.controlRatio)).toFixed(1)}, margin ${median(m.map((x) => x.margin)).toFixed(2)}, lines ${median(m.map((x) => x.occurrences))}`);
  }
  const B = by('B').map((f) => ({ f, why: failed(f.metrics) }));
  out.push(`B tracks failing each A check: ${CHECKS.map(([n]) => `${n} ${B.filter((x) => x.why.includes(n)).length}`).join(', ')}`);
  out.push(`B tracks by number of failed checks: ${[1, 2, 3, 4, 5].map((k) => `${k}: ${B.filter((x) => x.why.length === k).length}`).join(', ')}`);
  out.push(`B with only one failed check: ${CHECKS.map(([n]) => `${n} ${B.filter((x) => x.why.length === 1 && x.why[0] === n).length}`).join(', ')}`);
  out.push('', '| id | recording | failed A checks (value) |', '| --- | --- | --- |');
  for (const { f, why } of B.sort((a, b) => a.f.id.localeCompare(b.f.id))) {
    const val = why.map((n) => `${n} ${f.metrics[CHECKS.find((c) => c[0] === n)[1]]}`).join(', ');
    out.push(`| ${f.id} | ${(titles.get(f.id) || '').replace(/\|/g, '/')} | ${val} |`);
  }
  return out.join('\n');
}

module.exports = { CHECKS, failed, onScreen, compare };

if (require.main === module) {
  const [cmd, a, b] = process.argv.slice(2);
  if (cmd === 'summary' && a) console.log(summary(a, b));
  else if (cmd === 'compare' && a && b) console.log(JSON.stringify(compare(readJson(a), readJson(b))));
  else console.log('usage: see the top of grade-report.cjs');
}
