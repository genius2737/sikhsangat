// Pure helpers for the Gurdwara finder: OpenStreetMap queries (Overpass, Nominatim), parsing, distances and links.
// No React Native imports, so Node can test them. Network calls take an optional fetch so tests can fake it.

export type Place = { id: string; name: string; altName: string; address: string; lat: number; lon: number; km: number; phone?: string; website?: string };
export type Origin = { lat: number; lon: number };
export type Saved = { places: Place[]; radiusKm: number; label: string; savedAt: number };

export const RADII = [5, 15, 30] as const;
export const DEFAULT_RADIUS = 15;
export const MAX_RESULTS = 60;

// Public Overpass servers: the main one first, then a mirror listed on the OSM wiki.
export const OVERPASS = ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter'];
export const NOMINATIM = 'https://nominatim.openstreetmap.org/search';
// What the location notice says. It names every server the rounded location can go to (audit M11); a test checks
// that each OVERPASS host is in it.
export const LOCATION_NOTICE = 'To find Gurdwaras near you, your phone will ask to share your location. It is used only for this search: a rounded area (about 100 m) is sent to the OpenStreetMap map service at overpass-api.de. If that does not answer, the same search goes to its community mirror at overpass.private.coffee, which is not run by OpenStreetMap. Your location is not saved.';
// Both services ask apps to identify themselves.
export const USER_AGENT = 'SangatSaathi/1.0 (Gurdwara finder; https://github.com/punjabiworld2737/sangat-saathi)';
export const TIMEOUT_MS = 35000;

type Fetch = (url: string, init?: RequestInit) => Promise<{ ok: boolean; status: number; json(): Promise<any> }>;
const defaultFetch: Fetch = (url, init) => globalThis.fetch(url, init);

// Why a search failed, so the screen can show a friendly sentence.
export type ErrorKind = 'offline' | 'busy' | 'timeout' | 'notfound' | 'bad';
export class FinderError extends Error {
  kind: ErrorKind;
  constructor(kind: ErrorKind, detail = '') { super(detail || kind); this.kind = kind; }
}
export function errorText(kind: ErrorKind): string {
  switch (kind) {
    case 'offline': return 'You seem to be offline. Check your connection and try again.';
    case 'busy': return 'The map servers are busy right now. Please try again in a minute.';
    case 'timeout': return 'The map servers took too long to answer. Please try again, or pick a smaller distance.';
    case 'notfound': return "We couldn't find that place. Try a city or town name, for example “Southall” or “Amritsar”.";
    default: return 'Something went wrong while searching. Please try again.';
  }
}

// Great-circle distance in km.
export function distanceKm(a: Origin, b: Origin): number {
  const r = Math.PI / 180, x = (b.lat - a.lat) * r, y = (b.lon - a.lon) * r;
  const h = Math.sin(x / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(y / 2) ** 2;
  return 12742 * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function formatKm(km: number): string {
  if (km < 1) return `${Math.max(50, Math.round(km * 1000 / 50) * 50)} m`;
  return `${km < 10 ? km.toFixed(1) : Math.round(km)} km`;
}

// The search area sent to the servers is rounded to about 100 m; exact distances are worked out on the phone.
export const roundCoord = (n: number) => Math.round(n * 1000) / 1000;

export function overpassQuery(o: Origin, radiusKm: number): string {
  const around = `(around:${Math.round(radiusKm * 1000)},${roundCoord(o.lat)},${roundCoord(o.lon)})`;
  return `[out:json][timeout:30];nwr["amenity"="place_of_worship"]["religion"="sikh"]${around};out center tags ${MAX_RESULTS * 2};`;
}

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');

export function addressOf(tags: Record<string, unknown>): string {
  const full = str(tags['addr:full']);
  if (full) return full;
  const street = [str(tags['addr:housenumber']), str(tags['addr:street'])].filter(Boolean).join(' ');
  const town = str(tags['addr:city']) || str(tags['addr:town']) || str(tags['addr:village']) || str(tags['addr:suburb']);
  return [street, town, str(tags['addr:postcode'])].filter(Boolean).join(', ');
}

// Contact details only when OpenStreetMap has the tag. A phone number keeps digits, + and spaces (6 to 20 characters);
// a website must be an http(s) address. Anything else is dropped, never guessed.
export function cleanPhone(v: unknown): string {
  const first = str(v).split(';')[0].trim();
  const t = first.replace(/[^\d+\s()-]/g, '').replace(/\s+/g, ' ').trim();
  const digits = t.replace(/\D/g, '').length;
  return digits >= 6 && digits <= 15 && t.length <= 24 ? t : '';
}
export function cleanWebsite(v: unknown): string {
  const first = str(v).split(';')[0].trim();
  const u = /^[a-z][a-z0-9+.-]*:/i.test(first) ? first : first ? 'https://' + first : '';
  if (!/^https?:\/\/[^\s/]+\.[^\s/]+/i.test(u) || u.length > 200) return '';
  return u;
}
export const contactOf = (tags: Record<string, unknown>) => ({
  phone: cleanPhone(tags.phone || tags['contact:phone']),
  website: cleanWebsite(tags.website || tags['contact:website']),
});
// Directions to the place on OpenStreetMap's own route page. It opens in the in-app viewer like every other link
// (owner rule 30 Nov 2026: nothing sends the person to another app). The start point is left for the person to choose.
export const directionsUrl = (p: Pick<Place, 'lat' | 'lon'>) => `https://www.openstreetmap.org/directions?to=${p.lat}%2C${p.lon}`;

const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');

// Overpass JSON → places sorted by distance. A Gurdwara drawn both as a point and as a building is shown once.
export function parseOverpass(json: unknown, origin: Origin): Place[] {
  const els = (json as any)?.elements;
  if (!Array.isArray(els)) return [];
  const all: Place[] = [];
  for (const e of els) {
    const lat = Number(e?.lat ?? e?.center?.lat), lon = Number(e?.lon ?? e?.center?.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
    const tags = (e.tags && typeof e.tags === 'object' ? e.tags : {}) as Record<string, unknown>;
    const name = str(tags.name) || str(tags['name:en']) || str(tags['name:pa']) || 'Gurdwara (no name on the map)';
    const en = str(tags['name:en']);
    all.push({ id: `${e.type ?? 'x'}/${e.id}`, name, altName: en && en !== name ? en : '', address: addressOf(tags), lat, lon, km: distanceKm(origin, { lat, lon }), ...contactOf(tags) });
  }
  all.sort((a, b) => a.km - b.km);
  const out: Place[] = [];
  for (const p of all) {
    const twin = out.findIndex((q) => q.id === p.id || (norm(q.name) === norm(p.name) && distanceKm(q, p) < 0.2));
    if (twin < 0) out.push(p);
    else out[twin] = { ...out[twin], address: out[twin].address || p.address, phone: out[twin].phone || p.phone, website: out[twin].website || p.website };
  }
  return out.slice(0, MAX_RESULTS);
}

async function timed(fetcher: Fetch, url: string, init: RequestInit, ms: number) {
  const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, rej) => { timer = setTimeout(() => { ctl?.abort(); rej(new FinderError('timeout')); }, ms); });
  try {
    return await Promise.race([fetcher(url, { ...init, signal: ctl?.signal }), timeout]);
  } catch (e) {
    throw e instanceof FinderError ? e : new FinderError('offline', String(e));
  } finally {
    clearTimeout(timer);
  }
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function overpassOnce(fetcher: Fetch, url: string, q: string, ms: number): Promise<unknown> {
  const r = await timed(fetcher, url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json', 'User-Agent': USER_AGENT },
    body: 'data=' + encodeURIComponent(q),
  }, ms);
  if (r.status === 429 || r.status >= 500) throw new FinderError('busy', `HTTP ${r.status}`);
  if (!r.ok) throw new FinderError('bad', `HTTP ${r.status}`);
  let json: any;
  try { json = await r.json(); } catch { throw new FinderError('busy', 'not JSON'); }
  // A query that runs out of time or memory on the server still comes back as 200, with a remark and no elements.
  if (typeof json?.remark === 'string' && /error/i.test(json.remark)) throw new FinderError('busy', json.remark);
  return json;
}

// Main server; if it fails quickly (busy or a dropped connection) one retry after a short pause;
// then the mirror. A timeout skips the retry, so the worst case is two timeouts, not three.
export async function findGurdwaras(
  origin: Origin, radiusKm: number,
  opts: { fetch?: Fetch; timeoutMs?: number; retryDelayMs?: number; onStatus?: (s: string) => void } = {},
): Promise<Place[]> {
  const fetcher = opts.fetch ?? defaultFetch, ms = opts.timeoutMs ?? TIMEOUT_MS;
  const q = overpassQuery(origin, radiusKm);
  let last: FinderError = new FinderError('bad');
  const attempt = async (url: string) => parseOverpass(await overpassOnce(fetcher, url, q, ms), origin);
  try { return await attempt(OVERPASS[0]); } catch (e) { last = e as FinderError; }
  if (last.kind !== 'timeout' && last.kind !== 'bad') {
    opts.onStatus?.('Trying again…');
    await wait(opts.retryDelayMs ?? 1500);
    try { return await attempt(OVERPASS[0]); } catch (e) { last = e as FinderError; }
  }
  opts.onStatus?.('Trying another map server…');
  try { return await attempt(OVERPASS[1]); } catch (e) { throw rank(last, e as FinderError); }
}

// Report the more useful of two failures: offline beats busy beats timeout.
function rank(a: FinderError, b: FinderError): FinderError {
  const order: ErrorKind[] = ['offline', 'busy', 'timeout', 'bad', 'notfound'];
  return order.indexOf(a.kind) <= order.indexOf(b.kind) ? a : b;
}

// ---------- City search (Nominatim) ----------
// Nominatim's policy: at most one request a second, identify the app, cache results. We only search when the
// person presses Search, space requests at least 1.1 s apart and remember answers for the session.
export type Geo = Origin & { label: string };
const geoCache = new Map<string, Geo>();
let lastGeoAt = 0;

export async function geocodeCity(query: string, opts: { fetch?: Fetch; now?: () => number; sleep?: (ms: number) => Promise<unknown> } = {}): Promise<Geo> {
  const q = query.trim().replace(/\s+/g, ' ');
  if (q.length < 2) throw new FinderError('notfound');
  const key = q.toLowerCase();
  const hit = geoCache.get(key);
  if (hit) return hit;
  const now = opts.now ?? Date.now, sleep = opts.sleep ?? wait;
  const gap = lastGeoAt + 1100 - now();
  if (gap > 0) await sleep(gap);
  lastGeoAt = now();
  const url = `${NOMINATIM}?q=${encodeURIComponent(q)}&format=jsonv2&limit=1&accept-language=en`;
  const r = await timed(opts.fetch ?? defaultFetch, url, { headers: { Accept: 'application/json', 'User-Agent': USER_AGENT } }, 15000);
  if (r.status === 429 || r.status >= 500) throw new FinderError('busy', `HTTP ${r.status}`);
  if (!r.ok) throw new FinderError('bad', `HTTP ${r.status}`);
  let rows: any;
  try { rows = await r.json(); } catch { throw new FinderError('busy', 'not JSON'); }
  const top = Array.isArray(rows) ? rows[0] : null;
  const lat = Number(top?.lat), lon = Number(top?.lon);
  if (!top || !Number.isFinite(lat) || !Number.isFinite(lon)) throw new FinderError('notfound');
  const label = str(top.name) || str(top.display_name).split(',')[0] || q;
  const geo = { lat, lon, label };
  geoCache.set(key, geo);
  return geo;
}
export const _resetGeocoder = () => { geoCache.clear(); lastGeoAt = 0; };

// ---------- Links, sharing, saved results ----------
export const osmUrl = (p: Pick<Place, 'lat' | 'lon'>) => `https://www.openstreetmap.org/?mlat=${p.lat}&mlon=${p.lon}#map=18/${p.lat}/${p.lon}`;

// (Directions to the maps app were removed on 30 Nov 2026: the Map button shows osmUrl in the in-app map instead.)

// Shares the Gurdwara only, never where the person is.
export function shareText(p: Place): string {
  return [p.name, p.address, osmUrl(p), 'Shared from Sangat Saathi · Map data © OpenStreetMap contributors'].filter(Boolean).join('\n');
}

export function savedLabel(s: Pick<Saved, 'savedAt' | 'label' | 'radiusKm'>, now: Date = new Date()): string {
  const d = new Date(s.savedAt);
  const time = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  const sameDay = d.toDateString() === now.toDateString();
  const y = new Date(now); y.setDate(now.getDate() - 1);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = sameDay ? 'today' : d.toDateString() === y.toDateString() ? 'yesterday' : `${d.getDate()} ${months[d.getMonth()]}${d.getFullYear() !== now.getFullYear() ? ' ' + d.getFullYear() : ''}`;
  return `Saved ${day} at ${time} · within ${s.radiusKm} km of ${s.label}`;
}

// Saved results from storage; anything malformed is dropped. Only Gurdwara data is kept, never the search origin.
export function toSaved(raw: unknown): Saved | null {
  const o = raw as any;
  if (!o || !Array.isArray(o.places) || !Number.isFinite(o.savedAt)) return null;
  const places: Place[] = o.places
    .filter((p: any) => p && typeof p.name === 'string' && Number.isFinite(p.lat) && Number.isFinite(p.lon) && Number.isFinite(p.km))
    .map((p: any) => ({ id: String(p.id ?? `${p.lat},${p.lon}`), name: p.name, altName: str(p.altName), address: str(p.address), lat: p.lat, lon: p.lon, km: p.km, phone: cleanPhone(p.phone), website: cleanWebsite(p.website) }));
  return { places, radiusKm: (RADII as readonly number[]).includes(o.radiusKm) ? o.radiusKm : DEFAULT_RADIUS, label: str(o.label) || 'your last search', savedAt: o.savedAt };
}
