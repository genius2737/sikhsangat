// Merging content from the server (or its saved copy) over the bundled content.
// No imports, so `node src/settings.test.mjs` can run it directly.

type Bundle = { version: number; config: Record<string, string>; [collection: string]: unknown };

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

// Only keys the bundled content has are taken. A collection must be a list (its rows objects) and a config
// value must be text; anything else keeps the bundled value, so a bad response or a damaged cache
// can't crash a screen that calls .filter or .map on it. An empty app name also keeps the bundled one.
export function mergeContent<T extends Bundle>(bundled: T, raw: unknown): T {
  if (!isObj(raw)) return bundled;
  const out: Record<string, unknown> = { ...bundled };
  for (const k of Object.keys(bundled)) {
    if (k === 'version' || k === 'config') continue;
    const v = raw[k];
    if (Array.isArray(v)) out[k] = v.filter(isObj);
  }
  const config = { ...bundled.config };
  if (isObj(raw.config)) {
    for (const [k, v] of Object.entries(raw.config)) if (typeof v === 'string') config[k] = v;
  }
  if (!config.appName?.trim()) config.appName = bundled.config.appName;
  out.config = config;
  if (isObj(raw.structure)) out.structure = raw.structure; // feat_granths_regroup: cleaned where it is read
  if (isObj(raw.words)) out.words = raw.words; // the owner's own words: cleaned where they are read (src/words/own.ts)
  out.version = typeof raw.version === 'number' && Number.isFinite(raw.version) ? raw.version : bundled.version;
  return out as T;
}

// Whether an answer (or its saved copy) lacks one of these lists: the app's own starter copy is then needed for it.
export const needsStarter = (raw: unknown, lists: readonly string[]): boolean => !isObj(raw) || lists.some((k) => !Array.isArray(raw[k]));
