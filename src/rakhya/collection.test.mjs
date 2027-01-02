// Sankat Mochan Shabad: node src/rakhya/collection.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import * as C from './collection.ts';
import { parseLine, withAids } from '../pothi/logic.ts';
import { haveOf } from '../reading/choice.ts';
const raw = JSON.parse(readFileSync(new URL('../data/sankat_mochan.json', import.meta.url), 'utf8'));
const c = C.collection(raw);

test('every collection is complete', () => {
  const n = (s) => c.rows.filter((r) => C.setOf(r.id) === s).length;
  assert.deepEqual([n('j'), n('g'), n('m'), n('d'), n('r'), n('p')], [41, 201, 105, 34, 6, 3]);
  // The buttons of the Rakhiya page open r1 to r6, in the order of its own list.
  const page = [...readFileSync(new URL('./logic.ts', import.meta.url), 'utf8').matchAll(/\{ id: (\d+), ang: (\d+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
  assert.deepEqual(page, [1, 2, 3, 4, 5, 6].map((i) => [c.byId.get(`r${i}`).s, c.byId.get(`r${i}`).ang]));
  assert.equal(c.byId.size, c.rows.length, 'no number twice');
  for (let i = 1; i <= 201; i++) assert.ok(c.byId.has(`g${i}`), `Gur Shabad Sidhi ${i}`);
});
test('every shabad: a need in three languages, a real Ang, and its own part of that Ang', () => {
  const own = new Map();
  for (const r of c.rows) {
    const need = c.needs[r.n];
    assert.ok(need && need.en && /[\u0A00-\u0A7F]/.test(need.pa) && /[\u0900-\u097F]/.test(need.hi), r.id);
    assert.ok(C.CATS.some((x) => x.id === need.cat), `${r.id}: ${need.cat}`);
    assert.ok(/[\u0A00-\u0A7F]/.test(r.line) && r.line.includes('॥'), r.id);
    // Its own recording of the paath. The same words, the same recording; other words, another.
    assert.ok(r.ang >= 1 && r.ang <= 1430 && /^[pjgmdr]\d{1,3}-[0-9a-f]{8}\.mp3$/.test(r.a[0]) && r.a[1] >= 3 && r.a[1] <= 400, `${r.id}: ${r.a}`);
    const words = `${C.setOf(r.id) === 'd' ? 'd' : ''}${r.s}:${r.v0 || ''}:${r.v1 || ''}`; // Dukh Bhanjani Sahib has a reader of its own
    if (C.setOf(r.id) !== 'd') assert.equal(own.get(words) ?? r.a[0], r.a[0], r.id);
    own.set(words, r.a[0]);
  }
  assert.ok(new Set(own.values()).size >= new Set([...own.keys()].map((k) => k.replace('d', ''))).size, 'no recording for two different readings');
  assert.equal(C.paathUrl('https://x.org', { a: ['r4-0123abcd.mp3', 27] }), 'https://x.org/api/rakhya/paath/r4-0123abcd.mp3');
  assert.equal(C.paathUrl('', { a: ['r4-0123abcd.mp3', 27] }), '');
});
test('the kirtan of one line: Prabh Kai Simran, 108 times in each', () => {
  const k = c.rows.filter((r) => r.k);
  assert.deepEqual(k.map((r) => r.id), ['p1', 'p2', 'p3']);
  for (const r of k) { assert.match(r.k[0], new RegExp(`^${r.id}k-[0-9a-f]{8}\\.mp3$`)); assert.equal(r.k[2], 108); const one = r.k[1] / 108; assert.ok(one > 5 && one < 12, `${r.id}: ${one}`); }
  assert.equal(C.lineKirtanUrl('https://x.org', k[0]), `https://x.org/api/rakhya/paath/${k[0].k[0]}`); assert.equal(C.lineKirtanUrl('https://x.org', {}), ''); assert.equal(C.lineKirtanUrl('', k[0]), '');
});
test('a count of any length is kept', () => {
  const p = C.cleanPractice(JSON.stringify({ goals: { p1: 125000, g1: 99999999 }, counts: { p1: { '2026-12-29': 240000 } } }));
  assert.deepEqual([p.goals, p.counts.p1['2026-12-29']], [{ p1: 125000, g1: 99999999 }, 240000]);
});
test('no need promises power over another person, harm to anyone, or a cure without a doctor', () => {
  for (const n of c.needs) assert.doesNotMatch(n.en, /control (a|the|your|some)|obey|enemy dies|destroy|punish|no medicine|without medicine|cure/i, n.en);
});
test('how often', () => {
  assert.equal(C.sitting({ x: 108, d: 40 }), 108);
  assert.equal(C.sitting({ T: 10000, d: 40 }), 250);
  assert.equal(C.sitting({ M: 5, d: 40 }), 540);
  assert.equal(C.dayGoal({ x: 5, y: 3 }), 15);
  assert.equal(C.sitting({ k: 1 }), 1);
  for (const r of c.rows) { const n = C.sitting(r.v); assert.ok(n >= 1 && n <= C.MAX_GOAL, `${r.id}: ${n}`); if (r.v) assert.ok(C.wayLines(r.v).length, r.id); }
});
test('the reminder begins at the time the reading says, on its days', () => {
  assert.deepEqual(C.firstReminder({ t: 'amrit' }), { enabled: false, hour: 4, minute: 0, days: C.ALL_DAYS });
  assert.deepEqual(C.firstReminder({ e: 2 }).days, [2]);
});
test('counting: add, undo, the day of the reading', () => {
  let p = C.addCount(C.EMPTY, 'g1', 1, '2026-12-28'); p = C.addCount(p, 'g1', 5, '2026-12-29');
  assert.equal(C.dayNumber(p, 'g1', '2026-12-29'), 2); assert.equal(C.dayNumber(p, 'g1', '2026-12-30'), 3);
  p = C.addCount(p, 'g1', -9, '2026-12-29'); assert.deepEqual(p.counts.g1, { '2026-12-28': 1 });
  assert.deepEqual(C.addCount(p, 'g1', -1, '2026-12-28').counts, {});
});
test('anything can be in the phone’s storage: what does not fit is dropped', () => {
  assert.deepEqual(C.cleanPractice('nonsense'), C.EMPTY); assert.deepEqual(C.cleanPractice(null), C.EMPTY);
  const p = C.cleanPractice(JSON.stringify({ counts: { g1: { '2026-12-29': 3, x: 2 }, '../a': {} }, saved: ['g1', 'g1', 5], goals: { g1: 0, m2: 11 }, remind: { g1: { enabled: true, hour: 4, minute: 0, days: [1, 9] }, g2: { hour: 99 } }, marks: { '12:g1': [10, 5], '12:g2': [5, 10] } }));
  assert.deepEqual(p, { counts: { g1: { '2026-12-29': 3 } }, saved: ['g1'], goals: { m2: 11 }, remind: { g1: { enabled: true, hour: 4, minute: 0, days: [1] } }, paathSpeed: 0, songSpeed: 1, ways: [] });
  assert.deepEqual([C.paathSpeed(p, {}), C.paathSpeed(p, { b: 1 }), C.paathSpeed({ ...p, paathSpeed: 2 }, { b: 1 })], [1.5, 1, 2]);
});
test('search finds by need, first line and Ang', () => {
  assert.ok(C.search(c, 'business').length >= 5); assert.ok(C.search(c, 'ਵਪਾਰ').length >= 3); assert.ok(C.search(c, 'व्यापार').length >= 3);
  assert.ok(C.search(c, 'ਤਾਤੀ ਵਾਉ').some((r) => r.s === 3085)); assert.ok(C.search(c, '819').every((r) => r.ang === 819));
  for (const w of ['loan', 'debt', 'exam', 'sleep', 'ਪੈਸਾ', 'ਕਰਜ਼ਾ', 'ਕਰਜ਼', 'ਬਿਮਾਰੀ', 'पैसा', 'कर्ज', 'शादी', 'केस']) assert.ok(C.search(c, w).length, `everyday word: ${w}`);
  assert.deepEqual(C.search(c, '  '), []);
});
test('the number box: digits of any keyboard, nine at most, never letters', () => {
  assert.deepEqual(['108', '੧੦੮', '१०८', '1,25,000', 'abc', '', '12345678901'].map(C.typedCount), ['108', '108', '108', '125000', '', '', '123456789']);
});
test('the English and Hindi letters of a line are found by the letters chooser', () => {
  const l = parseLine({ verseId: 1, shabadId: 1, verse: { unicode: 'ਸਤਿ' }, transliteration: { en: 'sat', hi: 'सति' }, translation: { en: { bdb: 'True' } } });
  const h = haveOf([withAids(l)]); assert.ok(h.roman && h.devanagari && h.en, JSON.stringify(h));
  assert.match(readFileSync(new URL('../../app/rakhya/rakhiya.tsx', import.meta.url), 'utf8'), /lines\.map\(withAids\)/);
});
test('search: the Ang in any language and its figures, a tile and a collection by name', () => {
  const at = (q, say) => C.search(c, q, say).map((r) => r.id);
  for (const q of ['Ang 819', '੮੧੯', 'ਅੰਗ ੮੧੯', '८१९', 'अंग 819', 'अंग ८१९']) assert.deepEqual(at(q), at('819'), q);
  assert.equal(at('gur shabad sidhi').length, 201); assert.ok(at('japji').length >= 41); assert.ok(at('dukh bhanjani').length >= 34); assert.deepEqual(at('rakhiya de shabad'), ['r1', 'r2', 'r3', 'r4', 'r5', 'r6']);
  const say = (en) => ({ 'Farming and rain': 'खेती और वर्षा', 'Gur Shabad Sidhi': 'गुर शबद सिद्धि' })[en] || en;
  assert.deepEqual(at('खेती और वर्षा', say), at('farming and rain')); assert.equal(at('गुर शबद सिद्धि', say).length, 201);
});
test('the part of a longer shabad: a first and a last line, in that order', () => {
  for (const r of c.rows) if (r.v0 !== undefined || r.v1 !== undefined) assert.ok(r.v0 > 0 && r.v1 >= r.v0, `${r.id}: ${r.v0} to ${r.v1}`);
});
test('my paath: the latest day first, and of today the one counted last', () => {
  let p = C.addCount(C.EMPTY, 'g9', 1, '2026-12-28');
  for (const id of ['g1', 'g2', 'g3', 'g4', 'g5', 'g6']) p = C.addCount(p, id, 1, '2026-12-29');
  assert.deepEqual(C.begun(p), ['g6', 'g5', 'g4', 'g3', 'g2', 'g1', 'g9']);
  assert.equal(C.begun(C.addCount(p, 'g2', 1, '2026-12-29'))[0], 'g2');
  assert.deepEqual(C.begun(C.cleanPractice(JSON.stringify(p))), C.begun(p));
});
test('every collection has its name in Punjabi and Hindi', () => {
  const words = readFileSync(new URL('../chrome/pageStrings.ts', import.meta.url), 'utf8');
  for (const s of C.SETS) for (const w of [s.name, s.detail]) assert.ok(words.includes(`'${w}': { pa: '`), w);
});
test('Rakhiya de Shabad: a closed shabad shows the line it is known by', () => {
  const page = readFileSync(new URL('../../app/rakhya/rakhiya.tsx', import.meta.url), 'utf8');
  assert.ok(page.includes('first = joinClosingMarks(C.byId.get(`r${i + 1}`)?.line'));
  for (let i = 1; i <= 6; i++) assert.doesNotMatch(c.byId.get(`r${i}`).line, /ਮਹਲਾ|ਸਲੋਕ|ਮਃ/);
});
// The owner, 2 Jan 2027: the same shabad stood in the lists two, three and four times.
const sameRows = (a, b) => assert.deepEqual(a.map((r) => r.id).sort(), b.map((r) => r.id).sort());
test('each passage once in the list of every need, in search and in the whole collection; no benefit and no way lost', () => {
  assert.deepEqual([c.rows.length, c.byPassage.size, [...c.byPassage.values()].filter((x) => x.length > 1).length], [390, 337, 45]);
  const lists = [c.rows, ...C.CATS.map((x) => C.rowsOfNeed(c, x.id)), ...['fever', 'money', 'loan', 'child', 'ਬਿਮਾਰੀ', 'डर', '819', 'gur shabad sidhi', 'sankat mochan', 'protection', 'rakhiya de shabad'].map((q) => C.search(c, q))];
  for (const rows of lists) {
    const list = C.once(c, rows);
    assert.ok(rows.length && list.length <= rows.length);
    assert.equal(new Set(list.map((x) => `${x.fit[0].s}:${x.fit[0].v0 || 0}:${x.fit[0].v1 || 0}`)).size, list.length, 'a passage twice');
    sameRows(list.flatMap((x) => x.fit), rows); // every row is in its passage: nothing lost, nothing doubled
    for (const x of list) {
      assert.ok(x.all.every((r) => r.s === x.fit[0].s && r.v0 === x.fit[0].v0 && r.v1 === x.fit[0].v1 && r.line === x.fit[0].line && r.ang === x.fit[0].ang));
      const told = new Set(x.fit.map((r) => r.n)); // what the row names, and how many more it says there are
      assert.equal(x.more, new Set(x.all.map((r) => r.n).filter((n) => !told.has(n))).size);
    }
  }
  sameRows(C.CATS.flatMap((x) => C.rowsOfNeed(c, x.id)), c.rows);
  // Another part of the same shabad is another passage, never joined.
  for (const r of c.rows) for (const x of C.waysOf(c, r.id)) assert.deepEqual([x.s, x.v0, x.v1], [r.s, r.v0, r.v1]);
});
test('the number on a tile is the number of rows its page shows', () => {
  const home = readFileSync(new URL('../../app/rakhya/index.tsx', import.meta.url), 'utf8'), list = readFileSync(new URL('../../app/rakhya/list.tsx', import.meta.url), 'utf8');
  assert.ok(home.includes('once(C, rowsOfNeed(C, c.id)).length') && list.includes('once(C, rowsOfNeed(C, cat.id))') && list.includes('{ n: rows.length + passages.length }'));
  assert.ok(home.includes('once(C, search(C, q, ct))') && home.includes('once(C, useSavedShabads())') && home.includes('once(C, begun(p)'));
  const n = Object.fromEntries(C.CATS.map((x) => [x.id, C.once(c, C.rowsOfNeed(c, x.id)).length]));
  assert.deepEqual(n, { work: 31, money: 30, health: 68, home: 31, children: 30, protection: 42, mind: 22, court: 14, wishes: 26, meeting: 29, spirit: 34, travel: 3, farm: 8 });
});
test('the page of a shabad has every way of every book, each need once, whichever old number opens it', () => {
  for (const r of c.rows) {
    const ways = C.waysOf(c, r.id);
    assert.ok(ways.includes(r), r.id);
    sameRows(ways, c.rows.filter((x) => x.s === r.s && x.v0 === r.v0 && x.v1 === r.v1));
    assert.deepEqual(ways, C.waysOf(c, ways[0].id));
    const needs = C.byNeed(ways);
    assert.equal(new Set(needs.map((x) => c.needs[x.n].en)).size, needs.length, r.id);
    sameRows(needs.flatMap((x) => x.ways), ways);
  }
  assert.deepEqual(C.waysOf(c, 'g87').map((r) => r.id), ['g87', 'm49', 'd20', 'r4'].sort((a, b) => c.rows.findIndex((r) => r.id === a) - c.rows.findIndex((r) => r.id === b)));
  const two = C.byNeed(C.waysOf(c, 'g186'));
  assert.deepEqual(two.map((x) => x.ways.map((r) => r.id).sort()).sort((a, b) => b.length - a.length), [['g102', 'g186'], ['m47']], 'one need, two ways');
  assert.deepEqual(['g102', 'g186'].map((id) => C.dayGoal(c.byId.get(id).v)), [524, 500]);
  assert.deepEqual(C.waysOf(c, 'x9'), []);
});
test('inside one book only two passages stand twice, and its own page keeps both numbers', () => {
  const twice = [...c.byPassage.values()].flatMap((x) => Object.values(Object.groupBy(x, (r) => C.setOf(r.id)))).filter((x) => x.length > 1).map((x) => x.map((r) => r.id));
  assert.deepEqual(twice.sort(), [['g102', 'g186'], ['g83', 'g190']]);
  assert.match(readFileSync(new URL('../../app/rakhya/list.tsx', import.meta.url), 'utf8'), /C\.rows\.filter\(\(r\) => setOf\(r\.id\) === of\.id\)/);
});
test('counts, goals and reminders of every old number stay, each with its own way, and a list opens the way the person does', () => {
  const before = { counts: { g87: { '2026-12-30': 11 }, m49: { '2026-12-31': 101 }, r4: { '2026-12-01': 3 } }, goals: { m49: 51 }, remind: { g87: { enabled: true, hour: 4, minute: 0, days: [1] }, m49: { enabled: true, hour: 6, minute: 0, days: C.ALL_DAYS } } };
  const p = C.cleanPractice(JSON.stringify(before));
  assert.deepEqual([p.counts, p.goals, p.remind, p.ways], [before.counts, before.goals, before.remind, []]);
  const mine = C.once(c, C.begun(p).map((id) => c.byId.get(id)));
  assert.equal(mine.length, 1); assert.deepEqual(mine[0].fit.map((r) => r.id), ['m49', 'g87', 'r4']);
  const [inNeed] = C.once(c, C.rowsOfNeed(c, 'health')).filter((x) => x.key === C.passageOf(c.byId.get('g87')));
  const open = (q, need) => C.wayToOpen(q, C.once(c, C.rowsOfNeed(c, need)).find((x) => x.key === inNeed.key));
  assert.equal(open(C.EMPTY, 'health'), 'd20'); assert.equal(open(C.EMPTY, 'protection'), 'g87'); assert.equal(open(p, 'protection'), 'm49', 'the one counted last');
  assert.equal(open(p, 'health'), 'd20', 'what was pressed under Illness opens as Illness, whatever is counted for another need'); assert.equal(C.wayToOpen(p, mine[0]), 'm49');
  const q = C.pickWay(c, C.pickWay(c, p, 'g87'), 'r4');
  assert.deepEqual(q.ways, ['r4'], 'one choice for each shabad'); assert.deepEqual([open(q, 'protection'), open(q, 'health'), C.wayToOpen(q, mine[0])], ['r4', 'd20', 'r4']);
  for (const x of C.CATS) for (const y of C.once(c, C.rowsOfNeed(c, x.id))) assert.ok(y.fit.some((r) => r.id === C.wayToOpen(q, y)));
  assert.deepEqual([q.counts, q.goals, q.remind], [p.counts, p.goals, p.remind]);
  assert.equal(C.pickWay(c, q, 'r4'), q); assert.equal(C.pickWay(c, q, 'p1'), q, 'one way: nothing to choose');
  assert.deepEqual(C.cleanPractice(JSON.stringify({ ...q, ways: ['r4', 'r4', 7, '../x'] })).ways, ['r4']);
});
test('the page: count, goal, reminder and repeat go by the way that is chosen', () => {
  const page = readFileSync(new URL('../../app/rakhya/shabad.tsx', import.meta.url), 'utf8');
  for (const x of ['byNeed(ways).map(', 'onPress={() => choose(x.id)}', 'router.setParams({ id: way })', 'if (isWay(rounds?.tag)) stop();', 'newRounds(id, parts, total, v)', 'setShabadReminder(id, next']) assert.ok(page.includes(x), x);
  assert.match(readFileSync(new URL('../notifications.ts', import.meta.url), 'utf8'), /\^\[pjgmdr\]/, 'a reminder of Prabh Kai Simran opens it too');
});
test('Play is near: the other ways stand behind one line that says how many there are and what for', () => {
  const page = readFileSync(new URL('../../app/rakhya/shabad.tsx', import.meta.url), 'utf8');
  for (const x of ['aria-expanded={waysOpen}', 'ct(TEXT.otherWays, { n: others.length })', '[...waysTell, ...waysKept].map(', 'others.length && waysOpen ? (', 'setTyped(null); setWaysOpen(false);']) assert.ok(page.includes(x), x);
});
test('the search page: what is found beyond the first rows is reached with Show more', () => {
  const page = readFileSync(new URL('../../app/rakhya/index.tsx', import.meta.url), 'utf8');
  assert.ok(page.includes('found.slice(0, upTo)') && page.includes('found.length > upTo ? <Button') && page.includes('setUpTo(upTo + STEP)'));
});
