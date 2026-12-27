// The address of the Gurdwara map screen (app/gurdwara-map.tsx) for one place. On its own, so Historical Gurdwaras, a part of
// the website that loads by itself, does not bring the finder's rules with it (src/offline/lazy.test.mjs).
export type MapParams = { lat?: string; lon?: string; name?: string; near?: string; do?: string };
export const placeParams = (p: { lat: number; lon: number; name: string }, way = false): MapParams => ({ lat: String(p.lat), lon: String(p.lon), name: p.name.slice(0, 120), ...(way ? { do: 'way' } : null) });

// A press on Directions, told to the map screen in memory only, once: an address that somebody sent, or the page loaded again,
// has no press behind it, and then the map does not read where the person is.
let wayPressed = false;
export const pressWay = (way: boolean) => { wayPressed = way; };
export const takeWayPress = (): boolean => { const was = wayPressed; wayPressed = false; return was; };
