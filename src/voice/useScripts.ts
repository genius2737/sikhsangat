// The Hear your lessons's scripts (./scripts.ts, 113 KB): read in the first time a screen with the tutor switched on needs them. On the
// website they are a file of their own; on a phone they are in the app and there at once (src/page/areas.ts).
import { useCallback, useEffect, useState } from 'react';
import { lazy, onItsWay } from '@/offline/lazy';
import { voiceScripts } from '@/page/areas';
import type { V } from './logic';

const scripts = lazy<V>(async () => voiceScripts((m) => m));
const atOnce = (): V | undefined => { const v = voiceScripts((m) => m); return onItsWay(v) ? (v.catch(() => {}), undefined) : v; };

export function useScripts(want: boolean): { V: V | undefined; failed: boolean; again: () => void } {
  const [V, setV] = useState<V | undefined>(() => scripts.now() ?? (want ? atOnce() : undefined));
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (V || !want) return;
    let live = true;
    setFailed(false);
    scripts.get().then((v) => { if (live) setV(v); }, () => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [V, want, attempt]);
  return { V, failed: failed && want && !V, again: useCallback(() => setAttempt((n) => n + 1), []) };
}
