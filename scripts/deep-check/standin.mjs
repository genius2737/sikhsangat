// One local stand-in for every outside site. HTTP on 8442 (the server asks with ?u=), HTTPS on 8443 (the browser, by Host), 8444 the proxy that brings the browser there.
import http from 'node:http'; import net from 'node:net'; import https from 'node:https'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const repo = process.argv[2] || '/home/user/sikhsangat', require = createRequire(path.join(repo, 'backend/x.js')), S = path.join(repo, 'scripts/samples');
const sample = (f) => JSON.parse(fs.readFileSync(path.join(S, f), 'utf8')), recent = require('../scripts/samples/news/recent.js'), N = require('./news');
const tone = fs.readFileSync('/home/user/kit/tone.mp3'), gur = JSON.parse(fs.readFileSync(path.join(repo, 'src/gurdwaras/fixtures/amritsar.json'))).elements;
const log = fs.createWriteStream('/home/user/kit/asked.log', { flags: 'a' });
// The samples hold one line of each text. For screen checks only, the same line stands in for the rest (never saved in the app).
const many = (arr, n, fix) => Array.from({ length: n }, (_, i) => fix(JSON.parse(JSON.stringify(arr[i % arr.length])), i));
const bump = (v, i) => { if (v.header !== undefined) v.header = i % 9 === 0 ? v.header : 0; if (v.verse && v.verse.verseId) v.verse.verseId += i; if (v.verseId) v.verseId += i; if (v.paragraph !== undefined) v.paragraph = Math.floor(i / 5) + 1; if (v.lineNo) v.lineNo = i + 1; return v; };
function answer(u, method, body) {
  const p = u.pathname, h = u.hostname;
  if (h === 'api.banidb.com') {
    if (p === '/v2/banis') { const b = sample('banis-all.json'); return Array.isArray(b) ? b : b.items || Object.values(b).find(Array.isArray); }
    const bm = /^\/v2\/banis\/(\d+)$/.exec(p);
    if (bm) { const j = sample('banis-2.json'), all = sample('banis-all.json').items, e = all.find((x) => x.ID === +bm[1]); if (e && j.baniInfo) Object.assign(j.baniInfo, { baniID: +bm[1], unicode: e.gurmukhiUni || j.baniInfo.unicode, english: e.transliterations?.english || e.transliteration || j.baniInfo.english }); if (Array.isArray(j.verses)) j.verses = many(j.verses, 60, bump);
      // Barah Maha (the Sangrand page): plain test lines that carry the number at the end of each verse, so the month's part is found.
      if (+bm[1] === 27) j.verses.forEach((v, i) => { v.verse.verse.unicode = `ਟੈਸਟ ਲਾਈਨ ${i + 1} ${i % 4 === 3 ? `॥${[...String((i + 1) / 4)].map((c) => '੦੧੨੩੪੫੬੭੮੯'[+c]).join('')}॥` : '॥'}`; });
      return j; }
    if (p.startsWith('/v2/hukamnamas')) { const j = sample('banidb-hukamnama-2026-11-25.json'), m = /(\d{4})\/(\d+)\/(\d+)$/.exec(p), d = new Date(); j.date.gregorian = m ? { year: +m[1], month: +m[2], date: +m[3] } : { year: d.getFullYear(), month: d.getMonth() + 1, date: d.getDate() }; return j; }
    // Names and lines below that BaniDB would give are plain test words, never made to look like Gurbani.
    if (p === '/v2/amritkeertan') return { headers: Array.from({ length: 20 }, (_, i) => ({ HeaderID: i + 1, GurmukhiUni: `ਟੈਸਟ ਸਿਰਲੇਖ ${i + 1}`, Transliterations: { en: `Test heading ${i + 1}` } })) };
    if (p.startsWith('/v2/amritkeertan/index/')) return { index: [{ ShabadID: 9001, GurmukhiUni: '', PageNo: 1 }] };
    if (p.startsWith('/v2/search/')) { const src = u.searchParams.get('source'), asked = decodeURIComponent(p.slice(11)); if (/qqqq/.test(asked)) return { resultsInfo: { totalResults: 0 }, verses: [] };
      // Another source than Guru Granth Sahib Ji: test words under that source's letter, so a filter by source has something to show.
      if (src && !/^(G|all)$/.test(src)) return { resultsInfo: { totalResults: 4 }, verses: Array.from({ length: 4 }, (_, i) => ({ verseId: 900001 + i, shabadId: 90001 + i, verse: { unicode: `ਟੈਸਟ ਲਾਈਨ ${src} ${i + 1}` }, translation: { en: { bdb: `Test line ${i + 1} of source ${src}` } }, transliteration: { en: `test line ${i + 1}` }, pageNo: i + 1, source: { sourceId: src, english: `Source ${src}` } })) };
      const a = sample('angs-1-G.json'), l = a.page || a.verses || []; return { resultsInfo: { totalResults: 6 }, verses: many(l, 6, (v, i) => ({ ...bump(v, i), shabadId: 1 + i, source: a.source })) }; }
    if (p.startsWith('/v2/angs/')) { const a = sample('angs-1-G.json'), m = /angs\/(\d+)\/?(\w*)/.exec(p), k = a.page ? 'page' : 'verses'; a[k] = many(a[k], 19, bump); a.source.pageNo = +m[1]; a.navigation = { previous: +m[1] > 1 ? +m[1] - 1 : null, next: +m[1] + 1 }; return a; }
    if (p.startsWith('/v2/shabads/')) { const j = sample('banidb-hukamnama-2026-11-25.json'), s = j.shabads?.[0]; return s ? { ...s, navigation: { previous: null, next: null } } : {}; }
    return {};
  }
  if (h === 'hs.sgpc.net') return { raw: fs.readFileSync(path.join(S, 'sgpc-hukamnama-page.html'), 'utf8'), type: 'text/html' };
  if (h === 'api.anthropic.com') return { content: [{ type: 'text', text: 'This is a stand-in answer, not from any model [1].' }], stop_reason: 'end_turn' };
  if (h === 'exp.host') return { data: JSON.parse(body || '[]').map(() => ({ status: 'ok', id: 'x' })) };
  if (/overpass/.test(h)) {
    const q = decodeURIComponent(body || u.search), m = /around:(\d+),(-?[\d.]+),(-?[\d.]+)/.exec(q), lat = +(m?.[2] ?? 31.62), lon = +(m?.[3] ?? 74.877);
    if (Math.abs(lat) < 1 && Math.abs(lon) < 1) return { elements: [] }; // "nothing here"
    return { elements: gur.map((e) => { const o = JSON.parse(JSON.stringify(e)), c = o.center || o; c.lat = c.lat - 31.62 + lat; c.lon = c.lon - 74.877 + lon; if (o.id === 5) Object.assign(o.tags, { phone: '+91 183 000 0000', website: 'https://example.org/' }); return o; }) };
  }
  if (/nominatim/.test(h)) { const q = (u.searchParams.get('q') || '').toLowerCase(); return /zzz|qqq/.test(q) ? [] : [{ lat: '17.385', lon: '78.4867', display_name: `${u.searchParams.get('q')}, Test District, India`, name: u.searchParams.get('q'), addresstype: 'city', class: 'place', type: 'city' }]; }
  const src = N.SOURCES.find((s) => s.feed === u.href); if (src) return { raw: recent(src.id), type: 'application/rss+xml' };
  if (/\.(mp3|m4a|aac|ogg|wav)$/i.test(p) || /stream|radio|icecast|shoutcast|listen/i.test(p + h)) return { raw: tone, type: 'audio/mpeg' };
  if (/\.(png|jpe?g|webp|gif)$/i.test(p) || /tile/.test(h)) return { raw: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64'), type: 'image/png' };
  return { raw: `<!doctype html><title>${h}</title><body style="font-family:sans-serif;padding:20px"><h1>Stand-in page</h1><p>${h}${p}</p><a href="/next">A link</a></body>`, type: 'text/html' };
}
function reply(req, res, url, body) {
  log.write(JSON.stringify({ at: new Date().toISOString(), m: req.method, url: url.slice(0, 300) }) + '\n');
  const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' };
  if (req.method === 'OPTIONS') { res.writeHead(204, cors); return res.end(); }
  let a; try { a = answer(new URL(url), req.method, body); } catch (e) { res.writeHead(500, cors); return res.end(String(e)); }
  const buf = a && a.raw !== undefined ? Buffer.from(a.raw) : Buffer.from(JSON.stringify(a)), type = (a && a.type) || 'application/json';
  const r = /bytes=(\d+)-(\d*)/.exec(req.headers.range || '');
  if (r && type.startsWith('audio')) { const s = +r[1], e = r[2] ? Math.min(+r[2], buf.length - 1) : buf.length - 1; res.writeHead(206, { ...cors, 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${s}-${e}/${buf.length}`, 'Content-Length': e - s + 1 }); return res.end(buf.subarray(s, e + 1)); }
  res.writeHead(200, { ...cors, 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Content-Length': buf.length }); res.end(buf);
}
const read = (req, f) => { let b = ''; req.on('data', (d) => { b += d; }); req.on('end', () => f(b)); };
http.createServer((req, res) => read(req, (b) => { const real = new URL(req.url, 'http://x').searchParams.get('u'); if (!real) { res.writeHead(404); return res.end(); } reply(req, res, real, b); })).listen(8442, '127.0.0.1');
https.createServer({ key: fs.readFileSync('/home/user/kit/cert/k.pem'), cert: fs.readFileSync('/home/user/kit/cert/c.pem') }, (req, res) => read(req, (b) => reply(req, res, `https://${req.headers.host}${req.url}`, b))).listen(8443, '127.0.0.1');
// The browser's proxy: every outside address, whatever its name, ends at this stand-in.
http.createServer((req, res) => read(req, (b) => reply(req, res, req.url, b))).on('connect', (req, sock, head) => { const to = net.connect(8443, '127.0.0.1', () => { sock.write('HTTP/1.1 200 OK\r\n\r\n'); to.write(head); sock.pipe(to).pipe(sock); }); for (const x of [sock, to]) x.on('error', () => { sock.destroy(); to.destroy(); }); }).listen(8444, '127.0.0.1');
console.log('stand-in ready');
