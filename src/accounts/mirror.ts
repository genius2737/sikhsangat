// Saved items and Simran in the account (feat_sync_saved_simran): the pure parts, tested with Node
// (src/accounts/mirror.test.mjs). No React, no storage.
// Both live in the app's main store ('sangat-saathi:v1'), which also holds settings, reading positions and more, and is
// never synced. While the switch is on, the phone keeps a copy of only these parts under their own keys (SECTIONS.saved
// and SECTIONS.simran in backend/progress.js), and Save my progress online syncs those copies like any other section.
import { clean, merge, SECTIONS, simranTotals } from '../../backend/progress.js';
import { cleanFav, SEED_FOLDERS, type FavSlice } from '../favourites/logic.ts';
import { cleanDays } from '../simran/logic.ts';

export const SAVED_KEY: string = SECTIONS.saved;
export const SIMRAN_KEY: string = SECTIONS.simran;

export type SyncSlice = FavSlice & { simran: Record<string, number>; simranOthers: Record<string, number> };
export type SavedCopy = { favorites: string[]; folders: { id: string; name: string; keys: string[] }[]; meta: Record<string, { title: string; sub?: string }> };
export type DeviceCounts = { at: number; days: Record<string, number> };
// `device`: this phone's id in `devices` (made once, kept with the copy).
// Goals stay on each phone (a goal for a day is that phone's own choice), so they are not in the copy.
export type SimranCopy = { device: string; devices: Record<string, DeviceCounts> };

// ---------- Saved items ----------
export const savedCopy = (s: SyncSlice): SavedCopy => ({ favorites: s.favorites, folders: s.favFolders, meta: s.favMeta });
// Nothing saved and only the two empty example folders: nothing to keep. An empty copy is not written until the phone
// has had one, so a phone with nothing saved is not asked to "add its progress" when it signs in.
export const savedEmpty = (c: SavedCopy) =>
  !c.favorites.length && c.folders.length === SEED_FOLDERS.length && c.folders.every((f, i) => f.id === SEED_FOLDERS[i].id && f.name === SEED_FOLDERS[i].name && !f.keys.length);
// The merged copy from the account, put into the app's state. What changed on this phone after the copy was last written
// (`written`) is merged in again (three-way, as on the server), so an item saved while the answer was on its way stays.
export function applySaved(state: SyncSlice, merged: unknown, written: SavedCopy | null): FavSlice {
  const m = merge({ saved: merged }, { saved: savedCopy(state) }, written ? { saved: written } : {}).saved as SavedCopy | undefined;
  if (!m) return { favorites: state.favorites, favFolders: state.favFolders, favMeta: state.favMeta, favSeeded: state.favSeeded };
  return cleanFav({ favorites: m.favorites, favFolders: m.folders, favMeta: m.meta, favSeeded: true });
}

// ---------- Simran ----------
// The app keeps one count per day (`simran`, what the screens show) and the part of it made on other phones
// (`simranOthers`), both changed together, so this phone's own count is always simran - simranOthers.
export function ownDays(s: Pick<SyncSlice, 'simran' | 'simranOthers'>): Record<string, number> {
  const out: Record<string, number> = {};
  for (const d of new Set([...Object.keys(s.simran), ...Object.keys(s.simranOthers)])) {
    const n = (s.simran[d] ?? 0) - (s.simranOthers[d] ?? 0);
    if (n !== 0) out[d] = n;
  }
  return out;
}
const sameDays = (a: Record<string, number>, b: Record<string, number>) => {
  const ka = Object.keys(a);
  return ka.length === Object.keys(b).length && ka.every((k) => a[k] === b[k]);
};
// The copy to write for the current state. `prev`: the copy written before (null: none yet). This phone's entry gets a
// newer `at` only when its counts changed. Returns null when there is nothing to write (no copy yet and nothing counted).
export function simranCopyFor(s: SyncSlice, prev: SimranCopy | null, newId: () => string, now = Date.now()): SimranCopy | null {
  const own = ownDays(s);
  if (!prev && !Object.keys(own).length) return null;
  const device = prev?.device || newId();
  const before = prev?.devices[device];
  const at = before && sameDays(before.days, own) ? before.at : Math.max(now, (before?.at ?? 0) + 1);
  return { device, devices: { ...(prev?.devices ?? {}), [device]: { at, days: own } } };
}
// The merged copy from the account, put into the app's state: this phone's own counts as they are now (taps made while
// the answer was on its way included), plus the other phones' counts from the account. Never below 0 for a day.
export function applySimran(state: SyncSlice, merged: unknown, device: string): Pick<SyncSlice, 'simran' | 'simranOthers'> {
  const m = clean({ simran: merged }).simran as { devices: Record<string, DeviceCounts> } | undefined;
  if (!m || !device) return { simran: state.simran, simranOthers: state.simranOthers };
  const others = simranTotalsRaw(Object.fromEntries(Object.entries(m.devices).filter(([id]) => id !== device)));
  const own = ownDays(state);
  const simran: Record<string, number> = {};
  for (const d of new Set([...Object.keys(own), ...Object.keys(others), ...Object.keys(state.simran)])) simran[d] = Math.max(0, (own[d] ?? 0) + (others[d] ?? 0));
  // Where the sum went below 0, this phone's own count is taken as what makes it 0, so what is shown stays the truth.
  return { simran: cleanDays(simran), simranOthers: cleanDays(others, () => true) };
}
// This phone no longer belongs to the account (signed out, deleted, or now syncing with another account): the counts
// from the account's other phones come off, and only this phone's own counts stay, in the app and in the copy.
export function leaveAccount(state: SyncSlice, prev: SimranCopy | null): { slice: Pick<SyncSlice, 'simran' | 'simranOthers'>; copy: SimranCopy | null } {
  const own = ownDays(state);
  const simran: Record<string, number> = {};
  for (const d of Object.keys(own)) if (own[d] > 0) simran[d] = own[d];
  const slice = { simran, simranOthers: {} };
  if (!prev) return { slice, copy: null };
  const mine = prev.devices[prev.device];
  return { slice, copy: { device: prev.device, devices: mine ? { [prev.device]: mine } : {} } };
}
// Sums per day over the given phones, keeping zero and below (simranTotals leaves those out, for showing).
function simranTotalsRaw(devices: Record<string, DeviceCounts>): Record<string, number> {
  const out: Record<string, number> = {};
  for (const x of Object.values(devices)) for (const [d, n] of Object.entries(x.days)) out[d] = (out[d] ?? 0) + n;
  return out;
}
export { simranTotals };

export function parseCopy(raw: string | null | undefined): any {
  if (!raw) return null;
  try { const p = JSON.parse(raw); return p && typeof p === 'object' && !Array.isArray(p) ? p : null; } catch { return null; }
}
// A copy read back from storage (the sync may have added a version field beside it).
export function readSimranCopy(v: any): SimranCopy | null {
  if (!v || typeof v.device !== 'string' || !/^[A-Za-z0-9_-]{8,40}$/.test(v.device)) return null;
  const c = clean({ simran: v }).simran as { devices: Record<string, DeviceCounts> } | undefined;
  return { device: v.device, devices: c?.devices ?? {} };
}
export function readSavedCopy(v: any): SavedCopy | null {
  if (!v) return null;
  const c = clean({ saved: v }).saved as SavedCopy | undefined;
  return c ?? null;
}
