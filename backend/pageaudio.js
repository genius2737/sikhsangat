// Recordings on a SikhNet Play or SikhLive.com page, for the app's own player (owner request, 19 Dec 2026: every link
// must play or open inside Sangat Saathi, never in the other site or its app; the owner reports he has the permissions).
//
//   GET /api/page-audio?url=<https page>
//     200 { url, site, title, tracks: [{ title, artist, album, duration, audio, page, kind }], folders: [{ title, url }], readAt,
//           oldPlayer? }   oldPlayer 'flash': nothing to play, because the page's only player is Flash
//     400 not a page this reads; 404 the site no longer has the page; 502 the page could not be read (the app says so
//     and offers Try again)
//
// What is read, and from where:
//  - play.sikhnet.com track, album, playlist, collection and artist pages: the page's own data block (__NEXT_DATA__).
//    Each track row there carries its audio address ("resource", a www.sikhnet.com/gurbani/audio/play/<n> address)
//    and its name, artist, album and length. Links to the page's albums, playlists and collections become folders.
//  - sikhlive.com pages (.htm / .html and folders): every link or player on the page to an audio or video file on
//    sikhlive.com, with the link's own words as the title, and every link to another sikhlive.com page as a folder.
// Only the list (names and addresses) is kept, for 6 hours (10 minutes after a failure or an empty page). No audio is fetched, copied
// or stored here: the app's player streams each address from the site itself, as the Library already does.
//
// Safety: only the hosts in HOSTS, https (a SikhLive http link is read as https), ports 443 only, at most 3 redirects
// and each must stay on HOSTS, addresses on this machine or a private network refused (framecheck's lookup), 2 MB
// at most per page, 15 s at most, one request at a time per page and at most 4 pages being read at once.
const dns = require('dns');
const https = require('https');
const { privateAddress } = require('./framecheck');
const media = require('./mediaresolve');

const SIKHNET = 'play.sikhnet.com';
const SIKHLIVE = 'sikhlive.com';
const HOSTS = [SIKHNET, SIKHLIVE];
const TTL_MS = 6 * 3600 * 1000;
const TTL_FAIL_MS = 10 * 60 * 1000;
const MAX_BYTES = 2 * 1024 * 1024;
const TIMEOUT_MS = 15000;
const MAX_REDIRECTS = 3;
const MAX_CACHE = 1500;
const MAX_BUSY = 4;
const MAX_TRACKS = 500;
const MAX_FOLDERS = 300;
// New pages read from the two sites per 10 minutes (cached answers do not count), so the sites are never flooded:
// at most MAX_NEW_PER_CLIENT for one visitor, and MAX_NEW_PER_WINDOW in all. One visitor cannot use up everyone's share.
// Many people can share one address (a phone network, a Gurdwara's Wi-Fi), so a visitor's share is generous; an IPv6
// visitor is counted by their /64, the block one home or phone gets, so changing address inside it does not help.
const MAX_NEW_PER_WINDOW = 200;
const MAX_NEW_PER_CLIENT = 80;
const WINDOW_MS = 10 * 60 * 1000;

const bare = (h) => String(h || '').toLowerCase().replace(/^www\./, '');
// Who asks, for the limits: an IPv4 address as it is, an IPv6 address by its first four groups (its /64).
function clientKey(ip) {
  const v = String(ip || '').toLowerCase().replace(/^::ffff:(?=\d+\.)/, '');
  if (!v.includes(':')) return v;
  const [head, tail = ''] = v.split('::');
  const h = head ? head.split(':') : [], t = tail ? tail.split(':') : [];
  const full = v.includes('::') ? [...h, ...Array(Math.max(0, 8 - h.length - t.length)).fill('0'), ...t] : h;
  return full.slice(0, 4).map((x) => x.replace(/^0+(?=.)/, '')).join(':') + '::/64';
}
const AUDIO = /\.(mp3|m4a|aac|ogg|oga|opus|wav)$/i;
const VIDEO = /\.(mp4|m4v|webm)$/i;
const PAGE = /(\/|\.html?)$/i;
const SIKHNET_PAGE = /^\/(track|album|playlist|collection|artist)\/[^\s?#\\/]+(\/tracks|\/albums)?\/?$/;
const SIKHNET_AUDIO = /^https:\/\/(www\.)?sikhnet\.com\/gurbani\/audio\/play\/\d+$/i;
// A track row's audio address: SikhNet's play address, or an audio file on SikhNet's own storage (sikhnet.com, sikhnet.io).
function sikhnetAudio(raw) {
  const v = String(raw || '').trim().replace(/^http:/i, 'https:');
  if (SIKHNET_AUDIO.test(v)) return v;
  let u;
  try { u = new URL(v); } catch { return ''; }
  return u.protocol === 'https:' && !u.port && /(^|\.)sikhnet\.(com|io)$/i.test(u.hostname) && AUDIO.test(u.pathname) ? u.href : '';
}

// Is this an address this reader can turn into recordings? (The app keeps the same rule: src/pageaudio/logic.ts.)
function readable(raw) {
  let u;
  try { u = new URL(String(raw || '')); } catch { return null; }
  if (!/^https?:$/.test(u.protocol) || (u.port && u.port !== '443' && u.port !== '80') || u.username || u.password) return null;
  const host = bare(u.hostname);
  if (host === SIKHNET && u.protocol === 'https:' && SIKHNET_PAGE.test(u.pathname)) return { site: SIKHNET, url: `https://${SIKHNET}${u.pathname.replace(/\/$/, '')}` };
  // SikhLive's pages are plain files: a query changes nothing on them, so it is dropped (and so cannot make one page
  // look like many, for the cache or the limits below).
  if (host === SIKHLIVE && (PAGE.test(u.pathname) || !/\.[a-z0-9]{2,5}$/i.test(u.pathname))) return { site: SIKHLIVE, url: `https://${SIKHLIVE}${u.pathname}` };
  return null;
}

// ---------- reading a page (pure: the tests run these on saved samples) ----------
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', '#39': "'" };
const decode = (s) => String(s || '').replace(/&(#x[0-9a-f]+|#\d+|[a-z0-9]+);/gi, (m, e) => {
  const k = e.toLowerCase();
  if (k in ENT) return ENT[k];
  if (k.startsWith('#x')) { const n = parseInt(k.slice(2), 16); return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : ''; }
  if (k.startsWith('#')) { const n = Number(k.slice(1)); return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : ''; }
  return m;
});
const text = (v) => (typeof v === 'string' ? decode(v.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim().slice(0, 200) : '');
const duration = (v) => (/^(\d+:)?\d{1,2}:\d{2}$/.test(text(v)) ? text(v) : '');
// A file's name as a person reads it: no folders, no extension, no site name, underscores and %20 as spaces.
function fileTitle(u) {
  let name = u.pathname.split('/').pop() || '';
  try { name = decodeURIComponent(name); } catch { /* keep it as written */ }
  return name.replace(/\.[a-z0-9]{2,5}$/i, '').replace(/[-\s]*sikhlive\.com\s*$/i, '').replace(/[_]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 200);
}
function sikhnetData(html) {
  const m = /<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/.exec(html);
  if (!m) return null;
  try { return JSON.parse(m[1]).props.pageProps || null; } catch { return null; }
}

// SikhNet's own menu rows, the same names as src/sikhnetplay/logic.ts leaves out (critique M20).
const SIKHNET_MENU = /^(your \d{4} replay|surprise me\b.*|mainstream)$/i;
function readSikhnet(html, pageUrl) {
  const props = sikhnetData(html);
  if (!props) return { title: '', tracks: [], folders: [], unreadable: true };
  const ownSlug = new URL(pageUrl).pathname.slice(1).replace(/\/$/, '').replace(/\/(tracks|albums)$/, '');
  const tracks = [], folders = [];
  const seenAudio = new Set(), seenFolder = new Set([ownSlug]);
  const walk = (o, depth) => {
    if (depth > 60 || !o || typeof o !== 'object') return;
    if (Array.isArray(o)) { for (const x of o) walk(x, depth + 1); return; }
    const a = o.action && typeof o.action === 'object' ? o.action : null;
    const slug = a && typeof a.pathSlug === 'string' ? a.pathSlug.replace(/^\//, '') : '';
    const audio = a ? sikhnetAudio(a.resource) : '';
    if (slug.startsWith('track/') && audio) {
      const info = a.trackInfo && typeof a.trackInfo === 'object' ? a.trackInfo : {};
      const title = text(info.name) || text(o.title);
      if (title && !seenAudio.has(audio) && tracks.length < MAX_TRACKS) {
        seenAudio.add(audio);
        tracks.push({ title, artist: text(info.artistName) || text(o.subtitle), album: text(info.albumName),
          duration: duration(info.playbackTime) || duration(o.rightTitle), audio, page: `https://${SIKHNET}/${slug}`, kind: 'audio' });
      }
    } else if (/^(album|playlist|collection|artist)\/[^\s?#\\/]+$/.test(slug) && !seenFolder.has(slug) && folders.length < MAX_FOLDERS) {
      const title = text(o.title);
      if (title && !SIKHNET_MENU.test(title)) { seenFolder.add(slug); folders.push({ title, url: `https://${SIKHNET}/${slug}` }); }
    }
    for (const [k, v] of Object.entries(o)) if (k !== 'trackInfo') walk(v, depth + 1);
  };
  const page = props.pageData || props;
  walk(page, 0);
  const attrs = page && page.standardPage && page.standardPage.attributes;
  return { title: text(attrs && attrs.title) || text(attrs && attrs.name), tracks, folders };
}

// href, src and the <param name="src|url|filename|FileName" value=...> of old embedded players.
const LINK = /<(a|area|embed|source|audio|video|iframe|param|frame)\b([^>]*)>/gi;
const ATTR = (tag, name) => { const m = new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i').exec(tag); return m ? (m[2] ?? m[3] ?? m[4] ?? '') : ''; };
// Every SikhLive.com page carries the site's own menu (Home, donate, Contact, Donors List, the front page of each
// section). A link of the page itself leads to more recordings when it stays in the page's own section; the menu's do not,
// so they are left out (critique H21). Names checked against the 700 SikhLive pages in src/data/seed/*_links.json.
const MENU_WORD = /\b(donat\w*|donors?|contact(\s*us)?|guest\s*book|feed\s*back|site\s*map|privacy|disclaimer|advertis\w*|subscri\w*|volunteers?|webmaster|log\s*in|sign\s*(in|up)|register)\b/i;
const MENU_NAME = /^(home|home\s*page|main(\s*(menu|page))?|menu|index|about(\s*us)?|links?|search|news|help|faqs?|credits?|back|next|top|history(\s*menu)?|photos?|gallery|download(s)?)$/i;
const partsOf = (u) => u.pathname.split('/').filter(Boolean).map((x) => { try { return decodeURIComponent(x); } catch { return x; } });
const stemOf = (name) => String(name || '').replace(/\.[a-z0-9]{2,5}$/i, '').trim().toLowerCase();
const A_TO_Z = 'a to z pages all'; // the lists of artists: only the section front pages and each other lead there
function leadsToRecordings(page, link, title) {
  const from = partsOf(page), to = partsOf(link);
  const name = stemOf(to[to.length - 1]);
  if ([String(title || '').trim(), name].some((x) => MENU_WORD.test(x) || MENU_NAME.test(x))) return false;
  // A page at the top of the site is a section's front page (the menu), unless this one is a part of it ("Sikh Song remix").
  if (to.length === 1) return from.length === 1 && name.startsWith(stemOf(from[0]).replace(/[\s\d]+$/, ''));
  if (from.length === 1) return true; // a section's front page lists its own artists and albums
  const [a, b] = [from[0].toLowerCase(), to[0].toLowerCase()];
  return a === b || a === A_TO_Z;
}
function readSikhlive(html, pageUrl) {
  const base = new URL(pageUrl);
  const tracks = [], folders = [];
  // The page itself in the same form as the links (https, bare host, no query or fragment), so it is never its own folder.
  const self = new URL(base.href); self.protocol = 'https:'; self.hostname = SIKHLIVE; self.port = ''; self.search = ''; self.hash = '';
  const seenAudio = new Set(), seenFolder = new Set([self.href]);
  const titleTag = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  let m;
  LINK.lastIndex = 0;
  while ((m = LINK.exec(html))) {
    const tag = m[1].toLowerCase(), attrs = m[2];
    let ref = tag === 'param' ? (/\bname\s*=\s*["']?(src|url|filename)\b/i.test(attrs) ? ATTR(attrs, 'value') : '') : ATTR(attrs, tag === 'a' || tag === 'area' ? 'href' : 'src');
    ref = decode(ref).trim();
    if (!ref || /^(javascript|mailto|tel|data):/i.test(ref) || ref.startsWith('#')) continue;
    let u;
    try { u = new URL(ref.replace(/\\/g, '/'), base); } catch { continue; }
    if (!/^https?:$/.test(u.protocol)) continue;
    // A YouTube video on the page plays in YouTube's official player inside the app (src/links/EmbedView.tsx).
    if (bare(u.hostname) !== SIKHLIVE) {
      if (/(^|\.)(youtube\.com|youtu\.be|youtube-nocookie\.com)$/i.test(u.hostname)) {
        const e = media.officialEmbed(u.href);
        const key = e && e.url;
        if (key && !seenAudio.has(key) && tracks.length < MAX_TRACKS && e.kind === 'video') {
          seenAudio.add(key);
          const words = tag === 'a' ? text(html.slice(LINK.lastIndex, Math.max(LINK.lastIndex, html.indexOf('</a', LINK.lastIndex)))) : '';
          // SikhLive.com writes its players as http://www.youtube.com/embed/...; the app takes https addresses only.
          const watch = new URL(e.page || u.href);
          watch.protocol = 'https:';
          tracks.push({ title: words || text(ATTR(attrs, 'title')) || 'YouTube video', artist: '', album: '', duration: '', audio: watch.href, page: base.href, kind: 'embed' });
        }
      }
      continue;
    }
    u.protocol = 'https:'; u.hostname = SIKHLIVE; u.port = ''; u.hash = '';
    // The words of an <a> link: up to its closing tag (an image's alt when that is all there is).
    let words = '';
    if (tag === 'a') {
      const end = html.indexOf('</a', LINK.lastIndex);
      const inner = end > 0 && end - LINK.lastIndex < 2000 ? html.slice(LINK.lastIndex, end) : '';
      words = text(inner) || text(ATTR(inner, 'alt')) || text(ATTR(attrs, 'title'));
    }
    const file = u.pathname;
    if (AUDIO.test(file) || VIDEO.test(file)) {
      const audio = u.href;
      if (seenAudio.has(audio) || tracks.length >= MAX_TRACKS) continue;
      seenAudio.add(audio);
      const generic = /^(download|play|listen|click here|here|mp3|audio|video|right click.*|save.*)$/i.test(words);
      tracks.push({ title: (!generic && words) || fileTitle(u), artist: '', album: '', duration: '', audio, page: base.href, kind: VIDEO.test(file) ? 'video' : 'audio' });
    } else if ((tag === 'a' || tag === 'area' || tag === 'frame' || tag === 'iframe') && (PAGE.test(file) || !/\.[a-z0-9]{2,5}$/i.test(file))) {
      // A page in a frame (old SikhLive pages are framesets) is a folder too, so its recordings can be opened.
      u.search = ''; // as readable() reads it
      const key = u.href;
      if (seenFolder.has(key) || folders.length >= MAX_FOLDERS || u.pathname === '/' || /^\/index\.html?$/i.test(u.pathname)) continue;
      seenFolder.add(key);
      if (!leadsToRecordings(base, u, words)) continue;
      folders.push({ title: words || fileTitle(u) || u.pathname, url: key });
    }
  }
  const out = { title: text(titleTag ? titleTag[1] : '').replace(/\s*[-|:]\s*sikhlive\.com\s*$/i, ''), tracks, folders };
  // Many SikhLive.com video pages (Sant Singh Ji Maskeen's katha videos, some songs and speeches) play only in the old
  // Flash player (a .swf with an .flv file). No browser or phone has played Flash since 2021, on SikhLive.com either,
  // and an .flv file does not play in a browser's own video player. The answer says so, so the app can say it plainly.
  if (!tracks.length && FLASH.test(html)) out.oldPlayer = 'flash';
  return out;
}
const FLASH = /\.(swf|flv)\b/i;

function readPage(site, html, pageUrl) {
  return site === SIKHNET ? readSikhnet(html, pageUrl) : readSikhlive(html, pageUrl);
}

// ---------- fetching ----------
function create({ now = () => Date.now(), get = null } = {}) {
  const cache = new Map();
  const pending = new Map();
  let reads = [];
  let busy = 0;
  const waiting = [];
  const slot = () => (busy < MAX_BUSY ? (busy++, Promise.resolve()) : new Promise((r) => waiting.push(r)).then(() => { busy++; }));
  const free = () => { busy--; const next = waiting.shift(); if (next) next(); };

  const lookup = (host, opts, cb) => {
    dns.lookup(host, { ...opts, all: true }, (err, all) => {
      if (err) return cb(err);
      const list = Array.isArray(all) ? all : [{ address: all, family: opts && opts.family }];
      if (!list.length || list.some((a) => privateAddress(a.address))) return cb(Object.assign(new Error('address not allowed'), { code: 'ENOTALLOWED' }));
      if (opts && opts.all) return cb(null, list);
      cb(null, list[0].address, list[0].family);
    });
  };
  // One GET, the body read up to MAX_BYTES. Redirects are returned, not followed (each is checked by run()).
  const fetchOnce = get || ((u) => new Promise((resolve, reject) => {
    const req = https.request(u, { method: 'GET', lookup, timeout: TIMEOUT_MS, headers: { 'User-Agent': 'Mozilla/5.0 (Sangat Saathi recordings list)', Accept: 'text/html' } }, (res) => {
      const status = res.statusCode || 0;
      if (status >= 300 && status < 400) { res.destroy(); return resolve({ status, location: res.headers.location || '' }); }
      const chunks = []; let size = 0;
      res.on('data', (c) => { size += c.length; if (size > MAX_BYTES) { res.destroy(); reject(Object.assign(new Error('page too large'), { code: 'ETOOBIG' })); } else chunks.push(c); });
      res.on('end', () => resolve({ status, body: Buffer.concat(chunks).toString('utf8') }));
      res.on('error', reject);
    });
    // TIMEOUT_MS for the whole read, not only for a quiet connection: a page that trickles in is cut off too.
    const all = setTimeout(() => req.destroy(Object.assign(new Error('timeout'), { code: 'ETIMEDOUT' })), TIMEOUT_MS);
    req.on('close', () => clearTimeout(all));
    req.on('timeout', () => req.destroy(Object.assign(new Error('timeout'), { code: 'ETIMEDOUT' })));
    req.on('error', reject);
    req.end();
  }));

  async function run(start) {
    let target = new URL(start.url);
    for (let i = 0; i <= MAX_REDIRECTS; i++) {
      const r = await fetchOnce(target);
      if (r.status >= 300 && r.status < 400 && r.location) {
        // The redirect is followed as given (a site may move a page to its www. or slash form), but it must stay on the
        // same site, over https (a SikhLive http address is read as https), on the standard port, with no login.
        let next;
        try { next = new URL(String(r.location), target); } catch { throw new Error('bad redirect'); }
        if (start.site === SIKHLIVE && next.protocol === 'http:') next.protocol = 'https:';
        if (next.protocol !== 'https:' || bare(next.hostname) !== start.site || (next.port && next.port !== '443') || next.username || next.password) throw new Error('redirect leaves the site');
        const still = readable(next.href);
        if (!still || still.site !== start.site) throw new Error('redirect leads to a page that is not read for recordings');
        next.hash = '';
        if (next.href === target.href) throw new Error('redirect loop');
        target = next;
        continue;
      }
      if (r.status === 404 || r.status === 410) throw Object.assign(new Error(`status ${r.status}`), { code: 'GONE' });
      if (r.status !== 200) throw new Error(`status ${r.status}`);
      const out = readPage(start.site, r.body || '', target.href);
      if (out.unreadable) throw new Error('page data not found');
      return { ...out, url: readable(target.href).url };
    }
    throw new Error('too many redirects');
  }

  // client: who asks (the server passes the visitor's address). fresh: Try again, which does not take a kept failure
  // (a kept list of recordings is still used: it is the page as it is).
  async function read(raw, { client = '', fresh = false } = {}) {
    const start = readable(raw);
    if (!start) return { status: 400, body: { error: 'Only SikhNet Play and SikhLive.com pages can be read for recordings', field: 'url' } };
    const key = start.url;
    const hit = cache.get(key);
    // A failure, or a page with nothing on it, is kept 10 minutes and Try again (fresh) asks again; a list, 6 hours.
    if (hit && now() - hit.at < (hit.full ? TTL_MS : TTL_FAIL_MS) && !(fresh && !hit.full)) return hit.answer;
    if (!pending.has(key)) {
      reads = reads.filter((x) => now() - x.at < WINDOW_MS);
      const who = clientKey(client);
      const mine = reads.filter((x) => x.client === who).length;
      if (reads.length >= MAX_NEW_PER_WINDOW || mine >= MAX_NEW_PER_CLIENT) return { status: 503, body: { error: 'Many pages are being read just now. Try again in a few minutes.', reason: 'busy' } };
      reads.push({ at: now(), client: who });
      pending.set(key, (async () => {
        await slot();
        try {
          const r = await run(start);
          return { ok: true, answer: { status: 200, body: { url: r.url, site: start.site, title: r.title, tracks: r.tracks, folders: r.folders, readAt: new Date(now()).toISOString(), ...(r.oldPlayer ? { oldPlayer: r.oldPlayer } : {}) } } };
        } catch (e) {
          // A page the site no longer has is told apart, so the app does not offer Try again for it (not 502, which
          // some proxies replace with a page of their own).
          // The real reason goes to the server log (never to the visitor), so a failure can be traced.
          if (!(e && e.code === 'GONE')) console.warn(`[page-audio] could not read ${start.url}: ${e && (e.code || e.message)}${e && e.code && e.message ? ` (${e.message})` : ''}`);
          if (e && e.code === 'GONE') return { ok: false, answer: { status: 404, body: { error: 'The site no longer has this page', reason: 'gone' } } };
          return { ok: false, answer: { status: 502, body: { error: 'The page could not be read just now', reason: e && e.code === 'ENOTALLOWED' ? 'address not allowed' : 'could not be read' } } };
        } finally { free(); }
      })().finally(() => pending.delete(key)));
    }
    const r = await pending.get(key);
    cache.delete(key);
    const full = r.ok && !!(r.answer.body.tracks.length || r.answer.body.folders.length);
    cache.set(key, { at: now(), full, answer: r.answer });
    while (cache.size > MAX_CACHE) cache.delete(cache.keys().next().value);
    return r.answer;
  }
  return { read };
}

module.exports = { MAX_NEW_PER_WINDOW, MAX_NEW_PER_CLIENT, clientKey, create, readable, readPage, readSikhnet, readSikhlive, leadsToRecordings, fileTitle, HOSTS, SIKHNET_AUDIO };
