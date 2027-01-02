// "Save for offline": downloads one track to this phone only when the person taps it, so it plays without internet.
// Files live in the app's document folder: library-audio/<id>.mp3 and, when the track has word timings, its
// library-audio/<id>.words.json beside it (kirtan lines: <id>.lines.json), so they still light up offline. The list of saved tracks is in
// AsyncStorage. Nothing is bundled in the app package. Not offered in the web preview (no file system there).
import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Directory, File, Paths } from 'expo-file-system';
import * as Network from 'expo-network';
import { baniTag, canDownload, nextWaiting, packSavedTracks, parseSavedTracks, parseWaiting, parseWifiOnly, savedFileName, savedLinesName, savedWordsName, withSaved, withoutSaved, type LibraryTrack, type SavedTrack } from './logic';
import { parseSavedWords, parseWords, type WordTimings } from './wordsync';
import { parseKirtanLines, type KirtanTimings } from './kirtansync';
import { getJson, linesPath, wordsPath } from './api';

export const OFFLINE_SUPPORTED = Platform.OS !== 'web';
const KEY = 'sangat-saathi:library:saved:v1';
const WIFI_KEY = 'sangat-saathi:library:wifi-only:v1';
const WAIT_KEY = 'sangat-saathi:library:waiting-wifi:v1';

// failed: tracks that did not download, kept whole so they can be retried; why: 'wifi' (waiting for Wi-Fi) or 'error'.
export type Failed = { track: LibraryTrack; why: 'wifi' | 'error' };
type State = { saved: SavedTrack[]; busy: Record<string, true>; failed: Record<string, Failed>; wifiOnly: boolean };
let state: State = { saved: [], busy: {}, failed: {}, wifiOnly: false };
const listeners = new Set<() => void>();
const set = (next: Partial<State>) => { state = { ...state, ...next }; listeners.forEach((l) => l()); };
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
// File names only, never full paths: an iPhone changes the app's folder on every update (packSavedTracks).
const persist = () => AsyncStorage.setItem(KEY, packSavedTracks(state.saved)).catch(() => {});
// The downloads waiting for Wi-Fi, so they still start on Wi-Fi after the app was closed (download manager).
const waitingNow = () => Object.values(state.failed).filter((f) => f.why === 'wifi').map((f) => f.track);
const persistWaiting = () => AsyncStorage.setItem(WAIT_KEY, JSON.stringify(waitingNow())).catch(() => {});

const folder = () => new Directory(Paths.document, 'library-audio');
const place = (name: string) => new File(folder(), name).uri;
const exists = (uri: string) => { try { return !!uri && new File(uri).exists; } catch { return false; } };
const remove = (uri: string) => { try { const f = new File(uri); if (f.exists) f.delete(); } catch {} };

// Loaded once at start. Entries whose audio is gone (cleared by the system or the person) are dropped; a timings file
// that is gone is forgotten and the track just plays without highlighting.
let loaded = false;
let ready: Promise<void> = Promise.resolve();
function ensureLoaded() {
  if (loaded || !OFFLINE_SUPPORTED) return;
  loaded = true;
  const wifiRead = AsyncStorage.getItem(WIFI_KEY).then((raw) => set({ wifiOnly: parseWifiOnly(raw) })).catch(() => {});
  // Waiting downloads come back as "waiting for Wi-Fi", and start once the phone is on Wi-Fi (or the rule is off).
  Promise.all([wifiRead, AsyncStorage.getItem(WAIT_KEY).catch(() => null)]).then(([, raw]) => {
    const waiting = parseWaiting(raw);
    if (!waiting.length) return;
    const failed = { ...state.failed };
    for (const t of waiting) if (!failed[t.id]) failed[t.id] = { track: t, why: 'wifi' };
    set({ failed });
    return ready.then(startWaiting);
  }).catch(() => {});
  try { Network.addNetworkStateListener((n) => { if (n.type === Network.NetworkStateType.WIFI || n.type === Network.NetworkStateType.ETHERNET) startWaiting(); }); } catch {}
  ready = AsyncStorage.getItem(KEY).then((raw) => {
    const saved = parseSavedTracks(raw, place).filter((s) => exists(s.file)).map((s) => (s.words && !exists(s.words) ? { ...s, words: '', bani: null } : s))
      .map((s) => (s.lines && !exists(s.lines) ? { ...s, lines: '' } : s)).map((s): SavedTrack => (s.words || s.lines ? s : { ...s, karaoke: '' }));
    set({ saved });
    persist();
  }).catch(() => {});
}

// Writes the timings next to the audio. The server's answer is checked first, so a bad one is never kept.
function writeBeside(name: string, raw: unknown): string {
  try {
    const dir = folder();
    if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
    const f = new File(dir, name);
    if (!f.exists) f.create();
    f.write(JSON.stringify(raw));
    return f.uri;
  } catch {
    return '';
  }
}
function writeWords(id: string, raw: unknown): { words: string; bani: number | null } | null {
  const words = parseWords(raw, id) ? writeBeside(savedWordsName(id), raw) : '';
  return words ? { words, bani: baniTag(raw) } : null;
}
const writeLines = (id: string, raw: unknown) => (parseKirtanLines(raw, id) ? writeBeside(savedLinesName(id), raw) : '');

export async function saveForOffline(t: LibraryTrack) {
  if (!OFFLINE_SUPPORTED || state.busy[t.id]) return;
  const { [t.id]: _, ...failed } = state.failed;
  set({ busy: { ...state.busy, [t.id]: true }, failed });
  let why: Failed['why'] = 'error';
  try {
    // Wi-Fi only (feat_download_manager): on mobile data, or when the connection type is not known, nothing is fetched.
    if (state.wifiOnly && !canDownload(true, await networkKind())) { why = 'wifi'; throw new Error('wifi'); }
    const dir = folder();
    if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
    const file = await File.downloadFileAsync(t.url, new File(dir, savedFileName(t.id)), { idempotent: true });
    // Timings are optional: most tracks have none, and the audio is still worth keeping if this request fails.
    const words = await getJson(wordsPath(t.id)).then((raw) => writeWords(t.id, raw), () => null);
    const lines = words ? '' : await getJson(linesPath(t.id)).then((raw) => writeLines(t.id, raw), () => '');
    set({ saved: withSaved(state.saved, { ...t, file: file.uri, savedAt: Date.now(), size: fileSize(file), words: words?.words ?? '', lines, bani: words?.bani ?? null }) });
    persist();
  } catch {
    set({ failed: { ...state.failed, [t.id]: { track: t, why } } });
  } finally {
    const { [t.id]: __, ...busy } = state.busy;
    set({ busy });
    persistWaiting();
  }
}

// Starts the downloads waiting for Wi-Fi one at a time (a phone on Wi-Fi, or "Download only on Wi-Fi" switched off).
// Stops at the first one that still has to wait, so mobile data is never used for them.
let starting = false;
async function startWaiting() {
  if (starting || !OFFLINE_SUPPORTED) return;
  starting = true;
  try {
    for (;;) {
      const t = nextWaiting(waitingNow(), state.saved, state.busy);
      if (!t) return;
      await saveForOffline(t);
      if (state.failed[t.id]?.why === 'wifi') return; // still not on Wi-Fi
      // A real failure is left for Try again (it is no longer waiting), so a dead link is not tried for ever.
    }
  } finally { starting = false; }
}

const fileSize = (f: File) => { try { return f.size || 0; } catch { return 0; } };
async function networkKind(): Promise<'wifi' | 'other' | 'unknown'> {
  try {
    const n = await Network.getNetworkStateAsync();
    if (n.type === Network.NetworkStateType.WIFI || n.type === Network.NetworkStateType.ETHERNET) return 'wifi';
    return n.type === Network.NetworkStateType.UNKNOWN || n.type === Network.NetworkStateType.NONE ? 'unknown' : 'other';
  } catch { return 'unknown'; }
}

export function setWifiOnly(on: boolean) {
  set({ wifiOnly: on });
  AsyncStorage.setItem(WIFI_KEY, String(on)).catch(() => {});
  if (!on) startWaiting(); // nothing waits for Wi-Fi any more
}

// Delete every saved copy (the Downloads screen asks first). Failed attempts are cleared too.
export function deleteAllOffline() {
  state.saved.forEach((s) => { remove(s.file); remove(s.words); remove(s.lines); });
  set({ saved: [], failed: {} });
  persist();
  persistWaiting();
}

export const forgetFailed = (id: string) => { const { [id]: _, ...failed } = state.failed; set({ failed }); persistWaiting(); };

export function deleteOffline(id: string) {
  const s = state.saved.find((x) => x.id === id);
  if (s) { remove(s.file); remove(s.words); remove(s.lines); }
  set({ saved: withoutSaved(state.saved, id) });
  persist();
}

const update = (id: string, change: Partial<SavedTrack>) => {
  set({ saved: state.saved.map((x) => (x.id === id ? { ...x, ...change } : x)) });
  persist();
};

// A saved track's timings, read from the phone (null: not saved, none kept, damaged, or the web preview).
export async function readSavedWords(id: string): Promise<WordTimings | null> {
  if (!OFFLINE_SUPPORTED) return null;
  ensureLoaded();
  await ready;
  const uri = state.saved.find((x) => x.id === id)?.words;
  if (!uri) return null;
  try { return parseSavedWords(await new File(uri).text(), id); } catch { return null; }
}

// Fresh timings from the server for a saved track: kept with it (a track saved before it had timings gets them now).
export function keepWords(id: string, raw: unknown) {
  if (!OFFLINE_SUPPORTED || !state.saved.some((x) => x.id === id)) return;
  const w = writeWords(id, raw);
  if (w) update(id, w);
}

// The server no longer has timings for this track (or they were hidden in the dashboard): forget the saved copy.
export function dropSavedWords(id: string) {
  const s = state.saved.find((x) => x.id === id);
  if (!OFFLINE_SUPPORTED || !s?.words) return;
  remove(s.words);
  update(id, { words: '', bani: null });
}

// The same for the kirtan lines of a saved recording: read without internet, renewed with the server's answer, and forgotten
// when the server says there are none any more (taken back, or switched off in the dashboard).
export async function readSavedLines(id: string): Promise<KirtanTimings | null> {
  if (!OFFLINE_SUPPORTED) return null;
  ensureLoaded();
  await ready;
  const uri = state.saved.find((x) => x.id === id)?.lines;
  if (!uri) return null;
  try { return parseKirtanLines(JSON.parse(await new File(uri).text()), id); } catch { return null; }
}
export function keepLines(id: string, raw: unknown) {
  if (!OFFLINE_SUPPORTED || !state.saved.some((x) => x.id === id)) return;
  const lines = writeLines(id, raw);
  if (lines) update(id, { lines, karaoke: 'lines' });
}
export function dropSavedLines(id: string) {
  const s = state.saved.find((x) => x.id === id);
  if (!OFFLINE_SUPPORTED || !s?.lines) return;
  remove(s.lines);
  update(id, { lines: '', karaoke: '' });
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
    failed: Object.values(st.failed),
    wifiOnly: st.wifiOnly,
  };
}
