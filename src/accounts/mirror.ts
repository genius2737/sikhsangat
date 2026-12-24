// Saved items and Simran in the account (feat_sync_saved_simran): the pure parts, tested with Node
// (src/accounts/mirror.test.mjs). No React, no storage.
// Both live in the app's main store ('sangat-saathi:v1'), which also holds settings, reading positions and more, and is
// never synced. While the switch is on, the phone keeps a copy of only these parts under their own keys (SECTIONS.saved
// and SECTIONS.simran in backend/progress.js), and Save my progress online syncs those copies like any other section.
import { clean, clearedOf, isSeedOnly, merge, SECTIONS, simranCounts, simranTotals, type DeviceCounts } from '../../backend/progress.js';
import { cleanFav, type FavSlice } from '../favourites/logic.ts';
import { cleanDays } from '../simran/logic.ts';

export const SAVED_KEY: string = SECTIONS.saved;
export const SIMRAN_KEY: string = SECTIONS.simran;

export type SyncSlice = FavSlice & { simran: Record<string, number>; simranOthers: Record<string, number> };
export type SavedCopy = { favorites: string[]; folders: { id: string; name: string; keys: string[] }[]; meta: Record<string, { title: string; sub?: string }> };
// `device`: this phone's id in `devices` (made once, kept with the copy).

// ---------- Saved items ----------
export const savedCopy = (s: SyncSlice): SavedCopy => ({ favorites: s.favorites, folders: s.favFolders, meta: s.favMeta });
// Nothing saved and only the two empty example folders: nothing to keep. An empty copy is not written until the phone
// has had one, so a phone with nothing saved is not asked to "add its progress" when it signs in.
export const savedEmpty = (c: SavedCopy) => isSeedOnly(c);
// The merged copy from the account, put into the app's state. What changed on this phone after the copy was last written
// (`written`) is merged in again (three-way, as on the server), so an item saved while the answer was on its way stays.
export function applySaved(state: SyncSlice, merged: unknown, written: SavedCopy | null): FavSlice {
  const m = merge({ saved: merged }, { saved: savedCopy(state) }, written ? { saved: written } : {}).saved as SavedCopy | undefined;
  if (!m) return { favorites: state.favorites, favFolders: state.favFolders, favMeta: state.favMeta, favSeeded: state.favSeeded };
  return cleanFav({ favorites: m.favorites, favFolders: m.folders, favMeta: m.meta, favSeeded: true });
}

// ---------- Simran ----------
// The app keeps one count per day (`simran`, what the screens show) and the part of it that counts from other phones
// (`simranOthers`), changed together, so this phone's part is always simran - simranOthers. The copy keeps this phone's
// taps as a total per day (`days`, never going down except by undo) and what it cleared with Reset today (`clear`); see
// backend/progress.js. `handled`: the Reset today presses (state.simranResets) already written into `clear`. On this
// phone only, never sent.
export type SimranCopy = { device: string; devices: Record<string, DeviceCounts>; handled: Record<string, number> };
type SimranState = Pick<SyncSlice, 'simran' | 'simranOthers'> & { simranResets?: Record<string, number> };

const ownEff = (s: SimranState, d: string) => Math.max(0, (s.simran[d] ?? 0) - (s.simranOthers[d] ?? 0));
const pendingReset = (s: SimranState, handled: Record<string, number>, d: string) => (s.simranResets?.[d] ?? 0) > (handled[d] ?? 0);
const dayKeys = (...maps: Record<string, unknown>[]) => [...new Set(maps.flatMap((m) => Object.keys(m)))];
const sameJson = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

// The copy to write for the current state. prev: the copy written before (null: none yet). This phone's entry gets a
// newer `at` only when it changed. Returns null when there is no copy yet and nothing has been counted.
export function simranCopyFor(s: SimranState, prev: SimranCopy | null, newId: () => string, now = Date.now()): SimranCopy | null {
  if (!prev && !Object.values(s.simran).some((n) => n > 0)) return null;
  const device = prev?.device || newId();
  const devices = prev?.devices ?? {};
  const handled = { ...(prev?.handled ?? s.simranResets ?? {}) }; // a first copy: earlier resets are not news
  const mine: DeviceCounts = devices[device] ?? { at: 0, days: {}, clear: {} };
  const clear: Record<string, Record<string, number>> = JSON.parse(JSON.stringify(mine.clear));
  const days: Record<string, number> = {};
  const resets = s.simranResets ?? {};
  for (const d of dayKeys(s.simran, s.simranOthers, mine.days, mine.clear, resets)) {
    if (pendingReset(s, handled, d)) {
      // Reset today: every phone's taps known here for that day are cleared, this phone's own included.
      const c = { ...(clear[d] ?? {}) };
      for (const [id, x] of Object.entries(devices)) {
        const n = id === device ? (mine.days[d] ?? 0) : (x.days[d] ?? 0);
        if (n > (c[id] ?? 0)) c[id] = n;
      }
      if (Object.keys(c).length) clear[d] = c;
      handled[d] = resets[d];
    }
    const withMine = { ...devices, [device]: { ...mine, clear } };
    const raw = ownEff(s, d) + clearedOf(withMine, d, device);
    if (raw > 0) days[d] = raw;
  }
  const changed = !sameJson(days, mine.days) || !sameJson(clear, mine.clear);
  const at = changed ? Math.max(now, mine.at + 1) : mine.at;
  return { device, devices: { ...devices, [device]: { at, days, clear } }, handled };
}

// The merged copy from the account, put into the app's state: this phone's taps as they are now (taps made while the
// answer was on its way included) less what any phone cleared, plus the other phones' counts. prev: the copy written
// before the sync (what the state's counts were worked out against). A day with a Reset today not yet written into
// the copy is left as it is until the next sync.
export function applySimran(state: SimranState, merged: unknown, prev: SimranCopy): Pick<SyncSlice, 'simran' | 'simranOthers'> {
  const m = (clean({ simran: merged }).simran as { devices: Record<string, DeviceCounts> } | undefined)?.devices;
  if (!m || !prev.device) return { simran: state.simran, simranOthers: state.simranOthers };
  const me = prev.device;
  const counts = simranCounts(m);
  const others: Record<string, number> = {};
  for (const [id, days] of Object.entries(counts)) if (id !== me) for (const [d, n] of Object.entries(days)) others[d] = (others[d] ?? 0) + n;
  const simran: Record<string, number> = {}, simranOthers: Record<string, number> = {};
  for (const d of dayKeys(state.simran, state.simranOthers, others, m[me]?.days ?? {})) {
    if (pendingReset(state, prev.handled, d)) {
      if (state.simran[d] !== undefined) simran[d] = state.simran[d];
      if (state.simranOthers[d] !== undefined) simranOthers[d] = state.simranOthers[d];
      continue;
    }
    const raw = ownEff(state, d) + clearedOf(prev.devices, d, me);
    const mine = raw - clearedOf(m, d, me);
    const total = Math.max(0, mine) + (others[d] ?? 0);
    if (total > 0) simran[d] = total;
    if (others[d]) simranOthers[d] = others[d];
  }
  return { simran: cleanDays(simran), simranOthers: cleanDays(simranOthers) };
}

// This phone no longer belongs to the account (signed out, deleted, or now syncing with another account): the counts
// from the account's other phones come off, and this phone's own taps stay (less what it cleared itself), in the app
// and in the copy. This phone's entry is kept as it is, so signing in to the same account again goes on from it.
export function leaveAccount(state: SimranState, prev: SimranCopy | null): { slice: Pick<SyncSlice, 'simran' | 'simranOthers'>; copy: SimranCopy | null } {
  if (!prev) {
    const simran: Record<string, number> = {};
    for (const d of Object.keys(state.simran)) { const n = ownEff(state, d); if (n > 0) simran[d] = n; }
    return { slice: { simran, simranOthers: {} }, copy: null };
  }
  const me = prev.device, mine = prev.devices[me];
  // What other phones cleared of this phone's taps is kept in this phone's own entry, so its count does not jump back
  // and its taps stay the same totals (nothing after a reset is lost when it signs in again).
  let alone: Record<string, DeviceCounts> = {};
  if (mine) {
    const clear: Record<string, Record<string, number>> = JSON.parse(JSON.stringify(mine.clear));
    for (const d of dayKeys(mine.days, ...Object.values(prev.devices).map((x) => x.clear))) {
      const c = clearedOf(prev.devices, d, me);
      if (c > (clear[d]?.[me] ?? 0)) clear[d] = { ...(clear[d] ?? {}), [me]: c };
    }
    alone = { [me]: sameJson(clear, mine.clear) ? mine : { ...mine, clear, at: Math.max(Date.now(), mine.at + 1) } };
  }
  const simran: Record<string, number> = {};
  for (const d of dayKeys(state.simran, state.simranOthers)) {
    const raw = ownEff(state, d) + clearedOf(prev.devices, d, me);
    const n = raw - clearedOf(alone, d, me);
    if (n > 0) simran[d] = n;
  }
  return { slice: { simran, simranOthers: {} }, copy: { device: me, devices: alone, handled: prev.handled } };
}

// The copy's phone id was made on another installation (a phone restored from a backup of this one, or the same phone
// after its cache was cleared): this installation gets a new id, and every count already shown is from "other phones"
// (the old id stays in the account with its taps). So the same taps are never sent under one id from two phones.
export function newInstallation(state: SimranState, prev: SimranCopy, newId: () => string): { slice: Pick<SyncSlice, 'simranOthers'>; copy: SimranCopy } {
  // Taps made since the copy was last written are this installation's own, so they stay its own.
  const others: Record<string, number> = {};
  for (const [d, n] of Object.entries(state.simran)) {
    const written = Math.max(0, (prev.devices[prev.device]?.days[d] ?? 0) - clearedOf(prev.devices, d, prev.device));
    const unwritten = Math.max(0, ownEff(state, d) - written);
    if (n - unwritten > 0) others[d] = n - unwritten;
  }
  return { slice: { simranOthers: others }, copy: { device: newId(), devices: prev.devices, handled: prev.handled } };
}

export function parseCopy(raw: string | null | undefined): any {
  if (!raw) return null;
  try { const p = JSON.parse(raw); return p && typeof p === 'object' && !Array.isArray(p) ? p : null; } catch { return null; }
}
// A copy read back from storage (the sync may have added a version field beside it).
export function readSimranCopy(v: any): SimranCopy | null {
  if (!v || typeof v.device !== 'string' || !/^[A-Za-z0-9_-]{8,40}$/.test(v.device)) return null;
  const c = clean({ simran: v }).simran as { devices: Record<string, DeviceCounts> } | undefined;
  return { device: v.device, devices: c?.devices ?? {}, handled: cleanDays(v.handled, (n) => n > 0) };
}
export function readSavedCopy(v: any): SavedCopy | null {
  if (!v) return null;
  const c = clean({ saved: v }).saved as SavedCopy | undefined;
  return c ?? null;
}
// The parts of the app's data that these copies hold, for when the app's own copy was found damaged and there is no good one
// (src/storeSaved.ts): without them an empty Saved would go to the account as if everything had been removed.
export function fromCopies(savedRaw: string | null | undefined, simranRaw: string | null | undefined): Partial<SyncSlice> {
  const sv = readSavedCopy(parseCopy(savedRaw)), sim = readSimranCopy(parseCopy(simranRaw));
  const others: Record<string, number> = {};
  if (sim) for (const [id, days] of Object.entries(simranCounts(sim.devices) as Record<string, Record<string, number>>)) if (id !== sim.device) for (const [d, n] of Object.entries(days)) others[d] = (others[d] ?? 0) + n;
  return {
    ...(sv ? cleanFav({ favorites: sv.favorites, favFolders: sv.folders, favMeta: sv.meta, favSeeded: true }) : {}),
    ...(sim ? { simran: simranTotals({ devices: sim.devices }) as Record<string, number>, simranOthers: others } : {}),
  };
}
export { simranTotals };
export type { DeviceCounts };
