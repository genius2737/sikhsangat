// usage: node run-kirtan-batch.cjs [--max N] [--threads N] [--only id,id] [--sample] [--keep-all]
// Line timings for every Kirtan and Shabads track in kirtan/catalog.csv (made or refreshed at each start):
// download the audio into kirtan/<id>/audio.mp3, model log-probs (the paath toolkit's emis.cjs), then find the shabad,
// align its lines and grade (kirtan-sync.cjs analyse) into kirtan/<id>/lines.json and report.txt.
// --sample runs the ids in kirtan/sample.json first and only those.
// Resumable: a track with kirtan/<id>/status.json status "done" is skipped and a finished step is not redone.
// Stop: the file kirtan/STOP (stop-kirtan-batch.ps1); the current track finishes first. One copy at a time
// (kirtan/batch.lock). Keeps Windows awake while it runs. Log: kirtan/batch.log, the same line format as the paath batch.
// Nothing is copied to the app here: deploy-kirtan.ps1 does that, for grade A or B and deployable yes only.
// Audio stays in this folder (never in git, never uploaded); it is deleted after an A or B grade unless the track is
// among the first 30 finished, listed in kirtan/keep-audio.txt, or --keep-all is given. C tracks keep their audio.
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const S = require('./kirtan-sync.cjs');

const WORK = S.WORK, DIR = S.KDIR;
const LOCK = path.join(DIR, 'batch.lock'), STOP = path.join(DIR, 'STOP'), LOG = path.join(DIR, 'batch.log'), CURRENT = path.join(DIR, 'current.json');
const KEEP_FIRST = 30, MAX_ATTEMPTS = 3, MIN_FREE_GB = 3;

const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const MAX = +opt('--max', 0) || Infinity, THREADS = String(+opt('--threads', process.env.THREADS || 2) || 2);
const SAMPLE = argv.includes('--sample');
let ONLY = opt('--only', '') ? opt('--only').split(',').map((s) => s.trim()) : null;
if (SAMPLE) ONLY = JSON.parse(fs.readFileSync(path.join(DIR, 'sample.json'), 'utf8')).map((t) => t.id);
const KEEP_ALL = argv.includes('--keep-all');

const log = (...a) => { const l = `${new Date().toISOString().replace('T', ' ').slice(0, 19)} ${a.join(' ')}`; fs.appendFileSync(LOG, l + '\n'); console.log(l); };
const statusFile = (id) => path.join(DIR, id, 'status.json');
const readStatus = (id) => { try { return JSON.parse(fs.readFileSync(statusFile(id), 'utf8')); } catch (e) { return {}; } };
const saveStatus = (id, s) => { fs.mkdirSync(path.join(DIR, id), { recursive: true }); fs.writeFileSync(statusFile(id), JSON.stringify(s, null, 1)); };
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };

function lock() {
  for (let k = 0; k < 2; k++) {
    try { fs.writeFileSync(LOCK, JSON.stringify({ pid: process.pid, started: new Date().toISOString() }), { flag: 'wx' }); return true; }
    catch (e) {
      let old = {}; try { old = JSON.parse(fs.readFileSync(LOCK, 'utf8')); } catch (x) { /* half-written */ }
      if (old.pid && alive(old.pid)) { console.error(`already running (pid ${old.pid}, since ${old.started}); not starting a second copy`); return false; }
      fs.rmSync(LOCK, { force: true }); // stale lock from a run that was killed
    }
  }
  return false;
}
function unlock() {
  try { if (JSON.parse(fs.readFileSync(LOCK, 'utf8')).pid === process.pid) fs.rmSync(LOCK); } catch (e) { /* gone */ }
  fs.rmSync(CURRENT, { force: true });
}

let child = null;
function run(args, logFile) {
  return new Promise((res, rej) => {
    const out = fs.openSync(logFile, 'a');
    fs.writeSync(out, `\n--- ${new Date().toISOString()} node ${args.join(' ')}\n`);
    child = spawn(process.execPath, args, { cwd: WORK, windowsHide: true, stdio: ['ignore', out, out],
      env: { ...process.env, THREADS, SGGS_ASSETS: process.env.SGGS_ASSETS || 'C:\\SGGS_Shared' } });
    child.on('error', (e) => { fs.closeSync(out); child = null; rej(e); });
    child.on('close', (code) => { fs.closeSync(out); child = null; code ? rej(new Error(`node ${args[0]} exited ${code} (see ${path.basename(logFile)})`)) : res(); });
  });
}
function probe(file) {
  return new Promise((res) => {
    const p = spawn('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], { windowsHide: true });
    let o = ''; p.stdout.on('data', (d) => { o += d; }); p.on('error', () => res(0)); p.on('close', () => res(+o.trim() || 0));
  });
}
let awake = null;
function keepAwake() {
  const ps = path.join(WORK, 'keepawake.ps1');
  if (!fs.existsSync(ps)) return log('keepawake.ps1 not found; Windows may sleep during the batch');
  awake = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', ps, '-ParentPid', String(process.pid)], { windowsHide: true, stdio: 'ignore' });
  awake.on('error', (e) => log('keep-awake helper failed to start:', e.message));
}

async function download(row, dir) {
  const f = path.join(dir, 'audio.mp3'), part = f + '.part';
  for (let k = 1; k <= 3; k++) {
    try {
      const r = await fetch(row.AudioUrl, { headers: { 'User-Agent': 'SangatSaathi-kirtan-sync/1.0' } });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const ws = fs.createWriteStream(part);
      for await (const chunk of r.body) if (!ws.write(chunk)) await new Promise((x) => ws.once('drain', x));
      await new Promise((x, y) => ws.end((e) => (e ? y(e) : x())));
      const d = await probe(part);
      if (!(d > 5)) throw new Error('downloaded file is not readable audio');
      fs.renameSync(part, f);
      return d;
    } catch (e) {
      fs.rmSync(part, { force: true });
      log(`  download try ${k} failed: ${e.message}`);
      if (k === 3) throw e;
      await new Promise((x) => setTimeout(x, 15000 * k));
    }
  }
}
const keepList = () => { try { return fs.readFileSync(path.join(DIR, 'keep-audio.txt'), 'utf8').split(/\r?\n/).map((s) => s.trim()).filter(Boolean); } catch (e) { return []; } };

async function processTrack(row, finishedBefore) {
  const id = row.id, dir = path.join(DIR, id);
  fs.mkdirSync(dir, { recursive: true });
  const st = readStatus(id);
  st.attempts = (st.attempts || 0) + 1; st.status = 'running'; delete st.error;
  st.steps = st.steps || {}; st.started = Date.now();
  saveStatus(id, st);
  const step = (name) => { fs.writeFileSync(CURRENT, JSON.stringify({ id, title: row.Title, artist: row.Artist, step: name, duration_s: +row.duration_s || st.audio_s || 0, started: st.started })); log(`  ${id} ${name}`); };
  const audio = path.join(dir, 'audio.mp3'), emis = path.join(dir, 'emis.json');

  if (!fs.existsSync(audio) && !fs.existsSync(emis)) {
    const free = fs.statfsSync(DIR); const gb = (free.bavail * free.bsize) / 2 ** 30;
    if (gb < MIN_FREE_GB) throw Object.assign(new Error(`only ${gb.toFixed(1)} GB free on the disk; stopping`), { fatal: true });
    step('download'); const t = Date.now();
    st.audio_s = await download(row, dir);
    st.downloaded = true; st.steps.download_s = (Date.now() - t) / 1000; saveStatus(id, st);
  }
  if (!fs.existsSync(emis)) {
    step('model (emis)'); const t = Date.now();
    await run(['emis.cjs', dir], path.join(dir, 'emis.log'));
    st.steps.emis_s = (Date.now() - t) / 1000; saveStatus(id, st);
  }
  step('align'); const t = Date.now();
  const r = await S.analyse(id, { title: row.Title, artist: row.Artist, album: row.Album });
  st.steps.align_s = (Date.now() - t) / 1000;
  const cat = { status: 'done', grade: r.grade, avg_conf: r.avg_conf, cover: r.cover, shabad: r.shabad, found_by: r.found_by, occurrences: r.occurrences,
    deployable: r.deployable, duration_s: r.duration_s, finished_at: new Date().toISOString().slice(0, 16).replace('T', ' ') };
  Object.assign(st, { status: 'done', grade: r.grade, catalog: cat, duration_s: r.duration_s, seconds: (Date.now() - st.started) / 1000 });
  const keep = keepList();
  const keepAudio = KEEP_ALL || r.grade === 'C' || finishedBefore < KEEP_FIRST || keep.includes('all') || keep.includes(id);
  if (!keepAudio && fs.existsSync(audio)) { fs.rmSync(audio); st.audio_deleted = true; }
  st.kept_audio = fs.existsSync(audio);
  saveStatus(id, st);
  log(`  ${id} done: grade ${r.grade}, avg ${r.avg_conf}, ${(r.cover * 100).toFixed(1)}% of singing on a line, ${r.occurrences} line occurrences, shabad ${r.shabad || '-'} (found by ${r.found_by || '-'}), deployable ${r.deployable}, audio ${st.kept_audio ? 'kept' : st.audio_deleted ? 'deleted' : 'not here'} (${st.seconds.toFixed(0)} s)`);
}

function syncCatalog() {
  const rows = S.readCatalog();
  for (const r of rows) {
    const s = readStatus(r.id);
    if (s.catalog) Object.assign(r, s.catalog);
    else if (s.status === 'failed') r.status = `failed (${s.attempts}x): ${String(s.error).slice(0, 120)}`;
    else if (s.status === 'running') r.status = 'running';
  }
  if (!S.writeCatalog(rows)) log('  catalog.csv is open in another program; it will be updated after the next track');
  return rows;
}

(async () => {
  fs.mkdirSync(DIR, { recursive: true });
  if (!lock()) process.exit(2);
  process.on('exit', () => { unlock(); if (awake) try { awake.kill(); } catch (e) { /* gone */ } });
  for (const sig of ['SIGINT', 'SIGTERM', 'SIGBREAK']) process.on(sig, () => { log(`stopped by ${sig}`); if (child) try { child.kill(); } catch (e) { /* gone */ } process.exit(1); });
  fs.rmSync(STOP, { force: true }); // a new start means run
  keepAwake();
  S.makeCatalog(); // refreshed from the library at each start; earlier results are kept
  S.loadIndex();
  const rows = syncCatalog();
  const order = ONLY ? new Map(ONLY.map((id, i) => [id, i])) : null;
  const todo = rows.filter((r) => r.type === 'kirtan' && (order ? order.has(r.id) : true))
    .filter((r) => { const s = readStatus(r.id); return s.status !== 'done' && !(s.status === 'failed' && s.attempts >= MAX_ATTEMPTS && !ONLY); })
    .sort((a, b) => (order ? order.get(a.id) - order.get(b.id) : 0));
  const finished = () => rows.filter((r) => readStatus(r.id).status === 'done').length;
  log(`start pid ${process.pid}: ${todo.length} kirtan tracks to do${MAX < Infinity ? `, at most ${MAX} this run` : ''}${SAMPLE ? ' (sample)' : ''}, threads ${THREADS}; ${finished()} already done`);
  let n = 0;
  for (const row of todo) {
    if (n >= MAX) { log(`reached --max ${MAX}`); break; }
    if (fs.existsSync(STOP)) { log('STOP file found: stopping before the next track'); break; }
    log(`[${n + 1}/${Math.min(todo.length, MAX)}] ${row.id} ${row.Artist} | ${row.Album} | ${row.Title}`);
    try { await processTrack(row, finished()); }
    catch (e) {
      const st = readStatus(row.id); st.status = 'failed'; st.error = e.message; saveStatus(row.id, st);
      log(`  ${row.id} FAILED (attempt ${st.attempts}): ${e.message}`);
      if (e.fatal) { syncCatalog(); break; }
    }
    n++;
    syncCatalog();
  }
  const left = S.readCatalog().filter((r) => r.type === 'kirtan' && readStatus(r.id).status !== 'done').length;
  log(`end: ${n} tracks this run, ${finished()} done, ${left} kirtan tracks not done`);
  process.exit(0);
})().catch((e) => { log('runner error:', e.stack || e.message); process.exit(1); });
