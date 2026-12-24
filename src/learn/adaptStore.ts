import { useCallback, useMemo, useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { onSynced } from '@/accounts/registry';
import { acceptOffer, afterRound, AdaptData, AdaptState, declineOffer, EMPTY_ADAPT, parseAdapt, recordQuestion, startTrack } from './adapt';
import { partnersOf, unitOfKey } from './coach';
import { useCoach } from './coachStore';
import { clusters } from './logic';
import { useLearnData } from './hooks';

// ---------- the adaptive games' scores: on this device only, shared by the games, the levels and the course ----------
export const ADAPT_KEY = 'sangat-saathi:learn:adapt:v1';
let state: AdaptState = EMPTY_ADAPT;
let loaded = false;
const listeners = new Set<() => void>();
let loading: Promise<void> | null = null;
function load() {
  loading ??= AsyncStorage.getItem(ADAPT_KEY).catch(() => null).then((raw) => { state = parseAdapt(raw); loaded = true; listeners.forEach((l) => l()); });
  return loading;
}
function set(next: AdaptState) {
  if (next === state) return;
  state = next; listeners.forEach((l) => l());
  AsyncStorage.setItem(ADAPT_KEY, JSON.stringify(next)).catch(() => {});
}
const subscribe = (l: () => void) => { listeners.add(l); load(); return () => { listeners.delete(l); }; };
// Save my progress online wrote a merged copy (already in storage): show it.
onSynced(ADAPT_KEY, (raw) => { state = parseAdapt(raw); loaded = true; listeners.forEach((l) => l()); });
// The latest saved state, for code that must not re-render when it changes (a round reads it once when it starts).
export const adaptNow = () => state;

export function useAdapt() {
  const s = useSyncExternalStore(subscribe, () => state);
  const ready = useSyncExternalStore(subscribe, () => loaded);
  const d = useLearnData();
  const coach = useCoach();
  const coachData = coach.data;
  // The coach's look-alike table, for look-alike wrong answers.
  const data: AdaptData = useMemo(() => ({
    letters: d.letters, vowels: d.vowels, words: d.words, sentences: d.sentences, base: d.base, clusters,
    partners: (unit: string) => partnersOf(unit, coachData),
  }), [d, coachData]);
  const missedByCoach = coach.state.miss;
  // An item the coach still has on its missed list is asked first and is not marked mastered yet.
  const missed = useCallback((key: string) => { const u = unitOfKey(key); return !!u && !!missedByCoach[u]; }, [missedByCoach]);
  const record = useCallback((trackId: string, answers: { key: string; correct: boolean }[], correct: boolean, quick: boolean, intro = 0) => {
    const r = recordQuestion(state, trackId, answers, correct, quick, missed, intro);
    set(r.state);
    return r.events;
  }, [missed]);
  const start = useCallback((trackId: string, intro: number) => set(startTrack(state, trackId, intro)), []);
  const accept = useCallback((trackId: string, pool: string[], intro: number) => { const r = acceptOffer(state, trackId, pool, intro); set(r.state); return r.added; }, []);
  const decline = useCallback((trackId: string, intro: number) => set(declineOffer(state, trackId, intro)), []);
  const roundDone = useCallback((trackId: string, pool: string[], intro: number, right: number, total: number) => { const r = afterRound(state, trackId, pool, intro, right, total); set(r.state); return r.added; }, []);
  const clear = useCallback(() => set(EMPTY_ADAPT), []);
  return { state: s, ready, data, missed, record, start, accept, decline, roundDone, clear };
}
