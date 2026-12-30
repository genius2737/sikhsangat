// The owner's own checked list of Gurdwaras by city (H18), from the dashboard list "Gurdwaras by city" (collection
// city_gurdwaras). It starts empty and the app carries no row of its own: every name, address and place on the map in it
// was typed by the owner, who also writes there who checked it. docs/CITY-GURDWARAS.md.
// Pure: no React Native imports, so Node can test it.
import { cityOf } from '../../backend/gurdwaracities.js';
import { core, distanceKm, shownName, twins, type Origin, type Place } from './logic.ts';

export type CheckedRow = { id: string; city: string; name: string; gurmukhi: string; address: string; lat: number; lon: number };

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const coord = (v: unknown, max: number) => { const n = typeof v === 'number' ? v : /^-?\d+(\.\d+)?$/.test(str(v)) ? Number(v) : NaN; return Math.abs(n) <= max ? n : NaN; };

export function toChecked(rows: unknown): CheckedRow[] {
  return (Array.isArray(rows) ? rows : []).map((r) => ({
    id: str(r?.id), city: str(r?.city), name: str(r?.name), gurmukhi: str(r?.gurmukhi), address: str(r?.address), lat: coord(r?.lat, 90), lon: coord(r?.lon, 180),
  })).filter((r) => r.id && r.city && r.name && r.address && Number.isFinite(r.lat) && Number.isFinite(r.lon));
}

const cityKey = (s: string) => s.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, '');
// Two ways of writing one town: the same letters, or one of its known spellings ("Hydrabad" and "Hyderabad, India").
export const sameTown = (a: string, b: string) => { const k = cityKey(a), c = cityOf(a); return !!k && (k === cityKey(b) || (!!c && c === cityOf(b))); };
const inTown = (towns: string | string[], city: string) => (Array.isArray(towns) ? towns : [towns]).some((x) => !!x && sameTown(x, city));

// Where a town of the owner's own list is: the middle of its Gurdwaras. Used when a typed town is not a known city, so a
// town the owner added is found even when no map answers. null when the list has none there.
export function townOf(rows: CheckedRow[], typed: string): Origin | null {
  const own = rows.filter((r) => sameTown(typed, r.city));
  return own.length ? { lat: own.reduce((n, r) => n + r.lat, 0) / own.length, lon: own.reduce((n, r) => n + r.lon, 0) / own.length } : null;
}

// The two names on a card: the one the person can read first, then the other when it says more. In Punjabi a Gurmukhi name leads.
export function cardNames(p: Pick<Place, 'id' | 'name' | 'altName'>, lang: string, tr: (en: string) => string): [string, string] {
  const own = p.id.startsWith(HISTORIC_ID) ? tr(p.name) : shownName(p.name), alt = shownName(p.altName);
  return lang === 'pa' && /[\u0A00-\u0A7F]/.test(alt) ? [alt, ''] : [own, alt === own ? '' : alt];
}

// The checked Gurdwaras for a search: those inside the chosen distance, and, when a city was typed, all of that city's
// (a well-known one may be further from the centre than the distance chosen). Nearest first.
export function checkedNear(rows: CheckedRow[], origin: Origin, radiusKm: number, city: string | string[] = ''): Place[] {
  return rows.map((r) => ({ r, km: distanceKm(origin, r) }))
    .filter(({ r, km }) => km <= radiusKm || inTown(city, r.city))
    .sort((a, b) => a.km - b.km)
    .map(({ r, km }) => ({ id: `own/${r.id}`, name: r.name, altName: r.gurmukhi, address: r.address, lat: r.lat, lon: r.lon, km }));
}
/** How many are inside the distance: the line above the results says "within 15 km". */
export const withinKm = (places: Place[], km: number): number => places.filter((p) => p.km <= km).length;
// The map's results without the ones the checked list already shows (the same name close by, or a map entry with no name
// of its own, only "Gurdwara", at the same spot). Two different Gurdwaras beside each other both stay.
export const withoutChecked = (map: Place[], checked: Place[]): Place[] => map.filter((p) => !checked.some((c) => twins(c, p) || (!core(p.name) && distanceKm(c, p) < 0.15)));

// The Historical Gurdwaras (src/review/logic.ts toHistoric) of a search, shown at once while the map is asked: those inside
// the chosen distance, and those whose place names the town that was typed. Nearest first. The id says which it is, so the
// card can open its history.
export type HistoricPlace = { id: string; name: string; gurmukhi: string; place: string; lat: number | null; lon: number | null };
export const HISTORIC_ID = 'historic/';
export function historicNear(rows: HistoricPlace[], origin: Origin, radiusKm: number, city: string | string[] = ''): Place[] {
  return rows.flatMap((g) => {
    if (g.lat === null || g.lon === null) return [];
    const at = { lat: g.lat, lon: g.lon }, km = distanceKm(origin, at);
    return km <= radiusKm || g.place.split(/[,()]/).some((part) => inTown(city, part)) ? [{ id: HISTORIC_ID + g.id, name: g.name, altName: g.gurmukhi, address: g.place, ...at, km }] : [];
  }).sort((a, b) => a.km - b.km);
}
