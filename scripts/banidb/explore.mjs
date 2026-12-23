// Prints a summary of what the live BaniDB API returns for every id the app uses. Read-only; used while verifying.
//   node scripts/banidb/explore.mjs
const B = 'https://api.banidb.com/v2';
const get = async (p) => { const r = await fetch(B + p); return { status: r.status, json: r.ok ? await r.json() : null }; };

const list = (await get('/banis')).json;
for (const i of [2, 4, 6, 7, 9, 10, 13, 21, 23, 24, 31, 36]) {
  const e = list.find((x) => x.ID === i);
  console.log(i, e && e.token, e && e.gurmukhiUni, '|', e && e.transliteration);
}
for (const i of [2, 4, 6, 9, 10, 21, 23, 24]) {
  const row = [];
  for (const l of ['s', 'm', 't', 'xt', '']) {
    const { json } = await get(`/banis/${i}${l ? '?length=' + l : ''}`);
    row.push(`${l || 'none'}=${json?.verses?.length}`);
  }
  console.log('bani', i, row.join(' '));
}
const one = (await get('/banis/2?length=s')).json;
console.log('top keys', Object.keys(one), 'baniInfo keys', Object.keys(one.baniInfo));
console.log('item keys', Object.keys(one.verses[0]), 'line keys', Object.keys(one.verses[0].verse));
console.log(JSON.stringify(one.verses[0], null, 1).slice(0, 2500));
