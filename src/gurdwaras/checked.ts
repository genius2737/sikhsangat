// The owner's own checked list of Gurdwaras by city (H18), from the dashboard list "Gurdwaras by city" (collection
// city_gurdwaras). It starts empty and the app carries no row of its own: every name, address and place on the map in it
// was typed by the owner, who also writes there who checked it. docs/CITY-GURDWARAS.md.
// Pure: no React Native imports, so Node can test it.
import { core, distanceKm, twins, type Origin, type Place } from './logic.ts';

export type CheckedRow = { id: string; city: string; name: string; gurmukhi: string; address: string; lat: number; lon: number };

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const coord = (v: unknown, max: number) => { const n = typeof v === 'number' ? v : /^-?\d+(\.\d+)?$/.test(str(v)) ? Number(v) : NaN; return Math.abs(n) <= max ? n : NaN; };

export function toChecked(rows: unknown): CheckedRow[] {
  return (Array.isArray(rows) ? rows : []).map((r) => ({
    id: str(r?.id), city: str(r?.city), name: str(r?.name), gurmukhi: str(r?.gurmukhi), address: str(r?.address), lat: coord(r?.lat, 90), lon: coord(r?.lon, 180),
  })).filter((r) => r.id && r.city && r.name && r.address && Number.isFinite(r.lat) && Number.isFinite(r.lon));
}

const cityKey = (s: string) => s.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, '');

// The checked Gurdwaras for a search: those inside the chosen distance, and, when a city was typed, all of that city's
// (a well-known one may be further from the centre than the distance chosen). Nearest first.
export function checkedNear(rows: CheckedRow[], origin: Origin, radiusKm: number, city = ''): Place[] {
  return rows.map((r) => ({ r, km: distanceKm(origin, r) }))
    .filter(({ r, km }) => km <= radiusKm || (!!city && cityKey(city) === cityKey(r.city)))
    .sort((a, b) => a.km - b.km)
    .map(({ r, km }) => ({ id: `own/${r.id}`, name: r.name, altName: r.gurmukhi, address: r.address, lat: r.lat, lon: r.lon, km }));
}
// The map's results without the ones the checked list already shows (the same name close by, or a map entry with no name
// of its own, only "Gurdwara", at the same spot). Two different Gurdwaras beside each other both stay.
export const withoutChecked = (map: Place[], checked: Place[]): Place[] => map.filter((p) => !checked.some((c) => twins(c, p) || (!core(p.name) && distanceKm(c, p) < 0.15)));
