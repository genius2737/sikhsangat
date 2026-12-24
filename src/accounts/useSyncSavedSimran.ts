// Saved items and Simran in the account (feat_sync_saved_simran): keeps the copies that Save my progress online syncs
// (src/accounts/mirror.ts) up to date with the app's state, and puts what comes back from the account into the state.
// Mounted once, in app/_layout.tsx. While the switch (or Save my progress online) is off, nothing here runs: no copy is
// written and nothing is read back (leaving an account still takes other phones' Simran counts off).
import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { File, Paths } from 'expo-file-system';
import { API_URL, useContent } from '@/content';
import { useApp } from '@/store';
import type { State } from '@/storeMigrate';
import { afterHold, beforeSync, onAccountChange, onSynced } from './registry';
import { applySaved, applySimran, leaveAccount, newInstallation, parseCopy, readSavedCopy, readSimranCopy, SAVED_KEY, savedCopy, savedEmpty, SIMRAN_KEY, simranCopyFor, type SavedCopy, type SimranCopy } from './mirror';

const newId = () => Array.from({ length: 16 }, () => 'abcdefghijkmnpqrstuvwxyz23456789'[Math.floor(Math.random() * 32)]).join('');

// The phone id is also written in the cache folder, which backups leave out: a copy restored onto another phone, or a
// cleared cache, shows as a new installation. Where the folder cannot be used (the website), nothing is checked.
const MARK = 'sangat-saathi-simran-phone.txt';
async function sameInstallation(device: string): Promise<boolean | null> {
  if (Platform.OS === 'web') return null;
  try { const f = new File(Paths.cache, MARK); return f.exists ? (await f.text()).trim() === device : false; } catch { return null; }
}
function markInstallation(device: string) {
  if (Platform.OS === 'web') return;
  try { const f = new File(Paths.cache, MARK); if (!f.exists) f.create(); f.write(device); } catch {}
}

export function useSyncSavedSimran() {
  const { on } = useContent();
  const { state, ready: loaded, whole, applySynced } = useApp();
  const ready = loaded && whole; // never from a state that may lack what is saved on this phone: the account would drop it
  const enabled = !!API_URL && on('accounts') && on('sync_saved_simran') && ready;
  // The latest state, also moved on at once when an answer is put in, so a copy written straight after holds it.
  const latest = useRef<State>(state);
  latest.current = state;
  const put = (fn: (s: State) => Partial<State>) => { latest.current = { ...latest.current, ...fn(latest.current) }; applySynced(fn as any); };
  // The copies as last written on this phone (null: none yet). Read from storage once.
  const written = useRef<{ saved: SavedCopy | null; simran: SimranCopy | null; loaded: Promise<void> | null }>({ saved: null, simran: null, loaded: null });
  // A failed read is tried again next time and nothing is written meanwhile: writing as if there were no copy would
  // give this phone a new id, and its counts would then be in the account twice.
  const load = () => (written.current.loaded ??= (async () => {
    const [[, a], [, b]] = await AsyncStorage.multiGet([SAVED_KEY, SIMRAN_KEY]);
    written.current.saved = readSavedCopy(parseCopy(a));
    let sim = readSimranCopy(parseCopy(b));
    if (sim && (await sameInstallation(sim.device)) === false) {
      const { slice, copy } = newInstallation(latest.current, sim, newId);
      put(() => slice);
      await AsyncStorage.setItem(SIMRAN_KEY, JSON.stringify(copy));
      sim = copy;
    }
    if (sim) markInstallation(sim.device);
    written.current.simran = sim;
  })().catch((e) => { written.current.loaded = null; throw e; }));

  // Write the copies now, from the latest state. Runs before every sync reads them, and a moment after each change;
  // never while a sync is putting its answer in. One at a time.
  const queue = useRef<Promise<void>>(Promise.resolve());
  const flush = useRef(() => (queue.current = queue.current.catch(() => {}).then(async () => {
    await afterHold();
    await load();
    const w = written.current, s = latest.current;
    const pairs: [string, string][] = [];
    const sv = savedCopy(s);
    const savedChanged = !w.saved || w.saved.favorites !== sv.favorites || w.saved.folders !== sv.folders || w.saved.meta !== sv.meta;
    if (savedChanged && (w.saved || !savedEmpty(sv))) { pairs.push([SAVED_KEY, JSON.stringify(sv)]); w.saved = sv; }
    const fresh = !w.simran;
    const sm = simranCopyFor(s, w.simran, newId);
    if (sm) { pairs.push([SIMRAN_KEY, JSON.stringify(sm)]); w.simran = sm; if (fresh) markInstallation(sm.device); }
    if (pairs.length) await AsyncStorage.multiSet(pairs);
  })));

  // Leaving an account works whether or not the switch is on now: counts from its other phones never stay behind.
  useEffect(() => {
    if (!ready) return;
    onAccountChange('saved-simran', async () => {
      await load();
      const prev = written.current.simran;
      const { copy } = leaveAccount(latest.current, prev);
      put((st) => leaveAccount(st, prev).slice);
      if (copy) { written.current.simran = copy; await AsyncStorage.setItem(SIMRAN_KEY, JSON.stringify(copy)); }
    });
    return () => onAccountChange('saved-simran', null);
  }, [ready, applySynced]);

  useEffect(() => {
    if (!enabled) return;
    beforeSync('saved-simran', flush.current);
    onSynced(SAVED_KEY, (raw) => {
      const before = written.current.saved, merged = parseCopy(raw);
      written.current.saved = readSavedCopy(merged) ?? before; // the copy on the phone is now the merged one
      put((s) => applySaved(s, merged, before));
    });
    onSynced(SIMRAN_KEY, (raw) => {
      const merged = parseCopy(raw);
      // A phone that has not counted yet has no id: it gets one now, so it can show the other phones' counts.
      // Earlier Reset today presses on this phone are not news to the account. A copy that failed to load keeps its id.
      const prev: SimranCopy = written.current.simran ?? readSimranCopy({ devices: {}, handled: latest.current.simranResets, device: merged?.device }) ?? { device: newId(), devices: {}, handled: { ...latest.current.simranResets } };
      const next = readSimranCopy({ ...merged, device: prev.device, handled: prev.handled });
      if (!next) return;
      written.current.simran = next;
      put((s) => applySimran(s, merged, prev));
      if (!merged?.device) { AsyncStorage.setItem(SIMRAN_KEY, JSON.stringify(next)).catch(() => {}); markInstallation(next.device); }
    });
    return () => {
      beforeSync('saved-simran', null);
      onSynced(SAVED_KEY, () => {});
      onSynced(SIMRAN_KEY, () => {});
    };
  }, [enabled, applySynced]);

  // Keep the copies current while the app is used (a short wait, so a run of Simran taps is one write).
  useEffect(() => {
    if (!enabled) return;
    const t = setTimeout(() => { flush.current().catch(() => {}); }, 500);
    return () => clearTimeout(t);
  }, [enabled, state.favorites, state.favFolders, state.favMeta, state.simran, state.simranOthers, state.simranResets]);
}
