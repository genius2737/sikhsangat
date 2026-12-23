// Guided keyboard and play-along (feat_harm_guided): the learner's choices (speed, both names, fit or scroll, finger
// numbers), kept on this phone only, and the words in the app language (English unless feat_chrome_i18n is on).
import { useCallback, useSyncExternalStore } from 'react';
import { useContent } from '@/content';
import { useAppLang } from '@/onboarding/store';
import { DEFAULT_GUIDED, parseGuided, type GuidedPrefs } from './guided';
import { guidedText } from './guidedStrings';
import { makeStore } from './hooks';

export const GUIDED_KEY = 'sangat-saathi:harmonium:guided:v1';
const store = makeStore<GuidedPrefs>(GUIDED_KEY, DEFAULT_GUIDED, parseGuided);

// `on` is the switch (feat_harm_guided, with Learn Harmonium on). While it is off every screen is as it was.
export function useGuided() {
  const { on: feature } = useContent();
  const prefs = useSyncExternalStore(store.subscribe, store.get);
  const set = useCallback((patch: Partial<GuidedPrefs>) => store.set({ ...store.get(), ...patch }), []);
  return { on: feature('harmonium') && feature('harm_guided'), prefs, set };
}

export type GuidedT = (en: string, values?: Record<string, string | number>) => string;
export function useGuidedText(): GuidedT {
  const { on } = useContent();
  const lang = useAppLang();
  const enabled = on('chrome_i18n');
  return useCallback((en: string, values?: Record<string, string | number>) => guidedText(lang, en, values, enabled), [lang, enabled]);
}
