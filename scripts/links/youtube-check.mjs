// Checks the YouTube rows of the link lists: is the video there, and may it play inside the app?
//   node scripts/links/youtube-check.mjs videos_links speeches_links [--write]
// Two plain requests a video: oEmbed (400, 401, 403 or 404: gone, private or embedding refused) and the embed page the
// app's own player opens, with the status YouTube gives there. The watch page is not used: YouTube may answer it with
// "Sign in to confirm you're not a bot" on a server, which says nothing about the video. This proves that the video is
// there and may be embedded; hearing and seeing it is for a person's own phone or computer. --write puts the result in the row's checked and checkedOn; a row that fails becomes "needs review"
// (never deleted). Nothing is downloaded or copied.
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const args = process.argv.slice(2), write = args.includes('--write');
const day = new Date().toISOString().slice(0, 10);
const get = (url) => {
  // curl: it follows the machine's own proxy settings.
  try {
    const out = execFileSync('curl', ['-sS', '-m', '30', '-e', 'https://sangat-saathi.genius2737.workers.dev/', '-H', 'Accept-Language: en', '-w', '\n%{http_code}', url], { maxBuffer: 32e6 }).toString();
    const at = out.lastIndexOf('\n');
    return { status: Number(out.slice(at + 1)), body: out.slice(0, at) };
  } catch (e) { return { status: 0, body: '', error: e.message }; }
};
let bad = 0;
for (const list of args.filter((a) => !a.startsWith('--'))) {
  const file = new URL(`../../src/data/seed/${list}.json`, import.meta.url);
  const rows = JSON.parse(readFileSync(file, 'utf8'));
  for (const r of rows) {
    const id = (/^https:\/\/www\.youtube\.com\/watch\?v=([\w-]{11})$/.exec(r.url) || [])[1];
    if (!id) continue;
    const o = get(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(r.url)}`);
    let who = '', title = '';
    try { const j = JSON.parse(o.body); who = j.author_name; title = j.title; } catch { /* not JSON: it failed */ }
    const page = get(`https://www.youtube-nocookie.com/embed/${id}`).body.replaceAll('\\"', '"');
    const state = (/"previewPlayabilityStatus":\{"status":"([A-Z_]+)"/.exec(page) || [])[1] || 'unknown';
    const embed = (/"playableInEmbed":(true|false)/.exec(page) || [])[1] || 'unknown';
    const ok = o.status === 200 && !!who && embed === 'true' && state === 'OK';
    if (!ok) bad++;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${list} ${id} oEmbed ${o.status} ${state} embed ${embed} | ${r.title} | ${who} | ${title}`);
    if (write && !['needs review', 'hidden'].includes(r.status)) {
      r.checked = ok ? `HTTP 200 (YouTube oEmbed, embedding allowed, channel ${who.trim()}, ${day})` : `HTTP ${o.status} (YouTube oEmbed; ${state}, embedding ${embed}, ${day})`;
      r.checkedOn = day;
      if (!ok) r.status = 'needs review';
    }
  }
  if (write) writeFileSync(file, JSON.stringify(rows, null, 2) + '\n');
}
console.log(bad ? `${bad} failed.` : 'All are there and may play inside the app.');
process.exitCode = bad ? 1 : 0;
