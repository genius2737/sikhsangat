import { useEffect, useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fetchAngVerses, removeAngCache, type Verse } from './api/banidb';
import { oncePerRun } from './offline/load';
import { CACHE_SIZE, isAng, touch } from './sggs/ang';

// Guru Granth Sahib reader state, kept apart from the main store (src/store.tsx):
// the last Ang read, whether the "Respect while reading" note was seen, and which Angs are saved for offline use.
// Each saved Ang's text lives under its own key (KEY + ':ang:<n>') so the small index here stays cheap to rewrite.
// Bookmarks are not kept here: the Reader's Save button stores "ang:<n>" in the main store's favourites, which
// the Saved screen already lists.
export type SggsState = {
  lastAng: number | null;
  lastAt: number; // ms since epoch, 0 if never
  noteSeen: boolean;
  cached: number[]; // Angs saved on the phone, most recently used first, at most CACHE_SIZE
  legacyCleared: boolean; // old banidb:ang:<n> copies removed once
};

const KEY = 'sangat-saathi:sggs:v1';
const angKey = (n: number) => `${KEY}:ang:${n}`;
const DEFAULT: SggsState = { lastAng: null, lastAt: 0, noteSeen: false, cached: [], legacyCleared: false };

let state: SggsState = DEFAULT;
let loaded = false;
let loading: Promise<void> | null = null;
let saveTimer: ReturnType<typeof setTimeout> | null = null;
const listeners = new Set<() => void>();

function clean(raw: unknown): SggsState {
  const s = (raw && typeof raw === 'object' ? raw : {}) as Partial<SggsState>;
  return {
    lastAng: isAng(s.lastAng) ? s.lastAng : null,
    lastAt: typeof s.lastAt === 'number' ? s.lastAt : 0,
    noteSeen: s.noteSeen === true,
    cached: Array.isArray(s.cached) ? s.cached.filter(isAng).slice(0, CACHE_SIZE) : [],
    legacyCleared: s.legacyCleared === true,
  };
}

export function loadSggsState(): Promise<void> {
  if (!loading) {
    loading = AsyncStorage.getItem(KEY)
      .then((raw) => {
        const saved = clean(raw ? JSON.parse(raw) : null);
        // Anything set before the load finished wins over what was on disk.
        state = {
          lastAng: state.lastAng ?? saved.lastAng,
          lastAt: Math.max(state.lastAt, saved.lastAt),
          noteSeen: state.noteSeen || saved.noteSeen,
          cached: [...state.cached, ...saved.cached.filter((a) => !state.cached.includes(a))].slice(0, CACHE_SIZE),
          legacyCleared: saved.legacyCleared,
        };
      })
      .catch(() => {})
      .finally(() => {
        loaded = true;
        emit();
        if (!state.legacyCleared) removeAngCache().then(() => update((s) => ({ ...s, legacyCleared: true })));
      });
  }
  return loading;
}

function emit() { listeners.forEach((l) => l()); }

function update(fn: (s: SggsState) => SggsState) {
  state = fn(state);
  emit();
  if (saveTimer) clearTimeout(saveTimer);
  // Only write once the saved copy has been merged in, so an early write can't wipe it.
  saveTimer = setTimeout(() => { loadSggsState().then(() => AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {})); }, 300);
}

export function getSggsState() { return state; }
export function isSggsStateLoaded() { return loaded; }

export function setLastAng(ang: number) {
  if (isAng(ang)) update((s) => ({ ...s, lastAng: ang, lastAt: Date.now() }));
}

// Settings > Reset reading progress: "Continue from Ang" goes too (C-1 journey: it stayed after a reset).
export async function clearLastAng() {
  await loadSggsState();
  update((s) => ({ ...s, lastAng: null, lastAt: 0 }));
  // Saved now, not after update's 300 ms wait, so "Reading progress reset" is true even if the app closes at once.
  if (saveTimer) clearTimeout(saveTimer);
  await AsyncStorage.setItem(KEY, JSON.stringify(state));
}

// Accepted once, in the welcome tour or on the Guru Granth Sahib screen, and never asked again. Written at once (after
// the saved copy is merged in), not after update's 300 ms wait, so closing the app straight after cannot lose it.
export function markNoteSeen() {
  update((s) => ({ ...s, noteSeen: true }));
  if (saveTimer) clearTimeout(saveTimer);
  loadSggsState().then(() => AsyncStorage.setItem(KEY, JSON.stringify(state))).catch(() => {});
}

// Marks an Ang as just used and deletes the text of any Ang pushed out of the last CACHE_SIZE.
function remember(ang: number) {
  const { order, dropped } = touch(state.cached, ang);
  if (dropped.length) AsyncStorage.multiRemove(dropped.map(angKey)).catch(() => {});
  update((s) => ({ ...s, cached: order }));
}

async function readCopy(ang: number): Promise<Verse[] | null> {
  try {
    const raw = await AsyncStorage.getItem(angKey(ang));
    const v = raw ? JSON.parse(raw) : null;
    return Array.isArray(v) && v.length ? v : null;
  } catch { return null; }
}

// BaniDB asks that copies are renewed, so its corrections reach everybody: a saved Ang is asked for again, behind the
// reader, the first time it is opened while the app runs (as the banis and the Granths are).
const refresh = oncePerRun();
const inFlight = new Map<number, Promise<Verse[]>>();

function download(ang: number): Promise<Verse[]> {
  let p = inFlight.get(ang);
  if (!p) {
    p = fetchAngVerses(ang)
      .then((v) => {
        refresh(String(ang)); // new now
        AsyncStorage.setItem(angKey(ang), JSON.stringify(v)).then(() => remember(ang)).catch(() => {});
        return v;
      })
      .finally(() => inFlight.delete(ang));
    inFlight.set(ang, p);
  }
  return p;
}

// The text of one Ang: the saved copy if there is one (instant, works offline), otherwise from BaniDB.
export async function loadAng(ang: number): Promise<Verse[]> {
  await loadSggsState();
  if (state.cached.includes(ang)) {
    const copy = await readCopy(ang);
    if (copy) {
      remember(ang);
      const after = refresh(String(ang));
      if (after !== null) setTimeout(() => { download(ang).catch(() => {}); }, after);
      return copy;
    }
  }
  return download(ang);
}

// Downloads an Ang in the background so it opens instantly (and offline) later. Errors are ignored.
export function prefetchAng(ang: number) {
  if (!isAng(ang)) return;
  loadSggsState().then(() => { if (!state.cached.includes(ang)) download(ang).catch(() => {}); });
}

export const isAngSaved = (s: SggsState, ang: number) => s.cached.includes(ang);

function subscribe(l: () => void) {
  listeners.add(l);
  return () => { listeners.delete(l); };
}

// Live SGGS state; loads from storage on first use. Check `ready` before trusting `lastAng` or `noteSeen`.
export function useSggsState() {
  useEffect(() => { loadSggsState(); }, []);
  const s = useSyncExternalStore(subscribe, getSggsState);
  const ready = useSyncExternalStore(subscribe, isSggsStateLoaded);
  return { state: s, ready };
}
