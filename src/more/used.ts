// "You open most" at the top of More (feat_more_used; owner, 31 Dec 2026): the more a person opens a part of the app, the higher
// its tile stands. The rules only, with no app imports, so Node can test them (src/more/used.test.mjs). What is counted is kept on
// this device by src/more/usedStore.ts and never sent. The counting itself is started in app/_layout.tsx.
import { JOINED, MORE_ROUTES, type MoreRoute } from './sections.ts';

export const HALF_LIFE_DAYS = 30; // an opening weighs half as much after this long, so a new habit can pass an old one
export const ENTER = 2.5; // a tile moves up at its third opening (three within about two weeks)
export const LEAVE = 1.5; // and goes back to its group when the habit has ended: lower than ENTER, so it does not come and go
export const MAX_TILES = 6;
export const MAX_SCORE = 100; // however often a page was opened, it sinks again within a few months
const DAY = 24 * 3600 * 1000;

export type Count = { n: number; at: number }; // the weight of the openings, and the time it was worked out
export type Used = { tiles: Partial<Record<MoreRoute, Count>>; order: MoreRoute[] }; // order: the tiles that stand at the top, by the place that shows them
export const NONE: Used = { tiles: {}, order: [] };

// Not a habit but housekeeping: these keep their place at the end of More.
const STAYS: readonly string[] = ['/settings', '/feedback', '/credits', '/account'];
/** The tile that shows a place while every switch is on: Vyakhya is in Katha (JOINED in sections.ts). */
const home = (r: MoreRoute): MoreRoute => JOINED[r] ?? r;

// ---------- which tile a page belongs to ----------

// The pages where a part is chosen, not a part themselves.
const HUBS = new Set(['/', '/nitnem', '/simran', '/listen', '/more', '/search', '/settings', '/onboarding', '/welcome']);
// Pages whose address does not begin with their tile's. A page that belongs to no tile (the player, a viewed page) is not here.
const INSIDE: Record<string, MoreRoute> = {
  '/bani': '/gutkas', '/pothi': '/gutkas', '/sehaj-paath': '/sggs', '/sangrand': '/hukamnama', '/amritvela-routine': '/amritvela',
  '/sing': '/kirtan-karaoke', '/gurmukhi': '/learn', '/guru': '/gurus', '/sakhi': '/sakhis',
  '/about-sikhism': '/history', '/historic-gurdwaras': '/history', '/journeys': '/history', '/personalities': '/history', '/pictures': '/history',
  '/questions': '/history', '/terms': '/history', '/topics': '/history', '/topic': '/history',
  '/gurdwara-map': '/gurdwaras', '/my-gurdwaras': '/gurdwaras', '/news-item': '/news', '/news-gallery': '/news',
};
const PATHS_LIST = '/library/artists'; // one page, two uses: its tile is the Library's folder of paths, any other heading is the Library
const PATHS_HEADING = 'Nitnem and Paths'; // NITNEM_PATHS of src/library/logic.ts (used.test.mjs keeps them the same)

export type Place = { kind: 'hub' } | { kind: 'other' } | { kind: 'tile'; tile: MoreRoute; first: boolean }; // first: the page the tile itself opens
export function placeOf(path: string, heading?: unknown): Place {
  const p = path.split(/[?#]/)[0].replace(/\/+$/, '') || '/';
  if (HUBS.has(p) || STAYS.includes(p)) return { kind: 'hub' };
  if (p === PATHS_LIST) return heading === PATHS_HEADING ? { kind: 'tile', tile: PATHS_LIST, first: true } : { kind: 'tile', tile: '/library', first: false };
  // From the whole address towards its first part: '/library/album' is the Library, '/gurus' is never '/guru'.
  for (let at = p; at; at = at.slice(0, at.lastIndexOf('/'))) {
    if (at !== PATHS_LIST && (MORE_ROUTES as readonly string[]).includes(at)) return { kind: 'tile', tile: at as MoreRoute, first: at === p };
    if (INSIDE[at]) return { kind: 'tile', tile: INSIDE[at], first: false };
  }
  return { kind: 'other' };
}

// ---------- what is an opening ----------

export type Trail = { seen: string[]; part: MoreRoute | null }; // the screens opened since the app started, and the part the person is in
export type Visit = { path: string; heading?: unknown; key?: string; back?: boolean }; // key: the navigator's own name for this one screen
/**
 * One step of the person through the app. An opening is counted when they come into a part: not for the first page after a
 * start (it can be a reload), not on Back to a screen that is still there (`back`: the browser says so), and not while they
 * move inside the part. A page that several parts open, such as a bani, belongs to the part they came from.
 */
export function step(trail: Trail | null, v: Visit): { trail: Trail; opened: MoreRoute | null } {
  const place = placeOf(v.path, v.heading);
  const returned = !!v.back || (!!v.key && !!trail?.seen.includes(v.key));
  const seen = v.key && !trail?.seen.includes(v.key) ? [...(trail?.seen ?? []), v.key].slice(-200) : trail?.seen ?? [];
  const was = trail?.part ?? null;
  if (place.kind !== 'tile') return { trail: { seen, part: place.kind === 'hub' ? null : was }, opened: null };
  if (was && !place.first && !returned) return { trail: { seen, part: was }, opened: null };
  const part = home(place.tile);
  return { trail: { seen, part }, opened: trail && !returned && part !== was ? place.tile : null };
}

// ---------- the counts ----------

const weight = (c: Count | undefined, now: number): number => (c ? c.n * 2 ** (-Math.max(0, now - c.at) / (HALF_LIFE_DAYS * DAY)) : 0);
/** The weight of a tile now, with those of the places joined into it. */
export const scoreOf = (u: Used, tile: MoreRoute, now: number): number =>
  (Object.keys(u.tiles) as MoreRoute[]).reduce((sum, r) => sum + (r === tile || JOINED[r] === tile ? weight(u.tiles[r], now) : 0), 0);

// Two tiles opened about equally often keep their places: one passes the other only when it is clearly ahead (about one opening, or a tenth).
const passes = (a: number, b: number) => a > b + Math.max(0.9, b / 10);

function ranked(u: Used, now: number): MoreRoute[] {
  const score = new Map([...new Set((Object.keys(u.tiles) as MoreRoute[]).map(home))].map((r) => [r, scoreOf(u, r, now)]));
  const of = (r: MoreRoute) => score.get(r) ?? 0;
  const stay = u.order.filter((r) => of(r) >= LEAVE);
  const come = [...score.keys()].filter((r) => !stay.includes(r) && of(r) >= ENTER).sort((a, b) => of(b) - of(a) || MORE_ROUTES.indexOf(a) - MORE_ROUTES.indexOf(b));
  const out: MoreRoute[] = [];
  for (const r of [...stay, ...come]) {
    let i = out.length;
    while (i > 0 && passes(of(r), of(out[i - 1]))) i--;
    out.splice(i, 0, r);
  }
  return out;
}

export function addOpening(u: Used, tile: MoreRoute, now: number): Used {
  const next: Used = { tiles: { ...u.tiles, [tile]: { n: Math.min(MAX_SCORE, weight(u.tiles[tile], now) + 1), at: now } }, order: u.order };
  return { ...next, order: ranked(next, now) };
}

/** The tiles at the top of More, the most used first. `has`: the tile is on. A place joined into a tile that is off has its own tile again. */
export function topTiles(u: Used, has: (r: MoreRoute) => boolean, now: number): MoreRoute[] {
  return u.order.filter((r) => scoreOf(u, r, now) >= LEAVE)
    .flatMap((r) => (has(r) ? [r] : MORE_ROUTES.filter((x) => JOINED[x] === r && has(x) && weight(u.tiles[x], now) >= LEAVE)
      .sort((a, b) => weight(u.tiles[b], now) - weight(u.tiles[a], now))))
    .slice(0, MAX_TILES);
}

export const isEmpty = (u: Used): boolean => !Object.keys(u.tiles).length;

/** What is stored, made safe: anything that is not a count of a tile of More is dropped, and a time to come (a clock that was wrong) is now. */
export function cleanUsed(raw: unknown, now: number): Used {
  const r = raw && typeof raw === 'object' ? (raw as { tiles?: unknown; order?: unknown }) : {};
  const from = r.tiles && typeof r.tiles === 'object' ? (r.tiles as Record<string, unknown>) : {};
  const tiles: Used['tiles'] = {};
  for (const route of MORE_ROUTES) {
    const c = Object.hasOwn(from, route) ? (from[route] as Partial<Count> | null) : null;
    if (STAYS.includes(route) || !c || !Number.isFinite(c.n) || !Number.isFinite(c.at) || c.n! <= 0) continue;
    tiles[route] = { n: Math.min(MAX_SCORE, c.n!), at: Math.min(now, c.at!) };
  }
  const order = Array.isArray(r.order) ? [...new Set(r.order)].filter((x): x is MoreRoute => MORE_ROUTES.includes(x as MoreRoute) && home(x as MoreRoute) === x) : [];
  return { tiles, order: ranked({ tiles, order }, now) };
}
