// Subliminal Affirmation choices, lists and recordings, kept on this phone only. Choices and lists are in AsyncStorage; each
// recording of the person's own voice is a file in the app's private storage (affirmations-voice/<line id>.m4a in the
// document folder). Nothing here is sent anywhere, and no audio is ever stored on the server.
import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Directory, File, Paths } from 'expo-file-system';
import { onSynced } from '@/accounts/registry';
import { EMPTY, VOICE_FOLDER, cleanState, packState, recordingName, setRecording, stamp, type Prefs, type State } from './logic';

const KEY = 'sangat-saathi:affirmations:v1';
export const CAN_RECORD = Platform.OS !== 'web';

// A saved recording is a file name; the screens and the player get today's full path (packState in logic.ts).
const place = (name: string) => { try { return new File(folder(), name).uri; } catch { return ''; } };
const read = (raw: string | null) => cleanState(raw, place);

let state: State = EMPTY;
let loaded = false;
let ready: Promise<void> = Promise.resolve();
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

function ensureLoaded() {
  if (loaded) return;
  loaded = true;
  ready = AsyncStorage.getItem(KEY).then((raw) => { state = read(raw); listeners.forEach((l) => l()); }).catch(() => {});
  // After "Save my progress online" brings lists from the account, read them in so open screens show them at once.
  onSynced(KEY, (raw) => { state = read(raw); listeners.forEach((l) => l()); });
}

// Every change goes through here and is saved at once. Recording files no line uses any more are deleted.
export function update(change: (s: State) => State | null) {
  ensureLoaded();
  ready.then(() => {
    const next = change(state);
    if (!next || next === state) return;
    const before = state.recordings;
    state = stamp(state, next, Date.now());
    listeners.forEach((l) => l());
    AsyncStorage.setItem(KEY, packState(state)).catch(() => {});
    for (const [id, uri] of Object.entries(before)) if (state.recordings[id] !== uri) dropFile(uri);
  });
}
// "Seen N times": counted in memory and saved at most every 20 seconds, so the layer never writes to storage on every line.
const SEEN_KEY = 'sangat-saathi:affirmations:seen:v1';
let seen: Record<string, number> = {};
let seenLoaded = false, seenTimer: ReturnType<typeof setTimeout> | undefined;
const seenListeners = new Set<() => void>();
function loadSeen() {
  if (seenLoaded) return;
  seenLoaded = true;
  AsyncStorage.getItem(SEEN_KEY).then((raw) => {
    try { const v = raw ? JSON.parse(raw) : {}; for (const [k, n] of Object.entries(v)) if (typeof n === 'number' && Number.isFinite(n) && n > 0) seen[k] = Math.max(seen[k] ?? 0, Math.floor(n)); } catch {}
    seenListeners.forEach((l) => l());
  }).catch(() => {});
}
export function markSeen(id: string) {
  loadSeen();
  if (!/^[A-Za-z0-9_-]{1,40}$/.test(id) || Object.keys(seen).length > 2000) return;
  seen = { ...seen, [id]: (seen[id] ?? 0) + 1 };
  seenListeners.forEach((l) => l());
  if (!seenTimer) seenTimer = setTimeout(() => { seenTimer = undefined; AsyncStorage.setItem(SEEN_KEY, JSON.stringify(seen)).catch(() => {}); }, 20000);
}
export function useSeen(): Record<string, number> {
  loadSeen();
  return useSyncExternalStore((l) => { seenListeners.add(l); return () => { seenListeners.delete(l); }; }, () => seen, () => seen);
}

export const setPrefs = (p: Partial<Prefs>) => update((s) => ({ ...s, prefs: { ...s.prefs, ...p } }));

export function useAffirmations(): State {
  ensureLoaded();
  return useSyncExternalStore(subscribe, () => state, () => state);
}
export const whenReady = () => { ensureLoaded(); return ready; };

// ---------- recordings ----------
const folder = () => new Directory(Paths.document, VOICE_FOLDER);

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
