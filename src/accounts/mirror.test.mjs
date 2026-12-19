// Tests for Saved items and Simran in the account (feat_sync_saved_simran): the merge rules in backend/progress.js,
// the switch gating in src/accounts/logic.ts and the copies in src/accounts/mirror.ts.
// Run: npm run test:sync-saved-simran (Node 22.18+)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { afterSync, allowedSections, baseFor, collect, GATED, MIRRORED, oversized, utf8Bytes, hasProgress, keysFor, NEVER_SYNCED, only, SYNC_KEYS } from './logic.ts';
import { applySaved, applySimran, leaveAccount, newInstallation, readSimranCopy, SAVED_KEY, savedCopy, savedEmpty, SIMRAN_KEY, simranCopyFor, simranTotals } from './mirror.ts';
import { SEED_FOLDERS } from '../favourites/logic.ts';
const P = createRequire(import.meta.url)('../../backend/progress.js');

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const sv = (favorites, folders = [], meta = {}) => ({ favorites, folders, meta });
const dev = (at, days, clear = {}) => ({ at, days, clear });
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
  // a folder deleted on this phone since the base goes, unless the other phone put something in it meanwhile
  const unchanged = { saved: { ...server.saved, folders: server.saved.folders.map((x) => (x.id === 'x' ? f('x', 'Old', []) : x)) } };
  const r2 = m(unchanged, { saved: sv(['a:1', 'a:2'], [f('f-nitnem', 'Nitnem', ['a:1'])]) }, base).saved;
  assert.ok(!r2.folders.some((x) => x.id === 'x'));
  assert.ok(m(server, { saved: sv(['a:1', 'a:2'], [f('f-nitnem', 'Nitnem', ['a:1'])]) }, base).saved.folders.some((x) => x.id === 'x'));
});

test('saved: bad shapes are dropped, titles only, never more than the limits', () => {
  const r = P.clean({ saved: { favorites: ['ok:1', 5, '', 'x'.repeat(300), '__proto__'], folders: [{ id: 'a', name: '' }, { id: 'b', name: 'B', keys: ['ok:1'] }, 'no'], meta: { 'ok:1': { title: 'T', text: 'gurbani' }, bad: { title: '' } } } }).saved;
  assert.deepEqual(r.favorites, ['ok:1']);
  assert.deepEqual(r.folders, [{ id: 'b', name: 'B', keys: ['ok:1'] }]);
  assert.deepEqual(r.meta, { 'ok:1': { title: 'T' } });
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

const ST = (o = {}) => ({ favorites: [], favFolders: [], favMeta: {}, favSeeded: true, simran: {}, simranOthers: {}, simranResets: {}, ...o });
const A = 'phoneAphoneA', B = 'phoneBphoneB', D = '2026-12-19';
// One phone's whole round: write its copy, the server merges, the phone takes the answer in.
function round(phoneState, prev, server, newId = () => A, now = 1000) {
  const copy = simranCopyFor(phoneState, prev, newId, now);
  const merged = m(server, copy ? { simran: copy } : {}, {}).simran;
  const next = { ...copy, devices: merged.devices };
  return { copy, merged, state: { ...phoneState, ...applySimran(phoneState, { ...merged, device: copy.device }, copy) }, next, server: { simran: merged } };
}

test('simran: each phone keeps its own counts, and the day shows the sum over phones', () => {
  const r = m({ simran: sm({ [B]: dev(5, { [D]: 30, '2026-12-18': 50 }) }) }, { simran: sm({ [A]: dev(7, { [D]: 11 }) }) }, {}).simran;
  assert.deepEqual(Object.keys(r.devices).sort(), [A, B]);
  assert.deepEqual(simranTotals(r), { [D]: 41, '2026-12-18': 50 });
});

test('simran: the same copy sent twice (an answer lost on a bad connection) never counts twice', () => {
  const phone = { simran: sm({ [A]: dev(7, { [D]: 11 }) }) };
  const twice = m(m({}, phone, {}), phone, {});
  assert.deepEqual(simranTotals(twice.simran), { [D]: 11 });
});

test('simran: an older copy of a phone never wins over a newer one, and a phone never changes another phone', () => {
  const server = { simran: sm({ [A]: dev(9, { [D]: 20 }), [B]: dev(4, { [D]: 3 }) }) };
  const staleA = { simran: sm({ [A]: dev(7, { [D]: 11 }), [B]: dev(2, { [D]: 1 }) }) };
  assert.deepEqual(m(server, staleA, {}).simran.devices, server.simran.devices);
});

test('simran: a full round on two phones shows the same total on both', () => {
  const a1 = round(ST({ simran: { [D]: 10 } }), null, {}, () => A);
  assert.deepEqual(a1.state.simran, { [D]: 10 });
  const b1 = round(ST({ simran: { [D]: 4 } }), null, a1.server, () => B);
  assert.deepEqual(b1.state.simran, { [D]: 14 });
  assert.deepEqual(b1.state.simranOthers, { [D]: 10 });
  const a2 = round(a1.state, a1.next, b1.server);
  assert.deepEqual(a2.state.simran, { [D]: 14 });
  // A taps 3 more: its copy grows by 3, B's part stays
  const a3 = round({ ...a2.state, simran: { [D]: 17 } }, a2.next, a2.server, () => A, 2000);
  assert.deepEqual(a3.copy.devices[A].days, { [D]: 13 });
  assert.deepEqual(simranTotals(a3.merged), { [D]: 17 });
});

test('simran: Reset today clears the day on every phone; taps after it count, even on a phone that had not heard of it', () => {
  const server = { simran: sm({ [A]: dev(5, { [D]: 5 }), [B]: dev(6, { [D]: 3 }) }) };
  const prevA = { device: A, devices: server.simran.devices, handled: {} };
  // A showed 8 (5 own + 3 from B) and pressed Reset today, then tapped once
  const stA = ST({ simran: { [D]: 1 }, simranOthers: { [D]: 0 }, simranResets: { [D]: 77 } });
  const copyA = simranCopyFor(stA, prevA, () => A, 3000);
  assert.deepEqual(copyA.devices[A].clear, { [D]: { [A]: 5, [B]: 3 } });
  assert.deepEqual(copyA.devices[A].days, { [D]: 6 });
  assert.deepEqual(copyA.handled, { [D]: 77 });
  // meanwhile B tapped 2 more without knowing of the reset
  const merged = m({ simran: sm({ ...server.simran.devices, [B]: dev(9, { [D]: 5 }) }) }, { simran: copyA }, {}).simran;
  assert.deepEqual(simranTotals(merged), { [D]: 3 }, 'A\'s tap after the reset and B\'s 2 later taps');
  const after = applySimran(stA, { ...merged, device: A }, copyA);
  assert.deepEqual(after, { simran: { [D]: 3 }, simranOthers: { [D]: 2 } });
});

test('simran: two phones pressing Reset today the same day never take off more than was there', () => {
  const devs = { [A]: dev(5, { [D]: 5 }), [B]: dev(6, { [D]: 3 }) };
  const cA = simranCopyFor(ST({ simran: { [D]: 0 }, simranOthers: { [D]: 0 }, simranResets: { [D]: 1 } }), { device: A, devices: devs, handled: {} }, () => A, 10);
  const cB = simranCopyFor(ST({ simran: { [D]: 0 }, simranOthers: { [D]: 0 }, simranResets: { [D]: 2 } }), { device: B, devices: devs, handled: {} }, () => B, 11);
  const both = m({ simran: cB }, { simran: cA }, {}).simran;
  assert.deepEqual(simranTotals(both), {});
  const tap = simranCopyFor(ST({ simran: { [D]: 1 }, simranOthers: { [D]: 0 } }), { ...cA, devices: both.devices }, () => A, 20);
  assert.deepEqual(simranTotals(m({ simran: both }, { simran: tap }, {}).simran), { [D]: 1 }, 'a tap after both resets shows 1');
});

test('simran: undo on this phone takes off its own taps only', () => {
  const prev = { device: A, devices: { [A]: dev(5, { [D]: 4 }), [B]: dev(6, { [D]: 3 }) }, handled: {} };
  const c = simranCopyFor(ST({ simran: { [D]: 6 }, simranOthers: { [D]: 3 } }), prev, () => A, 30);
  assert.deepEqual(c.devices[A].days, { [D]: 3 });
});

test('simran: bad shapes are dropped, goals stay on each phone, and the number of phones is limited', () => {
  const many = Object.fromEntries(Array.from({ length: 60 }, (_, i) => ['p' + i, dev(i + 1, { [D]: 1 })]));
  const r = P.clean({ simran: { devices: { ...many, bad: 'x', ok: { at: -5, days: { 'not a day': 3, '2026-12-01': -2 }, clear: { [D]: { p1: -1 } } } }, goals: { [D]: 108 } } }).simran;
  assert.equal(Object.keys(r.devices).length, 50);
  assert.ok(r.devices.p59 && !r.devices.p0, 'the newest phones are kept');
  assert.ok(!('goals' in r), 'a day\'s goal is never sent');
});

test('simran: a phone that has not counted yet sends nothing, and still takes the other phones\' counts in', () => {
  assert.equal(simranCopyFor(ST(), null, () => 'id'), null);
  const after = applySimran(ST(), { devices: { [B]: dev(3, { [D]: 108 }) } }, { device: 'newphone01', devices: {}, handled: {} });
  assert.deepEqual(after, { simran: { [D]: 108 }, simranOthers: { [D]: 108 } });
});

test('leaving an account: the other phones\' Simran counts come off; this phone\'s count stays as shown, and signing in again loses nothing', () => {
  const prev = { device: A, devices: { [A]: dev(5, { [D]: 20 }, { [D]: { [B]: 1 } }), [B]: dev(4, { [D]: 31 }, { [D]: { [A]: 4 } }) }, handled: {} };
  const st = ST({ simran: { [D]: 46 }, simranOthers: { [D]: 30 } }); // A: 20 - 4 cleared by B = 16; B: 31 - 1 = 30
  const { slice, copy } = leaveAccount(st, prev);
  assert.deepEqual(slice, { simran: { [D]: 16 }, simranOthers: {} }, 'B\'s reset of A\'s taps still holds');
  assert.deepEqual(Object.keys(copy.devices), [A], 'nothing of the other phones goes to the next account');
  assert.deepEqual(copy.devices[A].days, { [D]: 20 }, 'this phone\'s taps are unchanged');
  // A taps 2 while signed out, then signs in to the same account again: 18 of A's, 30 of B's
  const out = simranCopyFor({ ...st, ...slice, simran: { [D]: 18 } }, copy, () => 'x', 10_000_000_000_000);
  assert.deepEqual(out.devices[A].days, { [D]: 22 });
  assert.deepEqual(simranTotals(m({ simran: sm(prev.devices) }, { simran: out }, {}).simran), { [D]: 48 });
  assert.deepEqual(leaveAccount(ST({ simran: { [D]: 9 }, simranOthers: { [D]: 4 } }), null).slice, { simran: { [D]: 5 }, simranOthers: {} });
});

test('the 10th Reset today of a day is still news, even if the phone\'s clock went back', () => {
  const src = readFileSync(new URL('../store.tsx', import.meta.url), 'utf8');
  assert.ok(/simranResets: \{ \.\.\.s\.simranResets, \[k\]: Math\.max\(Date\.now\(\), \(s\.simranResets\[k\] \?\? 0\) \+ 1\) \}/.test(src));
});

test('Saved: two phones that together have more folders or items than one phone holds are refused whole, never cut', () => {
  assert.ok(P.savedOverLimit({ favorites: [], folders: Array.from({ length: 51 }, (_, i) => ({ id: 'f' + i, name: 'F' + i, keys: [] })) }));
  assert.ok(!P.savedOverLimit({ favorites: ['a:1'], folders: [] }));
  const f = (i) => ({ id: 'f' + i, name: 'F' + i, keys: [] });
  const r = m({ saved: sv([], Array.from({ length: 30 }, (_, i) => f(i))) }, { saved: sv([], Array.from({ length: 30 }, (_, i) => f(i + 30))) }, {}).saved;
  assert.equal(r.folders.length, 60, 'the merge does not cut; the server refuses it');
});

test('copies: an untouched phone has nothing to send; a copy reads back with its id and handled resets', () => {
  const st = (o) => ({ favorites: [], favFolders: SEED_FOLDERS.map((f) => ({ ...f, keys: [] })), favMeta: {}, favSeeded: true, ...o });
  assert.ok(savedEmpty(savedCopy(st())));
  assert.ok(!savedEmpty(savedCopy(st({ favorites: ['bani:2'] }))));
  const c = simranCopyFor(ST({ simran: { [D]: 3 } }), null, () => 'newphone01', 50);
  assert.deepEqual(c, { device: 'newphone01', devices: { newphone01: dev(50, { [D]: 3 }) }, handled: {} });
  assert.equal(simranCopyFor(ST({ simran: { [D]: 3 } }), c, () => 'other', 999).devices.newphone01.at, 50, 'nothing changed: the same at');
  assert.equal(readSimranCopy(JSON.parse(JSON.stringify({ v: 1, ...c }))).device, 'newphone01');
  assert.equal(readSimranCopy({ device: 'x', devices: {} }), null, 'a copy with a bad id is not used');
  assert.deepEqual(SEED_FOLDERS, P.SAVED_SEED, 'the server knows the same example folders');
});

test('apply: the account\'s copy goes in, and taps made while it was on its way are kept', () => {
  const prev = { device: A, devices: { [A]: dev(5, { [D]: 10 }) }, handled: {} };
  const now = ST({ simran: { [D]: 13 } }); // 3 taps after the copy was sent
  const r = applySimran(now, { devices: { [A]: dev(5, { [D]: 10 }), [B]: dev(6, { [D]: 15 }) } }, prev);
  assert.deepEqual(r, { simran: { [D]: 28 }, simranOthers: { [D]: 15 } });
  const sNow = { favorites: ['a:1', 'a:9'], favFolders: SEED_FOLDERS.map((f) => ({ ...f, keys: [] })), favMeta: {}, favSeeded: true };
  const rs = applySaved(sNow, sv(['a:1', 'a:5'], SEED_FOLDERS.map((f) => ({ ...f, keys: [] }))), savedCopy({ ...sNow, favorites: ['a:1'] }));
  assert.deepEqual([...rs.favorites].sort(), ['a:1', 'a:5', 'a:9']);
  assert.ok(rs.favSeeded && rs.favFolders.length >= 2, 'example folders stay');
});

test('saved: a new phone does not bring back example folders deleted or renamed elsewhere; a folder still in use is kept', () => {
  const f = (id, name, keys) => ({ id, name, keys });
  const account = { saved: sv(['a:1'], [f('f-nitnem', 'Morning', ['a:1'])]) }; // Kirtan deleted, Nitnem renamed on phone A
  const fresh = { saved: sv([], P.SAVED_SEED) };
  const r = m(account, fresh, {}).saved;
  assert.deepEqual(r.folders, [f('f-nitnem', 'Morning', ['a:1'])]);
  // a folder deleted on one phone while the other added to it stays
  const base = { saved: sv(['a:1'], [f('x', 'Ardas', [])]) };
  const kept = m({ saved: sv(['a:1', 'a:2'], [f('x', 'Ardas', ['a:2'])]) }, { saved: sv(['a:1']) }, base).saved;
  assert.deepEqual(kept.folders, [f('x', 'Ardas', ['a:2'])]);
  // the very first phone of an account keeps its example folders
  assert.deepEqual(m({}, fresh, {}).saved.folders, P.SAVED_SEED);
  // a phone with only the example folders, or a Simran copy with nothing counted, is not asked to "add its progress"
  assert.ok(!hasProgress({ [SAVED_KEY]: JSON.stringify(sv([], P.SAVED_SEED)), [SIMRAN_KEY]: JSON.stringify({ device: A, devices: { [A]: dev(0, {}) } }) }, allowedSections(() => true)));
  assert.ok(hasProgress({ [SIMRAN_KEY]: JSON.stringify({ device: A, devices: { [A]: dev(3, { [D]: 2 }) } }) }, allowedSections(() => true)));
  // a sync that brings no Saved section (switch off there, or nothing saved on that phone) never removes the example folders
  assert.deepEqual(m({ saved: sv([], P.SAVED_SEED) }, {}, {}).saved.folders, P.SAVED_SEED);
});

test('a phone restored from a backup of another gets its own id, and no tap is counted twice', () => {
  const prev = { device: A, devices: { [A]: dev(5, { [D]: 10 }), [B]: dev(6, { [D]: 4 }) }, handled: {} };
  const st = ST({ simran: { [D]: 14 }, simranOthers: { [D]: 4 } });
  const { slice, copy } = newInstallation(st, prev, () => 'restored01');
  assert.equal(copy.device, 'restored01');
  assert.deepEqual(slice, { simranOthers: { [D]: 14 } });
  // taps not yet in the copy stay this installation's own
  assert.deepEqual(newInstallation(ST({ simran: { [D]: 17 }, simranOthers: { [D]: 4 } }), prev, () => 'r2').slice, { simranOthers: { [D]: 14 } });
  // the restored phone taps twice: only its own 2 go up under its new id; the old id keeps the old phone's taps
  const next = simranCopyFor({ ...st, ...slice, simran: { [D]: 16 } }, copy, () => 'x', 99);
  assert.deepEqual(next.devices.restored01.days, { [D]: 2 });
  assert.deepEqual(simranTotals(next), { [D]: 16 });
});

test('folder names are kept as the app keeps them, never cut inside a letter', () => {
  const name = 'ਵਾਹਿਗੁਰੂ'.repeat(6); // more than 40 code points
  const r = P.clean({ saved: { favorites: [], folders: [{ id: 'a', name: '  ' + name + '  ' }] } }).saved.folders[0].name;
  assert.equal([...r].length, 40);
  assert.equal(r, [...name].slice(0, 40).join(''));
});

test('a base noted with no account (\'\') is not used for an account', () => {
  const raw = JSON.stringify({ harmonium: { reached: 2 } });
  assert.deepEqual(baseFor(raw, '', 'acc2', allowedSections(() => true)).harmonium.reached, 2, 'treated as not known: kept for the session that wrote it');
});

test('size is counted in bytes, as the server does', () => {
  assert.equal(utf8Bytes('ab'), 2);
  assert.equal(utf8Bytes('ਵਾਹਿ'), 12);
});

test('Download my data and the server keep only counts per phone id, never anything about the phone', () => {
  const r = P.clean({ simran: { device: 'phoneAphoneA', handled: { '2026-12-19': 5 }, model: 'Pixel', devices: { phoneAphoneA: { at: 1, days: { '2026-12-19': 2 }, name: 'x' } } } }).simran;
  assert.deepEqual(r, { devices: { phoneAphoneA: { at: 1, days: { '2026-12-19': 2 }, clear: {} } } });
});

test('the server takes Saved and Simran only while feat_sync_saved_simran is on', () => {
  const src = readFileSync(new URL('../../backend/accounts.js', import.meta.url), 'utf8');
  assert.ok(/feat_sync_saved_simran !== 'on'/.test(src) && /skipped/.test(src)); // the behaviour itself: backend/accounts.test.js
  const cfg = readFileSync(new URL('../content.tsx', import.meta.url), 'utf8');
  assert.ok(/feat_sync_saved_simran: 'on'/.test(cfg), 'on by default in the app since 19 Dec 2026 (owner request); it still needs Save my progress online');
});

console.log(`\n${n} passed`);
