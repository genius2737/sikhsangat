// Shabads in Learn Harmonium (feat_harmonium_shabads): one shared fetch of /api/harmonium/shabads, asked again after
// five minutes, and the last good answer kept on the phone so the lessons open offline too.
import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL, useContent } from '@/content';
import { toShabads, type ShabadLesson } from './shabads';

const KEY = 'sangat-saathi:harmonium:shabads:v1';
export type ShabadsState = { state: 'loading' | 'ready' | 'offline' | 'off'; lessons: ShabadLesson[] };

let shared: { at: number; ask: Promise<ShabadLesson[]> } | null = null;
let last: ShabadLesson[] | null = null;
function load(): Promise<ShabadLesson[]> {
  if (shared && Date.now() - shared.at < 5 * 60_000) return shared.ask;
  const ask = (async () => {
    if (!API_URL) throw new Error('no server');
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 10_000);
    try {
      const r = await fetch(`${API_URL}/api/harmonium/shabads`, { signal: ctl.signal });
      // 404: the server has no shabads to give (switched off there, or an older server): nothing is kept.
      if (r.status === 404) { AsyncStorage.removeItem(KEY).catch(() => {}); return (last = []); }
      if (!r.ok) throw new Error(String(r.status));
      const raw = await r.json();
      AsyncStorage.setItem(KEY, JSON.stringify(raw)).catch(() => {});
      return (last = toShabads(raw));
    } finally { clearTimeout(timer); }
  })();
  shared = { at: Date.now(), ask };
  ask.catch(() => { if (shared?.ask === ask) shared = null; }); // a failed ask is tried again next time
  return ask;
}
async function saved(): Promise<ShabadLesson[]> {
  try { const raw = await AsyncStorage.getItem(KEY); return raw ? toShabads(JSON.parse(raw)) : []; } catch { return []; }
}

// retry: Try again after a failed ask (a failed ask is never kept, so it really asks the server again).
export function useShabads(): ShabadsState & { retry: () => void } {
  const on = useContent().on('harmonium_shabads');
  const [st, setSt] = useState<ShabadsState>(() => (last ? { state: 'ready', lessons: last } : { state: 'loading', lessons: [] }));
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  useEffect(() => {
    if (!on) { setSt({ state: 'off', lessons: [] }); return; }
    let live = true;
    if (attempt) setSt((s) => (s.lessons.length ? s : { state: 'loading', lessons: [] }));
    load().then((lessons) => { if (live) setSt({ state: 'ready', lessons }); })
      .catch(async () => { const kept = last ?? (await saved()); if (live) setSt({ state: 'offline', lessons: kept }); });
    return () => { live = false; };
  }, [on, attempt]);
  return { ...st, retry };
}
