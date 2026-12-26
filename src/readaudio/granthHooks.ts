// GET /api/granth_audio (approved rows only), asked again when the content version changes and kept on the phone for reading without
// internet. It is a request of its own, not part of /api/content, because the list is long and only a few pages need it.
import { useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL, useContent } from '@/content';
import { isDeadHere } from '@/links/useWebDead';
import { cleanGranth, type GranthItem } from './granth';

const KEY = 'sangat-saathi:granth-audio:v1';
// 'loading': no answer yet and no saved copy. 'ready': an answer, a saved copy, or a clear "there are none". 'failed': neither.
export type GranthState = 'loading' | 'ready' | 'failed';
type View = { items: GranthItem[]; state: GranthState; fetchedFor: number | null };
let cache: View | null = null;
let asking: { version: number; done: Promise<View> } | null = null;

async function ask(version: number): Promise<View> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 10000);
  try {
    const r = await fetch(`${API_URL}/api/granth_audio?v=${version}`, { signal: ctl.signal });
    if (r.status === 404) { AsyncStorage.removeItem(KEY).catch(() => {}); return { items: [], state: 'ready', fetchedFor: version }; } // an older server
    if (!r.ok) throw new Error(String(r.status));
    const body = await r.json();
    AsyncStorage.setItem(KEY, JSON.stringify(body)).catch(() => {});
    return { items: cleanGranth(body), state: 'ready', fetchedFor: version };
  } catch {
    return cache?.state === 'ready' ? cache : { items: [], state: 'failed', fetchedFor: null };
  } finally { clearTimeout(timer); }
}

const NONE: View = { items: [], state: 'ready', fetchedFor: null };
export function useGranthAudio(wanted = true): { items: GranthItem[]; state: GranthState } {
  const { content, on } = useContent();
  const want = wanted && on('paath_audio') && !!API_URL;
  const [view, setView] = useState<View>(cache ?? { items: [], state: 'loading', fetchedFor: null });
  useEffect(() => {
    if (!want) return;
    let live = true;
    const show = (v: View) => { cache = v; if (live) setView(v); };
    (async () => {
      if (cache) { if (live) setView(cache); } else {
        const raw = await AsyncStorage.getItem(KEY).catch(() => null);
        if (raw && !cache) { try { show({ items: cleanGranth(JSON.parse(raw)), state: 'ready', fetchedFor: null }); } catch { /* a bad copy is ignored */ } }
      }
      if (cache?.fetchedFor === content.version) return;
      if (asking?.version !== content.version) asking = { version: content.version, done: ask(content.version) }; // two parts of a page ask once
      const mine = asking;
      const got = await mine.done;
      if (asking === mine) asking = null;
      show(got);
    })();
    return () => { live = false; };
  }, [want, content.version]);
  // On the website, a recording whose page it cannot show is left out, as in Paath audio (usePaathItems).
  const items = useMemo(() => view.items.filter((x) => !isDeadHere(x.url)), [view.items]);
  return want ? { items, state: view.state } : NONE;
}
