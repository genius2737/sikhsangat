// Falling notes (feat_harm_game): the best scores, kept on this phone only (AsyncStorage, no network), so the game
// works offline and nothing about a learner leaves the phone.
import { useCallback, useSyncExternalStore } from 'react';
import { dayKey } from '@/learn/logic';
import { EMPTY_GAME, parseGame, recordGame, type GameState, type Speed, type Summary } from './game';
import { makeStore } from './hooks';

export const GAME_KEY = 'sangat-saathi:harmonium:game:v1';
const store = makeStore<GameState>(GAME_KEY, EMPTY_GAME, parseGame);

export function useGameBest() {
  const state = useSyncExternalStore(store.subscribe, store.get);
  const ready = useSyncExternalStore(store.subscribe, store.ready);
  // Saves a finished run and says whether it is a new best (and what the best was before).
  const save = useCallback((pieceId: string, speed: Speed, sum: Summary) => {
    const out = recordGame(store.get(), pieceId, speed, sum, dayKey());
    store.set(out.state);
    return { newBest: out.newBest, previous: out.previous };
  }, []);
  const clear = useCallback(() => store.set(EMPTY_GAME), []);
  return { state, ready, save, clear };
}
