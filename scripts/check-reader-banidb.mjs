#!/usr/bin/env node
// Live check of what the readers (Guru Granth Sahib by Ang, Nitnem, Hukamnama) take from BaniDB. Plain Node 18+.
//   node scripts/check-reader-banidb.mjs
// Needs the internet. Exit code 1 if anything fails. See docs/READER-AUDIT.md for what each check is for.
//   1. Ang limits: Ang 0 is refused, Angs 1 and 1430 are the first and last (navigation previous/next null there), and
//      Ang 1431 is not refused but quietly gives Ang 1430 (why src/api/banidb.ts checks the range itself).
//   2. Larivaar: the reader joins a line by taking out its spaces; that must equal BaniDB's own larivaar text.
//   3. Every line comes back under the Ang it was asked for.
//   4. The bundled Gurmukhi face (assets/fonts/TiroGurmukhi_400Regular.ttf) has a glyph for every character BaniDB
//      sends for those Angs (Gurbani and Punjabi meaning), the eight Nitnem banis and today's Hukamnama.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://api.banidb.com/v2';
const ANGS = [1, 2, 8, 13, 62, 100, 262, 305, 463, 645, 700, 917, 1000, 1136, 1226, 1353, 1363, 1377, 1410, 1426, 1429, 1430];
const BANIS = [2, 4, 6, 9, 10, 21, 23, 24]; // src/data/nitnem.ts: NITNEM and ARDAS

async function get(url) {
  for (let i = 0; ; i++) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 15000);
    try {
      const r = await fetch(url, { signal: ctl.signal, headers: { Accept: 'application/json' } });
      return { status: r.status, json: r.ok ? await r.json() : null };
    } catch (e) {
      if (i >= 1) throw e;
    } finally { clearTimeout(timer); }
  }
}

let failed = 0;
const result = (ok, label, why = '') => { if (!ok) failed++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${why ? '  (' + why + ')' : ''}`); };

// The characters a TrueType font maps (cmap formats 4 and 12).
function fontChars(file) {
  const f = readFileSync(file);
  const u16 = (o) => f.readUInt16BE(o), u32 = (o) => f.readUInt32BE(o);
  let cmap = 0;
  for (let i = 0; i < u16(4); i++) { const o = 12 + i * 16; if (f.toString('ascii', o, o + 4) === 'cmap') cmap = u32(o + 8); }
  const out = new Set();
  for (let i = 0; i < u16(cmap + 2); i++) {
    const sub = cmap + u32(cmap + 4 + i * 8 + 4);
    const fmt = u16(sub);
    if (fmt === 4) {
      const segX2 = u16(sub + 6), ends = sub + 14, starts = ends + segX2 + 2, deltas = starts + segX2, ranges = deltas + segX2;
      for (let s = 0; s < segX2 / 2; s++) {
        const end = u16(ends + s * 2), start = u16(starts + s * 2), delta = u16(deltas + s * 2), ro = u16(ranges + s * 2);
        for (let c = start; c <= end && c !== 0xffff; c++) {
          const g = ro === 0 ? (c + delta) & 0xffff : (() => { const gi = u16(ranges + s * 2 + ro + (c - start) * 2); return gi ? (gi + delta) & 0xffff : 0; })();
          if (g) out.add(c);
        }
      }
    } else if (fmt === 12) {
      for (let k = 0; k < u32(sub + 12); k++) { const o = sub + 16 + k * 12; for (let c = u32(o); c <= u32(o + 4); c++) out.add(c); }
    }
  }
  return out;
}

const used = new Map();
const note = (s, where) => { for (const ch of s ?? '') { const c = ch.codePointAt(0); if (c > 0x7f && c !== 0xa0 && !used.has(c)) used.set(c, where); } };

try {
  // 1. Limits.
  const a0 = await get(`${BASE}/angs/0/G`);
  result(a0.status === 404, 'Ang 0 is refused', `status ${a0.status}`);
  const a1 = await get(`${BASE}/angs/1/G`);
  result(a1.json?.navigation?.previous == null && a1.json?.navigation?.next === 2, 'Ang 1 is the first', JSON.stringify(a1.json?.navigation));
  const last = await get(`${BASE}/angs/1430/G`);
  result(last.json?.navigation?.next == null && last.json?.navigation?.previous === 1429, 'Ang 1430 is the last', JSON.stringify(last.json?.navigation));
  const over = await get(`${BASE}/angs/1431/G`);
  const overAng = over.json?.page?.[0]?.pageNo;
  result(over.status === 404 || overAng === 1430, 'Ang 1431 is refused or gives Ang 1430 (the app never asks for it)', `status ${over.status}, pageNo ${overAng}`);

  // 2 and 3. Larivaar and Ang of every line.
  let lines = 0, larivaarDiff = [], wrongAng = [];
  for (const n of ANGS) {
    const page = (await get(`${BASE}/angs/${n}/G`)).json?.page ?? [];
    for (const x of page) {
      lines++;
      const text = x.verse?.unicode ?? '';
      if (text.replace(/\s+/g, '') !== (x.larivaar?.unicode ?? '')) larivaarDiff.push(`${n}/${x.verseId}`);
      if (x.pageNo !== n) wrongAng.push(`${n}/${x.verseId}=${x.pageNo}`);
      note(text, `Ang ${n}`);
      note(x.translation?.pu?.ss?.unicode, `Ang ${n} Punjabi meaning`);
    }
  }
  result(lines > 0 && !larivaarDiff.length, `Larivaar: spaces taken out equals BaniDB's larivaar text (${lines} lines, ${ANGS.length} Angs)`, larivaarDiff.slice(0, 5).join(', '));
  result(!wrongAng.length, 'Every line is on the Ang asked for', wrongAng.slice(0, 5).join(', '));

  // 4. Font coverage.
  for (const id of BANIS) for (const x of (await get(`${BASE}/banis/${id}?length=s`)).json?.verses ?? []) note(x.verse?.verse?.unicode, `bani ${id}`);
  for (const s of (await get(`${BASE}/hukamnamas/today`)).json?.shabads ?? []) for (const x of s.verses ?? []) note(x.verse?.unicode, 'Hukamnama');
  const have = fontChars(join(ROOT, 'assets', 'fonts', 'TiroGurmukhi_400Regular.ttf'));
  const gurmukhi = [...used].filter(([c]) => c >= 0x0a00 && c <= 0x0a7f || c === 0x0964 || c === 0x0965);
  const missing = gurmukhi.filter(([c]) => !have.has(c)).map(([c, w]) => `U+${c.toString(16).toUpperCase().padStart(4, '0')} (${w})`);
  result(gurmukhi.length > 40 && !missing.length, `Tiro Gurmukhi has every Gurmukhi character BaniDB sent (${gurmukhi.length} distinct)`, missing.join(', '));
} catch (e) {
  result(false, 'BaniDB reachable', e.message);
}
console.log(failed ? `\n${failed} check(s) FAILED` : '\nAll checks PASSED');
process.exit(failed ? 1 : 0);
