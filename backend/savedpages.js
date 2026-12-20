// Saved pages (owner, 20 Dec 2026): pages from four sites that refuse to be shown inside other apps on the web (SikhNet
// news stories and other www.sikhnet.com pages, Gurmat Veechar text pages, Sri Guru Granth Darpan, sikh-history.com).
// The owner reports that his permission from those sites covers copying their text into Sangat Saathi and showing it
// there. backend/scripts/save-pages.js saves each page the app's content links to (npm run pages:save); this file
// serves what it saved, for the app's own reader (app/saved-page.tsx), which names the site on every page.
//
//   GET /api/saved-pages                  -> { count, keys, at }  the saved pages' keys (savedKey below)
//   GET /api/saved-pages/page?url=<url>   -> the saved page { url, finalUrl, key, site, siteName, title, savedAt, blocks }
//                                            404 { reason: 'not-saved' } when that page has no saved copy
//   GET /api/saved-pages/img/<file>       -> a picture from a saved page
//
// Files (DATA_DIR/saved_pages, written only by the saver): index.json { v, at, pages: { key: { id, title, site, url,
// savedAt, chars } } }, pages/<id>.json, img/<sha1>.<ext>. The server only reads them, again whenever index.json changes.
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// The sites, by bare host (no www). www.sikhnet.com pages only: play.sikhnet.com (the Recordings screen) and
// radio.sikhnet.com (streams) are not pages to save.
const SITES = {
  'sikhnet.com': 'SikhNet',
  'gurmatveechar.com': 'Gurmat Veechar',
  'gurugranthdarpan.net': 'Sri Guru Granth Darpan',
  'sikh-history.com': 'Sikh History (sikh-history.com)',
};
const PAGE_EXT = /\.(html?|php|aspx?|shtml|cfm|jsp)$/i;
const bare = (h) => String(h || '').toLowerCase().replace(/^www\./, '');

// The one key for a page address, the same in the app (src/savedpages/logic.ts; savedpages.test.js checks they agree):
// https, the host without www, the path (no trailing slash), the query as given, never the #part. '' when the address is
// not a page of the four sites: another site, a file (audio, a picture, a PDF), a SikhNet audio page, an address with a
// user name or another port, or a template address ({ang4}).
function savedKey(raw) {
  let u;
  try { u = new URL(String(raw || '').trim()); } catch { return ''; }
  if ((u.protocol !== 'https:' && u.protocol !== 'http:') || u.username || u.password) return '';
  if (u.port && u.port !== '80' && u.port !== '443') return '';
  const host = u.hostname.toLowerCase();
  const site = bare(host);
  if (!SITES[site]) return '';
  if (site === 'sikhnet.com' && host !== 'sikhnet.com' && host !== 'www.sikhnet.com') return '';
  let p = u.pathname.replace(/\/{2,}/g, '/');
  if (/[{}]|%7b|%7d/i.test(p + u.search)) return '';
  const last = p.split('/').pop() || '';
  if (last.includes('.') && !PAGE_EXT.test(last)) return '';
  if (site === 'sikhnet.com' && /^\/(gurbani\/audio|radio|stream)(\/|$)/i.test(p)) return '';
  if (p.length > 1) p = p.replace(/\/+$/, '');
  return `https://${site}${p || '/'}${u.search}`;
}
const pageId = (key) => crypto.createHash('sha1').update(key).digest('hex');
const siteOf = (key) => { try { return bare(new URL(key).hostname); } catch { return ''; } };

const ID = /^[a-f0-9]{40}$/;
const IMG = /^[a-f0-9]{40}\.(jpg|png|gif|webp)$/;
const IMG_TYPE = { jpg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp' };

function create({ dataDir }) {
  const dir = path.join(dataDir, 'saved_pages');
  const indexFile = path.join(dir, 'index.json');
  let cache = { at: -1, pages: {}, keys: [] };
  // The index, read again only when the file changes. A damaged or missing file means no saved pages (logged once).
  let warned = false;
  function index() {
    let st;
    try { st = fs.statSync(indexFile); } catch { cache = { at: -1, pages: {}, keys: [] }; return cache; }
    if (st.mtimeMs === cache.at) return cache;
    try {
      const j = JSON.parse(fs.readFileSync(indexFile, 'utf8'));
      const pages = j && typeof j.pages === 'object' && j.pages ? j.pages : {};
      const keys = Object.keys(pages).filter((k) => savedKey(k) === k && pages[k] && ID.test(String(pages[k].id || '')));
      cache = { at: st.mtimeMs, pages, keys: keys.sort(), keySet: new Set(keys) };
      warned = false;
    } catch (e) {
      if (!warned) { console.warn('Saved pages: index.json could not be read:', e.message); warned = true; }
      cache = { at: st.mtimeMs, pages: {}, keys: [] };
    }
    return cache;
  }

  function list() { const c = index(); return { count: c.keys.length, keys: c.keys, at: c.at > 0 ? new Date(c.at).toISOString() : '' }; }

  function page(url) {
    const key = savedKey(url);
    if (!key) return null;
    const c = index();
    const row = c.pages[key];
    if (!row || !ID.test(String(row.id || '')) || !(c.keySet && c.keySet.has(key))) return null;
    try {
      const p = JSON.parse(fs.readFileSync(path.join(dir, 'pages', `${row.id}.json`), 'utf8'));
      if (!p || p.key !== key || !Array.isArray(p.blocks)) return null;
      return p;
    } catch { return null; }
  }

  // The routes, inside /api/saved-pages. send(res, code, obj, headers) is the server's JSON sender; sendCached(req, res,
  // obj) answers with an ETag (a minute's cache, then asked again) and gzip.
  function route(req, res, parts, url, { send, sendCached }) {
    if (req.method !== 'GET') return send(res, 405, { error: 'Only GET' });
    if (parts.length === 2) return sendCached(req, res, list());
    if (parts[2] === 'page' && parts.length === 3) {
      const p = page(url.searchParams.get('url'));
      if (!p) return send(res, 404, { error: 'This page has no saved copy', reason: 'not-saved' }, { 'Cache-Control': 'no-store' });
      return sendCached(req, res, p);
    }
    if (parts[2] === 'img' && parts.length === 4 && IMG.test(parts[3])) {
      const f = path.join(dir, 'img', parts[3]);
      let buf;
      try { buf = fs.readFileSync(f); } catch { return send(res, 404, { error: 'No such picture' }); }
      res.writeHead(200, { 'Content-Type': IMG_TYPE[parts[3].split('.').pop()], 'Content-Length': buf.length, 'Cache-Control': 'public, max-age=604800, immutable',
        'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; sandbox", 'Access-Control-Allow-Origin': '*' });
      return res.end(buf);
    }
    return send(res, 404, { error: 'Not found' });
  }

  return { list, page, route, dir };
}

module.exports = { create, savedKey, pageId, siteOf, SITES, ID, IMG };
