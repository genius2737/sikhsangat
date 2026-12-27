import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { AppState, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '@/ui';
import { useChromeLang } from '@/chrome/useChrome';
import type { FamilyState, Prefs, Tree } from './logic';
import { familyStore } from './saved';
import { deletePhoto } from './files';
import { wordsFor, type Words } from './strings';

// ---------- saved trees: on this device only, no account, never uploaded ----------
export const FAMILY_KEY = 'sangat-saathi:familytree:v1';
// Reading, saving, the last good copy and what happens to a damaged tree are in ./saved.ts.
const store = familyStore(AsyncStorage, FAMILY_KEY);
// A big tree is a few hundred KB, so saving waits for a short pause in typing; going to the background saves at once.
let timer: ReturnType<typeof setTimeout> | null = null;
const flush = () => {
  if (timer) { clearTimeout(timer); timer = null; }
  store.flush().catch(() => {});
};
function set(next: FamilyState) {
  store.change(next);
  if (timer) clearTimeout(timer);
  timer = setTimeout(flush, 400);
}

export function useFamily() {
  const s = useSyncExternalStore(store.subscribe, store.get, store.get);
  const ready = useSyncExternalStore(store.subscribe, store.ready, store.ready);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (st) => { if (st !== 'active' && timer) flush(); });
    return () => sub.remove();
  }, []);
  const saveTree = useCallback((t: Tree) => set({ ...store.get(), trees: store.get().trees.map((x) => (x.id === t.id ? t : x)) }), []);
  const addTree = useCallback((t: Tree) => set({ ...store.get(), trees: [t, ...store.get().trees.filter((x) => x.id !== t.id)] }), []);
  // Back at its old place in the list, after a delete is taken back.
  const restoreTree = useCallback((t: Tree, at: number) => { const trees = store.get().trees.filter((x) => x.id !== t.id); trees.splice(at, 0, t); set({ ...store.get(), trees }); }, []);
  const deleteTree = useCallback((id: string) => set({ ...store.get(), trees: store.get().trees.filter((x) => x.id !== id) }), []);
  const setPrefs = useCallback((p: Partial<Prefs>) => set({ ...store.get(), prefs: { ...store.get().prefs, ...p } }), []);
  return { state: s, ready, saveTree, addTree, deleteTree, restoreTree, setPrefs };
}
// The latest copy of a tree, for event handlers that run after other changes.
export const currentTree = (id: string) => store.get().trees.find((t) => t.id === id);

// ---------- the last person or tree removed, which can still be brought back ----------
// Offered on the family tree screens until something else is removed or the phone app is left. Only then are the photos
// deleted from the app's folder, so what comes back has its photo again.
export type Removed = { kind: 'person' | 'tree'; name: string; treeId: string; photos: string[]; back: () => void };
let removed: Removed | null = null;
const removedSubs = new Set<() => void>();
const say = (r: Removed | null) => { removed = r; removedSubs.forEach((l) => l()); };
export function letGo() {
  removed?.photos.forEach(deletePhoto);
  if (removed) say(null);
}
export function offerBack(r: Removed) { letGo(); say(r); }
export function takeBack() { const r = removed; say(null); r?.back(); }
export const useRemoved = () => useSyncExternalStore((l) => { removedSubs.add(l); return () => { removedSubs.delete(l); }; }, () => removed, () => removed);
if (Platform.OS !== 'web') AppState.addEventListener('change', (st) => { if (st === 'background') letGo(); });

// What the form just saved, said once on the person's page that comes back.
let news = '';
export const tellNext = (text: string) => { news = text; };
export const takeNews = () => { const n = news; news = ''; return n; };

// What went wrong with the saved trees (null: nothing), the copies kept, and the ways on. Shown by ./SavedCopies.tsx.
export function useSavedCopies() {
  const trouble = useSyncExternalStore(store.subscribe, store.trouble, store.trouble);
  const kept = useSyncExternalStore(store.subscribe, store.kept, store.kept);
  return { trouble, kept, retry: store.retry, restore: store.restore, leave: store.leave, damaged: store.damaged, forget: store.forget };
}

// Text size and colours for the family tree screens. Large text scales everything; high contrast uses full ink
// for secondary text and thicker outlines.
export function useLook() {
  const t = useTheme();
  const { state: s } = useFamily();
  const { largeText, highContrast } = s.prefs;
  const scale = largeText ? 1.3 : 1;
  return {
    t, scale, highContrast,
    ink: t.ink,
    sub: highContrast ? t.ink : t.sub,
    line: highContrast ? t.ink : t.line,
    border: highContrast ? 2 : 1,
    fs: (n: number) => Math.round(n * scale),
  };
}
export type Look = ReturnType<typeof useLook>;

// The words of the Family tree screens in the app language: English while feat_chrome_i18n is off, as on every other
// screen. `const S = useWords();` inside a screen.
export function useWords(): Words {
  return wordsFor(useChromeLang());
}
