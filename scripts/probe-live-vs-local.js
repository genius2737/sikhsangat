// Read-only: asks the live server (default http://127.0.0.1:4101) and this checkout's backend/pageaudio.js for the same
// SikhNet Play pages and prints both answers side by side, to tell old live code from a site problem.
//   node scripts/probe-live-vs-local.js [base] [url ...]
const pa = require('../backend/pageaudio');
const links = require('../src/data/seed/sikhnet_play_links.json');
const base = process.argv[2] && /^https?:/.test(process.argv[2]) ? process.argv[2] : 'http://127.0.0.1:4101';
let urls = process.argv.slice(3);
if (!urls.length) {
  const simran = links.tracks.filter((t) => /simran|onkar|oankaar/i.test(t[0]));
  urls = [
    'https://play.sikhnet.com/track/108-times-chaathr-chakr-varathee-protection-strength-courage-fearlessness-repeat',
    ...simran.filter((_, i) => i % 41 === 5).slice(0, 10).map((t) => 'https://play.sikhnet.com/track/' + t[3]),
    'https://play.sikhnet.com/artist/bhai-gurpreet-singh-amritvela-trust',
    'https://play.sikhnet.com/artist/bhai-gurpreet-singh-amritvela-trust/tracks',
    'https://play.sikhnet.com/artist/bhupinder-singh-usa/albums',
    'https://play.sikhnet.com/album/chaliya-2020',
    'https://play.sikhnet.com/collection/all',
  ];
}
const local = pa.create();
const sum = (status, b) => status === 200 ? `200 tracks=${b.tracks.length} folders=${b.folders.length}` : `${status} ${b.reason || b.error || ''}`;
(async () => {
  for (const u of urls) {
    let live;
    try {
      const r = await fetch(`${base}/api/page-audio?url=${encodeURIComponent(u)}&fresh=1`, { signal: AbortSignal.timeout(40000) });
      const b = await r.json().catch(() => ({}));
      live = sum(r.status, b);
    } catch (e) { live = 'ERROR ' + (e.cause ? e.cause.code : e.message); }
    const l = await local.read(u, { fresh: true });
    console.log(`live ${live.padEnd(28)} | here ${sum(l.status, l.body).padEnd(28)} | ${u.replace('https://play.sikhnet.com/', '')}`);
  }
})();
