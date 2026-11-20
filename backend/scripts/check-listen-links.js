#!/usr/bin/env node
// Checks every link in the Radio stations and Kirtan library lists with a plain HTTP request and records the result.
//
//   npm run check:listen-links                 the starter lists in src/data/seed (radio.json, kirtan.json)
//   npm run check:listen-links -- --data       the dashboard's own lists (DATA_DIR/radio.json, DATA_DIR/kirtan.json)
//   add radio or kirtan to check one list, --dry to only print
//
// One GET per link (redirects followed, the body is not read), so nothing is downloaded or stored. Each row gets
// checked ("HTTP 200", "HTTP 404 (dead)" or "no answer (...)") and checkedOn (today, YYYY-MM-DD). A dead link is set to
// "needs review", which keeps it out of the app; it is never deleted. A live link keeps the status it had, so a row
// the owner hid stays hidden. Nothing else in a row is changed.
const fs = require('fs');
const path = require('path');
const { applyCheck } = require('../listenseed');

const DATA = process.argv.includes('--data');
const DRY = process.argv.includes('--dry');
const only = ['radio', 'kirtan'].filter((k) => process.argv.includes(k));
const LISTS = only.length ? only : ['radio', 'kirtan'];
const DIR = DATA ? (process.env.DATA_DIR || path.join(__dirname, '..', 'data')) : path.join(__dirname, '..', '..', 'src', 'data', 'seed');
const TIMEOUT_MS = 20000;

async function check(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { method: 'GET', redirect: 'follow', signal: ctrl.signal, headers: { 'User-Agent': 'Mozilla/5.0 (compatible; SangatSaathi-LinkCheck/1.0)', Accept: 'text/html,*/*' } });
    try { await res.body?.cancel(); } catch { /* the body is never read */ }
    return { status: res.status };
  } catch (e) {
    return { error: e.name === 'AbortError' ? 'timed out' : (e.cause && e.cause.code) || e.message };
  } finally { clearTimeout(timer); }
}

async function run() {
  const day = new Date().toISOString().slice(0, 10);
  for (const list of LISTS) {
    const f = path.join(DIR, `${list}.json`);
    if (!fs.existsSync(f)) { console.log(`${f}: not there, skipped`); continue; }
    const rows = JSON.parse(fs.readFileSync(f, 'utf8'));
    if (!Array.isArray(rows)) throw new Error(`${f} must be a list`);
    const out = rows.slice();
    let next = 0, dead = 0;
    const worker = async () => {
      while (next < out.length) {
        const i = next++;
        const r = out[i];
        if (!r || !r.url) continue;
        out[i] = applyCheck(r, await check(r.url), day);
        if (out[i].status === 'needs review' && r.status !== 'needs review') dead++;
        console.log(`${out[i].checked.padEnd(18)} ${r.url}`);
      }
    };
    await Promise.all(Array.from({ length: 4 }, worker));
    console.log(`${list}: ${out.length} links checked on ${day}, ${dead} newly marked needs review.`);
    if (DRY) { console.log('Dry run: nothing written.'); continue; }
    fs.writeFileSync(f + '.tmp', JSON.stringify(out, null, 2) + '\n');
    fs.renameSync(f + '.tmp', f);
    if (DATA) fs.writeFileSync(path.join(DIR, 'version.json'), JSON.stringify({ version: Date.now() }));
  }
}

run().catch((e) => { console.error(e.message); process.exit(1); });
