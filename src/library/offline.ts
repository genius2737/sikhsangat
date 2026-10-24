// "Save for offline": downloads one track to this phone only when the person taps it, so it plays without internet.
// Files live in the app's document folder (library-audio/<id>.mp3); the list of saved tracks is in AsyncStorage.
// Nothing is bundled in the app package. Not offered in the web preview (no file system there).
import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Directory, File, Paths } from 'expo-file-system';
import { parseSavedTracks, savedFileName, withSaved, withoutSaved, type LibraryTrack, type SavedTrack } from './logic';

export const OFFLINE_SUPPORTED = Platform.OS !== 'web';
const KEY = 'sangat-saathi:library:saved:v1';

type State = { saved: SavedTrack[]; busy: Record<string, true>; failed: Record<string, true> };
let state: State = { saved: [], busy: {}, failed: {} };
const listeners = new Set<() => void>();
const set = (next: Partial<State>) => { state = { ...state, ...next }; listeners.forEach((l) => l()); };
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
const persist = () => AsyncStorage.setItem(KEY, JSON.stringify(state.saved)).catch(() => {});

const folder = () => new Directory(Paths.document, 'library-audio');

// Loaded once at start. Entries whose file is gone (cleared by the system or the person) are dropped.
let loaded = false;
function ensureLoaded() {
  if (loaded || !OFFLINE_SUPPORTED) return;
  loaded = true;
  AsyncStorage.getItem(KEY).then((raw) => {
    const saved = parseSavedTracks(raw).filter((s) => { try { return new File(s.file).exists; } catch { return false; } });
    set({ saved });
    persist();
  }).catch(() => {});
}

export async function saveForOffline(t: LibraryTrack) {
  if (!OFFLINE_SUPPORTED || state.busy[t.id]) return;
  const { [t.id]: _, ...failed } = state.failed;
  set({ busy: { ...state.busy, [t.id]: true }, failed });
  try {
    const dir = folder();
    if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
    const file = await File.downloadFileAsync(t.url, new File(dir, savedFileName(t.id)), { idempotent: true });
    set({ saved: withSaved(state.saved, { ...t, file: file.uri, savedAt: Date.now() }) });
    persist();
  } catch {
    set({ failed: { ...state.failed, [t.id]: true } });
  } finally {
    const { [t.id]: __, ...busy } = state.busy;
    set({ busy });
  }
}

export function deleteOffline(id: string) {
  const s = state.saved.find((x) => x.id === id);
  if (s) { try { const f = new File(s.file); if (f.exists) f.delete(); } catch {} }
  set({ saved: withoutSaved(state.saved, id) });
  persist();
}

export function useOffline() {
  ensureLoaded();
  const st = useSyncExternalStore(subscribe, () => state, () => state);
  return {
    supported: OFFLINE_SUPPORTED,
    saved: st.saved,
    fileFor: (id: string) => st.saved.find((s) => s.id === id)?.file ?? null,
    isBusy: (id: string) => !!st.busy[id],
    hasFailed: (id: string) => !!st.failed[id],
  };
}
