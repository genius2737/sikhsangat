#!/usr/bin/env node
// Every audio entry: does it load and play? (brief 4; owner request C-2, 30 Nov 2026)
//
//   node scripts/audio-audit/audit.cjs --data <DATA_DIR> --out <folder on G:> [--loudness-state <state.json>] [--only radio,vyakhya,hukamnama,pages]
//
// Read-only on --data. Nothing is downloaded or kept: audio is decoded by ffmpeg straight from the source's own link
// and thrown away (-f null); pages are checked by their status line and headers only (backend/linkcheck.js).
//   - Library (approved tracks, played in the app): taken from the even-volume run's state.json, which streamed and
//     decoded every approved track whole (scripts/loudness). Not streamed again here.
//   - Radio rows with an official stream (played in the app's player bar): 15 s decoded. Rows without one open the
//     station's page: page check.
//   - Vyakhya audio (Path with vyakhya): first 20 s decoded, and the length the server reports.
//   - Daily Hukamnama audio (SGPC), every day kept in DATA_DIR/hukamnama: first 20 s decoded.
//   - Every official page link the app opens (Kirtan, Katha, Dhadi, Paath, Speeches, Videos, History, Paath audio,
//     Listen kirtan): page check.
// Resumable: results.json in --out is read first, and only items without a result (or with --retry-failed, failed
// ones) are checked again. Each item gets at most 3 tries, 4 at a time. Stop with Ctrl+C; run again to continue.
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { checkLink } = require('../../backend/linkcheck');

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const DATA = arg('--data');
const OUT = arg('--out');
const STATE = arg('--loudness-state');
const ONLY = (arg('--only', '') || '').split(',').filter(Boolean);
const RETRY_FAILED = process.argv.includes('--retry-failed');
if (!DATA || !OUT) { console.error('usage: audit.cjs --data <DATA_DIR> --out <folder> [--loudness-state state.json]'); process.exit(2); }
fs.mkdirSync(OUT, { recursive: true });
const RESULTS = path.join(OUT, 'results.json');
// The PowerShell workflow writes its files with a byte-order mark.
const read = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); } catch { return d; } };
const rows = (f) => { const j = read(path.join(DATA, f), []); return Array.isArray(j) ? j : (j.items || j.tracks || []); };
const results = read(RESULTS, {});
const save = () => { fs.writeFileSync(RESULTS + '.tmp', JSON.stringify(results, null, 1)); fs.renameSync(RESULTS + '.tmp', RESULTS); };
const log = (s) => { const line = `${new Date().toISOString()} ${s}`; console.log(line); fs.appendFileSync(path.join(OUT, 'audit.log'), line + '\n'); };

// Decode the first `secs` seconds; ok when ffmpeg reaches at least min(secs, length) - 1 s of audio.
function decode(url, secs) {
  return new Promise((resolve) => {
    const p = spawn('ffmpeg', ['-hide_banner', '-nostdin', '-rw_timeout', '20000000', '-t', String(secs), '-i', url, '-vn', '-f', 'null', '-'], { stdio: ['ignore', 'ignore', 'pipe'] });
    let err = '';
    const timer = setTimeout(() => p.kill('SIGKILL'), (secs + 60) * 1000);
    p.stderr.on('data', (d) => { err += d; if (err.length > 200000) err = err.slice(-100000); });
    p.on('close', (code) => {
      clearTimeout(timer);
      const times = [...err.matchAll(/time=(\d+):(\d+):([\d.]+)/g)].map((m) => +m[1] * 3600 + +m[2] * 60 + +m[3]);
      const got = times.length ? times[times.length - 1] : 0;
      const dm = /Duration: (\d+):(\d+):([\d.]+)/.exec(err);
      const length = dm ? +dm[1] * 3600 + +dm[2] * 60 + +dm[3] : null;
      // A clip under 5 s (a "file removed" placeholder) is not a recording (C-2 review).
      const need = Math.max(5, Math.min(secs, length || secs) - 1);
      const why = (err.split('\n').reverse().find((l) => /error|Error|failed|404|403|Invalid|refused|timed out/.test(l)) || '').trim().slice(0, 200);
      resolve(code === 0 && got >= need ? { ok: true, decoded: +got.toFixed(1), length } : { ok: false, decoded: +got.toFixed(1), length, error: why || `ffmpeg exit ${code}` });
    });
  });
}
async function page(url) {
  const r = await checkLink(url);
  return r.ok ? { ok: true, status: r.status, type: r.type || '', final: r.final !== url ? r.final : undefined } : { ok: false, status: r.status || 0, error: r.error || `HTTP ${r.status}` };
}

// ---- the items ----
const items = [];
const add = (group, id, label, url, how, secs) => { if (url) items.push({ key: `${group}:${id}`, group, label, url, how, secs }); };
const want = (g) => !ONLY.length || ONLY.includes(g);
if (want('radio')) for (const r of rows('radio.json')) {
  if (r.status === 'needs review') continue; // kept out of the app
  if (r.stream) add('radio-stream', r.id, `${r.name} (${r.status})`, r.stream, 'decode', 15);
  add('radio-page', r.id, `${r.name} (${r.status})`, r.url, 'page');
}
// Only a direct audio file plays in the app (isDirectAudio in backend/vyakhya.js and src/vyakhya/logic.ts); any other
// address (a SikhNet playlist page, a text page) opens as a page. {ang} / {ang4} rows are checked with Ang 1.
const isDirectAudio = (url) => /^https:\/\/[^\s]+\.(mp3|m4a|aac|ogg|opus|wav)(\?[^\s]*)?$/i.test(String(url || ''));
if (want('vyakhya')) for (const v of rows('vyakhya.json')) {
  if (v.status === 'hidden') continue;
  if (v.kind === 'audio' && isDirectAudio(v.url)) add('vyakhya', v.id, `${v.title}, ${v.speaker} (${v.status})`, v.url, 'decode', 20);
  else add('vyakhya-page', v.id, `${v.title} (${v.status})`, String(v.url || '').replaceAll('{ang4}', '0001').replaceAll('{ang}', '1'), 'page');
}
if (want('hukamnama')) {
  const dir = path.join(DATA, 'hukamnama');
  for (const f of (fs.existsSync(dir) ? fs.readdirSync(dir) : []).filter((x) => x.endsWith('.json')).sort()) {
    const h = read(path.join(dir, f), {});
    for (const k of ['hukamnama', 'katha']) add('hukamnama', `${f.slice(0, 10)}-${k}`, `${f.slice(0, 10)} ${k}`, h.audio && h.audio[k], 'decode', 20);
  }
}
if (want('pages')) {
  for (const list of ['kirtan', 'bani_audio', 'granth_audio', 'kirtan_links', 'katha_links', 'dhadi_links', 'paath_links', 'speeches_links', 'videos_links', 'history_links', 'meditative_links']) {
    for (const r of rows(`${list}.json`)) {
      if (r.status === 'hidden' || r.status === 'needs review') continue;
      // Paath audio and Granth audio rows reach the app only with permission approved (publicView in backend/paathaudio.js and
      // backend/granthaudio.js; C-2 review).
      if ((list === 'bani_audio' || list === 'granth_audio') && r.permission !== 'approved') continue;
      add(`page:${list}`, r.id, r.title || r.name || r.id, r.url, 'page');
    }
  }
}

async function run() {
  // Checked again when the address changed since (C-2 review), and results for rows no longer listed are dropped.
  const keys = new Set(items.map((it) => it.key));
  if (!ONLY.length) for (const k of Object.keys(results)) if (!keys.has(k)) delete results[k];
  const todo = items.filter((it) => !results[it.key] || results[it.key].url !== it.url || (RETRY_FAILED && !results[it.key].ok));
  log(`${items.length} items, ${todo.length} to check (${items.length - todo.length} already done)`);
  let stop = false;
  process.on('SIGINT', () => { stop = true; log('stopping after the items in progress'); });
  let next = 0, done = 0;
  const worker = async () => {
    while (!stop && next < todo.length) {
      const it = todo[next++];
      let r;
      for (let attempt = 1; attempt <= 3; attempt++) {
        try { r = it.how === 'decode' ? await decode(it.url, it.secs) : await page(it.url); } catch (e) { r = { ok: false, error: String(e.message || e).slice(0, 200) }; }
        r.attempts = attempt;
        if (r.ok || /404|410|not found/i.test(r.error || '') || r.status === 404) break;
        await new Promise((ok) => setTimeout(ok, 2000 * attempt));
      }
      results[it.key] = { group: it.group, label: it.label, url: it.url, checkedAt: new Date().toISOString(), ...r };
      done++;
      if (!r.ok) log(`FAIL ${it.key}: ${r.error || r.status}`);
      if (done % 20 === 0) { save(); log(`${done} of ${todo.length}`); }
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
  save();
  report();
}

function report() {
  const L = [];
  L.push('# Audio and link audit', '', `Written ${new Date().toISOString()}. Data: a read of \`${DATA}\`. Nothing downloaded or kept.`, '');
  // Library, from the even-volume run.
  if (STATE && fs.existsSync(STATE)) {
    const st = read(STATE, {}); const it = st.items || st;
    const lib = rows('library.json');
    const by = new Map(lib.map((t) => [t.id, t]));
    const heads = {};
    const fails = [];
    for (const t of lib) {
      const h = heads[t.heading] = heads[t.heading] || { all: 0, approved: 0, played: 0, failed: 0, notChecked: 0 };
      h.all++;
      if (!t.approved) continue;
      h.approved++;
      const s = it[`loud:${t.id}`];
      if (s && s.status === 'done') h.played++;
      else if (s && s.status === 'failed') { h.failed++; fails.push({ t, e: s.lastError }); }
      else h.notChecked++;
    }
    L.push('## Library (played in the app)', '', 'Every approved track was streamed and decoded from start to end by the even-volume run (29 Nov 2026, 17:51 to 22:37); a track that ended early counts as failed.', '');
    L.push('| Heading | Tracks | Approved (shown) | Decoded whole | Failed | Not checked |', '| --- | --- | --- | --- | --- | --- |');
    const tot = { all: 0, approved: 0, played: 0, failed: 0, notChecked: 0 };
    for (const [k, h] of Object.entries(heads)) { L.push(`| ${k} | ${h.all} | ${h.approved} | ${h.played} | ${h.failed} | ${h.notChecked} |`); for (const x in tot) tot[x] += h[x]; }
    L.push(`| **All** | **${tot.all}** | **${tot.approved}** | **${tot.played}** | **${tot.failed}** | **${tot.notChecked}** |`, '');
    if (fails.length) {
      L.push('Failed Library tracks:', '');
      for (const f of fails) L.push(`- \`${f.t.id}\` ${f.t.heading} / ${f.t.artist} / ${f.t.title}: ${String(f.e || '').replace(/https?:\S+/g, '<link>').slice(0, 120)}`);
      L.push('');
    }
    void by;
  }
  const groups = {};
  for (const it of items) { const r = results[it.key]; const g = groups[it.group] = groups[it.group] || { n: 0, ok: 0, fail: [], pending: 0 }; g.n++; if (!r) g.pending++; else if (r.ok) g.ok++; else g.fail.push(r); }
  L.push('## Radio, Vyakhya, Hukamnama audio and official pages', '', '| Group | How checked | Items | OK | Failed | Not checked yet |', '| --- | --- | --- | --- | --- | --- |');
  const HOW = { 'radio-stream': '15 s decoded', vyakhya: 'first 20 s decoded', hukamnama: 'first 20 s decoded', 'radio-page': 'page status', 'vyakhya-page': 'page status' };
  for (const [g, x] of Object.entries(groups)) L.push(`| ${g} | ${HOW[g] || 'page status (headers only)'} | ${x.n} | ${x.ok} | ${x.fail.length} | ${x.pending} |`);
  L.push('');
  for (const [g, x] of Object.entries(groups)) {
    if (!x.fail.length) continue;
    L.push(`### Failed: ${g} (${x.fail.length})`, '');
    for (const r of x.fail) L.push(`- ${r.label}: ${r.error || `HTTP ${r.status}`} (${r.url})`);
    L.push('');
  }
  fs.writeFileSync(path.join(OUT, 'report.md'), L.join('\n'));
  log(`report written: ${path.join(OUT, 'report.md')}`);
}

if (process.argv.includes('--report')) report(); else run().catch((e) => { log(`error: ${e.stack || e}`); process.exit(1); });
