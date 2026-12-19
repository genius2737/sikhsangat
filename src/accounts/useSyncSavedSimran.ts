// Saved items and Simran in the account (feat_sync_saved_simran): keeps the copies that Save my progress online syncs
// (src/accounts/mirror.ts) up to date with the app's state, and puts what comes back from the account into the state.
// Mounted once, in app/_layout.tsx. While the switch (or Save my progress online) is off, nothing here runs: no copy is
// written and nothing is read back.
import { useEffect, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL, useContent } from '@/content';
import { useApp } from '@/store';
import { beforeSync, onSynced } from './registry';
import { applySaved, applySimran, parseCopy, readSavedCopy, readSimranCopy, SAVED_KEY, savedCopy, savedEmpty, SIMRAN_KEY, simranCopyFor, type SavedCopy, type SimranCopy } from './mirror';

const newId = () => Array.from({ length: 16 }, () => 'abcdefghijkmnpqrstuvwxyz23456789'[Math.floor(Math.random() * 32)]).join('');

export function useSyncSavedSimran() {
  const { on } = useContent();
  const { state, ready, applySynced } = useApp();
  const enabled = !!API_URL && on('accounts') && on('sync_saved_simran') && ready;
  const latest = useRef(state);
  latest.current = state;
  // The copies as last written on this phone (null: none yet). Read from storage once.
  const written = useRef<{ saved: SavedCopy | null; simran: SimranCopy | null; loaded: Promise<void> | null }>({ saved: null, simran: null, loaded: null });
  const load = () => (written.current.loaded ??= AsyncStorage.multiGet([SAVED_KEY, SIMRAN_KEY]).then(([[, a], [, b]]) => {
    written.current.saved = readSavedCopy(parseCopy(a));
    written.current.simran = readSimranCopy(parseCopy(b));
  }).catch(() => {}));

  // Write the copies now, from the latest state. Runs before every sync reads them, and a moment after each change.
  const flush = useRef(async () => {
    await load();
    const w = written.current, s = latest.current;
    const pairs: [string, string][] = [];
    const sv = savedCopy(s);
    if (w.saved || !savedEmpty(sv)) { pairs.push([SAVED_KEY, JSON.stringify(sv)]); w.saved = sv; }
    const sm = simranCopyFor(s, w.simran, newId);
    if (sm) { pairs.push([SIMRAN_KEY, JSON.stringify(sm)]); w.simran = sm; }
    if (pairs.length) await AsyncStorage.multiSet(pairs);
  });

  useEffect(() => {
    if (!enabled) return;
    beforeSync('saved-simran', flush.current);
    onSynced(SAVED_KEY, (raw) => {
      const before = written.current.saved, merged = parseCopy(raw);
      written.current.saved = readSavedCopy(merged) ?? before; // the copy on the phone is now the merged one
      applySynced((s) => applySaved(s, merged, before));
    });
    onSynced(SIMRAN_KEY, (raw) => {
      const merged = parseCopy(raw), copy = readSimranCopy(merged);
      if (!copy) return;
      written.current.simran = copy;
      applySynced((s) => applySimran(s, merged, copy.device));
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
  }, [enabled, state.favorites, state.favFolders, state.favMeta, state.simran, state.simranGoals, state.simranOthers]);
}
