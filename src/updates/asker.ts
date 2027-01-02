// asking.ts on the phone: expo-updates, whether the app is open, and the internet. One for the whole app, for as long as it runs.
import { useSyncExternalStore } from 'react';
import { AppState } from 'react-native';
import * as Network from 'expo-network';
import * as Updates from 'expo-updates';
import { addUpdatesStateChangeListener, latestContext } from 'expo-updates/build/UpdatesEmitter';
import { askAppFile } from './appFile';
import { makeAsker, type Look } from './asking';

export const canUpdate = Updates.isEnabled && !__DEV__;
// Is a fetched update waiting on this phone? Read from the emitter and not with the package's own hook: that one takes its first answer while
// it is drawn and begins to listen a moment later, so at a slow start the update could come in between, and the line at the bottom never
// showed (Android 13, 31 December 2026). latestContext is always the newest.
const ask = makeAsker({
  now: Date.now,
  after: (ms, run) => { const id = setTimeout(run, ms); return () => clearTimeout(id); },
  open: () => AppState.currentState !== 'background',
  online: () => Network.getNetworkStateAsync().then((n) => n.type === Network.NetworkStateType.UNKNOWN || (n.isConnected !== false && n.isInternetReachable !== false)),
  native: () => {
    const c = latestContext;
    return { starting: c.isStartupProcedureRunning, busy: c.isChecking || c.isDownloading, pendingId: c.isUpdatePending ? String(c.downloadedManifest?.id ?? 'back').toLowerCase() : '',
      checkFailed: !!c.checkError, downloadFailed: !!c.downloadError, checkedAt: c.lastCheckForUpdateTime?.getTime() ?? 0 };
  },
  check: () => Updates.checkForUpdateAsync(),
  fetch: () => Updates.fetchUpdateAsync(),
  file: askAppFile,
  changed: () => tell(),
});
let seen: Look = ask.look();
const subs = new Set<() => void>();
// A download says how far it is a hundred times: only what is shown is told on.
function tell() { const next = ask.look(); if ((Object.keys(next) as (keyof Look)[]).every((k) => next[k] === seen[k])) return; seen = next; subs.forEach((f) => f()); }
const listen = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const useAsker = (): Look => useSyncExternalStore(listen, () => seen);
export const askByHand = () => { void ask.byHand(); };

let going = false;
export function startAsking() {
  if (going || !canUpdate) return;
  going = true;
  addUpdatesStateChangeListener(() => { ask.wake(); tell(); });
  AppState.addEventListener('change', (s) => { if (s === 'active') ask.front(); });
  try { Network.addNetworkStateListener((n) => { if (n.isConnected) ask.back(); }); } catch {}
  ask.wake();
}
