// Speak Punjabi: what is kept on this phone, and the list of lines (the owner's from the server, else the saved copy, else
// the starter copy in the app). Nothing the person says is kept or sent (src/gurmukhi/clipRecorder.ts deletes each take).
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '@/content';
import { CONTENT_TIMEOUT_MS, fetchJsonWithin } from '@/offline/load';
import { EMPTY_SPEAK, parseSpeak, speakRows, type SpeakRow, type SpeakState } from './speak';

const KEY = 'sangat-saathi:learn:speak:v1', LINES_KEY = 'sangat-saathi:learn:speak-lines:v1';
let state: SpeakState = EMPTY_SPEAK, loaded = false;
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const load = () => (loading ??= AsyncStorage.getItem(KEY).catch(() => null).then((raw) => { state = parseSpeak(raw); loaded = true; emit(); }));
const subscribe = (l: () => void) => { listeners.add(l); load(); return () => { listeners.delete(l); }; };

export function useSpeak() {
  const s = useSyncExternalStore(subscribe, () => state);
  const ready = useSyncExternalStore(subscribe, () => loaded);
  const change = useCallback((make: (now: SpeakState) => SpeakState) => {
    state = make(state); emit();
    AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
  }, []);
  return { state: s, ready, change };
}

// Asked for once while the app is open. A lesson in hand never changes under the learner: the page keeps the rows it began with.
let lines: Promise<SpeakRow[]> | null = null;
async function read(): Promise<SpeakRow[]> {
  if (API_URL) {
    const got = await fetchJsonWithin(`${API_URL}/api/speak_lines`, { timeoutMs: CONTENT_TIMEOUT_MS }).then(speakRows, () => []);
    if (got.length) { AsyncStorage.setItem(LINES_KEY, JSON.stringify(got)).catch(() => {}); return got; }
  }
  const kept = await AsyncStorage.getItem(LINES_KEY).then((raw) => speakRows(JSON.parse(raw ?? '[]')), () => []);
  if (kept.length) return kept;
  lines = null; // the starter copy is shown now, and the server is asked again next time
  return speakRows((await import('../data/seed/speak_lines.json')).default);
}
export function useSpeakLines(): SpeakRow[] | null {
  const [rows, setRows] = useState<SpeakRow[] | null>(null);
  useEffect(() => {
    let live = true;
    (lines ??= read()).then((r) => { if (live) setRows(r); }, () => { lines = null; if (live) setRows([]); });
    return () => { live = false; };
  }, []);
  return rows;
}
