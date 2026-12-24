import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '@/ui';
import { useChromeLang } from '@/chrome/useChrome';
import { EMPTY_STATE, FamilyState, parseState, Prefs, Tree } from './logic';
import { wordsFor, type Words } from './strings';

// ---------- saved trees: on this device only, no account, never uploaded ----------
export const FAMILY_KEY = 'sangat-saathi:familytree:v1';
let state: FamilyState = EMPTY_STATE;
let loaded = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
let loading: Promise<void> | null = null;
function load() {
  loading ??= AsyncStorage.getItem(FAMILY_KEY).catch(() => null).then((raw) => { state = parseState(raw); loaded = true; emit(); });
  return loading;
}
// A big tree is a few hundred KB, so saving waits for a short pause in typing; going to the background saves at once.
let timer: ReturnType<typeof setTimeout> | null = null;
const flush = () => {
  if (timer) { clearTimeout(timer); timer = null; }
  AsyncStorage.setItem(FAMILY_KEY, JSON.stringify(state)).catch(() => {});
};
function set(next: FamilyState) {
  state = next; emit();
  if (timer) clearTimeout(timer);
  timer = setTimeout(flush, 400);
}
const subscribe = (l: () => void) => { listeners.add(l); load(); return () => { listeners.delete(l); }; };

export function useFamily() {
  const s = useSyncExternalStore(subscribe, () => state);
  const ready = useSyncExternalStore(subscribe, () => loaded);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (st) => { if (st !== 'active' && timer) flush(); });
    return () => sub.remove();
  }, []);
  const saveTree = useCallback((t: Tree) => set({ ...state, trees: state.trees.map((x) => (x.id === t.id ? t : x)) }), []);
  const addTree = useCallback((t: Tree) => set({ ...state, trees: [t, ...state.trees.filter((x) => x.id !== t.id)] }), []);
  const deleteTree = useCallback((id: string) => set({ ...state, trees: state.trees.filter((x) => x.id !== id) }), []);
  const setPrefs = useCallback((p: Partial<Prefs>) => set({ ...state, prefs: { ...state.prefs, ...p } }), []);
  return { state: s, ready, saveTree, addTree, deleteTree, setPrefs };
}
// The latest copy of a tree, for event handlers that run after other changes.
export const currentTree = (id: string) => state.trees.find((t) => t.id === id);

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
