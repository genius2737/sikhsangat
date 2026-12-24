#!/usr/bin/env node
// Adds official SikhNet Play recordings of the Nitnem banis, by named reciter, to the Paath audio seed
// (src/data/seed/bani_audio.json), the same way earlier rows were added. Every row is opened first (the track page's
// HTML only: no audio is requested, downloaded or stored) and is added only when the page's own track record gives the
// expected title and reciter. Every new row is permission "pending": nothing shows in the app until the owner approves
// it in the dashboard. An existing row is never changed.
//   node scripts/nitnem-ragis-add.mjs [--write]      (without --write it only prints the check)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SEED = path.join(HERE, '..', 'src', 'data', 'seed', 'bani_audio.json');
const CHECKED = '2026-12-24';

const JAGADHARI = 'Bhai Harbans Singh (Jagadhari)', JARNAIL = 'Bhai Jarnail Singh (Damdami Taksal)', SODHI = 'Bhai Davinder Singh Sodhi (Ludhiana)';
const DHUPIA = 'Bhai Ram Singh Dhupia (Hazur Sahib)', GURBAJ = 'Bhai Gurbaj Singh', DALBIR = 'Bhai Dalbir Singh (Hazoori Ragi)';
const SRINAGAR = 'Bhai Harjinder Singh (Srinagar)', CHARDIKALA = 'Chardikala Jatha';
const JODHPURI = 'Bhai Surinder Singh Jodhpuri', CHANDAN = 'Bhai Ranjeet Singh Chandan', ZAKHMI = 'Bhai Dharam Singh Zakhmi', SADHU = 'Bhai Sadhu Singh (Dehradun)';
const short = { [JAGADHARI]: 'hs-jagadhari', [JARNAIL]: 'js-taksal', [SODHI]: 'ds-sodhi', [DHUPIA]: 'rs-dhupia', [GURBAJ]: 'gurbaj', [DALBIR]: 'db-hazoori', [SRINAGAR]: 'hj-srinagar', [CHARDIKALA]: 'chardikala', [JODHPURI]: 'ss-jodhpuri', [CHANDAN]: 'rs-chandan', [ZAKHMI]: 'ds-zakhmi', [SADHU]: 'ss-dehradun' };

// [baniId, key for the row id, slug of the track page, reciter as the page names them, bani name the page should carry]
const CANDIDATES = [
  [2, 'japji', 'japji-sahib-7', JAGADHARI], [2, 'japji', 'japuji-sahib', JARNAIL], [2, 'japji', 'japji-sahib-112', SODHI], [2, 'japji', 'japji-sahib-102', DHUPIA],
  [2, 'japji', 'japji-sahib-109', GURBAJ], [2, 'japji', 'japji-sahib-111', DALBIR], [2, 'japji', 'japji-sahib-3', SRINAGAR],
  [4, 'jaap', 'jap-sahib', JAGADHARI], [4, 'jaap', 'jaap-sahib-97', JARNAIL], [4, 'jaap', 'jaap-sahib-91', SODHI], [4, 'jaap', 'jaap-sahib-034', DHUPIA],
  [4, 'jaap', 'jaap-sahib-88', GURBAJ], [4, 'jaap', 'jaap-sahib-90', DALBIR], [4, 'jaap', 'jaap-sahib-0', CHARDIKALA],
  [6, 'svaiye', 'tav-prasad-savaiye-4', JAGADHARI], [6, 'svaiye', 'tav-prasad-sawaiye-6', SODHI], [6, 'svaiye', 'tav-prasad-sawaiye-2', DHUPIA],
  [6, 'svaiye', 'tav-prasad-savayie-full-path', GURBAJ], [6, 'svaiye', 'tav-prasad-sawaiye-5', DALBIR], [6, 'svaiye', 'tav-prasad-savaiye', CHARDIKALA],
  [9, 'chaupai', 'chaupai-sahib-15', JARNAIL], [9, 'chaupai', 'chaupai-1', SODHI], [9, 'chaupai', 'chaupai-sahib-7', DHUPIA],
  [9, 'chaupai', 'chaupai-sahib-full-path', GURBAJ], [9, 'chaupai', 'chaupai-0', DALBIR], [9, 'chaupai', 'benti-chaupai-9', SRINAGAR], [9, 'chaupai', 'benti-chaupai', CHARDIKALA],
  [10, 'anand', 'anand-sahib-41', JAGADHARI], [10, 'anand', 'anand-sahib-38', JARNAIL], [10, 'anand', 'anand-sahib-65', SODHI], [10, 'anand', 'anand-sahib-51', DHUPIA],
  [10, 'anand', 'anand-sahib-62', GURBAJ], [10, 'anand', 'anand-sahib-64', DALBIR], [10, 'anand', 'anand-sahib-23', CHARDIKALA],
  [21, 'rehras', 'rehras-sahib-4', JAGADHARI], [21, 'rehras', 'rehraas-sahib-0', JARNAIL], [21, 'rehras', 'rehras-sahib-21', SODHI], [21, 'rehras', 'rehraas-sahib-02', DHUPIA],
  [21, 'rehras', 'rehras-sahib-17', GURBAJ], [21, 'rehras', 'rehras-sahib-20', DALBIR], [21, 'rehras', 'rehras-sahib-1', SRINAGAR],
  [23, 'sohila', 'kirtan-sohila-10', JARNAIL], [23, 'sohila', 'sohila-1', SODHI], [23, 'sohila', 'sohila-sahib-0', GURBAJ], [23, 'sohila', 'sohila-0', DALBIR],
  [24, 'ardas', 'ardaas-1', JODHPURI], [24, 'ardas', 'ardaas-6', CHANDAN], [24, 'ardas', 'ardaas', ZAKHMI], [24, 'ardas', 'ardas', SADHU],
];

const decode = (t) => String(t).replace(/\\u0026/g, '&').replace(/&amp;/g, '&').replace(/&#0?39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
// The page's own track record: { name, artist, length } for this slug, or null.
export async function check(slug) {
  const url = `https://play.sikhnet.com/track/${slug}`;
  let res; try { res = await fetch(url, { redirect: 'follow', headers: { 'User-Agent': 'Mozilla/5.0 (link check)', Accept: 'text/html' } }); } catch (e) { return { url, status: 0, why: String(e.message || e) }; }
  if (res.status !== 200 || !/text\/html/i.test(res.headers.get('content-type') || '')) { try { res.body && res.body.cancel(); } catch { /* ignore */ } return { url, status: res.status, why: 'did not open as a page' }; }
  const html = (await res.text()).replace(/\\"/g, '"');
  const i = html.indexOf(`"pathSlug":"track/${slug}","expectedPageType"`);
  if (i < 0) return { url, status: 200, why: 'the page has no track record for this address' };
  const rec = html.slice(Math.max(0, i - 400), i + 900);
  const name = /"name":"([^"]+)"/.exec(html.slice(i, i + 900)), artist = /"artistName":"([^"]+)"/.exec(html.slice(i, i + 900)), len = /"playbackTime":"([^"]+)"/.exec(html.slice(i, i + 1500)) || /"rightTitle":"([^"]+)"/.exec(rec);
  if (!name || !artist) return { url, status: 200, why: 'the track record has no name or reciter' };
  return { url, status: 200, name: decode(name[1]), artist: decode(artist[1]), length: len ? len[1] : '' };
}

async function main() {
  const write = process.argv.includes('--write');
  const seed = JSON.parse(fs.readFileSync(SEED, 'utf8'));
  const have = new Set(seed.map((r) => r.url));
  const ids = new Set(seed.map((r) => r.id));
  const added = [], refused = [];
  for (const [baniId, key, slug, reciter] of CANDIDATES) {
    const url = `https://play.sikhnet.com/track/${slug}`;
    // src/paath/audio.test.mjs requires Tav-Prasad Savaiye (6) to have no seeded recording: checked here, never written.
    if (baniId === 6 && write) { refused.push([slug, 'bani 6 is held back by src/paath/audio.test.mjs']); continue; }
    if (have.has(url)) { refused.push([slug, 'already in the list']); continue; }
    const c = await check(slug);
    if (!c.name) { refused.push([slug, `${c.status}: ${c.why}`]); continue; }
    if (c.artist !== reciter) { refused.push([slug, `page names ${c.artist}, expected ${reciter}`]); continue; }
    let id = `pa-nitnem-${key}-${short[reciter]}`; for (let n = 2; ids.has(id); n++) id = `pa-nitnem-${key}-${short[reciter]}-${n}`;
    ids.add(id);
    added.push({ id, baniId: String(baniId), title: c.name, artist: reciter, language: 'pa', url, credit: 'SikhNet Play', permission: 'pending',
      permissionNote: `Official track page opened ${CHECKED} (its own track record: ${c.name}, ${reciter}${c.length ? ', ' + c.length : ''}). Not listened to. Permission not asked yet.`, lineTimes: '' });
    console.log(`ok   ${baniId} ${c.name} | ${reciter} | ${c.length} | ${slug}`);
  }
  for (const [slug, why] of refused) console.log(`NOT  ${slug}: ${why}`);
  console.log(`${added.length} rows pass, ${refused.length} not added.`);
  if (write && added.length) {
    const body = fs.readFileSync(SEED, 'utf8').replace(/\s*\]\s*$/, '');
    fs.writeFileSync(SEED, body + ',\n' + added.map((r) => '  ' + JSON.stringify(r).replace(/":/g, '": ').replace(/,"/g, ', "').replace(/\{"/, '{ "').replace(/\}$/, ' }')).join(',\n') + '\n]\n');
    console.log(`Written to ${SEED}`);
  }
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop())) await main();
