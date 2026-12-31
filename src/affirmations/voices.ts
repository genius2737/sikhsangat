// The phone's voices (expo-speech), read when something is to be spoken and never at the start of the app. Some phones and
// browsers list them a moment late, and a person may add one in the phone's settings, so they are read again: while the list is
// empty, and each time the app comes back to the front.
import { useEffect, useSyncExternalStore } from 'react';
import { AppState } from 'react-native';
import * as Speech from 'expo-speech';
import type { PhoneVoice } from './speak';

const AGAIN = [0, 1500, 4000]; // ms after the first look
let list: PhoneVoice[] | null = null; // null: not known yet
let asked = false;
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

const same = (a: PhoneVoice[] | null, b: PhoneVoice[]) => !!a && a.length === b.length && a.every((v, i) => v.identifier === b[i].identifier);
async function read(last: boolean): Promise<boolean> {
  let got: PhoneVoice[] = [];
  try { got = (await Speech.getAvailableVoicesAsync()).map((v) => ({ identifier: v.identifier, name: v.name, language: v.language, quality: String(v.quality ?? '') })); } catch { /* no speech here */ }
  // An empty answer is believed only at the last look.
  if ((got.length || last) && !same(list, got)) { list = got; listeners.forEach((l) => l()); }
  return got.length > 0;
}
export function lookForVoices() {
  if (asked) return;
  asked = true;
  const look = (i: number) => { setTimeout(() => { read(i === AGAIN.length - 1).then((found) => { if (!found && i < AGAIN.length - 1) look(i + 1); }); }, i ? AGAIN[i] - AGAIN[i - 1] : 0); };
  look(0);
}
export const voicesNow = () => list;

/** The phone's voices while `want`; null until they are known. */
export function useVoices(want = true): PhoneVoice[] | null {
  useEffect(() => {
    if (!want) return;
    lookForVoices();
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') read(false); });
    return () => sub.remove();
  }, [want]);
  return useSyncExternalStore(subscribe, () => list, () => list);
}
