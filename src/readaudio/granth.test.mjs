// Vaaran and Granth audio on the reading pages (granth.ts): which recording stands where, and what its row says of itself.
// The words of a place are the server's too (backend/granthaudio.js): both are read here. Run: node src/readaudio/granth.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import * as G from './granth.ts';
import { rat } from './text.ts';
import { PAGES, SHABAD_RUNS, SOURCES, parseTarget } from '../sources/logic.ts';

const read = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
const server = createRequire(import.meta.url)('../../backend/granthaudio.js');
const seed = JSON.parse(read('../data/seed/granth_audio.json'));
// The starter rows as the app would get them if the owner had approved every one.
const all = G.cleanGranth(server.publicView(seed.map((r) => ({ ...r, permission: 'approved' }))));
const row = (id, place, more) => ({ id, title: id, place, artist: 'A', url: `https://example.org/${encodeURIComponent(id)}`, credit: 'C', kind: 'paath', covers: 'whole', ...more });
const ids = (list) => list.map((x) => x.id);
const at = (src, n) => (src === 'bani' ? { baniId: n } : src === 'N' || src === 'R' ? { granth: src, shabad: n } : { granth: src, ang: n });
const tests = [];
const test = (n, f) => tests.push([n, f]);

test('a place is read as the server reads it, and one bad place leaves the whole row out', () => {
  assert.deepEqual(G.spotsOf(' B:2-3 , bani:13 '), [{ src: 'B', from: 2, to: 3 }, { src: 'bani', from: 13, to: 13 }]);
  for (const bad of ['', null, 5, 'Vaar 5', 'B', 'B:', 'B:3-2', 'G:5', 'X:5', 'toString:1', 'B:2, Vaar 3', 'B:-1']) {
    assert.deepEqual(G.spotsOf(bad), [], String(bad));
    assert.ok(server.parsePlace(bad).error, String(bad));
  }
  for (const r of seed) assert.deepEqual(G.spotsOf(r.place), server.parsePlace(r.place).places, r.id);
});

test('what the server sends: anything odd is left out, and a pending row never passes', () => {
  assert.deepEqual(G.cleanGranth(null), []); assert.deepEqual(G.cleanGranth({ a: 1 }), []);
  const odd = [null, 5, row('noplace', ''), row('http', 'B:1', { url: 'http://example.org/x' }), row('notitle', 'B:1', { title: ' ' }), row('pending', 'B:1', { permission: 'pending' }), row('ok', 'B:1', { kind: 'other', covers: 'maybe', length: 5 })];
  const [ok, ...rest] = G.cleanGranth(odd);
  assert.equal(rest.length, 0);
  assert.deepEqual([ok.id, ok.kind, ok.covers, ok.length], ['ok', 'paath', 'not checked', ''], 'an unknown word is said as not checked, never as whole');
  assert.deepEqual(G.cleanGranth(seed), [], 'the starter rows, all pending, give the app nothing');
});

test('a recording stands on the pages of its place, never by its title', () => {
  const items = G.cleanGranth([row('two', 'B:2-3'), row('Vaar 9', 'B:3'), row('page', 'D:115-126'), row('bani', 'bani:13, D:119-127'), row('n', 'N:30001')]);
  assert.deepEqual(ids(G.granthFor(items, at('B', 2))), ['two']);
  assert.deepEqual(ids(G.granthFor(items, at('B', 3))), ['Vaar 9', 'two'], 'the one that is only this Vaar comes first');
  assert.deepEqual(G.granthFor(items, at('B', 9)), []);
  assert.deepEqual(ids(G.granthFor(items, at('D', 119))), ['page', 'bani']);
  assert.deepEqual(ids(G.granthFor(items, at('bani', 13))), ['bani']);
  assert.deepEqual(ids(G.granthFor(items, { baniId: 13, granth: 'D', ang: 115 })), ['bani'], 'a bani is known by its number, not by a page');
  assert.deepEqual(ids(G.granthFor(items, at('N', 30001))), ['n']);
  // The same number in another granth, and pages that say no number.
  for (const p of [at('S', 2), at('G', 2), at('D', 2), at('R', 30001), { granth: 'N' }, { granth: 'N', ang: 30001 }, { granth: 'B' }, {}]) assert.deepEqual(G.granthFor(items, p), [], JSON.stringify(p));
});
test('a read one comes before a sung one or a lesson, then the owner\'s own order', () => {
  const items = G.cleanGranth([row('sung', 'N:30001', { kind: 'sung' }), row('lesson', 'N:30001', { kind: 'santhya' }), row('b', 'N:30001'), row('a', 'N:30001')]);
  assert.deepEqual(ids(G.granthFor(items, at('N', 30001))), ['b', 'a', 'sung', 'lesson']);
});
test('the list is asked for only where it could have a recording', () => {
  for (const p of [at('B', 0), at('S', 1), at('D', 1), at('N', 30000), at('R', 31020), at('bani', 2)]) assert.ok(G.asksGranth(p), JSON.stringify(p));
  for (const p of [at('G', 1), {}, { granth: 'D' }, { granth: 'N' }]) assert.equal(G.asksGranth(p), false, JSON.stringify(p));
  assert.deepEqual(G.granthFor(all, at('B', 0)), [], 'the two opening lines before Vaar 1 have none');
});
test('a recording of more than this page is said to be that', () => {
  const [two, bani] = G.cleanGranth([row('two', 'B:2-3'), row('bani', 'bani:13, D:119-127')]);
  assert.equal(G.readsMore(two, at('B', 2)), true); assert.equal(G.readsMore(two, at('B', 5)), false);
  assert.equal(G.readsMore(bani, at('bani', 13)), false); assert.equal(G.readsMore(bani, at('D', 120)), true);
});

test('what a row says of itself: sung, a lesson, a part, or not checked', () => {
  const notes = (kind, covers) => G.granthNotes({ kind, covers });
  assert.deepEqual(notes('paath', 'whole'), []);
  assert.deepEqual(notes('sung', 'not checked'), ['sung', 'maybePart']);
  assert.deepEqual(notes('santhya', 'part'), ['santhya', 'partOf']);
  for (const x of all) for (const k of G.granthNotes(x)) for (const l of ['en', 'pa', 'hi']) assert.ok(rat(k, l).trim(), `${k}.${l}`);
});
test('the names that repeat are said in the reader\'s language, any other as the owner wrote it', () => {
  const NAMES = { vaar: 'vaar', vaars: 'vaars', pages: 'pageSpan' };
  const name = (title, l) => G.granthTitle(title, (k, v) => rat(NAMES[k], l, v));
  for (const t of ['Vaar 5', 'Vaar 2 and 3', 'Dasam Bani, pages 115 to 126', 'Zafarnama', 'Vaar 5, sung', 'My Vaar 5']) assert.equal(name(t, 'en'), t);
  assert.equal(name('Vaar 5', 'pa'), 'ਵਾਰ 5'); assert.equal(name('Vaar 2 and 3', 'hi'), 'वार 2 और 3'); assert.equal(name('Zafarnama', 'pa'), 'Zafarnama');
  for (const l of ['pa', 'hi']) { const s = name('Dasam Bani, pages 115 to 126', l); assert.ok(/115/.test(s) && /126/.test(s) && !/[A-Za-z{}]/.test(s), s); }
});

test('Paath audio: one list for each granth, in reading order, and Read opens the first page of the recording', () => {
  const groups = G.granthGroups(all);
  assert.deepEqual(groups.map((g) => g.group), ['B', 'S', 'D', 'N', 'R', 'bani']);
  assert.equal(groups.reduce((n, g) => n + g.items.length, 0), all.length, 'every recording is in one list, once');
  for (const g of groups) {
    const from = g.items.map((x) => x.places[0].from);
    assert.deepEqual(from, [...from].sort((a, b) => a - b), g.group);
    if (g.group !== 'bani') assert.ok(SOURCES[g.group].pa, g.group);
  }
  assert.deepEqual(G.granthGroups([]), []);
  for (const x of all) {
    const { pathname, params } = G.readParams(x), s = x.places[0];
    if (s.src === 'bani') { assert.equal(pathname, '/bani/[id]'); assert.equal(params.id, String(s.from)); continue; }
    assert.equal(pathname, '/granths/read');
    const t = parseTarget(params);
    assert.ok(t && t.src === s.src && t.n === s.from, `${x.id}: the reader knows this page`);
  }
});

// ---------- the starter rows against the app's own lists ----------
test('every starter place is a real one of the app', () => {
  const banis = new Set(JSON.parse(read('../search/banis.json')).banis.map((b) => b.id));
  // The Tankhahnama is read by its number only: BaniDB has it at 31000 to 31018, before the first of the app's sections.
  const known = { N: new Set(SHABAD_RUNS.N.flatMap((r) => r.ids)), R: new Set([...SHABAD_RUNS.R.flatMap((r) => r.ids), ...Array.from({ length: 19 }, (_, i) => 31000 + i)]) };
  for (const x of all) for (const s of x.places) {
    if (s.src === 'bani') { assert.ok(banis.has(s.from) && s.from === s.to, `${x.id}: BaniDB lists bani ${s.from}`); continue; }
    const p = PAGES[s.src];
    if (p) assert.ok(s.from >= p.first && s.to <= p.last, x.id);
    else for (let n = s.from; n <= s.to; n++) assert.ok(known[s.src].has(n), `${x.id}: ${s.src} ${n}`);
  }
  // A place the server would take is one the app can open, for the two that go by page.
  for (const src of ['D', 'B', 'S']) assert.deepEqual(server.SOURCES[src], [PAGES[src].first, PAGES[src].last], src);
});
test('every Vaar 1 to 40, every pauri of the Vaar of Bhai Gurdas Singh Ji and every page of Dasam Bani has one waiting', () => {
  for (const [src, a, b] of [['B', 1, 40], ['S', 1, 28], ['D', 1, 1428]]) for (let n = a; n <= b; n++) assert.ok(G.granthFor(all, at(src, n)).length, `${src} ${n}`);
  assert.equal(new Set(all.filter((x) => G.groupOf(x) === 'B').map((x) => x.artist)).size, 2, 'the Vaaran by two readers');
});
test('a title and its place say the same thing', () => {
  for (const x of all) {
    const v = /^Vaar (\d+)(?: and (\d+))?$/.exec(x.title), d = /^Dasam Bani, pages (\d+) to (\d+)$/.exec(x.title);
    if (v) assert.deepEqual(x.places, [{ src: 'B', from: Number(v[1]), to: Number(v[2] ?? v[1]) }], x.id);
    // Between 156 and 610 BaniDB's page numbers are not the printed ones: there a recording is offered on fewer pages, never on more.
    if (d) assert.ok(x.places.length === 1 && x.places[0].from >= Number(d[1]) && x.places[0].to <= Number(d[2]), x.id);
  }
});

test('the pages use it: a section of Bhai Nand Lal Ji says its number, "none" is said only after an answer, and a page the website cannot show is left out', () => {
  assert.match(read('../../app/granths/read.tsx'), /\{ granth: target\.src, shabad: target\.n \}/);
  assert.match(read('../Reader.tsx'), /placeProp\?\.shabad/);
  assert.match(read('./Recordings.tsx'), /granth\.state === 'ready'/);
  assert.match(read('../../app/paath/index.tsx'), /granth\.state === 'ready' && !granth\.items\.length/);
  assert.match(read('./granthHooks.ts'), /filter\(\(x\) => !isDeadHere\(x\.url\)\)/);
  assert.match(read('../paath/components.tsx'), /openLink\(x\.url, \{ title: x\.title, source: creditLine\(x\) \}\)/, 'the player names the recording and its reciter');
  // The list is long, so it is a request of its own and never part of the first content the app loads.
  assert.match(read('./granthHooks.ts'), /\/api\/granth_audio\?v=/);
  assert.doesNotMatch(read('../data/starter.ts') + read('../content.tsx'), /granth_audio/);
});

let bad = 0;
for (const [n, f] of tests) { try { await f(); console.log('ok  ', n); } catch (e) { bad++; console.log('FAIL', n, '\n', e.message); } }
if (bad) process.exit(1);
