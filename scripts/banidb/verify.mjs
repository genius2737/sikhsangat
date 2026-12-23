// Live check of every BaniDB use in the app, run through the app's own code (not a copy of it).
//   node scripts/banidb/verify.mjs           check, print PASS / FAIL per item, exit 1 if anything fails
//   node scripts/banidb/verify.mjs --save    also write the small fixtures the offline tests use (scripts/banidb/fixtures/)
// Needs internet. Requests are spaced 700 ms apart (BaniDB allows 100 a minute), so a run takes about nine minutes.
// What is compared: bani ids, tokens and names in every id table; line counts per bani length; Ang ranges and Ang
// references; the field names each mapper reads; and the few Gurbani lines the app ships (Mool Mantar, the onboarding
// sample, the Amrit Keertan headings). Nothing here writes Gurbani of its own: every expected value is read from BaniDB.
import { register } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
register('../test-mocks/hooks.mjs', import.meta.url);

const API = 'https://api.banidb.com/v2';
const SAVE = process.argv.includes('--save');
const root = new URL('../../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');
const require = createRequire(new URL('backend/', root));

// ---------- throttled fetch: the app's own code calls globalThis.fetch, so it is slowed down here too ----------
const GAP_MS = 700;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const realFetch = globalThis.fetch;
let last = 0;
const raw = new Map(); // url -> parsed JSON of the last answer, for comparing what the mapper made with what BaniDB sent
globalThis.fetch = async (url, init) => {
  for (let attempt = 0; attempt < 4; attempt++) {
    const wait = last + GAP_MS - Date.now();
    if (wait > 0) await sleep(wait);
    last = Date.now();
    const r = await realFetch(url, init);
    if (r.status === 429) { await sleep(15000); continue; }
    if (String(url).startsWith(API) && r.ok) {
      const text = await r.text();
      try { raw.set(String(url), JSON.parse(text)); } catch {}
      return new Response(text, { status: r.status, headers: r.headers });
    }
    return r;
  }
  throw new Error('BaniDB kept answering 429');
};
const get = async (path) => {
  const r = await globalThis.fetch(API + path, { headers: { Accept: 'application/json' } });
  let j = null;
  try { j = await r.json(); } catch {}
  return { status: r.status, j };
};

// ---------- results ----------
let failed = 0, passed = 0;
const notes = [];
const check = (ok, label, detail = '') => {
  if (ok) passed++; else failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${detail ? '  (' + detail + ')' : ''}`);
};
const note = (s) => { notes.push(s); console.log(`      ${s}`); };
const eqList = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const section = (t) => console.log(`\n== ${t}`);
const fixtures = {};
const fix = (name, value) => { fixtures[name] = value; };
const firstN = (list, n) => (Array.isArray(list) ? list.slice(0, n) : []);

// ---------- the app's own modules ----------
const banidb = await import('../../src/api/banidb.ts');
const { NITNEM, ARDAS } = await import('../../src/data/nitnem.ts');
const paath = await import('../../src/paath/logic.ts');
const sources = await import('../../src/sources/logic.ts');
const pothi = await import('../../src/pothi/logic.ts');
const search = await import('../../src/search/logic.ts');
const kirtanText = await import('../../src/library/kirtanText.ts');
const wordsync = await import('../../src/library/wordsync.ts');
const course = await import('../../src/data/course.ts');
const gutkas = await import('../../src/gutkas/logic.ts');
const structure = require('./structure.js');
const vyakhya = require('./vyakhya.js');
const ask = require('./ask.js');
const daily = require('./dailyhukamnama.js');
const searchBanis = JSON.parse(read('backend/search-banis.json')).banis;
const banisNames = JSON.parse(read('backend/banis-names.json'));
const keertanHeadings = JSON.parse(read('backend/keertan-headings.json')).headings;

// ===================================================================== bani list
section('Bani list: GET /banis');
const { j: list } = await get('/banis');
check(Array.isArray(list) && list.length > 0, 'GET /banis is a list', Array.isArray(list) ? `${list.length} banis` : 'not a list');
const byId = new Map(list.map((b) => [b.ID, b]));
const liveIds = list.map((b) => b.ID);
fix('banis.json', list.map((b) => ({ ID: b.ID, token: b.token, gurmukhiUni: b.gurmukhiUni, transliteration: b.transliteration, transliterations: { english: b.transliterations?.english, hindi: b.transliterations?.hindi, en: b.transliterations?.en, hi: b.transliterations?.hi } })));
check(['ID', 'token', 'gurmukhiUni', 'transliteration', 'transliterations'].every((k) => k in list[0]), '/banis entry has ID, token, gurmukhiUni, transliteration, transliterations', Object.keys(list[0]).join(','));
check(sources.API_BANI_COUNT === list.length, 'API_BANI_COUNT (src/sources/logic.ts) is the live count', `app ${sources.API_BANI_COUNT}, live ${list.length}`);

for (const b of [...NITNEM, ARDAS]) {
  const e = byId.get(b.id);
  check(!!e && e.token === b.token && e.gurmukhiUni === b.gurmukhi, `src/data/nitnem.ts bani ${b.id} ${b.title}`,
    e ? `BaniDB token '${e.token}', gurmukhiUni '${e.gurmukhiUni}'` : 'id not in /banis');
}
const nitnemIds = NITNEM.map((b) => b.id);
check(eqList(paath.NITNEM_IDS, nitnemIds), 'src/paath/logic.ts NITNEM_IDS = src/data/nitnem.ts', JSON.stringify(paath.NITNEM_IDS));
check(eqList(structure.NITNEM_IDS, nitnemIds), 'backend/structure.js NITNEM_IDS = src/data/nitnem.ts', JSON.stringify(structure.NITNEM_IDS));
check(eqList(vyakhya.NITNEM.map((b) => b.id), nitnemIds), 'backend/vyakhya.js NITNEM ids = src/data/nitnem.ts');
// The dashboard keeps its own copy (backend/adminpreview.js runs in the browser): compared as text.
const adminNitnem = [...read('backend/adminpreview.js').matchAll(/\{ id: (\d+), title: '([^']+)', gurmukhi: '([^']+)', when: '([^']+)' \}/g)].map((m) => ({ id: +m[1], title: m[2], gurmukhi: m[3], when: m[4] }));
check(eqList(adminNitnem, NITNEM.map(({ id, title, gurmukhi, when }) => ({ id, title, gurmukhi, when }))), 'backend/adminpreview.js NITNEM = src/data/nitnem.ts', `${adminNitnem.length} entries`);
check(eqList(gutkas.PRAYER_IDS, structure.PRAYER_IDS) && gutkas.PRAYER_IDS.every((id) => byId.has(id)), 'PRAYER_IDS exist in /banis', gutkas.PRAYER_IDS.map((id) => `${id} ${byId.get(id)?.token}`).join(', '));
check(byId.get(gutkas.PRAYER_IDS[0])?.token === 'aarti' || byId.get(22)?.gurmukhiUni?.includes('ਆਰਤੀ'), 'PRAYER_IDS 22 is Aarti', `${byId.get(22)?.token} ${byId.get(22)?.gurmukhiUni}`);
check(byId.get(11)?.gurmukhiUni?.includes('ਲਾਵ'), 'PRAYER_IDS 11 is Laavan', `${byId.get(11)?.token} ${byId.get(11)?.gurmukhiUni}`);
check(byId.get(paath.SUKHMANI)?.token === 'sukhmani', 'SUKHMANI (31) is Sukhmani Sahib', `${byId.get(31)?.token}`);
check(byId.get(sources.CHANDI_DI_VAAR)?.token === 'chandidivar', 'CHANDI_DI_VAAR (13) is Chandi di Vaar', `${byId.get(13)?.token}`);
const named = [...structure.DASAM_IDS, ...structure.DASAM_REVIEW_IDS, ...sources.DASAM_FEATURED, ...paath.DASAM_IDS, 36];
check(named.every((id) => byId.has(id)), 'every bani id named in folders, Dasam lists and the paath audio hint is in /banis', named.filter((id) => !byId.has(id)).join(',') || 'all present');
const hint = read('backend/paathaudio.js').match(/hint: 'Nitnem: ([^']+)'/)?.[1] ?? '';
// The hint uses short names ("2 Japji"): each must be the start of the app's name for that id.
for (const [, id, name] of hint.matchAll(/(\d+) ([A-Z][a-z]+(?:[ -][A-Za-z]+)*)/g)) {
  check(String(paath.BANI_NAMES[+id] ?? '').startsWith(name), `backend/paathaudio.js hint: ${id} is ${name}`, `src/paath BANI_NAMES[${id}] = ${paath.BANI_NAMES[+id]}`);
}
const nameKeys = Object.keys(paath.BANI_NAMES).map(Number).sort((a, b) => a - b);
check(eqList(nameKeys, [...liveIds].sort((a, b) => a - b)), 'src/paath BANI_NAMES has a name for exactly the banis BaniDB lists',
  `missing ${liveIds.filter((id) => !(id in paath.BANI_NAMES)).join(',') || 'none'}; extra ${nameKeys.filter((id) => !byId.has(id)).join(',') || 'none'}`);
const sbDiff = searchBanis.filter((b) => { const e = byId.get(b.id); return !e || e.token !== b.token || e.gurmukhiUni !== b.gurmukhi || e.transliterations?.english !== b.en || e.transliterations?.hindi !== b.hi; });
check(searchBanis.length === list.length && !sbDiff.length, 'backend/search-banis.json ids, tokens and names = /banis', `${searchBanis.length} entries; differ: ${sbDiff.map((b) => b.id).join(',') || 'none'}`);
const bnDiff = banisNames.filter((b) => { const e = byId.get(b.ID); return !e || e.gurmukhiUni !== b.gurmukhiUni || e.transliteration !== b.transliteration; });
check(banisNames.length === list.length && !bnDiff.length, 'backend/banis-names.json ids and names = /banis', `${banisNames.length} entries; differ: ${bnDiff.map((b) => b.ID).join(',') || 'none'}`);
const folders = sources.buildFolders(list);
const comp = sources.completeness(list, folders);
check(!comp.missing.length, 'buildFolders places every bani BaniDB lists', `${comp.shown} of ${comp.api}`);

// ===================================================================== each bani's source (D = Dasam Bani)
// Asked with no ?length, as the Granths screen asks (src/sources/api.ts getBani) and scripts/search/make-banis.mjs now
// does: baniInfo.source depends on ?length (Chaupai Sahib, 9, is D with none and all null with ?length=s, 2026-12-22).
section('Bani sources: GET /banis/:id (baniInfo.source, no ?length)');
const srcOf = new Map();
for (const id of liveIds) {
  const { j } = await get(`/banis/${id}`);
  srcOf.set(id, j?.baniInfo?.source?.sourceId ?? null);
}
const liveDasam = liveIds.filter((id) => srcOf.get(id) === 'D');
check(eqList([...structure.DASAM_IDS].sort((a, b) => a - b), [...liveDasam].sort((a, b) => a - b)), 'backend/structure.js DASAM_IDS = the banis whose BaniDB source is D', `live D: ${liveDasam.join(',')}`);
check(structure.DASAM_REVIEW_IDS.every((id) => srcOf.get(id) !== 'D'), 'DASAM_REVIEW_IDS have no single source D in BaniDB', structure.DASAM_REVIEW_IDS.map((id) => `${id}:${srcOf.get(id)}`).join(' '));
// The search list keeps the one source BaniDB names for a bani in any version (scripts/search/make-banis.mjs): Aarti
// (22) and Sohila (23) are G with ?length=s but null with none. Every version of every bani is asked, as make-banis
// does (asking only where the file and the no-length answer disagree missed a file that had null for 22 and 23).
const agreed = new Map();
for (const b of list) {
  const named = new Set([srcOf.get(b.ID)].filter(Boolean));
  const per = [`none:${srcOf.get(b.ID)}`];
  for (const len of ['s', 'm', 't', 'xt']) { const s = (await get(`/banis/${b.ID}?length=${len}`)).j?.baniInfo?.source?.sourceId ?? null; per.push(`${len}:${s}`); if (s) named.add(s); }
  if (new Set(per.map((p) => p.split(':')[1])).size > 1) note(`bani ${b.ID}: source differs by version: ${per.join(' ')}`);
  agreed.set(b.ID, named.size === 1 ? [...named][0] : null);
}
for (const [file, rows] of [['backend/search-banis.json', searchBanis], ['src/search/banis.json', JSON.parse(read('src/search/banis.json')).banis]]) {
  const srcDiff = rows.filter((b) => (b.source ?? null) !== agreed.get(b.id));
  check(!srcDiff.length, `${file} source per bani = the one source BaniDB names in any version`, srcDiff.map((b) => `${b.id}: file ${b.source}, live ${agreed.get(b.id)}`).join('; ') || 'all equal');
}
const sggsDasam = liveDasam.filter((id) => agreed.get(id) !== 'D');
check(!sggsDasam.length, 'every bani that is D with no ?length is D (or nothing) in every version', sggsDasam.join(',') || 'all');

// ===================================================================== Nitnem banis through src/api/banidb.ts
section('Nitnem banis: getBani() in src/api/banidb.ts');
const FLAG = { s: 'existsSGPC', m: 'existsMedium', t: 'existsTaksal', xt: 'existsBuddhaDal' };
const usesOf = {};
for (const b of [...NITNEM, ARDAS]) {
  const { j: all } = await get(`/banis/${b.id}`);
  const items = all?.verses ?? [];
  check(['baniID', 'unicode', 'en', 'source'].every((k) => all?.baniInfo && k in all.baniInfo), `bani ${b.id} baniInfo has unicode, en, source`, Object.keys(all?.baniInfo ?? {}).join(','));
  const counts = {};
  for (const len of ['s', 'm', 't', 'xt']) {
    const verses = await banidb.getBani(b.id, len);
    const liveLen = raw.get(`${API}/banis/${b.id}?length=${len}`)?.verses ?? [];
    const flagged = items.filter((x) => x[FLAG[len]] === 1).length;
    counts[len] = verses.length;
    // The version's flag in the full list is the truth. ?length=s, m and t come back filtered by it; ?length=xt comes
    // back as the full list with the flags on each item (checked 2026-12-22), so the app's own flag filter matters there.
    const filtered = liveLen.every((x) => !(FLAG[len] in x));
    check(verses.length === flagged && verses.length > 0 && (filtered ? liveLen.length === flagged : liveLen.length === items.length),
      `bani ${b.id} ${b.title} length ${len}: getBani gives exactly the lines marked ${FLAG[len]}`, `app ${verses.length}, ${FLAG[len]}=1 in the full list ${flagged}, ?length=${len} sent ${liveLen.length}${filtered ? '' : ' unfiltered'}`);
    if (len === 's') {
      const lines = liveLen.map((x) => x.verse);
      // The mapper trims spaces BaniDB leaves at either end of a line (Ardas, 24, has one line ending "ਜੀ ॥ "); nothing
      // inside a line may change.
      const bad = verses.filter((v, i) => v.gurmukhi !== lines[i]?.verse?.unicode?.trim() || v.id !== String(lines[i]?.verseId));
      check(!bad.length, `bani ${b.id} length s: Gurmukhi and ids are BaniDB's, letter for letter, in BaniDB's order`, bad.length ? `${bad.length} differ, first ${bad[0].id}` : '');
      const padded = lines.filter((l) => l?.verse?.unicode && l.verse.unicode !== l.verse.unicode.trim());
      if (padded.length) note(`bani ${b.id}: ${padded.length} line(s) BaniDB sends with spaces at an end (trimmed by the app): ${padded.map((l) => l.verseId).join(',')}`);
      const has = (k) => verses.filter((v) => v[k]).length;
      const liveHas = {
        english: lines.filter((l) => ['bdb', 'ssk', 'ms'].some((k) => l.translation?.en?.[k]?.trim())).length,
        translit: lines.filter((l) => l.transliteration?.en?.trim() || l.transliteration?.english?.trim()).length,
        punjabi: lines.filter((l) => l.translation?.pu?.ss?.unicode?.trim()).length,
        hindi: lines.filter((l) => l.translation?.hi?.ss?.trim() || l.translation?.hi?.sts?.trim()).length,
        ang: lines.filter((l) => Number.isInteger(l.pageNo)).length,
        line: lines.filter((l) => Number.isInteger(l.lineNo)).length,
      };
      for (const k of Object.keys(liveHas)) check(has(k) === liveHas[k], `bani ${b.id} length s: ${k} filled wherever BaniDB has it`, `app ${has(k)}, BaniDB ${liveHas[k]} of ${lines.length}`);
      // Hindi transliteration: BaniDB sometimes puts Gurmukhi there. Count lines that are mostly Gurmukhi but were kept.
      const mostlyGurmukhi = verses.filter((v) => v.hindiTranslit && (v.hindiTranslit.match(/[਀-੿]/g) ?? []).length > (v.hindiTranslit.match(/[ऀ-ॿ]/g) ?? []).length);
      check(!mostlyGurmukhi.length, `bani ${b.id} length s: no mostly-Gurmukhi line kept as Hindi transliteration`, mostlyGurmukhi.length ? `${mostlyGurmukhi.length} lines, e.g. "${mostlyGurmukhi[0].hindiTranslit}"` : `${has('hindiTranslit')} kept`);
      // Ang reference: a numbered line is shown as an Ang only when it is an SGGS place (src/library/wordsync.ts).
      const numbered = verses.filter((v) => Number.isInteger(v.ang));
      const sggs = numbered.filter((v) => wordsync.sggsAng(v) != null);
      const angs = sggs.map((v) => v.ang);
      // The first run of SGGS Angs in reading order (a line on the same or the next Ang continues it).
      let runEnd = angs[0] ?? null;
      for (const a of angs.slice(1)) { if (a === runEnd || a === runEnd + 1) runEnd = a; else break; }
      const order = [...new Set(angs)];
      usesOf[b.id] = { lines: verses.length, numbered: numbered.length, sggs: sggs.length, start: angs[0] ?? null, runEnd, order, maxLineNo: Math.max(0, ...numbered.map((v) => v.line ?? 0)) };
      note(`bani ${b.id}: ${verses.length} lines, ${numbered.length} with page/line, ${sggs.length} read as SGGS lines on Angs ${order.join(',') || '-'}, largest lineNo ${usesOf[b.id].maxLineNo}`);
      if (b.id === 2) fix('bani-2-s.json', { baniInfo: raw.get(`${API}/banis/2?length=s`).baniInfo, verses: firstN(raw.get(`${API}/banis/2?length=s`).verses, 3) });
      if (b.id === 21) {
        const v = raw.get(`${API}/banis/21?length=s`).verses;
        const dasam = v.find((x) => Number.isInteger(x.verse.pageNo) && x.verse.lineNo > 30) ?? v.find((x) => x.verse.pageNo == null);
        fix('bani-21-s.json', { baniInfo: raw.get(`${API}/banis/21?length=s`).baniInfo, verses: [...firstN(v, 2), dasam].filter(Boolean) });
      }
    }
  }
  // The versions the Granths screens offer (src/sources/logic.ts lengthChoices): only where they differ.
  const choices = sources.lengthChoices(items);
  const want = []; for (const l of ['s', 'm', 't', 'xt']) if (counts[l] > 0 && !want.some((o) => counts[o] === counts[l])) want.push(l);
  check(eqList(choices, want), `bani ${b.id} versions offered (lengthChoices)`, `${choices.join(',')}; counts s ${counts.s} m ${counts.m} t ${counts.t} xt ${counts.xt}`);
  if (b.id === 9) {
    const differ = items.filter((x) => x.existsSGPC === 0).slice(0, 2);
    fix('bani-9-all.json', { baniInfo: all.baniInfo, verses: [...firstN(items.filter((x) => x.existsSGPC === 1), 2), ...differ] });
  }
}

// Anand, Rehras, Sohila and Japji have Ang ranges in backend/vyakhya.js: where the bani starts in Guru Granth Sahib
// and the end of that opening stretch, compared with the SGGS Angs of their lines (SGPC version).
for (const v of vyakhya.NITNEM.filter((x) => x.angs)) {
  const u = usesOf[v.id];
  check(u && u.start === v.angs[0] && u.runEnd === v.angs[1], `backend/vyakhya.js ${v.title} angs ${v.angs.join('-')}`, u ? `BaniDB: starts on Ang ${u.start}, opening stretch to ${u.runEnd}; all SGGS Angs in order ${u.order.join(',')}` : 'not loaded');
}
for (const v of vyakhya.NITNEM.filter((x) => !x.angs)) {
  const u = usesOf[v.id];
  check(u && u.sggs === 0, `backend/vyakhya.js ${v.title} has no angs: BaniDB gives no SGGS place`, u ? `${u.sggs} SGGS lines` : 'not loaded');
}

// ===================================================================== Hukamnama
section('Hukamnama: GET /hukamnamas/today and /hukamnamas/Y/M/D');
const hk = await banidb.getHukamnamaWithMeta({ force: true });
const hkRaw = raw.get(`${API}/hukamnamas/today`);
const g = hkRaw?.date?.gregorian;
const liveDate = g ? `${g.year}-${String(g.month).padStart(2, '0')}-${String(g.date).padStart(2, '0')}` : null;
const liveLines = (hkRaw?.shabads ?? []).flatMap((s) => s.verses ?? []);
check(hk.verses.length > 0 && hk.verses.length === liveLines.filter((l) => l.verse?.unicode).length, 'getHukamnamaWithMeta: every line', `app ${hk.verses.length}, BaniDB ${liveLines.length}`);
check(hk.date === liveDate, 'Hukamnama date from date.gregorian', `app ${hk.date}, BaniDB ${JSON.stringify(g)}`);
check(hk.ang === hkRaw?.shabads?.[0]?.shabadInfo?.pageNo, 'Hukamnama Ang = shabads[0].shabadInfo.pageNo', `app ${hk.ang}`);
check(eqList(hk.shabadIds, hkRaw?.shabadIds), 'Hukamnama shabadIds', JSON.stringify(hk.shabadIds));
check(hk.verses.every((v, i) => v.ang === liveLines[i].pageNo && v.line === liveLines[i].lineNo), 'Hukamnama lines keep pageNo and lineNo');
{
  const liveHas = {
    english: liveLines.filter((l) => ['bdb', 'ssk', 'ms'].some((k) => l.translation?.en?.[k]?.trim())).length,
    translit: liveLines.filter((l) => l.transliteration?.en?.trim() || l.transliteration?.english?.trim()).length,
    punjabi: liveLines.filter((l) => l.translation?.pu?.ss?.unicode?.trim()).length,
    hindi: liveLines.filter((l) => l.translation?.hi?.ss?.trim() || l.translation?.hi?.sts?.trim()).length,
  };
  for (const k of Object.keys(liveHas)) check(hk.verses.filter((v) => v[k]).length === liveHas[k], `Hukamnama: ${k} filled wherever BaniDB has it`, `app ${hk.verses.filter((v) => v[k]).length}, BaniDB ${liveHas[k]} of ${liveLines.length}`);
}
const hkOn = await banidb.getHukamnamaOn(liveDate);
check(eqList(hkOn.shabadIds, hk.shabadIds) && hkOn.verses.length === hk.verses.length, `getHukamnamaOn('${liveDate}') gives the same Hukamnama`, `${hkOn.verses.length} lines`);
const fromB = daily.fromBaniDB(hkRaw);
check(fromB.date === hk.date && fromB.ang === hk.ang && eqList(fromB.shabadIds, hk.shabadIds) && fromB.lines.length === hk.verses.length, 'backend/dailyhukamnama.js fromBaniDB = the app', `${fromB.lines.length} lines`);
check(fromB.lines.every((l, i) => l.gurmukhi === hk.verses[i].gurmukhi && l.english === hk.verses[i].english), 'backend fromBaniDB lines = app lines');
fix('hukamnama-today.json', { isLatest: hkRaw.isLatest, date: hkRaw.date, shabadIds: hkRaw.shabadIds, shabads: hkRaw.shabads.map((s) => ({ shabadInfo: s.shabadInfo, count: s.count, navigation: s.navigation, verses: firstN(s.verses, 2) })) });

// ===================================================================== Angs
section('Angs: GET /angs/:n/G (fetchAngVerses)');
for (const n of [1, 1430]) {
  const v = await banidb.fetchAngVerses(n);
  const r = raw.get(`${API}/angs/${n}/G`);
  check(v.length === r.page.length && v.every((x) => x.ang === n), `fetchAngVerses(${n}): every line, all on Ang ${n}`, `${v.length} lines, nav ${JSON.stringify(r.navigation)}`);
  check(v.every((x) => wordsync.sggsAng(x) === n), `Ang ${n}: every line reads as an SGGS place`, `largest lineNo ${Math.max(...v.map((x) => x.line))}`);
  if (n === 1) {
    check(r.page[0].verse.unicode === course.MOOL_MANTAR_TEXT, 'src/data/course.ts MOOL_MANTAR_TEXT = Ang 1 line 1', r.page[0].verse.unicode);
    check(course.MOOL_MANTAR.map((m) => m.gurmukhi).join(' ') + ' ॥' === r.page[0].verse.unicode, 'course MOOL_MANTAR words joined = Ang 1 line 1');
    fix('ang-1.json', { source: r.source, count: r.count, navigation: r.navigation, page: firstN(r.page, 3) });
    const refs = pothi.parseAngShabads(r);
    check(refs.length > 0 && refs.every((s) => Number.isInteger(s.id) && s.ang === 1), 'src/pothi parseAngShabads(Ang 1)', `${refs.length} shabads`);
    const want = new Map(r.page.slice(0, 3).map((l) => [l.lineNo, l.verse.unicode]));
    const aids = kirtanText.aidsFromPage(r, want);
    check(aids.size === want.size && [...aids.values()].every((a) => a.roman && a.en && a.pa), 'src/library/kirtanText aidsFromPage(Ang 1)', `${aids.size} of ${want.size} lines`);
  }
}
const a1430 = raw.get(`${API}/angs/1430/G`);
check(a1430.navigation?.next == null && banidb.ANG_COUNT === 1430, 'ANG_COUNT 1430 is the last Ang (navigation.next is null)');
const a0 = await get('/angs/0/G');
check(a0.status === 404, 'Ang 0 is a 404', `status ${a0.status}`);
const a1431 = await get('/angs/1431/G');
check(a1431.j?.page?.[0]?.pageNo === 1430, 'Ang 1431 quietly gives Ang 1430 (so the app checks the range itself)', `first pageNo ${a1431.j?.page?.[0]?.pageNo}`);
let threw = false; try { await banidb.fetchAngVerses(1431); } catch { threw = true; }
check(threw, 'fetchAngVerses(1431) refuses without asking');
const onboardingSample = read('app/onboarding.tsx').match(/const SAMPLE = '([^']+)'/)?.[1];
const japji = raw.get(`${API}/banis/2?length=s`).verses.map((x) => x.verse.verse.unicode);
check(!!onboardingSample && japji.includes(onboardingSample), 'app/onboarding.tsx SAMPLE is a Japji Sahib line, letter for letter', onboardingSample);

// Granths pages of other sources (src/sources/logic.ts PAGES and pageOf)
for (const [src, p] of Object.entries(sources.PAGES)) {
  if (src === 'G') continue;
  for (const n of [p.first, p.last]) {
    const { j } = await get(`/angs/${n}/${src}`);
    const pg = sources.pageOf(j);
    check(pg.verses.length > 0 && (j?.page?.[0]?.pageNo === n), `PAGES ${src} ${n} has lines (pageOf)`, `${pg.verses.length} lines, nav ${JSON.stringify(pg.nav)}`);
    if (n === p.last) check(pg.nav.next == null, `PAGES ${src} last ${n} is BaniDB's last page`, `next ${pg.nav.next}`);
  }
}

// ===================================================================== Search
section('Search: GET /search/:q');
const sp = await banidb.searchFirstLettersPage('ਸਨਕਪ');
const spRaw = raw.get(`${API}/search/${encodeURIComponent('ਸਨਕਪ')}?searchtype=1&source=G&results=20&page=1`);
check(sp.total === spRaw.resultsInfo.totalResults && sp.pages === spRaw.resultsInfo.pages.totalPages && sp.hits.length === spRaw.verses.length,
  'searchFirstLettersPage: total, pages and hits from resultsInfo', `total ${sp.total}, pages ${sp.pages}, hits ${sp.hits.length}`);
check(sp.hits.every((h, i) => h.ang === spRaw.verses[i].pageNo && h.gurmukhi === spRaw.verses[i].verse.unicode), 'search hits keep their Ang');
fix('search-snkp.json', { resultsInfo: spRaw.resultsInfo, verses: firstN(spRaw.verses, 3) });
const sRoman = await banidb.searchFirstLettersPage('snkp');
check(sRoman.total === sp.total, 'GurbaniAkhar keys (snkp) find the same lines', `${sRoman.total}`);
const none = await banidb.searchFirstLettersPage('zzzzzzzzq');
const noneRaw = raw.get(`${API}/search/zzzzzzzzq?searchtype=1&source=G&results=20&page=1`);
check(none.total === 0 && none.hits.length === 0, 'no match is a 200 with no hits', JSON.stringify(noneRaw?.resultsInfo));
fix('search-none.json', noneRaw);
const p2 = await banidb.searchFirstLettersPage('ਸਨਕਪ', 2);
check(p2.page === 2 && p2.hits.length > 0 && p2.hits[0].id !== sp.hits[0].id, 'page 2 gives the next hits', `${p2.hits.length} hits`);

// Kirtan Pothi search (every SEARCH_TYPE), with and without a raag
const pothiQ = { letters: 'ਸਨਕਪ', lettersAnywhere: 'ਸਨਕਪ', gurmukhi: 'ਸਤਿ ਨਾਮੁ', english: 'true name', roman: 'sat naam' };
for (const [kind, type] of Object.entries(pothi.SEARCH_TYPE)) {
  const { j } = await get(`/search/${encodeURIComponent(pothiQ[kind])}?searchtype=${type}&source=G&results=20&page=1`);
  const r = pothi.parseSearch(j);
  check(r.hits.length > 0 && r.hits.every((h) => Number.isInteger(h.id) && h.raag), `src/pothi search ${kind} (searchtype ${type})`, `${r.total} results, first raag ${r.hits[0]?.raag}`);
}
{
  const { j } = await get(`/search/${encodeURIComponent('ਸਤਿ ਨਾਮੁ')}?searchtype=2&source=G&results=20&page=1&raag=13`);
  const r = pothi.parseSearch(j);
  check(r.hits.length > 0 && r.hits.every((h) => h.raag === r.hits[0].raag), 'src/pothi search with raag=13 stays in one raag', `${r.total} results in ${r.hits[0]?.raag}`);
}
// App-wide search (src/search/logic.ts) and Ask (backend/ask.js)
for (const q of ['ਸਨਕਪ', 'ਸਤਿ ਨਾਮੁ', 'true name']) {
  const plan = search.baniDbPlan(q);
  const res = await globalThis.fetch(plan.url).then((r) => r.json());
  const lines = search.parseBaniDbLines(res);
  // BaniDB gives some SGGS lines a writer of all nulls: the writer is then empty, never invented.
  const writerOk = lines.every((l, i) => l.writer === (res.verses[i].writer?.english ?? '').trim());
  check(lines.length === res.verses.length && lines.every((l) => l.source && l.shabadId) && writerOk, `src/search baniDbPlan('${q}') searchtype ${plan.type}: lines with source, shabad and BaniDB's writer`, `${lines.length} lines, ${lines.filter((l) => !l.writer).length} with no writer in BaniDB`);
  check(lines.filter((l) => l.source === 'G').every((l) => Number.isInteger(l.ang)), `src/search '${q}': SGGS lines have an Ang`);
}
const askRes = await ask.searchBaniDb({ words: ['seva', 'service'], language: 'en', fetchImpl: globalThis.fetch });
check(askRes.ok && askRes.lines.length > 0 && askRes.lines.every((l) => l.sourceLabel && l.gurmukhi), 'backend/ask.js searchBaniDb (real BaniDB)', `${askRes.lines.length} lines, first from ${askRes.lines[0]?.sourceLabel}`);
// Granths search: every source chip
for (const src of sources.SEARCH_SOURCES) {
  const { j, status } = await get(sources.searchPath('ਸਨਕਪ', src));
  const r = sources.parseSearch(j);
  const okSrc = src === 'all' || r.hits.every((h) => h.source === src);
  check(status === 200 && okSrc, `src/sources search source ${src}`, `${r.total} results${src === 'A' ? ' (BaniDB search has no A lines)' : ''}`);
}

// ===================================================================== Shabads
section('Shabads: GET /shabads/:id');
const sid = hk.shabadIds[0];
const { j: sh } = await get(`/shabads/${sid}`);
const ps = pothi.parseShabad(sh);
check(!!ps && ps.id === sid && ps.lines.length === sh.verses.length && ps.ang === sh.shabadInfo.pageNo && ps.raag === sh.shabadInfo.raag.english && ps.writer === sh.shabadInfo.writer.english,
  `src/pothi parseShabad(${sid}): id, lines, Ang, raag, writer`, ps ? `${ps.lines.length} lines, Ang ${ps.ang}, ${ps.raag}, ${ps.writer}` : 'null');
check(ps && ps.previous === sh.navigation.previous && ps.next === sh.navigation.next, 'parseShabad navigation', JSON.stringify(sh.navigation));
const spg = sources.shabadPage(sh);
check(spg.source === sh.shabadInfo.source.sourceId && spg.writer === sh.shabadInfo.writer.english && spg.verses.length === sh.verses.length, 'src/sources shabadPage: source, writer, lines', `${spg.source}, ${spg.writer}`);
const want = new Map(sh.verses.map((v) => [v.verseId, v.verse.unicode]));
const aidsS = kirtanText.aidsFromShabad(sh, want);
check(aidsS.size === want.size, 'src/library/kirtanText aidsFromShabad matches every line', `${aidsS.size} of ${want.size}`);
fix('shabad.json', { shabadInfo: sh.shabadInfo, count: sh.count, navigation: sh.navigation, verses: firstN(sh.verses, 3) });

// ===================================================================== Amrit Keertan, Rehats, Raags
section('Amrit Keertan, Rehat Maryada, raags');
const { j: ak } = await get('/amritkeertan');
const heads = sources.keertanHeaders(ak);
check(heads.length === ak.headers.length && heads.length > 0, 'src/sources keertanHeaders', `${heads.length} headings`);
const khDiff = keertanHeadings.filter((h) => { const l = ak.headers.find((x) => x.HeaderID === h.id); return !l || l.GurmukhiUni !== h.gurmukhi || l.Transliterations?.en !== h.en; });
check(keertanHeadings.length === ak.headers.length && !khDiff.length, 'backend/keertan-headings.json = /amritkeertan headings, letter for letter', `${keertanHeadings.length} in file; differ: ${khDiff.map((h) => h.id).join(',') || 'none'}`);
const { j: aki } = await get('/amritkeertan/index/1');
const idx = sources.keertanIndex(aki);
check(idx.length === aki.index.length && idx.every((x) => x.shabadId && x.gurmukhi), 'src/sources keertanIndex(1)', `${idx.length} shabads`);
const { j: firstAk } = await get(sources.keertanShabadPath(idx[0].shabadId));
check(firstAk?.shabadInfo?.shabadId === idx[0].shabadId && sources.shabadPage(firstAk).verses.length > 0, 'an Amrit Keertan entry opens its own shabad (/shabads/ShabadID)', `shabad ${idx[0].shabadId}`);
const { j: rh } = await get('/rehats');
const ms = sources.maryadas(rh);
check(ms.length === rh.maryadas.length && ms.length > 0, 'src/sources maryadas', `${ms.length}`);
const { j: ch } = await get(`/rehats/${ms[0].id}`);
const chs = sources.chapters(ch);
check(chs.length > 0, 'src/sources chapters', `${chs.length}`);
const { j: ch1 } = await get(`/rehats/${ms[0].id}/chapters/${chs[0].id}`);
check(sources.chapterText(ch1?.chapters?.[0]?.chapterContent).length > 0, 'src/sources chapterText reads chapters[0].chapterContent');
// Raag sections of backend/vyakhya.js, checked the way that file says they were: the raag BaniDB gives each verse of an
// Ang. The raag of a section is the one /raags lists as starting on the section's first Ang. (/raags' own RaagWithPage
// ranges are not used for the end: they overlap, e.g. Jaijaavantee 1352-1359 and Salok Sehskritee 1353-1360.)
const { j: raags } = await get('/raags');
const startsOn = new Map((raags?.rows ?? []).filter((r) => r.RaagID >= 5 && r.RaagID <= 35).map((r) => [Number(r.RaagWithPage?.match(/\((\d+)-/)?.[1]), r]));
const angRaags = new Map();
const raagsOn = async (n) => {
  if (!angRaags.has(n)) { const { j } = await get(`/angs/${n}/G`); angRaags.set(n, new Set((j?.page ?? []).map((l) => l.raag?.raagId))); }
  return angRaags.get(n);
};
for (const s of vyakhya.SECTIONS.filter((x) => x.title.startsWith('Raag ') || x.title === 'Sri Raag')) {
  const r = startsOn.get(s.from);
  if (!r) { check(false, `backend/vyakhya.js ${s.title} ${s.from}-${s.to}`, 'no BaniDB raag starts on that Ang'); continue; }
  const [onFrom, onTo, before, after] = [await raagsOn(s.from), await raagsOn(s.to), await raagsOn(s.from - 1), s.to < 1430 ? await raagsOn(s.to + 1) : new Set()];
  check(onFrom.has(r.RaagID) && onTo.has(r.RaagID) && !before.has(r.RaagID) && !after.has(r.RaagID), `backend/vyakhya.js ${s.title} ${s.from}-${s.to}`,
    `BaniDB ${r.RaagEnglish}: on Ang ${s.from} ${onFrom.has(r.RaagID)}, on ${s.to} ${onTo.has(r.RaagID)}, on ${s.from - 1} ${before.has(r.RaagID)}, on ${s.to + 1} ${after.has(r.RaagID)}`);
}

// ---------- fixtures ----------
if (SAVE) {
  const dir = new URL('fixtures/', import.meta.url);
  mkdirSync(dir, { recursive: true });
  const stamp = new Date().toISOString().slice(0, 10);
  for (const [name, value] of Object.entries(fixtures)) writeFileSync(new URL(name, dir), JSON.stringify({ _saved: `${stamp} from ${API} by scripts/banidb/verify.mjs --save (trimmed: lists cut to the first few items)`, ...(Array.isArray(value) ? { list: value } : value) }, null, 1) + '\n');
  console.log(`\nSaved ${Object.keys(fixtures).length} fixtures to scripts/banidb/fixtures/`);
}
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
