// Alerts a person can ask for: new stories of all papers or of the ones they choose (feat_news_alerts), and today's
// Hukamnama when it comes (feat_hukamnama_alert). The pure pieces; the server's side is backend/alerts.js.
// Tests: src/alerts/alerts.test.mjs.

// 'important': only the rare alerts a small model picks (offered while the server has a key for it).
export type Papers = 'all' | 'important' | string[];
export type Alerts = { news: Papers | null; hukamnama: boolean; quiet: boolean };
export type Paper = { id: string; name: string; lang: string };
// What the server offers (GET /api/alerts).
export type Offer = { news: boolean; hukamnama: boolean; important: boolean; papers: Paper[]; perDay: number; vapidKey: string };
export const NONE: Alerts = { news: null, hukamnama: false, quiet: true };
// The Hukamnama alert: nothing of it while the server has not said that it sends these, unless it is on already: that can always be switched off.
export const showsHukam = (a: { alerts: Alerts; offer?: Offer | null; server: boolean }, switchOn: boolean): boolean => a.server && switchOn && (a.alerts.hukamnama || !!a.offer?.hukamnama);
export const anyOn = (a: Alerts): boolean => !!a.news || a.hukamnama;

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '');
const isId = (v: unknown): v is string => typeof v === 'string' && /^[a-z0-9-]{1,40}$/i.test(v);
export function cleanPapers(v: unknown): Papers | null {
  if (v === 'all' || v === 'important') return v;
  const list = [...new Set((Array.isArray(v) ? v : []).filter(isId))].slice(0, 60);
  return list.length ? list : null;
}
export function cleanAlerts(v: unknown): Alerts {
  const o = v && typeof v === 'object' ? (v as Record<string, unknown>) : {};
  return { news: cleanPapers(o.news), hukamnama: o.hukamnama === true, quiet: o.quiet !== false };
}
export function parseOffer(j: unknown): Offer | null {
  const o = j && typeof j === 'object' ? (j as Record<string, any>) : null;
  if (!o || typeof o.vapidKey !== 'string') return null;
  const papers: Paper[] = (Array.isArray(o.papers) ? o.papers : []).map((x: any) => ({ id: str(x?.id, 40), name: str(x?.name, 80), lang: str(x?.lang, 40) })).filter((x: Paper) => isId(x.id) && x.name);
  return { news: o.news === true, hukamnama: o.hukamnama === true, important: o.important === true, papers, perDay: Number.isInteger(o.perDay) ? o.perDay : 0, vapidKey: str(o.vapidKey, 200) };
}

// Picking a line of the list: All papers and Important news only stand alone; a paper joins the ones already chosen.
export function addPaper(now: Papers | null, pick: string): Papers {
  if (pick === 'all' || pick === 'important') return pick;
  return Array.isArray(now) ? (now.includes(pick) ? now : [...now, pick]) : [pick];
}
// Taking one off. The last one off means no news alerts.
export function dropPaper(now: Papers | null, id: string): Papers | null {
  const left = Array.isArray(now) ? now.filter((x) => x !== id) : [];
  return left.length ? left : null;
}
// The chosen papers by name; one the server does not offer any more is left out.
export const chosenPapers = (now: Papers | null, papers: Paper[]): Paper[] => (Array.isArray(now) ? now.map((id) => papers.find((p) => p.id === id)).filter((p): p is Paper => !!p) : []);

// What goes to the server besides the push address: the choice, with what this person's News page leaves out. A paper picked
// by name is told even if its headlines are hidden on the page; "All papers" means all but the hidden ones.
export function choiceFor(a: Alerts, prefs: { hiddenSources: string[]; hiddenTopics: string[]; calm: boolean }) {
  return {
    news: a.news ? { papers: a.news, except: a.news === 'all' ? prefs.hiddenSources : [], skip: prefs.hiddenTopics, calm: prefs.calm } : null,
    hukamnama: a.hukamnama, quiet: a.quiet,
  };
}

// Whether this browser can be told anything while its page is closed.
//   ready    allowed already        ask      can be, once the person allows it
//   blocked  the person or the browser said no; only the browser's own settings change that
//   iphone   an iPhone or iPad: only for a page added to the Home Screen
//   none     no Web Push here
export type WebPushState = 'ready' | 'ask' | 'blocked' | 'iphone' | 'none';
type Browser = { navigator?: { userAgent?: string; maxTouchPoints?: number; serviceWorker?: unknown }; PushManager?: unknown; Notification?: { permission?: string } };
export function webPushState(g: Browser = globalThis as Browser): WebPushState {
  const n = g.navigator;
  if (!n || !n.serviceWorker || !g.PushManager || !g.Notification) {
    const ua = n?.userAgent ?? '';
    return /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && (n?.maxTouchPoints ?? 0) > 1) ? 'iphone' : 'none';
  }
  return g.Notification.permission === 'granted' ? 'ready' : g.Notification.permission === 'denied' ? 'blocked' : 'ask';
}

// What a tap on an alert opens on a phone: one of the app's own screens, never anything else the alert might say.
const KINDS: Record<string, RegExp> = { 'sangat-saathi-news': /^\/(news|news-item\?id=[a-z0-9-]{1,40})$/i, 'sangat-saathi-hukamnama': /^\/hukamnama$/ };
export function alertPath(data: unknown): string | null {
  const d = data && typeof data === 'object' ? (data as Record<string, unknown>) : {};
  const ok = typeof d.kind === 'string' ? KINDS[d.kind] : undefined;
  return ok && typeof d.path === 'string' && ok.test(d.path) ? d.path : null;
}
