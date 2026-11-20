// Walks the public BaniDB API and reports what each source really covers: ids, counts and page ranges only, never text.
// The output is what src/sources/catalog.ts and docs/BANI-SOURCES.md are checked against.
//   node scripts/sources/check-sources.mjs [out.json]
// Throttled to well under BaniDB's limit of 100 requests a minute; a full run takes a few minutes. Needs internet.
import { writeFileSync } from 'node:fs';

const API = 'https://api.banidb.com/v2';
const GAP_MS = 700;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(path) {
  for (let attempt = 0; attempt < 4; attempt++) {
    await sleep(GAP_MS);
    const r = await fetch(API + path, { headers: { Accept: 'application/json' } }).catch(() => null);
    if (r && r.status === 429) { await sleep(15000); continue; }
    if (!r) { await sleep(3000); continue; }
    const j = await r.json().catch(() => null);
    return { status: r.status, j };
  }
  return { status: 0, j: null };
}

// Follow shabad navigation from `start` in one direction while the shabads stay in `source`.
async function walk(source, start, dir) {
  const out = [];
  let id = start;
  const seen = new Set();
  while (id && !seen.has(id)) {
    seen.add(id);
    const { status, j } = await get(`/shabads/${id}`);
    if (status !== 200 || j?.shabadInfo?.source?.sourceId !== source) break;
    out.push({ id, verses: Array.isArray(j.verses) ? j.verses.length : 0, writer: j.shabadInfo?.writer?.english ?? null, page: j.shabadInfo?.pageNo ?? null });
    id = j.navigation?.[dir] ?? null;
  }
  return out;
}

async function lastPage(source, from, to) {
  // Binary search for the last page that answers.
  let lo = from, hi = to;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    const { status, j } = await get(`/angs/${mid}/${source}`);
    if (status === 200 && Array.isArray(j?.page) && j.page.length) lo = mid; else hi = mid - 1;
  }
  return lo;
}

const report = { checkedAt: new Date().toISOString(), api: API };

const { j: banis } = await get('/banis');
report.banis = [];
for (const b of Array.isArray(banis) ? banis : []) {
  const { status, j } = await get(`/banis/${b.ID}`);
  const verses = Array.isArray(j?.verses) ? j.verses : [];
  const count = (flag) => verses.filter((v) => v?.[flag] !== 0).length;
  report.banis.push({
    id: b.ID, token: b.token, status,
    source: j?.baniInfo?.source?.sourceId ?? null,
    page: j?.baniInfo?.source?.pageNo ?? null,
    all: verses.length,
    lengths: { s: count('existsSGPC'), m: count('existsMedium'), t: count('existsTaksal'), xt: count('existsBuddhaDal') },
    sections: verses.filter((v) => v?.header === 2).length,
  });
  process.stderr.write(`bani ${b.ID} ${status}\n`);
}

report.pages = {
  D: { first: 1, last: await lastPage('D', 1, 1500) },
  B: { first: 0, last: await lastPage('B', 1, 60) },
  S: { first: 1, last: await lastPage('S', 1, 60) },
};

const nand = await walk('N', 30000, 'next');
report.N = { first: nand[0]?.id ?? null, last: nand.at(-1)?.id ?? null, count: nand.length, shabads: nand };
const rBack = await walk('R', 31020, 'previous');
const rFwd = await walk('R', 31020, 'next');
// R page 0 also lists shabad 43003, in a second run that the first one does not link to.
const r2Back = await walk('R', 43003, 'previous');
const r2Fwd = await walk('R', 43003, 'next');
const rehit = [...rBack.slice(1).reverse(), ...rFwd, ...r2Back.slice(1).reverse(), ...r2Fwd];
report.R = { first: rehit[0]?.id ?? null, last: rehit.at(-1)?.id ?? null, count: rehit.length, shabads: rehit };

const { j: ak } = await get('/amritkeertan');
report.A = { headers: Array.isArray(ak?.headers) ? ak.headers.length : 0 };
const { j: akIdx } = await get('/amritkeertan/index');
report.A.shabads = Array.isArray(akIdx?.index) ? akIdx.index.length : 0;
const { j: rehats } = await get('/rehats');
report.rehats = [];
for (const m of rehats?.maryadas ?? []) {
  const { j } = await get(`/rehats/${m.rehatID}`);
  report.rehats.push({ id: m.rehatID, name: m.rehatName, chapters: j?.chapters?.length ?? 0 });
}

const out = process.argv[2];
const text = JSON.stringify(report, null, 1);
if (out) writeFileSync(out, text); else console.log(text);
