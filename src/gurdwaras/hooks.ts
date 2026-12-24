import { useCallback, useEffect, useState } from 'react';
import { shareWords } from '@/share';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import { LOCATE_TIMEOUT_MS, Origin, Place, Saved, type Tr, osmUrl, shareText, shownName, toSaved } from './logic';
import { openLink } from '@/links/open';

// The last results, for offline viewing. Holds Gurdwara names, distances and coordinates only, never the search origin.
const SAVED_KEY = 'sangat-saathi:gurdwaras:last:v1';

export function useSavedResults(): [Saved | null, (s: Saved) => void] {
  const [saved, setSaved] = useState<Saved | null>(null);
  useEffect(() => {
    AsyncStorage.getItem(SAVED_KEY)
      .then((v) => { if (v) setSaved(toSaved(JSON.parse(v))); })
      .catch(() => {});
  }, []);
  const save = useCallback((s: Saved) => {
    setSaved(s);
    AsyncStorage.setItem(SAVED_KEY, JSON.stringify(s)).catch(() => {});
  }, []);
  return [saved, save];
}

export type Permission = 'granted' | 'ask' | 'blocked';

// Reads the current state without showing the system prompt.
export async function locationPermission(): Promise<Permission> {
  try {
    const p = await Location.getForegroundPermissionsAsync();
    if (p.granted) return 'granted';
    return p.canAskAgain ? 'ask' : 'blocked';
  } catch {
    return 'ask';
  }
}

export type LocateResult = { ok: true; origin: Origin } | { ok: false; reason: 'denied' | 'off' | 'unavailable' };

// Shows the system prompt if needed, then gets one position. The position stays in memory for this visit only.
// `onAllowed` runs once permission is there, so the screen starts its search clock after the prompt, not before.
export async function locate(onAllowed?: () => void): Promise<LocateResult> {
  try {
    const p = await Location.requestForegroundPermissionsAsync();
    if (!p.granted) return { ok: false, reason: 'denied' };
    onAllowed?.();
    if (!(await Location.hasServicesEnabledAsync())) return { ok: false, reason: 'off' };
    const fresh = Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    const late = new Promise<null>((r) => setTimeout(() => r(null), LOCATE_TIMEOUT_MS));
    const pos = (await Promise.race([fresh, late]).catch(() => null))
      ?? (await Location.getLastKnownPositionAsync({ maxAge: 10 * 60 * 1000 }).catch(() => null));
    if (!pos) return { ok: false, reason: 'unavailable' };
    return { ok: true, origin: { lat: pos.coords.latitude, lon: pos.coords.longitude } };
  } catch {
    return { ok: false, reason: 'unavailable' };
  }
}

// The place on OpenStreetMap's own embeddable map, inside the app (owner, 30 Nov 2026: nothing opens the maps app or
// any other app). The viewer turns the OpenStreetMap link into its map embed (src/links/embed.ts).
export function openMap(p: Place) {
  openLink(osmUrl(p), { title: shownName(p.name), source: 'OpenStreetMap' });
}

export const sharePlace = (p: Place, tr?: Tr) => { shareWords({ title: shownName(p.name), message: shareText(p, tr) }); };
