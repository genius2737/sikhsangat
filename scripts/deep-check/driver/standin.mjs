// The stand-in for every other site: BaniDB (the repo's sample answers), the SGPC page, the news feeds, the AI model, the
// phone alert service and plain pages. It keeps a list of what was asked. Listens on this computer only.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
export function startStandin(repo, port) {
  const require = createRequire(path.join(repo, 'backend/x.js')), S = path.join(repo, 'scripts/samples');
  const sample = (f) => JSON.parse(fs.readFileSync(path.join(S, f), 'utf8')), recent = require('../scripts/samples/news/recent.js'), N = require('./news');
  const asked = [], mode = { down: false };
  const model = (b) => {
    const text = b.messages[0].content; let out;
    if (typeof text === 'string' && text.includes('<headlines>')) {
      let k = 0; out = JSON.stringify({ results: text.split('<headlines>')[1].split('\n\n').map((x) => { const id = (/id: (\S+)/.exec(x) || [])[1]; return id && { id, alert: true, category: ['official', 'event', 'emergency'][k % 3], event: `test event ${++k} ${id.slice(0, 6)}`, reason: 'Stand-in model' }; }).filter(Boolean) });
    } else out = 'This is a stand-in answer, not from any model [1].';
    return { content: [{ type: 'text', text: out }], stop_reason: 'end_turn' };
  };
  const answer = (u, body) => {
    const p = u.pathname;
    if (u.hostname === 'api.banidb.com') {
      if (p === '/v2/banis') { const b = sample('banis-all.json'); return Array.isArray(b) ? b : b.items || Object.values(b).find(Array.isArray); }
      if (/^\/v2\/banis\/\d+$/.test(p)) return sample('banis-2.json');
      if (p.startsWith('/v2/hukamnamas')) { const j = sample('banidb-hukamnama-2026-11-25.json'), m = /(\d{4})\/(\d+)\/(\d+)$/.exec(p); if (m) j.date.gregorian = { year: +m[1], month: +m[2], date: +m[3] }; return j; }
      if (p === '/v2/amritkeertan') return { headers: [{ HeaderID: 1 }, { HeaderID: 2 }] };
      if (p.startsWith('/v2/amritkeertan/index/')) return { index: [{ ShabadID: 9001, GurmukhiUni: '', PageNo: 1 }] };
      if (p.startsWith('/v2/search/')) return { verses: [] };
      if (p.startsWith('/v2/angs/')) return sample('angs-1-G.json');
      return {};
    }
    if (u.hostname === 'hs.sgpc.net') return { raw: fs.readFileSync(path.join(S, 'sgpc-hukamnama-page.html'), 'utf8'), type: 'text/html' };
    if (u.hostname === 'api.anthropic.com') return model(JSON.parse(body));
    if (u.hostname === 'exp.host') return { data: JSON.parse(body).map(() => ({ status: 'ok', id: 'x' })) };
    if (/overpass/.test(u.hostname)) return { elements: [{ type: 'node', id: 1, lat: 31.62, lon: 74.88, tags: { name: 'Test Gurdwara 1', amenity: 'place_of_worship', religion: 'sikh' } }] };
    const src = N.SOURCES.find((s) => s.feed === u.href); if (src) return { raw: recent(src.id), type: 'application/rss+xml' };
    if (/feed/.test(p)) return { raw: `<rss><channel><item><title>Sikh test headline from the added source</title><link>${u.origin}/a1</link><pubDate>${new Date(Date.now() - 36e5).toUTCString()}</pubDate><description>Test</description></item></channel></rss>`, type: 'application/rss+xml' };
    return { raw: 'stand-in page', type: /\.mp3$/.test(p) ? 'audio/mpeg' : 'text/html' };
  };
  const srv = http.createServer((req, res) => {
    let b = ''; req.on('data', (d) => { b += d; }); req.on('end', () => {
      const real = new URL(req.url, 'http://x').searchParams.get('u'); if (!real) { res.writeHead(404); return res.end(); }
      asked.push({ at: Date.now(), method: req.method, url: real, body: b.slice(0, 2000) });
      if (mode.down) { res.writeHead(503); return res.end('{}'); }
      let a; try { a = answer(new URL(real), b); } catch (e) { res.writeHead(500); return res.end(String(e)); }
      res.writeHead(200, { 'Content-Type': a.type || 'application/json' }); res.end(a.raw ?? JSON.stringify(a));
    });
  });
  return new Promise((ok) => srv.listen(port, '127.0.0.1', () => ok({ port, asked, mode, close: () => srv.close() })));
}
