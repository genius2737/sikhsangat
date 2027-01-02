// Room for what a person keeps. The phone gives the app a small store (50 MB on Android from 1.0.20 on, plugins/withStorageRoom.js, and 6 MB before; about 5 MB on the website) for
// everything together: Saved, Simran counts and settings, and also copies of texts that can be fetched again. When it is
// full every write is refused, and a heart, a count or a setting would be gone at the next opening with nothing said. So a
// refused write lets go of copies first and is tried again. No app imports: node can test it (src/offline/room.test.mjs).

type Box = {
  setItem(k: string, v: string, done?: (e?: Error | null) => void): Promise<void>;
  getAllKeys(): Promise<readonly string[]>;
  multiRemove(keys: string[]): Promise<void>;
};

const NITNEM_KEPT = /^banidb:bani:(2|4|6|9|10|21|23|24):/; // read every day, with or without internet: they stay
// What is let go, in this order. Each of them is asked for again when it is opened, and none is on a list of what is kept here.
const COPIES: ((k: string) => boolean)[] = [
  (k) => /^banidb:k(ang|shabad):/.test(k), // the meanings under a recording's words (src/library/hooks.ts), the largest
  (k) => /^banidb:bani:/.test(k) && !NITNEM_KEPT.test(k),
];

export function keepRoom(box: Box) {
  const write = box.setItem.bind(box);
  box.setItem = async (key, value, done) => {
    if (done) return write(key, value, done);
    let refused: unknown;
    try { return await write(key, value); } catch (e) { refused = e; }
    if (COPIES.some((is) => is(key))) throw refused; // a copy never pushes another one out
    for (const is of COPIES) {
      const old = (await box.getAllKeys().catch(() => [] as string[])).filter(is);
      if (!old.length) continue;
      await box.multiRemove(old).catch(() => {});
      try { return await write(key, value); } catch (e) { refused = e; }
    }
    throw refused;
  };
}
