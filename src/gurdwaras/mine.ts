// My Gurdwaras (feat_gurdwara_follow): the places a person follows or has marked as visited. Kept on this phone only:
// no account, nothing is sent to a server. Pure helpers with no React Native imports, so Node can test them.
// Each saved place keeps its own name, address and coordinates, so the list, the map and Share work offline.

import { dateIn } from '../chrome/dates.ts';

export type Mine = {
  id: string; name: string; altName: string; address: string; lat: number; lon: number;
  followed: boolean; followedAt: number; // when it was followed (ms), 0 when not followed
  visitedOn: string; // the day of the visit as YYYY-MM-DD, or '' when not marked visited
};
type Basics = { id: string; name: string; altName?: string; address?: string; lat: number; lon: number };

export const MINE_KEY = 'sangat-saathi:gurdwaras:mine:v1';
export const MINE_MAX = 500;

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
export const isDay = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v + 'T00:00:00Z')) && new Date(v + 'T00:00:00Z').toISOString().startsWith(v);

// The phone's own calendar day, as YYYY-MM-DD.
export const dayOf = (d: Date = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const blank = (p: Basics): Mine => ({ id: p.id, name: p.name, altName: str(p.altName), address: str(p.address), lat: p.lat, lon: p.lon, followed: false, followedAt: 0, visitedOn: '' });
// What is kept of a place; a later search may know it better, so the saved copy is refreshed from it.
const refresh = (m: Mine, p: Basics): Mine => ({ ...m, name: p.name, altName: str(p.altName), address: str(p.address), lat: p.lat, lon: p.lon });
// A place that is neither followed nor visited is not kept.
const keep = (list: Mine[]) => list.filter((m) => m.followed || m.visitedOn);

function change(list: Mine[], p: Basics, fn: (m: Mine) => Mine): Mine[] {
  const at = list.findIndex((m) => m.id === p.id);
  const next = fn(refresh(at >= 0 ? list[at] : blank(p), p));
  const rest = at >= 0 ? list.filter((_, i) => i !== at) : list;
  return keep([next, ...rest]).slice(0, MINE_MAX);
}
function edit(list: Mine[], id: string, fn: (m: Mine) => Mine): Mine[] {
  return keep(list.map((m) => (m.id === id ? fn(m) : m)));
}

export const find = (list: Mine[], id: string): Mine | undefined => list.find((m) => m.id === id);
export const isFollowed = (list: Mine[], id: string) => !!find(list, id)?.followed;
export const visitDay = (list: Mine[], id: string) => find(list, id)?.visitedOn ?? '';

export const follow = (list: Mine[], p: Basics, now = Date.now()) => change(list, p, (m) => (m.followed ? m : { ...m, followed: true, followedAt: now }));
export const unfollow = (list: Mine[], id: string) => edit(list, id, (m) => ({ ...m, followed: false, followedAt: 0 }));
// Marking again on another day moves the visit to that day.
export const markVisited = (list: Mine[], p: Basics, day: string = dayOf()) => (isDay(day) ? change(list, p, (m) => ({ ...m, visitedOn: day })) : list);
export const unmarkVisited = (list: Mine[], id: string) => edit(list, id, (m) => ({ ...m, visitedOn: '' }));

// Followed places, the most recently followed first; visited places, the latest visit first.
export const followedList = (list: Mine[]) => list.filter((m) => m.followed).sort((a, b) => b.followedAt - a.followedAt || a.name.localeCompare(b.name));
export const visitedList = (list: Mine[]) => list.filter((m) => m.visitedOn).sort((a, b) => b.visitedOn.localeCompare(a.visitedOn) || a.name.localeCompare(b.name));

// Reads what was saved, leaving out anything damaged. Never throws.
export function toMine(raw: unknown): Mine[] {
  let data: unknown = raw;
  if (typeof raw === 'string') { try { data = JSON.parse(raw); } catch { return []; } }
  if (!Array.isArray(data)) return [];
  const seen = new Set<string>();
  const out: Mine[] = [];
  for (const r of data) {
    const o = r as Record<string, unknown> | null;
    if (!o || typeof o !== 'object') continue;
    const id = str(o.id), name = str(o.name);
    if (!id || !name || seen.has(id) || !Number.isFinite(o.lat) || !Number.isFinite(o.lon)) continue;
    const visitedOn = isDay(o.visitedOn) ? o.visitedOn : '';
    const followed = o.followed === true;
    if (!followed && !visitedOn) continue;
    seen.add(id);
    out.push({ id, name, altName: str(o.altName), address: str(o.address), lat: o.lat as number, lon: o.lon as number, followed, followedAt: followed && Number.isFinite(o.followedAt) ? (o.followedAt as number) : 0, visitedOn });
    if (out.length >= MINE_MAX) break;
  }
  return out;
}

// A saved place as the finder's own Place, so its map link and Share work without a search. No distance is known offline.
export const asPlace = (m: Mine) => ({ id: m.id, name: m.name, altName: m.altName, address: m.address, lat: m.lat, lon: m.lon, km: 0 });

// "21 Dec 2026" (or the phone's own wording when a locale is given).
export function visitText(day: string, locale?: string): string {
  if (!isDay(day)) return '';
  const [y, mo, d] = day.split('-').map(Number);
  if (/^(pa|hi)/.test(locale ?? '')) return dateIn({ y, m: mo, d }, locale, { year: true });
  return new Date(Date.UTC(y, mo - 1, d)).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}
