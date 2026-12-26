// The chosen letters (./choice.ts) and the languages of our own pages, kept on this phone and shared by every screen. The
// same small store as the meanings (src/library/kirtanPrefs.ts): read once, told to every mounted screen, written on
// change. Storage failing only means the defaults are used.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { useAppLang } from '@/onboarding/store';
import { DEFAULT_LETTERS, cleanLetters, cleanWordLangs, legacyLetters, toggleWordLang, wordLangsOf, type Letters, type WordLang, type WordLangs } from './choice';

function makeStore<T>(key: string, first: T, read: (raw: string) => T, earlier?: () => Promise<T | null>) {
  let value = first, loaded = false, touched = false;
  const listeners = new Set<() => void>();
  const tell = (v: T, keep: boolean) => { value = v; listeners.forEach((l) => l()); if (keep) AsyncStorage.setItem(key, JSON.stringify(v)).catch(() => {}); };
  const load = () => {
    if (loaded) return;
    loaded = true;
    AsyncStorage.getItem(key).then(async (raw) => {
      const v = raw ? read(raw) : earlier ? await earlier() : null;
      if (v !== null && !touched) tell(v, !raw); // a choice made while this was read wins
    }).catch(() => {});
  };
  return {
    set: (v: T) => { touched = true; tell(v, true); },
    use: (): T => {
      const [, tick] = useState(0);
      useEffect(() => {
        load();
        const l = () => tick((n) => n + 1);
        listeners.add(l);
        return () => { listeners.delete(l); };
      }, []);
      return value;
    },
  };
}

// Where the letters were kept before, each screen its own: read once to carry them over.
const EARLIER = ['sangat-saathi:v1', 'sangat-saathi:sources:v1', 'sangat.karaokeRows.v1', 'sangat.kirtanText.v1'];
const letters = makeStore<Letters>('sangat.letters.v1', { ...DEFAULT_LETTERS }, cleanLetters, async () => {
  const [app, sources, rows, kirtan] = await Promise.all(EARLIER.map((k) => AsyncStorage.getItem(k).catch(() => null)));
  return legacyLetters(app, sources, rows, kirtan);
});
export const useLetters = letters.use;
export const setLetters = (l: Letters) => letters.set(cleanLetters(l));

const words = makeStore<WordLangs | null>('sangat.wordLangs.v1', null, cleanWordLangs);
export function useWordLangs(): [WordLang[], (l: WordLang) => void, () => void] {
  const chosen = words.use();
  const app = useAppLang() as WordLang;
  const now = wordLangsOf(chosen, app);
  return [now, (l) => words.set(toggleWordLang(now, l)), () => words.set({ en: true, pa: true, hi: true })];
}
