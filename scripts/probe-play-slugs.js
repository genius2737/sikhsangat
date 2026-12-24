// Lists every pathSlug / action path found in a SikhNet Play page's data block, to see which page shapes the site links to
// (e.g. Show all). node scripts/probe-play-slugs.js <url>...
const https = require('https');
const get = (u) => new Promise((res, rej) => https.get(u, { headers: { 'User-Agent': 'Mozilla/5.0 (Sangat Saathi recordings list)', Accept: 'text/html' }, timeout: 15000 }, (r) => { const c = []; r.on('data', (d) => c.push(d)); r.on('end', () => res({ s: r.statusCode, b: Buffer.concat(c).toString('utf8') })); }).on('error', rej));
(async () => {
  for (const u of process.argv.slice(2)) {
    const { s, b } = await get(u);
    const m = /<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/.exec(b);
    console.log('\n==', u, s, m ? 'data' : 'no data');
    if (!m) continue;
    const seen = new Map();
    const walk = (o, key) => {
      if (!o || typeof o !== 'object') return;
      if (Array.isArray(o)) return o.forEach((x) => walk(x, key));
      for (const [k, v] of Object.entries(o)) {
        if (typeof v === 'string' && /^\/?(track|album|playlist|collection|artist|search|browse)[\/\w-]*/.test(v) && k !== 'resource' && v.length < 200) seen.set(k + ' ' + v, (seen.get(k + ' ' + v) || 0) + 1);
        walk(v, k);
      }
    };
    walk(JSON.parse(m[1]).props.pageProps);
    for (const k of [...seen.keys()].slice(0, 40)) console.log(' ', k);
  }
})();
