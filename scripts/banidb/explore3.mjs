// Third read-only look at the live API: shapes of /banis entries, shabads, Amrit Keertan, Rehats, search. Used while verifying.
const B = 'https://api.banidb.com/v2';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const get = async (p) => { await sleep(700); const r = await fetch(B + p); let json = null; try { json = await r.json(); } catch {} return { status: r.status, json }; };
const shape = (o, d = 0) => {
  if (Array.isArray(o)) return o.length ? `[${shape(o[0], d + 1)}] x${o.length}` : '[]';
  if (o && typeof o === 'object') return d > 2 ? '{..}' : '{' + Object.entries(o).map(([k, v]) => `${k}:${shape(v, d + 1)}`).join(', ') + '}';
  return typeof o;
};
const list = (await get('/banis')).json;
console.log('/banis entry', shape(list[0]), 'count', list.length);
const s = await get('/shabads/2434');
console.log('\n/shabads/2434', s.status, shape({ ...s.json, verses: s.json.verses.slice(0, 1) }));
console.log('shabadInfo.writer', JSON.stringify(s.json.shabadInfo.writer), 'source', JSON.stringify(s.json.shabadInfo.source), 'raag', JSON.stringify(s.json.shabadInfo.raag), 'nav', JSON.stringify(s.json.navigation));
const ak = await get('/amritkeertan');
console.log('\n/amritkeertan', ak.status, shape(ak.json));
const aki = await get('/amritkeertan/index/1');
console.log('/amritkeertan/index/1', aki.status, shape(aki.json));
const r = await get('/rehats');
console.log('\n/rehats', r.status, shape(r.json));
const rid = r.json?.maryadas?.[0]?.rehatID;
const r1 = await get('/rehats/' + rid);
console.log('/rehats/' + rid, r1.status, shape(r1.json));
const cid = r1.json?.chapters?.[0]?.chapterID;
const r2 = await get(`/rehats/${rid}/chapters/${cid}`);
console.log(`/rehats/${rid}/chapters/${cid}`, r2.status, shape(r2.json));
const QS = { 0: 'ਸਨਕਪ', 1: 'ਸਨਕਪ', 2: 'ਸਤਿ ਨਾਮੁ', 3: 'true name', 4: 'sat naam', 5: 'ਸਤਿ ਨਾਮੁ', 6: 'ਸਤਿ ਨਾਮੁ', 7: 'ਸਤਿ ਨਾਮੁ' };
for (const t of Object.keys(QS)) {
  const q = await get(`/search/${encodeURIComponent(QS[t])}?searchtype=${t}&source=all&results=5`);
  console.log(`search type ${t}`, q.status, 'total', q.json?.resultsInfo?.totalResults, 'first source', JSON.stringify(q.json?.verses?.[0]?.source), 'writer', JSON.stringify(q.json?.verses?.[0]?.writer), 'raag', JSON.stringify(q.json?.verses?.[0]?.raag)?.slice(0, 200));
}
const d = await get('/angs/1/D');
console.log('\n/angs/1/D', d.status, 'count', d.json?.count, 'source', JSON.stringify(d.json?.source), 'line source', JSON.stringify(d.json?.page?.[0]?.source));
const raags = await get('/raags');
console.log('/raags', raags.status, shape(raags.json));
const src = await get('/sources');
console.log('/sources', src.status, JSON.stringify(src.json).slice(0, 600));
