#!/usr/bin/env node
// Coverage of reading scripts and meanings for every deployed kirtan timing file, using the app's own rule
// (src/library/kirtanText.ts: a line gets aids only when BaniDB's Gurmukhi for that line id is exactly the line).
//
//   node scripts/kirtan-sync/check-aids.cjs [--data <DATA_DIR>] [--cache <folder>] [--out <report.json>]
//
// DATA_DIR defaults to C:\Users\Welcome\sangat-saathi-work\data\backend (wordsync\*.json there). Each BaniDB shabad is
// fetched once, one at a time with a pause, and kept in --cache (default <os temp>\sangat-saathi-aids), outside the
// repo; a rerun reads the cache. Nothing in the data folder is changed. Prints totals and writes a per-track report.
const fs = require('fs');
const os = require('os');
const path = require('path');

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const DATA = arg('--data', 'C:\\Users\\Welcome\\sangat-saathi-work\\data\\backend');
const CACHE = arg('--cache', path.join(os.tmpdir(), 'sangat-saathi-aids'));
const OUT = arg('--out', path.join(CACHE, 'aids-report.json'));
fs.mkdirSync(CACHE, { recursive: true });

const norm = (g) => String(g || '').normalize('NFC').replace(/\s+/g, ' ').trim();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function shabad(id) {
  const f = path.join(CACHE, `shabad-${id}.json`);
  if (fs.existsSync(f)) return JSON.parse(fs.readFileSync(f, 'utf8'));
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const r = await fetch(`https://api.banidb.com/v2/shabads/${id}`, { headers: { Accept: 'application/json' } });
      if (r.ok) { const j = await r.json(); fs.writeFileSync(f, JSON.stringify(j)); await sleep(300); return j; }
      if (r.status < 500) return null;
    } catch {}
    await sleep(2000 * attempt);
  }
  return null;
}

(async () => {
  const dir = path.join(DATA, 'wordsync');
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json'));
  const tracks = [];
  const tot = { tracks: 0, lines: 0, matched: 0, roman: 0, devanagari: 0, pa: 0, hi: 0, en: 0, shabadsFailed: 0 };
  for (const f of files) {
    let j; try { j = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch { continue; }
    if (j.kind !== 'kirtan' || !['A', 'B'].includes(j.grade) || j.deployable !== 'yes') continue;
    const want = new Map(j.lines.map((l) => [l.id, l]));
    const ids = [...new Set(j.lines.map((l) => l.shabad).filter(Number.isInteger))];
    const t = { id: j.id, grade: j.grade, shabads: ids, lines: j.lines.length, matched: 0, roman: 0, devanagari: 0, pa: 0, hi: 0, en: 0, mismatched: [] };
    for (const sid of ids) {
      const s = await shabad(sid);
      if (!s) { tot.shabadsFailed++; continue; }
      for (const v of s.verses || []) {
        const l = want.get(v.verseId);
        if (!l) continue;
        if (norm(v.verse && v.verse.unicode) !== norm(l.gur)) { t.mismatched.push(v.verseId); continue; }
        t.matched++;
        const tl = v.transliteration || {}, tr = v.translation || {};
        if (tl.english || tl.en) t.roman++;
        const dev = tl.hindi || tl.hi || '';
        if (/[ऀ-ॿ]/.test(dev) && !/[਀-੿]/.test(dev)) t.devanagari++;
        const pu = tr.pu || {};
        if ((pu.ss && pu.ss.unicode) || (pu.ft && pu.ft.unicode) || (pu.bdb && pu.bdb.unicode)) t.pa++;
        if (tr.hi && (tr.hi.ss || tr.hi.sts)) t.hi++;
        if (tr.en && (tr.en.bdb || tr.en.ssk || tr.en.ms)) t.en++;
      }
    }
    tracks.push(t);
    tot.tracks++; for (const k of ['lines', 'matched', 'roman', 'devanagari', 'pa', 'hi', 'en']) tot[k] += t[k];
    if (tot.tracks % 25 === 0) console.log(`${tot.tracks} tracks checked`);
  }
  const full = tracks.filter((t) => t.matched === t.lines && t.roman === t.lines && t.pa === t.lines && t.hi === t.lines && t.en === t.lines).length;
  fs.writeFileSync(OUT, JSON.stringify({ checkedAt: new Date().toISOString(), totals: { ...tot, tracksWithEverything: full }, tracks }, null, 1));
  console.log(JSON.stringify({ ...tot, tracksWithEverything: full }));
  console.log(`report: ${OUT}`);
})();
