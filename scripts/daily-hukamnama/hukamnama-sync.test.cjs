// Tests for the PC karaoke step of the daily Hukamnama (hukamnama-sync.cjs). Run: npm run test:daily-hukamnama.
// No audio, no model and no network: the model's per-frame log-probs are made up from a known reading order of the
// placeholder shabad in scripts/kirtan-sync/sample/shabad.json (placeholder words, not Gurbani), and fetch is a stub.
// Temporary folders only; nothing touches L:\Gurbani App Data or backend/data/.
const assert = require('assert/strict');
const fs = require('fs'), os = require('os'), path = require('path');
const K = require('../kirtan-sync/kirtan-lines.cjs');
const V = require('../../backend/kirtanlines.js');
const S = require('./hukamnama-sync.cjs');
const sample = require('../kirtan-sync/sample/shabad.json');

const tests = [];
const test = (name, fn) => tests.push([name, fn]);

// ---------- synthetic model output: a granthi reading the lines in order ----------
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; }; }
const VOC = 31;
function synth(units, order, { seed = 11, gap = 1.2, noise = false } = {}) {
  const r = rng(seed), frames = [];
  const frame = (tok) => {
    const f = new Float32Array(VOC);
    for (let v = 0; v < VOC; v++) f[v] = -7 - 2 * r();
    if (tok === 0) f[0] = -0.05 - 0.1 * r(); else { f[tok] = -0.15 - 0.5 * r(); f[0] = -2.5 - r(); }
    frames.push(f);
  };
  const pause = (sec) => { for (let k = 0; k < sec * 50; k++) frame(0); };
  const babble = (sec) => { for (let k = 0; k < sec * 50; k++) frame(4 + Math.floor(r() * 26)); };
  const truth = [];
  pause(1);
  for (const k of order) {
    const start = frames.length * K.FRAME;
    if (noise) babble(4);
    else units[k].toks.forEach((tk, i) => { for (let n = 0; n < 3 + Math.floor(r() * 3) + (i === units[k].toks.length - 1 ? 8 : 0); n++) frame(tk); frame(0); });
    truth.push({ unit: k, start, end: frames.length * K.FRAME });
    pause(gap);
  }
  pause(2);
  const emis = new Float32Array(frames.length * VOC);
  frames.forEach((f, i) => emis.set(f, i * VOC));
  return { E: { emis, T: frames.length, V: VOC, duration: frames.length * K.FRAME }, truth };
}
const lines = sample.lines;
const units = K.structure(lines);
const READ_ORDER = [0, 1, 2, 3, 4, 5, 6, 7, 2, 3]; // every line in order, then the rahao read again at the end

test('a clear reading in order: grade A, every line found, timings close to the truth', () => {
  const { E, truth } = synth(units, READ_ORDER);
  const r = S.alignReading({ date: '2026-11-25', lines, E, K });
  assert.equal(r.grade, 'A', JSON.stringify(r.metrics));
  assert.equal(r.metrics.found, 1);
  assert.equal(r.metrics.inOrder, 1, 'going back to the rahao counts as in order');
  assert.equal(r.file.deployable, 'yes');
  assert.deepEqual(r.file.sequence.map((o) => units.findIndex((u) => u.id === o.line_id)), READ_ORDER);
  r.file.sequence.forEach((o, i) => assert.ok(Math.abs(o.start - truth[i].start) < 0.3 && Math.abs(o.end - truth[i].end) < 0.4, `occurrence ${i}: ${o.start}-${o.end} vs ${truth[i].start.toFixed(2)}-${truth[i].end.toFixed(2)}`));
  assert.equal(r.listenAt.length, 3);
});

test('the file is in the kirtan line timings format with the id hukamnama-<date>, and the server accepts it', () => {
  const { E } = synth(units, READ_ORDER);
  const r = S.alignReading({ date: '2026-11-25', lines, E, K });
  assert.equal(r.file.id, 'hukamnama-2026-11-25');
  assert.equal(r.file.kind, 'kirtan');
  const checked = V.checkKirtanLines(r.file, 'hukamnama-2026-11-25');
  assert.ok(V.servable(checked));
  assert.ok(!r.file.lines.some((l) => l.id === 900101), 'the heading is never a timed line');
  assert.match(r.file.bani_or_shabad, /^Hukamnama 2026-11-25, Ang 1 \[BaniDB shabad 9001\]/);
});

test('audio that is not this text (noise): grade C, never deployable', () => {
  const { E } = synth(units, READ_ORDER, { noise: true });
  const r = S.alignReading({ date: '2026-11-25', lines, E, K });
  assert.equal(r.grade, 'C');
  assert.ok(!r.file || r.file.deployable === 'no');
});

test('half the lines left out: not grade A', () => {
  const { E } = synth(units, [0, 1, 2, 3]);
  const r = S.alignReading({ date: '2026-11-25', lines, E, K });
  assert.notEqual(r.grade, 'A');
  assert.ok(r.metrics.found <= 0.5);
});

test('the grade rule', () => {
  assert.equal(S.gradeReading({ avgConf: -0.5, found: 0.9, inOrder: 0.9, cover: 0.6 }), 'A');
  assert.equal(S.gradeReading({ avgConf: -1.0, found: 0.7, inOrder: 0.7, cover: 0.3 }), 'B');
  assert.equal(S.gradeReading({ avgConf: -0.5, found: 0.9, inOrder: 0.3, cover: 0.6 }), 'C', 'lines found out of order are doubtful');
  assert.equal(S.gradeReading({ avgConf: -1.4, found: 1, inOrder: 1, cover: 1 }), 'C');
});

// ---------- the whole run, with stubs ----------
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'ss-hukam-pc-'));
const record = (date, audio = 'https://hs.sgpc.net/hukamnamaaudio/SGPCNET251126.mp3') => ({
  date, ang: 1, shabadIds: [9001], audio: { hukamnama: audio, katha: null },
  lines: lines.map((l) => ({ id: l.id, shabad: l.shabad, ang: l.ang, line: l.line, gurmukhi: l.gur })),
});
function setup(rec) {
  const dataDir = tmp(), work = tmp(), tools = tmp();
  if (rec) { fs.mkdirSync(path.join(dataDir, 'hukamnama'), { recursive: true }); fs.writeFileSync(path.join(dataDir, 'hukamnama', rec.date + '.json'), JSON.stringify(rec)); }
  const calls = [];
  const fetchImpl = async (url) => {
    calls.push(url);
    if (url.endsWith('.mp3')) return { ok: true, status: 200, body: (async function* () { yield Buffer.from('ID3 fake audio bytes'); })() };
    return { ok: false, status: 404, json: async () => ({}), text: async () => '' };
  };
  const { E } = synth(units, READ_ORDER);
  const emis = async (_tools, dir) => {
    assert.ok(fs.existsSync(path.join(dir, 'audio.mp3')), 'the model reads the downloaded audio.mp3');
    fs.writeFileSync(path.join(dir, 'emis.json'), JSON.stringify({ frames: E.T, V: E.V, duration: E.duration }));
    fs.writeFileSync(path.join(dir, 'emis.f32'), Buffer.from(E.emis.buffer));
  };
  return { dataDir, work, tools, calls, deps: { fetchImpl, emis, K, now: () => new Date('2026-11-25T00:45:00Z') } };
}

test('run: reads the server record, downloads, aligns, writes only the timings file, deletes the audio, logs', async () => {
  const s = setup(record('2026-11-25'));
  const r = await S.run({ date: '2026-11-25', dataDir: s.dataDir, work: s.work, tools: s.tools, quiet: true }, s.deps);
  assert.equal(r.grade, 'A'); assert.equal(r.deployable, 'yes');
  const out = path.join(s.dataDir, 'hukamnama', 'timings', '2026-11-25.json');
  assert.equal(r.out, out);
  assert.ok(V.servable(V.checkKirtanLines(JSON.parse(fs.readFileSync(out, 'utf8')), 'hukamnama-2026-11-25')));
  assert.deepEqual(fs.readdirSync(s.work), ['daily-hukamnama.log'], 'no audio, no model output left in the work folder');
  assert.deepEqual(fs.readdirSync(path.join(s.dataDir, 'hukamnama')).sort(), ['2026-11-25.json', 'timings']);
  assert.deepEqual(fs.readdirSync(path.join(s.dataDir, 'hukamnama', 'timings')), ['2026-11-25.json'], 'only the timings file is written');
  assert.deepEqual(s.calls, ['https://hs.sgpc.net/hukamnamaaudio/SGPCNET251126.mp3'], 'one request: the audio link from the record');
  const log = fs.readFileSync(path.join(s.work, 'daily-hukamnama.log'), 'utf8');
  assert.match(log, /record from the server data folder/); assert.match(log, /grade A/); assert.match(log, /audio and model output deleted/);
  const again = await S.run({ date: '2026-11-25', dataDir: s.dataDir, work: s.work, tools: s.tools, quiet: true }, s.deps);
  assert.ok(again.skipped, 'a second run the same day does nothing');
  assert.equal(s.calls.length, 1);
});

test('run: never downloads a link that is not https on sgpc.net, and still cleans up', async () => {
  const s = setup(record('2026-11-25', 'https://example.com/hukam.mp3'));
  await assert.rejects(S.run({ date: '2026-11-25', dataDir: s.dataDir, work: s.work, tools: s.tools, quiet: true }, s.deps), /only https links on sgpc\.net/);
  assert.ok(!s.calls.some((u) => u.includes('example.com')));
  assert.deepEqual(fs.readdirSync(s.work), ['daily-hukamnama.log']);
  assert.ok(!fs.existsSync(path.join(s.dataDir, 'hukamnama', 'timings', '2026-11-25.json')));
});

test('run: an earlier day with no saved record is refused (the SGPC page shows only today)', async () => {
  const s = setup(null);
  await assert.rejects(S.run({ date: '2026-11-20', dataDir: s.dataDir, work: s.work, tools: s.tools, quiet: true }, s.deps), /no saved record with an audio link for 2026-11-20/);
  assert.equal(s.calls.length, 0);
});

test('the PowerShell entry point and the Task Scheduler steps', () => {
  const ps = fs.readFileSync(path.join(__dirname, '..', 'daily-hukamnama.ps1'), 'utf8');
  assert.match(ps, /hukamnama-sync\.cjs/);
  assert.match(ps, /\$Work = 'L:\\Gurbani App Data\\hukamnama'/); assert.match(ps, /\$Tools = 'L:\\Gurbani App Data\\SGGS_Work\\wordsync'/);
  assert.match(ps, /NOT USED NOW.*hukam\.py/s); assert.match(ps, /if \(Get-ScheduledTask -TaskName \$NewTask/, 'never a second task beside the one that runs');
  for (const f of ['../daily-hukamnama.ps1', 'hukamnama-sync.cjs']) assert.doesNotMatch(fs.readFileSync(path.join(__dirname, f), 'utf8'), /\b[CD]:[\\/]/, `${f}: the app's files are on L:, never on C: or D:`);
  assert.match(ps, /06:15/); assert.match(ps, /-Register/);
  const doc = fs.readFileSync(path.join(__dirname, '..', '..', 'docs', 'DAILY-HUKAMNAMA.md'), 'utf8');
  assert.match(doc, /Task Scheduler/); assert.match(doc, /06:15/);
});

(async () => {
  let failed = 0;
  for (const [name, fn] of tests) {
    try { await fn(); console.log('ok  :', name); } catch (e) { failed++; console.error('FAIL:', name, '\n', e.stack || e.message); }
  }
  if (failed) { console.error(`\n${failed} of ${tests.length} daily hukamnama PC tests failed`); process.exit(1); }
  console.log(`\nall ${tests.length} daily hukamnama PC tests passed`);
})();
