// Family tree: people, relations, loop checks, the generations layout, Punjabi relation labels and backup files.
// Pure functions only (no React, no storage), so src/familytree/logic.test.mjs can run them in Node.
// Everything stays on the phone; nothing here talks to a server.

// ---------- shapes ----------
export type Gender = 'm' | 'f' | '';
export type Note = { id: string; date: string; text: string }; // date: YYYY, YYYY-MM or YYYY-MM-DD
export type Person = {
  id: string;
  name: string; // English
  gurmukhi: string;
  nickname: string;
  gender: Gender;
  born: string; // YYYY, YYYY-MM or YYYY-MM-DD, or ''
  died: string;
  place: string; // village or city
  phone: string;
  photo: string; // a file on this phone (or a data: URI on the web), never uploaded
  parents: string[]; // at most two
  spouses: string[]; // kept on both sides
  notes: Note[];
  added: number; // order people were added, used when birth years are unknown
};
export type Tree = {
  id: string;
  name: string;
  rootId: string; // the tree is drawn from this person
  meId: string; // relation names are from this person's point of view
  collapsed: string[]; // people whose descendants are hidden in the tree view
  people: Record<string, Person>;
  created: number;
  updated: number;
};
export type Prefs = { largeText: boolean; highContrast: boolean; phonesInPrint: boolean };
export type FamilyState = { version: 1; trees: Tree[]; prefs: Prefs };
export type PersonInput = Partial<Pick<Person, 'name' | 'gurmukhi' | 'nickname' | 'gender' | 'born' | 'died' | 'place' | 'phone' | 'photo'>>;

export const MAX_PEOPLE = 5000;
export const MAX_NOTES = 500;
export const FILE_FORMAT = 'sangat-saathi-familytree';
export const EMPTY_PREFS: Prefs = { largeText: false, highContrast: false, phonesInPrint: false };
export const EMPTY_STATE: FamilyState = { version: 1, trees: [], prefs: EMPTY_PREFS };

let counter = 0;
export const newId = (prefix = 'p') => `${prefix}${Date.now().toString(36)}${(counter++ % 1296).toString(36).padStart(2, '0')}${Math.random().toString(36).slice(2, 6)}`;

// ---------- cleaning ----------
const str = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');
// A year, year-month or full date that really exists, between 1000 and 2200. Anything else is dropped.
export function cleanDate(v: unknown): string {
  // Day first, as people here write it (02-03-1950, 2/3/1950), becomes 1950-03-02, the way a date is kept.
  const own = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/.exec(str(v, 10));
  const s = own ? `${own[3]}-${own[2].padStart(2, '0')}-${own[1].padStart(2, '0')}` : str(v, 10);
  const m = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/.exec(s);
  if (!m) return '';
  const y = Number(m[1]);
  if (y < 1000 || y > 2200) return '';
  if (m[2] == null) return m[1];
  const mo = Number(m[2]);
  if (mo < 1 || mo > 12) return '';
  if (m[3] == null) return `${m[1]}-${m[2]}`;
  const d = Number(m[3]);
  const days = new Date(Date.UTC(y, mo, 0)).getUTCDate();
  return d >= 1 && d <= days ? s : '';
}
// A kept date as it is written in a box and on a note: 1950-03-02 is 02-03-1950; a year or a month stays as it is.
export const dateText = (iso: string) => iso.replace(/^(\d{4})-(\d{2})-(\d{2})$/, '$3-$2-$1');
// Two cleaned dates in order, compared only as finely as both are known: 1950 is not before 1950-06.
const before = (a: string, b: string) => { const n = Math.min(a.length, b.length); return a.slice(0, n) < b.slice(0, n); };
// A problem with born / died that each look like real dates: a date still to come, or death before birth.
export function dateProblem(born: string, died: string, now = new Date()): 'future' | 'order' | null {
  const b = cleanDate(born), d = cleanDate(died);
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  if ((b && before(today, b)) || (d && before(today, d))) return 'future';
  if (b && d && before(d, b)) return 'order';
  return null;
}
export const yearOf = (d: string) => (/^\d{4}/.test(d) ? Number(d.slice(0, 4)) : null);
const cleanGender = (v: unknown): Gender => (v === 'm' || v === 'f' ? v : '');
const cleanPhone = (v: unknown) => str(v, 30).replace(/[^\d+\-() ]/g, '');
const cleanPhoto = (v: unknown) => {
  const s = typeof v === 'string' ? v.trim() : '';
  return /^(file|content|ph|assets-library):/.test(s) || /^data:image\/(jpeg|png|webp);base64,/.test(s) ? s : '';
};
export function cleanInput(input: PersonInput): Required<PersonInput> {
  return {
    name: str(input.name, 80), gurmukhi: str(input.gurmukhi, 80), nickname: str(input.nickname, 60), gender: cleanGender(input.gender),
    born: cleanDate(input.born), died: cleanDate(input.died), place: str(input.place, 80), phone: cleanPhone(input.phone), photo: cleanPhoto(input.photo),
  };
}
function cleanNote(n: unknown): Note | null {
  if (!n || typeof n !== 'object') return null;
  const o = n as Record<string, unknown>;
  const text = typeof o.text === 'string' ? o.text.trim().slice(0, 1000) : '';
  if (!text) return null;
  return { id: str(o.id, 40) || newId('n'), date: cleanDate(o.date), text };
}
export const sortNotes = (notes: Note[]) => [...notes].sort((a, b) => (b.date || '0').localeCompare(a.date || '0'));

export function makePerson(id: string, input: PersonInput, added: number): Person {
  return { id, ...cleanInput(input), parents: [], spouses: [], notes: [], added };
}

// Adding or editing someone: one name is enough, in English or in Gurmukhi (M35).
export const nameMissing = (input: PersonInput) => !str(input.name, 80) && !str(input.gurmukhi, 80);

// The name to show; '' when no name is known (the screen then says so).
export const displayName = (p: Person | undefined) => (p ? p.name || p.gurmukhi || p.nickname : '');
// "1932 – 2010", "Born 1960", "Died 1990" or ''. `w` gives the words Born and Died in the app language (strings.ts).
export function lifeYears(p: Person, w: { born: string; died: string } = { born: 'Born', died: 'Died' }) {
  const b = yearOf(p.born), d = yearOf(p.died);
  if (b && d) return `${b} – ${d}`;
  if (b) return `${w.born} ${b}`;
  if (d) return `${w.died} ${d}`;
  return '';
}

// ---------- trees ----------
export function createTree(name: string, first: PersonInput, now = Date.now(), ids = { tree: newId('t'), person: newId() }): Tree {
  const p = makePerson(ids.person, first, 0);
  return { id: ids.tree, name: str(name, 60) || 'My family', rootId: p.id, meId: p.id, collapsed: [], people: { [p.id]: p }, created: now, updated: now };
}
const touch = (t: Tree, people: Record<string, Person>, extra: Partial<Tree> = {}): Tree => ({ ...t, ...extra, people, updated: Date.now() });
const nextAdded = (t: Tree) => Object.values(t.people).reduce((m, p) => Math.max(m, p.added), -1) + 1;

// Children of everyone, in birth order (unknown years last, then the order they were added).
export type Index = { children: Map<string, string[]> };
export function indexTree(t: Tree): Index {
  const children = new Map<string, string[]>();
  for (const p of Object.values(t.people)) for (const par of p.parents) {
    const list = children.get(par);
    if (list) list.push(p.id); else children.set(par, [p.id]);
  }
  const key = (id: string) => { const p = t.people[id]; return [yearOf(p.born) ?? 9999, p.added]; };
  for (const list of children.values()) list.sort((a, b) => { const x = key(a), y = key(b); return x[0] - y[0] || x[1] - y[1]; });
  return { children };
}
export const childrenOf = (t: Tree, id: string, idx = indexTree(t)) => idx.children.get(id) ?? [];
// Brothers and sisters are worked out from shared parents. `half` means that both have two known parents and share only one:
// with a parent not filled in yet nobody knows, and then they are simply brother and sister.
const isHalf = (a: Person, b: Person) => a.parents.length === 2 && b.parents.length === 2 && !a.parents.every((x) => b.parents.includes(x));
export function siblingsOf(t: Tree, id: string, idx = indexTree(t)): { id: string; half: boolean }[] {
  const me = t.people[id];
  if (!me) return [];
  const seen = new Set<string>();
  const out: { id: string; half: boolean }[] = [];
  for (const par of me.parents) for (const c of idx.children.get(par) ?? []) {
    if (c === id || seen.has(c)) continue;
    seen.add(c);
    out.push({ id: c, half: isHalf(me, t.people[c]) });
  }
  return out;
}

// Is `a` an ancestor of `b`? (Walks up from b; safe on bad data.)
export function isAncestor(t: Tree, a: string, b: string): boolean {
  const seen = new Set<string>();
  const stack = [...(t.people[b]?.parents ?? [])];
  while (stack.length) {
    const x = stack.pop() as string;
    if (x === a) return true;
    if (seen.has(x)) continue;
    seen.add(x);
    stack.push(...(t.people[x]?.parents ?? []));
  }
  return false;
}

export type LinkError = 'missing' | 'self' | 'loop' | 'twoParents' | 'sameParent' | 'already' | 'closeFamily' | 'siblingParents' | 'full' | 'last';
export type Result = { ok: true; tree: Tree; id: string } | { ok: false; error: LinkError };
export type Rel = 'son' | 'daughter' | 'child' | 'father' | 'mother' | 'parent' | 'spouse' | 'brother' | 'sister' | 'sibling';
export const REL_GENDER: Record<Rel, Gender> = { son: 'm', daughter: 'f', child: '', father: 'm', mother: 'f', parent: '', spouse: '', brother: 'm', sister: 'f', sibling: '' };
const relKind = (r: Rel) => (r === 'son' || r === 'daughter' || r === 'child' ? 'child' : r === 'father' || r === 'mother' || r === 'parent' ? 'parent' : r === 'spouse' ? 'spouse' : 'sibling');

// Can `parent` become a parent of `child`? Nobody can be their own ancestor, and a child has at most two parents.
export function canAddParent(t: Tree, child: string, parent: string): LinkError | null {
  const c = t.people[child], p = t.people[parent];
  if (!c || !p) return 'missing';
  if (child === parent) return 'self';
  if (c.parents.includes(parent)) return 'already';
  if (c.parents.length >= 2) return 'twoParents';
  if (p.gender && c.parents.some((x) => t.people[x]?.gender === p.gender)) return 'sameParent';
  if (parent === child || isAncestor(t, child, parent)) return 'loop';
  if (c.spouses.includes(parent)) return 'closeFamily';
  return null;
}
export function canAddSpouse(t: Tree, a: string, b: string): LinkError | null {
  if (!t.people[a] || !t.people[b]) return 'missing';
  if (a === b) return 'self';
  if (t.people[a].spouses.includes(b)) return 'already';
  if (isAncestor(t, a, b) || isAncestor(t, b, a)) return 'closeFamily';
  return null;
}

// Copy-on-write helpers: only the people that change are copied.
function withParent(people: Record<string, Person>, child: string, parent: string) {
  people[child] = { ...people[child], parents: [...people[child].parents, parent] };
}
function withSpouse(people: Record<string, Person>, a: string, b: string) {
  if (!people[a].spouses.includes(b)) people[a] = { ...people[a], spouses: [...people[a].spouses, b] };
  if (!people[b].spouses.includes(a)) people[b] = { ...people[b], spouses: [...people[b].spouses, a] };
}

// Links `target` (already in the tree) to `of` as the given relation. For a child, `otherParent` (usually a spouse
// of `of`) becomes the second parent when it can. A sibling gets the same parents; when nobody's parents are known
// yet, a parent with no name is added so the two stay brother and sister. The first father or mother added afterwards takes
// that one's place, for the brothers and sisters too, so there is still room for the other parent.
export function link(t: Tree, of: string, rel: Rel, target: string, otherParent?: string | null): Result {
  const blank = relKind(rel) === 'parent' && of !== target ? t.people[of]?.parents.find((x) => x !== target && isBlank(t.people[x])) : undefined;
  if (!blank) return join(t, of, rel, target, otherParent);
  const without = removePerson(t, blank);
  const r = without.ok ? join(without.tree, of, rel, target) : without;
  if (!r.ok) return r;
  let now = r.tree;
  for (const k of childrenOf(t, blank)) if (k !== of) { const more = join(now, k, rel, target); if (more.ok) now = more.tree; }
  return { ok: true, id: target, tree: { ...now, rootId: t.rootId === blank ? target : t.rootId, meId: t.meId === blank ? target : t.meId } };
}
// The parent with no name that adding a brother or sister makes: nothing at all is known of them.
const isBlank = (p: Person | undefined) => !!p && !displayName(p) && !p.gender && !p.born && !p.died && !p.place && !p.phone && !p.photo && !p.notes.length && !p.parents.length;
function join(t: Tree, of: string, rel: Rel, target: string, otherParent?: string | null): Result {
  if (!t.people[of] || !t.people[target]) return { ok: false, error: 'missing' };
  if (of === target) return { ok: false, error: 'self' };
  const people = { ...t.people };
  const kind = relKind(rel);
  if (kind === 'child') {
    const e = canAddParent(t, target, of);
    if (e) return { ok: false, error: e };
    withParent(people, target, of);
    const t2 = { ...t, people };
    if (otherParent && otherParent !== of && !canAddParent(t2, target, otherParent)) withParent(people, target, otherParent);
  } else if (kind === 'parent') {
    const e = canAddParent(t, of, target);
    if (e) return { ok: false, error: e };
    const other = t.people[of].parents[0];
    withParent(people, of, target);
    // The two parents of one child are linked as spouses, unless that would be a loop.
    if (other && !canAddSpouse({ ...t, people }, other, target)) withSpouse(people, other, target);
  } else if (kind === 'spouse') {
    const e = canAddSpouse(t, of, target);
    if (e) return { ok: false, error: e };
    withSpouse(people, of, target);
  } else {
    const a = t.people[of], b = t.people[target];
    if (siblingsOf(t, of).some((s) => s.id === target)) return { ok: false, error: 'already' };
    if (isAncestor(t, of, target) || isAncestor(t, target, of) || a.spouses.includes(target)) return { ok: false, error: 'closeFamily' };
    if (a.parents.length && b.parents.length) return { ok: false, error: 'siblingParents' };
    let parents = a.parents.length ? a.parents : b.parents;
    let getsParents = a.parents.length ? target : of;
    if (!parents.length) {
      if (Object.keys(people).length >= MAX_PEOPLE) return { ok: false, error: 'full' };
      const pid = newId();
      people[pid] = makePerson(pid, {}, nextAdded(t));
      withParent(people, of, pid);
      parents = [pid];
      getsParents = target;
    } else {
      for (const p of parents) { const e = canAddParent({ ...t, people }, getsParents, p); if (e) return { ok: false, error: e }; }
    }
    for (const p of parents) if (!people[getsParents].parents.includes(p)) withParent(people, getsParents, p);
  }
  return { ok: true, tree: touch(t, people), id: target };
}

// Adds a new person as the given relation of `of`.
export function addRelative(t: Tree, of: string, rel: Rel, input: PersonInput, otherParent?: string | null, id = newId()): Result {
  if (!t.people[of]) return { ok: false, error: 'missing' };
  if (Object.keys(t.people).length >= MAX_PEOPLE) return { ok: false, error: 'full' };
  const gender = input.gender || REL_GENDER[rel];
  const added = { ...t, people: { ...t.people, [id]: makePerson(id, { ...input, gender }, nextAdded(t)) } };
  const r = link(added, of, rel, id, otherParent);
  return r.ok ? { ...r, id } : r;
}

// Who can be linked to `of` as `rel` (for "choose someone already in the tree").
export function linkCandidates(t: Tree, of: string, rel: Rel): string[] {
  return Object.keys(t.people).filter((id) => id !== of && link(t, of, rel, id).ok);
}

export function updatePerson(t: Tree, id: string, input: PersonInput): Tree {
  const p = t.people[id];
  if (!p) return t;
  return touch(t, { ...t.people, [id]: { ...p, ...cleanInput({ ...p, ...input }) } });
}

// The boxes of the edit form for this person.
export type Form = Required<PersonInput>;
export const formOf = (p: Partial<Person>): Form => ({
  name: p.name ?? '', gurmukhi: p.gurmukhi ?? '', nickname: p.nickname ?? '', gender: p.gender ?? '', born: dateText(p.born ?? ''), died: dateText(p.died ?? ''),
  place: p.place ?? '', phone: p.phone ?? '', photo: p.photo ?? '',
});
// Only what the person changed in the form since it was filled in, so a box they never touched is never saved (H19).
export function changedFields(filled: Form, now: Form): PersonInput {
  return Object.fromEntries((Object.keys(filled) as (keyof Form)[]).filter((k) => now[k] !== filled[k]).map((k) => [k, now[k]]));
}

// Takes someone out of the tree and every link to them. Their children stay, with their other parent if known.
export function removePerson(t: Tree, id: string): Result {
  if (!t.people[id]) return { ok: false, error: 'missing' };
  const ids = Object.keys(t.people);
  if (ids.length === 1) return { ok: false, error: 'last' };
  const p = t.people[id];
  const people = { ...t.people };
  delete people[id];
  for (const [k, q] of Object.entries(people)) {
    if (q.parents.includes(id) || q.spouses.includes(id)) people[k] = { ...q, parents: q.parents.filter((x) => x !== id), spouses: q.spouses.filter((x) => x !== id) };
  }
  const near = [...p.parents, ...p.spouses, ...ids.filter((k) => t.people[k].parents.includes(id))].find((k) => people[k]) ?? Object.keys(people)[0];
  return {
    ok: true, id: near,
    tree: touch(t, people, {
      rootId: t.rootId === id ? near : t.rootId, meId: t.meId === id ? near : t.meId,
      collapsed: t.collapsed.filter((x) => x !== id),
    }),
  };
}
// Takes back a removal: the person comes back with every link they had, at its old place. What was done since stays; a link
// that cannot be made any more (another father was added meanwhile) is left out.
export function putBack(now: Tree, before: Tree, id: string): Tree {
  const p = before.people[id];
  if (!p || now.people[id]) return now;
  let t = touch(now, { ...now.people, [id]: { ...p, parents: p.parents.filter((x) => now.people[x]), spouses: [] } });
  p.spouses.forEach((x, i) => { t = relinkSpouse(t, id, x, i, before.people[x]?.spouses.indexOf(id) ?? 0); });
  for (const [k, q] of Object.entries(before.people)) if (q.parents.includes(id)) t = relinkParent(t, k, id, q.parents.indexOf(id));
  return {
    ...t, rootId: before.rootId === id ? id : t.rootId, meId: before.meId === id ? id : t.meId,
    collapsed: before.collapsed.includes(id) ? [...t.collapsed, id] : t.collapsed,
  };
}
// Removes the parent link only (both people stay).
export function unlinkParent(t: Tree, child: string, parent: string): Tree {
  const c = t.people[child];
  if (!c || !c.parents.includes(parent)) return t;
  return touch(t, { ...t.people, [child]: { ...c, parents: c.parents.filter((x) => x !== parent) } });
}
export function unlinkSpouse(t: Tree, a: string, b: string): Tree {
  const x = t.people[a], y = t.people[b];
  if (!x || !y) return t;
  return touch(t, { ...t.people, [a]: { ...x, spouses: x.spouses.filter((s) => s !== b) }, [b]: { ...y, spouses: y.spouses.filter((s) => s !== a) } });
}

// Takes back an Unlink (M35): the link comes back at its old place in the list. Everything else done since stays; when the
// link cannot be made any more (another father was added meanwhile), the tree is left as it is.
export function relinkParent(t: Tree, child: string, parent: string, at: number): Tree {
  if (canAddParent(t, child, parent)) return t;
  const c = t.people[child], parents = [...c.parents];
  parents.splice(at, 0, parent);
  return touch(t, { ...t.people, [child]: { ...c, parents } });
}
export function relinkSpouse(t: Tree, a: string, b: string, atA: number, atB: number): Tree {
  if (canAddSpouse(t, a, b)) return t;
  const put = (p: Person, id: string, at: number): Person => { const spouses = [...p.spouses]; spouses.splice(at, 0, id); return { ...p, spouses }; };
  return touch(t, { ...t.people, [a]: put(t.people[a], b, atA), [b]: put(t.people[b], a, atB) });
}

export function addNote(t: Tree, id: string, date: string, text: string, noteId = newId('n')): Tree {
  const p = t.people[id];
  const n = cleanNote({ id: noteId, date, text });
  if (!p || !n || p.notes.length >= MAX_NOTES) return t;
  return touch(t, { ...t.people, [id]: { ...p, notes: sortNotes([...p.notes, n]) } });
}
export function removeNote(t: Tree, id: string, noteId: string): Tree {
  const p = t.people[id];
  if (!p) return t;
  return touch(t, { ...t.people, [id]: { ...p, notes: p.notes.filter((n) => n.id !== noteId) } });
}

export function toggleCollapsed(t: Tree, id: string): Tree {
  return { ...t, collapsed: t.collapsed.includes(id) ? t.collapsed.filter((x) => x !== id) : [...t.collapsed, id] };
}

// ---------- search ----------
const fold = (s: string) => s.toLowerCase().normalize('NFC');
export function searchPeople(t: Tree, q: string, limit = 50): string[] {
  const s = fold(q.trim());
  if (!s) return [];
  const scored: [number, string][] = [];
  for (const p of Object.values(t.people)) {
    const fields = [p.name, p.gurmukhi, p.nickname].map(fold);
    let score = fields.some((f) => f.startsWith(s)) ? 0 : fields.some((f) => f.split(' ').some((w) => w.startsWith(s))) ? 1 : fields.some((f) => f.includes(s)) ? 2 : fold(p.place).includes(s) ? 3 : -1;
    if (score >= 0) scored.push([score, p.id]);
  }
  scored.sort((a, b) => a[0] - b[0] || displayName(t.people[a[1]]).localeCompare(displayName(t.people[b[1]])));
  return scored.slice(0, limit).map((x) => x[1]);
}

// ---------- tree view: generations as rows, only visible branches ----------
export type Member = { id: string; spouse: boolean }; // spouse: placed next to the person they married
export type Group = { key: string; parents: string[]; members: Member[] };
export type Row = { gen: number; groups: Group[]; apart?: boolean }; // apart: first row of people not linked to the start person
export type Layout = { rows: Row[]; visible: number; gen: Map<string, number>; hiddenUnder: Map<string, number> };

// Everyone below a collapsed person is hidden, except the start person (and those reached only through them).
function hiddenSet(t: Tree, root: string, collapsed: string[], idx: Index) {
  const hidden = new Set<string>();
  const hiddenUnder = new Map<string, number>();
  for (const c of collapsed) {
    if (!t.people[c]) continue;
    const mine = new Set<string>();
    const stack = [...(idx.children.get(c) ?? [])];
    while (stack.length) {
      const x = stack.pop() as string;
      if (x === root || mine.has(x)) continue;
      mine.add(x);
      stack.push(...(idx.children.get(x) ?? []));
    }
    mine.forEach((x) => hidden.add(x));
    hiddenUnder.set(c, mine.size);
  }
  return { hidden, hiddenUnder };
}
const neighbours = (t: Tree, id: string, idx: Index) => {
  const p = t.people[id];
  return [...p.parents, ...p.spouses, ...(idx.children.get(id) ?? [])].filter((x) => t.people[x]);
};

export function layout(t: Tree, rootId = t.rootId, collapsed = t.collapsed, idx = indexTree(t)): Layout {
  const root = t.people[rootId] ? rootId : Object.keys(t.people)[0];
  const { hidden, hiddenUnder } = hiddenSet(t, root, collapsed, idx);
  const gen = new Map<string, number>();
  const rows: Row[] = [];
  const done = new Set<string>(); // everyone in a component already laid out (shown or hidden)
  const starts = [root, ...Object.values(t.people).sort((a, b) => a.added - b.added).map((p) => p.id)];
  for (const start of starts) {
    if (done.has(start) || hidden.has(start)) continue;
    // The whole connected family (hidden people included), so a married-in spouse of a hidden child stays hidden.
    const comp = new Set<string>([start]);
    const q = [start];
    while (q.length) { const x = q.pop() as string; for (const n of neighbours(t, x, idx)) if (!comp.has(n)) { comp.add(n); q.push(n); } }
    comp.forEach((x) => done.add(x));
    // Generations by walking out from the start person through visible people only.
    const g = new Map<string, number>([[start, 0]]);
    const bq = [start];
    for (let i = 0; i < bq.length; i++) {
      const x = bq[i], gx = g.get(x) as number, p = t.people[x];
      const step = (n: string, d: number) => { if (!g.has(n) && !hidden.has(n) && t.people[n]) { g.set(n, gx + d); bq.push(n); } };
      p.parents.forEach((n) => step(n, -1));
      p.spouses.forEach((n) => step(n, 0));
      if (!collapsed.includes(x)) (idx.children.get(x) ?? []).forEach((n) => step(n, 1));
    }
    const min = Math.min(...g.values());
    const base = rows.length;
    const byGen: string[][] = [];
    for (const [id, v] of g) { (byGen[v - min] ??= []).push(id); gen.set(id, base + v - min); }
    const placed = new Set<string>();
    const sameRow = (id: string, r: number) => g.get(id) !== undefined && (g.get(id) as number) - min === r;
    const withSpouses = (id: string, r: number, out: Member[]) => {
      out.push({ id, spouse: false }); placed.add(id);
      for (const s of t.people[id].spouses) if (sameRow(s, r) && !placed.has(s)) { out.push({ id: s, spouse: true }); placed.add(s); }
    };
    let prevOrder: string[] = [];
    byGen.forEach((ids, r) => {
      const groups: Group[] = [];
      if (r === 0) {
        // Top row: the start person's own line first, then everyone else in the order they were added.
        const line = (id: string) => (id === start || isAncestor(t, id, start) ? 0 : 1);
        const top = [...ids].sort((a, b) => line(a) - line(b) || t.people[a].added - t.people[b].added);
        const members: Member[] = [];
        for (const id of top) if (!placed.has(id)) withSpouses(id, r, members);
        groups.push({ key: 'top', parents: [], members });
      } else {
        const byKey = new Map<string, Group>();
        for (const par of prevOrder) for (const c of idx.children.get(par) ?? []) {
          if (placed.has(c) || !sameRow(c, r)) continue;
          const parents = t.people[c].parents.filter((x) => sameRow(x, r - 1));
          const key = [...parents].sort().join('+');
          let grp = byKey.get(key);
          if (!grp) { grp = { key, parents, members: [] }; byKey.set(key, grp); groups.push(grp); }
          withSpouses(c, r, grp.members);
        }
        const rest: Member[] = [];
        for (const id of ids.sort((a, b) => t.people[a].added - t.people[b].added)) if (!placed.has(id)) withSpouses(id, r, rest);
        if (rest.length) groups.push({ key: 'rest', parents: [], members: rest });
      }
      prevOrder = groups.flatMap((x) => x.members.map((m) => m.id));
      rows.push({ gen: rows.length, groups, apart: r === 0 && start !== root ? true : undefined });
    });
  }
  return { rows, visible: gen.size, gen, hiddenUnder };
}

// A wide generation can hold hundreds of cards, so only those near the screen are drawn. Cards of width `w` with
// `gap` between them start at `x0`; returns [from, to) of the cards that overlap left..right, or [0, 0] for none.
// The others are replaced by spacers of the same width, so the scroll width and every position stay the same.
export function visibleSlice(count: number, x0: number, w: number, gap: number, left: number, right: number): [number, number] {
  const step = w + gap;
  const from = Math.max(0, Math.floor((left - x0 - w) / step) + 1);
  const to = Math.min(count, Math.ceil((right - x0) / step));
  return from < to ? [from, to] : [0, 0];
}

// For big trees: fold branches from the deepest generation up until at most `limit` people show.
export function autoCollapse(t: Tree, rootId = t.rootId, limit = 80): string[] {
  const idx = indexTree(t);
  if (layout(t, rootId, [], idx).visible <= limit) return [];
  // Depth below the start person, through children only.
  const depth = new Map<string, number>([[rootId, 0]]);
  const q = [rootId];
  for (let i = 0; i < q.length; i++) for (const c of idx.children.get(q[i]) ?? []) if (!depth.has(c)) { depth.set(c, (depth.get(q[i]) as number) + 1); q.push(c); }
  const maxDepth = Math.max(...depth.values());
  let best: string[] = [rootId];
  for (let d = maxDepth - 1; d >= 0; d--) {
    const fold = [...depth].filter(([id, v]) => v === d && (idx.children.get(id)?.length ?? 0) > 0).map(([id]) => id);
    if (layout(t, rootId, fold, idx).visible <= limit) { best = fold; break; }
  }
  return best;
}

// ---------- Punjabi and Hindi relation names, from one person's point of view ----------
// NEEDS REVIEW BY A PUNJABI SPEAKER: every Gurmukhi word and Roman spelling below (see docs/FAMILY-TREE.md).
// NEEDS REVIEW BY A HINDI SPEAKER: every `hi` word is a new draft (docs/NATIVE-READER-LIST.md, Family tree).
// Path letters: F father, M mother, P parent; S son, D daughter, C child; H husband, W wife, E spouse;
// B brother, Z sister, X sibling. "F.B>" is father's elder brother, "F.B<" his younger brother.
export type Term = { pa: string; hi: string; roman: string };
export const TERMS: Record<string, Term> = {
  F: { pa: 'ਪਿਤਾ ਜੀ', hi: 'पिता जी', roman: 'Pita ji' }, M: { pa: 'ਮਾਤਾ ਜੀ', hi: 'माता जी', roman: 'Mata ji' },
  S: { pa: 'ਪੁੱਤਰ', hi: 'बेटा', roman: 'Puttar' }, D: { pa: 'ਧੀ', hi: 'बेटी', roman: 'Dhee' },
  H: { pa: 'ਪਤੀ', hi: 'पति', roman: 'Pati' }, W: { pa: 'ਪਤਨੀ', hi: 'पत्नी', roman: 'Patni' },
  B: { pa: 'ਭਰਾ', hi: 'भाई', roman: 'Bhra' }, Z: { pa: 'ਭੈਣ', hi: 'बहन', roman: 'Bhain' },
  'F.F': { pa: 'ਦਾਦਾ ਜੀ', hi: 'दादा जी', roman: 'Dada ji' }, 'F.M': { pa: 'ਦਾਦੀ ਜੀ', hi: 'दादी जी', roman: 'Dadi ji' },
  'M.F': { pa: 'ਨਾਨਾ ਜੀ', hi: 'नाना जी', roman: 'Nana ji' }, 'M.M': { pa: 'ਨਾਨੀ ਜੀ', hi: 'नानी जी', roman: 'Nani ji' },
  'F.F.F': { pa: 'ਪੜਦਾਦਾ ਜੀ', hi: 'परदादा जी', roman: 'Pardada ji' }, 'F.F.M': { pa: 'ਪੜਦਾਦੀ ਜੀ', hi: 'परदादी जी', roman: 'Pardadi ji' },
  'M.F.F': { pa: 'ਪੜਨਾਨਾ ਜੀ', hi: 'परनाना जी', roman: 'Parnana ji' }, 'M.F.M': { pa: 'ਪੜਨਾਨੀ ਜੀ', hi: 'परनानी जी', roman: 'Parnani ji' },
  'S.S': { pa: 'ਪੋਤਾ', hi: 'पोता', roman: 'Pota' }, 'S.D': { pa: 'ਪੋਤੀ', hi: 'पोती', roman: 'Poti' },
  'D.S': { pa: 'ਦੋਹਤਾ', hi: 'नाती', roman: 'Dohta' }, 'D.D': { pa: 'ਦੋਹਤੀ', hi: 'नातिन', roman: 'Dohti' },
  'S.S.S': { pa: 'ਪੜਪੋਤਾ', hi: 'परपोता', roman: 'Parpota' }, 'S.S.D': { pa: 'ਪੜਪੋਤੀ', hi: 'परपोती', roman: 'Parpoti' },
  'F.B>': { pa: 'ਤਾਇਆ ਜੀ', hi: 'ताऊ जी', roman: 'Taya ji' }, 'F.B<': { pa: 'ਚਾਚਾ ਜੀ', hi: 'चाचा जी', roman: 'Chacha ji' },
  'F.B>.W': { pa: 'ਤਾਈ ਜੀ', hi: 'ताई जी', roman: 'Tai ji' }, 'F.B<.W': { pa: 'ਚਾਚੀ ਜੀ', hi: 'चाची जी', roman: 'Chachi ji' },
  'F.Z': { pa: 'ਭੂਆ ਜੀ', hi: 'बुआ जी', roman: 'Bhua ji' }, 'F.Z.H': { pa: 'ਫੁੱਫੜ ਜੀ', hi: 'फूफा जी', roman: 'Phuphar ji' },
  'M.B': { pa: 'ਮਾਮਾ ਜੀ', hi: 'मामा जी', roman: 'Mama ji' }, 'M.B.W': { pa: 'ਮਾਮੀ ਜੀ', hi: 'मामी जी', roman: 'Mami ji' },
  'M.Z': { pa: 'ਮਾਸੀ ਜੀ', hi: 'मौसी जी', roman: 'Masi ji' }, 'M.Z.H': { pa: 'ਮਾਸੜ ਜੀ', hi: 'मौसा जी', roman: 'Masar ji' },
  'F.B>.S': { pa: 'ਚਚੇਰਾ ਭਰਾ', hi: 'चचेरा भाई', roman: 'Chachera bhra' }, 'F.B<.S': { pa: 'ਚਚੇਰਾ ਭਰਾ', hi: 'चचेरा भाई', roman: 'Chachera bhra' },
  'F.B>.D': { pa: 'ਚਚੇਰੀ ਭੈਣ', hi: 'चचेरी बहन', roman: 'Chacheri bhain' }, 'F.B<.D': { pa: 'ਚਚੇਰੀ ਭੈਣ', hi: 'चचेरी बहन', roman: 'Chacheri bhain' },
  'F.Z.S': { pa: 'ਫੁਫੇਰਾ ਭਰਾ', hi: 'फुफेरा भाई', roman: 'Phuphera bhra' }, 'F.Z.D': { pa: 'ਫੁਫੇਰੀ ਭੈਣ', hi: 'फुफेरी बहन', roman: 'Phupheri bhain' },
  'M.B.S': { pa: 'ਮਮੇਰਾ ਭਰਾ', hi: 'ममेरा भाई', roman: 'Mamera bhra' }, 'M.B.D': { pa: 'ਮਮੇਰੀ ਭੈਣ', hi: 'ममेरी बहन', roman: 'Mameri bhain' },
  'M.Z.S': { pa: 'ਮਸੇਰਾ ਭਰਾ', hi: 'मौसेरा भाई', roman: 'Masera bhra' }, 'M.Z.D': { pa: 'ਮਸੇਰੀ ਭੈਣ', hi: 'मौसेरी बहन', roman: 'Maseri bhain' },
  'B.S': { pa: 'ਭਤੀਜਾ', hi: 'भतीजा', roman: 'Bhateeja' }, 'B.D': { pa: 'ਭਤੀਜੀ', hi: 'भतीजी', roman: 'Bhateeji' },
  'Z.S': { pa: 'ਭਾਣਜਾ', hi: 'भांजा', roman: 'Bhanja' }, 'Z.D': { pa: 'ਭਾਣਜੀ', hi: 'भांजी', roman: 'Bhanji' },
  // in-laws
  'H.F': { pa: 'ਸਹੁਰਾ ਜੀ', hi: 'ससुर जी', roman: 'Sauhra ji' }, 'W.F': { pa: 'ਸਹੁਰਾ ਜੀ', hi: 'ससुर जी', roman: 'Sauhra ji' },
  'H.M': { pa: 'ਸੱਸ ਜੀ', hi: 'सास जी', roman: 'Sass ji' }, 'W.M': { pa: 'ਸੱਸ ਜੀ', hi: 'सास जी', roman: 'Sass ji' },
  'S.W': { pa: 'ਨੂੰਹ', hi: 'बहू', roman: 'Nooh' }, 'D.H': { pa: 'ਜਵਾਈ', hi: 'दामाद', roman: 'Jawai' },
  'W.B': { pa: 'ਸਾਲਾ', hi: 'साला', roman: 'Saala' }, 'W.Z': { pa: 'ਸਾਲੀ', hi: 'साली', roman: 'Saali' },
  'H.B>': { pa: 'ਜੇਠ', hi: 'जेठ', roman: 'Jeth' }, 'H.B<': { pa: 'ਦਿਓਰ', hi: 'देवर', roman: 'Deor' }, 'H.Z': { pa: 'ਨਣਾਨ', hi: 'ननद', roman: 'Nanaan' },
  'B.W': { pa: 'ਭਰਜਾਈ', hi: 'भाभी', roman: 'Bharjai' }, 'Z.H': { pa: 'ਜੀਜਾ ਜੀ', hi: 'जीजा जी', roman: 'Jija ji' },
  'W.Z.H': { pa: 'ਸਾਂਢੂ', hi: 'साढ़ू', roman: 'Saandhu' }, 'W.B.W': { pa: 'ਸਾਲੇਹਾਰ', hi: 'सलहज', roman: 'Salehar' },
  'H.B>.W': { pa: 'ਜਠਾਣੀ', hi: 'जेठानी', roman: 'Jethani' }, 'H.B<.W': { pa: 'ਦਰਾਣੀ', hi: 'देवरानी', roman: 'Darani' }, 'H.Z.H': { pa: 'ਨਣਦੋਈਆ', hi: 'ननदोई', roman: 'Nandoiya' },
  'S.W.F': { pa: 'ਕੁੜਮ', hi: 'समधी', roman: 'Kurham' }, 'S.W.M': { pa: 'ਕੁੜਮਣੀ', hi: 'समधन', roman: 'Kurhmani' },
  'D.H.F': { pa: 'ਕੁੜਮ', hi: 'समधी', roman: 'Kurham' }, 'D.H.M': { pa: 'ਕੁੜਮਣੀ', hi: 'समधन', roman: 'Kurhmani' },
  'S.S.W': { pa: 'ਪੋਤ ਨੂੰਹ', hi: 'पोते की बहू', roman: 'Pot nooh' },
  // step family (a parent's other spouse, a spouse's child from another marriage)
  'F.W': { pa: 'ਮਤਰੇਈ ਮਾਂ', hi: 'सौतेली माँ', roman: 'Matrei maa' }, 'M.H': { pa: 'ਮਤਰੇਆ ਪਿਤਾ', hi: 'सौतेले पिता', roman: 'Matreya pita' },
  'H.S': { pa: 'ਮਤਰੇਆ ਪੁੱਤਰ', hi: 'सौतेला बेटा', roman: 'Matreya puttar' }, 'W.S': { pa: 'ਮਤਰੇਆ ਪੁੱਤਰ', hi: 'सौतेला बेटा', roman: 'Matreya puttar' },
  'H.D': { pa: 'ਮਤਰੇਈ ਧੀ', hi: 'सौतेली बेटी', roman: 'Matrei dhee' }, 'W.D': { pa: 'ਮਤਰੇਈ ਧੀ', hi: 'सौतेली बेटी', roman: 'Matrei dhee' },
};
const WORDS: Record<string, string> = {
  F: 'father', M: 'mother', P: 'parent', S: 'son', D: 'daughter', C: 'child', H: 'husband', W: 'wife', E: 'spouse', B: 'brother', Z: 'sister', X: 'sibling',
};
const EXPAND: Record<string, string[]> = { P: ['F', 'M'], C: ['S', 'D'], E: ['H', 'W'], X: ['B', 'Z'] };

export type Relation = { path: string; english: string; term: Term | null; half: boolean };
type Tok = { t: string; id: string; from: string };

// Shortest family path from `me` to everyone, as relation names. People with no path (not linked) get none.
export function relationsFrom(t: Tree, me: string, idx = indexTree(t)): Map<string, Relation> {
  const out = new Map<string, Relation>();
  if (!t.people[me]) return out;
  const prev = new Map<string, { from: string; step: 'U' | 'D' | 'S' }>();
  const seen = new Set([me]);
  const q = [me];
  for (let i = 0; i < q.length; i++) {
    const x = q[i], p = t.people[x];
    const go = (n: string, step: 'U' | 'D' | 'S') => { if (!seen.has(n) && t.people[n]) { seen.add(n); prev.set(n, { from: x, step }); q.push(n); } };
    p.parents.forEach((n) => go(n, 'U'));
    p.spouses.forEach((n) => go(n, 'S'));
    (idx.children.get(x) ?? []).forEach((n) => go(n, 'D'));
  }
  for (const id of q) {
    if (id === me) { out.set(id, { path: '', english: '', term: null, half: false }); continue; }
    const steps: { step: 'U' | 'D' | 'S'; id: string; from: string }[] = [];
    for (let x = id; x !== me; x = (prev.get(x) as { from: string }).from) { const s = prev.get(x) as { from: string; step: 'U' | 'D' | 'S' }; steps.unshift({ step: s.step, id: x, from: s.from }); }
    out.set(id, describe(t, tokens(t, steps)));
  }
  return out;
}

function tokens(t: Tree, steps: { step: 'U' | 'D' | 'S'; id: string; from: string }[]): Tok[] {
  const g = (id: string) => t.people[id].gender;
  const out: Tok[] = [];
  for (let i = 0; i < steps.length; i++) {
    const s = steps[i];
    if (s.step === 'U' && steps[i + 1]?.step === 'D') { // up then down: a brother or sister
      const sib = steps[i + 1].id;
      out.push({ t: g(sib) === 'm' ? 'B' : g(sib) === 'f' ? 'Z' : 'X', id: sib, from: s.from });
      i++;
    } else if (s.step === 'U') out.push({ t: g(s.id) === 'm' ? 'F' : g(s.id) === 'f' ? 'M' : 'P', id: s.id, from: s.from });
    else if (s.step === 'D') out.push({ t: g(s.id) === 'm' ? 'S' : g(s.id) === 'f' ? 'D' : 'C', id: s.id, from: s.from });
    else out.push({ t: g(s.id) === 'm' ? 'H' : g(s.id) === 'f' ? 'W' : 'E', id: s.id, from: s.from });
  }
  return out;
}

// Older or younger than the person before them (by birth date or year); null when not known or the same.
function elder(t: Tree, a: string, than: string): boolean | null {
  const x = t.people[a].born, y = t.people[than].born;
  if (!x || !y) return null;
  const ya = yearOf(x), yb = yearOf(y);
  if (ya !== yb) return (ya as number) < (yb as number);
  if (x.length === 10 && y.length === 10 && x !== y) return x < y;
  return null;
}

function describe(t: Tree, toks: Tok[]): Relation {
  const sibToks = toks.filter((k) => 'BZX'.includes(k.t));
  const lastSib = toks.length === 1 && sibToks.length === 1 ? sibToks[0] : null;
  const half = !!lastSib && isHalf(t.people[lastSib.from], t.people[lastSib.id]);
  const english = toks.map((k, i) => (i === toks.length - 1 && half ? 'half-' : '') + WORDS[k.t]).join("'s ");
  return { path: toks.map((k) => k.t).join('.'), english: english.charAt(0).toUpperCase() + english.slice(1), term: termFor(t, toks), half };
}

// Every reading of unknown genders and unknown ages must have a name; the names found are joined with " / ".
function termFor(t: Tree, toks: Tok[]): Term | null {
  if (!toks.length || toks.length > 4) return null;
  let combos: string[][] = [[]];
  toks.forEach((k, i) => {
    const opts = EXPAND[k.t] ?? [k.t];
    const next: string[][] = [];
    for (const c of combos) for (const o of opts) {
      const prevT = c[i - 1]?.[0];
      if (o === 'B' && (prevT === 'F' || prevT === 'H')) {
        const e = elder(t, k.id, toks[i - 1].id);
        if (e !== false) next.push([...c, 'B>']);
        if (e !== true) next.push([...c, 'B<']);
      } else next.push([...c, o]);
    }
    combos = next;
  });
  const found: Term[] = [];
  for (const c of combos) {
    const term = TERMS[c.join('.')];
    if (!term) return null;
    if (!found.some((f) => f.pa === term.pa)) found.push(term);
  }
  const hi = [...new Set(found.map((f) => f.hi))];
  return { pa: found.map((f) => f.pa).join(' / '), hi: hi.join(' / '), roman: found.map((f) => f.roman).join(' / ') };
}

// The family path ("Father's brother's son") in Punjabi or Hindi, for relations with no single name. Each word before
// the last is followed by ਦਾ/ਦੀ (का/की), which agrees with the next word; a masculine word that is itself followed by
// one takes the oblique ਦੇ (के). DRAFT: needs a native reader (docs/NATIVE-READER-LIST.md, Family tree).
const PATH_WORDS: Record<'pa' | 'hi', Record<string, [string, 'm' | 'f']>> = {
  pa: {
    F: ['ਪਿਤਾ', 'm'], M: ['ਮਾਤਾ', 'f'], P: ['ਮਾਤਾ ਜਾਂ ਪਿਤਾ', 'm'], S: ['ਪੁੱਤਰ', 'm'], D: ['ਧੀ', 'f'], C: ['ਬੱਚਾ', 'm'],
    H: ['ਪਤੀ', 'm'], W: ['ਪਤਨੀ', 'f'], E: ['ਜੀਵਨ ਸਾਥੀ', 'm'], B: ['ਭਰਾ', 'm'], Z: ['ਭੈਣ', 'f'], X: ['ਭੈਣ ਜਾਂ ਭਰਾ', 'm'],
  },
  hi: {
    F: ['पिता', 'm'], M: ['माता', 'f'], P: ['माता या पिता', 'm'], S: ['बेटा', 'm'], D: ['बेटी', 'f'], C: ['बच्चा', 'm'],
    H: ['पति', 'm'], W: ['पत्नी', 'f'], E: ['जीवनसाथी', 'm'], B: ['भाई', 'm'], Z: ['बहन', 'f'], X: ['भाई या बहन', 'm'],
  },
};
const OF = { pa: { m: 'ਦਾ', f: 'ਦੀ', o: 'ਦੇ' }, hi: { m: 'का', f: 'की', o: 'के' } };
const HALF = { pa: { m: 'ਮਤਰੇਆ', f: 'ਮਤਰੇਈ' }, hi: { m: 'सौतेला', f: 'सौतेली' } };
export function relationPath(r: Relation, lang: 'en' | 'pa' | 'hi'): string {
  if (lang === 'en' || !r.path) return r.english;
  const letters = r.path.split('.').map((x) => x.replace(/[<>]/g, ''));
  const words = PATH_WORDS[lang];
  if (letters.some((x) => !words[x])) return r.english;
  let out = '';
  letters.forEach((x, i) => {
    const [w, g] = words[x];
    const last = i === letters.length - 1;
    const word = last && r.half ? `${HALF[lang][g]} ${w}` : w;
    if (i === 0) { out = word; return; }
    out += ` ${g === 'f' ? OF[lang].f : last ? OF[lang].m : OF[lang].o} ${word}`;
  });
  return out;
}

// ---------- saved data and backup files ----------
function cleanPerson(id: string, raw: unknown, i: number): Person | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  const ids = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && x.length > 0 && x.length <= 40) : []);
  const notes = Array.isArray(o.notes) ? o.notes.slice(0, MAX_NOTES).map(cleanNote).filter((n): n is Note => !!n) : [];
  return {
    id, ...cleanInput(o as PersonInput), parents: [...new Set(ids(o.parents))].filter((x) => x !== id), spouses: [...new Set(ids(o.spouses))].filter((x) => x !== id),
    notes: sortNotes(notes), added: typeof o.added === 'number' && Number.isFinite(o.added) ? o.added : i,
  };
}

// Makes any saved or imported tree safe: unknown links dropped, at most two parents, spouses on both sides,
// and any loop broken (the parent link that closes it is dropped). `dropped` counts the links removed.
export function cleanTree(raw: unknown): { tree: Tree; dropped: number } | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  const list: [string, unknown][] = Array.isArray(o.people)
    ? (o.people as unknown[]).map((p) => [str((p as Record<string, unknown>)?.id, 40), p] as [string, unknown])
    : o.people && typeof o.people === 'object' ? Object.entries(o.people as Record<string, unknown>) : [];
  const people: Record<string, Person> = {};
  let i = 0;
  for (const [id, p] of list) {
    if (!id || id.length > 40 || people[id] || i >= MAX_PEOPLE || /^(__proto__|constructor|prototype)$/.test(id)) continue;
    const c = cleanPerson(id, p, i++);
    if (c) people[id] = c;
  }
  const ids = Object.keys(people);
  if (!ids.length) return null;
  let dropped = 0;
  for (const p of Object.values(people)) {
    const parents = p.parents.filter((x) => people[x]).slice(0, 2);
    const spouses = p.spouses.filter((x) => people[x] && !p.parents.includes(x));
    dropped += p.parents.length - parents.length + p.spouses.length - spouses.length;
    p.parents = parents; p.spouses = spouses;
  }
  for (const p of Object.values(people)) for (const s of p.spouses) if (!people[s].spouses.includes(p.id)) people[s].spouses.push(p.id);
  // Break loops: depth-first over parent links; a link back to someone still on the path closes a loop.
  const state = new Map<string, 1 | 2>();
  const visit = (id: string) => {
    const stack: { id: string; i: number }[] = [{ id, i: 0 }];
    state.set(id, 1);
    while (stack.length) {
      const top = stack[stack.length - 1];
      const p = people[top.id];
      if (top.i >= p.parents.length) { state.set(top.id, 2); stack.pop(); continue; }
      const par = p.parents[top.i];
      const s = state.get(par);
      if (s === 1) { p.parents = p.parents.filter((x) => x !== par); dropped++; continue; }
      top.i++;
      if (!s) { state.set(par, 1); stack.push({ id: par, i: 0 }); }
    }
  };
  ids.forEach((id) => { if (!state.has(id)) visit(id); });
  const pick = (v: unknown) => (typeof v === 'string' && people[v] ? v : ids[0]);
  const num = (v: unknown, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
  const now = Date.now();
  return {
    dropped,
    tree: {
      id: str(o.id, 40) || newId('t'), name: str(o.name, 60) || 'My family', rootId: pick(o.rootId), meId: pick(o.meId),
      collapsed: Array.isArray(o.collapsed) ? [...new Set(o.collapsed.filter((x): x is string => typeof x === 'string' && !!people[x]))] : [],
      people, created: num(o.created, now), updated: num(o.updated, now),
    },
  };
}

// The saved trees are read in ./saved.ts, which also notices when some of them did not come back.

// A photo's file name, from the full path that is saved: an iPhone gives the app a new folder on every update, so the path is
// only good for its last part (./files.ts photoUri). '' for a picture kept in the text (the web) and any other place.
export const PHOTO_FOLDER = 'familytree-photos';
export const photoName = (uri: string): string => new RegExp(`^file:.*/${PHOTO_FOLDER}/([\\w-]+\\.\\w+)$`).exec(uri)?.[1] ?? '';

// A backup file. Photos are not included (they are files on this phone), so a restored tree has no photos.
export function exportTree(t: Tree, now = new Date()) {
  const people: Record<string, Omit<Person, 'photo'>> = {};
  for (const [id, p] of Object.entries(t.people)) { const { photo: _photo, ...rest } = p; people[id] = rest; }
  return { format: FILE_FORMAT, version: 1, exported: now.toISOString(), tree: { ...t, people } };
}
// Local dates (not UTC), so a backup made after midnight in India is named for that day (audit L1).
export const localDate = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const backupFileName = (t: Tree, now = new Date()) =>
  `family-tree-${(t.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'backup')}-${localDate(now)}.json`;

// A copy opened beside a tree of the same name is told apart by a number: "Narang (2)".
export function freeName(name: string, trees: Pick<Tree, 'name'>[]): string {
  const taken = new Set(trees.map((t) => t.name));
  let out = name;
  for (let n = 2; taken.has(out); n++) out = `${name} (${n})`;
  return out;
}

export type ImportResult = { ok: true; tree: Tree; dropped: number } | { ok: false; error: 'notJson' | 'notTree' | 'newer' };
// Reads a backup file. It always becomes a new tree (new id), so importing twice never overwrites anything.
export function parseImport(text: string, newTreeId = newId('t')): ImportResult {
  let o: unknown;
  try { o = JSON.parse(text); } catch { return { ok: false, error: 'notJson' }; }
  if (!o || typeof o !== 'object') return { ok: false, error: 'notTree' };
  const w = o as Record<string, unknown>;
  if (w.format === FILE_FORMAT && typeof w.version === 'number' && w.version > 1) return { ok: false, error: 'newer' };
  const body = w.format === FILE_FORMAT ? w.tree : w;
  const c = cleanTree(body);
  if (!c) return { ok: false, error: 'notTree' };
  return { ok: true, tree: { ...c.tree, id: newTreeId, updated: Date.now() }, dropped: c.dropped };
}

// ---------- printable page (for PDF) ----------
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));
// The printed page's own words; English unless the screen passes the app language's (src/familytree/strings.ts).
export type PrintWords = {
  born: string; died: string; notLinked: string; generation: (n: number) => string; childrenOf: (names: string) => string;
  people: (n: number) => string; madeWith: string;
};
const PRINT_EN: PrintWords = {
  born: 'Born', died: 'Died', notLinked: 'Not linked yet', generation: (n) => `Generation ${n}`, childrenOf: (names) => `Children of ${names}`,
  people: (n) => `${n} people`, madeWith: 'Made on this phone with Sangat Saathi',
};
export function printHtml(t: Tree, opts: { phones?: boolean; unknown?: string; now?: Date; words?: PrintWords; lang?: string } = {}): string {
  const L = layout(t, t.rootId, []);
  const unknown = opts.unknown ?? 'Name not known';
  const w = opts.words ?? PRINT_EN;
  const card = (id: string, spouse: boolean) => {
    const p = t.people[id];
    const bits = [lifeYears(p, w), p.place, opts.phones ? p.phone : ''].filter(Boolean).map(esc).join(' · ');
    return `<div class="p${spouse ? ' s' : ''}"><b>${esc(displayName(p) || unknown)}</b>${p.gurmukhi && p.name ? `<div class="g">${esc(p.gurmukhi)}</div>` : ''}${bits ? `<div class="m">${bits}</div>` : ''}</div>`;
  };
  const rows = L.rows.map((r) => `<section>${r.apart ? `<h3>${esc(w.notLinked)}</h3>` : ''}<h2>${esc(w.generation(r.gen + 1))}</h2>${r.groups.map((g) => {
    const parents = g.parents.map((x) => esc(displayName(t.people[x]) || unknown)).join(' &amp; ');
    return `<div class="grp">${parents ? `<div class="of">${w.childrenOf(parents)}</div>` : ''}${g.members.map((m) => card(m.id, m.spouse)).join('')}</div>`;
  }).join('')}</section>`).join('');
  const date = dateText(localDate(opts.now ?? new Date())); // 25-10-2026, as every date of the tree is written
  const lang = opts.lang && /^[a-z]{2}$/.test(opts.lang) ? ` lang="${opts.lang}"` : '';
  return `<!doctype html><html${lang}><head><meta charset="utf-8"><title>${esc(t.name)}</title><style>
body{font-family:-apple-system,Segoe UI,Roboto,'Noto Sans Gurmukhi','Noto Sans Devanagari',sans-serif;color:#12303F;margin:24px;line-height:1.9}
h1{margin:0 0 4px}h2{font-size:15px;margin:18px 0 6px;border-bottom:1px solid #E4DAC8}h3{margin:24px 0 0;font-size:14px}
.grp{display:inline-block;vertical-align:top;border:1px solid #E4DAC8;border-radius:10px;padding:6px;margin:0 8px 8px 0;page-break-inside:avoid}
.of{font-size:11px;color:#4F6470;margin-bottom:4px}.p{display:inline-block;vertical-align:top;min-width:120px;padding:6px 8px;margin:2px;border-radius:8px;background:#F5EFE4}
.p.s{background:#FCE9C4}.g{font-size:14px}.m{font-size:11px;color:#4F6470}small{color:#4F6470}
</style></head><body><h1>${esc(t.name)}</h1><small>${esc(w.people(Object.keys(t.people).length))} · ${date} · ${esc(w.madeWith)}</small>${rows}</body></html>`;
}
