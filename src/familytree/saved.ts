// Keeping the saved trees safe on this device (fault H20). Pure logic with the storage passed in, so
// src/familytree/saved.test.mjs can run it in Node; ./hooks.ts gives it the phone's own storage.
//
// Four things are kept beside each other:
//   <key>                 the trees
//   <key>:good            the last copy that was saved whole (on the web without photos: storage there is small)
//   <key>:damaged:<time>  what was found when the trees could not be read whole, exactly as it was found
//   <key>:whole:<time>    a last good copy the person did not want back just now
//   <key>:kept            which of these copies there are, and whether the person has answered the offer to restore
//
// The rules: a damaged copy is set aside (and read back to be sure) before anything is written over it; if that
// cannot be done, or the storage cannot be read at all, nothing is written. While the offer to restore is open the
// last good copy is left as it is.
import { cleanTree, EMPTY_STATE, newId, type FamilyState, type Tree } from './logic.ts';

export type Damage = 'none' | 'part' | 'all';

// Reads the saved text and says whether all of it came back. 'part': some of it had to be left out. 'all': none of it
// could be read. No text at all (null) is a first start, not damage; an empty text is a save that was cut short.
export function readSaved(raw: string | null): { state: FamilyState; damage: Damage } {
  if (raw === null) return { state: EMPTY_STATE, damage: 'none' };
  let o: unknown;
  try { o = JSON.parse(raw); } catch { return { state: EMPTY_STATE, damage: 'all' }; }
  if (!o || typeof o !== 'object' || Array.isArray(o)) return { state: EMPTY_STATE, damage: 'all' };
  const s = o as Record<string, unknown>;
  const p = (s.prefs && typeof s.prefs === 'object' ? s.prefs : {}) as Record<string, unknown>;
  const prefs = { largeText: p.largeText === true, highContrast: p.highContrast === true, phonesInPrint: p.phonesInPrint === true };
  if (!Array.isArray(s.trees)) return { state: { version: 1, trees: [], prefs }, damage: 'all' };
  const trees: Tree[] = [];
  const seen = new Set<string>();
  let whole = !(typeof s.version === 'number' && s.version > 1); // a newer app may keep things this one would drop
  for (const x of s.trees) {
    const c = cleanTree(x);
    if (!c || seen.has(c.tree.id)) { whole = false; continue; }
    if (c.dropped > 0 || !allPeople(x, c.tree)) whole = false;
    seen.add(c.tree.id);
    trees.push(c.tree);
  }
  return { state: { version: 1, trees, prefs }, damage: whole ? 'none' : trees.length ? 'part' : 'all' };
}
// Did every person, with every one of their notes, come through the cleaning?
function allPeople(raw: unknown, t: Tree): boolean {
  const people = (raw as Record<string, unknown>).people;
  const list = Array.isArray(people) ? people : Object.values((people ?? {}) as object);
  if (list.length !== Object.keys(t.people).length) return false;
  const notes = (v: unknown) => (v && typeof v === 'object' && Array.isArray((v as { notes?: unknown }).notes) ? (v as { notes: unknown[] }).notes.length : 0);
  return list.reduce((n: number, x) => n + notes(x), 0) === Object.values(t.people).reduce((n, x) => n + x.notes.length, 0);
}

// The last good copy. A photo kept inside the text (the web) is left out; a photo file on a phone stays named.
export const goodText = (s: FamilyState) => JSON.stringify({ ...s, trees: s.trees.map((t) => ({
  ...t, people: Object.fromEntries(Object.entries(t.people).map(([id, x]) => [id, x.photo.startsWith('data:') ? { ...x, photo: '' } : x])),
})) });

// Puts the good copy back without losing what is there now. A tree that is only in one of the two stays. A tree in both
// is taken from the good copy; the one from now is kept beside it, under its own id, when it was changed since.
export function restoreTrees(now: Tree[], good: Tree[], id: () => string = () => newId('t')): Tree[] {
  const out: Tree[] = [];
  for (const g of good) {
    const n = now.find((t) => t.id === g.id);
    // Photos are not in a web copy: a person who is still there keeps the photo they have now.
    const people = n ? Object.fromEntries(Object.entries(g.people).map(([pid, x]) => [pid, x.photo || !n.people[pid]?.photo ? x : { ...x, photo: n.people[pid].photo }])) : g.people;
    out.push({ ...g, people });
    if (n && n.updated !== g.updated) out.push({ ...n, id: id(), name: `${n.name} (2)`.slice(0, 60) });
  }
  return [...now.filter((t) => !good.some((g) => g.id === t.id)), ...out];
}

export type Box = { getItem(k: string): Promise<string | null>; setItem(k: string, v: string): Promise<void>; removeItem(k: string): Promise<void> };
export type Kept = { key: string; at: number; good: boolean }; // good: it can be put back; otherwise only saved as a file
export type Trouble = {
  kind: 'unread' // the storage could not be read: nothing is written until it can be
    | 'notKept' // the trees are damaged and no copy could be set aside: nothing is written
    | 'damaged'; // the damaged copy is set aside; the offer to restore is open
  some: boolean; // some of the trees could still be read
  good: { trees: number; people: number } | null; // what the last good copy holds
};
type Index = { open: boolean; copies: Kept[] };

export function familyStore(box: Box, key: string, now: () => number = Date.now) {
  const GOOD = `${key}:good`, KEPT = `${key}:kept`;
  let state: FamilyState = EMPTY_STATE;
  let loaded = false;
  let writable = false;
  let trouble: Trouble | null = null;
  let index: Index = { open: false, copies: [] };
  let damagedRaw: string | null = null; // kept in memory until a copy of it is safe
  let queue: Promise<unknown> = Promise.resolve();
  const listeners = new Set<() => void>();
  const emit = () => listeners.forEach((l) => l());
  const inTurn = <T,>(f: () => Promise<T>): Promise<T> => { const p = queue.then(f, f); queue = p.catch(() => {}); return p; };

  const readIndex = async (): Promise<Index> => {
    try {
      const o = JSON.parse((await box.getItem(KEPT)) ?? 'null');
      const copies = Array.isArray(o?.copies) ? o.copies.filter((c: Kept) => c && typeof c.key === 'string' && c.key.startsWith(c.good === true ? `${key}:whole:` : `${key}:damaged:`) && typeof c.at === 'number') : [];
      return { open: o?.open === true, copies };
    } catch { return { open: false, copies: [] }; }
  };
  const writeIndex = async (next: Index) => { await box.setItem(KEPT, JSON.stringify(next)); index = next; };
  const readGood = async (k = GOOD) => {
    const raw = await box.getItem(k).catch(() => null);
    const r = readSaved(raw);
    return r.damage === 'none' && r.state.trees.length ? r.state : null;
  };
  const goodCount = (g: FamilyState | null) => (g ? { trees: g.trees.length, people: g.trees.reduce((n, t) => n + Object.keys(t.people).length, 0) } : null);
  const writeGood = async () => { if (!index.open) await box.setItem(GOOD, goodText(state)).catch(() => {}); };

  // Copies a text to its own place and reads it back. True when it is safe there. A damaged copy opens the offer.
  const setAside = async (raw: string, good = false): Promise<boolean> => {
    const open = good ? index.open : true;
    try {
      for (const c of index.copies) if ((await box.getItem(c.key)) === raw) { await writeIndex({ ...index, open }); return true; }
      let at = now();
      while (index.copies.some((c) => c.at === at)) at++;
      const k = `${key}:${good ? 'whole' : 'damaged'}:${at}`;
      await box.setItem(k, raw);
      if ((await box.getItem(k)) !== raw) return false;
      await writeIndex({ open, copies: [...index.copies, { key: k, at, good }] });
      return true;
    } catch { return false; }
  };

  const read = async () => {
    const mine = state.trees; // trees made while the storage could not be read
    let raw: string | null;
    try { raw = await box.getItem(key); } catch {
      trouble = { kind: 'unread', some: false, good: null };
      loaded = true; emit();
      return;
    }
    index = await readIndex();
    const r = readSaved(raw);
    state = { ...r.state, trees: [...mine, ...r.state.trees.filter((t) => !mine.some((x) => x.id === t.id))] };
    const good = await readGood();
    // The trees are gone though a good copy is there (deleting the last tree empties both, so this is a loss too).
    if (raw === null && good && !index.open) await writeIndex({ ...index, open: true }).catch(() => { index = { ...index, open: true }; });
    if (r.damage !== 'none') {
      damagedRaw = raw;
      const safe = await setAside(raw as string);
      writable = safe;
      trouble = { kind: safe ? 'damaged' : 'notKept', some: r.damage === 'part', good: goodCount(good) };
    } else {
      writable = true;
      trouble = index.open ? { kind: 'damaged', some: r.state.trees.length > 0, good: goodCount(good) } : null;
      if (!index.open && state.trees.length && JSON.stringify(good) !== goodText(state)) await writeGood();
    }
    loaded = true; emit();
    if (writable && mine.length) await write();
  };
  const write = async () => {
    if (!writable) return false;
    try { await box.setItem(key, JSON.stringify(state)); } catch { return false; }
    await writeGood();
    return true;
  };

  let first: Promise<void> | null = null;
  const load = (): Promise<void> => { first ??= inTurn(read); return first; };
  return {
    get: () => state,
    ready: () => loaded,
    trouble: () => trouble,
    kept: () => index.copies,
    subscribe: (l: () => void) => { listeners.add(l); load(); return () => { listeners.delete(l); }; },
    load,
    // Changes what the screens show; flush() saves it. The caller decides when (./hooks.ts waits for a pause).
    change(next: FamilyState) { state = next; emit(); },
    flush: (): Promise<boolean> => inTurn(async () => { if (loaded && !writable) await read(); return write(); }),
    // After 'unread' or 'notKept': tries again. Trees made meanwhile are added to what is read.
    retry: (): Promise<void> => inTurn(async () => { if (!writable) await read(); }),
    // Puts the last good copy (or the kept good copy `k`) back. The copies stay where they are.
    restore: (k?: string): Promise<boolean> => inTurn(async () => {
      const g = await readGood(k);
      if (!g || !writable) return false;
      state = { ...state, trees: restoreTrees(state.trees, g.trees) };
      emit();
      try { await box.setItem(key, JSON.stringify(state)); } catch { return false; }
      await writeIndex({ ...index, open: false }).catch(() => {});
      if (!index.open) { trouble = null; await writeGood(); }
      emit();
      return true;
    }),
    // "Not now": the offer closes. The good copy moves in beside the damaged one, so it can still be put back later.
    leave: (): Promise<boolean> => inTurn(async () => {
      if (!writable) return false;
      const g = await readGood();
      if (g && !(await setAside(goodText(g), true))) return false;
      try { await box.setItem(key, JSON.stringify(state)); await writeIndex({ ...index, open: false }); } catch { return false; }
      trouble = null;
      await writeGood();
      emit();
      return true;
    }),
    // The damaged text itself, to save as a file: the newest one, or the one asked for.
    damaged: async (k?: string): Promise<string | null> => {
      const c = k ?? index.copies.filter((x) => !x.good).pop()?.key;
      return (c ? await box.getItem(c).catch(() => null) : null) ?? damagedRaw;
    },
    // Only ever on the person's own word.
    forget: (k: string): Promise<void> => inTurn(async () => {
      if (index.open || !index.copies.some((c) => c.key === k)) return;
      await box.removeItem(k);
      await writeIndex({ open: false, copies: index.copies.filter((c) => c.key !== k) });
      emit();
    }),
  };
}
