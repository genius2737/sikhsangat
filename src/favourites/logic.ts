// Favourites with folders (feat_fav_folders): the pure parts, tested with Node (src/favourites/logic.test.mjs).
// The old list `favorites: string[]` of keys "<kind>:<id>" stays the master list of everything saved, so nothing saved
// before can be lost: a folder only holds keys, and a saved key in no folder shows under "Not in a folder".
// Titles of things the phone cannot look up (a track, a news item, a lesson) are kept in `favMeta`.
// No React, no storage. Gurbani text is never kept here, only the title the person saw.

import { plainName, stationName } from '../links/videoWords.ts';

export type Kind =
  | 'bani' | 'hukamnama' | 'ang' | 'sakhi' | 'name' | 'src' // the kinds saved before folders existed
  | 'rec' // a recording that is not in the Library, by its address (./recordings.ts)
  | 'shabad' | 'rakhya' | 'track' | 'news' | 'lesson' | 'radio' | 'video' | 'pothi' | 'gutka' | 'other';
export const KINDS: Kind[] = ['bani', 'hukamnama', 'ang', 'sakhi', 'name', 'src', 'shabad', 'rakhya', 'track', 'rec', 'news', 'lesson', 'radio', 'video', 'pothi', 'gutka', 'other'];

export type Folder = { id: string; name: string; keys: string[] };
// How a saved recording plays again (./recordings.ts). Its address is in its key too, so one that lost this still plays.
export type Play = { url?: string; key?: string; id?: string; kind?: string; page?: string; home?: string; credit?: string };
export type Meta = { title: string; sub?: string; play?: Play };
export type FavState = { favorites: string[]; favFolders: Folder[]; favMeta: Record<string, Meta>; favSeeded: boolean };
export type FavItem = { key: string; kind: Kind; title: string; sub?: string };
export type FavSlice = Pick<FavState, 'favorites' | 'favFolders' | 'favMeta' | 'favSeeded'>;

export const LIMITS = { folders: 50, name: 40, keysPerFolder: 2000, items: 5000, key: 220, title: 200, file: 600_000 };
export const SEED_FOLDERS: Folder[] = [
  { id: 'f-nitnem', name: 'Nitnem', keys: [] },
  { id: 'f-kirtan', name: 'Kirtan', keys: [] },
];

// The two folders the app makes itself are named in the app language until the person renames them.
export const folderName = (f: Pick<Folder, 'id' | 'name'>, ct: (en: string) => string) => (SEED_FOLDERS.some((x) => x.id === f.id && x.name === f.name) ? ct(f.name) : f.name);

// The folders shown above the list. One the app made itself shows only when something is in it: "Nitnem 0" beside three
// saved Nitnem banis reads as a fault. A folder can still be chosen for an item (Move to a folder), and the open one stays.
export const foldersShown = (s: Pick<FavSlice, 'favFolders'>, open?: string): Folder[] =>
  s.favFolders.filter((f) => f.keys.length > 0 || f.id === open || !SEED_FOLDERS.some((x) => x.id === f.id && x.name === f.name));

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.normalize('NFC').trim().slice(0, max) : '');
const isKey = (v: unknown): v is string => typeof v === 'string' && v.length > 0 && v.length <= LIMITS.key;

export const kindOf = (key: string): Kind => {
  const k = key.slice(0, Math.max(0, key.indexOf(':')) || key.length) as Kind;
  return KINDS.includes(k) ? k : 'other';
};
export function favKey(kind: Kind, id: string | number): string {
  return `${kind}:${String(id).trim().slice(0, LIMITS.key - kind.length - 1)}`;
}

// ---------- cleaning what is loaded or imported ----------
export function cleanFolders(raw: unknown): Folder[] {
  if (!Array.isArray(raw)) return [];
  const out: Folder[] = [];
  const ids = new Set<string>();
  for (const f of raw) {
    if (!f || typeof f !== 'object' || out.length >= LIMITS.folders) continue;
    const id = str((f as Folder).id, 40);
    const name = str((f as Folder).name, LIMITS.name);
    if (!id || !name || ids.has(id)) continue;
    ids.add(id);
    const keys = Array.isArray((f as Folder).keys) ? [...new Set((f as Folder).keys.filter(isKey))].slice(0, LIMITS.keysPerFolder) : [];
    out.push({ id, name, keys });
  }
  return out;
}
// An address the player may load: a web address, or one on the app's own server ("/api/..."). Never one with a sign-in in it.
export const cleanAddress = (v: unknown): string => {
  const a = str(v, 2000);
  return (/^https?:\/\/[^\s]+$/i.test(a) || /^\/api\/[^\s\\]+$/.test(a)) && !/[?&]token=/i.test(a) ? a : '';
};
// The same rule as playOf in backend/progress.js (src/favourites/recordings.test.mjs checks they agree).
export function cleanPlay(raw: unknown): Play | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const r = raw as Record<string, unknown>, out: Play = {};
  const url = cleanAddress(r.url), page = cleanAddress(r.page), home = str(r.home, 2000);
  if (url) out.url = url;
  for (const k of ['key', 'id', 'kind', 'credit'] as const) { const v = str(r[k], k === 'kind' ? 20 : k === 'credit' ? 200 : 2000); if (v) out[k] = v; }
  if (page) out.page = page;
  if (/^\/(?![/\\])\S*$/.test(home)) out.home = home;
  return Object.keys(out).length ? out : undefined;
}
const metaOf = (v: { title?: unknown; sub?: unknown; play?: unknown }): Meta | null => {
  const title = str(v.title, LIMITS.title), sub = str(v.sub, LIMITS.title), play = cleanPlay(v.play);
  return title ? { title, ...(sub ? { sub } : {}), ...(play ? { play } : {}) } : null;
};
export function cleanMeta(raw: unknown): Record<string, Meta> {
  const out: Record<string, Meta> = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>).slice(0, LIMITS.items)) {
    if (!isKey(k) || !v || typeof v !== 'object') continue;
    const m = metaOf(v as Meta);
    if (m) out[k] = m;
  }
  return out;
}
// Loads the folder fields of a saved state. Folders only ever hold keys that are still saved.
export function cleanFav(saved: Partial<FavState>): FavSlice {
  const favorites = Array.isArray(saved.favorites) ? [...new Set(saved.favorites.filter(isKey))] : [];
  const have = new Set(favorites);
  const seeded = saved.favSeeded === true;
  // First time on a phone that has no folders: the two example folders. Once seeded they are the person's own.
  const base = seeded || (Array.isArray(saved.favFolders) && saved.favFolders.length) ? cleanFolders(saved.favFolders) : SEED_FOLDERS.map((f) => ({ ...f, keys: [] }));
  const favFolders = base.map((f) => ({ ...f, keys: f.keys.filter((k) => have.has(k)) }));
  return { favorites, favFolders, favMeta: cleanMeta(saved.favMeta), favSeeded: true };
}

// ---------- changes (each returns a new slice; the input is never changed) ----------
const clone = (s: FavSlice): FavSlice => ({ favorites: [...s.favorites], favFolders: s.favFolders.map((f) => ({ ...f, keys: [...f.keys] })), favMeta: { ...s.favMeta }, favSeeded: s.favSeeded });

// The one way anything is saved: the key joins the list (once), its title is kept, and it sits in exactly the folders
// given (none = saved but not in a folder). Passing no folder list leaves the folders as they are.
export function addToFavourites(s: FavSlice, item: { key: string } & Meta, folderIds?: string[]): FavSlice {
  if (!isKey(item.key)) return s;
  const out = clone(s);
  if (!out.favorites.includes(item.key)) {
    if (out.favorites.length >= LIMITS.items) return s;
    out.favorites.push(item.key);
  }
  const meta = metaOf(item);
  if (meta) out.favMeta[item.key] = meta;
  if (folderIds) for (const f of out.favFolders) {
    const want = folderIds.includes(f.id), has = f.keys.includes(item.key);
    if (want && !has && f.keys.length < LIMITS.keysPerFolder) f.keys.push(item.key);
    if (!want && has) f.keys = f.keys.filter((k) => k !== item.key);
  }
  return out;
}
export function removeFromFavourites(s: FavSlice, key: string): FavSlice {
  const out = clone(s);
  out.favorites = out.favorites.filter((k) => k !== key);
  out.favFolders = out.favFolders.map((f) => ({ ...f, keys: f.keys.filter((k) => k !== key) }));
  delete out.favMeta[key];
  return out;
}
export function removeFromFolder(s: FavSlice, folderId: string, key: string): FavSlice {
  const out = clone(s);
  out.favFolders = out.favFolders.map((f) => (f.id === folderId ? { ...f, keys: f.keys.filter((k) => k !== key) } : f));
  return out;
}
export function moveItem(s: FavSlice, key: string, fromId: string | null, toId: string | null): FavSlice {
  if (!s.favorites.includes(key) || fromId === toId) return s;
  let out = fromId ? removeFromFolder(s, fromId, key) : clone(s);
  if (toId) out = addToFavourites(out, { ...(s.favMeta[key] ?? { title: '' }), key }, [...out.favFolders.filter((f) => f.keys.includes(key)).map((f) => f.id), toId]);
  return out;
}

export type NameCheck = '' | 'empty' | 'long' | 'same' | 'full';
// Names are free text in any script; two folders may not share a name (ignoring case).
export function checkName(s: FavSlice, name: string, exceptId?: string): NameCheck {
  const n = name.normalize('NFC').trim();
  if (!n) return 'empty';
  if ([...n].length > LIMITS.name) return 'long';
  if (s.favFolders.some((f) => f.id !== exceptId && f.name.toLowerCase() === n.toLowerCase())) return 'same';
  if (!exceptId && s.favFolders.length >= LIMITS.folders) return 'full';
  return '';
}
export function newFolderId(s: FavSlice, now = Date.now()): string {
  let id = 'f-' + now.toString(36);
  while (s.favFolders.some((f) => f.id === id)) id += 'x';
  return id;
}
export function createFolder(s: FavSlice, name: string, now = Date.now()): { slice: FavSlice; id: string; error: NameCheck } {
  const error = checkName(s, name);
  if (error) return { slice: s, id: '', error };
  const id = newFolderId(s, now);
  const out = clone(s);
  out.favFolders.push({ id, name: name.normalize('NFC').trim(), keys: [] });
  return { slice: out, id, error: '' };
}
export function renameFolder(s: FavSlice, id: string, name: string): { slice: FavSlice; error: NameCheck } {
  const error = checkName(s, name, id);
  if (error) return { slice: s, error };
  const out = clone(s);
  out.favFolders = out.favFolders.map((f) => (f.id === id ? { ...f, name: name.normalize('NFC').trim() } : f));
  return { slice: out, error: '' };
}
// The folder name typed in the save sheet, kept when the sheet closes without Create being pressed, so nothing typed is
// lost: a new name makes the folder with the item in it; the name of a folder already there puts the item in that one.
// An empty box changes nothing; a name that cannot be used (too long, too many folders) comes back as its error.
export function keepTypedFolder(s: FavSlice, item: { key: string } & Meta, name: string, now = Date.now()): { slice: FavSlice; error: NameCheck } {
  const n = name.normalize('NFC').trim();
  if (!n) return { slice: s, error: '' };
  const c = createFolder(s, n, now);
  if (!c.error) return { slice: addToFavourites(c.slice, item, [...foldersOf(c.slice, item.key), c.id]), error: '' };
  if (c.error === 'same') {
    const f = s.favFolders.find((x) => x.name.toLowerCase() === n.toLowerCase());
    if (f) return { slice: addToFavourites(s, item, [...new Set([...foldersOf(s, item.key), f.id])]), error: '' };
  }
  return { slice: s, error: c.error };
}
// Deleting a folder never deletes what is in it: the items stay saved, under "Not in a folder" (or in other folders).
export function deleteFolder(s: FavSlice, id: string): FavSlice {
  const out = clone(s);
  out.favFolders = out.favFolders.filter((f) => f.id !== id);
  return out;
}

// ---------- showing ----------
export type Sort = 'recent' | 'oldest' | 'name' | 'kind';
export const SORTS: Sort[] = ['recent', 'oldest', 'name', 'kind'];
// `title` turns a key into what the person sees (the screen knows the live titles of stories, names and so on).
export function toItems(s: FavSlice, title: (key: string) => string | null): FavItem[] {
  return s.favorites.map((key) => {
    const meta = s.favMeta[key];
    return { key, kind: kindOf(key), title: title(key) || stationName(meta?.title || '') || key, sub: plainName(meta?.sub) || undefined };
  });
}
export function sortItems(items: FavItem[], sort: Sort): FavItem[] {
  const list = [...items];
  if (sort === 'recent') return list.reverse();
  if (sort === 'name') return list.sort((a, b) => a.title.localeCompare(b.title));
  if (sort === 'kind') return list.sort((a, b) => KINDS.indexOf(a.kind) - KINDS.indexOf(b.kind) || a.title.localeCompare(b.title));
  return list;
}
export function searchItems(items: FavItem[], q: string): FavItem[] {
  const n = q.normalize('NFC').trim().toLowerCase();
  return n ? items.filter((i) => (i.title + ' ' + (i.sub ?? '')).toLowerCase().includes(n)) : items;
}
export const itemsIn = (s: FavSlice, items: FavItem[], folderId: string | null): FavItem[] => {
  if (folderId === null) { const filed = new Set(s.favFolders.flatMap((f) => f.keys)); return items.filter((i) => !filed.has(i.key)); }
  const keys = new Set(s.favFolders.find((f) => f.id === folderId)?.keys ?? []);
  return items.filter((i) => keys.has(i.key));
};

// ---------- export / import (a plain file the person keeps; nothing leaves the phone by itself) ----------
const FORMAT = 'sangat-saathi-favourites';
export function exportFavourites(s: FavSlice, title: (key: string) => string | null = () => null): string {
  const items = toItems(s, title).map((i) => ({ key: i.key, title: i.title, ...(i.sub ? { sub: i.sub } : {}), ...(s.favMeta[i.key]?.play ? { play: s.favMeta[i.key].play } : {}) }));
  return JSON.stringify({ format: FORMAT, version: 1, folders: s.favFolders, items }, null, 2);
}
export type ImportResult = { slice: FavSlice; added: number; folders: number; error: '' | 'big' | 'bad' };
// Adds to what is there; nothing is removed or renamed. A folder with a name already here is joined, not copied.
export function importFavourites(s: FavSlice, text: string): ImportResult {
  const fail = (error: 'big' | 'bad'): ImportResult => ({ slice: s, added: 0, folders: 0, error });
  if (typeof text !== 'string' || text.length > LIMITS.file) return fail('big');
  let raw: any;
  try { raw = JSON.parse(text); } catch { return fail('bad'); }
  if (!raw || raw.format !== FORMAT || !Array.isArray(raw.items)) return fail('bad');
  let out = clone(s), added = 0, folders = 0;
  const meta = cleanMeta(Object.fromEntries(raw.items.filter((i: any) => i && isKey(i.key)).map((i: any) => [i.key, { title: i.title, sub: i.sub, play: i.play }])));
  for (const i of raw.items) {
    if (!i || !isKey(i.key) || out.favorites.includes(i.key)) continue;
    const next = addToFavourites(out, { ...(meta[i.key] ?? { title: i.key }), key: i.key });
    if (next !== out) { out = next; added++; }
  }
  for (const f of cleanFolders(raw.folders)) {
    let mine = out.favFolders.find((x) => x.name.toLowerCase() === f.name.toLowerCase());
    if (!mine) {
      if (out.favFolders.length >= LIMITS.folders) continue;
      mine = { id: newFolderId(out), name: f.name, keys: [] };
      out.favFolders.push(mine); folders++;
    }
    for (const k of f.keys) if (out.favorites.includes(k) && !mine.keys.includes(k) && mine.keys.length < LIMITS.keysPerFolder) mine.keys.push(k);
  }
  return { slice: out, added, folders, error: '' };
}

// ---------- undo (a delete is shown with Undo for a few seconds) ----------
// Puts a deleted folder back where it was, holding only what is still saved. Never changes other folders.
export function restoreFolder(s: FavSlice, folder: Folder, index: number): FavSlice {
  if (s.favFolders.some((f) => f.id === folder.id)) return s;
  const out = clone(s);
  const have = new Set(out.favorites);
  const name = out.favFolders.some((f) => f.name.toLowerCase() === folder.name.toLowerCase()) ? folder.name + ' 2' : folder.name;
  out.favFolders.splice(Math.min(Math.max(0, index), out.favFolders.length), 0, { id: folder.id, name: [...name].slice(0, LIMITS.name).join(''), keys: folder.keys.filter((k) => have.has(k)) });
  return out;
}
// Puts a removed item back in the list, its title and the folders it was in (those that still exist).
export function restoreItem(s: FavSlice, item: { key: string; meta?: Meta; folderIds: string[] }): FavSlice {
  if (s.favorites.includes(item.key)) return s;
  return addToFavourites(s, { ...(item.meta ?? { title: '' }), key: item.key }, item.folderIds.filter((id) => s.favFolders.some((f) => f.id === id)));
}
export const foldersOf = (s: FavSlice, key: string): string[] => s.favFolders.filter((f) => f.keys.includes(key)).map((f) => f.id);

// The plain Saved list (app/favorites.tsx, feat_fav_folders off): a row with nothing to open (a recording the owner
// removed, a kind this version does not know) offers Remove beside it, or it would stay in the list with no button.
export const offersRemove = (item: { open?: unknown; removable?: boolean }): boolean => !!item.removable || !item.open;

// Where a saved key opens, for the kinds that have no reader of their own. null = the screen knows (or nothing to open).
export function routeFor(key: string): { pathname: string; params?: Record<string, string> } | null {
  const v = key.slice(key.indexOf(':') + 1);
  switch (kindOf(key)) {
    case 'shabad': return /^\d{1,6}$/.test(v) ? { pathname: '/pothi/shabad', params: { id: v } } : null;
    case 'rakhya': return /^[a-z]\d{1,4}$/.test(v) ? { pathname: '/rakhya/shabad', params: { id: v } } : null;
    case 'news': return v ? { pathname: '/news-item', params: { id: v } } : null;
    // The recording itself, in its album (app/library/album.tsx asks which). One of our own ("local:") has no page there: Paath.
    case 'track': return !v || v.startsWith('local:') ? { pathname: v ? '/paath' : '/library' } : { pathname: '/library/album', params: { track: v } };
    case 'radio': return { pathname: '/radio' };
    case 'video': return { pathname: '/videos' };
    case 'lesson': return /^\d{1,4}$/.test(v) ? { pathname: '/learn/step', params: { n: v } } : { pathname: '/learn' };
    case 'pothi': case 'gutka': return { pathname: '/pothi' };
    default: return null;
  }
}
