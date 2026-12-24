// Read-only: reads SikhLive.com index pages with the app's own reader (backend/pageaudio.js) and prints every folder or
// recording whose name matches a pattern, to find where "Bhai Gurdas Ji Vaaran" folders are.
//   node scripts/probe-sikhlive-folders.js <pattern> <page> [...]    (depth 2 below each page)
const pa = require('../backend/pageaudio');
const re = new RegExp(process.argv[2], 'i');
const reader = pa.create();
const seen = new Set();
async function walk(url, depth, trail) {
  if (seen.has(url) || seen.size > 120) return;
  seen.add(url);
  const r = await reader.read(url, { fresh: true });
  if (r.status !== 200) { console.log('  ', r.status, decodeURIComponent(url).slice(-90)); return; }
  const b = r.body;
  for (const f of b.folders) if (re.test(f.title + decodeURIComponent(f.url))) console.log('FOLDER', f.title, '->', decodeURIComponent(f.url));
  for (const t of b.tracks) if (re.test(t.title + decodeURIComponent(t.audio))) console.log('TRACK ', t.title, '->', decodeURIComponent(t.audio));
  if (depth > 0) for (const f of b.folders.slice(0, 60)) await walk(f.url, depth - 1, trail + '/' + f.title);
}
(async () => { for (const u of process.argv.slice(3)) await walk(u, 2, ''); console.log('pages read', seen.size); })();
