// The chosen letters (./choice.ts) and the languages of our own pages, kept on this phone and shared by every screen. The
// same small store as the meanings (src/library/kirtanPrefs.ts): read once, told to every mounted screen, written on
// change. Storage failing only means the defaults are used.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { useContent } from '@/content';
import { scriptsViewOn } from '@/library/rowsLogic';
import { useAppLang } from '@/onboarding/store';
import { DEFAULT_LETTERS, cleanLetters, cleanWordLangs, legacyLetters, openLetters, packLetters, toggleWordLang, wordLangsOf, type Letters, type WordLang, type WordLangs } from './choice';

// `read` gives the saved value, and whether it was mended on the way (then it is written back, so that happens once).
function makeStore<T>(key: string, first: T, read: (raw: string) => { value: T; mended?: boolean }, earlier?: () => Promise<T | null>, pack: (v: T) => unknown = (v) => v) {
  let value = first, loaded = false, touched = false;
  const listeners = new Set<() => void>();
  const tell = (v: T, keep: boolean) => { value = v; listeners.forEach((l) => l()); if (keep) AsyncStorage.setItem(key, JSON.stringify(pack(v))).catch(() => {}); };
  const load = () => {
    if (loaded) return;
    loaded = true;
    AsyncStorage.getItem(key).then(async (raw) => {
      const got = raw ? read(raw) : { value: earlier ? await earlier() : null, mended: true };
      if (got.value !== null && !touched) tell(got.value, !!got.mended); // a choice made while this was read wins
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
const letters = makeStore<Letters>('sangat.letters.v1', { ...DEFAULT_LETTERS }, (raw) => { const o = openLetters(raw); return { value: o.letters, mended: o.mended }; }, async () => {
  const [app, sources, rows, kirtan] = await Promise.all(EARLIER.map((k) => AsyncStorage.getItem(k).catch(() => null)));
  return legacyLetters(app, sources, rows, kirtan);
}, packLetters);
// As they show: without the switch that lets it be hidden (feat_three_scripts), the Gurmukhi is on every page.
export function useLetters(): Letters {
  const chosen = letters.use();
  const { on } = useContent();
  return chosen.gurmukhi || scriptsViewOn(on('three_scripts'), on('karaoke_scripts')) ? chosen : { ...chosen, gurmukhi: true };
}
export const setLetters = (l: Letters) => letters.set(cleanLetters(l));

const words = makeStore<WordLangs | null>('sangat.wordLangs.v1', null, (raw) => ({ value: cleanWordLangs(raw) }));
export function useWordLangs(): [WordLang[], (l: WordLang) => void] {
  const chosen = words.use();
  const app = useAppLang() as WordLang;
  const now = wordLangsOf(chosen, app);
  return [now, (l) => words.set(toggleWordLang(now, l))];
}
