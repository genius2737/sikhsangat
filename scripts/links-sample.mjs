// Read-only sample: asks the running app's own /api/page-audio for a few pages of every list and prints what the app
// would show (tracks by kind, folders, old Flash player, or the error). One request at a time with a pause; nothing is
// stored. Usage: node scripts/links-sample.mjs [baseUrl] [perList] [all]
import fs from 'node:fs';
const base = (process.argv[2] || 'http://127.0.0.1:4101').replace(/\/$/, '');
const per = Number(process.argv[3] || 5);
const all = process.argv[4] === 'all';
const LISTS = ['kirtan_links', 'katha_links', 'videos_links', 'speeches_links', 'dhadi_links', 'paath_links', 'history_links', 'amritvela_links', 'rakhya_links', 'meditative_links'];
const out = [];
for (const list of LISTS) {
  let items = [];
  try { items = (await (await fetch(`${base}/api/links/${list}`)).json()).items || []; } catch { /* skip */ }
  const pick = all ? items : items.filter((_, i) => i % Math.max(1, Math.floor(items.length / per)) === 0).slice(0, per);
  for (const it of pick) {
    const row = { list, title: it.title, url: it.url };
    const host = new URL(it.url).hostname;
    if (!/(play\.sikhnet\.com|sikhlive\.com)$/.test(host)) { row.result = 'not a recordings page (host ' + host + ')'; out.push(row); continue; }
    try {
      const r = await fetch(`${base}/api/page-audio?url=${encodeURIComponent(it.url)}`, { signal: AbortSignal.timeout(30000) });
      const j = await r.json().catch(() => ({}));
      const kinds = {};
      for (const t of j.tracks || []) kinds[t.kind] = (kinds[t.kind] || 0) + 1;
      row.status = r.status; row.kinds = kinds; row.folders = (j.folders || []).length; row.oldPlayer = j.oldPlayer || '';
      row.result = r.status !== 200 ? `error ${r.status}` : (j.tracks || []).length ? 'plays' : j.oldPlayer ? 'flash only' : (j.folders || []).length ? 'folders only' : 'empty';
    } catch (e) { row.result = 'fail ' + String(e.message).slice(0, 40); }
    out.push(row);
    await new Promise((r) => setTimeout(r, 700));
  }
}
const sum = {};
for (const r of out) { const k = r.list + ' | ' + r.result; sum[k] = (sum[k] || 0) + 1; }
console.log(JSON.stringify(sum, null, 1));
if (process.env.SAMPLE_OUT) fs.writeFileSync(process.env.SAMPLE_OUT, JSON.stringify(out, null, 1));
else for (const r of out.filter((x) => x.result !== 'plays')) console.log(r.list, r.result, r.url);
