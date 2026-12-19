// Tests for Saved items and Simran in the account (feat_sync_saved_simran): the merge rules in backend/progress.js,
// the switch gating in src/accounts/logic.ts and the copies in src/accounts/mirror.ts.
// Run: npm run test:sync-saved-simran (Node 22.18+)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { afterSync, allowedSections, baseFor, collect, GATED, MIRRORED, oversized, hasProgress, keysFor, NEVER_SYNCED, only, SYNC_KEYS } from './logic.ts';
import { applySaved, applySimran, leaveAccount, ownDays, readSimranCopy, SAVED_KEY, savedCopy, savedEmpty, SIMRAN_KEY, simranCopyFor, simranTotals } from './mirror.ts';
import { SEED_FOLDERS } from '../favourites/logic.ts';
const P = createRequire(import.meta.url)('../../backend/progress.js');

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const sv = (favorites, folders = [], meta = {}) => ({ favorites, folders, meta });
const dev = (at, days) => ({ at, days });
const sm = (devices) => ({ devices });
const m = (r, l, b) => P.merge(r, l, b);

test('the copies have their own keys; the main store (with settings) is still never synced', () => {
  assert.ok(SYNC_KEYS.includes(SAVED_KEY) && SYNC_KEYS.includes(SIMRAN_KEY));
  assert.ok(NEVER_SYNCED.includes('sangat-saathi:v1') && !SYNC_KEYS.includes('sangat-saathi:v1'));
  assert.equal(GATED.saved, 'sync_saved_simran');
  assert.equal(GATED.simran, 'sync_saved_simran');
});

test('switch off: Saved and Simran are not read, not written back and not kept in the base', () => {
  const off = allowedSections(() => false), onS = allowedSections((f) => f === 'sync_saved_simran');
  assert.ok(!off.includes('saved') && !off.includes('simran') && !off.includes('affirm_lists') && off.includes('harmonium'));
  assert.ok(onS.includes('saved') && onS.includes('simran') && !onS.includes('affirm_lists'));
  assert.ok(!keysFor(off).includes(SAVED_KEY) && keysFor(onS).includes(SIMRAN_KEY));
  const raws = { [SAVED_KEY]: JSON.stringify(sv(['bani:2'])), [SIMRAN_KEY]: JSON.stringify(sm({ phoneA: dev(1, { '2026-12-19': 5 }) })) };
  assert.deepEqual(Object.keys(collect(raws, off)), []);
  assert.deepEqual(Object.keys(collect(raws, onS)).sort(), ['saved', 'simran']);
  const server = { saved: sv(['ang:1']), simran: sm({ phoneB: dev(1, { '2026-12-18': 9 }) }), harmonium: { reached: 2 } };
  const r = afterSync(server, raws, {}, off);
  assert.ok(!(SAVED_KEY in r.save) && !(SIMRAN_KEY in r.save), 'nothing written to the copies');
  assert.ok(!('saved' in r.base) && !('simran' in r.base) && r.base.harmonium);
  assert.ok(!hasProgress(raws, off) && hasProgress(raws, onS));
  assert.deepEqual(Object.keys(only({ saved: {}, learn: {} }, ['learn'])), ['learn']);
});

test('affirmation lists are no longer written over the phone while feat_affirm_edit is off (they used to be)', () => {
  const AK = 'sangat-saathi:affirmations:v1';
  const r = afterSync({ affirm_lists: { lists: [{ id: 'a', name: 'Mine', items: [{ id: 'i', text: 'x' }], at: 1 }], gone: {} } }, { [AK]: JSON.stringify({ voice: 'own' }) }, {}, allowedSections(() => false));
  assert.ok(!(AK in r.save));
});

test('saved: first sync joins both phones, nothing lost', () => {
  const r = m({ saved: sv(['bani:2', 'ang:5']) }, { saved: sv(['ang:5', 'track:9']) }, {}).saved;
  assert.deepEqual([...r.favorites].sort(), ['ang:5', 'bani:2', 'track:9']);
});

test('saved: an item taken off on this phone since the last sync goes; one added on the other phone stays', () => {
  const base = { saved: sv(['bani:2', 'ang:5']) };
  const server = { saved: sv(['bani:2', 'ang:5', 'sakhi:3']) }; // the other phone added sakhi:3
  const phone = { saved: sv(['ang:5']) }; // this phone took bani:2 off
  assert.deepEqual([...m(server, phone, base).saved.favorites].sort(), ['ang:5', 'sakhi:3']);
  // the same result whichever copy is called the server
  assert.deepEqual([...m(phone, server, base).saved.favorites].sort(), ['ang:5', 'sakhi:3']);
});

test('saved: folders merge by id, keep only saved keys, and a rename on this phone wins', () => {
  const f = (id, name, keys) => ({ id, name, keys });
  const base = { saved: sv(['a:1', 'a:2'], [f('f-nitnem', 'Nitnem', ['a:1']), f('x', 'Old', [])]) };
  const server = { saved: sv(['a:1', 'a:2', 'a:3'], [f('f-nitnem', 'Nitnem', ['a:1', 'a:3']), f('x', 'Old', ['a:2']), f('y', 'New there', [])]) };
  const phone = { saved: sv(['a:1', 'a:2'], [f('f-nitnem', 'Daily', ['a:1']), f('x', 'Old', [])], { 'a:2': { title: 'A track' } }) };
  const r = m(server, phone, base).saved;
  const byId = Object.fromEntries(r.folders.map((x) => [x.id, x]));
  assert.equal(byId['f-nitnem'].name, 'Daily');
  assert.deepEqual([...byId['f-nitnem'].keys].sort(), ['a:1', 'a:3']);
  assert.deepEqual(byId.x.keys, ['a:2']);
  assert.ok(byId.y, 'a folder made on the other phone arrives');
  assert.deepEqual(r.meta, { 'a:2': { title: 'A track' } });
  // a folder deleted on this phone since the base goes
  const r2 = m(server, { saved: sv(['a:1', 'a:2'], [f('f-nitnem', 'Nitnem', ['a:1'])]) }, base).saved;
  assert.ok(!r2.folders.some((x) => x.id === 'x'));
});

test('saved: bad shapes are dropped, titles only, never more than the limits', () => {
  const r = P.clean({ saved: { favorites: ['ok:1', 5, '', 'x'.repeat(300), '__proto__'], folders: [{ id: 'a', name: '' }, { id: 'b', name: 'B', keys: ['ok:1'] }, 'no'], meta: { 'ok:1': { title: 'T', text: 'gurbani' }, bad: { title: '' } } } }).saved;
  assert.deepEqual(r.favorites, ['ok:1']);
  assert.deepEqual(r.folders, [{ id: 'b', name: 'B', keys: ['ok:1'] }]);
  assert.deepEqual(r.meta, { 'ok:1': { title: 'T' } });
});

test('simran: each phone keeps its own counts, and the day shows the sum over phones', () => {
  const server = { simran: sm({ phoneB: dev(5, { '2026-12-19': 30, '2026-12-18': 50 }) }) };
  const phone = { simran: sm({ phoneA: dev(7, { '2026-12-19': 11 }) }) };
  const r = m(server, phone, {}).simran;
  assert.deepEqual(Object.keys(r.devices).sort(), ['phoneA', 'phoneB']);
  assert.deepEqual(simranTotals(r), { '2026-12-19': 41, '2026-12-18': 50 });
});

test('simran: the same copy sent twice (an answer lost on a bad connection) never counts twice', () => {
  const phone = { simran: sm({ phoneA: dev(7, { '2026-12-19': 11 }) }) };
  const once = m({}, phone, {});
  const twice = m(once, phone, {});
  assert.deepEqual(simranTotals(twice.simran), { '2026-12-19': 11 });
  // signing out and in again on the same phone: still its one entry
  assert.deepEqual(simranTotals(m(twice, phone, {}).simran), { '2026-12-19': 11 });
});

test('simran: an older copy of a phone never wins over a newer one, and a phone never changes another phone', () => {
  const server = { simran: sm({ phoneA: dev(9, { '2026-12-19': 20 }), phoneB: dev(4, { '2026-12-19': 3 }) }) };
  const staleA = { simran: sm({ phoneA: dev(7, { '2026-12-19': 11 }), phoneB: dev(2, { '2026-12-19': 1 }) }) };
  assert.deepEqual(m(server, staleA, {}).simran.devices, server.simran.devices);
});

test('simran: Reset today on one phone takes the day to 0 (its own count goes below 0); counts after that add again', () => {
  const st = { favorites: [], favFolders: [], favMeta: {}, favSeeded: true, simran: { '2026-12-19': 0 }, simranGoals: {}, simranOthers: { '2026-12-19': 30 } };
  assert.deepEqual(ownDays(st), { '2026-12-19': -30 });
  const prev = { device: 'phoneAphoneA', devices: { phoneAphoneA: dev(5, { '2026-12-19': 11 }), phoneBphoneB: dev(4, { '2026-12-19': 30 }) } };
  const copy = simranCopyFor(st, prev, () => 'x', 100);
  assert.deepEqual(copy.devices.phoneAphoneA, dev(100, { '2026-12-19': -30 }));
  assert.equal(simranTotals(copy)['2026-12-19'], undefined, 'shown as 0');
  // the other phone counts 8 more afterwards
  const later = m({ simran: { ...copy, devices: { ...copy.devices, phoneBphoneB: dev(200, { '2026-12-19': 38 }) } } }, { simran: copy }, {}).simran;
  assert.deepEqual(simranTotals(later), { '2026-12-19': 8 });
});

test('simran: bad shapes are dropped, goals stay on each phone, and the number of phones is limited', () => {
  const many = Object.fromEntries(Array.from({ length: 30 }, (_, i) => ['p' + i, dev(i + 1, { '2026-12-19': 1 })]));
  const r = P.clean({ simran: { devices: { ...many, bad: 'x', ok: { at: -5, days: { 'not a day': 3, '2026-12-01': 2.4 } } }, goals: { '2026-12-19': 0, '2026-12-18': 108 } } }).simran;
  assert.equal(Object.keys(r.devices).length, 20);
  assert.ok(r.devices.p29 && !r.devices.p0, 'the newest phones are kept');
  assert.ok(!('goals' in r), 'a day\'s goal is never sent');
});

test('a phone that does not send the section (switch off there) leaves the account\'s copy as it is', () => {
  const server = { saved: sv(['a:1']), simran: sm({ phoneB: dev(3, { '2026-12-19': 7 }) }) };
  const r = m(server, {}, {});
  assert.deepEqual(r.saved.favorites, ['a:1']);
  assert.deepEqual(simranTotals(r.simran), { '2026-12-19': 7 });
});

test('signing in again: the same account goes on from its base; another account starts without one', () => {
  const raw = JSON.stringify({ saved: sv(['a:1']), harmonium: { reached: 2 } });
  const secs = allowedSections(() => true);
  assert.deepEqual(baseFor(raw, 'acc1', 'acc1', secs).saved.favorites, ['a:1']);
  assert.deepEqual(baseFor(raw, 'acc1', 'acc2', secs), {});
  assert.ok(baseFor(raw, null, 'acc2', secs).harmonium, 'a base kept before its account was recorded is this session\'s (signing out used to remove it)');
  assert.deepEqual(baseFor(raw, '', 'acc2', secs), {}, 'a base from a session without an account id is not used for an account');
  assert.ok(baseFor(raw, null, '', secs).harmonium, 'an older session without an account id goes on as before');
  assert.ok(!('saved' in baseFor(raw, 'acc1', 'acc1', allowedSections(() => false))));
  // an item taken off on another phone while this one was signed out stays off when it signs in again
  const base = baseFor(raw, 'acc1', 'acc1', secs);
  assert.deepEqual(m({ saved: sv([]) }, { saved: sv(['a:1']) }, base).saved.favorites, []);
  // a removal whose answer was lost: sent again with the older base, it still stays removed
  assert.deepEqual(m({ saved: sv(['a:1', 'b:1']) }, { saved: sv(['b:1']) }, { saved: sv(['a:1', 'b:1']) }).saved.favorites, ['b:1']);
  assert.deepEqual(m({ saved: sv(['b:1']) }, { saved: sv(['b:1']) }, { saved: sv(['a:1', 'b:1']) }).saved.favorites, ['b:1']);
});

test('saved: order stays as the account had it, with this phone\'s new items after; folders of the same name become one', () => {
  const r = m({ saved: sv(['x:1', 'x:2']) }, { saved: sv(['y:9', 'x:1']) }, {}).saved;
  assert.deepEqual(r.favorites, ['x:1', 'x:2', 'y:9']);
  const f = (id, name, keys) => ({ id, name, keys });
  const two = m({ saved: sv(['a:1', 'a:2'], [f('f-1', 'Japji', ['a:1'])]) }, { saved: sv(['a:1', 'a:2'], [f('f-2', 'japji', ['a:2'])]) }, {}).saved;
  assert.deepEqual(two.folders, [f('f-1', 'Japji', ['a:1', 'a:2'])]);
});

test('size: a very long Saved list or Simran history is left out on its own, so learning progress still saves', () => {
  const huge = { saved: sv(Array.from({ length: 5000 }, (_, i) => 'track:' + 'z'.repeat(200) + i)), harmonium: { reached: 2 } };
  const c = P.clean(huge);
  assert.deepEqual(oversized(c), ['saved']);
  assert.deepEqual(oversized({ saved: sv(['a:1']), harmonium: { reached: 2 } }), []);
  assert.ok(P.SECTION_MAX_BYTES.saved + P.MAX_BYTES < 4_000_000, 'a sync still fits the server\'s request limit');
  assert.deepEqual(MIRRORED.saved, 'saved-simran');
});

test('a section the server did not take is neither written to the phone nor kept in the base', () => {
  const used = allowedSections(() => true).filter((s) => s !== 'saved' && s !== 'simran');
  const raws = { [SAVED_KEY]: JSON.stringify(sv(['a:1', 'c:3'])) };
  const r = afterSync({ saved: sv(['a:1']) }, raws, { saved: sv(['a:1', 'c:3']) }, used);
  assert.ok(!(SAVED_KEY in r.save) && !('saved' in r.base), 'c:3, saved only on this phone, is not lost');
});

test('leaving an account: the other phones\' Simran counts come off; this phone\'s own counts stay', () => {
  const st = { favorites: ['a:1'], favFolders: [], favMeta: {}, favSeeded: true, simran: { '2026-12-19': 50, '2026-12-18': 0 }, simranOthers: { '2026-12-19': 30, '2026-12-18': 10 } };
  const prev = { device: 'phoneAphoneA', devices: { phoneAphoneA: dev(5, { '2026-12-19': 20, '2026-12-18': -10 }), phoneBphoneB: dev(4, { '2026-12-19': 30, '2026-12-18': 10 }) } };
  const { slice, copy } = leaveAccount(st, prev);
  assert.deepEqual(slice, { simran: { '2026-12-19': 20 }, simranOthers: {} });
  assert.deepEqual(Object.keys(copy.devices), ['phoneAphoneA'], 'nothing of the other phones goes to the next account');
  assert.deepEqual(leaveAccount(st, null).copy, null);
});

const state = (o = {}) => ({ favorites: [], favFolders: SEED_FOLDERS.map((f) => ({ ...f, keys: [] })), favMeta: {}, favSeeded: true, simran: {}, simranGoals: {}, simranOthers: {}, ...o });

test('copies: an untouched phone has nothing to send', () => {
  assert.ok(savedEmpty(savedCopy(state())));
  assert.equal(simranCopyFor(state(), null, () => 'id'), null);
  assert.ok(!savedEmpty(savedCopy(state({ favorites: ['bani:2'] }))));
  const c = simranCopyFor(state({ simran: { '2026-12-19': 3 }, simranGoals: { '2026-12-19': 108 } }), null, () => 'newphone01', 50);
  assert.deepEqual(c, { device: 'newphone01', devices: { newphone01: dev(50, { '2026-12-19': 3 }) } });
  // nothing changed: the same `at`, so this phone's entry is not called newer
  assert.equal(simranCopyFor(state({ simran: { '2026-12-19': 3 } }), c, () => 'other', 999).devices.newphone01.at, 50);
  assert.equal(readSimranCopy(JSON.parse(JSON.stringify({ v: 1, ...c }))).device, 'newphone01');
  assert.equal(readSimranCopy({ device: 'x', devices: {} }), null, 'a copy with a bad id is not used');
});

test('first sync of a phone that already has counts: they are this phone\'s own, added to the other phones\' counts', () => {
  const st = state({ simran: { '2026-12-18': 100 } });
  const mine = simranCopyFor(st, null, () => 'phoneAphoneA', 10);
  const merged = m({ simran: sm({ phoneBphoneB: dev(5, { '2026-12-18': 20 }) }) }, { simran: mine }, {}).simran;
  const r = applySimran(st, merged, 'phoneAphoneA');
  assert.deepEqual(r.simran, { '2026-12-18': 120 });
  assert.deepEqual(r.simranOthers, { '2026-12-18': 20 });
  assert.deepEqual(ownDays(r), { '2026-12-18': 100 }, 'own count unchanged');
});

test('apply: the account\'s copy goes in, and taps made while it was on its way are kept', () => {
  const now = state({ simran: { '2026-12-19': 13 }, simranOthers: { '2026-12-19': 0 } }); // 13 own, 3 of them after the copy was sent
  const merged = sm({ phoneAphoneA: dev(5, { '2026-12-19': 10 }), phoneBphoneB: dev(6, { '2026-12-19': 15 }) });
  const r = applySimran(now, merged, 'phoneAphoneA');
  assert.deepEqual(r.simran, { '2026-12-19': 28 });
  assert.deepEqual(r.simranOthers, { '2026-12-19': 15 });
  // applied again (the same answer twice): nothing changes
  assert.deepEqual(applySimran({ ...now, ...r }, merged, 'phoneAphoneA').simran, { '2026-12-19': 28 });
  const sNow = state({ favorites: ['a:1', 'a:9'] }); // a:9 saved while the answer was on its way
  const rs = applySaved(sNow, sv(['a:1', 'a:5'], SEED_FOLDERS.map((f) => ({ ...f, keys: [] }))), savedCopy(state({ favorites: ['a:1'] })));
  assert.deepEqual([...rs.favorites].sort(), ['a:1', 'a:5', 'a:9']);
  assert.ok(rs.favSeeded && rs.favFolders.length >= 2, 'example folders stay');
});

test('Download my data and the server keep only counts per phone id, never anything about the phone', () => {
  const r = P.clean({ simran: { device: 'phoneAphoneA', model: 'Pixel', devices: { phoneAphoneA: { at: 1, days: { '2026-12-19': 2 }, name: 'x' } } } }).simran;
  assert.deepEqual(r, { devices: { phoneAphoneA: { at: 1, days: { '2026-12-19': 2 } } } });
});

test('the server takes Saved and Simran only while feat_sync_saved_simran is on', () => {
  const src = readFileSync(new URL('../../backend/accounts.js', import.meta.url), 'utf8');
  assert.ok(/feat_sync_saved_simran !== 'on'/.test(src) && /skipped/.test(src)); // the behaviour itself: backend/accounts.test.js
  const cfg = readFileSync(new URL('../content.tsx', import.meta.url), 'utf8');
  assert.ok(/feat_sync_saved_simran: 'off'/.test(cfg), 'off by default in the app');
});

console.log(`\n${n} passed`);
