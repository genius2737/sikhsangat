// The kirtan line view's own two choices (Show lines, text size) and the meanings every screen shares, kept on this phone only. Same pattern as the other small
// stores: read once, shared by every mounted player, written back on change. Storage failing (web private mode) only
// means the defaults are used.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { DEFAULT_KIRTAN_PREFS, cleanKirtanPrefs, type KirtanPrefs } from './kirtansync';
import { MEANINGS, SCRIPTS, type TextPrefs } from './kirtanText';
import { useLetters } from '@/reading/letters';
import { useAppLang } from '@/onboarding/store';
import { defaultMeanings, cleanMeaningPrefs, legacyMeanings, type MeaningChoice, type MeaningPrefs, type RowPrefs } from './rowsLogic';

const KEY = 'sangat.kirtanLines.v1';
let state: KirtanPrefs = { ...DEFAULT_KIRTAN_PREFS };
const listeners = new Set<() => void>();
let loaded = false;
function load() {
  if (loaded) return;
  loaded = true;
  AsyncStorage.getItem(KEY).then((raw) => { if (raw) { state = cleanKirtanPrefs(raw); listeners.forEach((l) => l()); } }).catch(() => {});
}

export function setKirtanPrefs(change: Partial<KirtanPrefs>) {
  state = cleanKirtanPrefs({ ...state, ...change });
  listeners.forEach((l) => l());
  AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
}

// Reading scripts and meanings (src/library/kirtanText.ts) in the kirtan line view: the one reading choice of the whole app
// (src/reading/choice.ts). Changing it never touches the player, so the position and the lit line stay.
export function useTextPrefs(): TextPrefs {
  const letters = useLetters();
  const { prefs } = useMeaningChoice();
  const scripts = SCRIPTS.filter((k) => letters[k]);
  return { scripts: scripts.length ? scripts : ['gurmukhi'], meanings: MEANINGS.filter((k) => prefs[k]) };
}

export function useKirtanPrefs(): KirtanPrefs {
  const [, tick] = useState(0);
  useEffect(() => {
    load();
    const l = () => tick((n) => n + 1);
    listeners.add(l);
    return () => { listeners.delete(l); };
  }, []);
  return state;
}

// Karaoke in three languages (feat_karaoke_scripts, src/library/rowsLogic.ts): which extra rows are on, from the same choice.
export function useRowPrefs(): RowPrefs {
  const letters = useLetters();
  const { prefs } = useMeaningChoice();
  return { devanagari: letters.devanagari, roman: letters.roman, en: prefs.en, hi: prefs.hi };
}

// The Punjabi, Hindi and English meaning switches, kept on this phone and shared by every reader, Settings and (with
// Punjabi meaning first, feat_meanings_punjabi) the karaoke views. Same pattern as the stores above.
const MEANINGS_KEY = 'sangat.meanings.v1';
// Where the earlier meaning switches were saved (src/store.tsx KEY and src/sources/api.ts KEY), read once to carry them over.
const APP_KEY = 'sangat-saathi:v1';
const SOURCES_KEY = 'sangat-saathi:sources:v1';
let meanings: MeaningPrefs | null = null; // null until chosen: the app language's meaning
const meaningListeners = new Set<() => void>();
let meaningsLoaded = false;
// null: back to not chosen, the app language's meaning. It is written down as such, so the older choices are not read again.
export function setMeaningPrefs(next: MeaningPrefs | null) {
  meanings = next && cleanMeaningPrefs(next);
  meaningListeners.forEach((l) => l());
  AsyncStorage.setItem(MEANINGS_KEY, JSON.stringify(meanings)).catch(() => {});
}
// The choice and whether it was made: `chosen` is false until the person turns a meaning on or off (in a reader's Text
// panel, a karaoke view or Settings), so the readers can still fall back to English where the default is missing.
export function useMeaningChoice(): MeaningChoice {
  const [, tick] = useState(0);
  const lang = useAppLang();
  useEffect(() => {
    if (!meaningsLoaded) {
      meaningsLoaded = true;
      Promise.all([MEANINGS_KEY, APP_KEY, SOURCES_KEY].map((k) => AsyncStorage.getItem(k).catch(() => null))).then(([raw, app, sources]) => {
        if (raw === 'null') return;
        if (raw) meanings = cleanMeaningPrefs(raw, defaultMeanings(lang));
        else {
          // First time with the shared store: keep the meanings chosen earlier in Settings or the Granths reader.
          const earlier = meanings ? null : legacyMeanings(app, sources);
          if (!earlier) return;
          meanings = earlier;
          AsyncStorage.setItem(MEANINGS_KEY, JSON.stringify(meanings)).catch(() => {});
        }
        meaningListeners.forEach((l) => l());
      }).catch(() => {});
    }
    const l = () => tick((n) => n + 1);
    meaningListeners.add(l);
    return () => { meaningListeners.delete(l); };
  }, []);
  return meanings ? { prefs: meanings, chosen: true } : { prefs: defaultMeanings(lang), chosen: false };
}
