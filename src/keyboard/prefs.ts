// In-app keyboard (feat_keyboard) and the three keypads (feat_keypads): the last language chosen and the Phonetic
// switch, remembered on the device only. Without feat_keypads nothing is saved on the web (every visit starts in
// English); with it the web remembers too, and Punjabi is the default. Never sent to the server or synced.
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { cleanPrefs, type Prefs } from './logic';

const KEY = 'sangat-saathi:keyboard:v1';
export const REMEMBERS = Platform.OS !== 'web';

// One copy for the whole app, so the typing panel and the Pothi keypad always show the same choice.
let saved: unknown = null;
let loaded = false;
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((f) => f());

async function load(three: boolean) {
  if (loaded || (!REMEMBERS && !three)) return;
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!loaded && raw) saved = JSON.parse(raw);
  } catch {}
  loaded = true;
  tell();
}

function save(p: Prefs, three: boolean) {
  saved = cleanPrefs(p);
  loaded = true;
  tell();
  if (!REMEMBERS && !three) return;
  AsyncStorage.setItem(KEY, JSON.stringify(saved)).catch(() => {});
}

export function useKeypadPrefs(three: boolean, enabled = true): [Prefs, (p: Prefs) => void] {
  const [, setTick] = useState(0);
  useEffect(() => {
    const again = () => setTick((n) => n + 1);
    listeners.add(again);
    if (enabled) { load(three); again(); }
    return () => { listeners.delete(again); };
  }, [three, enabled]);
  return [cleanPrefs(saved, three ? 'pa' : 'en'), (p) => save(p, three)];
}
