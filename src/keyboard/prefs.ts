// In-app keyboard (feat_keyboard): the last language chosen and the Phonetic switch, remembered on the phone only.
// On the web nothing is saved (every visit starts in English). Never sent to the server or synced.
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { cleanPrefs, type Prefs } from './logic';

const KEY = 'sangat-saathi:keyboard:v1';
export const REMEMBERS = Platform.OS !== 'web';

export async function loadPrefs(): Promise<Prefs> {
  if (!REMEMBERS) return cleanPrefs(null);
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return cleanPrefs(raw ? JSON.parse(raw) : null);
  } catch {
    return cleanPrefs(null);
  }
}

export function savePrefs(p: Prefs) {
  if (!REMEMBERS) return;
  AsyncStorage.setItem(KEY, JSON.stringify(cleanPrefs(p))).catch(() => {});
}
