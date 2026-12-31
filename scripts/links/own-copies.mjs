// Which YouTube rows of the app's lists may be the same recording as one of the owner's own files? Prints a list to check by
// ear; it changes nothing. Usage: node scripts/links/own-copies.mjs <kirtan-local.json>
// SURE needs all three: the same title, the same singer or speaker, and both lengths known and within 2% (or 5 seconds). The
// index of own files holds no lengths, so without them a row is only LIKELY and the YouTube video stays (a wrong match is
// worse than none). To use an own file for a row, put its address in the row's Stream field in the dashboard: the app then
// plays that file and not the video.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const NOISE = /^(bhai|baba|giani|gyani|sant|prof|dr|ji|singh|kaur|sahib|saheb|the|and|of|live|video|audio|hd|channel|youtube|topic)$/;
const words = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ')
  .replace(/aa/g, 'a').replace(/ee/g, 'i').replace(/oo/g, 'u').replace(/[wv]/g, 'v').split(' ').filter((w) => w.length > 1 && !NOISE.test(w));
const part = (s) => /\b(?:part|day|pauri|vaar|vol)\s*(\d+)/i.exec(s || '')?.[1] || '';
export const seconds = (t) => (/^(\d+:)?\d{1,2}:\d{2}$/.test(String(t || '')) ? String(t).split(':').reduce((n, x) => n * 60 + Number(x), 0) : Number(t) > 0 ? Number(t) : 0);
const within = (a, b) => a.length && a.every((w) => b.includes(w));

// row, own: { title, by, seconds }. 'sure', 'likely' (same title and person, length not known on both) or ''.
export function sameRecording(row, own) {
  const a = words(row.title), b = words(own.title);
  if (!a.length || a.join(' ') !== b.join(' ') || part(row.title) !== part(own.title)) return '';
  const p = words(row.by), q = words(own.by);
  if (!p.length || !q.length || !(within(p, q) || within(q, p))) return '';
  if (!row.seconds || !own.seconds) return 'likely';
  return Math.abs(row.seconds - own.seconds) <= Math.max(5, row.seconds * 0.02) ? 'sure' : '';
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const file = process.argv[2];
  if (!file) { console.error('Usage: node scripts/links/own-copies.mjs <kirtan-local.json>'); process.exit(2); }
  const j = JSON.parse(readFileSync(file, 'utf8'));
  const own = [...(j.items || []).map((x) => ({ id: x.id, title: x.title, by: x.ragi })), ...(j.more || []).map((x) => ({ id: x.id, title: x.title, by: x.by })), ...(j.paath || []).map((x) => ({ id: x.id, title: x.title, by: x.reciter }))];
  let n = 0;
  for (const f of ['videos_links', 'speeches_links', 'meditative_app', 'dhadi_links', 'amritvela_links', 'granth_audio']) {
    for (const r of JSON.parse(readFileSync(new URL(`../../src/data/seed/${f}.json`, import.meta.url), 'utf8'))) {
      if (!/youtu/i.test(r.url || '')) continue;
      n++;
      const song = String(r.title).split('|')[0], by = r.artist || (r.section === 'YouTube' ? 'Gurpreet' : String(r.group).replace(/^.*?:\s*/, ''));
      for (const o of own) {
        const hit = sameRecording({ title: song, by, seconds: seconds(r.length || r.duration) }, o);
        if (hit) console.log(`${hit.toUpperCase()}  ${f} ${r.id} "${song.trim()}"  =  ${o.id} "${o.title}" (${o.by})`);
      }
    }
  }
  console.log(`${n} YouTube rows looked at against ${own.length} own files.`);
}
