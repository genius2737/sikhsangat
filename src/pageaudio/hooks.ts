// GET /api/page-audio for one page, kept in memory for this session so Back and forth does not ask again.
// States: loading, ready (with the answer), failed (with why: offline, busy, noServer, gone or failed). Try again asks anew.
import { useCallback, useEffect, useState } from 'react';
import { API_URL } from '@/content';
import { cleanAnswer, recordingsPage, type Answer } from './logic';

export type PageState = { state: 'loading' } | { state: 'ready'; answer: Answer } | { state: 'failed'; why: 'offline' | 'busy' | 'noServer' | 'failed' | 'gone' };
const kept = new Map<string, Answer>();
const TIMEOUT_MS = 25000;

export function usePageAudio(url: string): { view: PageState; retry: () => void } {
  const page = recordingsPage(url);
  const [tries, setTries] = useState(0);
  const [view, setView] = useState<PageState>(() => (kept.has(page) ? { state: 'ready', answer: kept.get(page)! } : { state: 'loading' }));
  useEffect(() => {
    let live = true;
    if (!page) { setView({ state: 'failed', why: 'failed' }); return; }
    const had = kept.get(page);
    if (had && tries === 0) { setView({ state: 'ready', answer: had }); return; }
    if (!API_URL) { setView({ state: 'failed', why: 'noServer' }); return; }
    setView({ state: 'loading' });
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS);
    (async () => {
      try {
        // Try again (tries > 0) asks the server not to use a kept failure, and the browser not to use its copy.
        const r = await fetch(`${API_URL}/api/page-audio?url=${encodeURIComponent(page)}${tries ? '&fresh=1' : ''}`, { signal: ctl.signal, ...(tries ? { cache: 'no-store' as RequestCache } : {}) });
        if (!live) return;
        if (r.status === 503) { setView({ state: 'failed', why: 'busy' }); return; }
        if (r.status === 404) {
          // Gone only when the server says so: a 404 from a server without this reader, or from a proxy, is a failure.
          const b = (await r.json().catch(() => null)) as { reason?: string } | null;
          if (!live) return;
          setView({ state: 'failed', why: b && b.reason === 'gone' ? 'gone' : 'failed' });
          return;
        }
        if (!r.ok) { setView({ state: 'failed', why: 'failed' }); return; }
        const a = cleanAnswer(await r.json());
        if (!live) return;
        if (!a) { setView({ state: 'failed', why: 'failed' }); return; }
        kept.set(page, a);
        if (kept.size > 200) kept.delete(kept.keys().next().value as string); // the oldest goes first
        setView({ state: 'ready', answer: a });
      } catch {
        if (!live) return;
        // A fetch that never reached the server (no network) reads as offline; a timeout as a plain failure.
        const offline = typeof navigator !== 'undefined' && (navigator as { onLine?: boolean }).onLine === false;
        setView({ state: 'failed', why: offline ? 'offline' : 'failed' });
      } finally { clearTimeout(timer); }
    })();
    return () => { live = false; ctl.abort(); clearTimeout(timer); };
  }, [page, tries]);
  const retry = useCallback(() => { kept.delete(page); setTries((n) => n + 1); }, [page]);
  return { view, retry };
}
