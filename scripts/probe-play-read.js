// Really reads SikhNet Play pages from this machine with the same request backend/pageaudio.js makes, and prints the
// real failure reason (status, headers, first bytes, network error). Usage: node scripts/probe-play-read.js <url>...
const https = require('https');
const pa = require('../backend/pageaudio');
const urls = process.argv.slice(2);
(async () => {
  for (const raw of urls) {
    const r = pa.readable(raw);
    console.log('\n==', raw, '->', r ? r.url : 'not readable');
    if (!r) continue;
    await new Promise((done) => {
      const req = https.request(new URL(r.url), { method: 'GET', timeout: 15000, headers: { 'User-Agent': 'Mozilla/5.0 (Sangat Saathi recordings list)', Accept: 'text/html' } }, (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const body = Buffer.concat(chunks).toString('utf8');
          console.log('status', res.statusCode, 'bytes', body.length, 'server', res.headers.server, 'location', res.headers.location || '');
          console.log('has __NEXT_DATA__', /__NEXT_DATA__/.test(body));
          if (res.statusCode === 200 && /__NEXT_DATA__/.test(body)) {
            try { const o = pa.readPage(r.site, body, r.url); console.log('tracks', o.tracks.length, 'folders', o.folders.length, o.title, o.unreadable ? 'UNREADABLE' : ''); } catch (e) { console.log('parse error', e.message); }
          } else console.log(body.slice(0, 300).replace(/\s+/g, ' '));
          done();
        });
      });
      req.on('error', (e) => { console.log('network error', e.code, e.message); done(); });
      req.on('timeout', () => { console.log('timeout'); req.destroy(); });
      req.end();
    });
  }
})();
