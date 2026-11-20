// Builds src/search/banis.json: the name of every bani BaniDB lists (GET /v2/banis) with the source it comes
// from (baniInfo.source.sourceId of GET /v2/banis/:id). Names only, never the text of a bani.
// Run: node scripts/search/make-banis.mjs   (needs the internet; about 105 small requests, one at a time)
import { writeFileSync } from 'node:fs';

const BASE = 'https://api.banidb.com/v2';
const get = async (url) => {
  for (let i = 0; i < 3; i++) {
    const r = await fetch(url, { headers: { Accept: 'application/json' } });
    if (r.ok) return r.json();
    await new Promise((res) => setTimeout(res, 1500 * (i + 1)));
  }
  throw new Error('BaniDB failed: ' + url);
};

const list = await get(`${BASE}/banis`);
const out = [];
for (const b of list) {
  const info = (await get(`${BASE}/banis/${b.ID}?length=s`))?.baniInfo ?? {};
  const t = b.transliterations ?? {};
  out.push({
    id: b.ID,
    token: b.token,
    gurmukhi: b.gurmukhiUni,
    en: t.en || t.english || b.transliteration || '',
    hi: t.hi || t.hindi || '',
    source: info?.source?.sourceId || null,
  });
  await new Promise((res) => setTimeout(res, 150));
}
const file = new URL('../../src/search/banis.json', import.meta.url);
writeFileSync(file, JSON.stringify({ _note: `GET ${BASE}/banis names and baniInfo.source.sourceId, ${new Date().toISOString().slice(0, 10)}. Names only.`, banis: out }, null, 1) + '\n');
console.log(`${out.length} banis written; sources:`, out.reduce((m, b) => ((m[b.source ?? 'none'] = (m[b.source ?? 'none'] ?? 0) + 1), m), {}));
