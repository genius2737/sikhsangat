#!/usr/bin/env node
// Live check of the BaniDB endpoints the app uses. Plain Node 18+, no dependencies.
//   node scripts/check-banidb.js
// For each endpoint: fetch it (10 s timeout, one retry, like src/api/banidb.ts), map the first verse the same way
// toVerse() does, print it in Gurmukhi, English and Roman, then PASS or FAIL. Also re-checks the ids in src/data/nitnem.ts.
// Exit code is 1 if anything fails.
const fs = require('fs');
const path = require('path');

const BASE = 'https://api.banidb.com/v2';
const TIMEOUT_MS = 10_000;

async function fetchJson(url) {
  let last;
  for (let attempt = 0; attempt < 2; attempt++) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS);
    try {
      const r = await fetch(url, { signal: ctl.signal, headers: { Accept: 'application/json' } });
      if (!r.ok) throw Object.assign(new Error(`HTTP ${r.status}`), { final: r.status < 500 });
      return await r.json();
    } catch (e) {
      last = e;
      if (e.final) break;
    } finally {
      clearTimeout(timer);
    }
  }
  throw last;
}

// Keep in step with toVerse() in src/api/banidb.ts.
const pick = (...v) => v.find((x) => typeof x === 'string' && x.trim().length)?.trim() ?? '';
function toVerse(raw, i = 0) {
  const line = raw?.verse?.verseId != null || raw?.verse?.verse ? raw.verse : raw;
  const en = line?.translation?.en ?? {};
  const tl = line?.transliteration ?? {};
  return {
    id: String(line?.verseId ?? raw?.verseId ?? raw?.id ?? i),
    gurmukhi: pick(line?.verse?.unicode, line?.unicode, line?.gurmukhi?.unicode),
    english: pick(en.bdb, en.ssk, en.ms, line?.translation?.english?.default),
    translit: pick(tl.en, tl.english, tl.english?.text),
    ...(Number.isInteger(line?.pageNo) ? { ang: line.pageNo } : {}),
    ...(Number.isInteger(line?.lineNo) ? { line: line.lineNo } : {}),
  };
}

function nitnemIds() {
  const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'data', 'nitnem.ts'), 'utf8');
  return [...src.matchAll(/id:\s*(\d+),\s*token:\s*'([^']+)',\s*title:\s*'([^']+)',\s*gurmukhi:\s*'([^']+)'/g)].map((m) => ({ id: +m[1], token: m[2], title: m[3], gurmukhi: m[4] }));
}

let failed = 0;
const result = (ok, label, why = '') => {
  if (!ok) failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${why ? '  (' + why + ')' : ''}`);
};
const showVerse = (v) => {
  console.log(`      gurmukhi: ${v.gurmukhi || '(missing)'}`);
  console.log(`      english:  ${v.english || '(missing)'}`);
  console.log(`      roman:    ${v.translit || '(missing)'}`);
};
const complete = (v) => !!(v && v.gurmukhi && v.english && v.translit);

async function check(label, url, firstItems, extra) {
  console.log(`\n${label}  ${url}`);
  try {
    const j = await fetchJson(url);
    const items = firstItems(j);
    const v = items.length ? toVerse(items[0]) : null;
    if (v) showVerse(v);
    const why = !items.length ? 'no verses in response' : !complete(v) ? 'first verse is missing a field' : extra ? extra(j, items) : '';
    result(!why, label, why);
    return j;
  } catch (e) {
    result(false, label, e.name === 'AbortError' ? 'timeout' : e.message);
    return null;
  }
}

(async () => {
  const hukam = await check('Hukamnama today', `${BASE}/hukamnamas/today`,
    (j) => (j.shabads ?? []).flatMap((s) => s.verses ?? []),
    (j) => (!j.date?.gregorian?.year ? 'no date' : typeof j.shabads?.[0]?.shabadInfo?.pageNo !== 'number' ? 'no ang' : ''));
  if (hukam) {
    const g = hukam.date.gregorian;
    console.log(`      meta:     date ${g.year}-${g.month}-${g.date}, ang ${hukam.shabads[0].shabadInfo.pageNo}, shabads ${hukam.shabadIds}`);
  }

  await check('Ang 1', `${BASE}/angs/1/G`, (j) => j.page ?? []);
  await check('Bani 2 (SGPC length)', `${BASE}/banis/2?length=s`, (j) => j.verses ?? []);

  console.log(`\nBani list  ${BASE}/banis`);
  let list = null;
  try {
    list = await fetchJson(`${BASE}/banis`);
    result(Array.isArray(list) && list.length > 0, 'Bani list', Array.isArray(list) ? '' : 'not an array');
  } catch (e) {
    result(false, 'Bani list', e.message);
  }

  // The seven Nitnem banis (NITNEM) plus Ardas (ARDAS, bani 24), kept apart in the same file since 219.
  const nitnem = nitnemIds();
  console.log(`\nNitnem ids from src/data/nitnem.ts (${nitnem.length})`);
  // The seven Nitnem banis plus Ardas (ARDAS, kept apart in the same file).
  if (nitnem.length !== 8) result(false, 'Nitnem list', `expected 8 entries (7 banis and Ardas), parsed ${nitnem.length}`);
  const ardas = nitnem.filter((b) => b.token === 'ardas');
  if (nitnem.length - ardas.length !== 7) result(false, 'Nitnem banis', `expected 7 Nitnem banis, parsed ${nitnem.length - ardas.length}`);
  if (ardas.length !== 1 || ardas[0].id !== 24) result(false, 'Ardas entry', `expected one Ardas entry with id 24, parsed ${ardas.map((b) => b.id).join(', ') || 'none'}`);
  for (const b of nitnem) {
    const entry = Array.isArray(list) ? list.find((x) => x.ID === b.id) : null;
    const label = `Bani ${b.id} ${b.title}`;
    if (!entry || entry.token !== b.token) {
      result(false, label, entry ? `BaniDB id ${b.id} is '${entry.token}' (${entry.transliteration})` : 'id not in /banis');
      continue;
    }
    if (entry.gurmukhiUni !== b.gurmukhi) {
      result(false, label, `gurmukhi title is '${b.gurmukhi}', BaniDB has '${entry.gurmukhiUni}'`);
      continue;
    }
    try {
      const j = await fetchJson(`${BASE}/banis/${b.id}?length=s`);
      const v = toVerse((j.verses ?? [])[0]);
      console.log(`      ${entry.gurmukhiUni} / ${entry.transliteration}: ${(j.verses ?? []).length} verses`);
      result(complete(v), label, complete(v) ? '' : 'first verse is missing a field');
    } catch (e) {
      result(false, label, e.message);
    }
  }

  console.log(failed ? `\n${failed} check(s) FAILED` : '\nAll checks PASSED');
  process.exit(failed ? 1 : 0);
})();
