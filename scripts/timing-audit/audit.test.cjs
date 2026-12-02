// Tests for scripts/timing-audit/audit.cjs on made-up files (placeholder words, not Gurbani). Run: npm run test:timing-audit
const assert = require('assert/strict');
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'audit-test-'));
fs.mkdirSync(path.join(dir, 'wordsync'));
const put = (id, j) => fs.writeFileSync(path.join(dir, 'wordsync', `${id}.json`), JSON.stringify({ id, ...j }));
const w = (t, s, e, conf = -0.5) => ({ w: t, start: s, end: e, conf, sung: conf >= -1.5 });

// A clean paath file with a verse mark kept as a zero-length marker.
put('p_ok', { duration: 10, threshold: -1.5, sequence: [{ words: [w('ਕਖ', 0.5, 0.9), w('ਗਘ', 1.0, 1.02), w('ਚਛ', 1.1, 1.5), w('॥', 1.5, 1.5, -9)] }] });
// Overlapping words: fails.
put('p_overlap', { duration: 10, sequence: [{ words: [w('ਕਖ', 0.5, 1.4), w('ਗਘ', 1.0, 1.6)] }] });
// Timings past the end of the recording: fails.
put('p_past', { duration: 2, sequence: [{ words: [w('ਕਖ', 0.5, 0.9), w('ਗਘ', 4.0, 4.5)] }] });
// Paath timed only to 40% of its recording: flagged.
put('p_short', { duration: 100, sequence: [{ words: [w('ਕਖ', 1, 1.5), w('ਗਘ', 2, 40)] }] });
// Kirtan: clean, with a repeat.
const lines = [{ id: 1, shabad: 9, gur: 'ਕਖ ਗਘ ਚਛ ॥' }, { id: 2, shabad: 9, gur: 'ਜਝ ਟਠ ॥' }];
put('k_ok', { kind: 'kirtan', grade: 'A', duration: 30, lines, sequence: [{ line_id: 1, start: 1, end: 6 }, { line_id: 2, start: 7, end: 12 }, { line_id: 1, start: 13, end: 20 }] });
// Kirtan: a 200 s stretch with no line: flagged, not failed.
put('k_gap', { kind: 'kirtan', grade: 'B', duration: 400, lines, sequence: [{ line_id: 1, start: 1, end: 6 }, { line_id: 2, start: 250, end: 256 }] });
// Kirtan: an occurrence shorter than the keep rule: fails.
put('k_short', { kind: 'kirtan', grade: 'A', duration: 30, lines, sequence: [{ line_id: 1, start: 1, end: 1.3 }] });

const out = path.join(dir, 'report.json');
execFileSync(process.execPath, [path.join(__dirname, 'audit.cjs'), '--data', dir, '--out', out], { stdio: 'pipe' });
const r = JSON.parse(fs.readFileSync(out, 'utf8'));
const get = (id) => r.tracks.find((t) => t.id === id);
let n = 0;
const test = (name, fn) => { fn(); n++; console.log(`ok  : ${name}`); };

test('a clean paath file passes; the verse mark is a marker, not a word', () => {
  assert.equal(get('p_ok').result, 'passes structural check');
  assert.equal(get('p_ok').markers, 1);
  assert.equal(get('p_ok').items, 3);
});
test('overlapping words and timings past the end fail', () => {
  assert.equal(get('p_overlap').result, 'fails');
  assert.match(get('p_overlap').issues[0], /before the previous word ends/);
  assert.equal(get('p_past').result, 'fails');
  assert.match(get('p_past').issues.join(' '), /past the end/);
});
test('paath timings that stop well before the end of the recording are flagged', () => {
  assert.equal(get('p_short').result, 'needs a listen');
  assert.match(get('p_short').flags.join(' '), /no word timed in the last 60 s \(timings stop at 40%\)/);
});
test('kirtan: a clean file passes and its repeat is counted; a long stretch is a flag; a too-short line fails', () => {
  assert.equal(get('k_ok').result, 'passes structural check');
  assert.equal(get('k_ok').repeats, 1);
  assert.equal(get('k_ok').level, 'line');
  assert.equal(get('k_gap').result, 'needs a listen');
  assert.equal(get('k_short').result, 'fails');
});
test('every result says it is structural, never a listening check', () => {
  for (const t of r.tracks) assert.equal(t.check, 'structural (no listening)');
  assert.ok(r.totals.tolerances.overlap > 0);
});
test('the data folder is not changed', () => {
  assert.deepEqual(fs.readdirSync(path.join(dir, 'wordsync')).sort(), ['k_gap.json', 'k_ok.json', 'k_short.json', 'p_ok.json', 'p_overlap.json', 'p_past.json', 'p_short.json']);
});
fs.rmSync(dir, { recursive: true, force: true });
console.log(`\n${n} timing audit tests passed`);
