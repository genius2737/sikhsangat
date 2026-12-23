// Read-only: how the website build treats each link row (uses the app's own rules, no network).
// Run scripts/links-audit.mjs first (writes links-audit.rows.json). Usage: node scripts/links-classify.mjs
import fs from 'node:fs';
import { planLink, deadOnWeb, appScreen } from '../src/links/plan.ts';
import { opensAsRecordings } from '../src/pageaudio/logic.ts';
const rows = JSON.parse(fs.readFileSync('links-audit.rows.json', 'utf8'));
const sum = {};
const bad = [];
for (const r of rows) {
  const web = planLink(r.url, 'web');
  const how = opensAsRecordings(r.url) ? 'recordings' : appScreen(r.url) ? 'app screen' : web;
  const dead = deadOnWeb('web', r.url);
  const k = `${r.list} | ${how}${dead ? ' | DEAD on web' : ''}`;
  sum[k] = (sum[k] || 0) + 1;
  if (dead) bad.push(r);
}
console.log(JSON.stringify(sum, null, 1));
console.log('dead on web:', bad.length);
for (const b of bad.slice(0, 15)) console.log(b.list, b.url);
