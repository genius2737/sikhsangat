// The Gurdwara finder's fast way (owner, 25 Dec 2026). A town: the app's own list of city positions, then the owner's own
// list, then our server, then OpenStreetMap itself. The Gurdwaras of an area: our server, which keeps what the map
// answered (backend/gurdwarafind.js), and OpenStreetMap itself when the server is off, slow or has no answer, exactly as
// before (src/gurdwaras/logic.ts). Pure: no React Native imports, so Node can test it (find.test.mjs).
import { cityOf } from '../../backend/gurdwaracities.js';
import {
  FinderError, SEARCH_LIMIT_MS, coarse, findGurdwaras, geocodeCity, parseOverpass, recall, remember, timed,
  type Fetch, type Geo, type Origin, type Place,
} from './logic.ts';

// Our server gets this long alone. After it the phone asks OpenStreetMap too, and the first answer is shown.
export const SERVER_ALONE_MS = 12000;
// A town's place is a small question: a server that is silent this long is passed over.
export const TOWN_WAIT_MS = 7000;
export const SLOW_MS = 2500; // by then it is not a kept answer: the screen says the map is being asked

// What leaves the phone for our server is the area rounded to about 1 km (coarse); the distances are worked out here.
export const nearUrl = (api: string, o: Origin, km: number) => `${api}/api/gurdwaras/near?lat=${coarse(o.lat)}&lon=${coarse(o.lon)}&km=${km}`;
export const townUrl = (api: string, q: string) => `${api}/api/gurdwaras/place?q=${encodeURIComponent(q)}`;

export const SAY = {
  search: 'Searching for Gurdwaras…',
  first: 'Looking on the map. The first search of a place takes a little longer…',
  direct: 'Still looking, in another way…',
} as const;

type Opts = {
  api?: string; fetch?: Fetch; signal?: AbortSignal; deadline?: number; now?: () => number; onStatus?: (s: string) => void;
  aloneMs?: number; slowMs?: number; direct?: typeof findGurdwaras;
};

async function askServer(url: string, ms: number, o: Opts): Promise<any> {
  return timed(o.fetch ?? ((u, init) => globalThis.fetch(u, init)), url, { headers: { Accept: 'application/json' } }, ms, o.signal, async (r) => {
    let j: any = null;
    try { j = await r.json(); } catch { /* not our server's answer */ }
    if (r.status === 404 && j?.reason === 'notfound') throw new FinderError('notfound');
    if (!r.ok || !j) throw new FinderError('busy', `HTTP ${r.status}`);
    return j;
  });
}

export async function findNear(origin: Origin, km: number, o: Opts = {}): Promise<Place[]> {
  const now = o.now ?? Date.now, deadline = o.deadline ?? now() + SEARCH_LIMIT_MS, direct = o.direct ?? findGurdwaras;
  const say = (s: string) => o.onStatus?.(s);
  const inside = (json: unknown) => parseOverpass(json, origin).filter((p) => p.km <= km);
  const kept = recall(origin, km, now());
  if (kept) return inside(kept);
  // Ending the slower of the two asks must not look like the person's own Cancel, so each has a signal of its own.
  const stop = new AbortController(), cancel = () => stop.abort();
  if (o.signal?.aborted) throw new FinderError('cancelled');
  o.signal?.addEventListener('abort', cancel);
  const own = () => direct(origin, km, { fetch: o.fetch, signal: stop.signal, deadline, now, onStatus: say }).then((list) => list.filter((p) => p.km <= km + 0.2));
  if (!o.api) { try { return await own(); } finally { o.signal?.removeEventListener('abort', cancel); } }
  let slow: ReturnType<typeof setTimeout> | undefined, late: ReturnType<typeof setTimeout> | undefined;
  try {
    return await new Promise<Place[]>((resolve, reject) => {
      let asked = false, done = false, open = 1, why: unknown = null;
      const lost = (e: unknown, last: boolean) => {
        if (done) return;
        if (o.signal?.aborted) { done = true; reject(new FinderError('cancelled')); return; }
        open--; if (last || !why) why = e; // OpenStreetMap's own reason says more than the server's
        if (!asked) phone(); else if (!open) { done = true; reject(why); }
      };
      const won = (list: Place[]) => { if (!done) { done = true; resolve(list); } };
      const phone = () => {
        if (asked || done) return;
        asked = true; open++; clearTimeout(slow); say(SAY.direct);
        own().then(won, (e) => lost(e, true));
      };
      say(SAY.search);
      slow = setTimeout(() => { if (!done && !asked) say(SAY.first); }, o.slowMs ?? SLOW_MS);
      late = setTimeout(phone, o.aloneMs ?? SERVER_ALONE_MS);
      askServer(nearUrl(o.api!, origin, km), Math.max(1, deadline - now()), { ...o, signal: stop.signal })
        .then((j) => { if (!Array.isArray(j.elements)) throw new FinderError('bad'); remember(origin, km, j, now()); won(inside(j)); })
        .catch((e) => lost(e, false));
    });
  } finally {
    clearTimeout(slow); clearTimeout(late);
    o.signal?.removeEventListener('abort', cancel);
    stop.abort();
  }
}

// Where a typed town is. `own`: its place in the owner's own list (src/gurdwaras/checked.ts townOf), when it is there.
export async function findTown(typed: string, o: Opts & { own?: Origin | null; geocode?: typeof geocodeCity } = {}): Promise<Geo> {
  const text = typed.trim().replace(/\s+/g, ' ');
  const c = cityOf(text);
  if (c) return { lat: c.lat, lon: c.lon, label: c.label };
  if (o.own) return { ...o.own, label: text };
  if (text.length < 2) throw new FinderError('notfound');
  if (o.api) {
    try {
      const j = await askServer(townUrl(o.api, text), TOWN_WAIT_MS, o);
      if (Number.isFinite(j.lat) && Number.isFinite(j.lon) && j.label) return { lat: j.lat, lon: j.lon, label: String(j.label) };
    } catch (e) {
      if (e instanceof FinderError && (e.kind === 'notfound' || e.kind === 'cancelled')) throw e;
    }
  }
  return (o.geocode ?? geocodeCity)(text, { fetch: o.fetch, signal: o.signal });
}
