// Is a fetched update waiting on this phone? expo-updates' own hook takes its first answer while it is drawn and begins to listen a
// moment later; at a slow start the update can come in between, and the line at the bottom then never showed (Android 13, 31 December
// 2026: Settings, About said "Use the new version now", the line did not). Read this way, nothing falls between the two.
import { useSyncExternalStore } from 'react';
import { addUpdatesStateChangeListener, latestContext } from 'expo-updates/build/UpdatesEmitter';

const listen = (changed: () => void) => { const s = addUpdatesStateChangeListener(changed); return () => s.remove(); };
export const useUpdateReady = (): boolean => useSyncExternalStore(listen, () => latestContext.isUpdatePending);
