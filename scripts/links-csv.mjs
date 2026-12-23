// Builds docs/links-not-inapp.csv: every link or source that still cannot play inside the app, with the reason.
// Inputs (made by the read-only scripts): links-audit.rows.json (scripts/links-audit.mjs) and links-pages.json
// (scripts/links-pages.cjs). Changes no approval status and no data. Usage: node --no-warnings scripts/links-csv.mjs
import fs from 'node:fs';
import { planLink, appScreen } from '../src/links/plan.ts';
import { opensAsRecordings } from '../src/pageaudio/logic.ts';

const rows = JSON.parse(fs.readFileSync('links-audit.rows.json', 'utf8'));
const pages = fs.existsSync('links-pages.json') ? JSON.parse(fs.readFileSync('links-pages.json', 'utf8')) : [];
const flash = new Set(pages.filter((p) => p.result === 'flash only').map((p) => p.url));
const host = (u) => { try { return new URL(u).hostname; } catch { return ''; } };
const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
const out = [['list', 'title', 'url', 'source', 'visible_in_running_app', 'reason', 'inside_the_app_when_shown']];

const HIDDEN = 'Not in the running app\'s public list (held back by the server: waiting for approval, a switch, or not loaded yet). Approval status left unchanged.';
for (const r of rows) {
  const h = host(r.url);
  const plan = planLink(r.url, 'web');
  const rec = opensAsRecordings(r.url) || !!appScreen(r.url);
  const inside = rec ? 'Recordings screen with the source\'s own official player' : plan === 'embed' ? 'official embedded player' : plan === 'play' ? 'app player' : 'phone app viewer only';
  let reason = '';
  let note = inside;
  if (flash.has(r.url)) { reason = 'The page\'s only player is the old Flash player (.swf/.flv); no browser or phone plays it, and it does not play on the source\'s own site either. The app says so.'; note = 'No: nothing to play'; }
  else if (h === 'www.sikh-history.com') { reason = 'Reading page, not audio. The site answers automated checks with HTTP 403 (Cloudflare), so its framing headers cannot be read; the website never frames another site\'s page. Opens in the phone app\'s viewer or the app\'s saved copy when one exists.'; note = 'Phone viewer or saved copy'; }
  else if (!rec && plan === 'external') { reason = `No official player or embed exists for ${h} that the app is allowed to use; its page is not framed by the website.`; note = 'No: phone app viewer only'; }
  else if (!r.live) { reason = HIDDEN; }
  else continue;
  if (!r.live && !reason.startsWith('Not in')) reason = `${HIDDEN} Also: ${reason}`;
  out.push([r.list, r.title, r.url, h, r.live ? 'yes' : 'no', reason, note]);
}
fs.writeFileSync('docs/links-not-inapp.csv', out.map((l) => l.map(q).join(',')).join('\n') + '\n');
console.log('rows written', out.length - 1);
