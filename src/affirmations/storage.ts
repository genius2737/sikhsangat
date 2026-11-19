// Subliminal Affirmation choices, lists and recordings, kept on this phone only. Choices and lists are in AsyncStorage; each
// recording of the person's own voice is a file in the app's private storage (affirmations-voice/<line id>.m4a in the
// document folder). Nothing here is sent anywhere, and no audio is ever stored on the server.
import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Directory, File, Paths } from 'expo-file-system';
import { EMPTY, cleanState, recordingName, setRecording, type Prefs, type State } from './logic';

const KEY = 'sangat-saathi:affirmations:v1';
export const CAN_RECORD = Platform.OS !== 'web';

let state: State = EMPTY;
let loaded = false;
let ready: Promise<void> = Promise.resolve();
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

function ensureLoaded() {
  if (loaded) return;
  loaded = true;
  ready = AsyncStorage.getItem(KEY).then((raw) => { state = cleanState(raw); listeners.forEach((l) => l()); }).catch(() => {});
}

// Every change goes through here and is saved at once. Recording files no line uses any more are deleted.
export function update(change: (s: State) => State | null) {
  ensureLoaded();
  ready.then(() => {
    const next = change(state);
    if (!next || next === state) return;
    const before = state.recordings;
    state = next;
    listeners.forEach((l) => l());
    AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
    for (const [id, uri] of Object.entries(before)) if (state.recordings[id] !== uri) dropFile(uri);
  });
}
export const setPrefs = (p: Partial<Prefs>) => update((s) => ({ ...s, prefs: { ...s.prefs, ...p } }));

export function useAffirmations(): State {
  ensureLoaded();
  return useSyncExternalStore(subscribe, () => state, () => state);
}
export const whenReady = () => { ensureLoaded(); return ready; };

// ---------- recordings ----------
const folder = () => new Directory(Paths.document, 'affirmations-voice');

function dropFile(uri: string) {
  try { const f = new File(uri); if (f.exists) f.delete(); } catch {}
}

// Moves a finished recording (the recorder's temporary file) into the app's private folder for this line.
// A new name each time, so the player never plays an older copy it has kept in memory.
export async function keepRecording(tempUri: string, lineId: string): Promise<boolean> {
  if (!CAN_RECORD) return false;
  try {
    const dir = folder();
    if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
    const dest = new File(dir, `${Date.now().toString(36)}-${recordingName(lineId)}`);
    const src = new File(tempUri);
    await src.copy(dest);
    try { src.delete(); } catch {}
    update((s) => setRecording(s, lineId, dest.uri));
    return true;
  } catch {
    return false;
  }
}
export const deleteRecording = (lineId: string) => update((s) => (s.recordings[lineId] ? setRecording(s, lineId, null) : null));
