// Which Sehaj Paath recordings the server has (GET /api/sehaj/tracks). Asked once and shared by the Sehaj Paath screen and
// the Ang reader; asked again when a screen opens after a failure, or after ten minutes. Nothing is kept on the phone.
import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { API_URL } from '@/content';
import { CONTENT_TIMEOUT_MS, fetchJsonWithin } from '@/offline/load';
import { haveFromError, parseHave } from './logic';

type State = { have: number[] | null; load: 'asking' | 'ready' | 'failed' };
let state: State = { have: null, load: API_URL ? 'asking' : 'failed' };
let at = 0;
let asking: Promise<void> | null = null;
const listeners = new Set<() => void>();
const set = (s: State) => { state = s; listeners.forEach((l) => l()); };
const FRESH_MS = 10 * 60_000;

function ask(force = false) {
  if (!API_URL || asking || (!force && state.load === 'ready' && Date.now() - at < FRESH_MS)) return;
  if (!state.have) set({ have: null, load: 'asking' });
  asking = fetchJsonWithin(`${API_URL}/api/sehaj/tracks`, { timeoutMs: CONTENT_TIMEOUT_MS })
    .then((j) => { const have = parseHave(j); if (!have) throw new Error('bad answer'); at = Date.now(); set({ have, load: 'ready' }); })
    // An earlier answer stays: the recordings were there a moment ago.
    .catch((e) => {
      const none = haveFromError(e);
      if (none) { at = Date.now(); set({ have: none, load: 'ready' }); } else if (!state.have) set({ have: null, load: 'failed' });
    })
    .finally(() => { asking = null; });
}

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export function useSehajHave(on: boolean) {
  const s = useSyncExternalStore(subscribe, () => state, () => state);
  useEffect(() => { if (on) ask(); }, [on]);
  const retry = useCallback(() => ask(true), []);
  return { ...s, retry };
}
