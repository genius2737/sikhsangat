// Loading and opening a text of Granths and Banis: used by its screens (./components.tsx) and by the Nitnem tab.
import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import { targetParams, type Target } from './logic';

// Data loading with the polite BaniDB messages. `run` is called again on retry.
export function useLoad<T>(run: () => Promise<T>, deps: unknown[]) {
  const [data, setData] = useState<T | null>(null);
  const [err, setErr] = useState<unknown>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    let alive = true;
    setData(null); setErr(null);
    run().then((d) => alive && setData(d)).catch((e) => alive && setErr(e ?? new Error('failed')));
    return () => { alive = false; };
  }, [...deps, n]);
  return { data, err, retry: () => setN((x) => x + 1) };
}

export const openTarget = (t: Target, focus?: string) => router.push({ pathname: '/granths/read', params: { ...targetParams(t), ...(focus ? { focus } : {}) } });
