// Lists the owner's own kirtan and paath recordings on his PC for the app: writes DATA_DIR/kirtan-local.json (docs/KIRTAN-LIBRARY.md).
// Usage: node scripts/own-recordings.js --root L:\ --data <DATA_DIR> [--write]      (npm run own:recordings -- ...)
// Without --write it only says what it would do. The recordings are never copied, moved, changed or deleted: they play from where they are.
// Kirtan goes under its ragi, a paath and its parts under its bani and reciter (own-recordings-rules.js). Left out: what the owner
// deleted from the Kirtan library (a ragi he deleted whole, or the same Shabad by the same ragi), second copies, broken downloads
// (under 300 KB), and talks and songs. Zero dependencies; tests: own-recordings.test.js.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const KL = require('../kirtanlocal');
const { nameKey } = require('../raginames');
const { writeAtomic } = require('../atomicjson');
const RULES = require('./own-recordings-rules');

const AUDIO = /\.(mp3|m4a|wav|ogg|opus|aac)$/i;
const LEAST = 300 * 1024;
const DATED = /\b(19|20)\d{2}\b/; // a programme of one day is never the same as a Shabad's link
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const id = (what, file) => crypto.createHash('sha1').update(`${what}|${file}`).digest('hex').slice(0, 16);
const squash = (t) => String(t).replace(/_/g, ' ').replace(/\s+/g, ' ').replace(/\s+([,.)])/g, '$1').replace(/^[\s\-–.,]+|[\s\-–.,]+$/g, '').trim();
const stem = (file) => path.posix.basename(file).replace(AUDIO, '');
// SHOUTED TITLES in title case; mixed ones stay as written.
const calm = (t) => (/[a-z]/.test(t) ? t.charAt(0).toUpperCase() + t.slice(1) : t.toLowerCase().replace(/(^|[\s({[-])([a-z])/g, (m, a, b) => a + b.toUpperCase()));
const day = (d, m, y) => { const yy = Number(y) < 100 ? 2000 + Number(y) : Number(y); return m >= 1 && m <= 12 && d >= 1 && d <= 31 && yy > 1990 && yy < 2100 ? `${Number(d)} ${MONTHS[m - 1]} ${yy}` : ''; };
const plain = (t) => calm(squash(t.replace(/^\s*\d{1,3}\s*(?=[-._)\s])[-._)\s]*/, '').replace(/[-\s]*sikhsangeet\.com\S*/i, '').replace(/\[[^\]]*\]/g, ' ').replace(/ - YouTube.*$/i, '').replace(/ song from album.*$/i, '').replace(/-ok$/i, '')));

// A title from a file name, by the kind of folder it is in.
const TITLES = {
  // "Bhai Lakhwinder Singh (4.20pm to 5.40pm) 27-11-2017" -> "Live kirtan (SGPC), 27 Nov 2017, 4:20 pm to 5:40 pm"
  sgpc(name) {
    const d = /(\d{1,2})-(\d{1,2})-(\d{2,4})/.exec(name), t = /(\d{1,2})[.:](\d{2})\s*(am|pm)\s*to\s*(?:(\d{1,2})[.:](\d{2})\s*(am|pm)|sma?a?pti)/i.exec(name);
    const date = d ? day(+d[1], +d[2], d[3]) : '';
    if (!date) return plain(name);
    const time = t ? `, ${+t[1]}:${t[2]} ${t[3].toLowerCase()} to ${t[4] ? `${+t[4]}:${t[5]} ${t[6].toLowerCase()}` : 'the end'}` : '';
    return `Live kirtan (SGPC), ${date}${time}`;
  },
  // "Bhai_Manpreet_Singh_Kanpur-Derby_Samagam-Rainsabhai-2015-04-05_5ec5..." -> "Derby Samagam, Rainsabhai, 5 Apr 2015"
  heera(name) {
    const m = /^Bhai_Manpreet_Singh_Kanpuri?-(.+?)-(\d{4})-(\d{2})-(\d{2})_[0-9a-f]+$/i.exec(name);
    return m ? `${m[1].split('-').map(squash).filter(Boolean).join(', ')}, ${day(+m[4], +m[3], m[2])}` : plain(name);
  },
  // YouTube names: the video id, his own name and "Bibi Kaulan Ji" leave; the place, the occasion and the date stay.
  guriqbal(name) {
    let t = squash(name.replace(/\s*\[[\w-]{11,12}\]\s*$/, '').replace(/^NOW\b/i, ' ').replace(/(bhai\s*)?guri?qbal\s*singh\s*(ji|shi)?/gi, ' ')
      .replace(/(bibi|mata)?\s*kaul(aan|an|a)(ji|shi|hi)?\b\s*(ji)?\s*(wale)?(\s*ji)?/gi, ' ').replace(/\bG (?=[A-Z])/g, 'Gurdwara ').replace(/\bbibi\b/gi, ' ').replace(/\bamp\b/gi, 'and').replace(/\b(by|at|from|on)\s*$/i, ' ').replace(/([a-z])(\d{4})\b/gi, '$1 $2').replace(/\b(\d{1,2})([a-z]{3,})/gi, '$1 $2'));
    t = squash(t.replace(/\bNOW\b/g, ' ').replace(/^(wale|ji|and)\b/i, ' ').replace(/^(wale|ji|at|from|on)\b/i, ' '));
    if (/^(from |punjab |amritsar )/i.test(t) || /^\d/.test(t) || !/kirtan|samagam|sahib|diwan|karaj|vadeayi|nimaneya|mile|divas|gaviye/i.test(t)) t = `Kirtan, ${squash(t.replace(/^(from|at|on)\b/i, ''))}`;
    return calm(t.charAt(0).toUpperCase() + t.slice(1)).replace(/\b(amritsar|punjab|delhi|jalandhar|january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sept|sep|oct|nov|dec)\b/g, (w) => w[0].toUpperCase() + w.slice(1));
  },
  // "1_Naam_Millae", "Aas Pyasi (13Oct2017)" -> "Naam Millae", "Aas Pyasi (13 Oct 2017)"
  amritvela: (name) => squash(name.replace(/^\d{1,2}[_-]/, '').replace(/(\d{1,2})(?:th)?(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)(\d{4})/g, '$1 $2 $3').replace(/CHALIYA\s*(\d{4})/g, 'Chaliya $1').replace(/\(Bhajan\)/, ' (Bhajan)').replace(/^SIMRAN\b/, 'Simran')),
  plain,
};

function walk(root, rel, out = []) {
  let list = []; try { list = fs.readdirSync(path.join(root, rel), { withFileTypes: true }); } catch { return out; }
  for (const e of list.sort((a, b) => a.name.localeCompare(b.name))) {
    const r = `${rel}/${e.name}`;
    if (e.isDirectory()) walk(root, r, out);
    else if (e.isFile() && AUDIO.test(e.name)) { let bytes = 0; try { bytes = fs.statSync(path.join(root, r)).size; } catch { /* gone meanwhile */ } out.push({ file: r, bytes }); }
  }
  return out;
}

const read = (data, name) => { try { return JSON.parse(fs.readFileSync(path.join(data, name), 'utf8')); } catch { return null; } };

// files: [{ file, bytes }] relative to the root. data: { library, removed, scanned } (library.json, kirtan-removed.json, local-library.json).
function build(files, { library = null, removed = null, scanned = null } = {}, rules = RULES) {
  const size = new Map(files.map((f) => [f.file, f.bytes]));
  const out = { items: [], paath: [], more: [], left: { deleted: [], copies: [], broken: [], notKirtan: [], missing: [] } };
  const gone = new Set([...((removed && removed.removed) || []).map((r) => r.id), ...((removed && removed.gone) || [])]);
  // What he deleted: ragis with nothing left, and the Shabads he deleted of the others.
  const kirtan = ((library && library.tracks) || []).filter((t) => t.heading === 'Kirtan and Shabads');
  const stays = new Set(), off = new Map(), listed = new Map();
  for (const t of kirtan) {
    const k = nameKey(t.artist), dead = gone.has(`library:${t.id}`), title = KL.titleKey(t.title, t.artist);
    if (!dead) stays.add(k);
    if (!off.has(k)) off.set(k, new Set());
    if (dead) off.get(k).add(title); else if (title) { const m = listed.get(`${k}|${title}`) || []; m.push(`library:${t.id}`); listed.set(`${k}|${title}`, m); }
  }
  const wasDeleted = (ragi, title) => { const k = nameKey(ragi), s = off.get(k), t = KL.titleKey(title, ragi); return !!s && s.size > 0 && (!stays.has(k) || (!!t && !DATED.test(title) && s.has(t) && !listed.has(`${k}|${t}`))); };

  // A file he deleted as one of his own (local:<id>), or a name he does not want: never listed again, whatever it is.
  const refused = (file) => (rules.NOT_WANTED && rules.NOT_WANTED.test(file)) || gone.has(`local:${id('kirtan', file)}`);
  const inDir = (file, dir) => file.startsWith(`${dir}/`);
  const used = new Map(); // file -> true, and the second-copy check: title words with a size that differs by a tag only
  const seen = [];
  // titleKey leaves numbers out, so they are added back: two days, or two parts, are never one recording.
  const copyKey = (title, ragi) => `${KL.titleKey(title, ragi) || squash(title).toLowerCase()}|${(title.match(/\d+/g) || []).join(' ')}`;
  const isCopy = (title, bytes, ragi) => { const k = copyKey(title, ragi); return seen.some((s) => s.k === k && Math.abs(s.bytes - bytes) < 8192); };
  const claimed = new Set();
  function add(file, ragi, title) {
    if (used.has(file) || !size.has(file)) return;
    used.set(file, true);
    if (refused(file) || (rules.NOT_WANTED && rules.NOT_WANTED.test(ragi))) return void out.left.deleted.push(file);
    const bytes = size.get(file);
    if (bytes < LEAST) return void out.left.broken.push(file);
    if (rules.SKIP.some((re) => re.test(file))) return void out.left.copies.push(file);
    if (rules.NOT_KIRTAN.test(file.split('/').pop()) || rules.NOT_KIRTAN.test(title)) return void out.left.notKirtan.push(file);
    if (wasDeleted(ragi, title)) return void out.left.deleted.push(file);
    if (isCopy(title, bytes, ragi)) return void out.left.copies.push(file);
    seen.push({ k: copyKey(title, ragi), bytes });
    // One link of the same Shabad by the same ragi: our copy takes its place, with its raga (owner, 20 Dec 2026). Two or more: none.
    const key = `${nameKey(ragi)}|${KL.titleKey(title, ragi)}`, same = KL.titleKey(title, ragi) && !DATED.test(title) ? listed.get(key) || [] : [];
    const replaces = same.length === 1 && !claimed.has(same[0]) ? same : [];
    replaces.forEach((x) => claimed.add(x));
    out.items.push({ id: id('kirtan', file), file, ragi, title: title.slice(0, 200), swap: '', replaces, bytes });
  }

  // 1. Paath and its parts, by bani and reciter.
  const paathFiles = new Set(), paathSizes = new Map();
  for (const p of rules.PAATH) {
    if (!size.has(p.file)) { out.left.missing.push(p.file); continue; }
    paathFiles.add(p.file);
    const bytes = size.get(p.file);
    if (bytes < LEAST && !(rules.WHOLE || []).some((re) => re.test(p.file))) { out.left.broken.push(p.file); continue; }
    for (const b of p.bani) {
      if ((paathSizes.get(bytes) || []).includes(b)) { out.left.copies.push(p.file); continue; }
      paathSizes.set(bytes, [...(paathSizes.get(bytes) || []), b]);
      out.paath.push({ id: id(`paath ${b}`, p.file), file: p.file, baniId: b, title: p.title, reciter: p.reciter, bytes });
    }
  }
  const sung = (file) => /asa di va+r/i.test(file) && /Darshan Singh/.test(file); // his Asa di Vaar stays with his kirtan too
  for (const f of paathFiles) if (!sung(f)) used.set(f, true);

  // A talk inside a ragi's folder that step 5 lists (Bhai Guriqbal Singh's katha) is left for it.
  const inMore = (file) => (rules.MORE || []).some((r) => inDir(file, r.dir) && r.only && r.only.test(file));

  // 2. One folder, one ragi. A folder inside another has its own row before it.
  for (const r of rules.RAGIS) for (const f of files) {
    if (used.has(f.file) || !inDir(f.file, r.dir) || inMore(f.file)) continue;
    if (r.least && f.bytes < r.least && f.bytes >= LEAST) { used.set(f.file, true); out.left.notKirtan.push(f.file); continue; }
    add(f.file, r.ragi, TITLES[r.kind || 'plain'](stem(f.file)));
  }
  // 3. What the names in the Sisganj folder say.
  for (const k of rules.KIRTAN) if (size.has(k.file)) add(k.file, k.ragi, k.title); else out.left.missing.push(k.file);
  // 4. The recordings scan-gurmat.mjs named from their tags; the ones with a ragi first, so a copy without one is the copy.
  const rest = ((scanned && scanned.items) || []).map((x) => {
    const file = `Gurmat/${x.file}`, fix = rules.FIX.find(([re]) => re.test(x.file));
    if (fix) return { file, ragi: fix[1], title: fix[2] };
    const known = x.ragi !== 'Ragi not identified', named = rules.NAMED.find(([re]) => re.test(x.file));
    const ragi = known ? rules.SAME[x.ragi.toLowerCase()] || x.ragi : named ? named[1] : rules.NOT_KNOWN;
    let title = plain(String(x.title).replace(/^(KK\d|SS\d|KJ\d)\s*-\s*/, '').replace(/^Gurbani - /, '').replace(/ - Shabad Gurbani Kirtan.*$/, ''));
    if (/^\(?\d*\)?$/.test(title) || /flash player|^track ?\d+$/i.test(title) || nameKey(title) === nameKey(x.ragi)) title = '';
    if (!title || nameKey(title) === 'niranjan') { const s = plain(stem(file).replace(/^.*? - /, '')); title = /^\(?\d*\)?$|flash player|ondemand/i.test(s) || !s ? `Shabad (title not known), ${stem(file).replace(/^.*[-(]\s*/, '').replace(/[()]/g, '').trim() || '1'}` : s; }
    return { file, ragi, title };
  });
  for (const x of rest.filter((r) => r.ragi !== rules.NOT_KNOWN)) add(x.file, x.ragi, x.title);
  for (const x of rest.filter((r) => r.ragi === rules.NOT_KNOWN)) add(x.file, x.ragi, x.title);

  // 5. The other kinds (katha, a second Sehaj Paath, simran, banis with no number): one folder of the rules, one series of one person.
  const num = (f) => Number((/\d+/.exec(stem(f)) || [NaN])[0]);
  const heard = new Map(); // the same file name with the same size (a tag apart) in another folder is one recording
  const natural = (a, b) => a.file.localeCompare(b.file, 'en', { numeric: true });
  for (const r of rules.MORE || []) {
    const here = files.filter((f) => inDir(f.file, r.dir) && !used.has(f.file) && (!r.only || r.only.test(f.file.slice(r.dir.length + 1))) && !(r.not && r.not.test(f.file.slice(r.dir.length + 1)))).sort(natural);
    const batch = [];
    const from = Math.min(...here.map((f) => num(f.file)).filter(Number.isFinite));
    for (const f of here) {
      used.set(f.file, true);
      if (refused(f.file)) { out.left.deleted.push(f.file); continue; }
      if (f.bytes < (r.least || LEAST)) { out.left.broken.push(f.file); continue; }
      const key = `${r.by}|${r.kind}|${stem(f.file).toLowerCase()}`, same = heard.get(key) || [];
      if (same.some((b) => Math.abs(b - f.bytes) < 8192) || (r.kind === 'simran' && batch.some((x) => x.bytes === f.bytes))) { out.left.copies.push(f.file); continue; }
      heard.set(key, [...same, f.bytes]);
      const name = stem(f.file), ang = /^\d{4}(\d{4})-Pankti-(\d+)-?\s*(.*?)\s*Z?$/.exec(name);
      const title = r.title === 'part' ? `Part ${num(f.file) - from + 1}` : r.title === 'ang' && ang ? [`Ang ${Number(ang[1])}`, Number(ang[2]) ? `line ${Number(ang[2])}` : '', ang[3].replace(/-0*/, ' ').replace(/-/g, ' ')].filter(Boolean).join(', ')
        : typeof r.title === 'function' ? squash(r.title(name)).replace(/^[a-z]/, (c) => c.toUpperCase()) : plain(name.replace(/_\d$/, ''));
      batch.push({ id: id(r.kind, f.file), file: f.file, kind: r.kind, by: r.by, series: r.series, title: title.slice(0, 200), bytes: f.bytes });
    }
    // A title made by the rule says the order (Pauri 2 before Pauri 10, Part 1 before Part 2); the others keep the order of their files.
    if (typeof r.title === 'function') batch.sort((a, b) => a.title.localeCompare(b.title, 'en', { numeric: true }));
    out.more.push(...batch);
  }

  // Two recordings of one ragi with the same title: told apart by a number, as on a tape.
  const n = new Map();
  for (const it of out.items) { const k = `${it.ragi}|${it.title.toLowerCase()}`, c = (n.get(k) || 0) + 1; n.set(k, c); if (c > 1) it.title = `${it.title} (${c})`; }
  return out;
}

function main(argv) {
  const opt = (k) => { const i = argv.indexOf(`--${k}`); return i >= 0 ? argv[i + 1] : ''; };
  const root = opt('root'), data = opt('data');
  if (!root || !data || !path.isAbsolute(root) || !fs.existsSync(path.join(data, 'library.json'))) { console.error('Usage: node scripts/own-recordings.js --root L:\\ --data <DATA_DIR with library.json> [--write]'); return 1; }
  const files = RULES.SCAN.flatMap((d) => (d === 'Gurbani App Data' ? RULES.RAGIS.filter((r) => r.dir.startsWith(`${d}/`)).map((r) => r.dir) : [d])).filter((d, i, a) => !a.some((x, j) => j !== i && d.startsWith(`${x}/`))).flatMap((d) => walk(root, d));
  const r = build(files, { library: read(data, 'library.json'), removed: read(data, 'kirtan-removed.json'), scanned: read(data, 'local-library.json') });
  const by = (list, k) => [...list.reduce((m, x) => m.set(x[k], (m.get(x[k]) || 0) + 1), new Map())].sort((a, b) => b[1] - a[1]);
  console.log(`Recordings found: ${files.length}`);
  console.log(`Kirtan: ${r.items.length}, by ${by(r.items, 'ragi').length} ragis (${r.items.filter((x) => x.replaces.length).length} take the place of an outside link of the same Shabad)`);
  for (const [name, c] of by(r.items, 'ragi')) console.log(`  ${String(c).padStart(4)}  ${name}`);
  console.log(`Paath: ${r.paath.length}, of ${by(r.paath, 'baniId').length} banis`);
  console.log(`Other kinds: ${r.more.length}`);
  for (const [name, c] of by(r.more.map((x) => ({ who: `${x.kind}: ${x.by || 'not named'}` })), 'who')) console.log(`  ${String(c).padStart(4)}  ${name}`);
  console.log(`Left out: deleted by you ${r.left.deleted.length}, second copies ${r.left.copies.length}, broken downloads ${r.left.broken.length}, talks and songs ${r.left.notKirtan.length}, not found ${r.left.missing.length}`);
  if (!argv.includes('--write')) { console.log('Nothing written (add --write).'); return 0; }
  if (!r.items.length) { console.error('No recording found, so nothing was written.'); return 1; }
  // As the server will look for them: a list whose files it would refuse is never written (29 Dec 2026: every one was refused).
  const made = KL.cleanFile({ format: KL.FORMAT, root, items: r.items, paath: r.paath, more: r.more }), all = [...made.items, ...made.paath, ...made.more];
  const cannot = all.filter((x) => { const file = KL.fileOf(made.root, x.file); return !file || !fs.existsSync(file); });
  console.log(`Can be played by the server: ${all.length - cannot.length} of ${all.length}`);
  if (cannot.length > all.length / 10) { console.error(`The server could not play ${cannot.length} of them, so nothing was written. First: ${cannot[0].file}`); return 1; }
  const out = path.join(data, KL.FILE);
  if (fs.existsSync(out)) fs.copyFileSync(out, `${out}.bak`);
  writeAtomic(out, JSON.stringify({ format: KL.FORMAT, root, madeAt: new Date().toISOString(), items: r.items, paath: r.paath, more: r.more }));
  console.log(`Written: ${out}`);
  return 0;
}
module.exports = { build, TITLES, walk, main };
if (require.main === module) process.exit(main(process.argv.slice(2)));
