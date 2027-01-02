// Kirtan line timings for Library tracks (heading "Kirtan and Shabads"). Runs only on the owner's PC, in
// C:\SGGS_Work\wordsync (KIRTAN_WORK), next to the paath toolkit; audio never leaves that folder.
//   node kirtan-sync.cjs index                build our own SGGS line index from BaniDB (kirtan/sggs-lines.json, once)
//   node kirtan-sync.cjs catalog              kirtan/catalog.csv: every approved Kirtan and Shabads track
//   node kirtan-sync.cjs track <id>           find the shabad, align its lines, grade, write kirtan/<id>/lines.json
// The model log-probs (kirtan/<id>/emis.f32 + emis.json) come from the paath toolkit's emis.cjs; run-kirtan-batch.cjs
// does download, model and this step for every track. Text only from BaniDB, unchanged.
const fs = require('fs'), path = require('path');
const K = require('./kirtan-lines.cjs');
const V = (() => { for (const p of ['./kirtanlines.js', '../../backend/kirtanlines.js']) { try { return require(p); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; } } throw new Error('kirtanlines.js not found'); })();

const API = 'https://api.banidb.com/v2';
const WORK = process.env.KIRTAN_WORK || 'C:/SGGS_Work/wordsync';
const KDIR = path.join(WORK, 'kirtan');
const INDEX = path.join(KDIR, 'sggs-lines.json');
const DATA_DIR = process.env.DATA_DIR || 'C:/Users/Welcome/sangat-saathi-work/data/backend';
const LAST_ANG = 1430;
const UA = { 'User-Agent': 'kirtan-sync/1.0', Accept: 'application/json' };

const readJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
// KIRTAN_HTTP_CACHE (a folder): every BaniDB answer is kept there, so the same title is never asked twice (the
// remaining-kirtan run, scripts/timing/kirtan_remaining.py). Unset: as before, no cache.
const HTTP_CACHE = process.env.KIRTAN_HTTP_CACHE || '';
async function get(url, tries = 3) {
  const cached = HTTP_CACHE ? path.join(HTTP_CACHE, require('crypto').createHash('sha1').update(url).digest('hex') + '.json') : '';
  if (cached && fs.existsSync(cached)) { try { return readJson(cached); } catch (e) { /* half-written: ask again */ } }
  for (let k = 1; ; k++) {
    try {
      const r = await fetch(url, { headers: UA });
      if (!r.ok) throw new Error(`${url} -> ${r.status}`);
      const j = await r.json();
      if (cached) { fs.mkdirSync(HTTP_CACHE, { recursive: true }); fs.writeFileSync(cached + '.tmp', JSON.stringify(j)); fs.renameSync(cached + '.tmp', cached); }
      return j;
    } catch (e) { if (k >= tries) throw e; await new Promise((x) => setTimeout(x, 2000 * k)); }
  }
}

// ---------- our own SGGS text: every line of the 1430 Angs, from BaniDB ----------
// kirtan/sggs-lines.json { source, built, lines: [[lineId, shabadId, ang, line, gurmukhi]] } in BaniDB order.
// Resumable: Angs already fetched are kept in sggs-lines.partial.json.
async function buildIndex() {
  fs.mkdirSync(KDIR, { recursive: true });
  const part = INDEX.replace('.json', '.partial.json');
  const have = fs.existsSync(part) ? readJson(part) : {};
  const todo = [];
  for (let a = 1; a <= LAST_ANG; a++) if (!have[a]) todo.push(a);
  let n = 0;
  const worker = async () => {
    while (todo.length) {
      const a = todo.shift();
      const j = await get(`${API}/angs/${a}/G`);
      have[a] = (j.page || []).map((v) => [v.verseId, v.shabadId, v.pageNo, v.lineNo, v.verse.unicode]);
      if (++n % 50 === 0) { fs.writeFileSync(part, JSON.stringify(have)); console.log('angs', Object.keys(have).length, 'of', LAST_ANG); }
    }
  };
  await Promise.all([worker(), worker(), worker()]);
  fs.writeFileSync(part, JSON.stringify(have));
  const seen = new Set(), lines = [];
  for (let a = 1; a <= LAST_ANG; a++) for (const l of have[a] || []) if (!seen.has(l[0])) { seen.add(l[0]); lines.push(l); }
  lines.sort((x, y) => x[0] - y[0]);
  fs.writeFileSync(INDEX, JSON.stringify({ source: 'BaniDB api.banidb.com/v2/angs/N/G', built: new Date().toISOString(), angs: LAST_ANG, lines }));
  console.log('index', lines.length, 'lines,', new Set(lines.map((l) => l[1])).size, 'shabads ->', INDEX);
}

let sggs = null;
function loadIndex() {
  if (sggs) return sggs;
  if (!fs.existsSync(INDEX)) throw new Error(`No SGGS index: run "node kirtan-sync.cjs index" first (${INDEX})`);
  const lines = readJson(INDEX).lines.map(([id, shabad, ang, line, gur]) => ({ id, shabad, ang, line, gur }));
  const gi = K.buildGramIndex(lines);
  sggs = { lines, gi, shabadLines: (sh) => gi.byShabad.get(sh) || [] };
  return sggs;
}

// ---------- catalog ----------
const CATALOG = path.join(KDIR, 'catalog.csv');
const COLS = ['id', 'Title', 'Artist', 'Album', 'AudioUrl', 'type', 'duration_s', 'status', 'grade', 'avg_conf', 'cover', 'shabad', 'found_by', 'occurrences', 'deployable', 'finished_at'];
const cell = (v) => { const s = v === undefined || v === null ? '' : String(v); return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
function parseCsv(s) {
  s = s.replace(/^\uFEFF/, '');
  const rows = []; let r = [], f = '', q = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === '"') { if (s[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ',') { r.push(f); f = ''; }
    else if (c === '\n') { r.push(f.replace(/\r$/, '')); rows.push(r); r = []; f = ''; }
    else f += c;
  }
  if (f || r.length) { r.push(f.replace(/\r$/, '')); rows.push(r); }
  return rows.filter((x) => x.length > 1 || x[0]);
}
function readCatalog() {
  const [h, ...rows] = parseCsv(fs.readFileSync(CATALOG, 'utf8'));
  return rows.map((r) => Object.fromEntries(h.map((k, i) => [k, r[i] === undefined ? '' : r[i]])));
}
function writeCatalog(rows) {
  const tmp = CATALOG + '.tmp';
  fs.writeFileSync(tmp, '\uFEFF' + [COLS.join(','), ...rows.map((r) => COLS.map((k) => cell(r[k])).join(','))].join('\r\n') + '\r\n');
  try { fs.renameSync(tmp, CATALOG); return true; } catch (e) { return false; } // open in Excel: status.json files stay the truth
}
// Talks, explanations and interviews filed under Kirtan are not sung shabads: catalogued as "talk" and never run.
const TALK = /\b(katha|viakhya|vyakhya|vichar|veechar|interview|speech|lecture)\b/i;
function makeCatalog() {
  const lib = readJson(path.join(DATA_DIR, 'library.json'));
  const old = fs.existsSync(CATALOG) ? new Map(readCatalog().map((r) => [r.id, r])) : new Map();
  const rows = lib.tracks.filter((t) => t.heading === 'Kirtan and Shabads' && t.approved !== false).map((t) => ({
    ...(old.get(t.id) || {}), id: t.id, Title: t.title, Artist: t.artist, Album: t.album, AudioUrl: t.url,
    type: TALK.test(`${t.title} ${t.album}`) ? 'talk' : 'kirtan',
  }));
  fs.mkdirSync(KDIR, { recursive: true });
  writeCatalog(rows);
  console.log(`catalog: ${rows.length} tracks (${rows.filter((r) => r.type === 'kirtan').length} kirtan, ${rows.filter((r) => r.type === 'talk').length} talk) -> ${CATALOG}`);
  return rows;
}

// ---------- finding the shabad ----------
// Title words that say nothing about the shabad.
const NOISE = new Set(['track', 'part', 'bhai', 'singh', 'ji', 'jee', 'sahib', 'live', 'kirtan', 'keertan', 'shabad', 'vol', 'volume', 'the', 'by', 'and', 'ragi', 'raagi', 'hazoori', 'sri', 'darbar', 'amritsar', 'wale', 'vale', 'baba', 'guru']);
function titleWords(title, artist) {
  const t = String(title || '').replace(/\([^)]*\)|\[[^\]]*\]|\{[^}]*\}/g, ' ').replace(/sikhlive\.?com/gi, ' ');
  const ws = t.toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 1 && !NOISE.has(w));
  const art = new Set(String(artist || '').toLowerCase().split(/[^a-z]+/));
  // A title that is only the singer's name ("Bhai Ravinder Singh") is no clue.
  return ws.filter((w) => !art.has(w)).length >= 2 ? ws : [];
}
// How many title words start like the BaniDB transliteration word in the same place. Compared by consonant skeleton
// (first letter, then the next consonant), since titles spell vowels freely: "hum aise" is BaniDB's "ham aaise".
const skeleton = (w) => (w[0] + w.slice(1).replace(/[aeiouy]/g, '')).slice(0, 2);
function titleScore(translit, words) {
  const a = String(translit || '').toLowerCase().replace(/[^a-z ]/g, '').split(/\s+/).filter(Boolean);
  let best = 0;
  for (let off = 0; off < Math.max(1, a.length - words.length + 1); off++) {
    let n = 0; words.forEach((w, i) => { if (a[off + i] && skeleton(a[off + i]) === skeleton(w)) n++; });
    best = Math.max(best, n);
  }
  return best;
}
async function titleCandidates(title, artist) {
  const ws = titleWords(title, artist);
  if (ws.length < 2) return [];
  const q = ws.slice(0, 8).map((w) => w[0]).join('');
  // BaniDB answers 20 hits a page; a short title (three words) can have 80, so up to 5 pages are read.
  const verses = [];
  for (let page = 1; page <= 5; page++) {
    let j;
    try { j = await get(`${API}/search/${encodeURIComponent(q)}?searchtype=7&source=G&page=${page}`); } catch (e) { break; }
    verses.push(...(j.verses || []));
    const pages = j.resultsInfo && j.resultsInfo.pages;
    if (!pages || !pages.totalPages || page >= pages.totalPages) break;
  }
  const out = new Map();
  for (const v of verses) {
    const s = titleScore(v.transliteration && v.transliteration.english, ws.slice(0, 8));
    if (s >= Math.min(3, ws.length) && (!out.has(v.shabadId) || out.get(v.shabadId) < s)) out.set(v.shabadId, s);
  }
  return [...out].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([shabad, score]) => ({ shabad, score }));
}
const angInTitle = (title) => { const m = /\bang\s*(\d{1,4})\b/i.exec(String(title || '')); return m && +m[1] >= 1 && +m[1] <= LAST_ANG ? +m[1] : null; };

// Two shabads whose singable lines are mostly the same text (BaniDB has a few shabads twice) are one for the margin.
function sameText(a, b) {
  const ta = new Set(a.map((l) => K.lineLetters(l.gur))), tb = b.map((l) => K.lineLetters(l.gur));
  const common = tb.filter((x) => ta.has(x)).length;
  return common >= 0.6 * Math.min(ta.size, tb.length);
}

// The control: two unrelated shabads of ordinary length, chosen from the track id so a re-run picks the same ones.
function controls(id, skip) {
  const ids = [...loadIndex().gi.byShabad.keys()].filter((sh) => { const n = loadIndex().shabadLines(sh).length; return n >= 6 && n <= 30 && !skip.has(sh); });
  let h = parseInt(id.slice(0, 8), 16) || 1;
  const pick = [];
  while (pick.length < 2 && ids.length) { h = (h * 1103515245 + 12345) >>> 0; pick.push(ids.splice(h % ids.length, 1)[0]); }
  return pick;
}

function loadEmis(dir) {
  const info = readJson(path.join(dir, 'emis.json'));
  const b = fs.readFileSync(path.join(dir, 'emis.f32'));
  return { emis: new Float32Array(b.buffer, b.byteOffset, b.byteLength / 4), T: info.frames, V: info.V, duration: info.duration };
}

// Letter states times frames above this is a long bani (Bavan Akhri, a whole Sukhmani ashtpadi set) on a long track:
// too slow and too big for one pass, and not what a kirtan track sings, so that candidate is skipped (fit 0).
const MAX_CELLS = 4e8;
function tryText(lines, E) {
  const units = K.structure(lines);
  if (!units.length) return { kept: [], fit: 0, units };
  const states = units.reduce((a, u) => a + 2 * u.toks.length + 1, 0);
  if (states * E.T > MAX_CELLS) return { kept: [], fit: 0, units, skipped: `too long for one pass (${states} letter states)` };
  const r = K.decode(units, E);
  const kept = K.keep(r.occ);
  return { kept, fit: K.fitScore(kept), units, all: r.occ.length };
}

const fmt = (s) => { const m = Math.floor(s / 60); return `${m}:${(s - m * 60).toFixed(1).padStart(4, '0')}`; };

// meta: { title, artist }. Writes kirtan/<id>/lines.json and report.txt; returns the summary for the batch.
async function analyse(id, meta = {}) {
  const dir = path.join(KDIR, id);
  const idx = loadIndex();
  const E = loadEmis(dir);
  const t0 = Date.now();
  const on = K.voiced(E);
  const cands = new Map();
  const add = (sh, how) => { if (!idx.gi.byShabad.has(sh)) return; if (!cands.has(sh)) cands.set(sh, new Set()); cands.get(sh).add(how); };
  for (const c of await titleCandidates(meta.title, meta.artist)) add(c.shabad, 'title');
  const ang = angInTitle(meta.title);
  if (ang) for (const l of idx.lines) if (l.ang === ang) add(l.shabad, 'ang');
  const heardText = K.heard(E);
  for (const c of K.rankShabads(idx.gi, heardText, 15)) add(c.shabad, 'audio');

  const tried = [];
  for (const [sh, how] of cands) {
    const r = tryText(idx.shabadLines(sh), E);
    tried.push({ shabad: sh, how: [...how].join('+'), ...r });
  }
  tried.sort((a, b) => b.fit - a.fit);
  const best = tried[0];
  if (!best || best.fit <= 0) {
    return finish(id, dir, meta, E, { tried, chosen: [], kept: [], on, t0, reason: 'no candidate shabad fits the audio' });
  }
  const second = tried.find((c) => c !== best && !sameText(idx.shabadLines(c.shabad), idx.shabadLines(best.shabad)));
  // More than one shabad in one recording (a live programme): add the next candidates while they explain clearly more.
  let chosen = [best.shabad], kept = best.kept, fit = best.fit;
  for (const c of tried.slice(1, 6)) {
    if (chosen.length >= 3 || c.kept.length < 3 || chosen.some((s) => sameText(idx.shabadLines(s), idx.shabadLines(c.shabad)))) continue;
    if (isLong(c) && !/title|ang/.test(c.how)) continue; // long compositions fit a little of any singing
    const joint = tryText([...chosen, c.shabad].flatMap((s) => idx.shabadLines(s)), E);
    const gain = K.keptSeconds(joint.kept) - K.keptSeconds(kept);
    const own = joint.kept.filter((o) => o.shabad === c.shabad);
    if (gain >= Math.max(30, 0.1 * E.duration) && own.length >= 3 && K.avgConf(own) >= -1.1) { chosen.push(c.shabad); kept = joint.kept; fit = joint.fit; }
  }
  const ctl = controls(id, new Set(tried.map((c) => c.shabad))).map((sh) => ({ shabad: sh, ...tryText(idx.shabadLines(sh), E) }));
  const controlFit = Math.max(0, ...ctl.map((c) => c.fit));
  const secondInChosen = second && chosen.includes(second.shabad) ? tried.find((c) => !chosen.includes(c.shabad) && !chosen.some((s) => sameText(idx.shabadLines(s), idx.shabadLines(c.shabad)))) : second;
  const metrics = {
    avgConf: +K.avgConf(kept).toFixed(3), cover: +K.coverage(kept, on).toFixed(3), occurrences: kept.length,
    keptSec: +K.keptSeconds(kept).toFixed(1), fit: +fit.toFixed(1),
    secondFit: secondInChosen ? +secondInChosen.fit.toFixed(1) : 0, controlFit: +controlFit.toFixed(1),
    margin: +((secondInChosen ? Math.max(0, secondInChosen.fit) : 0) / best.fit).toFixed(3),
    controlRatio: +(best.fit / Math.max(controlFit, 20)).toFixed(2),
    foundBy: [...(cands.get(best.shabad) || [])].join('+'),
  };
  // The same long compositions turn up as audio candidates on unrelated tracks (in the sample, shabads 182, 1359 and
  // 3150 on six of ten). Found by the audio alone, one of them can't be told from such a stray fit: never deployed.
  const reason = isLong(best) && !/title|ang/.test(best.how) ? `a long composition (${best.units.length} lines) found only from the audio: such texts fit a little of any singing` : '';
  return finish(id, dir, meta, E, { tried, chosen, kept, on, t0, metrics, ctl, reason });
}
// More singable lines than nearly any shabad sung as kirtan (95% of SGGS shabads have 25 or fewer).
const LONG_LINES = 30;
const isLong = (c) => c.units.length > LONG_LINES;

function finish(id, dir, meta, E, r) {
  const idx = loadIndex();
  const kept = r.kept;
  const metrics = r.metrics || { avgConf: -9, cover: 0, occurrences: 0, keptSec: 0, fit: 0, secondFit: 0, controlFit: 0, margin: 1, controlRatio: 0, foundBy: '' };
  const lines = r.chosen.flatMap((s) => idx.shabadLines(s));
  let g = kept.length && !r.reason ? K.grade(metrics) : 'C';
  const sggsOk = kept.every((o) => Number.isInteger(o.ang) && o.ang >= 1 && o.ang <= LAST_ANG);
  const first = r.chosen.length ? idx.shabadLines(r.chosen[0]).find((l) => !K.isHeading(l.gur)) : null;
  const name = r.chosen.length
    ? `Shabad ${r.chosen.join(' + ')}, Ang ${first.ang}: ${first.gur}`
    : 'No shabad found';
  const method = `kirtan lines: line-graph Viterbi over the shabad's lines (repeats in any order, skips, part lines, music state gap ${K.DEFAULTS.gap}); shabad found by ${metrics.foundBy || 'nothing'}, checked against ${r.tried.length} candidates and 2 controls; mms-300m CTC; threshold ${K.DEFAULTS.minConf}`;
  const file = kept.length ? K.buildFile({ id, name, source: r.chosen.map((s) => `BaniDB shabad ${s}`).join(', '), method, duration: E.duration, kept, lines, grade: g, deployable: false, metrics }) : null;
  let valid = '';
  if (file) {
    try { V.checkKirtanLines(file, id); } catch (e) { valid = e.message; g = 'C'; file.grade = 'C'; }
    file.deployable = (g === 'A' || g === 'B') && sggsOk && !valid && !!metrics.foundBy ? 'yes' : 'no';
    fs.writeFileSync(path.join(dir, 'lines.json'), JSON.stringify(file));
  } else fs.rmSync(path.join(dir, 'lines.json'), { force: true });
  const deployable = file ? file.deployable : 'no';

  // Report for checking by ear: the candidates, the measures, and three moments with the line that should show.
  const rep = [];
  rep.push(`id ${id}  ${meta.artist || ''} | ${meta.album || ''} | ${meta.title || ''}`);
  rep.push(`shabad: ${name}`);
  rep.push(`grade ${g}, deployable ${deployable}${valid ? ` (file refused: ${valid})` : ''}${r.reason ? ` (${r.reason})` : ''}`);
  rep.push(`measures: avg conf ${metrics.avgConf}, singing explained ${(metrics.cover * 100).toFixed(0)}%, occurrences ${metrics.occurrences} (${metrics.keptSec} s), fit ${metrics.fit}, next candidate ${metrics.secondFit} (margin ${metrics.margin}), control ${metrics.controlFit} (ratio ${metrics.controlRatio}), found by ${metrics.foundBy || '-'}`);
  rep.push('candidates (fit, kept occurrences, how found):');
  const skipped = r.tried.filter((c) => c.skipped);
  if (skipped.length) rep.push(`skipped (too long for one pass): ${skipped.map((c) => c.shabad).join(', ')}`);
  for (const c of r.tried.filter((x) => !x.skipped).slice(0, 8)) rep.push(`  ${c.shabad}  fit ${c.fit.toFixed(1)}  kept ${c.kept.length}  ${c.how}  Ang ${(idx.shabadLines(c.shabad)[0] || {}).ang}: ${(idx.shabadLines(c.shabad).find((l) => !K.isHeading(l.gur)) || {}).gur || ''}`);
  if (r.ctl) rep.push(`controls: ${r.ctl.map((c) => `${c.shabad} fit ${c.fit.toFixed(1)} kept ${c.kept.length}`).join('; ')}`);
  const lineNo = new Map(lines.filter((l) => !K.isHeading(l.gur)).map((l, i) => [l.id, i + 1]));
  rep.push(`sequence (line number in the shabad @ start-end, conf): ${kept.map((o) => `${lineNo.get(o.id)}@${fmt(o.start)}-${fmt(o.end)}(${o.conf})`).join(' ')}`);
  if (kept.length) {
    const picks = [kept[Math.floor(kept.length * 0.15)], kept[Math.floor(kept.length * 0.5)], kept[Math.floor(kept.length * 0.85)]];
    rep.push('listen at (the line that should show):');
    for (const o of picks) rep.push(`  ${fmt((o.start + o.end) / 2)}  ${(lines.find((l) => l.id === o.id) || {}).gur}`);
  }
  rep.push(`analysis ${((Date.now() - r.t0) / 1000).toFixed(1)} s`);
  fs.writeFileSync(path.join(dir, 'report.txt'), rep.join('\n') + '\n');
  return { id, grade: g, deployable, shabad: r.chosen.join('+'), found_by: metrics.foundBy, avg_conf: metrics.avgConf, cover: metrics.cover, occurrences: metrics.occurrences, duration_s: +E.duration.toFixed(1), report: rep.join('\n') };
}

module.exports = { WORK, KDIR, CATALOG, COLS, DATA_DIR, buildIndex, loadIndex, makeCatalog, readCatalog, writeCatalog, analyse, titleWords, titleScore, angInTitle };

if (require.main === module) {
  const [cmd, ...args] = process.argv.slice(2);
  (async () => {
    if (cmd === 'index') await buildIndex();
    else if (cmd === 'catalog') makeCatalog();
    else if (cmd === 'track') {
      // --meta <file.json> { title, artist, album }: for a track that is not in catalog.csv (kirtan_remaining.py).
      const mi = args.indexOf('--meta');
      const row = fs.existsSync(CATALOG) ? readCatalog().find((r) => r.id === args[0]) : null;
      const meta = mi >= 0 ? readJson(args[mi + 1]) : row ? { title: row.Title, artist: row.Artist, album: row.Album } : {};
      const r = await analyse(args[0], meta);
      console.log(r.report);
    } else console.log('usage: see the top of kirtan-sync.cjs');
  })().catch((e) => { console.error('ERR', e.stack || e.message); process.exit(1); });
}
