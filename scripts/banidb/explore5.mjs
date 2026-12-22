// Fifth read-only look: does baniInfo.source depend on ?length? Compares every bani's source with no length and with
// each length. Used while verifying (see docs/BANIDB-VERIFY.md).
const B = 'https://api.banidb.com/v2';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const get = async (p) => { await sleep(700); const r = await fetch(B + p); return r.json(); };
const list = await get('/banis');
const differ = [];
for (const { ID } of list) {
  const row = {};
  for (const l of ['', 's', 'm', 't', 'xt']) row[l || 'none'] = (await get(`/banis/${ID}${l ? '?length=' + l : ''}`)).baniInfo?.source?.sourceId ?? null;
  const vals = new Set(Object.values(row));
  if (vals.size > 1) differ.push(`${ID}: ${JSON.stringify(row)}`);
}
console.log(differ.length ? differ.join('\n') : 'no bani has a source that depends on ?length');
