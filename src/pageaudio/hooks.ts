// GET /api/page-audio for one page, kept in memory for this session so Back and forth does not ask again.
// States: loading, ready (with the answer), failed (with why: offline, busy, noServer, gone or failed). Try again asks anew.
import { useCallback, useEffect, useState } from 'react';
import { API_URL } from '@/content';
import { cleanAnswer, recordingsPage, type Answer } from './logic';

export type PageState = { state: 'loading' } | { state: 'ready'; answer: Answer } | { state: 'failed'; why: 'offline' | 'busy' | 'noServer' | 'failed' | 'gone' };
const kept = new Map<string, Answer>();
const TIMEOUT_MS = 25000;

// One page read, from what is kept or from the server. again: the person pressed Try again.
export async function readPage(url: string, again = false, signal?: AbortSignal): Promise<PageState> {
  const page = recordingsPage(url), failed = (why: 'offline' | 'busy' | 'noServer' | 'failed' | 'gone'): PageState => ({ state: 'failed', why });
  if (!page) return failed('failed');
  const had = kept.get(page);
  if (had && !again) return { state: 'ready', answer: had };
  if (!API_URL) return failed('noServer');
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS), stop = () => ctl.abort();
  signal?.addEventListener('abort', stop);
  try {
    // Try again asks the server not to use a kept failure, and the browser not to use its copy.
    const r = await fetch(`${API_URL}/api/page-audio?url=${encodeURIComponent(page)}${again ? '&fresh=1' : ''}`, { signal: ctl.signal, ...(again ? { cache: 'no-store' as RequestCache } : {}) });
    if (r.status === 503) return failed('busy');
    if (r.status === 404) {
      // Gone only when the server says so: a 404 from a server without this reader, or from a proxy, is a failure.
      const b = (await r.json().catch(() => null)) as { reason?: string } | null;
      return failed(b && b.reason === 'gone' ? 'gone' : 'failed');
    }
    const a = r.ok ? cleanAnswer(await r.json()) : null;
    if (!a) return failed('failed');
    kept.set(page, a);
    if (kept.size > 200) kept.delete(kept.keys().next().value as string); // the oldest goes first
    return { state: 'ready', answer: a };
  } catch {
    // A fetch that never reached the server (no network) reads as offline; a timeout as a plain failure.
    return failed(typeof navigator !== 'undefined' && (navigator as { onLine?: boolean }).onLine === false ? 'offline' : 'failed');
  } finally { clearTimeout(timer); signal?.removeEventListener('abort', stop); }
}

export function usePageAudio(url: string): { view: PageState; retry: () => void } {
  const page = recordingsPage(url);
  const [tries, setTries] = useState(0);
  const [view, setView] = useState<PageState>(() => (kept.has(page) ? { state: 'ready', answer: kept.get(page)! } : { state: 'loading' }));
  useEffect(() => {
    let live = true;
    const ctl = new AbortController();
    if (page && API_URL && (tries > 0 || !kept.has(page))) setView({ state: 'loading' });
    readPage(page, tries > 0, ctl.signal).then((v) => { if (live) setView(v); });
    return () => { live = false; ctl.abort(); };
  }, [page, tries]);
  const retry = useCallback(() => { kept.delete(page); setTries((n) => n + 1); }, [page]);
  return { view, retry };
}
