// usage: node hukamnama-sync.cjs [--date YYYY-MM-DD] [--data-dir DIR] [--work DIR] [--tools DIR] [--api URL] [--force]
// Karaoke for the daily Hukamnama, on the owner's PC only (scripts/daily-hukamnama.ps1 runs it from Task Scheduler at
// 06:15 IST). For one date (default: today in India):
//   1. the day's record: DATA_DIR/hukamnama/<date>.json written by the server's 06:00 run, else GET <api>/api/hukamnama/<date>,
//      else (today only) one request to the SGPC page for the Hukamnama Audio link and the text from BaniDB;
//   2. download the Hukamnama Audio into <work>\<date>\audio.mp3 (default work D:\Claude\hukamnama);
//   3. the model's per-frame log-probs with the paath toolkit's emis.cjs in C:\SGGS_Work\wordsync (<tools>);
//   4. align the BaniDB lines with the kirtan line method (kirtan-lines.cjs, which allows the rahao read again) and grade;
//   5. write ONLY the line timings file DATA_DIR/hukamnama/timings/<date>.json (kirtan format, id "hukamnama-<date>");
//   6. delete the audio and the model output, and log to <work>\daily-hukamnama.log.
// Nothing is uploaded. The server gives the app the timings only when graded A or B and deployable yes. A date that
// already has a timings file is skipped (Task Scheduler repeats the task every 30 minutes until 08:15); --force redoes it.
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');

const ROOT = path.join(__dirname, '..', '..');
const H = require(path.join(ROOT, 'backend', 'dailyhukamnama.js'));
const V = require(path.join(ROOT, 'backend', 'kirtanlines.js'));
const DEFAULTS = {
  dataDir: process.env.DATA_DIR || 'C:/Users/Welcome/sangat-saathi-work/data/backend',
  work: process.env.HUKAMNAMA_WORK || 'D:/Claude/hukamnama',
  tools: process.env.KIRTAN_WORK || 'C:/SGGS_Work/wordsync',
};
// The aligner: the copy next to emis.cjs in the wordsync folder (what the kirtan batch uses), else the repo's own.
function loadAligner(tools) {
  for (const p of [path.join(tools, 'kirtan-lines.cjs'), path.join(ROOT, 'scripts', 'kirtan-sync', 'kirtan-lines.cjs')]) {
    if (fs.existsSync(p)) return require(p);
  }
  throw new Error('kirtan-lines.cjs not found');
}
const MAX_AUDIO_BYTES = 200 * 2 ** 20;
const UA = { 'User-Agent': 'SangatSaathi-daily-hukamnama-sync/1.0' };

// ---------- grade ----------
// A reading goes through the shabad in order (the rahao may be read again), so the measures differ from kirtan's:
// found = share of the shabad's lines found, inOrder = share of steps that go forward or repeat the rahao, cover = share
// of the voiced audio inside a found line (low when the recording also has an ardas or announcement), avgConf as in kirtan.
// First values: check the first days by ear (the log lists three moments to listen at) and adjust.
const READ_GRADE = {
  A: { conf: -0.8, found: 0.85, inOrder: 0.8, cover: 0.4 },
  B: { conf: -1.1, found: 0.6, inOrder: 0.6, cover: 0.25 },
};
function gradeReading(m) {
  const ok = (g) => m.avgConf >= g.conf && m.found >= g.found && m.inOrder >= g.inOrder && m.cover >= g.cover;
  return ok(READ_GRADE.A) ? 'A' : ok(READ_GRADE.B) ? 'B' : 'C';
}

// lines: [{ id, shabad, ang, line, gur }] in BaniDB order; E: { emis, T, V, duration }. Pure: returns the timings file
// (kirtan format) and the measures. Never throws on weak audio: that is grade C.
function alignReading({ date, lines, E, K }) {
  const id = H.TIMINGS_ID(date);
  const units = K.structure(lines);
  const kept = units.length ? K.keep(K.decode(units, E).occ) : [];
  const found = units.length ? new Set(kept.map((o) => o.unit)).size / units.length : 0;
  let forward = 0;
  for (let i = 1; i < kept.length; i++) if (kept[i].unit >= kept[i - 1].unit || units[kept[i].unit].rahao) forward++;
  const metrics = {
    avgConf: +K.avgConf(kept).toFixed(3), found: +found.toFixed(3), inOrder: kept.length > 1 ? +(forward / (kept.length - 1)).toFixed(3) : kept.length ? 1 : 0,
    cover: kept.length ? +K.coverage(kept, K.voiced(E)).toFixed(3) : 0, occurrences: kept.length, lines: units.length,
  };
  let grade = kept.length ? gradeReading(metrics) : 'C';
  const ang = lines.find((l) => Number.isInteger(l.ang))?.ang;
  const shabads = [...new Set(lines.map((l) => l.shabad).filter(Number.isInteger))];
  const name = `Hukamnama ${date}${ang ? `, Ang ${ang}` : ''}`;
  const method = `daily hukamnama: line-graph Viterbi over the day's BaniDB lines (reading order, rahao may repeat); mms-300m CTC; threshold ${K.DEFAULTS.minConf}; graded found ${metrics.found}, in order ${metrics.inOrder}, cover ${metrics.cover}`;
  if (!kept.length) return { file: null, grade: 'C', metrics, reason: 'no line was found in the audio' };
  const file = K.buildFile({ id, name, source: shabads.map((s) => `BaniDB shabad ${s}`).join(', ') || 'BaniDB', method, duration: E.duration, kept, lines, grade, deployable: false, metrics });
  let refused = '';
  try { V.checkKirtanLines(file, id); } catch (e) { refused = e.message; grade = 'C'; file.grade = 'C'; }
  file.deployable = (grade === 'A' || grade === 'B') && !refused ? 'yes' : 'no';
  const lineNo = new Map(units.map((u, i) => [u.id, i + 1]));
  const listenAt = kept.length ? [0.15, 0.5, 0.85].map((f) => kept[Math.floor(kept.length * f)]).map((o) => `${o.start.toFixed(1)} s line ${lineNo.get(o.id)}`) : [];
  return { file, grade, metrics, refused, listenAt };
}

// ---------- the day's record ----------
const recordOk = (r, date) => r && r.date === date && Array.isArray(r.lines) && r.lines.length && r.audio && r.audio.hukamnama;
async function findRecord({ date, dataDir, api, fetchImpl, now }) {
  try { const r = JSON.parse(fs.readFileSync(path.join(dataDir, 'hukamnama', date + '.json'), 'utf8')); if (recordOk(r, date)) return { record: r, from: 'the server data folder' }; } catch { /* not there */ }
  if (api) {
    try {
      const res = await fetchImpl(`${api.replace(/\/$/, '')}/api/hukamnama/${date}`, { headers: { ...UA, Accept: 'application/json' }, signal: AbortSignal.timeout(20000) });
      if (res.ok) { const r = await res.json(); if (recordOk(r, date)) return { record: r, from: api }; }
    } catch { /* fall through */ }
  }
  if (date !== H.istDate(now())) throw new Error(`no saved record with an audio link for ${date} (the SGPC page shows only today's)`);
  const page = await fetchImpl(H.SGPC_PAGE, { headers: { ...UA, 'User-Agent': H.USER_AGENT, Accept: 'text/html' }, signal: AbortSignal.timeout(20000) });
  if (!page.ok) throw new Error(`the SGPC page answered HTTP ${page.status}`);
  const p = H.parseSgpcPage(await page.text());
  if (p.date !== date || !p.audio.hukamnama) throw new Error(`the SGPC page has no Hukamnama Audio for ${date} yet (${p.date ? 'it shows ' + p.date : p.problems.join('; ')})`);
  const [y, m, d] = date.split('-');
  const b = await fetchImpl(`${H.BANIDB}/hukamnamas/${y}/${m}/${d}`, { headers: { ...UA, Accept: 'application/json' }, signal: AbortSignal.timeout(20000) });
  if (!b.ok) throw new Error(`BaniDB answered HTTP ${b.status}`);
  const t = H.fromBaniDB(await b.json());
  if (t.date !== date || !t.lines.length) throw new Error(`BaniDB has no Hukamnama for ${date}`);
  return { record: { date, ang: t.ang, lines: t.lines, audio: p.audio }, from: 'the SGPC page and BaniDB (asked here)' };
}

// ---------- download, model ----------
async function download(url, file, fetchImpl) {
  if (!H.audioHostOk(url)) throw new Error(`not downloading ${url}: only https links on sgpc.net`);
  const part = file + '.part';
  const r = await fetchImpl(url, { headers: UA, signal: AbortSignal.timeout(10 * 60 * 1000) });
  if (!r.ok) throw new Error(`audio download: HTTP ${r.status}`);
  const ws = fs.createWriteStream(part);
  let n = 0;
  try {
    for await (const chunk of r.body) {
      n += chunk.length;
      if (n > MAX_AUDIO_BYTES) throw new Error('audio larger than 200 MB; stopped');
      if (!ws.write(chunk)) await new Promise((x) => ws.once('drain', x));
    }
    await new Promise((x, y) => ws.end((e) => (e ? y(e) : x())));
  } catch (e) { ws.destroy(); fs.rmSync(part, { force: true }); throw e; }
  fs.renameSync(part, file);
  return n;
}
function runEmis(tools, dir, assets) {
  return new Promise((res, rej) => {
    const p = spawn(process.execPath, [path.join(tools, 'emis.cjs'), dir], { cwd: tools, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, SGGS_ASSETS: assets } });
    let err = ''; p.stderr.on('data', (d) => { err = (err + d).slice(-2000); }); p.stdout.on('data', () => {});
    p.on('error', rej); p.on('close', (c) => (c ? rej(new Error(`emis.cjs exited ${c}: ${err.trim().split('\n').pop() || ''}`)) : res()));
  });
}
function loadEmis(dir) {
  const info = JSON.parse(fs.readFileSync(path.join(dir, 'emis.json'), 'utf8'));
  const b = fs.readFileSync(path.join(dir, 'emis.f32'));
  return { emis: new Float32Array(b.buffer, b.byteOffset, b.byteLength / 4), T: info.frames, V: info.V, duration: info.duration };
}
const defaultAssets = () => (fs.existsSync('C:/SGGS_Shared/model_int8.onnx') ? 'C:/SGGS_Shared' : 'D:/Claude/SGGS_Shared');

// ---------- one run ----------
// deps (tests): fetchImpl, now, emis(tools, dir, assets) -> writes emis.json + emis.f32, K (the aligner).
async function run(opts = {}, deps = {}) {
  const o = { ...DEFAULTS, ...opts };
  const fetchImpl = deps.fetchImpl || ((...a) => fetch(...a)), now = deps.now || (() => new Date());
  const date = o.date || H.istDate(now());
  if (!H.isDate(date)) throw new Error('--date must look like 2026-11-25');
  fs.mkdirSync(o.work, { recursive: true });
  const logFile = path.join(o.work, 'daily-hukamnama.log');
  const log = (s) => { const l = `${now().toISOString().replace('T', ' ').slice(0, 19)} ${date} ${s}`; fs.appendFileSync(logFile, l + '\n'); if (!o.quiet) console.log(l); };
  const outDir = path.join(o.dataDir, 'hukamnama', 'timings'), out = path.join(outDir, date + '.json');
  if (fs.existsSync(out) && !o.force) { log('skipped: timings already written (use -Force to redo)'); return { skipped: true, out }; }
  const dir = path.join(o.work, date), audio = path.join(dir, 'audio.mp3');
  try {
    const { record, from } = await findRecord({ date, dataDir: o.dataDir, api: o.api, fetchImpl, now });
    log(`record from ${from}: Ang ${record.ang}, ${record.lines.length} lines, audio ${record.audio.hukamnama}`);
    fs.mkdirSync(dir, { recursive: true });
    const bytes = await download(record.audio.hukamnama, audio, fetchImpl);
    log(`downloaded ${(bytes / 2 ** 20).toFixed(1)} MB to ${audio}`);
    await (deps.emis || runEmis)(o.tools, dir, o.assets || process.env.SGGS_ASSETS || defaultAssets());
    const E = loadEmis(dir);
    const lines = record.lines.map((l) => ({ id: l.id, shabad: l.shabad, ang: l.ang, line: l.line, gur: l.gurmukhi }));
    const r = alignReading({ date, lines, E, K: deps.K || loadAligner(o.tools) });
    log(`aligned ${E.duration.toFixed(0)} s: grade ${r.grade}, ${r.metrics.occurrences} line readings, found ${(r.metrics.found * 100).toFixed(0)}% of ${r.metrics.lines} lines, in order ${(r.metrics.inOrder * 100).toFixed(0)}%, cover ${(r.metrics.cover * 100).toFixed(0)}%, avg conf ${r.metrics.avgConf}${r.refused ? `, file refused: ${r.refused}` : ''}${r.reason ? `, ${r.reason}` : ''}`);
    if (r.listenAt && r.listenAt.length) log(`listen at (on the SGPC player) to check: ${r.listenAt.join('; ')}`);
    if (!r.file) return { grade: 'C', written: false };
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(out + '.tmp', JSON.stringify(r.file));
    fs.renameSync(out + '.tmp', out);
    log(`wrote ${out} (grade ${r.grade}, deployable ${r.file.deployable}${r.file.deployable === 'yes' ? ': the app lights the lines' : ': the app uses Follow along'})`);
    return { grade: r.grade, written: true, out, deployable: r.file.deployable };
  } catch (e) {
    log('FAILED: ' + (e.message || e));
    throw e;
  } finally {
    // The audio and the model output are never kept.
    const had = fs.existsSync(dir);
    fs.rmSync(dir, { recursive: true, force: true });
    if (had) log(fs.existsSync(dir) ? `could not delete ${dir}: delete it by hand` : 'audio and model output deleted');
  }
}

module.exports = { READ_GRADE, gradeReading, alignReading, findRecord, download, loadEmis, run, DEFAULTS };

if (require.main === module) {
  const argv = process.argv.slice(2);
  const opt = (k) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : undefined; };
  run({ date: opt('--date'), dataDir: opt('--data-dir') || DEFAULTS.dataDir, work: opt('--work') || DEFAULTS.work, tools: opt('--tools') || DEFAULTS.tools,
    api: opt('--api'), assets: opt('--assets'), force: argv.includes('--force') })
    .then((r) => process.exit(r.skipped || r.written ? 0 : 3))
    .catch(() => process.exit(1));
}
