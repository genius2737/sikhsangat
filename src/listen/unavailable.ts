// "Not available now" before the tap: the recordings and stations that keep failing for listeners, as counted by the
// server (backend/listenfail.js GET /api/listen/unavailable), and a live video station YouTube says is off the air
// (critique M18, "Broken recordings"). Pure rules, so plain Node tests run them; the hook is useUnavailable.ts.
export type FailList = 'radio' | 'kirtan' | 'library';
export type Unavailable = 'offair' | 'failing';
export type UnavailableMap = Record<FailList, Record<string, Unavailable>>;
export const NONE_UNAVAILABLE: UnavailableMap = { radio: {}, kirtan: {}, library: {} };

export const UNAVAILABLE_TEXT = 'Not available now';
export const ASK_EVERY_MS = 10 * 60 * 1000; // the server's list is asked for again at most this often
export const OFF_AIR_MS = 60 * 60 * 1000; // an off-air station is offered (so checked) again after an hour

const LISTS: FailList[] = ['radio', 'kirtan', 'library'];
// The server's answer, checked: known lists, plain ids and the two known words only.
export function cleanUnavailable(raw: unknown): UnavailableMap {
  const out: UnavailableMap = { radio: {}, kirtan: {}, library: {} };
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  for (const l of LISTS) {
    const rows = o[l];
    if (!rows || typeof rows !== 'object' || Array.isArray(rows)) continue;
    for (const [id, v] of Object.entries(rows as Record<string, unknown>)) if (/^[A-Za-z0-9_-]{1,60}$/.test(id) && (v === 'offair' || v === 'failing')) out[l][id] = v;
  }
  return out;
}

// What is known about one row. offAir: the stations this phone found off the air, with the time (station id -> ms).
export function stateOf(map: UnavailableMap, offAir: Record<string, number>, list: FailList, id: string, now = Date.now()): Unavailable | null {
  const mine = offAir[`${list}:${id}`];
  if (mine && now - mine < OFF_AIR_MS) return 'offair';
  return map[list][id] ?? null;
}
// A station that is off the air is left out of the list; anything else that keeps failing stays, and says so.
export const isHidden = (s: Unavailable | null) => s === 'offair';
