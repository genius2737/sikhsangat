// The Gurdwara map screen (app/gurdwara-map.tsx): what it is asked to show, and Google's or OpenStreetMap's frame for it.
// The addresses Google's map may have are built and checked in one place, backend/mediaresolve.js. Pure, so Node can test
// it (maps.test.mjs).
import { googleMap, mapEmbed } from '../links/embed.ts';
import { coarse, type Origin } from './logic.ts';
import type { MapParams } from './params.ts';

export { placeParams, pressWay, takeWayPress, type MapParams } from './params.ts';

export type MapKind = 'google' | 'openstreetmap';
export type Target =
  | { kind: 'place'; lat: number; lon: number; name: string }
  | { kind: 'near'; label: string; lat: number; lon: number } // the Gurdwaras of a town
  | { kind: 'around'; lat: number; lon: number }; // the Gurdwaras around the person
export type By = 'd' | 'w' | 'r';

const one = (v: unknown) => String((Array.isArray(v) ? v[0] : v) ?? '').trim();
const point = (lat: unknown, lon: unknown): Origin | null => {
  const a = one(lat), b = one(lon), re = /^-?\d{1,3}(\.\d+)?$/;
  return re.test(a) && re.test(b) && Math.abs(+a) <= 90 && Math.abs(+b) <= 180 ? { lat: +a, lon: +b } : null;
};

// The person's own area is never written into the screen's address (a reload would send it to the website's host): it is
// handed over in memory, and is gone when the app is closed or the page is loaded again.
let around: Origin | null = null;
export const setAround = (o: Origin | null) => { around = o ? { lat: coarse(o.lat), lon: coarse(o.lon) } : null; };

export const townParams = (label: string, o: Origin): MapParams => ({ near: label.slice(0, 80), lat: String(coarse(o.lat)), lon: String(coarse(o.lon)) });
export const aroundParams = (): MapParams => ({ near: '@me' });

export function targetOf(p: Record<string, unknown>): Target | null {
  const near = one(p.near).slice(0, 80), at = point(p.lat, p.lon);
  if (near === '@me') return around ? { kind: 'around', ...around } : null;
  if (!at) return null;
  return near ? { kind: 'near', label: near, ...at } : { kind: 'place', ...at, name: one(p.name).slice(0, 120) };
}

// Which maps there are and which one opens first (dashboard: Gurdwaras by city, or App settings).
export const mapKinds = (googleOn: boolean, first: unknown): MapKind[] => (!googleOn ? ['openstreetmap'] : first === 'openstreetmap' ? ['openstreetmap', 'google'] : ['google', 'openstreetmap']);

export function googleFor(t: Target): string {
  if (t.kind === 'place') return googleMap.place(t, t.name);
  return t.kind === 'near' ? googleMap.near(t.label) : googleMap.area(t);
}
// The start is a town or address typed by the person, or where they are, already rounded to about 1 km (locate in hooks.ts).
export const googleWay = (from: string | Origin, to: Origin, by: By) => googleMap.route(typeof from === 'string' ? from : { lat: coarse(from.lat), lon: coarse(from.lon) }, to, by);

// OpenStreetMap: the place with its pin, or the area with none (a pin in the middle of a town would mark nothing).
export function osmFor(t: Target): string {
  return t.kind === 'place' ? mapEmbed(t.lat, t.lon) : mapEmbed(t.lat, t.lon, 0.12).replace(/&marker=.*$/, '');
}
