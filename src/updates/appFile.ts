// The newest app file the server gives out (GET /api/app/version, backend/phoneapp.js). An update inside the app reaches only the app files with
// the same phone part (app.json, runtimeVersion); a person with an older one gets no more of them and has to be told (docs/APP-UPDATES.md).
import { useEffect, useState, useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import * as WebBrowser from 'expo-web-browser';
import { API_URL } from '@/content';
import { CONTENT_TIMEOUT_MS, fetchJsonWithin } from '@/offline/load';
import { newerFile } from './file';

const KEY = 'sangat-saathi:app-file-later:v1', LATER_MS = 3 * 86400000;
let newer = '';
const subs = new Set<() => void>();
const listen = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const useAppFile = (): string => useSyncExternalStore(listen, () => newer);

// true: the server said which one it gives out, or that it has none. Otherwise it is asked again (asking.ts).
export async function askAppFile(): Promise<boolean> {
  if (Platform.OS !== 'android' || !API_URL) return true;
  const got = await fetchJsonWithin(`${API_URL}/api/app/version`, { timeoutMs: CONTENT_TIMEOUT_MS }).catch((e) => (e?.status === 404 ? {} : null));
  if (!got) return false;
  const next = newerFile(Constants.expoConfig?.version, (got as { version?: unknown }).version);
  if (next !== newer) { newer = next; subs.forEach((f) => f()); }
  return true;
}

// "Later" on the line at the bottom: this version is not brought up again for three days. Settings, About always shows it.
export function useAppFileLater(version: string): { later: boolean; put: () => void } {
  const [until, setUntil] = useState<{ version: string; at: number } | null>(null);
  useEffect(() => { let here = true; AsyncStorage.getItem(KEY).then((s) => JSON.parse(s ?? '{}')).catch(() => ({})).then((x) => { if (here) setUntil({ version: String(x?.version ?? ''), at: Number(x?.at) || 0 }); }); return () => { here = false; }; }, []);
  const past = until ? Date.now() - until.at : 0;
  return {
    later: !until || (until.version === version && past >= 0 && past < LATER_MS),
    put: () => { const x = { version, at: Date.now() }; setUntil(x); AsyncStorage.setItem(KEY, JSON.stringify(x)).catch(() => {}); },
  };
}

export const appFileAddress = `${API_URL}/api/app`;
// The page with the download (backend/phoneapp.js), in the phone's browser on top of the app: only a browser hands an app to the phone to
// install, a page inside the app cannot. Its cross comes back here. false: this phone has no browser for it, and the address is shown instead.
export const openAppFile = (): Promise<boolean> => WebBrowser.openBrowserAsync(appFileAddress).then(() => true, () => false);
