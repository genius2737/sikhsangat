// links.csv (from crawl.mjs) -> src/data/seed/sikhnet_play_links.json. Offline; safe to run again.
// Run: node scripts/sikhnet-play-links/build-seed.mjs [path/to/links.csv] [path/to/out.json]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ORIGIN, fromCsv } from './parse.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const csv = process.argv[2] || 'I:/Gurbani App Data/audio-library/sikhnet-play-links/links.csv';
const out = process.argv[3] || path.join(here, '../../src/data/seed/sikhnet_play_links.json');
const resume = JSON.parse(fs.readFileSync(path.join(path.dirname(csv), 'resume.json'), 'utf8'));

const BASE = `${ORIGIN}/track/`;
const rows = fromCsv(fs.readFileSync(csv, 'utf8')).filter((r) => r.url.startsWith(BASE) && r.title)
  .sort((a, b) => a.title.localeCompare(b.title, 'en') || a.url.localeCompare(b.url, 'en'));
const categories = [], artists = [];
const number = (list, name) => { const i = list.indexOf(name); return i >= 0 ? i : list.push(name) - 1; };
// Categories keep the order they have on SikhNet's /browse page.
for (const c of resume.categories) number(categories, c.title);
const tracks = rows.map((r) => [r.title, number(artists, r.artist), r.duration, r.url.slice(BASE.length),
  r.category.split('|').filter(Boolean).map((c) => number(categories, c))]);

const head = JSON.stringify({ readDate: resume.dateRead, categories, artists }).slice(0, -1);
fs.writeFileSync(out, `${head},"tracks":[\n${tracks.map((t) => JSON.stringify(t)).join(',\n')}\n]}\n`);
console.log(`${tracks.length} tracks, ${categories.length} categories, ${artists.length} artists -> ${out} (${fs.statSync(out).size} bytes)`);
