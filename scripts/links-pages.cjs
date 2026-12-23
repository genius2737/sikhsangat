// Read-only: reads the SikhLive.com video and speech pages once each, gently (one at a time, 1.5 s apart), with the app's own
// reader (backend/pageaudio.js), and says which still play nothing in the app. Nothing is stored. Output: links-pages.json.
// Usage: node scripts/links-pages.cjs
const fs = require('fs');
const path = require('path');
const pa = require('../backend/pageaudio.js');
const seed = (n) => JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'data', 'seed', n + '.json'), 'utf8'));
(async () => {
  const rows = [...seed('videos_links'), ...seed('speeches_links')].filter((r) => /sikhlive\.com/.test(r.url));
  const out = [];
  let i = 0;
  for (const r of rows) {
    const reader = pa.create();
    const a = await reader.read(r.url, { client: 'audit-' + i++ });
    const b = a.body || {};
    const kinds = {};
    for (const t of b.tracks || []) kinds[t.kind] = (kinds[t.kind] || 0) + 1;
    const result = a.status !== 200 ? 'error ' + a.status : (b.tracks || []).length ? 'plays' : b.oldPlayer ? 'flash only' : (b.folders || []).length > 10 ? 'no player on page' : 'empty';
    out.push({ list: r.section, id: r.id, title: r.title, url: r.url, result, kinds });
    await new Promise((x) => setTimeout(x, 1500));
  }
  fs.writeFileSync(process.env.PAGES_OUT || 'links-pages.json', JSON.stringify(out, null, 1));
  const sum = {};
  for (const o of out) sum[o.result] = (sum[o.result] || 0) + 1;
  console.log(JSON.stringify(sum));
})();
