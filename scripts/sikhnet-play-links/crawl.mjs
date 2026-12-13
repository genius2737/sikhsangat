// Polite, resumable catalogue of SikhNet Play track pages (job 79). HTML pages of play.sikhnet.com only:
// no audio file is ever requested, streamed or saved, and no page HTML is kept.
// Run: node scripts/sikhnet-play-links/crawl.mjs [--out <folder>] [--max 400]   (run again to continue)
// One request at a time, 11 s apart (robots.txt Crawl-delay 10); stops at once on 403, 429 or 503.
import fs from 'node:fs';
import path from 'node:path';
import { ORIGIN, categoryLinks, fromCsv, goodSlug, nextData, readPage, toCsv } from './parse.mjs';

const arg = (name, d) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : d; };
const OUT = path.resolve(arg('out', 'I:/Gurbani App Data/audio-library/sikhnet-play-links'));
const MAX = Math.min(Number(arg('max', 400)) || 400, 400);
const DELAY = 11000;
const AGENT = 'LinkCatalogueBot/1.0 (HTML pages only)';
// Order: /browse, the artist list, then every category. After that, turn and turn about: a category's playlist (then
// album) pages, which say what is in each category, and the artist with the most tracks, which says what else there is.
const FIRST = ['browse', 'directory', 'collection'];
const SECOND = { playlist: 0, album: 1 };
function nextJob(queued, turn) {
  for (const k of FIRST) { const j = queued.find((q) => q.kind === k); if (j) return j; }
  const lists = queued.filter((q) => q.kind in SECOND).sort((a, b) => SECOND[a.kind] - SECOND[b.kind]);
  const artists = queued.filter((q) => q.kind === 'artist').sort((a, b) => b.size - a.size);
  return (turn % 2 ? artists[0] : lists[0]) || artists[0] || lists[0];
}

fs.mkdirSync(OUT, { recursive: true });
const CSV = path.join(OUT, 'links.csv');
const RESUME = path.join(OUT, 'resume.json');
const state = fs.existsSync(RESUME) ? JSON.parse(fs.readFileSync(RESUME, 'utf8')) : {
  started: '', dateRead: '', pagesFetched: 0, categories: [], artists: 0, done: [], failed: [],
  queue: [{ path: 'browse', kind: 'browse', cats: [] }, { path: 'browse/artist-directory', kind: 'directory', cats: [] }],
};
// Pages that failed for a passing reason last time are tried again.
state.queue.push(...(state.retry || []));
state.retry = [];
const rows = new Map((fs.existsSync(CSV) ? fromCsv(fs.readFileSync(CSV, 'utf8')) : []).map((r) => [r.url, r]));
const done = new Set(state.done);

const log = (m) => { const line = `${new Date().toISOString()} ${m}`; console.log(line); fs.appendFileSync(path.join(OUT, 'crawl.log'), line + '\n'); };
const save = (file, data) => { fs.writeFileSync(`${file}.tmp`, data); fs.renameSync(`${file}.tmp`, file); };
const keep = () => {
  state.done = [...done];
  save(CSV, toCsv([...rows.values()]));
  save(RESUME, JSON.stringify(state));
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const get = (p) => fetch(`${ORIGIN}/${encodeURI(p)}`, { headers: { 'user-agent': AGENT }, redirect: 'manual', signal: AbortSignal.timeout(60000) });

const robots = await (await get('robots.txt')).text();
if (/^disallow:[ \t]*\S/im.test(robots)) { log('robots.txt now disallows something: read it before running again. Stopped.'); process.exit(2); }

function add(cats, t) {
  const url = `${ORIGIN}/${t.slug}`;
  const r = rows.get(url) || { category: '', artist: '', album: '', title: t.title, duration: '', url };
  r.artist ||= t.artist; r.album ||= t.album; r.duration ||= t.duration;
  r.category = [...new Set([...r.category.split('|').filter(Boolean), ...cats])].join('|');
  rows.set(url, r);
}
// A page found again from another category keeps both names (it is queued only once).
function queue(p, kind, cats, size = 0) {
  if (done.has(p)) return;
  const q = state.queue.find((x) => x.path === p);
  if (q) q.cats = [...new Set([...q.cats, ...cats])];
  else state.queue.push({ path: p, kind, cats, size });
}

let fetched = 0, errorsInRow = 0;
while (state.queue.length && fetched < MAX) {
  const job = nextJob(state.queue, state.pagesFetched);
  await sleep(DELAY);
  fetched++; state.pagesFetched++;
  try {
    const res = await get(job.path);
    if ([403, 429, 503].includes(res.status)) { log(`BLOCKED: ${res.status} on /${job.path}. Stopped.`); state.blocked = `${res.status} /${job.path}`; break; }
    if (res.status !== 200) throw Object.assign(new Error(`status ${res.status}`), { gone: res.status === 404 });
    const props = nextData(await res.text());
    if (job.kind === 'browse') {
      state.categories = categoryLinks(props);
      for (const c of state.categories) queue(c.slug, 'collection', [c.title]);
    } else if (job.kind === 'directory') {
      const list = props.gmcArtistList;
      state.artists = list.length;
      state.listedTracks = list.reduce((n, a) => n + (a.numTracks || 0), 0);
      for (const a of list) if (a.numTracks > 0 && goodSlug(a.pathSlug)) queue(`${a.pathSlug}/tracks`, 'artist', [], a.numTracks);
    } else {
      const page = readPage(props);
      for (const t of page.tracks) add(job.cats, t);
      if (job.kind !== 'artist') for (const l of page.links) queue(l, l.split('/')[0], job.cats);
      if (job.size && page.tracks.length < job.size) log(`SHORT: /${job.path} shows ${page.tracks.length} of ${job.size} listed tracks`);
    }
    done.add(job.path); state.queue.splice(state.queue.indexOf(job), 1);
    errorsInRow = 0;
  } catch (e) {
    log(`FAILED: /${job.path}: ${e.message}`);
    if (e.gone) state.failed.push(job.path); else state.retry.push(job);
    state.queue.splice(state.queue.indexOf(job), 1);
    if (++errorsInRow >= 5) { log('Five failures in a row. Stopped.'); break; }
  }
  state.dateRead = new Date().toISOString().slice(0, 10);
  state.started ||= state.dateRead;
  keep();
  if (fetched % 25 === 0) log(`${fetched} pages this run, ${rows.size} tracks, ${state.queue.length} pages waiting`);
}
keep();
log(`END: ${fetched} pages this run (${state.pagesFetched} in all), ${rows.size} tracks, ${state.queue.length} pages waiting`);
