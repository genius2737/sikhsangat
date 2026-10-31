// Save my progress online: after a sync writes new progress to storage, each loaded progress store reads it in again,
// so open screens show it at once. Stores register here; one never loaded simply reads storage when it first opens.
const reloaders = new Map<string, (raw: string) => void>();
export function onSynced(key: string, reload: (raw: string) => void) { reloaders.set(key, reload); }
export function synced(key: string, raw: string) { reloaders.get(key)?.(raw); }
