import { useCallback, useEffect, useState } from 'react';
import { Linking, Platform, Share } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import { Origin, Place, Saved, directionsUrls, shareText, toSaved } from './logic';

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
export async function locate(): Promise<LocateResult> {
  try {
    const p = await Location.requestForegroundPermissionsAsync();
    if (!p.granted) return { ok: false, reason: 'denied' };
    if (!(await Location.hasServicesEnabledAsync())) return { ok: false, reason: 'off' };
    const fresh = Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    const late = new Promise<null>((r) => setTimeout(() => r(null), 15000));
    const pos = (await Promise.race([fresh, late]).catch(() => null))
      ?? (await Location.getLastKnownPositionAsync({ maxAge: 10 * 60 * 1000 }).catch(() => null));
    if (!pos) return { ok: false, reason: 'unavailable' };
    return { ok: true, origin: { lat: pos.coords.latitude, lon: pos.coords.longitude } };
  } catch {
    return { ok: false, reason: 'unavailable' };
  }
}

export const openAppSettings = () => Linking.openSettings().catch(() => {});

// Tries the maps app first, then the OpenStreetMap page in the browser.
export async function openDirections(p: Place) {
  for (const url of directionsUrls(p, Platform.OS)) {
    try { await Linking.openURL(url); return; } catch {}
  }
}

export const sharePlace = (p: Place) => { Share.share({ title: p.name, message: shareText(p) }).catch(() => {}); };
