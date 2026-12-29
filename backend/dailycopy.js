// A copy of the owner's own work, made by itself once a day: DATA_DIR/daily-copies/<day>.zip (folder 0700, files 0600). In it:
// every list of the dashboard, the settings, App words, titles, the structure, the helpers' sign-ins (hashes) and the change
// log. The dashboard's Overview shows it and gives the newest one to download, because a copy on the same disk does not help
// when the disk is lost. It is an ordinary .zip: with the server stopped, copy a file out of it back into the data folder.
//
// NOT in it, on purpose: accounts, progress, points, Kirat posts, Professionals, feedback, alert and reminder addresses, TV
// codes. Those are other people's; what a person deletes must be gone, and a copy would keep it. Nor the server's keys.
// A day on which nothing was changed makes no new file, and a damaged file is never put into one, so the good copies stay.
// Zero dependencies; tested by dailycopy.test.js.
const fs = require('fs');
const path = require('path');
const { writeAtomic } = require('./atomicjson');
const { zip } = require('./zipstore');

const KEEP = 14, HOUR = 3600 * 1000;
const FILE = /^(\d{4}-\d{2}-\d{2})\.zip$/;
const MAX_FILE = 60_000_000; // a list bigger than this is left out and named
const OWN = ['config.json', 'hidden.json', 'word-edits.json', 'title-map.json', 'structure.json', 'onboarding.json', 'library-settings.json', 'library-credits.json', 'pothi.json', 'ragi-names.json',
  'kirtan-removed.json', 'own-names.json', 'kirtan-raags.json', 'harmonium-shabads.json', 'bani-owned-audio.json', 'admin-helpers.json', 'admin-log.jsonl'];
const dayOf = (t) => { const d = new Date(t), two = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`; };

// lists: the names of the dashboard's lists (server.js SCHEMA).
function create(dataDir, { lists = [], now = Date.now } = {}) {
  const dir = path.join(dataDir, 'daily-copies'), names = [...new Set([...lists.map((c) => `${c}.json`), ...OWN])].sort();
  let checked = 0, left = [], error = '', timer = null, soon = null;
  // Newest first.
  const kept = () => { try { return fs.readdirSync(dir).filter((n) => FILE.test(n)).sort().reverse().map((n) => ({ day: n.slice(0, 10), bytes: fs.statSync(path.join(dir, n)).size })); } catch { return []; } };
  function collect() {
    const files = [], out = [];
    for (const name of names) {
      let data; try { data = fs.readFileSync(path.join(dataDir, name)); } catch (e) { if (e.code !== 'ENOENT') out.push(name); continue; } // never saved here: nothing to copy
      if (name.endsWith('.json')) { try { JSON.parse(data.toString('utf8')); } catch { out.push(name); continue; } }
      if (data.length > MAX_FILE) { out.push(name); continue; }
      files.push({ name, data });
    }
    return { files, left: out };
  }
  // Makes today's copy. { made: false } when the newest copy already holds the same.
  function make() {
    const got = collect(); left = got.left; checked = now();
    if (!got.files.length) return { made: false };
    const bytes = zip(got.files), old = kept()[0];
    if (old && old.bytes === bytes.length && bytes.equals(fs.readFileSync(path.join(dir, `${old.day}.zip`)))) return { made: false };
    fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
    writeAtomic(path.join(dir, `${dayOf(now())}.zip`), bytes, { mode: 0o600 });
    for (const k of kept().slice(KEEP)) fs.unlinkSync(path.join(dir, `${k.day}.zip`)); // our own old copies only (kept() knows them by name)
    return { made: true };
  }
  const run = () => { try { const r = make(); error = ''; return r; } catch (e) { error = e.code || 'error'; console.error('The daily copy could not be made:', e.code || e.message); return { made: false }; } };
  return {
    make, view: () => ({ copies: kept(), checked: checked ? new Date(checked).toISOString() : '', left, error, keep: KEEP, timer: !!timer }),
    file: (day) => (FILE.test(`${day}.zip`) && kept().some((k) => k.day === day) ? path.join(dir, `${day}.zip`) : ''),
    // Two minutes after the start, then looked at every hour: a computer that was off at night still gets its copy that day.
    start() { soon = setTimeout(run, 120_000); timer = setInterval(() => { if (!checked || dayOf(checked) !== dayOf(now())) run(); }, HOUR); soon.unref(); timer.unref(); },
    stop() { clearTimeout(soon); clearInterval(timer); timer = null; },
  };
}
module.exports = { create, OWN, KEEP, dayOf };
