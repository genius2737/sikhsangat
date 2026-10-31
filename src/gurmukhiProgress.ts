import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { onSynced } from '@/accounts/registry';

// Learn Gurmukhi progress lives in its own key, separate from the main store.
export const GURMUKHI_KEY = 'sangat-saathi:gurmukhi:v1';

export type GurmukhiProgress = { learned: string[]; best: number; rounds: number };
const EMPTY: GurmukhiProgress = { learned: [], best: 0, rounds: 0 };

function parse(raw: string | null): GurmukhiProgress {
  if (!raw) return EMPTY;
  try {
    const p = JSON.parse(raw);
    return {
      learned: Array.isArray(p?.learned) ? p.learned.filter((g: unknown) => typeof g === 'string') : [],
      best: typeof p?.best === 'number' ? p.best : 0,
      rounds: typeof p?.rounds === 'number' ? p.rounds : 0,
    };
  } catch {
    return EMPTY;
  }
}

export function useGurmukhiProgress() {
  const [progress, setProgress] = useState<GurmukhiProgress>(EMPTY);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(GURMUKHI_KEY)
      .catch(() => null)
      .then((raw) => {
        setProgress(parse(raw));
        setReady(true);
      });
    // Save my progress online wrote a merged copy (already in storage): show it.
    onSynced(GURMUKHI_KEY, (raw) => setProgress(parse(raw)));
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(GURMUKHI_KEY, JSON.stringify(progress)).catch(() => {});
  }, [progress, ready]);

  const toggleLearned = useCallback((glyph: string) => {
    setProgress((p) => ({
      ...p,
      learned: p.learned.includes(glyph) ? p.learned.filter((g) => g !== glyph) : [...p.learned, glyph],
    }));
  }, []);

  const recordScore = useCallback((score: number) => {
    setProgress((p) => ({ ...p, best: Math.max(p.best, score), rounds: p.rounds + 1 }));
  }, []);

  return { progress, ready, toggleLearned, recordScore };
}
