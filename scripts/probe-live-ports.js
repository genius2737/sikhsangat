// Read-only check of the live servers on this PC: which backend answers behind each port, and what it says for one
// SikhNet Play page. node scripts/probe-live-ports.js [page url]
const http = require('http');
const page = process.argv[2] || 'https://play.sikhnet.com/track/108-times-chaathr-chakr-varathee-protection-strength-courage-fearlessness-repeat';
const get = (port, path) => new Promise((resolve) => {
  const t0 = Date.now();
  http.get({ host: '127.0.0.1', port, path, timeout: 30000 }, (res) => {
    let b = ''; res.on('data', (c) => (b += c)); res.on('end', () => resolve({ status: res.statusCode, ms: Date.now() - t0, headers: res.headers, body: b }));
  }).on('error', (e) => resolve({ error: e.code || e.message })).on('timeout', function () { this.destroy(new Error('timeout')); });
});
(async () => {
  for (const port of [4100, 4101, 4001, 4000]) {
    const c = await get(port, '/api/content');
    let info = c.error || `${c.status}`;
    if (c.body) { try { const j = JSON.parse(c.body); info += ` version=${j.version ?? '-'} flags=${Object.keys(j.config || {}).filter((k) => k.startsWith('feat_')).length} sikhnet=${(j.config || {}).feat_sikhnet_links}`; } catch { info += ' (not json)'; } }
    const a = await get(port, '/api/page-audio?url=' + encodeURIComponent(page) + '&fresh=1');
    console.log(`port ${port}: content ${info} | page-audio ${a.error || a.status} ${a.ms ?? ''}ms ${a.body ? a.body.slice(0, 160) : ''}`);
  }
})();
