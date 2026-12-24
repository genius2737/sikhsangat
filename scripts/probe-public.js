// Read-only: asks the app's public addresses (the owner's own servers) for one SikhNet Play page, as the website does.
//   node scripts/probe-public.js <base> [<base> ...]
const page = 'https://play.sikhnet.com/track/108-times-chaathr-chakr-varathee-protection-strength-courage-fearlessness-repeat';
(async () => {
  for (const base of process.argv.slice(2)) {
    for (const path of ['/api/content', `/api/page-audio?url=${encodeURIComponent(page)}`, `/api/page-audio?url=${encodeURIComponent(page)}&fresh=1`, '/view?url=' + encodeURIComponent(page)]) {
      const t0 = Date.now();
      try {
        const r = await fetch(base + path, { signal: AbortSignal.timeout(30000), headers: { Origin: base } });
        const b = await r.text();
        console.log(`${base}${path.slice(0, 40)} -> ${r.status} ${Date.now() - t0}ms acao=${r.headers.get('access-control-allow-origin')} type=${r.headers.get('content-type')} ${b.slice(0, 140).replace(/\s+/g, ' ')}`);
      } catch (e) { console.log(`${base}${path.slice(0, 40)} -> ERROR ${e.cause ? e.cause.code || e.cause.message : e.message}`); }
    }
  }
})();
