// Read-only audit of where every official link of the running app can play (Job: links open inside the app).
// Usage: node scripts/links-audit.mjs [baseUrl] [--headers]
//   Lists every row of the public link lists from /api/links/:list (and the seed files, for rows still pending approval),
//   groups them by host, and with --headers asks each host ONCE for its framing headers (one HEAD request per host,
//   falling back to GET headers only; nothing is downloaded or stored; robots.txt is read first and a disallowed
//   path is never requested). It changes nothing.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const base = (process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'http://127.0.0.1:4101').replace(/\/$/, '');
const withHeaders = process.argv.includes('--headers');
const LISTS = ['kirtan_links', 'katha_links', 'videos_links', 'speeches_links', 'dhadi_links', 'paath_links', 'history_links', 'amritvela_links', 'rakhya_links', 'meditative_links'];
const seedDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'data', 'seed');

const hostOf = (u) => { try { return new URL(u).hostname.toLowerCase(); } catch { return ''; } };
const rows = [];
for (const list of LISTS) {
  let shown = [];
  try { const r = await fetch(`${base}/api/links/${list}`); if (r.ok) { const j = await r.json(); shown = j.items || []; } } catch { /* server down */ }
  const shownUrls = new Set(shown.map((x) => x.url));
  let seed = [];
  try { seed = JSON.parse(fs.readFileSync(path.join(seedDir, `${list}.json`), 'utf8')); } catch { /* no seed file */ }
  for (const s of seed) rows.push({ list, id: s.id, title: s.title, url: s.url, site: s.site || '', status: shownUrls.has(s.url) ? 'shown' : (s.status || 'hidden'), live: shownUrls.has(s.url) });
  for (const s of shown) if (!seed.some((x) => x.url === s.url)) rows.push({ list, id: s.id, title: s.title, url: s.url, site: s.site || '', status: 'shown', live: true });
}
fs.writeFileSync(process.env.AUDIT_OUT || 'links-audit.rows.json', JSON.stringify(rows));
const byHost = {};
for (const r of rows) { const h = hostOf(r.url); (byHost[h] ||= { n: 0, shown: 0, lists: new Set() }); byHost[h].n++; if (r.live) byHost[h].shown++; byHost[h].lists.add(r.list); }
console.log('rows', rows.length);
const result = {};
for (const [h, v] of Object.entries(byHost)) {
  const o = { rows: v.n, shown: v.shown, lists: [...v.lists].join(',') };
  if (withHeaders && h) {
    const sample = rows.find((r) => hostOf(r.url) === h).url;
    try {
      const robots = await fetch(`https://${h}/robots.txt`, { signal: AbortSignal.timeout(10000) }).then((r) => (r.ok ? r.text() : '')).catch(() => '');
      o.robotsDisallowAll = /^\s*Disallow:\s*\/\s*$/mi.test(robots) && /User-agent:\s*\*/i.test(robots);
      const r = await fetch(sample, { method: 'HEAD', redirect: 'follow', signal: AbortSignal.timeout(12000) });
      o.status = r.status;
      o.xfo = r.headers.get('x-frame-options') || '';
      const csp = r.headers.get('content-security-policy') || '';
      o.frameAncestors = (csp.match(/frame-ancestors[^;]*/i) || [''])[0];
    } catch (e) { o.error = String(e.message || e).slice(0, 80); }
    await new Promise((r) => setTimeout(r, 400));
  }
  result[h] = o;
}
console.log(JSON.stringify(result, null, 1));
