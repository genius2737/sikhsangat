// Save my progress online: after a sync writes new progress to storage, each loaded progress store reads it in again,
// so open screens show it at once. Stores register here; one never loaded simply reads storage when it first opens.
const reloaders = new Map<string, (raw: string) => void>();
export function onSynced(key: string, reload: (raw: string) => void) { reloaders.set(key, reload); }
export function synced(key: string, raw: string) { reloaders.get(key)?.(raw); }
// Stores that keep a copy for syncing (src/accounts/mirror.ts) bring it up to date here before progress is read.
const flushers = new Map<string, () => Promise<void>>();
export function beforeSync(key: string, flush: (() => Promise<void>) | null) { if (flush) flushers.set(key, flush); else flushers.delete(key); }
export const flushAll = () => Promise.all([...flushers.values()].map((f) => f().catch(() => {}))).then(() => {});
export const hasFlusher = (key: string) => flushers.has(key);
// Called when this phone stops belonging to an account (signing out, deleting it, or a sync for another account), so
// nothing kept from one account's other phones is sent to another account.
const resetters = new Map<string, () => Promise<void>>();
export function onAccountChange(key: string, reset: (() => Promise<void>) | null) { if (reset) resetters.set(key, reset); else resetters.delete(key); }
export const accountChanged = () => Promise.all([...resetters.values()].map((f) => f().catch(() => {}))).then(() => {});
// While a sync writes its answer and puts it into the app, the copies are not rewritten (a write from before the answer
// would undo it). Flushes wait for the hold to end.
let hold: Promise<void> | null = null;
export function holdCopies(): () => void {
  let done = () => {};
  hold = new Promise<void>((res) => { done = res; });
  const mine = hold;
  return () => { if (hold === mine) hold = null; done(); };
}
export const afterHold = () => hold ?? Promise.resolve();
