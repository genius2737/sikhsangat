// Asking our server for the News list, once for everyone who needs it: the News screen, and the tiles that lead to it
// (useNewsReady), so the first opening finds the list already on the phone instead of waiting for it (24 December 2026:
// "the first load still waits"). Nothing here reads the papers; only our own server's short list.
import { useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL, useContent } from '@/content';
import { CACHE_KEY, cacheText, parseNews, readCache, warmNeeded, type News } from './logic';

let asking: Promise<News | null> | null = null;
let got: { news: News; at: number } | null = null;
const REUSE_MS = 60_000; // the server's own max-age: a list this new is not asked for again

export function loadNews(force = false): Promise<News | null> {
  if (!force && got && Date.now() - got.at < REUSE_MS) return Promise.resolve(got.news);
  asking ??= (async () => {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 15000);
    try {
      const r = await fetch(`${API_URL}/api/news`, { signal: ctl.signal });
      const news = r.ok ? parseNews(await r.json()) : null;
      if (news) { got = { news, at: Date.now() }; AsyncStorage.setItem(CACHE_KEY, cacheText(news, got.at)).catch(() => {}); }
      return news;
    } catch { return null; } finally { clearTimeout(timer); asking = null; }
  })();
  return asking;
}

// On a screen with a News tile: when the list saved on this phone is missing or some hours old, the new one is fetched
// quietly a moment after the screen has drawn.
const AFTER_MS = 1500;
export function useNewsReady() {
  const { on } = useContent();
  const enabled = on('news') && !!API_URL;
  useEffect(() => {
    if (!enabled) return;
    const timer = setTimeout(async () => {
      const saved = readCache(await AsyncStorage.getItem(CACHE_KEY).catch(() => null));
      if (warmNeeded(saved, Date.now())) loadNews();
    }, AFTER_MS);
    return () => clearTimeout(timer);
  }, [enabled]);
}
