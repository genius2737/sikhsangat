// Builds docs/links-not-inapp.csv: every link or source that still cannot play or show inside the app on some platform,
// or that the running app does not list, with the reason. Read-only: changes no approval status and no data.
// Inputs: links-audit.rows.json (scripts/links-audit.mjs: the eight official link lists, shown and held-back rows),
// optional links-pages.json (scripts/links-pages.cjs), and a running server for Radio, News, Vyakhya and Sources.
// The radio rows the server holds back are read from the data folder given (read only).
//   node --no-warnings scripts/links-csv.mjs [baseUrl] [dataDir]
// 24 Dec 2026: the website shows a page inside the app in a frame where the site's own headers allow it
// (src/links/webFrame.ts); such rows are inside the app on every platform and are not listed.
import fs from 'node:fs';
import path from 'node:path';
import { planLink, appScreen } from '../src/links/plan.ts';
import { resolveMedia } from '../src/links/embed.ts';
import { opensAsRecordings } from '../src/pageaudio/logic.ts';
import { framesOnWeb, notFramedReason } from '../src/links/webFrame.ts';

const args = process.argv.slice(2);
const base = (args[0] || 'http://127.0.0.1:4101').replace(/\/$/, '');
const dataDir = args[1] || '';
const rows = JSON.parse(fs.readFileSync('links-audit.rows.json', 'utf8'));
const pages = fs.existsSync('links-pages.json') ? JSON.parse(fs.readFileSync('links-pages.json', 'utf8')) : [];
const flash = new Set(pages.filter((p) => p.result === 'flash only').map((p) => p.url));
const host = (u) => { try { return new URL(u).hostname; } catch { return ''; } };
const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
const out = [['list', 'title', 'url', 'source', 'visible_in_running_app', 'reason', 'inside_the_app_when_shown']];

const HIDDEN = 'Not in the running app\'s public list (held back by the server: waiting for the owner\'s approval, a switch, or not loaded yet). Approval status left unchanged.';
// Where a page that is not media, not an official player and not our own screen ends up on each platform.
function pageOutcome(url) {
  if (framesOnWeb(url)) return null; // inside the app everywhere: phone viewer, website frame
  const why = notFramedReason(url) || `${host(url)} is not on the list of sites checked to allow being shown inside another site (src/links/webFrame.ts).`;
  return { reason: `Website: ${why} The website leaves the row out or shows a card saying so (no button). Phone app: opens inside the app's own viewer (react-native-webview).`, note: 'Phone app viewer only' };
}
const add = (list, title, url, live, reason, note) => out.push([list, title, url, host(url), live ? 'yes' : 'no', reason, note]);

// 1. The eight official link lists.
for (const r of rows) {
  const plan = planLink(r.url, 'web');
  const rec = opensAsRecordings(r.url) || !!appScreen(r.url);
  const inside = rec ? 'Recordings screen with the source\'s own official player' : plan === 'embed' ? 'official embedded player' : plan === 'play' ? 'app player' : framesOnWeb(r.url) ? 'phone viewer; website frame' : 'phone app viewer only';
  let reason = '';
  let note = inside;
  if (flash.has(r.url)) { reason = 'The page\'s only player is the old Flash player (.swf/.flv); no browser or phone plays it, and it does not play on the source\'s own site either. The app says so.'; note = 'No: nothing to play'; }
  else if (!rec && plan === 'external') { const p = pageOutcome(r.url); if (p) { reason = p.reason; note = p.note; } }
  if (!reason && r.live) continue;
  if (!r.live) reason = reason ? `${HIDDEN} Also: ${reason}` : HIDDEN;
  add(r.list, r.title, r.url, r.live, reason, note);
}

// 2. Radio: a station is listed only when it plays inside the app (our player for an https stream, or YouTube's
// official player); rows the server holds back are read from the data folder.
const get = async (p) => { try { const r = await fetch(`${base}${p}`); return r.ok ? r.json() : null; } catch { return null; } };
const arr = (j) => (Array.isArray(j) ? j : j && Array.isArray(j.items) ? j.items : []);
const radio = arr(await get('/api/radio'));
const shownRadio = new Set(radio.map((s) => s.id));
const stationPlays = (s) => {
  const st = s.stream ? resolveMedia(s.stream, { stream: 'any' }) : null;
  if (st && st.kind === 'native-audio' && st.https) return 'app player (https stream)';
  const e = resolveMedia(s.embed || s.url);
  return e.kind === 'official-embed' ? 'official embedded player' : '';
};
for (const s of radio) {
  const how = stationPlays(s);
  if (!how) add('radio', s.name, s.stream || s.url, true, 'Listed but has no https stream and no official player: the app cannot play it inside.', 'No');
}
let liveRadio = [];
if (dataDir) { try { liveRadio = JSON.parse(fs.readFileSync(path.join(dataDir, 'radio.json'), 'utf8')); } catch { /* none */ } }
for (const s of liveRadio) {
  if (shownRadio.has(s.id)) continue;
  const how = stationPlays(s);
  const extra = how ? `It would play inside the app (${how}) once shown.` : s.stream ? `Its stream (${s.stream}) is not an https stream the app can play.` : 'It has no stream; a station with only a website is not listed (owner, 30 Nov 2026).';
  add('radio', s.name, s.stream || s.url, false, `Status "${s.status}" in the data: ${HIDDEN} ${extra}`, how || 'No');
}

// 3. News, Vyakhya and Sources: pages.
for (const [list, field, titleOf] of [['news', 'link', (x) => x.title], ['vyakhya', 'url', (x) => x.title], ['sources', 'url', (x) => x.name]]) {
  for (const x of arr(await get(`/api/${list}`))) {
    const url = x[field];
    if (!url) continue;
    const plan = planLink(url, 'web');
    if (plan === 'play' || plan === 'embed' || opensAsRecordings(url) || appScreen(url)) continue;
    const p = pageOutcome(url);
    if (!p) continue;
    // News on the website: the paper's own headline card (StoryCard) instead of the page.
    const reason = list === 'news' ? p.reason.replace('leaves the row out or shows a card saying so (no button)', 'shows the headline as the paper gave it, with a line saying the page cannot be shown here') : p.reason;
    add(list, titleOf(x), url, true, reason, p.note);
  }
}

fs.writeFileSync('docs/links-not-inapp.csv', out.map((l) => l.map(q).join(',')).join('\n') + '\n');
const by = {};
for (const l of out.slice(1)) { const k = `${l[0]} ${l[4] === 'yes' ? 'shown' : 'held back'}`; by[k] = (by[k] || 0) + 1; }
console.log('rows written', out.length - 1, JSON.stringify(by));
