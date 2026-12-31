import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { API_URL, useContent } from '@/content';
import { lazy } from '@/offline/lazy';
import { filterRows } from '@/search/logic';
import { SCOPES_FLAG, TEXT_OF, nameMeanings } from '@/search/scopes';
import { type BabyName, type GenderFilter, type NamesPage, PAGE, appendPage, fetchNames, queryNames, toNames } from './logic';

// The app's own names, loaded the first time a page needs them (H1): 250 KB that no other page uses.
const bundledNames = lazy<unknown[]>(() => import('@/data/seed/names.json'));

// The bundled names' rows, or those of an older server that still sends them in /api/content. `ready` is false while they
// are being loaded, so a page can say so; if they cannot be had, the list stays empty until a page asks again.
export function useNameRows(want = true): { rows: any[]; ready: boolean } {
  const sent = useContent().content.names;
  const [own, setOwn] = useState<unknown[] | undefined>(() => bundledNames.now());
  const need = want && !sent.length && !own;
  useEffect(() => {
    if (!need) return;
    let live = true;
    bundledNames.get().then((v) => { if (live) setOwn(v); }, () => { if (live) setOwn([]); });
    return () => { live = false; };
  }, [need]);
  return { rows: sent.length ? sent : own ?? NONE, ready: !need };
}
const NONE: any[] = [];

// The same names, cleaned and sorted once.
function useNames(want = true) {
  const { rows, ready } = useNameRows(want);
  return { local: useMemo(() => toNames(rows), [rows]), ready };
}

// Names seen from the server in this session, so the shortlist and the detail sheet can find them by id.
const known = new Map<string, BabyName>();
const remember = (list: BabyName[]) => { for (const n of list) known.set(n.id, n); };

// One page at a time, so 1000+ names stay quick. With a server (EXPO_PUBLIC_API_URL) the pages come from
// GET /api/names, which has the dashboard's edits; offline, or when the server does not answer, the same search
// runs on the bundled names. loadMore adds the next page.
export function useNameSearch(query: string, gender: GenderFilter, letter: string) {
  const { local, ready } = useNames();
  const q = query.trim();
  const scopes = useContent().on(SCOPES_FLAG);
  const key = `${q}\u0000${gender}\u0000${letter}`;
  const [remote, setRemote] = useState<{ key: string; page: NamesPage } | null>(null);
  const [count, setCount] = useState(PAGE);
  const [loading, setLoading] = useState(!!API_URL);
  const [failed, setFailed] = useState(false);
  const seq = useRef(0);

  useEffect(() => { setCount(PAGE); }, [key]);
  useEffect(() => {
    if (!API_URL) return;
    const id = ++seq.current;
    setLoading(true);
    // Wait for typing to pause before asking the server.
    const timer = setTimeout(async () => {
      try {
        const page = await fetchNames(API_URL, { q, gender, letter, offset: 0, limit: PAGE });
        if (seq.current !== id) return;
        remember(page.names); setRemote({ key, page }); setFailed(false);
      } catch {
        if (seq.current === id) { setRemote(null); setFailed(true); }
      } finally {
        if (seq.current === id) setLoading(false);
      }
    }, q ? 250 : 0);
    return () => clearTimeout(timer);
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  // feat_search_scopes: the phone matches across scripts, like the server.
  const localPage = useMemo(() => (scopes && q
    ? queryNames(filterRows(local, q, TEXT_OF.name, nameMeanings), { rankBy: q, gender, letter, offset: 0, limit: count })
    : queryNames(local, { q, gender, letter, offset: 0, limit: count })), [scopes, local, q, gender, letter, count]);
  // A server answer for an older search is still shown while the new one loads (it is replaced in a moment).
  const page = remote ? remote.page : localPage;

  const [more, setMore] = useState(false);
  const loadMore = useCallback(async () => {
    if (!remote) { setCount((c) => c + PAGE); return; }
    if (more || !API_URL) return;
    setMore(true);
    const id = seq.current;
    try {
      const next = await fetchNames(API_URL, { q, gender, letter, offset: remote.page.names.length, limit: PAGE });
      if (seq.current === id) { remember(next.names); setRemote({ key, page: appendPage(remote.page, next) }); }
    } catch { /* keep what is shown; the button stays so it can be tried again */ } finally { setMore(false); }
  }, [remote, more, q, gender, letter, key]);

  return {
    names: page.names, total: page.total, letters: page.letters,
    hasMore: page.names.length < page.total, loading: !remote && (loading || !ready), loadingMore: more,
    offline: !!API_URL && failed,
    loadMore,
  };
}

// Names by id for the shortlist and favourites: bundled names, names seen this session, and (with a server) the
// shortlisted ids asked for directly, so a name added in the dashboard shows up too.
export function useNamesById(ids: string[]) {
  const { local } = useNames(ids.length > 0);
  const [fetched, setFetched] = useState<BabyName[]>([]);
  const key = ids.join(',');
  useEffect(() => {
    if (!API_URL || !ids.length) return;
    let live = true;
    fetchNames(API_URL, { ids }).then((p) => { if (live) { remember(p.names); setFetched(p.names); } }).catch(() => {});
    return () => { live = false; };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return useMemo(() => {
    const m = new Map(local.map((n) => [n.id, n]));
    for (const id of ids) { const n = known.get(id); if (n) m.set(id, n); }
    for (const n of fetched) m.set(n.id, n);
    return m;
  }, [local, fetched, key]); // eslint-disable-line react-hooks/exhaustive-deps
}
