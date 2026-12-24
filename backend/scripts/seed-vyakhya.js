#!/usr/bin/env node
// Builds the starter Vyakhya rows: src/data/seed/vyakhya.json and src/data/seed/sources.json.
//
//   node backend/scripts/seed-vyakhya.js [--library <path to library.json>] [--dry]
//
// What it reads, and only for titles and addresses:
//   1. The Library index in our own backend (DATA_DIR/library.json, written by scripts/import-library.js): katha tracks
//      whose album and title both name a Nitnem bani. Their SikhLive.com links are already approved for the Library.
//   2. Public pages of three sources:
//      - SikhNet Play (play.sikhnet.com): a few katha album and playlist pages, for their page title (album and speaker).
//      - Gurmat Veechar (gurmatveechar.com): the katha archive's own search and folder listings, for folder and file names
//        and the direct audio address of each file.
//      - Sri Guru Granth Darpan (gurugranthdarpan.net, Prof. Sahib Singh): the address pattern of its page for each Ang.
// It never downloads audio, never copies katha or book text, and writes no meanings: every row is a title, a speaker,
// a source and a link. Every row is written as "needs review" for a granthi to check, and every source as "not asked".
// Run it again to refresh the starter rows; the dashboard's own data (backend/data/) is not touched.
const fs = require('fs');
const path = require('path');
const { NITNEM, SECTIONS, VYAKHYA_FIELDS, SOURCE_FIELDS, checkVyakhya, angsOfTitle } = require('../vyakhya');

const ROOT = path.join(__dirname, '..', '..');
const SEED_DIR = path.join(ROOT, 'src', 'data', 'seed');
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const LIBRARY = arg('--library') || path.join(DATA_DIR, 'library.json');
const DRY = process.argv.includes('--dry');
const UA = 'SangatSaathi-seed/1.0 (titles and links only)';

// ---------- sources ----------
const SOURCES = [
  { id: 'sikhnet', name: 'SikhNet Play', kind: 'audio', url: 'https://play.sikhnet.com',
    use: 'Links to katha albums and playlists, which play in SikhNet\'s own player on their website.' },
  { id: 'gurmatveechar', name: 'Gurmat Veechar', kind: 'audio', url: 'https://www.gurmatveechar.com',
    use: 'Links to katha recordings in their audio archive, streamed from their own address in the app\'s player.',
    permission: 'approved', permissionDate: '2026-12-20', permissionNote: 'The owner reports (20 Dec 2026) that his permission from the site covers copying its text into Sangat Saathi and showing it there (saved pages, docs/SAVED-PAGES.md).' },
  { id: 'darpan', name: 'Sri Guru Granth Darpan', kind: 'text', url: 'https://gurugranthdarpan.net',
    use: 'Their own page for each Ang (written vyakhya by Prof. Sahib Singh), saved on the server with the owner\'s permission and shown in the app\'s own reader with credit.',
    permission: 'approved', permissionDate: '2026-12-20', permissionNote: 'The owner reports (20 Dec 2026) that his permission from the site covers copying its text into Sangat Saathi and showing it there (saved pages, docs/SAVED-PAGES.md).' },
  { id: 'sikhlive', name: 'SikhLive.com', kind: 'audio', url: 'https://sikhlive.com',
    use: 'Katha tracks already in our Library, streamed from their own links in the app\'s player.',
    permission: 'approved', permissionNote: 'The same permission as the Library (see backend/library.js and the Library licence notes in the dashboard). The owner to confirm it covers katha.' },
].map((s) => ({ id: s.id, name: s.name, kind: s.kind, url: s.url, use: s.use, permission: s.permission || 'not asked', permissionDate: s.permissionDate || '', permissionNote: s.permissionNote || '', hidden: 'no' }));

// Words that name each Nitnem bani in folder, album and file names. Order sets which recording a bani lists first.
const BANI_WORDS = {
  2: { search: ['Japji', 'Jap_Ji'], re: /\bjap\s*_?ji\b|\bjapji\b|\bjapuji\b/i },
  4: { search: ['Jaap'], re: /\bjaap\b/i },
  // Tav-Prasad Savaiye only: not Bhai Gurdas's Kabit Savaiye, the Tetees Savaiye or the Savaiye of Guru Granth Sahib.
  6: { search: ['Savaiye', 'Swaiye'], re: /t(a|v)v?a?\s*_?pa?ra?sa?a?d/i },
  9: { search: ['Chaupai'], re: /chaupai|chuapai|chopai/i },
  10: { search: ['Anand_Sahib'], re: /anand\s*_?sahib/i, not: /karaj/i },
  21: { search: ['Rehraas', 'Rehras'], re: /rehraa?s|rahraa?s/i },
  23: { search: ['Sohila'], re: /sohila/i },
};
const PER_BANI_SERIES = 3; // recordings series per bani from Gurmat Veechar
const PER_SERIES = 3; // tracks per series
const PER_SECTION = 3; // single-Ang tracks per Guru Granth Sahib section

// ---------- fetching ----------
async function get(url) {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(30000) });
      if (!r.ok) throw new Error(`${r.status} ${url}`);
      return Buffer.from(await r.arrayBuffer()).toString('latin1');
    } catch (e) { if (i === 2) throw e; await new Promise((ok) => setTimeout(ok, 1500)); }
  }
}
const GV = 'https://www.gurmatveechar.com';
const gvFolder = (p) => `${GV}/audio.php?q=f&f=${encodeURIComponent(p)}`;
// Folder links on a listing page, as decoded paths: /Katha/02_Present_Day_Katha/Giani_Sant_Singh_Maskeen/...
const gvFolders = (html) => [...new Set([...html.matchAll(/href=audio\.php\?q=f&f=([^ >"']+)/gi)].map((m) => decodeURIComponent(m[1])))];
// Audio files on a folder page, in the order the archive lists them.
const gvFiles = (html) => [...new Set([...html.matchAll(/href="(\/audios\/[^"]+\.mp3)"/gi)].map((m) => GV + m[1]))];
const words = (s) => s.replace(/%28/g, '(').replace(/%29/g, ')').replace(/[_.]+/g, ' ').replace(/\s+/g, ' ').trim();
// "/Katha/02_Present_Day_Katha/Giani_Sant_Singh_Maskeen/Jap_Ji_Sahib_Katha" -> "Giani Sant Singh Maskeen"
const gvSpeaker = (folder) => words(decodeURIComponent(folder.split('/')[3] || ''));
// ".../Giani.Sant.Singh.Maskeen--Jap.Ji.Sahib.Katha.01.mp3" -> "Jap Ji Sahib Katha 01"
// The archive starts most file names with the speaker; that part is left out (the speaker has its own field).
function gvTitle(fileUrl) {
  const base = decodeURIComponent(fileUrl.split('/').pop()).replace(/\.mp3$/i, '');
  const parts = base.split('--').map(words).filter(Boolean);
  const isName = (p) => /^(giani|sant|bhai|baba|bibi|singh sahib)\s/i.test(p) && !/katha|viakh|sahib|ang\s/i.test(p);
  const rest = parts.filter((p, i) => !(i === 0 && parts.length > 1) && !isName(p));
  return (rest.length ? rest : parts).join(' · ');
}
// One spelling for Giani Sant Singh Maskeen, whom the sources name in three ways. Other names stay exactly as each
// source gives them: two similar names are not assumed to be the same person (a granthi can merge them in the dashboard).
function speakerName(s) {
  const v = String(s || '').trim();
  return /maskeen/i.test(v) ? 'Giani Sant Singh Maskeen' : v;
}
const pageTitle = (html) => {
  const og = /<meta[^>]*property="og:title"[^>]*content="([^"]+)"/i.exec(html) || /<title>([^<]+)</i.exec(html);
  return og ? og[1].replace(/&amp;/g, '&').replace(/&#039;|&#39;/g, "'").trim() : '';
};

// ---------- rows ----------
const rows = [];
const seen = new Set();
let n = 0;
function add(r) {
  const speaker = speakerName(r.speaker);
  // The same recording can sit in two folders of an archive: keep it once (same link, or same speaker, place and title).
  const same = `${r.scope}|${r.baniId || ''}|${r.angFrom || ''}|${speaker}|${r.title}`.toLowerCase();
  if (seen.has(r.url) || seen.has(same)) return;
  seen.add(r.url); seen.add(same);
  const row = { id: `vy${String(++n).padStart(4, '0')}`, scope: r.scope, baniId: r.baniId ? String(r.baniId) : '', angFrom: r.angFrom ? String(r.angFrom) : '',
    angTo: r.angTo ? String(r.angTo) : '', title: r.title, speaker, language: r.language || 'pa', kind: r.kind, url: r.url, source: r.source, status: 'needs review' };
  const bad = checkVyakhya(row);
  if (bad) throw new Error(`${row.title}: ${bad.msg}`);
  for (const f of VYAKHYA_FIELDS) if (f.check && row[f.key]) { const m = f.check(row[f.key], row); if (m) throw new Error(`${row.title}: ${m}`); }
  rows.push(row);
}

// 1. Our own Library index: katha tracks of each Nitnem bani.
function fromLibrary() {
  let lib;
  try { lib = JSON.parse(fs.readFileSync(LIBRARY, 'utf8')); } catch { console.log(`Library index not found at ${LIBRARY}; skipping it.`); return; }
  const katha = (lib.tracks || []).filter((t) => t.approved && /katha|vichar/i.test(t.heading));
  for (const b of NITNEM) {
    const w = BANI_WORDS[b.id];
    const hits = katha.filter((t) => w.re.test(t.album) && w.re.test(t.title) && !(w.not && w.not.test(`${t.album} ${t.title}`)));
    const albums = [...new Set(hits.map((t) => `${t.artist}\u0000${t.album}`))].slice(0, 2);
    for (const a of albums) {
      hits.filter((t) => `${t.artist}\u0000${t.album}` === a).sort((x, y) => x.title.localeCompare(y.title, 'en', { numeric: true })).slice(0, PER_SERIES)
        .forEach((t) => add({ scope: 'bani', baniId: b.id, title: t.title, speaker: t.artist, kind: 'audio', url: t.url, source: 'SikhLive.com' }));
    }
  }
}

// 2a. SikhNet Play: album and playlist pages open in SikhNet's own player.
const SIKHNET_PAGES = [
  { baniId: 2, url: 'https://play.sikhnet.com/playlist/katha-japji-sahib-giani-sant-singh-ji-maskeen' },
  { baniId: 2, url: 'https://play.sikhnet.com/album/japji-sahib-0' },
  { baniId: 4, url: 'https://play.sikhnet.com/playlist/jaap-sahib-katha-sant-singh-ji-maskeen' },
  { angFrom: 462, angTo: 475, url: 'https://play.sikhnet.com/playlist/giani-sant-singh-maskeen-asa-di-vaar-katha' },
  { angFrom: 1, angs: true, url: 'https://play.sikhnet.com/album/katha-sri-guru-granth-sahib-0' },
];
async function fromSikhNet() {
  for (const p of SIKHNET_PAGES) {
    let html;
    try { html = await get(p.url); } catch (e) { console.log(`SikhNet: ${e.message}; skipped.`); continue; }
    // "Japji Sahib - Giani Sant Singh Maskeen - Free Online Streaming - SikhNet Play"
    const parts = pageTitle(html).split(' - ').map((s) => s.trim()).filter((s) => !/sikhnet play|free online|gurbani collection/i.test(s));
    if (!parts.length) { console.log(`SikhNet: no title on ${p.url}; skipped.`); continue; }
    // The speaker is the part that names a person; the other part is the album or playlist title.
    const who = parts.findIndex((x) => /\b(giani|sant|bhai|baba|singh)\b/i.test(x) && !/katha|sahib|vaar/i.test(x));
    const s = who >= 0 ? parts[who] : '';
    const t = parts.filter((_, i) => i !== who).join(' - ') || parts[0];
    if (!s) { console.log(`SikhNet: no speaker named on ${p.url} (title: ${pageTitle(html)}); skipped.`); continue; }
    let angTo = p.angTo;
    // An album titled by Ang ("0005-Ang-0002-Pankti-01"): it covers Ang 1 to the last Ang it names.
    if (p.angs) angTo = Math.max(1, ...[...html.matchAll(/Ang-(\d{4})/g)].map((m) => Number(m[1])));
    add(p.baniId ? { scope: 'bani', baniId: p.baniId, title: t, speaker: s, kind: 'audio', url: p.url, source: 'SikhNet Play' }
      : { scope: 'ang', angFrom: p.angFrom, angTo, title: angTo ? `${t} (Ang ${p.angFrom} to ${angTo})` : t, speaker: s, kind: 'audio', url: p.url, source: 'SikhNet Play' });
  }
}

// 2b. Gurmat Veechar: the archive's own search for each bani, then the first files of each katha folder.
const MASKEEN_DIR = '/Katha/02_Present_Day_Katha/Giani_Sant_Singh_Maskeen';
const MASKEEN = { 2: 'Jap_Ji_Sahib_Katha', 4: 'Jaap_Sahib_Katha', 23: 'Kirtan_Sohila_Katha' };
async function fromGurmatVeechar() {
  for (const b of NITNEM) {
    const w = BANI_WORDS[b.id];
    // Giani Sant Singh Maskeen's katha folders come first where the archive has them.
    const folders = (MASKEEN[b.id] ? [`${MASKEEN_DIR}/${MASKEEN[b.id]}`] : []);
    for (const term of w.search) {
      let html;
      try { html = await get(`${GV}/audio.php?q=s&sm=fo&s=${encodeURIComponent(term)}`); } catch (e) { console.log(`Gurmat Veechar search ${term}: ${e.message}`); continue; }
      for (const f of gvFolders(html)) {
        const last = f.split('/').pop();
        if (f.startsWith('/Katha/') && !f.startsWith('/Katha/04_English_Katha') && w.re.test(words(last)) && !(w.not && w.not.test(last)) && !folders.includes(f)) folders.push(f);
      }
    }
    // Giani Sant Singh Maskeen first where he has the bani, then the others in the archive's order.
    folders.sort((x, y) => Number(!/Maskeen/.test(x)) - Number(!/Maskeen/.test(y)));
    let used = 0;
    for (const f of folders) {
      if (used >= PER_BANI_SERIES) break;
      let files;
      try { files = gvFiles(await get(gvFolder(f))); } catch (e) { console.log(`Gurmat Veechar ${f}: ${e.message}`); continue; }
      if (!files.length) continue;
      used++;
      files.slice(0, PER_SERIES).forEach((u) => add({ scope: 'bani', baniId: b.id, title: gvTitle(u), speaker: gvSpeaker(f), kind: 'audio', url: u, source: 'Gurmat Veechar' }));
    }
  }
  // Guru Granth Sahib by Ang range: a series numbered by Angs, and single-Ang katha spread over each raag.
  const RANGES = '/Katha/02_Present_Day_Katha/Baba_Hari_Singh_(Randhawe_wale)/Sri_Guru_Granth_Sahib_Ji_Katha_-_numbered_by_Angs';
  try {
    const sub = gvFolders(await get(gvFolder(RANGES))).filter((f) => f.startsWith(RANGES + '/'));
    for (const f of sub) {
      const m = /Ang_(\d{4})_to_(\d{4})/.exec(f);
      if (!m) continue;
      const files = gvFiles(await get(gvFolder(f)));
      // Each recording's own title gives its Angs; the folder's range is only for a title that names none.
      files.slice(0, 2).forEach((u) => add({ scope: 'ang', angFrom: (angsOfTitle(gvTitle(u)) || [Number(m[1])])[0], angTo: (angsOfTitle(gvTitle(u)) || [0, Number(m[2])])[1], title: gvTitle(u), speaker: gvSpeaker(f), kind: 'audio', url: u, source: 'Gurmat Veechar' }));
    }
  } catch (e) { console.log(`Gurmat Veechar Ang series: ${e.message}`); }
  const SINGLE = '/Katha/01_Puratan_Katha/Sant_Gurbachan_Singh_(Bhindran_wale)/Katha_Sri_Guru_Granth_Sahib';
  try {
    const files = gvFiles(await get(gvFolder(SINGLE)));
    const per = new Map();
    for (const u of files) {
      const m = /--Ang\.(\d{4})--/.exec(decodeURIComponent(u));
      if (!m) continue;
      const ang = Number(m[1]);
      const s = SECTIONS.find((x) => ang >= x.from && ang <= x.to);
      if (!s || (per.get(s.id) || 0) >= PER_SECTION) continue;
      per.set(s.id, (per.get(s.id) || 0) + 1);
      add({ scope: 'ang', angFrom: ang, angTo: ang, title: gvTitle(u).replace(/^Ang (\d+) · /, (_, a) => `Ang ${Number(a)} · `), speaker: gvSpeaker(SINGLE), kind: 'audio', url: u, source: 'Gurmat Veechar' });
    }
  } catch (e) { console.log(`Gurmat Veechar single Angs: ${e.message}`); }
}

// 3. Sri Guru Granth Darpan: one written row for every Ang (its own page per Ang), and the banis that are in the Granth.
async function fromDarpan() {
  const page = (ang) => `https://gurugranthdarpan.net/${String(ang).padStart(4, '0')}.html`;
  let ok = false;
  try { ok = /PAGE 1\b/i.test(pageTitle(await get(page(1)))); } catch (e) { console.log(`Darpan: ${e.message}`); }
  if (!ok) { console.log('Darpan: the page for Ang 1 did not answer as expected; skipped.'); return; }
  const speaker = 'Prof. Sahib Singh';
  add({ scope: 'ang', angFrom: 1, angTo: 1430, title: 'Sri Guru Granth Darpan, the page for this Ang', speaker, kind: 'text', url: 'https://gurugranthdarpan.net/{ang4}.html', source: 'Sri Guru Granth Darpan' });
  for (const b of NITNEM.filter((x) => x.angs)) {
    add({ scope: 'bani', baniId: b.id, title: `Sri Guru Granth Darpan, Ang ${b.angs[0]}`, speaker, kind: 'text', url: page(b.angs[0]), source: 'Sri Guru Granth Darpan' });
  }
}

(async () => {
  fromLibrary();
  await fromSikhNet();
  await fromGurmatVeechar();
  await fromDarpan();
  for (const s of SOURCES) for (const f of SOURCE_FIELDS) if (f.check && s[f.key]) { const m = f.check(s[f.key], s); if (m) throw new Error(`${s.name}: ${m}`); }
  const by = (k) => rows.filter((r) => r.source === k).length;
  console.log(`${rows.length} rows: ${SOURCES.map((s) => `${s.name} ${by(s.name)}`).join(', ')}`);
  for (const b of NITNEM) console.log(`  ${b.title}: ${rows.filter((r) => r.scope === 'bani' && r.baniId === String(b.id) && r.kind === 'audio').length} audio`);
  if (DRY) return;
  fs.writeFileSync(path.join(SEED_DIR, 'vyakhya.json'), JSON.stringify(rows, null, 2) + '\n');
  fs.writeFileSync(path.join(SEED_DIR, 'sources.json'), JSON.stringify(SOURCES, null, 2) + '\n');
  console.log('Wrote src/data/seed/vyakhya.json and src/data/seed/sources.json');
})().catch((e) => { console.error(e); process.exit(1); });
