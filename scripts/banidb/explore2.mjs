// Second read-only look at the live API: item flags, translations, Hukamnama, Angs, search. Used while verifying.
const B = 'https://api.banidb.com/v2';
const get = async (p) => { const r = await fetch(B + p); let json = null; try { json = await r.json(); } catch {} return { status: r.status, json }; };
const keys = (o) => (o && typeof o === 'object' ? Object.keys(o).join(',') : String(o));

const noLen = (await get('/banis/9')).json;
console.log('bani 9 no length item keys:', keys(noLen.verses[0]), '| exists flags:', noLen.verses.slice(0, 3).map((v) => [v.existsSGPC, v.existsMedium, v.existsTaksal, v.existsBuddhaDal].join('')));
const len = (await get('/banis/9?length=s')).json;
console.log('bani 9 s item keys:', keys(len.verses[0]));
const L = len.verses[0].verse;
console.log('line.translation keys', keys(L.translation), '| en', keys(L.translation.en), '| pu', keys(L.translation.pu), '| pu.ss', keys(L.translation.pu?.ss), '| hi', keys(L.translation.hi), '| hi.ss', typeof L.translation.hi?.ss, '| sp', keys(L.translation.sp));
console.log('line.transliteration', JSON.stringify(L.transliteration));
console.log('pageNo/lineNo', L.pageNo, L.lineNo);

const h = await get('/hukamnamas/today');
console.log('\nhukam today status', h.status, 'keys', keys(h.json), 'date', JSON.stringify(h.json.date), 'shabadIds', JSON.stringify(h.json.shabadIds));
const s0 = h.json.shabads[0];
console.log('shabad keys', keys(s0), 'shabadInfo keys', keys(s0.shabadInfo), 'pageNo', s0.shabadInfo.pageNo, 'verses', s0.verses.length, 'verse keys', keys(s0.verses[0]));
console.log('hukam line pageNo/lineNo', s0.verses[0].pageNo, s0.verses[0].lineNo, 'hi tr', JSON.stringify(s0.verses[0].transliteration), 'tr.hi', JSON.stringify(s0.verses[0].translation?.hi));
const g = h.json.date.gregorian;
const dated = await get(`/hukamnamas/${g.year}/${g.month}/${g.date}`);
console.log('dated URL status', dated.status, 'same shabads', JSON.stringify(dated.json?.shabadIds) === JSON.stringify(h.json.shabadIds));
const padded = await get(`/hukamnamas/${g.year}/${String(g.month).padStart(2, '0')}/${String(g.date).padStart(2, '0')}`);
console.log('padded URL status', padded.status);

for (const n of [0, 1, 1430, 1431]) {
  const a = await get(`/angs/${n}/G`);
  console.log('ang', n, 'status', a.status, a.json ? 'keys ' + keys(a.json) + ' count ' + a.json.count + ' page ' + (a.json.page?.length) + ' first pageNo ' + a.json.page?.[0]?.pageNo + ' nav ' + JSON.stringify(a.json.navigation) : '');
}
const a1 = (await get('/angs/1/G')).json;
console.log('ang1 line keys', keys(a1.page[0]), 'lineNo', a1.page[0].lineNo, 'translation keys', keys(a1.page[0].translation));

const q = await get('/search/' + encodeURIComponent('ਸਨਕਪ') + '?searchtype=1&source=G&results=20&page=1');
console.log('\nsearch status', q.status, 'keys', keys(q.json), 'resultsInfo', JSON.stringify(q.json.resultsInfo), 'verse keys', keys(q.json.verses[0]), 'pageNo', q.json.verses[0].pageNo);
const q2 = await get('/search/' + encodeURIComponent('snkp') + '?searchtype=1&source=G&results=20&page=1');
console.log('ascii search', q2.status, q2.json.resultsInfo?.totalResults);
const q3 = await get('/search/zzzzzzzzq?searchtype=1&source=G&results=20&page=1');
console.log('no match', q3.status, JSON.stringify(q3.json).slice(0, 200));
