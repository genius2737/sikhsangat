// Searching and Ang browsing for the Find screen. Answers that arrive after the question changed are dropped.
import { useCallback, useEffect, useRef, useState } from 'react';
import { searchPage, fetchAngShabads, fetchKirtanList, type SearchKind } from './api';
import { readAllKept } from './storage';
import { searchSaved, type KirtanList, type SearchHit, type ShabadRef } from './logic';

// The "Shabads with kirtan" list: loaded once per visit, with a retry.
export type KirtanLoad = { kind: 'loading' } | { kind: 'error' } | { kind: 'done'; list: KirtanList };
export function useKirtanList() {
  const [state, setState] = useState<KirtanLoad>({ kind: 'loading' });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let live = true;
    setState({ kind: 'loading' });
    fetchKirtanList().then((list) => { if (live) setState({ kind: 'done', list }); }, () => { if (live) setState({ kind: 'error' }); });
    return () => { live = false; };
  }, [attempt]);
  return { state, retry: () => setAttempt((n) => n + 1) };
}

const DEBOUNCE_MS = 450;

export type Found =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'error'; offline: boolean }
  | { kind: 'done'; hits: SearchHit[]; total: number; page: number; pages: number; more?: 'loading' | 'error'; fromPhone?: boolean };

// q '' (or too short) asks nothing. Letter searches without internet fall back to the Shabads saved on the phone.
export function useSearch(kind: SearchKind, q: string, raag: number | null) {
  const [found, setFound] = useState<Found>({ kind: 'idle' });
  const [attempt, setAttempt] = useState(0);
  const key = `${kind}|${q}|${raag ?? ''}|${attempt}`;
  const current = useRef(key);
  useEffect(() => {
    current.current = key;
    if (!q) { setFound({ kind: 'idle' }); return; }
    setFound({ kind: 'loading' });
    const h = setTimeout(() => {
      searchPage(kind, q, 1, raag).then(
        (r) => { if (current.current === key) setFound({ kind: 'done', ...r }); },
        async (e) => {
          if (current.current !== key) return;
          const status = (e as { status?: number })?.status;
          const offline = !status || status >= 500;
          if (offline && (kind === 'letters' || kind === 'lettersAnywhere')) {
            const saved = searchSaved(await readAllKept(), q, kind === 'lettersAnywhere');
            if (current.current !== key) return;
            if (saved.length) { setFound({ kind: 'done', hits: saved.map((s) => ({ ...s, line: s.first, lineRoman: s.roman })), total: saved.length, page: 1, pages: 1, fromPhone: true }); return; }
          }
          setFound({ kind: 'error', offline });
        },
      );
    }, DEBOUNCE_MS);
    return () => clearTimeout(h);
  }, [key]);

  const more = useCallback(() => {
    if (found.kind !== 'done' || found.page >= found.pages || found.more === 'loading' || found.fromPhone) return;
    const prev = found, k = current.current;
    setFound({ ...prev, more: 'loading' });
    searchPage(kind, q, prev.page + 1, raag).then(
      (r) => { if (current.current === k) setFound({ ...r, kind: 'done', hits: [...prev.hits, ...r.hits] }); },
      () => { if (current.current === k) setFound({ ...prev, more: 'error' }); },
    );
  }, [found, kind, q, raag]);

  return { found, more, retry: () => setAttempt((n) => n + 1) };
}

export type AngLoad = { kind: 'idle' } | { kind: 'loading' } | { kind: 'error' } | { kind: 'done'; shabads: ShabadRef[] };
export function useAng(ang: number | null) {
  const [state, setState] = useState<AngLoad>({ kind: 'idle' });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!ang) { setState({ kind: 'idle' }); return; }
    let live = true;
    setState({ kind: 'loading' });
    fetchAngShabads(ang).then((shabads) => { if (live) setState({ kind: 'done', shabads }); }, () => { if (live) setState({ kind: 'error' }); });
    return () => { live = false; };
  }, [ang, attempt]);
  return { state, retry: () => setAttempt((n) => n + 1) };
}
