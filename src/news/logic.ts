// News (feat_news, off by default): the pure pieces of app/news.tsx. No imports, so `npm run test:news` runs them
// directly. The server (backend/news.js) reads the papers' feeds; this file checks what comes back, keeps the phone's
// own choices (topics, sources, alerts) and filters the list. Every item opens the paper's own page.

export type Topic = { id: string; label: string };
export type Source = { id: string; name: string; lang: string; site: string; official: boolean };
// own: the owner's own item from the dashboard (its full text in `text`; the link is optional).
export type Item = { id: string; title: string; snippet: string; link: string; source: string; sourceName: string; published: string; topic: string; own?: boolean; text?: string };
// Photo Gallery (owner request v4, part 3e): photos added in the dashboard, each with its credit or permission note.
export type Photo = { id: string; caption: string; credit: string; added: string; src: string };
export type AlertsInfo = { on: boolean; expo: boolean; web: boolean; vapidKey: string; perDay: number };
// sikh: the server is keeping only Sikh news (feat_sikh_news), and the topics are its five categories.
export type News = { sources: Source[]; topics: Topic[]; items: Item[]; fetchedAt: string; alerts: AlertsInfo; gallery: number; sikh: boolean };

// The phone's own choices, kept on the phone only (AsyncStorage), never sent to the server.
export type Prefs = { hiddenTopics: string[]; hiddenSources: string[]; alerts: boolean };
export const DEFAULT_PREFS: Prefs = { hiddenTopics: [], hiddenSources: [], alerts: false };
export const PREFS_KEY = 'sangat-saathi:news:v1';
export const CACHE_KEY = 'sangat-saathi:news-cache:v1'; // the last list that loaded, for when the phone is offline
export const CACHE_ITEMS = 60; // never an unbounded cache
export const PUSH_KEY = 'sangat-saathi:news-push:v1'; // the token this phone gave the server, so it can be deleted

const s = (v: unknown, max = 500): string => (typeof v === 'string' ? v.slice(0, max) : '');
// Only plain https links to a page open from the list (no javascript:, no app links).
export function isSafeLink(v: unknown): v is string {
  if (typeof v !== 'string' || v.length > 1000) return false;
  try { const u = new URL(v); return u.protocol === 'https:' && !!u.hostname && !u.username && !u.password; } catch { return false; }
}

// Keeps only what the screen uses, with the right types; an item without a safe link is dropped.
export function parseNews(j: unknown): News | null {
  const o = j && typeof j === 'object' ? (j as Record<string, any>) : null;
  if (!o || !Array.isArray(o.items) || !Array.isArray(o.sources)) return null;
  const sources: Source[] = o.sources.map((x: any) => ({ id: s(x?.id, 40), name: s(x?.name, 80), lang: s(x?.lang, 40), site: isSafeLink(x?.site) ? x.site : '', official: x?.official === true })).filter((x: Source) => x.id && x.name);
  const topics: Topic[] = (Array.isArray(o.topics) ? o.topics : []).map((x: any) => ({ id: s(x?.id, 20), label: s(x?.label, 40) })).filter((x: Topic) => x.id && x.label);
  const items: Item[] = o.items.map((x: any) => ({
    id: s(x?.id, 40), title: s(x?.title, 300).trim(), snippet: s(x?.snippet, 300).trim(), link: isSafeLink(x?.link) ? x.link : '',
    source: s(x?.source, 40), sourceName: s(x?.sourceName, 80), published: s(x?.published, 40), topic: s(x?.topic, 20) || 'other',
    ...(x?.own === true ? { own: true, text: s(x?.text, 4000).trim() } : {}),
  })).filter((x: Item) => x.id && x.title && (x.link || (x.own && x.text)) && x.sourceName);
  const a = o.alerts && typeof o.alerts === 'object' ? o.alerts : {};
  const alerts: AlertsInfo = { on: a.on === true, expo: a.expo === true, web: a.web === true, vapidKey: s(a.vapidKey, 200), perDay: Number.isInteger(a.perDay) ? a.perDay : 2 };
  return { sources, topics, items, fetchedAt: s(o.fetchedAt, 40), alerts, gallery: Number.isInteger(o.gallery) && o.gallery > 0 ? o.gallery : 0, sikh: o.sikh === true };
}

const ids = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x) => typeof x === 'string' && x.length <= 40).slice(0, 50) : []);
export function cleanPrefs(v: unknown): Prefs {
  const o = v && typeof v === 'object' ? (v as Record<string, unknown>) : {};
  return { hiddenTopics: [...new Set(ids(o.hiddenTopics))], hiddenSources: [...new Set(ids(o.hiddenSources))], alerts: o.alerts === true };
}
export const toggle = (list: string[], id: string): string[] => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

// The last good list, kept on the phone: the newest CACHE_ITEMS headlines, with when they were saved.
export function cacheText(n: News, savedAt: number): string {
  return JSON.stringify({ savedAt, news: { ...n, items: n.items.slice(0, CACHE_ITEMS) } });
}
// Back from the phone's storage: checked again like a fresh answer, so a damaged or tampered cache shows nothing.
export function readCache(text: string | null): { news: News; savedAt: number } | null {
  try {
    const o = JSON.parse(text || 'null');
    const news = parseNews(o && o.news);
    return news && Number.isFinite(o.savedAt) ? { news, savedAt: o.savedAt } : null;
  } catch { return null; }
}

// The list as the person chose it: their topics and sources, and the one topic picked at the top (or all).
export function visibleItems(items: Item[], prefs: Prefs, topic: string | null): Item[] {
  return items.filter((i) => !prefs.hiddenSources.includes(i.source) && !prefs.hiddenTopics.includes(i.topic) && (!topic || i.topic === topic));
}

// "5 min ago", "3 h ago", "2 days ago", or the date. Plain and neutral.
export function timeAgo(iso: string, now: number): string {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return '';
  const m = Math.max(0, Math.round((now - t) / 60000));
  if (m < 1) return 'just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  if (d < 7) return d === 1 ? 'yesterday' : `${d} days ago`;
  return new Date(t).toISOString().slice(0, 10);
}

export const hasGurmukhi = (v: string) => /[਀-੿]/.test(v);

// The date and time on a story card: "1 December 2026, 14:05" in the phone's own language and time zone.
export function storyTime(iso: string): string {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return '';
  const d = new Date(t);
  return `${d.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}, ${d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}`;
}

// The gallery list from the server: only photos with a credit and our own server's image address.
export function parseGallery(j: unknown): Photo[] {
  const list = j && typeof j === 'object' && Array.isArray((j as any).photos) ? (j as any).photos : [];
  return list.map((x: any) => ({ id: s(x?.id, 40), caption: s(x?.caption, 300), credit: s(x?.credit, 400), added: s(x?.added, 40), src: s(x?.src, 200) }))
    .filter((p: Photo) => /^[a-f0-9]{8,40}$/.test(p.id) && p.credit && p.src === `/api/news/gallery/${p.id}`);
}

// What a tap on an alert opens: the paper's link from the alert itself, only if it is a safe https link.
export function alertLink(data: unknown): string | null {
  const d = data && typeof data === 'object' ? (data as Record<string, unknown>) : {};
  return d.kind === 'sangat-saathi-news' && isSafeLink(d.url) ? (d.url as string) : null;
}

export const TEXT = {
  title: 'News',
  intro: 'Headlines from Punjabi and Sikh papers. A tap shows the paper’s own page here in the app.',
  credit: 'Headlines and links from each paper. Sangat Saathi does not copy or change their stories.',
  off: 'News is not switched on in this app.',
  noServer: 'News needs the Sangat Saathi server, which this build does not have.',
  loading: 'Loading headlines…',
  failed: 'The headlines could not be loaded. Check the connection and try again.',
  empty: 'No headlines to show. Try more topics or sources in Choose what you see.',
  all: 'All',
  choose: 'Choose what you see',
  topics: 'Topics',
  latest: 'Latest headlines',
  sources: 'Sources',
  alertsTitle: 'Alerts',
  alertsLabel: 'Important alerts',
  alertsDetail: (n: number) => `Rare: official announcements, Gurpurab or Sangrand date changes and emergencies, at most ${n} a day, never at night. Each is the paper’s own headline.`,
  alertsPrivacy: 'Your choices stay on this phone. With alerts on, only an anonymous push token is sent to the server; turning alerts off deletes it.',
  alertsUnavailable: 'Alerts are not available just now.',
  alertsDenied: 'Notifications are off for Sangat Saathi. Turn them on in the phone’s settings to get alerts.',
  alertsFailed: 'Alerts could not be changed just now. Please try again.',
  readFull: 'Read full story',
  readFullHint: (name: string) => `Opens the full story from ${name} in the app reader. If the paper does not allow that, our own card shows the headline and snippet.`,
  offlineNote: (when: string) => `No connection. Showing the headlines saved on this phone ${when}.`,
  sikhEmpty: 'No Sikh news to show just now. Try All, or check again later.',
  opensSite: (name: string) => `Shows ${name}’s page here in the app`,
  opensOwn: 'Shows the full item',
  gallery: 'Photo Gallery',
  galleryDetail: (n: number) => (n ? `${n === 1 ? '1 photo' : `${n} photos`}, each with its credit` : 'Photos added by the Sangat Saathi team'),
  galleryEmpty: 'No photos yet.',
  galleryIntro: 'Photos added by the Sangat Saathi team, each with the photographer’s credit or the permission it is used with.',
  credit_: (c: string) => `Credit: ${c}`,
  ownGone: 'This item is no longer in News.',
  updated: (when: string) => `Updated ${when}`,
  retry: 'Try again',
  refresh: 'Refresh',
  linkFailed: 'This link cannot be shown in the app.',
};
