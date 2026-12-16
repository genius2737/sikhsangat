// Which ragi values are not a person, and what the source's own page says. Writes docs/ragi-not-a-name.csv and
// backend/ragi-page-credits.json (the credits the server applies once). Reads a data folder, never writes it.
//   node scripts/ragis/not-a-name.cjs <data folder>      pages already in the JSON are not fetched again
// One page at a time with a pause; only the "Artist:" line is kept. Safe to run twice.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', '..');
const B = (m) => require(path.join(root, 'backend', m));
const library = B('library'), artists = B('artists'), raginames = B('raginames'), { csvCell } = { csvCell: (v) => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v)) };

const dir = process.argv[2];
if (!dir) { console.error('usage: node scripts/ragis/not-a-name.cjs <data folder>'); process.exit(1); }
const read = (f, d) => { try { return JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch { return d; } };
const outJson = path.join(root, 'backend', 'ragi-page-credits.json');
let previous = {}; try { previous = JSON.parse(fs.readFileSync(outJson, 'utf8')); } catch {}

const lib = library.checkLibrary(read('library.json'));
const removed = read('kirtan-removed.json', {});
const off = new Set([...(removed.removed || []).map((r) => r.id), ...(removed.gone || [])]);
const merges = raginames.create(dir); // the default merge, or the data folder's own
const tracks = lib.tracks.filter((t) => !off.has(`library:${t.id}`));
const credits = artists.resolveAll(tracks, read('library-credits.json', {}), { tidy: (x) => x });
const index = library.buildIndex({ ...lib, tracks }, read('library-settings.json', {}), read('library-credits.json', {}), { nameOf: merges.nameOf, moved: () => false, canon: merges.canon });
const bases = new Map(index.ragiNames().map((x) => [`library:${x.id}`, x.base]));
const rows = read('kirtan.json', []).filter((r) => !off.has(`list:${r.id}`));
for (const r of rows) bases.set(`list:${r.id}`, String(r.artist || '').trim());
const entries = [
  ...index.everyTrack().map((t) => ({ id: `library:${t.id}`, title: t.title, ragi: t.artist, page: t.page || '', album: t.album || '' })),
  ...rows.map((r) => ({ id: `list:${r.id}`, title: String(r.title || ''), ragi: merges.nameOf(`list:${r.id}`, String(r.artist || '').trim()), page: String(r.url || ''), album: '' })),
];

const artistLine = (html) => { const m = /Artist\s*:?\s*(?:<[^>]*>\s*)*([^<\r\n]{2,120})/i.exec(html); return m ? m[1].replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim() : ''; };
(async () => {
  const pages = { ...(previous.pages || {}) };
  const want = [...new Set(raginames.scan(entries, { canon: merges.canon }).map((r) => r.page).filter((p) => /^https:\/\/(www\.)?sikhlive\.com\//i.test(p) && !(p in pages)))].slice(0, 400);
  let failed = 0;
  for (const [i, url] of want.entries()) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (read-only credit check)' }, signal: AbortSignal.timeout(30000) });
      if (res.ok) pages[url] = artistLine(await res.text()); else failed++;
    } catch { failed++; }
    if (i % 20 === 0) console.log(`page ${i + 1} of ${want.length}`);
    await new Promise((r) => setTimeout(r, 1500));
  }
  const found = raginames.scan(entries, { pageCredits: pages, canon: merges.canon });
  // Applied by itself: a suggestion from the source, for a value that is wrong for more than being rare.
  const auto = found.filter((r) => r.suggested && r.why.some((w) => !/very few/.test(w)));
  const items = auto.flatMap((r) => r.ids.map((id) => ({ id, base: bases.get(id), name: r.suggested, why: r.confidence === 'high' ? 'source page credit' : 'the other tracks of the page' })));
  fs.writeFileSync(outJson, JSON.stringify({ batch: 'source-2026-12-16', pages, items }, null, 1) + '\n');
  const csv = [['ragi value', 'track count', 'example titles', 'source page', 'suggested ragi', 'confidence', 'applied', 'why flagged'],
    ...found.map((r) => [r.value, r.count, r.titles.join('; '), r.page, r.suggested, r.confidence, auto.includes(r) ? 'automatically' : 'for the owner', r.why.join('; ')])];
  fs.writeFileSync(path.join(root, 'docs', 'ragi-not-a-name.csv'), '\ufeff' + csv.map((r) => r.map(csvCell).join(',')).join('\r\n') + '\r\n');
  console.log({ library: tracks.length, listRows: rows.length, pagesFetched: want.length, failed, rows: found.length, autoRows: auto.length, autoTracks: items.length,
    ownerRows: found.length - auto.length, ownerTracks: found.filter((r) => !auto.includes(r)).reduce((n, r) => n + r.count, 0),
    canonicalTracks: entries.filter((e) => e.ragi === raginames.OWNER_CANONICAL).length, byMergeOnly: index.ragiNames().filter((x) => x.artist !== x.base).length });
})();
