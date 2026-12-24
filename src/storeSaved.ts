// Keeping the app's main saved data safe on this device (Saved, Simran counts, settings, reading places): the same rules as the
// family tree has (src/familytree/saved.ts). Pure logic with the storage passed in, so src/storeSaved.test.mjs can run it in
// Node; src/store.tsx gives it the phone's own storage.
//
//   <key>                 the saved data
//   <key>:good            the last copy that was saved whole
//   <key>:damaged:<time>  what was found when the data could not be read whole, exactly as it was found; never removed
//
// A damaged copy is set aside (and read back to be sure) before anything is written over it. If that cannot be done, or the
// storage cannot be read at all, nothing is written; each later save tries again first. What was lost is taken from the last
// good copy by itself: there is nothing to choose, because the damaged part cannot be read.
import { DEFAULT, migrate, type State } from './storeMigrate.ts';

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const LISTS = ['favorites', 'favFolders'] as const;
const MAPS = ['settings', 'favMeta', 'simran', 'simranGoals', 'simranOthers', 'simranResets', 'progress', 'lastRead'] as const;

// Reads the saved text. `raw` holds the parts that could be read; `whole` is false when any part could not. null (nothing
// saved) is a first start, not damage; an empty text is a save that was cut short.
export function readParts(text: string | null): { raw: Record<string, unknown> | null; whole: boolean } {
  if (text === null) return { raw: null, whole: true };
  let o: unknown;
  try { o = JSON.parse(text); } catch { return { raw: null, whole: false }; }
  if (!isObj(o)) return { raw: null, whole: false };
  const raw = { ...o };
  let whole = true;
  for (const k of LISTS) if (raw[k] !== undefined && !Array.isArray(raw[k])) { delete raw[k]; whole = false; }
  for (const k of MAPS) if (raw[k] !== undefined && !isObj(raw[k])) { delete raw[k]; whole = false; }
  return { raw, whole };
}

const same = (a: unknown, b: unknown) => a === b || JSON.stringify(a) === JSON.stringify(b);
// What changed between `base` and `mine`, put onto `kept`.
function put<T>(kept: Record<string, T>, base: Record<string, T>, mine: Record<string, T>): Record<string, T> {
  const out = { ...kept };
  for (const k of Object.keys(mine)) if (!same(mine[k], base[k])) out[k] = mine[k];
  for (const k of Object.keys(base)) if (!(k in mine)) delete out[k];
  return out;
}
const putKeys = (kept: string[], base: string[], mine: string[]) => {
  const was = new Set(base), now = new Set(mine);
  return [...new Set([...kept.filter((k) => now.has(k) || !was.has(k)), ...mine.filter((k) => !was.has(k))])];
};
// The storage could be read at last: what was done meanwhile (from `base` to `mine`) is added to what was saved.
export function mergeLate(kept: State, base: State, mine: State): State {
  const simran = { ...kept.simran };
  for (const d of new Set([...Object.keys(mine.simran), ...Object.keys(base.simran)])) simran[d] = Math.max(0, (simran[d] ?? 0) + (mine.simran[d] ?? 0) - (base.simran[d] ?? 0));
  const favFolders = kept.favFolders.filter((f) => mine.favFolders.some((x) => x.id === f.id) || !base.favFolders.some((x) => x.id === f.id)).map((f) => {
    const m = mine.favFolders.find((x) => x.id === f.id), b = base.favFolders.find((x) => x.id === f.id);
    return m ? { id: f.id, name: b && b.name === m.name ? f.name : m.name, keys: putKeys(f.keys, b?.keys ?? [], m.keys) } : f;
  });
  for (const m of mine.favFolders) if (!favFolders.some((f) => f.id === m.id) && !base.favFolders.some((b) => b.id === m.id)) favFolders.push(m);
  return migrate({
    ...kept,
    settings: put(kept.settings as any, base.settings as any, mine.settings as any),
    favorites: putKeys(kept.favorites, base.favorites, mine.favorites),
    favFolders,
    favMeta: put(kept.favMeta, base.favMeta, mine.favMeta),
    pothiJoined: kept.pothiJoined || mine.pothiJoined,
    simran,
    simranGoals: put(kept.simranGoals, base.simranGoals, mine.simranGoals),
    simranResets: put(kept.simranResets, base.simranResets, mine.simranResets),
    progress: put(kept.progress, base.progress, mine.progress),
    lastRead: put(kept.lastRead, base.lastRead, mine.lastRead),
  });
}

export type Box = { getItem(k: string): Promise<string | null>; setItem(k: string, v: string): Promise<void>; getAllKeys(): Promise<readonly string[]> };
// `rescue`: what else on this phone holds a part of the data, asked for only when the data is damaged and there is no good copy.
export type Options = { rescue?: () => Promise<Partial<State>>; now?: () => number; pause?: (ms: number) => Promise<unknown> };

export function mainStore(box: Box, key: string, { rescue, now = Date.now, pause = (ms) => new Promise((r) => setTimeout(r, ms)) }: Options = {}) {
  const GOOD = `${key}:good`, DAMAGED = `${key}:damaged:`;
  let base: State = DEFAULT; // what the app started from
  let unread = false; // the storage gave no answer: what is saved is not known
  let aside: string | null = null; // a damaged text that is not safe anywhere yet
  let queue: Promise<unknown> = Promise.resolve();
  const inTurn = <T,>(f: () => Promise<T>): Promise<T> => { const p = queue.then(f, f); queue = p.catch(() => {}); return p; };

  const setAside = async (text: string): Promise<boolean> => {
    try {
      const keys = await box.getAllKeys();
      for (const k of keys) if (k.startsWith(DAMAGED) && (await box.getItem(k)) === text) return true;
      let at = now();
      while (keys.includes(DAMAGED + at)) at++;
      await box.setItem(DAMAGED + at, text);
      return (await box.getItem(DAMAGED + at)) === text;
    } catch { return false; }
  };
  // What is saved, made whole from the last good copy where it is not.
  const read = async (): Promise<State> => {
    const text = await box.getItem(key);
    const r = readParts(text);
    if (text !== null && r.whole) return migrate(r.raw);
    const good = readParts(await box.getItem(GOOD).catch(() => null));
    if (text !== null && !(await setAside(text))) aside = text;
    if (good.raw && good.whole) return migrate({ ...good.raw, ...r.raw });
    if (text === null) return DEFAULT;
    return migrate({ ...(await rescue?.().catch(() => null)), ...r.raw });
  };

  return {
    // What the app starts from. A read that fails is tried twice more; after that the app starts empty and writes nothing.
    load: (): Promise<State> => inTurn(async () => {
      for (const wait of [200, 600, 0]) {
        try { base = await read(); unread = false; return base; } catch { unread = true; if (wait) await pause(wait); }
      }
      // Only this one text cannot be read: the good copy, which can, takes its place.
      const good = await box.getItem(GOOD).then(readParts, () => null);
      if (good?.raw && good.whole) { unread = false; base = migrate(good.raw); return base; }
      base = DEFAULT;
      return base;
    }),
    // False while what the app shows may lack what is saved here: it is then not to be copied anywhere else.
    whole: () => !unread,
    // Saves. When the storage could not be read at the start it is read now: the answer is then a step that adds what was
    // done meanwhile to what was saved. The caller applies it to the state, and saves again.
    save: (mine: State): Promise<((s: State) => State) | null> => inTurn(async () => {
      if (unread) {
        let kept: State;
        try { kept = await read(); } catch { return null; }
        const from = base;
        base = kept; unread = false;
        return (s: State) => mergeLate(kept, from, s);
      }
      if (aside !== null) { if (!(await setAside(aside))) return null; aside = null; }
      const text = JSON.stringify(mine);
      try { await box.setItem(key, text); } catch { return null; }
      await box.setItem(GOOD, text).catch(() => {}); // one after the other, so a save that is cut short leaves one of them whole
      return null;
    }),
  };
}
