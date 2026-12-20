import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { useAppLang } from '@/onboarding/store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL, useContent } from '@/content';
import { cleanPage, filterKey, pageUrl, type KirtanEntry, type KirtanPage, type Lang } from './logic';

// One page of GET /api/kirtan-library for the filters, and "load more". The unfiltered first page is kept on the phone
// so the raga and ragi counts show offline; the audio itself is never saved (it streams from its source when played).
// v2: the website's first page leaves out entries it cannot show (web=1), so an older kept page is not used.
const CACHE_KEY = 'sangat-saathi:kirtan-library:first-page:v2';
const LANG_KEY = 'sangat-saathi:kirtan-library:lang:v1';
const TIMEOUT_MS = 12000;
const NONE: KirtanEntry[] = [];

export type Filters = { raga: string; ragi: string; source?: string; q: string; karaoke?: boolean; tune?: boolean; all?: boolean };
export type LoadState = 'loading' | 'ready' | 'offline' | 'error' | 'off';

async function getPage(url: string): Promise<KirtanPage> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS);
  try {
    const r = await fetch(url, { signal: ctl.signal });
    if (r.status === 404) throw Object.assign(new Error('off'), { off: true });
    if (!r.ok) throw new Error(String(r.status));
    const page = cleanPage(await r.json(), API_URL || '');
    if (!page) throw new Error('bad answer');
    return page;
  } finally { clearTimeout(timer); }
}

export function useKirtanLibrary(f: Filters) {
  const { content } = useContent();
  const [page, setPage] = useState<KirtanPage | null>(null);
  const [items, setItems] = useState<KirtanEntry[]>([]);
  const [state, setState] = useState<LoadState>('loading');
  const [more, setMore] = useState(false);
  const seq = useRef(0);
  const [answered, setAnswered] = useState(''); // the filterKey of the rows held
  const key = filterKey(f);
  const fresh = answered === key;
  const plain = !f.raga && !f.ragi && !f.source && !f.q.trim() && !f.karaoke && !f.tune;

  useEffect(() => {
    const me = ++seq.current;
    if (!API_URL) { setState('offline'); return; }
    setState('loading');
    const timer = setTimeout(async () => {
      try {
        const p = await getPage(pageUrl(API_URL, f, content.version, Platform.OS === 'web'));
        if (me !== seq.current) return;
        setPage(p); setItems(p.items); setAnswered(key); setState('ready');
        if (plain) AsyncStorage.setItem(CACHE_KEY, JSON.stringify(p)).catch(() => {});
      } catch (e: any) {
        if (me !== seq.current) return;
        if (e && e.off) { setState('off'); return; }
        const saved = plain ? await AsyncStorage.getItem(CACHE_KEY).catch(() => null) : null;
        const p = saved ? cleanPage(JSON.parse(saved), API_URL || '') : null;
        if (me !== seq.current) return;
        if (p) { setPage(p); setItems(p.items); setAnswered(key); }
        setState(e instanceof TypeError || (e && e.name === 'AbortError') ? 'offline' : 'error');
      }
    }, f.q ? 300 : 0); // wait for typing to pause
    return () => clearTimeout(timer);
  }, [f.raga, f.ragi, f.source, f.q, f.karaoke, f.tune, content.version, plain]);

  const loadMore = useCallback(async () => {
    if (!page || !fresh || more || items.length >= page.total || !API_URL) return;
    const me = seq.current;
    setMore(true);
    try {
      const p = await getPage(pageUrl(API_URL, { ...f, offset: items.length }, content.version, Platform.OS === 'web'));
      if (me === seq.current) setItems((old) => [...old, ...p.items.filter((x) => !old.some((o) => o.id === x.id))]);
    } catch { /* the button stays: try again */ } finally { setMore(false); }
  }, [page, fresh, more, items, f, content.version]);

  return { page, fresh, items: fresh ? items : NONE, state, loadMore, loadingMore: more, hasMore: fresh && !!page && items.length < page.total };
}

// The language of the screen: the app language until a chip is tapped, then the tapped one, remembered on the phone.
export function useKirtanLang(): [Lang, (l: Lang) => void] {
  const app = useAppLang();
  const [picked, setLang] = useState<Lang | null>(null);
  useEffect(() => { AsyncStorage.getItem(LANG_KEY).then((v) => { if (v === 'pa' || v === 'en' || v === 'hi') setLang(v); }).catch(() => {}); }, []);
  const set = useCallback((l: Lang) => { setLang(l); AsyncStorage.setItem(LANG_KEY, l).catch(() => {}); }, []);
  return [picked ?? app, set];
}
