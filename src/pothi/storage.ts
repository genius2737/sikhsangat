// My Gutka, Recently read and reading choices, kept on this phone only (AsyncStorage). The text of every Shabad in a
// list is also saved in the app's private storage (pothi-text/<id>.json in the document folder; browser storage on the
// web), so it opens without internet. Nothing here is sent anywhere.
import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Directory, File, Paths } from 'expo-file-system';
import { EMPTY, cleanState, keptIds, parseSavedShabad, savedFileName, type PothiShabad, type PothiState } from './logic';
import { POTHI_KEY } from '@/favourites/savedShabads';
import { fetchShabad } from './api';

const KEY = POTHI_KEY;
const WEB = Platform.OS === 'web';
const WEB_TEXT = 'sangat-saathi:pothi:text:';

let state: PothiState = EMPTY;
let loaded = false;
let ready: Promise<void> = Promise.resolve();
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

function ensureLoaded() {
  if (loaded) return;
  loaded = true;
  ready = AsyncStorage.getItem(KEY).then((raw) => { state = cleanState(raw); listeners.forEach((l) => l()); }).catch(() => {});
}

// Every change goes through here: saved at once. A Shabad newly put in a list has its text saved (it was just open, so
// it is in memory); texts no list needs any more are removed.
export function update(change: (s: PothiState) => PothiState | null) {
  ensureLoaded();
  ready.then(() => {
    const next = change(state);
    if (!next || next === state) return;
    const before = keptIds(state);
    state = next;
    listeners.forEach((l) => l());
    AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
    const now = keptIds(state);
    // The text is first read into memory, so Undo has it again without internet; it stays when it was undone meanwhile.
    before.forEach((id) => { if (!now.has(id)) readText(id).then((s) => { if (s && !memory.has(id)) memory.set(id, s); if (!keptIds(state).has(id)) dropText(id); }); });
    now.forEach((id) => { const s = memory.get(id); if (!before.has(id) && s) keepText(s); });
  });
}

export function usePothi(): PothiState {
  ensureLoaded();
  return useSyncExternalStore(subscribe, () => state, () => state);
}
export const getState = () => state;

// ---------- the saved texts ----------
const folder = () => new Directory(Paths.document, 'pothi-text');

export async function keepText(s: PothiShabad) {
  const text = JSON.stringify(s);
  if (WEB) return AsyncStorage.setItem(WEB_TEXT + s.id, text).catch(() => {});
  try {
    const dir = folder();
    if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
    const f = new File(dir, savedFileName(s.id));
    if (!f.exists) f.create();
    f.write(text);
  } catch {}
}

export async function readText(id: number): Promise<PothiShabad | null> {
  try {
    if (WEB) return parseSavedShabad(await AsyncStorage.getItem(WEB_TEXT + id));
    const f = new File(folder(), savedFileName(id));
    return f.exists ? parseSavedShabad(await f.text()) : null;
  } catch {
    return null;
  }
}

function dropText(id: number) {
  if (WEB) { AsyncStorage.removeItem(WEB_TEXT + id).catch(() => {}); return; }
  try { const f = new File(folder(), savedFileName(id)); if (f.exists) f.delete(); } catch {}
}

// Every saved text, for searching without internet.
export async function readAllKept(): Promise<PothiShabad[]> {
  ensureLoaded();
  await ready;
  const out = await Promise.all([...keptIds(state)].map(readText));
  return out.filter((x): x is PothiShabad => !!x);
}

// ---------- opening a Shabad ----------
// Network first. A Shabad in a list is (re)saved whenever it is fetched; without internet its saved copy is used.
const memory = new Map<number, PothiShabad>();
export async function loadShabad(id: number): Promise<{ shabad: PothiShabad; fromPhone: boolean }> {
  ensureLoaded();
  await ready;
  try {
    const shabad = memory.get(id) ?? (await fetchShabad(id));
    memory.set(id, shabad);
    if (keptIds(state).has(id)) keepText(shabad);
    return { shabad, fromPhone: false };
  } catch (e) {
    const saved = await readText(id);
    if (saved) return { shabad: saved, fromPhone: true };
    throw e;
  }
}
