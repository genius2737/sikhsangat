import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { onSynced } from '@/accounts/registry';
import { LETTERS_KEY, LettersProgress, migrateLettersProgress, NO_LETTERS, OLD_LETTERS_KEY, parseLetters } from '@/learn/lettersMigrate';

// Alphabet and sounds progress lives in its own key (src/learn/lettersMigrate.ts), separate from the main store.
type GurmukhiProgress = LettersProgress;

export function useGurmukhiProgress() {
  const [progress, setProgress] = useState<GurmukhiProgress>(NO_LETTERS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // If the move fails (storage full, say) the old copy is still there to read.
    migrateLettersProgress(AsyncStorage)
      .catch(() => {})
      .then(async () => (await AsyncStorage.getItem(LETTERS_KEY)) ?? AsyncStorage.getItem(OLD_LETTERS_KEY))
      .catch(() => null)
      .then((raw) => {
        setProgress(parseLetters(raw));
        setReady(true);
      });
    // Save my progress online wrote a merged copy (already in storage): show it.
    onSynced(LETTERS_KEY, (raw) => setProgress(parseLetters(raw)));
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(LETTERS_KEY, JSON.stringify(progress)).catch(() => {});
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
