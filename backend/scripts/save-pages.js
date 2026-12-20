#!/usr/bin/env node
// Saves the pages the app links to on SikhNet (www.sikhnet.com), Gurmat Veechar, Sri Guru Granth Darpan and
// sikh-history.com, for the app's own reader (owner, 20 Dec 2026: his permission from those sites covers copying their
// text into Sangat Saathi; each saved page names its site). See docs/SAVED-PAGES.md.
//
//   node backend/scripts/save-pages.js --data <backend data folder> [--delay 1200] [--site darpan] [--limit 50]
//                                      [--refresh] [--list] [--min-chars 150]
//
// What it does:
//  1. Reads the content lists the app shows (the same list backend/framecheck.js checks: the data folder's copy of each,
//     or the starter copy when the data folder has none) and takes every address on those four sites that is a page
//     (savedKey in backend/savedpages.js). A written-vyakhya row for every Ang ({ang4} or {ang}) means Angs 1 to 1430.
//  2. Fetches each page politely: one at a time, a pause between pages (--delay, at least 500 ms), sites taken in turn,
//     a User-Agent that names the app, gzip, a 30 second limit, redirects only to the same four sites.
//  3. Keeps the readable text (backend/pagetext.js) with the page's title, its site, its address and the date, and the
//     pictures inside that text when they come from the same sites (saved next to it). Gurbani and every other line
//     is kept exactly as the page has it.
//  4. Resumes where it stopped: a page already saved is not fetched again (unless --refresh). A page that failed is
//     tried again next time. Stop it at any time (Ctrl+C): what was saved stays saved.
// Writes only inside <data>/saved_pages: index.json, pages/<id>.json, img/<file>, failures.json, last-run.txt.
'use strict';
const fs = require('fs');
const path = require('path');
const http = require('http');
const https = require('https');
const zlib = require('zlib');
const { pipeline } = require('stream');
const crypto = require('crypto');
const { extract, decodeBody } = require('../pagetext');
const { savedKey, pageId, siteOf, SITES } = require('../savedpages');
const { CONTENT_FILES } = require('../framecheck');

const SEED_DIR = path.join(__dirname, '..', '..', 'src', 'data', 'seed');
// The usual form for a program that is not a browser, naming the app (no personal details).
const USER_AGENT = 'Mozilla/5.0 (compatible; SangatSaathiPageSaver/1.0; saves the pages the Sangat Saathi app links to, one at a time)';
const ANGS = 1430;
const TIMEOUT_MS = 30000;
const MAX_PAGE_BYTES = 8_000_000;
const MAX_IMG_BYTES = 3_000_000;
const MAX_REDIRECTS = 5;
const SHORT = { sikhnet: 'sikhnet.com', gurmatveechar: 'gurmatveechar.com', darpan: 'gurugranthdarpan.net', 'sikh-history': 'sikh-history.com' };

// ---------- options ----------
function options(argv) {
  const o = { data: process.env.DATA_DIR || path.join(__dirname, '..', 'data'), delay: 1200, site: '', limit: Infinity, refresh: false, list: false, minChars: 150 };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i], v = argv[i + 1];
    if (a === '--data') { o.data = v; i++; }
    else if (a === '--delay') { o.delay = Math.max(500, Number(v) || 1200); i++; }
    else if (a === '--site') { o.site = SHORT[v] || v; i++; }
    else if (a === '--limit') { o.limit = Math.max(1, Number(v) || 1); i++; }
    else if (a === '--min-chars') { o.minChars = Math.max(1, Number(v) || 150); i++; }
    else if (a === '--refresh') o.refresh = true;
    else if (a === '--list') o.list = true;
    else if (a === '--help' || a === '-h') { o.help = true; }
    else throw new Error(`Unknown option: ${a}`);
  }
  if (o.site && !SITES[o.site]) throw new Error(`--site must be one of: ${Object.keys(SHORT).join(', ')}`);
  return o;
}

// ---------- the pages the content links to ----------
const URL_IN_TEXT = /https?:\/\/[^\s"'<>()[\]\\]+/g;
function collect(dataDir, seedDir = SEED_DIR) {
  const found = new Map(); // key -> the address as the content gives it (the first one seen)
  const add = (raw) => {
    const u = raw.replace(/[.,;:!?]+$/, '');
    if (/\{ang4?\}/.test(u)) {
      if (!savedKey(u.replace(/\{ang4?\}/g, '1'))) return;
      for (let a = 1; a <= ANGS; a++) {
        const one = u.replace(/\{ang4\}/g, String(a).padStart(4, '0')).replace(/\{ang\}/g, String(a));
        const k = savedKey(one);
        if (k && !found.has(k)) found.set(k, one);
      }
      return;
    }
    const k = savedKey(u);
    if (k && !found.has(k)) found.set(k, u);
  };
  const walk = (v) => {
    if (typeof v === 'string') { for (const m of v.matchAll(URL_IN_TEXT)) add(m[0]); }
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') Object.values(v).forEach(walk);
  };
  const read = [];
  for (const name of CONTENT_FILES) {
    for (const dir of [dataDir, seedDir]) {
      const f = path.join(dir, `${name}.json`);
      let text;
      try { text = fs.readFileSync(f, 'utf8'); } catch { continue; }
      try { walk(JSON.parse(text)); read.push(f); } catch { console.warn(`  Skipped ${f}: not valid JSON`); }
      break; // the data folder's copy is what the app shows; the starter copy only when there is none
    }
  }
  return { found, read };
}

// ---------- fetching ----------
function get(url, { accept, maxBytes }) {
  return new Promise((resolve, reject) => {
    let u;
    try { u = new URL(url); } catch { return reject(new Error('not a valid address')); }
    const mod = u.protocol === 'http:' ? http : https;
    const req = mod.get(u, { headers: { 'User-Agent': USER_AGENT, Accept: accept, 'Accept-Encoding': 'gzip, deflate, br', 'Accept-Language': 'pa,en;q=0.8,hi;q=0.6' } }, (res) => {
      const status = res.statusCode || 0;
      if (status >= 300 && status < 400 && res.headers.location) { res.resume(); return resolve({ status, location: String(res.headers.location), headers: res.headers }); }
      const enc = String(res.headers['content-encoding'] || '').toLowerCase();
      const unzip = enc === 'gzip' || enc === 'x-gzip' ? zlib.createGunzip() : enc === 'deflate' ? zlib.createInflate() : enc === 'br' ? zlib.createBrotliDecompress() : null;
      const chunks = [];
      let n = 0;
      // pipeline: a connection cut off halfway (or a broken gzip) ends in an error here, never in a wait that does not end.
      const collect = async function (source) {
        for await (const c of source) {
          n += c.length;
          if (n > maxBytes) throw Object.assign(new Error('too large'), { code: 'TOOBIG' });
          chunks.push(c);
        }
      };
      const done = (err) => {
        if (err) { req.destroy(); return reject(err.code === 'ERR_STREAM_PREMATURE_CLOSE' ? Object.assign(new Error('the site closed the connection'), { code: 'ECONNRESET' }) : err); }
        resolve({ status, headers: res.headers, body: Buffer.concat(chunks) });
      };
      if (unzip) pipeline(res, unzip, collect, done); else pipeline(res, collect, done);
    });
    req.setTimeout(TIMEOUT_MS, () => req.destroy(Object.assign(new Error('no answer in 30 seconds'), { code: 'ETIMEDOUT' })));
    req.on('error', reject);
  });
}

// Follows redirects, but only to the same four sites (by bare host, or a subdomain of one for pictures).
async function fetchFollow(url, opts, hostOk) {
  let target = url;
  for (let i = 0; i <= MAX_REDIRECTS; i++) {
    const r = await get(target, opts);
    if (!r.location) return { ...r, finalUrl: target };
    let next;
    try { next = new URL(r.location, target).href; } catch { throw new Error('a redirect to an address that is not valid'); }
    if (!/^https?:/.test(next) || !hostOk(next)) throw new Error(`it moves to another site (${hostOfSafe(next)})`);
    target = next;
  }
  throw new Error('too many redirects');
}
const hostOfSafe = (u) => { try { return new URL(u).hostname; } catch { return 'unknown'; } };
const bareHost = (u) => { try { return new URL(u).hostname.toLowerCase().replace(/^www\./, ''); } catch { return ''; } };
const sameSites = (u) => !!SITES[bareHost(u)];
const sameSitesOrSub = (u) => { const h = bareHost(u); return Object.keys(SITES).some((s) => h === s || h.endsWith(`.${s}`)); };

// The same page, whatever the form: savedKey already ignores http/https, www and the trailing slash; this also treats
// /dir/index.html as /dir.
const pageOf = (key) => {
  const s = String(key || ''), q = s.indexOf('?');
  const p = q < 0 ? s : s.slice(0, q), query = q < 0 ? '' : s.slice(q);
  return p.replace(/\/(index|default)\.(html?|php|aspx?)$/i, '').replace(/\/$/, '') + query;
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const transient = (e, status) => status === 429 || status >= 500 || (e && /ETIMEDOUT|ECONNRESET|ECONNREFUSED|EAI_AGAIN|ENOTFOUND|EPIPE|socket hang up/i.test(`${e.code || ''} ${e.message || ''}`));
const why = (e) => {
  const c = e && e.code;
  if (c === 'ENOTFOUND' || c === 'EAI_AGAIN') return 'the site could not be found (check the internet connection)';
  if (c === 'ECONNREFUSED' || c === 'ECONNRESET') return 'the site closed the connection';
  if (c === 'ETIMEDOUT') return 'no answer in 30 seconds';
  if (c === 'TOOBIG') return 'the page is too large';
  if (c && /CERT|SSL|TLS/i.test(c)) return 'the site\'s security certificate was not accepted';
  return (e && e.message) || 'it could not be read';
};

// ---------- pictures ----------
function imageType(b) {
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg';
  if (b.length > 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (b.length > 6 && /^GIF8[79]a$/.test(b.toString('latin1', 0, 6))) return 'gif';
  if (b.length > 12 && b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') return 'webp';
  return '';
}
// Width and height from the file's own header (0 when they cannot be read).
function imageSize(b, t) {
  try {
    if (t === 'png') return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
    if (t === 'gif') return { w: b.readUInt16LE(6), h: b.readUInt16LE(8) };
    if (t === 'webp') {
      const kind = b.toString('latin1', 12, 16);
      if (kind === 'VP8X') return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
      if (kind === 'VP8L') { const x = b.readUInt32LE(21); return { w: 1 + (x & 0x3fff), h: 1 + ((x >> 14) & 0x3fff) }; }
      if (kind === 'VP8 ') return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
    }
    if (t === 'jpg') {
      let i = 2;
      while (i + 9 < b.length) {
        if (b[i] !== 0xff) { i++; continue; }
        const m = b[i + 1];
        if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { w: b.readUInt16BE(i + 7), h: b.readUInt16BE(i + 5) };
        if (m === 0xd8 || m === 0x01 || (m >= 0xd0 && m <= 0xd7)) { i += 2; continue; }
        i += 2 + b.readUInt16BE(i + 2);
      }
    }
  } catch { /* fall through */ }
  return { w: 0, h: 0 };
}

async function saveImage(src, imgDir, savedImages) {
  if (savedImages.has(src)) return savedImages.get(src);
  let out = null;
  try {
    if (sameSitesOrSub(src)) {
      // Only the kinds imageType() knows (no AVIF), so a site that picks by Accept sends one of them.
      const r = await fetchFollow(src, { accept: 'image/webp,image/png,image/jpeg,image/gif;q=0.9,*/*;q=0.1', maxBytes: MAX_IMG_BYTES }, sameSitesOrSub);
      const t = r.status === 200 ? imageType(r.body) : '';
      if (t) {
        const { w, h } = imageSize(r.body, t);
        // Spacers and icons (small by the file's own size) are not part of the reading.
        if (!(w && w < 48) && !(h && h < 48)) {
          const file = `${crypto.createHash('sha1').update(src).digest('hex')}.${t}`;
          writeAtomic(path.join(imgDir, file), r.body);
          out = { file, w, h };
        }
      }
    }
  } catch { out = null; }
  savedImages.set(src, out);
  return out;
}

// ---------- files ----------
function writeAtomic(file, data) {
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, data);
  // On Windows a file the server is reading at that moment cannot be replaced: try again a few times.
  for (let i = 0; ; i++) {
    try { fs.renameSync(tmp, file); return; } catch (e) {
      if (i >= 8 || !/EPERM|EBUSY|EACCES/.test(e.code || '')) { try { fs.unlinkSync(tmp); } catch {} throw e; }
      const until = Date.now() + 150 * (i + 1); while (Date.now() < until) { /* wait */ }
    }
  }
}
const readJson = (f, fallback) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return fallback; } };

// ---------- one page ----------
async function savePage(key, url, ctx) {
  let r, lastErr;
  for (let attempt = 0; attempt < 2; attempt++) {
    lastErr = null;
    try {
      r = await fetchFollow(url, { accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.1', maxBytes: MAX_PAGE_BYTES }, sameSites);
      if (!transient(null, r.status)) break;
    } catch (e) { lastErr = e; if (!transient(e)) break; }
    // A busy site or a dropped connection: one more try after a pause (Retry-After when the site gives one, at most a minute).
    if (attempt === 1) break;
    const ra = r && Number(r.headers && r.headers['retry-after']);
    await sleep(Number.isFinite(ra) && ra > 0 ? Math.min(60, ra) * 1000 : 10000);
  }
  if (lastErr) return { ok: false, why: why(lastErr) };
  if (r.status === 404 || r.status === 410) return { ok: false, why: `the site says this page does not exist (${r.status})` };
  if (r.status === 401 || r.status === 403) return { ok: false, why: `the site refused this request (${r.status})` };
  if (r.status !== 200) return { ok: false, why: `the site answered ${r.status}` };
  // A page that moved to another page (a missing page sent to the home page, say) is not saved under this address:
  // only http to https, www or not, a trailing slash or index.html may differ.
  if (r.finalUrl !== url && pageOf(savedKey(r.finalUrl)) !== pageOf(key)) return { ok: false, why: `the site sends this address to another page (${r.finalUrl})` };
  const ct = String(r.headers['content-type'] || '');
  if (ct && !/text\/html|application\/xhtml\+xml/i.test(ct)) return { ok: false, why: `it is not a web page (${ct.split(';')[0]})` };
  const html = decodeBody(r.body, ct);
  const page = extract(html, r.finalUrl);
  if (!page || page.chars < ctx.minChars) return { ok: false, why: `too little readable text on the page (${page ? page.chars : 0} letters)` };
  // Pictures inside the text, from the same sites, saved next to the page; any other picture is left out.
  const blocks = [];
  for (const b of page.blocks) {
    if (b.t !== 'img') { blocks.push(b); continue; }
    const img = await saveImage(b.src, ctx.imgDir, ctx.savedImages);
    if (img) blocks.push({ t: 'img', file: img.file, alt: b.alt, w: img.w, h: img.h });
  }
  const site = siteOf(key);
  const doc = {
    v: 1, key, url, finalUrl: r.finalUrl, site, siteName: SITES[site], title: page.title || SITES[site], savedAt: new Date().toISOString(),
    chars: page.chars, blocks,
  };
  const id = pageId(key);
  writeAtomic(path.join(ctx.pagesDir, `${id}.json`), JSON.stringify(doc));
  return { ok: true, row: { id, title: doc.title, site, url, finalUrl: doc.finalUrl, savedAt: doc.savedAt, chars: doc.chars } };
}

// Sites in turn (a Darpan page, then a sikh-history.com page, ...), so no one site gets every request in a row.
function interleave(keys) {
  const by = new Map();
  for (const k of keys) { const s = siteOf(k); if (!by.has(s)) by.set(s, []); by.get(s).push(k); }
  const lists = [...by.values()];
  const out = [];
  for (let i = 0; out.length < keys.length; i++) for (const l of lists) if (i < l.length) out.push(l[i]);
  return out;
}

async function main() {
  let o;
  try { o = options(process.argv.slice(2)); } catch (e) { console.error(e.message); process.exitCode = 2; return; }
  if (o.help) { console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 22).map((l) => l.replace(/^\/\/ ?/, '')).join('\n')); return; }
  const dataDir = path.resolve(o.data);
  if (!fs.existsSync(dataDir)) { console.error(`The data folder was not found: ${dataDir}`); process.exitCode = 2; return; }
  const dir = path.join(dataDir, 'saved_pages');
  const pagesDir = path.join(dir, 'pages'), imgDir = path.join(dir, 'img');
  const indexFile = path.join(dir, 'index.json'), failFile = path.join(dir, 'failures.json');

  const { found, read } = collect(dataDir);
  console.log(`Read ${read.length} content lists in ${dataDir}`);
  const all = [...found.keys()].filter((k) => !o.site || siteOf(k) === o.site);
  const count = (keys) => { const c = {}; for (const k of keys) c[siteOf(k)] = (c[siteOf(k)] || 0) + 1; return c; };
  const linked = count(all);
  console.log(`Pages the app links to: ${all.length} (${Object.entries(linked).map(([s, n]) => `${SITES[s]} ${n}`).join(', ') || 'none'})`);

  fs.mkdirSync(pagesDir, { recursive: true });
  fs.mkdirSync(imgDir, { recursive: true });
  const index = readJson(indexFile, { v: 1, pages: {} });
  if (!index.pages || typeof index.pages !== 'object') index.pages = {};
  const failures = readJson(failFile, {});
  // A page written by a run that stopped before it updated the index is taken in, not fetched again.
  for (const k of all) {
    if (index.pages[k]) continue;
    const d = readJson(path.join(pagesDir, `${pageId(k)}.json`), null);
    if (d && d.key === k && Array.isArray(d.blocks)) index.pages[k] = { id: pageId(k), title: d.title, site: d.site, url: d.url, finalUrl: d.finalUrl, savedAt: d.savedAt, chars: d.chars };
  }
  // A copy saved from another page (the site had sent the address elsewhere) is not this page: it is fetched again.
  for (const k of all) {
    const row = index.pages[k];
    if (row && row.finalUrl && row.url && row.finalUrl !== row.url && pageOf(savedKey(row.finalUrl)) !== pageOf(k)) delete index.pages[k];
  }
  const already = new Set(all.filter((k) => index.pages[k] && fs.existsSync(path.join(pagesDir, `${index.pages[k].id}.json`))));
  // A page whose file has gone is fetched again.
  for (const k of all) if (index.pages[k] && !already.has(k)) delete index.pages[k];
  const todo = interleave(all.filter((k) => o.refresh || !already.has(k))).slice(0, o.limit);
  const todoSet = new Set(todo);
  console.log(`Already saved: ${already.size}. To fetch now: ${todo.length}${o.limit < Infinity ? ` (--limit ${o.limit})` : ''}.`);
  if (o.list) { for (const k of todo) console.log(`  ${found.get(k)}`); return; }

  const writeState = () => {
    index.v = 1; index.at = new Date().toISOString();
    writeAtomic(indexFile, JSON.stringify(index));
    writeAtomic(failFile, JSON.stringify(failures, null, 1));
  };
  let stopping = false;
  process.on('SIGINT', () => { if (stopping) process.exit(130); stopping = true; console.log('\nStopping after this page (press Ctrl+C again to stop now)...'); });

  const ctx = { pagesDir, imgDir, minChars: o.minChars, savedImages: new Map() };
  const result = {}; // site -> { saved, failed }
  const failedNow = [];
  const started = Date.now();
  for (let i = 0; i < todo.length && !stopping; i++) {
    const k = todo[i], url = found.get(k), s = siteOf(k);
    result[s] = result[s] || { saved: 0, failed: 0 };
    const r = await savePage(k, url, ctx);
    if (r.ok) { index.pages[k] = r.row; delete failures[k]; result[s].saved++; }
    else {
      // A page that fails now stays saved if an earlier run saved it (--refresh); it is listed either way.
      const prev = failures[k];
      failures[k] = { url, why: r.why, at: new Date().toISOString(), tries: (prev && prev.tries ? prev.tries : 0) + 1 };
      result[s].failed++; failedNow.push(`${SITES[s]}: ${url} - ${r.why}`);
    }
    const n = i + 1;
    if (n % 10 === 0 || n === todo.length) writeState();
    if (n % 10 === 0 || n === todo.length) {
      const per = (Date.now() - started) / n, left = Math.round(((todo.length - n) * per) / 60000);
      console.log(`  ${n} of ${todo.length} done${todo.length > n ? `, about ${left} min left` : ''}`);
    }
    if (i < todo.length - 1 && !stopping) await sleep(o.delay);
  }
  writeState();

  // The summary, per site; failed pages are listed in saved_pages/last-run.txt and left out of the app.
  const lines = [`Saved pages run ${new Date().toISOString()} (data folder ${dataDir})`, ''];
  lines.push('Site | linked | saved now | already saved | failed');
  for (const s of Object.keys(SITES)) {
    if (o.site && s !== o.site) continue;
    const l = linked[s] || 0;
    if (!l) { lines.push(`${SITES[s]} | 0 | 0 | 0 | 0`); continue; }
    const r = result[s] || { saved: 0, failed: 0 };
    const kept = [...already].filter((k) => siteOf(k) === s && !todoSet.has(k)).length;
    lines.push(`${SITES[s]} | ${l} | ${r.saved} | ${kept} | ${r.failed}`);
  }
  const inApp = all.filter((k) => index.pages[k]).length;
  const more = inApp < all.length && (stopping || todo.length < all.length - already.size) ? ' Run it again to carry on.' : '';
  lines.push('', `In the app now: ${inApp} of ${all.length} linked pages.${more}`);
  if (failedNow.length) lines.push('', `Failed this run (${failedNow.length}), left out of the website until saved:`, ...failedNow);
  writeAtomic(path.join(dir, 'last-run.txt'), lines.join('\r\n') + '\r\n');
  console.log('');
  for (const l of lines.slice(2, failedNow.length ? lines.length - failedNow.length - 2 : lines.length)) console.log(l);
  if (failedNow.length) {
    console.log('');
    console.log(`Failed this run: ${failedNow.length} (left out of the website). The list is in ${path.join(dir, 'last-run.txt')}`);
    for (const f of failedNow.slice(0, 15)) console.log(`  ${f}`);
    if (failedNow.length > 15) console.log(`  ... and ${failedNow.length - 15} more in last-run.txt`);
  }
}

if (require.main === module) main().catch((e) => { console.error('The saver stopped:', e && e.stack ? e.stack : e); process.exitCode = 1; });

module.exports = { collect, options, imageType, imageSize, interleave, savePage, pageOf, ANGS };
