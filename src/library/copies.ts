// The meanings and letters under a recording's words, kept on the phone so that they show without internet. BaniDB's whole answer
// for one Ang is about 300 KB and the phone's store holds 6 MB for everything together (50 MB on Android from 1.0.20 on), so only the fields these pages read are
// kept (the texts themselves are untouched), and only for the last KEEP. No app imports: node can test it (copies.test.mjs).
type Box = {
  setItem(k: string, v: string): Promise<void>;
  getItem(k: string): Promise<string | null>;
  getAllKeys(): Promise<readonly string[]>;
  multiRemove(keys: string[]): Promise<void>;
};
export const KEEP = 20;
export const ORDER_KEY = 'banidb:kept-aids'; // the keys, newest first
const IS_COPY = /^banidb:k(ang|shabad):/;

const pick = (o: any, keys: string[]) => Object.fromEntries(keys.filter((k) => o?.[k] != null).map((k) => [k, o[k]]));
// What aidsOfVerse (kirtanText.ts) reads of a verse, and what a verse is found by.
const slimVerse = (v: any) => ({
  verseId: v?.verseId, lineNo: v?.lineNo, verse: { unicode: v?.verse?.unicode },
  transliteration: pick(v?.transliteration, ['english', 'en', 'hindi', 'hi']),
  translation: { pu: pick(v?.translation?.pu, ['ss', 'ft', 'bdb']), hi: pick(v?.translation?.hi, ['ss', 'sts']), en: pick(v?.translation?.en, ['bdb', 'ssk', 'ms']) },
});
export function slimAnswer(raw: any): unknown {
  const out: Record<string, unknown> = {};
  for (const k of ['verses', 'page']) if (Array.isArray(raw?.[k])) out[k] = raw[k].map(slimVerse);
  return out;
}

// One write after the other: two at once would each keep an order without the other's key.
let line: Promise<unknown> = Promise.resolve();
export function keepCopy(box: Box, key: string, raw: unknown): Promise<void> {
  const run = async () => {
    await box.setItem(key, JSON.stringify(slimAnswer(raw)));
    let old: unknown = null;
    try { old = JSON.parse((await box.getItem(ORDER_KEY)) ?? '[]'); } catch { /* an order that cannot be read is begun again */ }
    const known = (Array.isArray(old) ? old : []).filter((k): k is string => typeof k === 'string' && k !== key);
    const there = new Set((await box.getAllKeys()).filter((k) => IS_COPY.test(k)));
    // Copies of an older version are in no order: they count as the oldest.
    const all = [key, ...known.filter((k) => there.has(k)), ...[...there].filter((k) => k !== key && !known.includes(k))];
    if (all.length > KEEP) await box.multiRemove(all.slice(KEEP));
    await box.setItem(ORDER_KEY, JSON.stringify(all.slice(0, KEEP)));
  };
  const done = line.then(run);
  line = done.catch(() => {});
  return done;
}
