#!/usr/bin/env node
// Radio stream check (owner request v5, part 1.5): for every station the app lists, one plain GET to its stream with
// Node's own certificate list (Mozilla's), reading only the response headers and the first few kilobytes, then the
// connection is closed. Nothing is saved, recorded or proxied. Prints a Markdown table for docs/RADIO.md.
//   node scripts/radio/probe-streams.cjs [path/to/radio.json]   (default: the starter list src/data/seed/radio.json)
const fs = require('fs');
const path = require('path');
const http = require('http');
const https = require('https');
const media = require('../../backend/mediaresolve');

const file = process.argv[2] || path.join(__dirname, '..', '..', 'src', 'data', 'seed', 'radio.json');
const rows = JSON.parse(fs.readFileSync(file, 'utf8')).filter((r) => !['hidden', 'needs review'].includes(String(r.status || '')));
const UA = 'SangatSaathi-radio-check/1.0';

function probe(url, hops = 0) {
  return new Promise((resolve) => {
    let u; try { u = new URL(url); } catch { return resolve({ error: 'not an address' }); }
    const lib = u.protocol === 'https:' ? https : http;
    const t0 = Date.now();
    const req = lib.get(u, { headers: { 'User-Agent': UA, 'Icy-MetaData': '0' }, timeout: 10000 }, (res) => {
      const out = { status: res.statusCode, type: res.headers['content-type'] || '', redirects: hops, final: url, ms: Date.now() - t0 };
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location && hops < 5) { res.destroy(); return resolve(probe(new URL(res.headers.location, url).toString(), hops + 1)); }
      let n = 0;
      res.on('data', (c) => { n += c.length; if (n > 16384) { res.destroy(); resolve({ ...out, bytes: n }); } });
      res.on('end', () => resolve({ ...out, bytes: n }));
      res.on('error', () => resolve({ ...out, bytes: n }));
    });
    req.on('timeout', () => { req.destroy(new Error('timeout')); });
    req.on('error', (e) => resolve({ error: `${e.code || ''} ${e.message}`.trim(), final: url }));
  });
}

(async () => {
  console.log('| Station | Address | Resolver | Answer | Type | Redirects | https |');
  console.log('| --- | --- | --- | --- | --- | --- | --- |');
  for (const r of rows) {
    const addr = r.stream || r.url;
    const res = media.resolveMedia(r.stream || '', { stream: 'any' });
    const yt = media.resolveMedia(r.url, { live: true });
    const kind = res.kind !== 'blocked' ? res.kind : yt.kind === 'official-embed' ? 'official-embed (YouTube-nocookie)' : r.kind === 'Amritvela' ? 'Amritvela screen' : 'blocked';
    const p = r.stream ? await probe(r.stream) : { status: '-', type: 'no stream published', redirects: '-' };
    const answer = p.error ? `failed: ${p.error}` : `${p.status}${p.bytes ? ` (${p.bytes} bytes read)` : ''}`;
    console.log(`| ${r.name} | ${addr} | ${kind} | ${answer} | ${p.type || ''} | ${p.redirects ?? ''} | ${/^https:/.test(addr) ? 'yes' : 'no'} |`);
  }
})();
