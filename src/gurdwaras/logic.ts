// Pure helpers for the Gurdwara finder: OpenStreetMap queries (Overpass, Nominatim), parsing, distances and links.
// No React Native imports, so Node can test them. Network calls take an optional fetch so tests can fake it.

export type Place = { id: string; name: string; altName: string; address: string; lat: number; lon: number; km: number; phone?: string; website?: string; hours?: string; langar?: string };
export type Origin = { lat: number; lon: number };
export type Saved = { places: Place[]; radiusKm: number; label: string; savedAt: number };

export const RADII = [5, 15, 30] as const;
export const DEFAULT_RADIUS = 15;
export const MAX_RESULTS = 60;
// Asked of the map server. Far more than are shown: it answers in no order of distance, so a low limit would cut off near ones.
const FETCH_LIMIT = MAX_RESULTS * 10;

// Public Overpass servers: the main one first, then a mirror listed on the OSM wiki.
export const OVERPASS = ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter'];
export const NOMINATIM = 'https://nominatim.openstreetmap.org/search';
// What the location notice says. It names every server the rounded location can go to (audit M11); a test checks
// that each OVERPASS host is in it. The app asks our own server first (src/gurdwaras/find.ts), with a coarser area.
export const LOCATION_NOTICE = 'To find Gurdwaras near you, your phone will ask to share your approximate location. It is used only for this search: an area rounded to about 1 km is sent to our server, which asks OpenStreetMap and keeps only the map\'s answer for that area, never who asked. If our server does not answer, your phone sends the same rounded area to the OpenStreetMap map service at overpass-api.de, or to its community mirror at overpass.private.coffee, which is not run by OpenStreetMap. Your location is not saved.';
// Both services ask apps to identify themselves.
export const USER_AGENT = 'SangatSaathi/1.0 (Gurdwara finder; https://github.com/punjabiworld2737/sangat-saathi)';
// Time limits. The whole search, from the tap to the answer (finding the location or looking up the city
// included), never takes longer than SEARCH_LIMIT_MS: the screen promises "up to a minute". Each map server gets at
// most TIMEOUT_MS of it and is asked to give up itself after SERVER_TIMEOUT_S, a little sooner, so its own
// "timed out" answer arrives instead of a dropped connection. A server is not asked at all with less than
// MIN_ATTEMPT_MS left.
export const SEARCH_LIMIT_MS = 60000;
export const TIMEOUT_MS = 28000;
export const SERVER_TIMEOUT_S = 25;
export const GEOCODE_TIMEOUT_MS = 15000; // the city lookup (Nominatim)
export const LOCATE_TIMEOUT_MS = 15000; // waiting for a fresh position before the last known one is used
export const MIN_ATTEMPT_MS = 4000;
// The same search again within CACHE_MS (same rounded area, same distance) is answered from memory, at once.
export const CACHE_MS = 10 * 60 * 1000;
const CACHE_MAX = 20;

export type Fetch = (url: string, init?: RequestInit) => Promise<{ ok: boolean; status: number; json(): Promise<any> }>;
const defaultFetch: Fetch = (url, init) => globalThis.fetch(url, init);

// The line under the spinner. It states the limit that findGurdwaras keeps (SEARCH_LIMIT_MS from the tap).
// `tr` (optional): the screen's ct(), so the words follow the app language; English without it.
export type Tr = (en: string, values?: Record<string, string | number>) => string;
const plainTr: Tr = (en, values) => (values ? en.replace(/\{(\w+)\}/g, (m, k) => (k in values ? String(values[k]) : m)) : en);
export function waitText(secs: number, tr: Tr = plainTr): string {
  const limit = Math.round(SEARCH_LIMIT_MS / 1000);
  const upTo = limit === 60 ? tr('a minute') : tr('{n} seconds', { n: limit });
  const sofar = secs === 1 ? tr('1 second') : tr('{n} seconds', { n: secs });
  return tr('This can take up to {upTo}. {sofar} so far.', { upTo, sofar });
}

// Why a search failed, so the screen can show a friendly sentence.
export type ErrorKind = 'offline' | 'busy' | 'timeout' | 'notfound' | 'bad' | 'cancelled';
export class FinderError extends Error {
  kind: ErrorKind;
  constructor(kind: ErrorKind, detail = '') { super(detail || kind); this.kind = kind; }
}
export function errorText(kind: ErrorKind): string {
  switch (kind) {
    case 'offline': return 'You seem to be offline. Check your connection and try again.';
    case 'busy': return 'The map is busy right now. Please try again in a minute.';
    case 'timeout': return 'The map took too long to answer. Please try again, or choose a smaller distance.';
    case 'notfound': return "We couldn't find that place. Try a city or town name, for example “Southall” or “Amritsar”.";
    case 'cancelled': return 'Search cancelled.';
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

/** A distance in the app's language. "50 m" has one letter only, and src/chrome/said.ts leaves such a text as it is. */
export function distanceIn(ct: Tr, km: number): string {
  const [n, unit] = formatKm(km).split(' ');
  return unit === 'm' ? ct('{n} m', { n }) : ct('{km} km', { km: n });
}

// From the person's own place, which is approximate (locate in hooks.ts), a distance is told as roughly as it is known: to
// the whole kilometre, and anything closer than that is only "within about 2 km".
export const aboutKm = (km: number): { say: 'within about 2 km' | 'about {km} km'; km: number } => (km < 1.5 ? { say: 'within about 2 km', km: 2 } : { say: 'about {km} km', km: Math.round(km) });
export const MINE = 'your location'; // the label of a search from there

// The centre of a town searched for is rounded to about 100 m; distances are worked out on the phone.
export const roundCoord = (n: number) => Math.round(n * 1000) / 1000;
// 2 decimals, about 1 km: the person's own place always (hooks.ts), and anything our own server gets (src/gurdwaras/find.ts).
export const coarse = (n: number) => { const v = Math.round(n * 100) / 100; return Object.is(v, -0) ? 0 : v; };

// Places of worship tagged religion=sikh, and also those named as a Gurdwara whose religion tag is missing or wrong
// on the map. Both go through the same checks in parseOverpass (isSikhPlace), so a mosque or a temple stays out.
// Only whole literal words in Gurmukhi and Devanagari, never ? or [] on them: Overpass may match byte by byte.
export const GURDWARA_NAME_RE = 'gur[ud]*a?wara|gurduara|ਗੁਰਦੁਆਰਾ|ਗੁਰੂਦੁਆਰਾ|ਗੁਰਦਵਾਰਾ|गुरुद्वारा|गुरद्वारा';
export function overpassQuery(o: Origin, radiusKm: number): string {
  const around = `(around:${Math.round(radiusKm * 1000)},${roundCoord(o.lat)},${roundCoord(o.lon)})`;
  const pow = 'nwr["amenity"="place_of_worship"]';
  return `[out:json][timeout:${SERVER_TIMEOUT_S}];(${pow}["religion"="sikh"]${around};${pow}["name"~"${GURDWARA_NAME_RE}",i]${around};);out center tags ${FETCH_LIMIT};`;
}

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');

// The address as OpenStreetMap writes it: addr:full when there is one, otherwise house number and street (or the named
// place), the town, its district and state when they say more, and the postcode. Only tags that are there; nothing guessed.
export function addressOf(tags: Record<string, unknown>): string {
  const full = str(tags['addr:full']);
  if (full) return full;
  const street = [str(tags['addr:housenumber']), str(tags['addr:street']) || str(tags['addr:place'])].filter(Boolean).join(' ');
  const town = str(tags['addr:city']) || str(tags['addr:town']) || str(tags['addr:village']) || str(tags['addr:suburb']) || str(tags['addr:hamlet']);
  const parts = [street, town];
  for (const k of ['addr:district', 'addr:state']) {
    const v = str(tags[k]);
    if (v && !parts.some((x) => x.toLowerCase() === v.toLowerCase())) parts.push(v);
  }
  return [...parts, str(tags['addr:postcode'])].filter(Boolean).join(', ');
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
  phone: cleanPhone(tags.phone || tags['contact:phone'] || tags['contact:mobile'] || tags.mobile),
  website: cleanWebsite(tags.website || tags['contact:website']),
});
// Directions to the place on OpenStreetMap's own route page. It opens in the in-app viewer like every other link
// (owner rule 30 Nov 2026: nothing sends the person to another app). The start point is left for the person to choose.
export const directionsUrl = (p: Pick<Place, 'lat' | 'lon'>) => `https://www.openstreetmap.org/directions?to=${p.lat}%2C${p.lon}`;

// Timings and langar only when OpenStreetMap has them. Its opening_hours text is shown as written there.
export function hoursOf(tags: Record<string, unknown>): string {
  const h = str(tags.opening_hours) || str(tags.service_times);
  // A very long tag is cut with … so the cut copy is never read out as if it were the whole of the timings.
  return h === '24/7' ? 'Open all day, every day' : h.length > 120 ? `${h.slice(0, 119)}…` : h;
}
// OpenStreetMap's opening_hours, read out in plain words for the common forms ("Mo-Su 05:00-21:00" becomes
// "Every day: 05:00 to 21:00"; "Mo-Fr 09:00-17:00; Sa,Su off" becomes "Mon to Fri: 09:00 to 17:00; Sat, Sun: closed").
// Anything it does not fully understand is shown exactly as the map has it, so nothing is changed or guessed.
const DAY: Record<string, string> = { Mo: 'Mon', Tu: 'Tue', We: 'Wed', Th: 'Thu', Fr: 'Fri', Sa: 'Sat', Su: 'Sun', PH: 'Public holidays' };
const DAYS_RE = /^(?:Mo|Tu|We|Th|Fr|Sa|Su|PH)(?:-(?:Mo|Tu|We|Th|Fr|Sa|Su))?(?:,(?:Mo|Tu|We|Th|Fr|Sa|Su|PH)(?:-(?:Mo|Tu|We|Th|Fr|Sa|Su))?)*$/;
// No trailing + ("open end"): that form is shown as the map has it rather than read as a fixed closing time.
const SPAN_RE = /^([01]?\d|2[0-4]):([0-5]\d)-([01]?\d|2\d):([0-5]\d)$/;
const hhmm = (h: string, m: string) => `${h.padStart(2, '0')}:${m}`;
function daysText(d: string): string {
  if (d === 'Mo-Su') return 'Every day';
  return d.split(',').map((part) => part.split('-').map((x) => DAY[x]).join(' to ')).join(', ');
}
export function readableHours(hours: string): string {
  const h = str(hours);
  if (!h || h === 'Open all day, every day') return h;
  const rules = h.split(';').map((r) => r.trim()).filter(Boolean);
  const out: string[] = [];
  for (const r of rules) {
    const m = /^(?:(\S+)\s+)?(.+)$/.exec(r);
    if (!m) return h;
    let [, days, times] = m;
    if (days && !DAYS_RE.test(days)) { times = r; days = ''; }
    const when = days ? daysText(days) : 'Every day';
    if (/^(off|closed)$/i.test(times)) { out.push(`${when}: closed`); continue; }
    const spans = times.split(',').map((x) => x.trim());
    const read: string[] = [];
    for (const sp of spans) {
      const t = SPAN_RE.exec(sp);
      if (!t) return h;
      read.push(`${hhmm(t[1], t[2])} to ${hhmm(t[3], t[4])}`);
    }
    out.push(`${when}: ${read.join(' and ')}`);
  }
  return out.join('; ');
}

// The same line in the app language: only the words readableHours writes are turned, a line kept as the map has it is not.
const HOUR_WORDS = /Every day|Public holidays|closed|Mon|Tue|Wed|Thu|Fri|Sat|Sun/g;
export function hoursIn(hours: string, tr: Tr): string {
  const h = str(hours), read = readableHours(h);
  if (read === h) return read === 'Open all day, every day' ? tr(read) : read;
  const pair = (s: string, word: string, line: string) => s.split(` ${word} `).reduce((a, b) => tr(line, { a, b }));
  return read.split('; ').map((rule) => {
    const cut = rule.indexOf(': ');
    const days = rule.slice(0, cut).split(', ').map((d) => pair(d.replace(HOUR_WORDS, (w) => tr(w)), 'to', '{a} to {b}')).join(', ');
    const times = rule.slice(cut + 2);
    return `${days}: ${times === 'closed' ? tr(times) : times.split(' and ').map((x) => pair(x, 'to', '{a} to {b}')).reduce((a, b) => tr('{a} and {b}', { a, b }))}`;
  }).join('; ');
}

export const LANGAR_SERVED = 'Langar served';
export function langarOf(tags: Record<string, unknown>): string {
  const v = str(tags.langar);
  return !v || /^no$/i.test(v) ? '' : /^yes$/i.test(v) ? LANGAR_SERVED : `Langar: ${v.slice(0, 120)}`;
}

// The map is edited by anyone, so religion=sikh alone is not enough: a mosque near Amritsar carries it.
const NOT_SIKH_NAME = /\b(masjid|masjit|mosque|church|chapel|cathedral)\b|ਮਸਜਿਦ|ਮਸੀਤ|मस्जिद|مسجد/i;
// A "mandir" or "temple" is left out unless the name also reads as a Gurdwara (the Golden Temple).
const TEMPLE_NAME = /\b(mandir|temple)\b|ਮੰਦਰ|ਮੰਦਿਰ|मंदिर|मन्दिर/i;
const GURDWARA_NAME = /gur[ud]*a?wa*ra|gurduara|sahib|singh sabha|khalsa|darbar|harmandir|golden temple|ਗੁਰ|ਸਾਹਿਬ|गुरु|साहिब/i;
const NOT_SIKH_DENOMINATION = /^(sunni|shia|ahmadiyya|catholic|roman_catholic|protestant|anglican|baptist|methodist|orthodox|pentecostal|evangelical|shaivism|vaishnavism)$/i;
export function isSikhName(name: string): boolean {
  return !NOT_SIKH_NAME.test(name) && (!TEMPLE_NAME.test(name) || GURDWARA_NAME.test(name));
}
export function isSikhPlace(tags: Record<string, unknown>): boolean {
  const religion = str(tags.religion);
  if (religion && religion !== 'sikh') return false;
  if (NOT_SIKH_DENOMINATION.test(str(tags.denomination)) || /^(mosque|church|chapel|temple)$/i.test(str(tags.building))) return false;
  return [tags.name, tags['name:en'], tags['name:pa']].every((n) => isSikhName(str(n)));
}

// The map is written by many hands: the same word stands there as Grudwara, gurudwara, Gurduara and more. On our screens
// the common ways of writing it all read "Gurdwara" (H18). Only that word is changed, only in Latin letters, and only
// where a name is shown: `name` keeps what the map says, and the card shows it too when the two differ.
const GURDWARA_SPELLINGS = /\b(?:gurdwara|grudwara|gurudwara|gurduara|gurdawara|gurudawara|gurduwara|guruduwara|gurdvara|gurudvara|gurdwaara|gurudwaara|gurdhwara|gurudhwara|gurdwra|gurudwra|gurdawra|gurwara|guruwara|guru[ -]dwara)(h|s)?\b/gi;
export function shownName(name: string): string {
  return name.replace(GURDWARA_SPELLINGS, (word, end?: string) => {
    const right = 'Gurdwara' + (/s/i.test(end ?? '') ? 's' : '');
    return word === word.toUpperCase() ? right.toUpperCase() : right;
  });
}
// What the map calls it, when that is not what the screen shows; '' otherwise.
export const mapName = (name: string) => (shownName(name) === name ? '' : name);

const norm = (s: string) => s.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, '');
// The part of a name that tells one Gurdwara from another: "Gurudwara Ramsar Sahib Ji" -> "ramsar".
const FILLER = new Set(['gurdwara', 'gurudwara', 'gurduara', 'gurudawara', 'sri', 'shri', 'sahib', 'ji', 'ਗੁਰਦੁਆਰਾ', 'ਗੁਰੂਦੁਆਰਾ', 'ਗੁਰਦਵਾਰਾ', 'ਸ੍ਰੀ', 'ਸਾਹਿਬ', 'ਜੀ']);
export const core = (name: string) => norm(shownName(name).toLowerCase().split(/[\s,.()-]+/).filter((w) => !FILLER.has(w)).join(''));
const gurmukhiOnly = (s: string) => /[\u0A00-\u0A7F]/.test(s) && !/[a-z]/i.test(s);
const latinOnly = (s: string) => /[a-z]/i.test(s) && !/[\u0A00-\u0A7F]/.test(s);

// The same Gurdwara drawn twice (a point and a building, or once in English and once in Punjabi).
export function twins(a: Place, b: Place): boolean {
  const km = distanceKm(a, b);
  if (a.id === b.id) return true;
  if (core(a.name) && core(a.name) === core(b.name)) return km < 0.3;
  if (norm(a.name) === norm(b.name)) return km < 0.2;
  return km < 0.08 && ((gurmukhiOnly(a.name) && latinOnly(b.name)) || (latinOnly(a.name) && gurmukhiOnly(b.name)));
}

// Nearest first; a twin only adds the details the kept one is missing.
function tidy(all: Place[]): Place[] {
  const out: Place[] = [];
  for (const p of [...all].sort((a, b) => a.km - b.km)) {
    const i = out.findIndex((q) => twins(q, p));
    if (i < 0) { out.push(p); continue; }
    const q = out[i];
    out[i] = { ...q, altName: q.altName || p.altName, address: q.address || p.address, phone: q.phone || p.phone, website: q.website || p.website, hours: q.hours || p.hours, langar: q.langar || p.langar };
  }
  return out.slice(0, MAX_RESULTS);
}

// A big city has more Gurdwaras than one search brings: the page then says "Nearest 60", never that these are all.
export const cutShort = (places: readonly unknown[] | null) => (places?.length ?? 0) >= MAX_RESULTS;

// ---------- No location: what the screen says when it opens the city box instead ----------
// 'blocked': the phone will not ask again (found before asking); the rest are what locate() reports after asking.
export type NoLocation = 'blocked' | 'denied' | 'off' | 'unavailable';
export function noLocationNote(why: NoLocation): string {
  if (why === 'blocked') return 'Location is turned off for Sangat Saathi. You can type a city instead, or allow location in Settings.';
  if (why === 'denied') return 'No problem. Type a city or town and we will search there.';
  if (why === 'off') return 'Location services are switched off on this phone. Turn them on, or type a city instead.';
  return "We couldn't get your approximate location just now. Try again in a moment, or type a city instead.";
}

// Overpass JSON → named Sikh places, nearest first, each shown once.
export function parseOverpass(json: unknown, origin: Origin): Place[] {
  const els = (json as any)?.elements;
  if (!Array.isArray(els)) return [];
  const all: Place[] = [];
  for (const e of els) {
    const lat = Number(e?.lat ?? e?.center?.lat), lon = Number(e?.lon ?? e?.center?.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
    const tags = (e.tags && typeof e.tags === 'object' ? e.tags : {}) as Record<string, unknown>;
    const name = str(tags.name) || str(tags['name:en']) || str(tags['name:pa']);
    if (!name || !isSikhPlace(tags)) continue;
    const en = str(tags['name:en']);
    all.push({ id: `${e.type ?? 'x'}/${e.id}`, name, altName: en && en !== name ? en : '', address: addressOf(tags), lat, lon, km: distanceKm(origin, { lat, lon }), ...contactOf(tags), hours: hoursOf(tags), langar: langarOf(tags) });
  }
  return tidy(all);
}

// `read` runs inside the same time limit, so a server that sends its headers and then stalls on the body still
// counts as timed out (the answer is read in full before the clock stops).
type Res = Awaited<ReturnType<Fetch>>;
export async function timed<T = Res>(fetcher: Fetch, url: string, init: RequestInit, ms: number, signal?: AbortSignal, read?: (r: Res) => Promise<T>): Promise<T> {
  const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, rej) => { timer = setTimeout(() => { ctl?.abort(); rej(new FinderError('timeout')); }, ms); });
  let cancel = () => {};
  const cancelled = new Promise<never>((_, rej) => { cancel = () => { ctl?.abort(); rej(new FinderError('cancelled')); }; });
  signal?.addEventListener('abort', cancel);
  try {
    if (signal?.aborted) throw new FinderError('cancelled');
    const got = fetcher(url, { ...init, signal: ctl?.signal }).then((r) => (read ? read(r) : (r as unknown as T)));
    return await Promise.race([got, timeout, cancelled]);
  } catch (e) {
    throw e instanceof FinderError ? e : new FinderError('offline', String(e));
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', cancel);
  }
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function overpassOnce(fetcher: Fetch, url: string, q: string, ms: number, signal?: AbortSignal): Promise<unknown> {
  return timed(fetcher, url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json', 'User-Agent': USER_AGENT },
    body: 'data=' + encodeURIComponent(q),
  }, ms, signal, async (r) => {
    if (r.status === 429 || r.status >= 500) throw new FinderError('busy', `HTTP ${r.status}`);
    if (!r.ok) throw new FinderError('bad', `HTTP ${r.status}`);
    let json: any;
    try { json = await r.json(); } catch { throw new FinderError('busy', 'not JSON'); }
    // A query that runs out of time or memory on the server still comes back as 200, with a remark and no elements.
    if (typeof json?.remark === 'string' && /error/i.test(json.remark)) throw new FinderError('busy', json.remark);
    return json as unknown;
  });
}

// Answers kept for CACHE_MS, keyed by the rounded area and the distance: the raw server answer, so the distances
// are worked out again from where the person is now. Only answers that worked are kept.
const answerCache = new Map<string, { at: number; json: unknown }>();
export const cacheKey = (o: Origin, radiusKm: number) => `${roundCoord(o.lat)},${roundCoord(o.lon)},${radiusKm}`;
export const _resetAnswers = () => answerCache.clear();
// An answer our own server gave is kept the same way (src/gurdwaras/find.ts).
export function recall(o: Origin, radiusKm: number, now = Date.now()): unknown {
  const hit = answerCache.get(cacheKey(o, radiusKm));
  return hit && now - hit.at < CACHE_MS ? hit.json : null;
}
export function remember(o: Origin, radiusKm: number, json: unknown, now = Date.now()) {
  const key = cacheKey(o, radiusKm);
  answerCache.delete(key); answerCache.set(key, { at: now, json });
  while (answerCache.size > CACHE_MAX) answerCache.delete(answerCache.keys().next().value as string);
}

// Main server; if it fails quickly (busy or a dropped connection) one retry after a short pause;
// then the mirror. A timeout skips the retry. Every try fits inside `deadline` (by default SEARCH_LIMIT_MS from the
// call): a try gets only the time that is left, and none starts with less than MIN_ATTEMPT_MS left.
export async function findGurdwaras(
  origin: Origin, radiusKm: number,
  opts: {
    fetch?: Fetch; timeoutMs?: number; retryDelayMs?: number; onStatus?: (s: string) => void; signal?: AbortSignal;
    now?: () => number; deadline?: number; minAttemptMs?: number;
  } = {},
): Promise<Place[]> {
  const fetcher = opts.fetch ?? defaultFetch, ms = opts.timeoutMs ?? TIMEOUT_MS, now = opts.now ?? Date.now;
  const deadline = opts.deadline ?? now() + SEARCH_LIMIT_MS, minMs = opts.minAttemptMs ?? MIN_ATTEMPT_MS;
  const key = cacheKey(origin, radiusKm);
  const hit = answerCache.get(key);
  if (hit && now() - hit.at < CACHE_MS) return parseOverpass(hit.json, origin);
  if (hit) answerCache.delete(key);
  const q = overpassQuery(origin, radiusKm);
  let last: FinderError = new FinderError('timeout');
  const attempt = async (url: string) => {
    const left = deadline - now();
    if (left < minMs) throw new FinderError('timeout', 'no time left');
    const json = await overpassOnce(fetcher, url, q, Math.min(ms, left), opts.signal);
    remember(origin, radiusKm, json, now());
    return parseOverpass(json, origin);
  };
  try { return await attempt(OVERPASS[0]); } catch (e) { last = e as FinderError; }
  if (last.kind === 'cancelled') throw last;
  const pause = opts.retryDelayMs ?? 1500;
  if (last.kind !== 'timeout' && last.kind !== 'bad' && deadline - now() - pause >= minMs) {
    opts.onStatus?.('Trying again…');
    await wait(pause);
    try { return await attempt(OVERPASS[0]); } catch (e) { last = e as FinderError; }
    if (last.kind === 'cancelled') throw last;
  }
  if (deadline - now() < minMs) throw last;
  opts.onStatus?.('Trying another map server…');
  try { return await attempt(OVERPASS[1]); } catch (e) { throw (e as FinderError).kind === 'cancelled' ? e : rank(last, e as FinderError); }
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

export async function geocodeCity(query: string, opts: { fetch?: Fetch; now?: () => number; sleep?: (ms: number) => Promise<unknown>; signal?: AbortSignal; timeoutMs?: number } = {}): Promise<Geo> {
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
  const rows: any = await timed(opts.fetch ?? defaultFetch, url, { headers: { Accept: 'application/json', 'User-Agent': USER_AGENT } }, opts.timeoutMs ?? GEOCODE_TIMEOUT_MS, opts.signal, async (r) => {
    if (r.status === 429 || r.status >= 500) throw new FinderError('busy', `HTTP ${r.status}`);
    if (!r.ok) throw new FinderError('bad', `HTTP ${r.status}`);
    try { return await r.json(); } catch { throw new FinderError('busy', 'not JSON'); }
  });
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
export function shareText(p: Place, tr: Tr = plainTr): string {
  return [shownName(p.name), p.address, osmUrl(p), tr('Shared from Sangat Saathi · Map data © OpenStreetMap contributors')].filter(Boolean).join('\n');
}

export function savedLabel(s: Pick<Saved, 'savedAt' | 'label' | 'radiusKm'>, now: Date = new Date(), tr: Tr = plainTr): string {
  const d = new Date(s.savedAt);
  const time = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  const sameDay = d.toDateString() === now.toDateString();
  const y = new Date(now); y.setDate(now.getDate() - 1);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = sameDay ? tr('today') : d.toDateString() === y.toDateString() ? tr('yesterday') : `${d.getDate()} ${tr(months[d.getMonth()])}${d.getFullYear() !== now.getFullYear() ? ' ' + d.getFullYear() : ''}`;
  return tr('Saved {day} at {time} · within {km} km of {label}', { day, time, km: s.radiusKm, label: s.label === 'your location' ? tr('your location') : s.label });
}

// Saved results from storage; anything malformed is dropped. Only Gurdwara data is kept, never the search origin.
export function toSaved(raw: unknown): Saved | null {
  const o = raw as any;
  if (!o || !Array.isArray(o.places) || !Number.isFinite(o.savedAt)) return null;
  // Results kept by an earlier version may hold unnamed, duplicate or non-Sikh places: the same rules apply to them.
  const places = tidy(o.places
    .filter((p: any) => p && typeof p.name === 'string' && p.name !== 'Gurdwara (no name on the map)' && isSikhName(p.name) && Number.isFinite(p.lat) && Number.isFinite(p.lon) && Number.isFinite(p.km))
    .map((p: any) => ({ id: String(p.id ?? `${p.lat},${p.lon}`), name: p.name, altName: str(p.altName), address: str(p.address), lat: p.lat, lon: p.lon, km: p.km, phone: cleanPhone(p.phone), website: cleanWebsite(p.website), hours: str(p.hours).slice(0, 120), langar: str(p.langar).slice(0, 130) })));
  return { places, radiusKm: (RADII as readonly number[]).includes(o.radiusKm) ? o.radiusKm : DEFAULT_RADIUS, label: str(o.label) || 'your last search', savedAt: o.savedAt };
}
