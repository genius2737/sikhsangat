// Save my progress online: after a sync writes new progress to storage, each loaded progress store reads it in again,
// so open screens show it at once. Stores register here; one never loaded simply reads storage when it first opens.
const reloaders = new Map<string, (raw: string) => void>();
export function onSynced(key: string, reload: (raw: string) => void) { reloaders.set(key, reload); }
export function synced(key: string, raw: string) { reloaders.get(key)?.(raw); }
// Stores that keep a copy for syncing (src/accounts/mirror.ts) bring it up to date here before progress is read.
const flushers = new Map<string, () => Promise<void>>();
export function beforeSync(key: string, flush: (() => Promise<void>) | null) { if (flush) flushers.set(key, flush); else flushers.delete(key); }
export const flushAll = () => Promise.all([...flushers.values()].map((f) => f().catch(() => {}))).then(() => {});
