import { useCallback, useEffect, useState } from 'react';
import { shareWords } from '@/share';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import { LOCATE_TIMEOUT_MS, Origin, Place, Saved, type Tr, coarse, shareText, shownName, toSaved } from './logic';
import { router } from 'expo-router';
import { placeParams, pressWay, townParams, aroundParams, setAround } from './maps';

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

// Shows the system prompt if needed, then gets one approximate position (owner, 26 Dec 2026): the Android app asks only for the
// approximate permission and the iPhone for reduced accuracy (app.json), and whatever the phone or browser gives is rounded here
// to about 1 km before anything uses it. The position stays in memory for this visit only.
// `onAllowed` runs once permission is there, so the screen starts its search clock after the prompt, not before.
export async function locate(onAllowed?: () => void): Promise<LocateResult> {
  try {
    const p = await Location.requestForegroundPermissionsAsync();
    if (!p.granted) return { ok: false, reason: 'denied' };
    onAllowed?.();
    if (!(await Location.hasServicesEnabledAsync())) return { ok: false, reason: 'off' };
    const fresh = Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low });
    const late = new Promise<null>((r) => setTimeout(() => r(null), LOCATE_TIMEOUT_MS));
    const pos = (await Promise.race([fresh, late]).catch(() => null))
      ?? (await Location.getLastKnownPositionAsync({ maxAge: 10 * 60 * 1000 }).catch(() => null));
    if (!pos) return { ok: false, reason: 'unavailable' };
    return { ok: true, origin: { lat: coarse(pos.coords.latitude), lon: coarse(pos.coords.longitude) } };
  } catch {
    return { ok: false, reason: 'unavailable' };
  }
}

// The place on Google's or OpenStreetMap's own map, inside the app (owner, 30 Nov 2026: nothing opens the maps app or
// any other app): our Gurdwara map screen (app/gurdwara-map.tsx). `way`: it opens on Directions.
export function openMap(p: Origin & { name: string }, way = false) {
  pressWay(way);
  router.push({ pathname: '/gurdwara-map', params: placeParams({ ...p, name: shownName(p.name) }, way) } as never);
}
// The Gurdwaras of a searched area on the map: a town by its name; the person's own area is handed over in memory only.
export function openAreaMap(origin: Origin, town: string) {
  if (!town) setAround(origin);
  router.push({ pathname: '/gurdwara-map', params: town ? townParams(town, origin) : aroundParams() } as never);
}

// "Google receives..." is read once, before the first Google map (app/gurdwara-map.tsx). Kept on this phone only. v2 (27 Dec
// 2026): the note also says that the way starts near the person by itself, so those who read the first one read it again.
const GOOGLE_READ_KEY = 'sangat-saathi:gurdwaras:google-map:v2';
let googleRead: boolean | null = null;
export function useGoogleNote(): [boolean | null, () => void] {
  const [read, setRead] = useState<boolean | null>(googleRead);
  useEffect(() => {
    if (googleRead !== null) return;
    let live = true;
    AsyncStorage.getItem(GOOGLE_READ_KEY).then((v) => v === 'yes', () => false).then((v) => { googleRead ??= v; if (live) setRead(googleRead); });
    return () => { live = false; };
  }, []);
  return [read, useCallback(() => { googleRead = true; setRead(true); AsyncStorage.setItem(GOOGLE_READ_KEY, 'yes').catch(() => {}); }, [])];
}

export const sharePlace = (p: Place, tr?: Tr) => { shareWords({ title: shownName(p.name), message: shareText(p, tr) }); };
