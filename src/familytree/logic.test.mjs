// Tests for src/familytree/logic.ts. Run: npm run test:familytree (Node 22.18+)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  photoName,  EMPTY_STATE, FILE_FORMAT, MAX_PEOPLE, TERMS, addNote, addRelative, autoCollapse, backupFileName, canAddParent, changedFields, childrenOf, cleanDate, cleanTree, dateProblem, dateText, putBack,
  createTree, displayName, exportTree, formOf, freeName, nameMissing, indexTree, isAncestor, layout, lifeYears, link, linkCandidates, parseImport, printHtml,
  relationPath, relationsFrom, relinkParent, relinkSpouse, removeNote, removePerson, searchPeople, siblingsOf, toggleCollapsed, unlinkParent, unlinkSpouse, updatePerson, visibleSlice,
} from './logic.ts';
import { HI, PA, S } from './strings.ts';
import { readSaved } from './saved.ts';

const parseState = (raw) => readSaved(raw).state;

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const ok = (r) => { assert.ok(r.ok, 'expected ok, got ' + r.error); return r; };
// Adds and returns [tree, newId].
const add = (t, of, rel, input = {}, other) => { const r = ok(addRelative(t, of, rel, input, other)); return [r.tree, r.id]; };
const term = (rels, id) => rels.get(id)?.term?.roman ?? null;

// A small Punjabi family used by several tests:
//   Dada (1930) + Dadi ── Papa (1958) + Mummy ── Me (1985, m) + Wife
//                      ├─ Taya (1955) + Tai         ├─ Brother (1988)   └─ Son ── Grandson
//                      ├─ Chacha (1962)             └─ Sister (1990)
//                      └─ Bhua (1960) + Phuphar ── Cousin (f)
//   Nana + Nani ── Mummy, Mama, Masi
function family() {
  let t = createTree('Narang family', { name: 'Dada', gender: 'm', born: '1930' }, 1, { tree: 't1', person: 'dada' });
  const ids = { dada: 'dada' };
  let id;
  [t, id] = add(t, 'dada', 'spouse', { name: 'Dadi', gender: 'f' }); ids.dadi = id;
  [t, id] = add(t, 'dada', 'son', { name: 'Papa', born: '1958' }, ids.dadi); ids.papa = id;
  [t, id] = add(t, 'dada', 'son', { name: 'Taya', born: '1955' }, ids.dadi); ids.taya = id;
  [t, id] = add(t, 'dada', 'son', { name: 'Chacha', born: '1962' }, ids.dadi); ids.chacha = id;
  [t, id] = add(t, 'dada', 'daughter', { name: 'Bhua', born: '1960' }, ids.dadi); ids.bhua = id;
  [t, id] = add(t, ids.taya, 'spouse', { name: 'Tai', gender: 'f' }); ids.tai = id;
  [t, id] = add(t, ids.bhua, 'spouse', { name: 'Phuphar', gender: 'm' }); ids.phuphar = id;
  [t, id] = add(t, ids.bhua, 'daughter', { name: 'Cousin' }, ids.phuphar); ids.cousin = id;
  [t, id] = add(t, ids.papa, 'spouse', { name: 'Mummy', gender: 'f' }); ids.mummy = id;
  [t, id] = add(t, ids.papa, 'son', { name: 'Me', born: '1985' }, ids.mummy); ids.me = id;
  [t, id] = add(t, ids.me, 'brother', { name: 'Brother', born: '1988' }); ids.brother = id;
  [t, id] = add(t, ids.me, 'sister', { name: 'Sister', born: '1990' }); ids.sister = id;
  [t, id] = add(t, ids.me, 'spouse', { name: 'Wife', gender: 'f' }); ids.wife = id;
  [t, id] = add(t, ids.me, 'son', { name: 'Son' }, ids.wife); ids.son = id;
  [t, id] = add(t, ids.son, 'son', { name: 'Grandson' }); ids.grandson = id;
  [t, id] = add(t, ids.mummy, 'father', { name: 'Nana' }); ids.nana = id;
  [t, id] = add(t, ids.mummy, 'mother', { name: 'Nani' }); ids.nani = id;
  [t, id] = add(t, ids.mummy, 'brother', { name: 'Mama' }); ids.mama = id;
  [t, id] = add(t, ids.mummy, 'sister', { name: 'Masi' }); ids.masi = id;
  return { t, ids };
}

// ---------- people and relations ----------
test('one name is enough, in English or in Gurmukhi (M35)', () => {
  assert.equal(nameMissing({ name: 'Gurdev Singh' }), false);
  assert.equal(nameMissing({ name: 'Gurdev Singh', gurmukhi: '' }), false, 'no Gurmukhi name is fine');
  assert.equal(nameMissing({ name: '   ', gurmukhi: 'ਗੁਰਦੇਵ ਸਿੰਘ' }), false, 'a Gurmukhi name alone is enough');
  assert.equal(nameMissing({ name: ' ', gurmukhi: ' ' }), true);
  assert.equal(nameMissing({ nickname: 'Pinku' }), true, 'a nickname is not a name');
  assert.equal(nameMissing({}), true);
  assert.equal(nameMissing({ name: 42 }), true, 'not text');
  const t = createTree('x', { name: 'Gurdev Singh' }, 1, { tree: 't', person: 'p' });
  assert.equal(t.people.p.gurmukhi, '', 'saved without a Gurmukhi name');
  const old = createTree('x', { gurmukhi: 'ਗੁਰਦੇਵ ਸਿੰਘ' }, 1, { tree: 't', person: 'p' });
  assert.equal(displayName(old.people.p), 'ਗੁਰਦੇਵ ਸਿੰਘ', 'someone with only a Gurmukhi name shows it');
});
test('a tree starts with one person; generations of sons and daughters can be added under anyone', () => {
  let t = createTree(' My  family ', { name: ' Gurdev Singh ', gurmukhi: 'ਗੁਰਦੇਵ ਸਿੰਘ', gender: 'm', born: '1931' });
  assert.equal(t.name, 'My family');
  assert.equal(Object.keys(t.people).length, 1);
  assert.equal(t.people[t.rootId].name, 'Gurdev Singh');
  let parent = t.rootId;
  for (let g = 0; g < 8; g++) { let id; [t, id] = add(t, parent, g % 2 ? 'daughter' : 'son', { name: 'Gen ' + g }); parent = id; }
  assert.equal(Object.keys(t.people).length, 9);
  assert.equal(t.people[parent].gender, 'f', 'daughter gets gender f');
  assert.ok(isAncestor(t, t.rootId, parent));
  assert.equal(layout(t).rows.length, 9, 'one row per generation');
});
test('a child can have one known parent; adding the second parent links the parents as spouses', () => {
  let t = createTree('x', { name: 'Ma', gender: 'f' });
  let kid; [t, kid] = add(t, t.rootId, 'son', { name: 'Kid' });
  assert.deepEqual(t.people[kid].parents, [t.rootId]);
  let dad; [t, dad] = add(t, kid, 'father', { name: 'Dad' });
  assert.deepEqual(t.people[kid].parents, [t.rootId, dad]);
  assert.ok(t.people[dad].spouses.includes(t.rootId) && t.people[t.rootId].spouses.includes(dad));
  const r = addRelative(t, kid, 'parent', { name: 'Third' });
  assert.equal(r.ok, false); assert.equal(r.error, 'twoParents');
});
test('several spouses are allowed, each with their own children', () => {
  const { t: t0, ids } = family();
  let t = t0, w2;
  [t, w2] = add(t, ids.dada, 'spouse', { name: 'Second wife', gender: 'f' });
  let half; [t, half] = add(t, ids.dada, 'son', { name: 'Half brother of Papa', born: '1970' }, w2);
  assert.deepEqual(t.people[ids.dada].spouses, [ids.dadi, w2]);
  const sib = siblingsOf(t, ids.papa).find((s) => s.id === half);
  assert.ok(sib && sib.half, 'shares one parent: half sibling');
  assert.ok(siblingsOf(t, ids.papa).filter((s) => !s.half).length === 3);
  const L = layout(t, ids.dada, []);
  const underDada = L.rows[1].groups.filter((g) => g.parents.includes(ids.dada));
  assert.deepEqual(underDada.map((g) => g.parents.length), [2, 2], 'two family groups under Dada: with Dadi and with the second wife');
  assert.deepEqual(L.rows[0].groups[0].members.slice(0, 3).map((m) => m.id), [ids.dada, ids.dadi, w2], 'both wives beside Dada');
  assert.equal(addRelative(t, ids.dada, 'spouse', {}).ok, true);
  assert.equal(link(t, ids.dada, 'spouse', w2).error, 'already');
});
test('siblings are worked out from parents; with no parents known, a parent with no name joins them', () => {
  let t = createTree('x', { name: 'A', gender: 'm' });
  let b; [t, b] = add(t, t.rootId, 'sister', { name: 'B' });
  const pa = t.people[t.rootId].parents;
  assert.equal(pa.length, 1);
  assert.deepEqual(t.people[b].parents, pa, 'both have the same unnamed parent');
  assert.equal(displayName(t.people[pa[0]]), '');
  assert.deepEqual(siblingsOf(t, t.rootId), [{ id: b, half: false }]);
  let c; [t, c] = add(t, b, 'brother', { name: 'C' });
  assert.deepEqual(siblingsOf(t, t.rootId).map((s) => s.id).sort(), [b, c].sort());
  assert.equal(link(t, t.rootId, 'sibling', c).error, 'already');
});
test('an existing person can be linked: a spouse as the other parent of a child', () => {
  let t = createTree('x', { name: 'Dad', gender: 'm' });
  let mom; [t, mom] = add(t, t.rootId, 'spouse', { name: 'Mom', gender: 'f' });
  let kid; [t, kid] = add(t, t.rootId, 'daughter', { name: 'Kid' });
  assert.deepEqual(t.people[kid].parents, [t.rootId]);
  assert.ok(linkCandidates(t, kid, 'mother').includes(mom));
  t = ok(link(t, kid, 'mother', mom)).tree;
  assert.deepEqual(t.people[kid].parents, [t.rootId, mom]);
  assert.equal(t.people[mom].spouses.length, 1, 'already spouses, not linked twice');
  assert.equal(link(t, kid, 'father', t.rootId).error, 'already');
});

// ---------- loops ----------
test('nobody can be their own ancestor', () => {
  const { t, ids } = family();
  assert.equal(link(t, ids.grandson, 'son', ids.dada).error, 'loop', 'grandfather as the grandson\'s son');
  assert.equal(canAddParent(t, ids.dada, ids.grandson), 'loop');
  assert.equal(link(t, ids.dada, 'father', ids.me).error, 'loop');
  assert.equal(link(t, ids.me, 'son', ids.me).error, 'self');
  assert.equal(canAddParent(t, ids.me, ids.me), 'self');
  assert.ok(!linkCandidates(t, ids.grandson, 'son').includes(ids.dada));
  assert.ok(!linkCandidates(t, ids.me, 'father').some((x) => isAncestor(t, ids.me, x)), 'no descendant is offered as a father');
  assert.equal(link(t, ids.me, 'spouse', ids.son).error, 'closeFamily');
  assert.equal(link(t, ids.me, 'brother', ids.son).error, 'closeFamily');
});
test('a second father or mother is refused', () => {
  const { t, ids } = family();
  assert.equal(addRelative(t, ids.grandson, 'father', { name: 'X' }).error, 'sameParent', 'Son is already his father');
  assert.ok(addRelative(t, ids.grandson, 'mother', { name: 'X' }).ok);
  assert.equal(addRelative(t, ids.me, 'father', { name: 'X' }).error, 'twoParents');
});
test('removing a person removes every link to them; the last person stays', () => {
  const { t, ids } = family();
  const r = ok(removePerson(t, ids.papa));
  assert.ok(!r.tree.people[ids.papa]);
  assert.deepEqual(r.tree.people[ids.me].parents, [ids.mummy], 'Me keeps the known parent');
  assert.ok(!r.tree.people[ids.mummy].spouses.includes(ids.papa));
  const root = ok(removePerson(t, ids.dada)).tree;
  assert.ok(root.people[root.rootId], 'a new start person is chosen');
  const solo = createTree('x', { name: 'Only' });
  assert.equal(removePerson(solo, solo.rootId).error, 'last');
  const un = unlinkSpouse(t, ids.me, ids.wife);
  assert.ok(!un.people[ids.me].spouses.includes(ids.wife) && !un.people[ids.wife].spouses.includes(ids.me));
});
test('Unlink can be undone: the link comes back at its place, and nothing done since is lost (M35)', () => {
  const { t, ids } = family();
  const at = t.people[ids.me].parents.indexOf(ids.papa);
  let u = unlinkParent(t, ids.me, ids.papa);
  assert.deepEqual(u.people[ids.me].parents, [ids.mummy]);
  u = updatePerson(u, ids.papa, { place: 'Kartarpur' });
  const back = relinkParent(u, ids.me, ids.papa, at);
  assert.deepEqual(back.people[ids.me].parents, t.people[ids.me].parents, 'the same order');
  assert.equal(back.people[ids.papa].place, 'Kartarpur');
  // Another father was added meanwhile: Undo does not make a second one.
  const [other] = add(unlinkParent(t, ids.me, ids.papa), ids.me, 'father', { name: 'X' });
  assert.equal(relinkParent(other, ids.me, ids.papa, at), other);
  const s = relinkSpouse(unlinkSpouse(t, ids.dada, ids.dadi), ids.dada, ids.dadi, 0, 0);
  assert.deepEqual([s.people[ids.dada].spouses, s.people[ids.dadi].spouses], [t.people[ids.dada].spouses, t.people[ids.dadi].spouses]);
  assert.equal(relinkSpouse(t, ids.dada, ids.dadi, 0, 0), t, 'already linked');
});
test('a person removed by mistake comes back with every link at its old place; what was done since stays', () => {
  let t = createTree('T', { name: 'Dada', gender: 'm' }); const dada = t.rootId;
  const add = (of, rel, name) => { const r = addRelative(t, of, rel, { name }); assert.ok(r.ok); t = r.tree; return r.id; };
  add(dada, 'wife', 'Dadi'); const son = add(dada, 'son', 'Pita'), wife = add(son, 'wife', 'Mata'), child = add(son, 'son', 'Beta');
  const before = { ...toggleCollapsed(t, son), meId: son }, gone = removePerson(before, son);
  assert.ok(gone.ok && !gone.tree.people[son]);
  const links = (x) => Object.fromEntries(Object.entries(x.people).map(([id, p]) => [id, [p.name, p.parents, p.spouses]]));
  const back = putBack(gone.tree, before, son);
  assert.deepEqual(links(back), links(before)); assert.equal(back.meId, son); assert.ok(back.collapsed.includes(son));
  assert.equal(putBack(before, before, son), before, 'still there: nothing changes');
  const renamed = updatePerson(gone.tree, wife, { name: 'Mata Ji' }), later = putBack(renamed, before, son);
  assert.equal(later.people[wife].name, 'Mata Ji'); assert.ok(later.people[child].parents.includes(son) && later.people[son].parents.includes(dada));
});
test('person details and the notes timeline', () => {
  let { t, ids } = family();
  t = updatePerson(t, ids.me, { phone: '+91 98765-43210 ext<script>', place: '  Kartarpur ', born: '1985-02-30', died: 'soon', nickname: 'Pinku' });
  const me = t.people[ids.me];
  assert.equal(me.phone, '+91 98765-43210 ');
  assert.equal(me.place, 'Kartarpur');
  assert.equal(me.born, '', 'no such date');
  assert.equal(me.died, '');
  assert.equal(me.name, 'Me', 'fields not passed keep their value');
  t = addNote(t, ids.me, '2024', 'Visited in 2024', 'n1');
  t = addNote(t, ids.me, '2025-10-21', 'Spoke on Diwali', 'n2');
  t = addNote(t, ids.me, '', 'Undated note', 'n3');
  t = addNote(t, ids.me, '2025-01-01', '   ', 'n4');
  assert.deepEqual(t.people[ids.me].notes.map((x) => x.id), ['n2', 'n1', 'n3'], 'newest first, undated last, empty dropped');
  t = removeNote(t, ids.me, 'n1');
  assert.deepEqual(t.people[ids.me].notes.map((x) => x.id), ['n2', 'n3']);
  assert.equal(cleanDate('2024-02-29'), '2024-02-29');
  assert.equal(cleanDate('2023-02-29'), '');
  assert.equal(cleanDate('1950-07'), '1950-07');
  // Day first, as people write it here, is kept the same way and shown day first again.
  for (const v of ['02-03-1950', '2/3/1950', '2.3.1950']) assert.equal(cleanDate(v), '1950-03-02');
  assert.equal(cleanDate('31-02-1950'), '');
  assert.equal(cleanDate('3-1950'), '');
  for (const v of ['1950-03-02', '1950', '1950-07', '']) assert.equal(cleanDate(dateText(v)), v);
  const now = new Date(2026, 9, 26);
  assert.equal(dateProblem('1950', '2010-05-01', now), null);
  assert.equal(dateProblem('1950-06', '1950', now), null, 'same year, finer date: not known to be out of order');
  assert.equal(dateProblem('1960', '1950', now), 'order');
  assert.equal(dateProblem('1960-03-02', '1960-03-01', now), 'order');
  assert.equal(dateProblem('2027', '', now), 'future');
  assert.equal(dateProblem('', '2026-10-27', now), 'future');
  assert.equal(dateProblem('2026-10-26', '', now), null, 'born today is fine');
  assert.equal(dateProblem('not a date', '1950', now), null, 'bad dates are reported separately');
  assert.equal(lifeYears({ ...me, born: '1932-05-01', died: '2010' }), '1932 – 2010');
  assert.equal(lifeYears({ ...me, born: '', died: '' }), '');
});
test('saving the edit form changes only the boxes that were changed (H19)', () => {
  let { t, ids } = family();
  t = updatePerson(t, ids.me, { gurmukhi: 'ਗੁਰਦੇਵ ਸਿੰਘ', place: 'Kartarpur', phone: '12345', photo: 'file:///a.jpg' });
  const before = t.people[ids.me];
  // A form that opened before the person was there is all blanks. Untouched blanks change nothing.
  assert.deepEqual(changedFields(formOf({}), formOf({})), {});
  assert.deepEqual(updatePerson(t, ids.me, changedFields(formOf({}), { ...formOf({}), nickname: 'Pinku' })).people[ids.me], { ...before, nickname: 'Pinku' });
  // A box the person emptied is emptied; the rest stays.
  const filled = formOf(before);
  assert.deepEqual(changedFields(filled, { ...filled, phone: '' }), { phone: '' });
  assert.deepEqual(updatePerson(t, ids.me, changedFields(filled, { ...filled, phone: '' })).people[ids.me], { ...before, phone: '' });
});
test('children come in birth order', () => {
  const { t, ids } = family();
  assert.deepEqual(childrenOf(t, ids.dada).map((x) => t.people[x].name), ['Taya', 'Papa', 'Bhua', 'Chacha']);
});

// ---------- Punjabi relation names ----------
test('grandparents: dada, dadi, nana, nani', () => {
  const { t, ids } = family();
  const r = relationsFrom(t, ids.me);
  assert.equal(term(r, ids.dada), 'Dada ji');
  assert.equal(term(r, ids.dadi), 'Dadi ji');
  assert.equal(term(r, ids.nana), 'Nana ji');
  assert.equal(term(r, ids.nani), 'Nani ji');
  assert.equal(r.get(ids.nani).english, "Mother's mother");
  assert.equal(r.get(ids.dada).term.pa, 'ਦਾਦਾ ਜੀ');
  assert.equal(term(r, ids.papa), 'Pita ji');
  assert.equal(r.get(ids.me).path, '', 'the selected person');
});
test('uncles and aunts: taya (elder), chacha (younger), bua, mama, masi and their spouses', () => {
  const { t, ids } = family();
  const r = relationsFrom(t, ids.me);
  assert.equal(term(r, ids.taya), 'Taya ji');
  assert.equal(term(r, ids.chacha), 'Chacha ji');
  assert.equal(term(r, ids.tai), 'Tai ji');
  assert.equal(term(r, ids.bhua), 'Bhua ji');
  assert.equal(term(r, ids.phuphar), 'Phuphar ji');
  assert.equal(term(r, ids.mama), 'Mama ji');
  assert.equal(term(r, ids.masi), 'Masi ji');
  assert.equal(r.get(ids.chacha).english, "Father's brother");
  // Without birth years elder or younger is unknown, so both names are given.
  const t2 = updatePerson(t, ids.chacha, { born: '' });
  assert.equal(term(relationsFrom(t2, ids.me), ids.chacha), 'Taya ji / Chacha ji');
});
test('cousins, nephews and nieces, grandchildren', () => {
  const { t, ids } = family();
  const r = relationsFrom(t, ids.me);
  assert.equal(term(r, ids.cousin), 'Phupheri bhain');
  assert.equal(term(r, ids.grandson), 'Pota');
  assert.equal(term(r, ids.son), 'Puttar');
  assert.equal(term(r, ids.brother), 'Bhra');
  const fromTaya = relationsFrom(t, ids.taya);
  assert.equal(term(fromTaya, ids.me), 'Bhateeja');
  assert.equal(term(fromTaya, ids.sister), 'Bhateeji');
  const fromBhua = relationsFrom(t, ids.bhua);
  assert.equal(term(fromBhua, ids.me), 'Bhateeja', "a brother's son");
  const fromMama = relationsFrom(t, ids.mama);
  assert.equal(term(fromMama, ids.me), 'Bhanja');
  assert.equal(term(fromMama, ids.sister), 'Bhanji');
  const fromCousin = relationsFrom(t, ids.cousin);
  assert.equal(term(fromCousin, ids.me), 'Mamera bhra', "her mother's brother's son");
  const fromDada = relationsFrom(t, ids.dada);
  assert.equal(term(fromDada, ids.me), 'Pota');
  assert.equal(term(fromDada, ids.son), 'Parpota');
  assert.equal(term(relationsFrom(t, ids.nana), ids.me), 'Dohta');
});
test('in-laws from the point of view of the wife and of the parents', () => {
  const { t, ids } = family();
  const w = relationsFrom(t, ids.wife);
  assert.equal(term(w, ids.papa), 'Sauhra ji');
  assert.equal(term(w, ids.mummy), 'Sass ji');
  assert.equal(term(w, ids.brother), 'Deor', "husband's younger brother");
  assert.equal(term(w, ids.sister), 'Nanaan');
  assert.equal(term(w, ids.me), 'Pati');
  const m = relationsFrom(t, ids.mummy);
  assert.equal(term(m, ids.wife), 'Nooh');
  assert.equal(term(m, ids.papa), 'Pati');
  // The brother marries: from Me she is bharjai; from the wife she is darani (younger brother's wife).
  let t2, bw; [t2, bw] = add(t, ids.brother, 'spouse', { name: 'Brother wife', gender: 'f' });
  assert.equal(term(relationsFrom(t2, ids.me), bw), 'Bharjai');
  assert.equal(term(relationsFrom(t2, ids.wife), bw), 'Darani');
  // The sister marries: jija to Me, and his father is kurham to Papa.
  let sh, shf; [t2, sh] = add(t2, ids.sister, 'spouse', { name: 'Jija', gender: 'm' });
  [t2, shf] = add(t2, sh, 'father', { name: 'Jija father' });
  assert.equal(term(relationsFrom(t2, ids.me), sh), 'Jija ji');
  assert.equal(term(relationsFrom(t2, ids.papa), sh), 'Jawai');
  assert.equal(term(relationsFrom(t2, ids.papa), shf), 'Kurham');
  assert.equal(term(relationsFrom(t2, sh), ids.brother), 'Saala');
});
test('unknown gender gives both names; far relations get an English path and no term', () => {
  let { t, ids } = family();
  let kid; [t, kid] = add(t, ids.brother, 'child', { name: 'Baby' });
  const r = relationsFrom(t, ids.me);
  assert.equal(term(r, kid), 'Bhateeja / Bhateeji');
  assert.equal(r.get(kid).english, "Brother's child");
  let far; [t, far] = add(t, ids.cousin, 'son', { name: 'Far' });
  const r2 = relationsFrom(t, ids.grandson);
  assert.equal(r2.get(far).term, null);
  assert.ok(r2.get(far).english.length > 0);
  let alone; [t, alone] = [createTree('y', { name: 'Alone' }), null];
  assert.equal(relationsFrom(t, 'nobody').size, 0);
});
test('every Gurmukhi relation word is Gurmukhi and every one has a Roman spelling', () => {
  for (const [k, v] of Object.entries(TERMS)) {
    assert.match(v.pa, /^[਀-੿ ]+$/, k);
    assert.ok(/^[A-Z][a-z ]+$/.test(v.roman), k);
  }
});

// ---------- tree view ----------
test('rows are generations; children sit under their parents, spouses beside them', () => {
  const { t, ids } = family();
  const L = layout(t, ids.dada, []);
  assert.equal(L.visible, Object.keys(t.people).length);
  const names = (r) => L.rows[r].groups.flatMap((g) => g.members.map((m) => t.people[m.id].name));
  assert.deepEqual(names(0), ['Dada', 'Dadi', 'Nana', 'Nani'], 'the start person first, each with their spouse');
  assert.equal(L.gen.get(ids.me), L.gen.get(ids.brother));
  assert.equal(L.gen.get(ids.me), L.gen.get(ids.wife));
  assert.equal(L.gen.get(ids.papa) + 1, L.gen.get(ids.me));
  assert.equal(L.gen.get(ids.mama), L.gen.get(ids.papa));
  const g = L.rows[L.gen.get(ids.me)].groups.find((x) => x.members.some((m) => m.id === ids.me));
  assert.deepEqual(g.parents.sort(), [ids.papa, ids.mummy].sort());
  const m = g.members.findIndex((x) => x.id === ids.me);
  assert.deepEqual(g.members[m + 1], { id: ids.wife, spouse: true });
});
test('collapsing a person hides their branch (with married-in spouses); the start person always shows', () => {
  let { t, ids } = family();
  t = toggleCollapsed(t, ids.papa);
  const L = layout(t, ids.dada);
  for (const x of ['me', 'brother', 'sister', 'wife', 'son', 'grandson']) assert.ok(!L.gen.has(ids[x]), x + ' hidden');
  assert.ok(L.gen.has(ids.papa) && L.gen.has(ids.mummy) && L.gen.has(ids.chacha));
  assert.equal(L.hiddenUnder.get(ids.papa), 5, 'me, brother, sister, son, grandson');
  const fromMe = layout(t, ids.me);
  assert.ok(fromMe.gen.has(ids.me) && fromMe.gen.has(ids.son), 'start person and their branch still show');
  assert.ok(!fromMe.gen.has(ids.brother));
  t = toggleCollapsed(t, ids.papa);
  assert.equal(layout(t, ids.dada).visible, Object.keys(t.people).length);
});
test('people not linked to the start person are shown in their own section', () => {
  let { t } = family();
  const loose = createTree('z', { name: 'Loose' }, 1, { tree: 'z', person: 'loose' }).people.loose;
  t = { ...t, people: { ...t.people, loose: { ...loose, added: 999 } } };
  const L = layout(t);
  const last = L.rows[L.rows.length - 1];
  assert.equal(last.apart, true);
  assert.equal(last.groups[0].members[0].id, 'loose');
});
// 500 people: 5 children each for 4 generations from one couple.
function bigTree(size = 500) {
  let t = createTree('Big', { name: 'Root', gender: 'm', born: '1900' }, 1, { tree: 'big', person: 'r' });
  let id; [t, id] = add(t, 'r', 'spouse', { name: 'Root wife' });
  const q = ['r'];
  let made = 2;
  while (made < size) {
    const p = q.shift();
    for (let i = 0; i < 5 && made < size; i++) { let c; [t, c] = add(t, p, i % 2 ? 'daughter' : 'son', { name: 'P' + made, born: String(1900 + made) }); made++; q.push(c); }
  }
  return t;
}
test('a tree of 500 people lays out quickly and folds down to a small visible part', () => {
  const t = bigTree(500);
  assert.equal(Object.keys(t.people).length, 500);
  let s = performance.now();
  const full = layout(t);
  const ms = performance.now() - s;
  assert.equal(full.visible, 500);
  assert.ok(ms < 200, `layout took ${ms.toFixed(1)} ms`);
  s = performance.now();
  const folded = autoCollapse(t, t.rootId, 80);
  const L = layout(t, t.rootId, folded);
  assert.ok(L.visible <= 80 && L.visible > 20, 'visible: ' + L.visible);
  assert.ok(performance.now() - s < 500);
  s = performance.now();
  const r = relationsFrom(t, t.rootId);
  assert.equal(r.size, 500);
  assert.ok(performance.now() - s < 200, 'relation names for 500 people');
  assert.deepEqual(autoCollapse(createTree('s', { name: 'S' })), [], 'small trees stay open');
});

test('only the cards near the screen are drawn in a wide generation', () => {
  // 300 cards 100 wide with 10 between: card i spans i*110 .. i*110+100
  assert.deepEqual(visibleSlice(300, 0, 100, 10, 0, 500), [0, 5]);
  assert.deepEqual(visibleSlice(300, 0, 100, 10, 1000, 2000), [9, 19], 'card 8 ends at 980, card 19 starts at 2090');
  assert.deepEqual(visibleSlice(300, 0, 100, 10, 985, 990), [0, 0], 'the gap between two cards');
  assert.deepEqual(visibleSlice(3, 5000, 100, 10, 0, 1000), [0, 0], 'a group off to the right');
  assert.deepEqual(visibleSlice(3, 0, 100, 10, 5000, 6000), [0, 0], 'a group off to the left');
  assert.deepEqual(visibleSlice(300, 50, 100, 10, -1000, 99999), [0, 300]);
  // A 500-person tree with every branch open: its widest row draws a screenful, not every card.
  const t = bigTree(500);
  const widest = Math.max(...layout(t, t.rootId, []).rows.map((r) => r.groups.reduce((s, g) => s + g.members.length, 0)));
  assert.ok(widest > 300);
  const [a, b] = visibleSlice(widest, 16, 132, 8, 0, 3 * 400);
  assert.ok(b - a <= 10, `drew ${b - a} of ${widest}`);
});

// ---------- search ----------
test('search by English, Gurmukhi, nickname or place; best matches first', () => {
  let { t, ids } = family();
  t = updatePerson(t, ids.me, { name: 'Harpreet Singh', gurmukhi: 'ਹਰਪ੍ਰੀਤ ਸਿੰਘ', nickname: 'Happy', place: 'Jalandhar' });
  t = updatePerson(t, ids.brother, { name: 'Amar Harpreet', place: 'Ludhiana' });
  assert.deepEqual(searchPeople(t, 'harp'), [ids.me, ids.brother]);
  assert.deepEqual(searchPeople(t, 'ਹਰਪ੍ਰੀਤ'), [ids.me]);
  assert.deepEqual(searchPeople(t, 'happy'), [ids.me]);
  assert.deepEqual(searchPeople(t, 'ludhi'), [ids.brother]);
  assert.deepEqual(searchPeople(t, '   '), []);
});

// ---------- backup files ----------
test('export and import give back the same tree under a new id, without photos', () => {
  let { t, ids } = family();
  t = updatePerson(t, ids.me, { photo: 'file:///data/user/0/app/files/familytree/me.jpg', phone: '12345' });
  t = addNote(t, ids.me, '2025-10-21', 'Spoke on Diwali', 'n1');
  const file = exportTree(t, new Date('2026-10-25T10:00:00Z'));
  assert.equal(file.format, FILE_FORMAT);
  assert.ok(!('photo' in file.tree.people[ids.me]));
  const text = JSON.stringify(file);
  const r = parseImport(text, 'new-id');
  assert.ok(r.ok);
  assert.equal(r.tree.id, 'new-id');
  assert.equal(r.dropped, 0);
  assert.equal(r.tree.people[ids.me].photo, '');
  const strip = (tree) => Object.fromEntries(Object.entries(tree.people).map(([k, p]) => [k, { ...p, photo: '' }]));
  assert.deepEqual(r.tree.people, strip(t));
  assert.equal(r.tree.rootId, t.rootId);
  assert.equal(backupFileName(t, new Date('2026-10-25T10:00:00Z')), 'family-tree-narang-family-2026-10-25.json');
  assert.equal(backupFileName(t, new Date(2026, 10, 1, 0, 30)), 'family-tree-narang-family-2026-11-01.json', 'named for the local day, not UTC (audit L1)');
});
test('import refuses files that are not trees and repairs bad ones', () => {
  assert.deepEqual(parseImport('not json'), { ok: false, error: 'notJson' });
  assert.deepEqual(parseImport('[]'), { ok: false, error: 'notTree' });
  assert.deepEqual(parseImport('{"people":{}}'), { ok: false, error: 'notTree' });
  assert.deepEqual(parseImport(JSON.stringify({ format: FILE_FORMAT, version: 9, tree: {} })), { ok: false, error: 'newer' });
  const bad = {
    name: '<b>Bad</b>', rootId: 'nobody',
    people: {
      a: { name: 'A', parents: ['c', 'ghost'], spouses: ['b', 'b', 'a'] },
      b: { name: 'B', gender: 'x', born: 'yesterday', notes: [{ text: 'hi', date: '2020' }, null, { text: '' }], photo: 'javascript:alert(1)' },
      c: { name: 'C', parents: ['a'] }, // a -> c -> a is a loop
      d: { name: 'D', parents: ['a', 'b', 'c'] },
      __proto__: { name: 'evil' },
      e: 'not a person',
    },
  };
  const r = parseImport(JSON.stringify(bad));
  assert.ok(r.ok);
  const p = r.tree.people;
  assert.deepEqual(Object.keys(p).sort(), ['a', 'b', 'c', 'd']);
  assert.equal(r.tree.rootId, 'a');
  assert.ok(!(isAncestor(r.tree, 'a', 'a') || isAncestor(r.tree, 'c', 'c')), 'loop broken');
  assert.ok(r.dropped >= 2, 'ghost parent and one loop link dropped');
  assert.deepEqual(p.a.spouses, ['b']);
  assert.deepEqual(p.b.spouses, ['a'], 'spouses kept on both sides');
  assert.equal(p.b.gender, ''); assert.equal(p.b.born, ''); assert.equal(p.b.photo, '');
  assert.equal(p.b.notes.length, 1);
  assert.equal(p.d.parents.length, 2, 'at most two parents');
  // People given as a list work too.
  const r2 = parseImport(JSON.stringify({ people: [{ id: 'x', name: 'X' }, { id: 'y', name: 'Y', parents: ['x'] }] }));
  assert.ok(r2.ok && r2.tree.people.y.parents[0] === 'x');
});
test('saved data: missing or broken data gives an empty start, trees and settings come back', () => {
  assert.deepEqual(parseState(null), EMPTY_STATE);
  assert.deepEqual(parseState('{oops'), EMPTY_STATE);
  assert.deepEqual(parseState('7'), EMPTY_STATE);
  const { t } = family();
  const s = parseState(JSON.stringify({ version: 1, trees: [t, t, { people: 3 }], prefs: { largeText: true, highContrast: 'yes' } }));
  assert.equal(s.trees.length, 1, 'duplicate and bad trees dropped');
  assert.deepEqual(s.trees[0].people, t.people);
  assert.deepEqual(s.prefs, { largeText: true, highContrast: false, phonesInPrint: false });
});
test('a parent not filled in yet makes nobody a half brother or sister', () => {
  let t = createTree('x', { name: 'Me', gender: 'm' }), dad, sis, mum;
  const me = t.rootId;
  [t, dad] = add(t, me, 'father', { name: 'Dad' });
  [t, sis] = add(t, me, 'sister', { name: 'Sister' });
  [t, mum] = add(t, me, 'mother', { name: 'Mum' });
  assert.deepEqual([t.people[me].parents, t.people[sis].parents], [[dad, mum], [dad]]);
  assert.deepEqual(siblingsOf(t, me), [{ id: sis, half: false }]);
  assert.equal(relationsFrom(t, me).get(sis).english, 'Sister');
  let other; [t, other] = add(t, sis, 'mother', { name: 'Second wife' });
  assert.deepEqual([siblingsOf(t, me), t.people[sis].parents], [[{ id: sis, half: true }], [dad, other]]);
  assert.equal(relationsFrom(t, me).get(sis).english, 'Half-sister');
});
test('a father added after a brother takes the place of the parent with no name, and the mother still fits', () => {
  let t = createTree('x', { name: 'Me', gender: 'm' }), bro, dad, mum;
  const me = t.rootId;
  [t, bro] = add(t, me, 'brother', { name: 'Brother' });
  const blank = t.people[me].parents[0];
  t = { ...t, rootId: blank };
  [t, dad] = add(t, me, 'father', { name: 'Dad' });
  assert.deepEqual([t.people[me].parents, t.people[bro].parents, t.people[blank], t.rootId], [[dad], [dad], undefined, dad]);
  [t, mum] = add(t, me, 'mother', { name: 'Mum' });
  assert.deepEqual(t.people[me].parents, [dad, mum]);
  // Somebody of whom anything is known is kept.
  let u = createTree('x', { name: 'Me' }), b2, d2; [u, b2] = add(u, u.rootId, 'brother', { name: 'B' });
  const known = u.people[b2].parents[0];
  u = updatePerson(u, known, { place: 'Lahore' });
  [u, d2] = add(u, u.rootId, 'father', { name: 'Dad' });
  assert.deepEqual(u.people[u.rootId].parents, [known, d2]);
});
test('a copy opened beside its own tree has a name of its own', () => {
  assert.equal(freeName('Narang', []), 'Narang');
  assert.equal(freeName('Narang', [{ name: 'Narang' }]), 'Narang (2)');
  assert.equal(freeName('Narang', [{ name: 'Narang (2)' }, { name: 'Narang' }]), 'Narang (3)');
});
test('the printable page lists every generation, escapes names and leaves phones out unless asked', () => {
  let { t, ids } = family();
  t = updatePerson(t, ids.me, { name: '<img src=x onerror=alert(1)>', phone: '98765' });
  const html = printHtml(t, { now: new Date('2026-10-25') });
  assert.ok(!html.includes('<img'));
  assert.ok(html.includes('&lt;img'));
  assert.ok(!html.includes('98765'));
  assert.ok(printHtml(t, { phones: true }).includes('98765'));
  assert.equal((html.match(/<h2>/g) || []).length, layout(t, t.rootId, []).rows.length);
  assert.ok(html.includes('Children of'));
  assert.ok(html.includes('25-10-2026'), 'the date as the app writes dates');
});
test('limits: a full tree refuses more people', () => {
  const people = {};
  for (let i = 0; i < MAX_PEOPLE; i++) people['p' + i] = { name: 'P' + i };
  const r = parseImport(JSON.stringify({ people: { ...people, extra: { name: 'Extra' } } }));
  assert.ok(r.ok);
  assert.equal(Object.keys(r.tree.people).length, MAX_PEOPLE);
  assert.equal(addRelative(r.tree, 'p0', 'son', { name: 'One more' }).error, 'full');
  assert.equal(indexTree(r.tree).children.size, 0);
});
test('Hindi: every relation name has a Hindi word, and the family path reads in Punjabi and Hindi', () => {
  for (const [k, v] of Object.entries(TERMS)) assert.ok(v.hi && /[ऀ-ॿ]/.test(v.hi), 'no Hindi word for ' + k);
  const r = { path: 'F.B>.S', english: "Father's brother's son", half: false, term: null };
  assert.equal(relationPath(r, 'en'), "Father's brother's son");
  assert.match(relationPath(r, 'hi'), /^पिता के भाई का बेटा$/);
  assert.match(relationPath(r, 'pa'), /^ਪਿਤਾ ਦੇ ਭਰਾ ਦਾ ਪੁੱਤਰ$/);
  assert.equal(relationPath({ path: '', english: '', half: false, term: null }, 'hi'), '');
});
test('Punjabi and Hindi word sets have every line English has', () => {
  const same = (a, b, where) => {
    assert.deepEqual(Object.keys(a).sort(), Object.keys(b).sort(), where);
    for (const k of Object.keys(a)) {
      assert.equal(typeof a[k], typeof b[k], where + '.' + k);
      if (typeof a[k] === 'string') assert.ok(b[k].trim(), where + '.' + k + ' is empty');
      else if (typeof a[k] === 'object') same(a[k], b[k], where + '.' + k);
      else assert.equal(a[k].length, b[k].length, where + '.' + k);
    }
  };
  same(S, PA, 'PA'); same(S, HI, 'HI');
  assert.equal(PA.generation(2), 'ਪੀੜ੍ਹੀ 2');
  assert.equal(HI.people(3), '3 व्यक्ति');
  assert.equal(HI.addTitle('बेटा', 'Gurpreet'), 'Gurpreet का बेटा जोड़ें');
});
test('a photo is found by its file name: an iPhone changes the folder on every update', () => {
  assert.equal(photoName('file:///var/mobile/Containers/Data/Application/OLD-ID/Documents/familytree-photos/p1-1766000000000.jpg'), 'p1-1766000000000.jpg');
  for (const other of ['', 'data:image/jpeg;base64,AA/familytree-photos/x.jpg', 'file:///cache/x.jpg', 'file:///familytree-photos/../x.jpg']) assert.equal(photoName(other), '', other);
});
test('a date that is wrong opens the folded details it stands in, so Save never does nothing in silence', () => {
  const read = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
  assert.match(read('../../app/familytree/edit.tsx'), /<More label=\{S\.moreDetails\} startOpen=\{detailed\} wrong=\{err\.born \|\| err\.died \? err : undefined\}>/);
  assert.match(read('./components.tsx'), /useEffect\(\(\) => \{ if \(wrong\) setOpen\(true\); \}, \[wrong\]\);/);
});

test('Start the tree from this person leads to the tree, and Remove and Save lead on even on a page opened by its address', () => {
  const page = readFileSync(new URL('../../app/familytree/person.tsx', import.meta.url), 'utf8');
  assert.match(page, /const toTree = \(\) => router\.dismissTo\(\{ pathname: '\/familytree\/tree', params: \{ id: tree\.id \} \}\);/);
  assert.match(page, /rootId: p\.id, collapsed: \[\] \}\); toTree\(\);/);
  assert.doesNotMatch(page + readFileSync(new URL('../../app/familytree/edit.tsx', import.meta.url), 'utf8'), /router\.back\(\)/, 'on a page opened by its address Back is Home');
});

test('labels keep to one script, and a box shows Punjabi and Hindi in their own letters', () => {
  assert.deepEqual([HI.addGurmukhi, HI.nameGurmukhi].filter((x) => /[\u0A00-\u0A7F]/.test(x)), [], 'the label font has no Gurmukhi beside Hindi');
  assert.doesNotMatch(PA.nameGurmukhi, /\(/, 'the word was there twice');
  assert.match(readFileSync(new URL('./components.tsx', import.meta.url), 'utf8'), /typo\('body', value \|\| placeholder\)\.fontFamily/);
});

console.log(`\n${n} family tree tests passed`);
