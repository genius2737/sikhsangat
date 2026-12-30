// The rules of "How this works": which slides a page has, and how long each one stays. No app imports, so Node can test it.
import type { Guide, Slide, Words } from './make.ts';

export const HOWTO_FLAG = 'howto';

/** A page's name for the slides, from its file in app/ ('(tabs)/nitnem', 'learn/index') or its segments. */
export function pageKey(route: string): string {
  const r = route.replace(/^\/+|\/+$/g, '').replace(/^\(tabs\)\/?/, '').replace(/(^|\/)index$/, '');
  return r || 'home';
}

/** The most exact name of the list that fits: 'settings?page=reading' before 'settings'. */
export function findKey(keys: Iterable<string>, page: string, params: Record<string, unknown> = {}): string | null {
  let plain: string | null = null;
  for (const k of keys) {
    const [p, q] = k.split('?');
    if (p !== page) continue;
    if (!q) { plain = k; continue; }
    if (q.split('&').every((x) => { const [n, v] = x.split('='); return String(params[n] ?? '') === v; })) return k;
  }
  return plain;
}

export const slidesFor = (g: Guide, now: { on: (flag: string) => boolean; phone: boolean }): Slide[] => [
  { title: g.name, pic: { k: 'page', icon: g.icon, ...(g.holds ? { lines: g.holds } : {}) }, text: g.about },
  ...g.slides.filter((x) => (x.on ?? []).every(now.on) && !(x.off ?? []).some(now.on) && (!x.only || (x.only === 'phone') === now.phone)),
];

/** How long a slide stays: time to read it slowly (about 100 words a minute) after a look at the drawing; 6 to 16 seconds. */
export function slideMs(text: string): number {
  const words = text.trim().split(/\s+/).length;
  return Math.max(6000, Math.min(16000, 3000 + words * 420));
}
export const says = (x: Words, lang: 'en' | 'pa' | 'hi'): string => x[lang] || x.en;

export type Kept = { seen: string[]; strip: boolean }; // the pages whose slides were opened; whether the line at the top of a page may show
export const FRESH: Kept = { seen: [], strip: true };
export function cleanKept(raw: unknown): Kept {
  const r = raw && typeof raw === 'object' ? (raw as Partial<Kept>) : {};
  return { seen: Array.isArray(r.seen) ? r.seen.filter((x): x is string => typeof x === 'string').slice(0, 300) : [], strip: r.strip !== false };
}
/** The line with the words "How this works" stands at the top of a page until its slides were opened once, or the line was closed on any page; then the same button is the question mark in the top bar. */
export const showStrip = (kept: Kept, key: string): boolean => kept.strip && !kept.seen.includes(key);
