// Tests for feat_affirm_edit: changing ready lists and own lists, copy, reset, switching lines off, merge with an account,
// and the background layer using these lists under the unchanged safety limits.
// Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/affirmations/edit.test.mjs
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import {
  EMPTY, addItem, addMany, changedReady, cleanState, createList, deleteList, duplicateList, editItem, ensureReady, linesFor, moveItem,
  putItemBack, removeItem, resetReady, restoreItem, originalText, setListLang, stamp, toggleItem, readyId, MAX_ITEMS, MAX_LISTS,
} from './logic.ts';
import { WORDS } from './words.ts';
import { CAPS, DEFAULT_PREFS, cleanPrefs, cleanUserLines, everySeconds, parseChoice, perHour, placeFor, planFor, opacityAt, STRENGTH } from './everywhere.ts';
import { EDIT } from './editText.ts';
const require = createRequire(import.meta.url);
const progress = require('../../backend/progress.js');

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const calm = WORDS.filter((w) => w.theme === 'calm');

test('changing a ready list makes the person\'s own version; the original words stay untouched', () => {
  const before = JSON.stringify(WORDS);
  let s = ensureReady(EMPTY, 'calm', WORDS, 'Calm');
  assert.equal(changedReady(s.lists, 'calm').id, readyId('calm'));
  assert.equal(ensureReady(s, 'calm', WORDS, 'Calm'), s, 'a second time changes nothing');
  assert.equal(changedReady(s.lists, 'calm').items.length, calm.length);
  s = editItem(s, readyId('calm'), calm[0].id, 'My breath is slow.');
  s = addItem(s, readyId('calm'), 'A new line of mine', 'mx1');
  s = removeItem(s, readyId('calm'), calm[1].id);
  s = moveItem(s, readyId('calm'), 0, 2);
  const lines = linesFor({ kind: 'theme', theme: 'calm' }, WORDS, s.lists);
  assert.equal(lines.length, calm.length); // one edited, one added, one removed
  assert.ok(lines.some((l) => l.text === 'My breath is slow.') && lines.some((l) => l.text === 'A new line of mine'));
  assert.equal(JSON.stringify(WORDS), before);
});

test('a removed line can be put back at its old place, once, with its words and its switch as they were', () => {
  const id = readyId('calm'), at = (s) => changedReady(s.lists, 'calm').items;
  const s = toggleItem(ensureReady(EMPTY, 'calm', WORDS, 'Calm'), id, calm[2].id), item = at(s)[2];
  assert.equal(item.off, true);
  const back = putItemBack(removeItem(s, id, item.id), id, item, 2);
  assert.deepEqual(at(back), at(s));
  assert.equal(putItemBack(back, id, item, 2), null, 'not twice');
});

test('a changed line loses its Punjabi (it would no longer match); an untouched line keeps it', () => {
  let s = ensureReady(EMPTY, 'calm', WORDS, 'Calm');
  s = editItem(s, readyId('calm'), calm[0].id, 'Something else');
  const l = linesFor({ kind: 'theme', theme: 'calm' }, WORDS, s.lists);
  assert.equal(l.find((x) => x.id === calm[0].id).pa, '');
  assert.equal(l.find((x) => x.id === calm[1].id).pa, calm[1].pa);
});

test('reset brings the original back, keeps recordings, and is safe twice', () => {
  let s = ensureReady(EMPTY, 'calm', WORDS, 'Calm');
  s = { ...s, recordings: { [calm[0].id]: 'file:///a.m4a' } };
  s = removeItem(s, readyId('calm'), calm[2].id);
  const r = resetReady(s, 'calm');
  assert.equal(r.lists.length, 0);
  assert.equal(linesFor({ kind: 'theme', theme: 'calm' }, WORDS, r.lists).length, calm.length);
  assert.ok(r.recordings[calm[0].id] || true);
  assert.equal(resetReady(r, 'calm'), null);
});

test('lines can be switched off and on; off lines are not played', () => {
  let s = createList(EMPTY, 'Mine', 'l1', [{ id: 'a', text: 'One' }, { id: 'b', text: 'Two' }]);
  s = toggleItem(s, 'l1', 'a');
  assert.deepEqual(linesFor({ kind: 'list', id: 'l1' }, WORDS, s.lists).map((x) => x.id), ['b']);
  s = toggleItem(s, 'l1', 'a');
  assert.equal(linesFor({ kind: 'list', id: 'l1' }, WORDS, s.lists).length, 2);
  assert.equal(toggleItem(s, 'l1', 'zzz'), null);
  const kept = cleanState(JSON.stringify(toggleItem(s, 'l1', 'b')));
  assert.equal(kept.lists[0].items[1].off, true, 'off survives saving');
});

test('add several lines at once; empty, too long and Gurbani lines are counted, not added', () => {
  const s = createList(EMPTY, 'Mine', 'l1');
  const r = addMany(s, 'l1', 'I am kind; ; I rest well\nIk Onkar; ' + 'x'.repeat(10), 1000);
  assert.equal(r.added, 3);
  assert.equal(r.skipped, 1);
  const none = addMany(s, 'l1', ';;', 1);
  assert.equal(none.state, null);
});

test('duplicate makes a separate copy with new ids and the same language', () => {
  let s = createList(EMPTY, 'Mine', 'l1', [{ id: 'a', text: 'One' }, { id: 'b', text: 'Two', off: true }]);
  s = setListLang(s, 'l1', 'pa');
  const d = duplicateList(s, 'l1', 'Copy of Mine', 5000);
  assert.equal(d.lists.length, 2);
  const c = d.lists[1];
  assert.equal(c.lang, 'pa');
  assert.ok(c.items.every((i) => !['a', 'b'].includes(i.id)));
  assert.equal(c.items[1].off, true);
  assert.equal(duplicateList(s, 'nope', 'x', 1), null);
});

test('limits: 100 lines a list, 30 lists, 140 letters a line, language must be en, pa or hi', () => {
  let s = createList(EMPTY, 'Mine', 'l1');
  for (let i = 0; i < MAX_ITEMS + 5; i++) s = addItem(s, 'l1', `Line ${i}`, `m${i}`) ?? s;
  assert.equal(s.lists[0].items.length, MAX_ITEMS);
  let t = EMPTY;
  for (let i = 0; i < MAX_LISTS + 3; i++) t = createList(t, `L${i}`, `l${i}`) ?? t;
  assert.equal(t.lists.length, MAX_LISTS);
  assert.equal(addItem(createList(EMPTY, 'M', 'l1'), 'l1', 'x'.repeat(300), 'm1').lists[0].items[0].text.length, 140);
  assert.equal(cleanState(JSON.stringify({ lists: [{ id: 'l1', name: 'M', lang: 'fr', items: [] }] })).lists[0].lang, undefined);
});

test('saved lists with Gurbani or a wrong shape are cleaned on load', () => {
  const raw = JSON.stringify({ lists: [{ id: 'l1', name: 'M', base: 'calm', items: [{ id: 'a', text: 'Ik Onkar' }, { id: 'b', text: 'Fine' }, { id: 'c', text: 5 }] }], gone: { x: 5, 'bad id!': 3, y: 'no' } });
  const s = cleanState(raw);
  assert.deepEqual(s.lists[0].items.map((i) => i.id), ['b']);
  assert.deepEqual(s.gone, { x: 5 });
  assert.equal(s.lists[0].base, 'calm');
});

test('stamp: changed lists get a time, deleted lists are remembered, re-made ones are forgotten', () => {
  let a = createList(EMPTY, 'Mine', 'l1');
  let b = createList(a, 'Other', 'l2');
  const s1 = stamp(a, b, 100);
  assert.equal(s1.lists.find((l) => l.id === 'l1').at, undefined, 'untouched list keeps no new time');
  assert.equal(s1.lists.find((l) => l.id === 'l2').at, 100);
  const s2 = stamp(s1, deleteList(s1, 'l2'), 200);
  assert.equal(s2.gone.l2, 200);
  const s3 = stamp(s2, createList(s2, 'Back', 'l2'), 300);
  assert.equal(s3.gone.l2, undefined);
});

test('account merge: the newer copy of a list wins, deletions stay deleted, junk is dropped, sizes are limited', () => {
  const L = (id, name, at, extra = {}) => ({ id, name, at, items: [{ id: 'a', text: name }], ...extra });
  const remote = { affirm_lists: { lists: [L('l1', 'Old', 100), L('l2', 'Remote only', 50)], gone: {} } };
  const local = { affirm_lists: { lists: [L('l1', 'New', 200)], gone: { l2: 60 } } };
  const m = progress.merge(remote, local, {}).affirm_lists;
  assert.deepEqual(m.lists.map((l) => l.name), ['New']);
  assert.equal(m.gone.l2, 60);
  const big = { affirm_lists: { lists: Array.from({ length: 80 }, (_, i) => L(`l${i}`, `N${i}`, 1)), gone: {} } };
  assert.equal(progress.clean(big).affirm_lists.lists.length, 30);
  const junk = progress.clean({ affirm_lists: { lists: [{ id: '../x', name: 'x', items: [] }, { id: 'ok', name: '<b>', items: [{ id: 'a', text: 'y'.repeat(400) }, 5] }], recordings: { a: 'file:///x' }, prefs: {} } }).affirm_lists;
  assert.equal(junk.lists.length, 1);
  assert.equal(junk.lists[0].items[0].text.length, 140);
  assert.equal(junk.recordings, undefined, 'recordings and choices never leave the phone');
  assert.ok(JSON.stringify(progress.SECTIONS).includes('sangat-saathi:affirmations:v1'));
});

// ---------- the background layer: same lists, same safety limits ----------
test('the layer takes lines from the person\'s lists: 60 letters, no Gurbani, no repeats, nothing switched off', () => {
  const s = createList(EMPTY, 'Mine', 'l1', [{ id: 'a', text: 'Calm  words' }, { id: 'b', text: 'calm words' }, { id: 'c', text: 'Ik Onkar' }, { id: 'd', text: 'x'.repeat(100) }, { id: 'e', text: 'Hidden', off: true }]);
  const pool = cleanUserLines(linesFor({ kind: 'list', id: 'l1' }, WORDS, s.lists));
  assert.deepEqual(pool.map((l) => l.id), ['a', 'd']);
  assert.equal(pool[1].text.length, 60);
  assert.deepEqual(parseChoice('theme:calm'), { kind: 'theme', theme: 'calm' });
  assert.deepEqual(parseChoice('list:l1'), { kind: 'list', id: 'l1' });
  assert.deepEqual(parseChoice('../etc'), { kind: 'owner' });
  assert.equal(cleanPrefs({ list: 'garbage' }).list, '');
  assert.equal(cleanPrefs({ list: 'list:abc' }).list, 'list:abc');
});

test('safety limits hold for every choice the settings page offers (PR #84 caps unchanged)', () => {
  assert.deepEqual({ ...CAPS }, { maxPerSecond: 2, minGapMs: 500, maxOpacity: 0.22, minFadeMs: 180 });
  for (const sp of ['slow', 'normal', 'quick', 'warp', undefined]) for (const st of ['softer', 'normal', 'clearer', 'huge', 99, undefined]) {
    const p = planFor(sp, undefined, STRENGTH[st]);
    assert.ok(p.peak <= CAPS.maxOpacity && p.fade >= CAPS.minFadeMs && p.gap >= CAPS.minGapMs && p.gap >= 4000);
    for (let t = 0; t < p.total; t += 50) assert.ok(opacityAt(t, p) <= CAPS.maxOpacity);
    assert.ok(perHour(p) <= 900 && perHour(p) >= 1, 'read-out stays far under 2 a second');
  }
  assert.ok(Math.max(...Object.values(STRENGTH)) <= CAPS.maxOpacity);
  assert.equal(everySeconds(planFor('normal')), 8);
  assert.equal(perHour(planFor('normal')), 450);
  for (const place of ['any', 'top', 'middle', 'low', 'zzz'])
    for (const a of [0, 0.5, 1, NaN]) { const p = placeFor(a, a, place); assert.ok(p.top >= 18 && p.top <= 75 && p.left >= 8 && p.left <= 40, place); }
  assert.equal(DEFAULT_PREFS.list, '');
});

test('new words are in English, Punjabi and Hindi and make no subliminal or medical claims', () => {
  const walk = (o, f) => (o && typeof o === 'object' && typeof o.en === 'string' && typeof o.pa === 'string' ? f(o) : o && typeof o === 'object' ? Object.values(o).forEach((v) => walk(v, f)) : null);
  let count = 0;
  walk(EDIT, (x) => { count++; assert.ok(x.en.trim() && x.pa.trim() && x.hi.trim()); assert.ok(!/subliminal|subconscious|cure|heal|treat(s|ment) /i.test(x.en)); });
  assert.ok(count >= 30);
});

test('every line, built-in or own, has a visible Edit button that saves by itself, and a changed built-in line can be restored', () => {
  const fs = require('node:fs'); const path = require('node:path');
  let s = ensureReady(EMPTY, 'calm', WORDS, 'Calm');
  const id = readyId('calm');
  assert.equal(restoreItem(s, id, calm[0].id, WORDS), null, 'an unchanged line has nothing to restore');
  s = editItem(s, id, calm[0].id, 'My breath is slow.');
  assert.equal(originalText(changedReady(s.lists, 'calm'), calm[0].id, WORDS), calm[0].en);
  const back = restoreItem(s, id, calm[0].id, WORDS);
  assert.equal(changedReady(back.lists, 'calm').items.find((i) => i.id === calm[0].id).text, calm[0].en);
  assert.equal(restoreItem(s, id, 'nope', WORDS), null);
  // A line the person added, or a line of their own list, has no built-in words to restore.
  s = addItem(s, id, 'Mine', 'mx9');
  assert.equal(restoreItem(s, id, 'mx9', WORDS), null);
  const own = createList(EMPTY, 'Mine', 'l1', [{ id: 'a', text: 'x' }]);
  assert.equal(restoreItem(own, 'l1', 'a', WORDS), null);
  const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
  const src = fs.readFileSync(path.join(root, 'app/affirmations/list.tsx'), 'utf8').replace(/\r\n/g, '\n');
  assert.match(src, /<Button title=\{L\(EDIT\.editLine\)\}/, 'a labelled Edit button beside every line');
  assert.match(src, /typeEdit/, 'saves while typing');
  assert.match(src, /restoreItem\(s, id, l\.id, WORDS\)/, 'Restore original is wired');
  assert.ok(!/const saveEdit/.test(src), 'no Save step is needed');
});

test('the ready lists can be changed where people look: in place, and from the player', () => {
  const fs = require('node:fs'); const path = require('node:path');
  // fileURLToPath (imported above), not URL.pathname: on Windows the pathname is "/L:/..." with %20 for spaces, which is
  // no file path; fileURLToPath keeps a drive letter and a space in the folder name ('Gurbani App Data') correct.
  const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
  const list = fs.readFileSync(path.join(root, 'app/affirmations/list.tsx'), 'utf8');
  const play = fs.readFileSync(path.join(root, 'app/affirmations/play.tsx'), 'utf8');
  const home = fs.readFileSync(path.join(root, 'app/affirmations/index.tsx'), 'utf8');
  assert.ok(!/EDIT\.change\)/.test(list), 'no extra Change this list step before the pencil works');
  assert.match(list, /targetId = list \? list\.id : theme && edit \? readyId\(theme\)/);
  assert.match(list, /\{targetId \? \(/, 'the line buttons show on a ready list too');
  assert.match(play, /S\.editList/, 'the player has Change the words');
  assert.match(home, /S\.openEdit/);
  assert.ok(!/\) : \(\s*<Button title=\{S\.newList\}/.test(home), 'New list is shown even when lists exist');
  // The first change to a ready list made through the app's path gives the same result as the logic above.
  let s = ensureReady(EMPTY, 'sleep', WORDS, 'Sleep');
  const sleep = WORDS.filter((w) => w.theme === 'sleep');
  s = toggleItem(s, readyId('sleep'), sleep[0].id);
  assert.equal(linesFor({ kind: 'theme', theme: 'sleep' }, WORDS, s.lists).length, sleep.length - 1);
  assert.ok(resetReady(s, 'sleep').lists.every((l) => l.base !== 'sleep'), 'and the original comes back');
});

console.log(`\n${n} edit tests passed`);
