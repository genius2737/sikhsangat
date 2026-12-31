// Positive affirmations: the person's choices, kept on this phone only (AsyncStorage). Nothing is sent anywhere.
import { useMemo, useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useContent } from '@/content';
import { DEFAULT_PREFS, cleanPrefs, cleanRows, cleanUserLines, linesFor, parseChoice, type EverywhereLine, type Prefs } from './everywhere';
import { lineIn, linesFor as playerLines } from './logic';
import { STARTER, WORDS } from './words';
import { useLineLang } from './useLineLang';
import { ownVersion } from '@/words/own';
import { useAffirmations } from './storage';

const KEY = 'sangat-saathi:affirm-everywhere:v1';
let state: Prefs = DEFAULT_PREFS;
let loaded = false;
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

function ensureLoaded() {
  if (loaded) return;
  loaded = true;
  AsyncStorage.getItem(KEY).then((raw) => { state = cleanPrefs(raw); listeners.forEach((l) => l()); }).catch(() => {});
}

export function setEverywhere(change: Partial<Prefs>) {
  ensureLoaded();
  state = cleanPrefs({ ...state, ...change });
  listeners.forEach((l) => l());
  AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
}

export function useEverywhere(): Prefs {
  ensureLoaded();
  return useSyncExternalStore(subscribe, () => state, () => state);
}

// The background's lines, the same for the faint words, the voice and both settings screens. `listed` is what can be
// ticked; `pool` is what is shown and read. `own` means the person's own list (feat_affirm_edit) is in use.
export function useBackgroundLines(p: Prefs) {
  const { on, content } = useContent();
  const mine = useAffirmations();
  const c = parseChoice(p.list);
  const lang = useLineLang(); // ready lines are shown and spoken in the language of the page
  const own = on('affirm_edit') && c.kind !== 'owner';
  const lines: EverywhereLine[] = useMemo(() => {
    const choice = parseChoice(p.list);
    if (!own || choice.kind === 'owner') return cleanRows((content as any).affirm_lines, lang, (en) => lineIn(en, lang, [...STARTER, ...WORDS]));
    const source = choice.kind === 'theme' ? { kind: 'theme' as const, theme: choice.theme as any } : { kind: 'list' as const, id: choice.id };
    return cleanUserLines(playerLines(source, WORDS, mine.lists, lang));
  }, [content, own, p.list, mine.lists, lang, ownVersion()]);
  const listed = useMemo(() => linesFor(lines, own ? 'all' : p.category), [lines, own, p.category]);
  const pool = useMemo(() => linesFor(lines, own ? 'all' : p.category, p.unticked), [lines, own, p.category, p.unticked]);
  return { own, lines, listed, pool, lists: mine.lists };
}
