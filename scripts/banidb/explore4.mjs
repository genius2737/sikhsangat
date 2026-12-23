// Fourth read-only look, at the points scripts/banidb/verify.mjs flagged: bani 9's source, Rehras' Buddha Dal lines,
// search lines without a writer or shabad, and the raag list. Used while verifying.
const B = 'https://api.banidb.com/v2';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const get = async (p) => { await sleep(700); const r = await fetch(B + p); return r.json(); };
for (const id of [9, 4, 21]) console.log('bani', id, 'source', JSON.stringify((await get(`/banis/${id}?length=s`)).baniInfo.source));
const all = await get('/banis/21');
const xt = await get('/banis/21?length=xt');
const zero = all.verses.filter((x) => x.existsBuddhaDal === 0);
console.log('rehras full', all.verses.length, 'xt', xt.verses.length, 'BuddhaDal=0 in full list', zero.length, 'their flags', zero.map((x) => [x.existsSGPC, x.existsMedium, x.existsTaksal, x.existsBuddhaDal].join('')).join(' '));
const xtIds = new Set(xt.verses.map((x) => x.verse.verseId));
console.log('BuddhaDal=0 lines that ?length=xt still returns', zero.filter((x) => xtIds.has(x.verse.verseId)).map((x) => x.verse.verseId).join(','));
const empty = xt.verses.filter((x) => !x.verse?.verse?.unicode?.trim());
console.log('xt lines with no unicode', empty.length, empty.map((x) => x.verse.verseId).join(','));
const dup = xt.verses.map((x) => x.verse.verseId).filter((v, i, a) => a.indexOf(v) !== i);
console.log('xt repeated verseIds', dup.length, dup.join(','));
const fullDup = all.verses.map((x) => x.verse.verseId).filter((v, i, a) => a.indexOf(v) !== i);
console.log('full list repeated verseIds', fullDup.length, fullDup.join(','));
for (const len of ['s', 'm', 't']) {
  const l = await get(`/banis/21?length=${len}`);
  const flag = { s: 'existsSGPC', m: 'existsMedium', t: 'existsTaksal' }[len];
  console.log(len, 'count', l.verses.length, 'flag=1', all.verses.filter((x) => x[flag] === 1).length, 'empty', l.verses.filter((x) => !x.verse?.verse?.unicode?.trim()).length);
}
for (const q of ['ਸਨਕਪ', 'ਸਤਿ ਨਾਮੁ']) {
  const t = q.includes(' ') ? 2 : 1;
  const j = await get(`/search/${encodeURIComponent(q)}?searchtype=${t}&source=all&results=20`);
  const odd = j.verses.filter((v) => !v.writer?.english || !Number.isInteger(v.shabadId) || !v.source?.sourceId);
  console.log('search', q, odd.length, 'lines missing something:', odd.map((v) => `${v.verseId} src ${v.source?.sourceId} shabad ${v.shabadId} writer ${JSON.stringify(v.writer)}`).join(' | '));
}
const raags = await get('/raags');
console.log(raags.rows.map((r) => `${r.RaagID}:${r.RaagEnglish}=${r.RaagWithPage}`).join('\n'));
