// Offline tests of every BaniDB mapper and id table, on small saved BaniDB answers (scripts/banidb/fixtures/, written by
// node scripts/banidb/verify.mjs --save, which checks the same things against the live API). Run: npm run test:banidb
// Every expected value is read from the fixture (what BaniDB sent), never typed here: no Gurbani is written in this file.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import './../../scripts/test-mocks/register.mjs';

const root = new URL('../../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');
const fx = (name) => JSON.parse(read(`scripts/banidb/fixtures/${name}`));
const require = createRequire(new URL('backend/', root));

// Imported after the hooks are registered (they map Expo modules to fakes and '@/x' to src/x).
const B = await import('./banidb.ts');
const { setFastFail } = await import('./retry.ts');
const { NITNEM, ARDAS } = await import('../data/nitnem.ts');
const paath = await import('../paath/logic.ts');
const sources = await import('../sources/logic.ts');
const pothi = await import('../pothi/logic.ts');
const search = await import('../search/logic.ts');
const kirtanText = await import('../library/kirtanText.ts');
const { sggsAng } = await import('../library/wordsync.ts');
const course = await import('../data/course.ts');
const structure = require('./structure.js');
const vyakhya = require('./vyakhya.js');
const ask = require('./ask.js');
const daily = require('./dailyhukamnama.js');

const banis = fx('banis.json').list;
const bani2 = fx('bani-2-s.json');
const bani9 = fx('bani-9-all.json');
const bani21 = fx('bani-21-s.json');
const hukam = fx('hukamnama-today.json');
const ang1 = fx('ang-1.json');
const snkp = fx('search-snkp.json');
const none = fx('search-none.json');
const shabad = fx('shabad.json');

let n = 0;
const test = async (name, fn) => { await fn(); n++; console.log('ok  :', name); };

// A fetch that answers from the fixtures by URL, and remembers what was asked.
const asked = [];
let answers = {};
globalThis.fetch = async (url) => {
  asked.push(String(url));
  const body = answers[String(url)];
  if (body === undefined) throw new TypeError('offline');
  if (typeof body === 'number') return { ok: false, status: body, json: async () => ({}) };
  return { ok: true, status: 200, json: async () => JSON.parse(JSON.stringify(body)) };
};
setFastFail(true); // one try per request: the retry delays are tested in src/api/retry.ts's own tests
const API = 'https://api.banidb.com/v2';
const lineOf = (item) => item.verse; // a bani item wraps the line: { header, paragraph, verse: line }

// ---------- toVerse: one line, as each endpoint sends it ----------

await test('toVerse: a bani item (header, paragraph, line) maps to BaniDB\'s own fields', () => {
  const item = bani2.verses[0], l = lineOf(item), v = B.toVerse(item);
  assert.equal(v.id, String(l.verseId));
  assert.equal(v.gurmukhi, l.verse.unicode);
  assert.equal(v.english, l.translation.en.bdb);
  assert.equal(v.translit, l.transliteration.en);
  assert.equal(v.punjabi, l.translation.pu.ss.unicode);
  assert.equal(v.ang, l.pageNo);
  assert.equal(v.line, l.lineNo);
  assert.equal(v.header, item.header);
  assert.equal(v.paragraph, item.paragraph);
});

await test('toVerse: an Ang line is the line itself; Ang 1 line 1 is the Mool Mantar the course shows', () => {
  const l = ang1.page[0], v = B.toVerse(l);
  assert.equal(v.gurmukhi, l.verse.unicode);
  assert.equal(v.ang, 1);
  assert.equal(v.line, l.lineNo);
  assert.equal(sggsAng(v), 1);
  assert.equal(course.MOOL_MANTAR_TEXT, l.verse.unicode);
  assert.equal(course.MOOL_MANTAR.map((m) => m.gurmukhi).join(' ') + ' ॥', l.verse.unicode);
});

await test('toVerse: a Dasam Granth line in Rehras keeps BaniDB\'s page and line, never shown as an Ang', () => {
  const item = bani21.verses.find((x) => Number.isInteger(x.verse.pageNo) && x.verse.lineNo > 30);
  assert.ok(item, 'the fixture has a Dasam line');
  const v = B.toVerse(item);
  assert.equal(v.ang, item.verse.pageNo);
  assert.equal(v.line, item.verse.lineNo);
  assert.equal(sggsAng(v), null);
  const sggs = B.toVerse(bani21.verses.find((x) => x.verse.lineNo && x.verse.lineNo <= 30));
  assert.equal(sggsAng(sggs), sggs.ang);
});

await test('toVerse: Hindi meaning from translation.hi.ss or .sts; Hindi transliteration only when it is Devanagari', () => {
  const lines = [...bani2.verses.map(lineOf), ...bani9.verses.map(lineOf), ...bani21.verses.map(lineOf), ...hukam.shabads.flatMap((s) => s.verses), ...ang1.page, ...snkp.verses];
  for (const l of lines) {
    const v = B.toVerse(l);
    const hi = [l.translation?.hi?.ss, l.translation?.hi?.sts].find((s) => typeof s === 'string' && s.trim())?.trim();
    assert.equal(v.hindi, hi, `hindi of ${l.verseId}`);
    const tl = l.transliteration?.hi?.trim();
    assert.equal(v.hindiTranslit, tl && /[ऀ-ॿ]/.test(tl) ? tl : undefined, `hindiTranslit of ${l.verseId}`);
  }
  assert.ok(lines.some((l) => B.toVerse(l).hindi), 'the fixtures do have Hindi meanings');
});

await test('toVerse: spaces BaniDB leaves at either end are dropped, nothing inside a line changes', () => {
  // Live, Ardas (bani 24) has a line ending "ਜੀ ॥ " (checked 2026-12-23). The padding is added here to a fixture line.
  const l = JSON.parse(JSON.stringify(ang1.page[0]));
  const text = l.verse.unicode, en = l.translation.en.bdb;
  l.verse.unicode = ` ${text} `; l.translation.en.bdb = `${en}  `;
  const v = B.toVerse(l);
  assert.equal(v.gurmukhi, text);
  assert.equal(v.english, en);
  // An item whose text is only spaces falls through to the next field, never kept as an empty line.
  l.translation.en.bdb = '   ';
  assert.equal(B.toVerse(l).english, (l.translation.en.ssk || l.translation.en.ms || '').trim());
});

// ---------- Hukamnama ----------

await test('toHukamnama: date from date.gregorian, Ang from the first shabad, every line of every shabad', () => {
  const h = B.toHukamnama(hukam);
  const g = hukam.date.gregorian;
  assert.equal(h.date, `${g.year}-${String(g.month).padStart(2, '0')}-${String(g.date).padStart(2, '0')}`);
  assert.equal(h.ang, hukam.shabads[0].shabadInfo.pageNo);
  assert.deepEqual(h.shabadIds, hukam.shabadIds);
  const all = hukam.shabads.flatMap((s) => s.verses);
  assert.equal(h.verses.length, all.length);
  h.verses.forEach((v, i) => { assert.equal(v.gurmukhi, all[i].verse.unicode); assert.equal(v.ang, all[i].pageNo); });
});

await test('getHukamnamaWithMeta: asks /hukamnamas/today, then the saved copy when offline', async () => {
  answers = { [`${API}/hukamnamas/today`]: hukam };
  const fresh = await B.getHukamnamaWithMeta({ force: true });
  assert.equal(fresh.fromCache, false);
  assert.equal(fresh.verses.length, hukam.shabads.flatMap((s) => s.verses).length);
  answers = {};
  const saved = await B.getHukamnamaWithMeta({ force: true });
  assert.equal(saved.fromCache, true);
  assert.deepEqual(saved.shabadIds, hukam.shabadIds);
});

await test('getHukamnamaOn: the dated address BaniDB answers (no leading zeros needed)', async () => {
  const g = hukam.date.gregorian;
  const date = `${g.year}-${String(g.month).padStart(2, '0')}-${String(g.date).padStart(2, '0')}`;
  answers = { [`${API}/hukamnamas/${g.year}/${g.month}/${g.date}`]: hukam };
  const h = await B.getHukamnamaOn(date);
  assert.deepEqual(h.shabadIds, hukam.shabadIds);
});

await test('backend/dailyhukamnama.js fromBaniDB reads the same Hukamnama as the app', () => {
  const app = B.toHukamnama(hukam), srv = daily.fromBaniDB(hukam);
  assert.equal(srv.date, app.date);
  assert.equal(srv.ang, app.ang);
  assert.deepEqual(srv.shabadIds, app.shabadIds);
  assert.deepEqual(srv.lines.map((l) => [l.gurmukhi, l.english, l.translit]), app.verses.map((v) => [v.gurmukhi, v.english, v.translit]));
  // Punjabi: the Reader shows Prof. Sahib Singh's (pu.ss) only; the server also falls back to other teekas where pu.ss is
  // empty (heading lines), and trims. Where pu.ss is there the two agree.
  const all = hukam.shabads.flatMap((s) => s.verses);
  all.forEach((l, i) => {
    if (l.translation?.pu?.ss?.unicode?.trim()) assert.equal(srv.lines[i].punjabi, app.verses[i].punjabi, `punjabi of ${l.verseId}`);
    else assert.equal(app.verses[i].punjabi, undefined);
  });
});

// ---------- banis ----------

await test('getBani: asks with ?length and keeps every line BaniDB sends for s, m and t', async () => {
  answers = { [`${API}/banis/2?length=s`]: bani2 };
  const v = await B.getBani(2, 's');
  assert.equal(asked.at(-1), `${API}/banis/2?length=s`);
  assert.deepEqual(v.map((x) => x.gurmukhi), bani2.verses.map((x) => x.verse.verse.unicode));
});

await test('getBani: a list with version flags (BaniDB\'s answer to ?length=xt) is filtered by the version\'s flag', async () => {
  // Live, ?length=xt comes back as the full list with each item's flags (checked 2026-12-22): served the same way here.
  answers = { [`${API}/banis/9?length=xt`]: bani9, [`${API}/banis/9?length=s`]: bani9 };
  const xt = await B.getBani(9, 'xt');
  assert.equal(xt.length, bani9.verses.filter((x) => x.existsBuddhaDal === 1).length);
  const s = await B.getBani(9, 's');
  assert.deepEqual(s.map((x) => x.id), bani9.verses.filter((x) => x.existsSGPC === 1).map((x) => String(x.verse.verseId)));
  assert.ok(s.length < xt.length, 'the fixture has lines outside the SGPC version');
});

await test('getBani: offline, the copy saved on the phone for that bani and length', async () => {
  answers = {};
  const v = await B.getBani(2, 's');
  assert.equal(v.length, bani2.verses.length);
  await assert.rejects(B.getBani(2, 'm'), 'no copy of another length');
});

await test('src/sources (Granths): the same line reads the same as the Reader, and the versions offered differ', () => {
  for (const item of [...bani2.verses, ...bani21.verses]) {
    const a = B.toVerse(item), b = sources.parseLine(item);
    for (const k of ['id', 'gurmukhi', 'english', 'translit', 'hindi', 'hindiTranslit', 'ang', 'line', 'header', 'paragraph']) assert.equal(b[k], a[k], `${k} of ${a.id}`);
    // Punjabi: the same where Prof. Sahib Singh's (pu.ss) is there; only the Granths screens fall back to other teekas.
    if (item.verse.translation?.pu?.ss?.unicode?.trim()) assert.equal(b.punjabi, a.punjabi, `punjabi of ${a.id}`);
    else assert.equal(a.punjabi, undefined);
  }
  // Versions offered: a length only when its line count differs from every shorter one already offered.
  const count = (f) => bani9.verses.filter((x) => x[f] === 1).length;
  const c = { s: count('existsSGPC'), m: count('existsMedium'), t: count('existsTaksal'), xt: count('existsBuddhaDal') };
  const want = []; for (const l of ['s', 'm', 't', 'xt']) if (c[l] && !want.some((o) => c[o] === c[l])) want.push(l);
  assert.deepEqual(sources.lengthChoices(bani9.verses), want);
  assert.ok(want.length > 1, 'the fixture has two versions that differ');
  // Saved from /banis/9 with no ?length, as src/sources/api.ts asks: there BaniDB gives Chaupai Sahib source D (with
  // ?length=s every source field is null, which is why scripts/search/make-banis.mjs no longer sends a length).
  assert.equal(bani9.baniInfo.source.sourceId, 'D');
});

// ---------- Angs and search ----------

await test('fetchAngVerses: Ang 0 and 1431 refused without asking; Ang 1 is every line of the page', async () => {
  asked.length = 0;
  await assert.rejects(B.fetchAngVerses(0));
  await assert.rejects(B.fetchAngVerses(B.ANG_COUNT + 1));
  assert.equal(asked.length, 0);
  answers = { [`${API}/angs/1/G`]: ang1 };
  const v = await B.fetchAngVerses(1);
  assert.deepEqual(v.map((x) => x.gurmukhi), ang1.page.map((l) => l.verse.unicode));
  assert.equal(B.ANG_COUNT, 1430);
});

await test('searchFirstLettersPage: Guru Granth Sahib first letters, totals from resultsInfo, Ang on every hit', async () => {
  answers = { [`${API}/search/${encodeURIComponent('ਸਨਕਪ')}?searchtype=1&source=G&results=20&page=1`]: snkp };
  const p = await B.searchFirstLettersPage('ਸਨਕਪ');
  assert.equal(p.total, snkp.resultsInfo.totalResults);
  assert.equal(p.pages, snkp.resultsInfo.pages.totalPages);
  assert.deepEqual(p.hits.map((h) => h.ang), snkp.verses.map((l) => l.pageNo));
});

await test('searchFirstLettersPage: no match is a 200 with no lines', async () => {
  answers = { [`${API}/search/zzzzzzzzq?searchtype=1&source=G&results=20&page=1`]: none };
  const p = await B.searchFirstLettersPage('zzzzzzzzq');
  assert.deepEqual([p.total, p.pages, p.hits.length], [0, 1, 0]);
});

await test('src/search, backend/ask.js and src/pothi read a search line\'s source, Ang, shabad and writer', () => {
  const s = search.parseBaniDbLines(snkp), a = ask.parseBaniDb(snkp), p = pothi.parseSearch(snkp);
  snkp.verses.forEach((l, i) => {
    assert.equal(s[i].source, l.source.sourceId); assert.equal(s[i].ang, l.pageNo); assert.equal(s[i].shabadId, l.shabadId);
    assert.equal(s[i].writer, l.writer?.english ?? '');
    assert.equal(a[i].gurmukhi, l.verse.unicode); assert.equal(a[i].ang, l.pageNo); assert.equal(a[i].source, l.source.sourceId);
    assert.equal(p.hits[i].id, l.shabadId); assert.equal(p.hits[i].raag, l.raag.english);
  });
  assert.equal(p.total, snkp.resultsInfo.totalResults);
});

// ---------- shabads ----------

await test('src/pothi parseShabad and src/sources shabadPage read shabadInfo (Ang, raag, writer, source) and navigation', () => {
  const p = pothi.parseShabad(shabad), s = sources.shabadPage(shabad), info = shabad.shabadInfo;
  assert.equal(p.id, info.shabadId); assert.equal(p.ang, info.pageNo); assert.equal(p.raag, info.raag.english); assert.equal(p.writer, info.writer.english);
  assert.equal(p.previous, shabad.navigation.previous); assert.equal(p.next, shabad.navigation.next);
  assert.equal(s.source, info.source.sourceId); assert.equal(s.writer, info.writer.english);
  assert.deepEqual(p.lines.map((l) => l.gurmukhi), shabad.verses.map((l) => l.verse.unicode));
  const want = new Map(shabad.verses.map((l) => [l.verseId, l.verse.unicode]));
  assert.equal(kirtanText.aidsFromShabad(shabad, want).size, want.size);
});

// ---------- id tables ----------

const byId = new Map(banis.map((b) => [b.ID, b]));
await test('src/data/nitnem.ts: every id, token and Gurmukhi name is BaniDB\'s', () => {
  for (const b of [...NITNEM, ARDAS]) {
    const e = byId.get(b.id);
    assert.ok(e, `bani ${b.id} is in /banis`);
    assert.equal(e.token, b.token, `token of ${b.id}`);
    assert.equal(e.gurmukhiUni, b.gurmukhi, `Gurmukhi name of ${b.id}`);
  }
});

await test('every copy of the Nitnem list has the same ids in the same order', () => {
  const ids = NITNEM.map((b) => b.id);
  assert.deepEqual(paath.NITNEM_IDS, ids);
  assert.deepEqual(structure.NITNEM_IDS, ids);
  assert.deepEqual(sources.NITNEM_IDS, ids);
  assert.deepEqual(vyakhya.NITNEM.map((b) => b.id), ids);
  const admin = [...read('backend/adminpreview.js').matchAll(/\{ id: (\d+), title: '([^']+)', gurmukhi: '([^']+)', when: '([^']+)' \}/g)].map((m) => ({ id: +m[1], title: m[2], gurmukhi: m[3], when: m[4] }));
  assert.deepEqual(admin, [...NITNEM, ARDAS].map(({ id, title, gurmukhi, when }) => ({ id, title, gurmukhi, when })));
});

await test('the bani name tables match /banis: backend/search-banis.json, backend/banis-names.json, src/paath BANI_NAMES', () => {
  const sb = JSON.parse(read('backend/search-banis.json')).banis;
  assert.equal(sb.length, banis.length);
  for (const b of sb) {
    const e = byId.get(b.id);
    assert.ok(e, `bani ${b.id}`);
    assert.deepEqual([b.token, b.gurmukhi, b.en, b.hi], [e.token, e.gurmukhiUni, e.transliterations.english, e.transliterations.hindi], `bani ${b.id}`);
  }
  const bn = JSON.parse(read('backend/banis-names.json'));
  assert.equal(bn.length, banis.length);
  for (const b of bn) assert.deepEqual([b.gurmukhiUni, b.transliteration], [byId.get(b.ID)?.gurmukhiUni, byId.get(b.ID)?.transliteration], `bani ${b.ID}`);
  assert.deepEqual(Object.keys(paath.BANI_NAMES).map(Number).sort((a, b) => a - b), banis.map((b) => b.ID).sort((a, b) => a - b));
  assert.equal(sources.API_BANI_COUNT, banis.length);
});

await test('Dasam Bani folder: DASAM_IDS are the banis BaniDB gives source D; the rest are marked for review', () => {
  const sb = JSON.parse(read('backend/search-banis.json')).banis; // source per bani, checked live by verify.mjs
  assert.deepEqual([...structure.DASAM_IDS].sort((a, b) => a - b), sb.filter((b) => b.source === 'D').map((b) => b.id).sort((a, b) => a - b));
  for (const id of structure.DASAM_REVIEW_IDS) assert.equal(sb.find((b) => b.id === id).source, null, `bani ${id} has no source`);
  // The search list's source for Chaupai Sahib is the one the Granths screen gets (the saved no-length answer).
  assert.equal(sb.find((b) => b.id === 9).source, bani9.baniInfo.source.sourceId);
  const d = sources.buildFolders(banis).find((f) => f.id === 'dasam');
  assert.equal(d.banis.find((b) => b.id === 9).needsReview, false, 'Chaupai Sahib is placed by BaniDB\'s source D');
  for (const id of structure.DASAM_REVIEW_IDS) assert.ok(d.banis.find((b) => b.id === id).needsReview, `bani ${id} marked for review`);
  for (const id of [...structure.DASAM_IDS, ...structure.DASAM_REVIEW_IDS]) assert.ok(paath.DASAM_IDS.includes(id), `paath Dasam folder has ${id}`);
});

await test('saved banis nobody opens are renewed before 90 days: oldest first, a few at a time, on Wi-Fi only, and a failure keeps the old copy', async () => {
  const Storage = (await import('../../scripts/test-mocks/async-storage.mjs')).default, store = globalThis.__store;
  const DAY = 86_400_000, t0 = Date.now(), url = (id) => `${API}/banis/${id}?length=s`;
  Storage.getAllKeys = async () => [...store.keys()];
  const dates = () => JSON.parse(store.get('banidb-dates:v1'));
  for (const k of [...store.keys()]) if (k.startsWith('banidb:bani:')) store.delete(k);
  for (const id of [2, 9, 21]) store.set(`banidb:bani:${id}:s`, '"old"');
  store.set('banidb:hukam:latest', '"other"');
  answers = { [url(2)]: bani2, [url(21)]: bani21 };
  assert.equal(await B.renewOldBanis(undefined, t0), 0, 'a copy with no date starts its count now');
  assert.deepEqual(Object.keys(dates()).sort(), ['bani:21:s', 'bani:2:s', 'bani:9:s']);
  assert.equal(await B.renewOldBanis(undefined, t0 + 74 * DAY), 0, 'not yet');
  assert.equal(await B.renewOldBanis(async () => false, t0 + 80 * DAY), 0, 'no Wi-Fi: nothing is asked');
  answers[url(9)] = 404;
  asked.length = 0;
  assert.equal(await B.renewOldBanis(undefined, t0 + 80 * DAY), 2, 'one BaniDB refuses does not hold up the others');
  assert.equal(asked.length, 3);
  assert.deepEqual(JSON.parse(store.get('banidb:bani:2:s')), (await B.getBani(2, 's')), 'saved as the readers save it');
  assert.equal(store.get('banidb:bani:9:s'), '"old"', 'the old copy stays');
  answers = {};
  assert.equal(await B.renewOldBanis(undefined, t0 + 81 * DAY), 0);
  assert.equal(store.get('banidb:bani:9:s'), '"old"', 'offline: the old copy stays');
  store.delete('banidb:bani:9:s');
  await B.renewOldBanis(undefined, t0 + 82 * DAY);
  assert.ok(!('bani:9:s' in dates()), 'a removed copy is forgotten');
});

console.log(`\n${n} tests passed`);
