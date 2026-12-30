import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { useAppLang } from '@/onboarding/store';
import { useShownLang } from '@/words/useShownLang';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL, useContent } from '@/content';
import { cleanPage, filterKey, pageUrl, type KirtanEntry, type KirtanPage, type Lang } from './logic';
import { failureOf } from '@/offline/load';

// One page of GET /api/kirtan-library for the filters, and "load more". The unfiltered first page is kept on the phone
// so the raga and ragi counts show offline; the audio itself is never saved (it streams from its source when played).
// v2: the website's first page leaves out entries it cannot show (web=1), so an older kept page is not used.
const CACHE_KEY = 'sangat-saathi:kirtan-library:first-page:v2';
const LANG_KEY = 'sangat-saathi:kirtan-library:lang:v1';
const TIMEOUT_MS = 12000;
const NONE: KirtanEntry[] = [];

export type Filters = { raga: string; ragi: string; source?: string; q: string; karaoke?: boolean; tune?: boolean; all?: boolean; sort?: string };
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

// The saved unfiltered first page, or null (none yet, or a damaged copy).
async function savedFirst(): Promise<KirtanPage | null> {
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    return raw ? cleanPage(JSON.parse(raw), API_URL || '') : null;
  } catch { return null; }
}

export function useKirtanLibrary(f: Filters) {
  const { content } = useContent();
  const [page, setPage] = useState<KirtanPage | null>(null);
  const [items, setItems] = useState<KirtanEntry[]>([]);
  const [state, setState] = useState<LoadState>('loading');
  const [more, setMore] = useState(false);
  const [saved, setSaved] = useState(false); // the rows held are the saved first page, not the server's answer
  const [attempt, setAttempt] = useState(0); // Try again
  const seq = useRef(0);
  const [answered, setAnswered] = useState(''); // the filterKey of the rows held
  const key = filterKey(f);
  const fresh = answered === key;
  const plain = !f.raga && !f.ragi && !f.source && !f.q.trim() && !f.karaoke && !f.tune && !f.sort;

  useEffect(() => {
    const me = ++seq.current;
    if (!API_URL) { setState('offline'); return; }
    setState('loading');
    let landed = false; // the server's answer arrived: the saved copy must not replace it
    const show = (p: KirtanPage, fromSaved: boolean) => { setPage(p); setItems(p.items); setAnswered(key); setSaved(fromSaved); };
    // The unfiltered first page: its saved copy is drawn at once while the server is asked, so a slow network shows
    // the raga and ragi lists straight away instead of a spinner for up to 12 s.
    if (plain) savedFirst().then((p) => { if (p && !landed && me === seq.current) show(p, true); });
    const timer = setTimeout(async () => {
      try {
        const p = await getPage(pageUrl(API_URL, f, content.version, Platform.OS === 'web'));
        if (me !== seq.current) return;
        landed = true;
        show(p, false); setState('ready');
        if (plain) AsyncStorage.setItem(CACHE_KEY, JSON.stringify(p)).catch(() => {});
      } catch (e: any) {
        if (me !== seq.current) return;
        if (e && e.off) { setState('off'); return; }
        const p = plain ? await savedFirst() : null;
        if (me !== seq.current) return;
        if (p) show(p, true);
        setState(failureOf(e));
      }
    }, f.q ? 300 : 0); // wait for typing to pause
    return () => clearTimeout(timer);
  }, [f.raga, f.ragi, f.source, f.q, f.karaoke, f.tune, f.sort, content.version, plain, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  const loadMore = useCallback(async () => {
    if (!page || !fresh || more || items.length >= page.total || !API_URL) return;
    const me = seq.current;
    setMore(true);
    try {
      const p = await getPage(pageUrl(API_URL, { ...f, offset: items.length }, content.version, Platform.OS === 'web'));
      if (me === seq.current) setItems((old) => [...old, ...p.items.filter((x) => !old.some((o) => o.id === x.id))]);
    } catch { /* the button stays: try again */ } finally { setMore(false); }
  }, [page, fresh, more, items, f, content.version]);

  // The rows after `offset`, for the player: its list goes on past what is loaded on the screen (src/listen/queue.ts).
  const rowsAt = useCallback(async (offset: number) => {
    const p = await getPage(pageUrl(API_URL || '', { ...f, offset }, content.version, Platform.OS === 'web'));
    return { items: p.items, count: p.items.length, total: p.total };
  }, [key, content.version]); // f is described entirely by key

  return { page, rowsAt, fresh, items: fresh ? items : NONE, state, saved: fresh && saved, retry, loadMore, loadingMore: more, hasMore: fresh && !!page && items.length < page.total };
}

// The language of the screen: the app language until a chip is tapped, then the tapped one, remembered on the phone.
export function useKirtanLang(): [Lang, (l: Lang) => void] {
  const app = useAppLang();
  const [picked, setLang] = useState<Lang | null>(null);
  useEffect(() => { AsyncStorage.getItem(LANG_KEY).then((v) => { if (v === 'pa' || v === 'en' || v === 'hi') setLang(v); }).catch(() => {}); }, []);
  const set = useCallback((l: Lang) => { setLang(l); AsyncStorage.setItem(LANG_KEY, l).catch(() => {}); }, []);
  return [useShownLang(picked ?? app, true).lang ?? app, set]; // its own chip: the page turns once those words are read in
}
