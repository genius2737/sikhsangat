import { useCallback, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useContent } from '@/content';
import { DEFAULT_TEXT_SIZE, TEXT_SIZES, toSakhis } from './logic';

// Stories from the admin-managed content (or the bundled seed), cleaned once per content change.
export function useSakhis() {
  const { content } = useContent();
  return useMemo(() => toSakhis(content.sakhis), [content.sakhis]);
}

// The story reading size is kept apart from the Gurbani font size in the app store.
const SIZE_KEY = 'sangat-saathi:sakhis:textSize';

export function useSakhiTextSize(): [number, (n: number) => void] {
  const [size, setSize] = useState(DEFAULT_TEXT_SIZE);
  useEffect(() => {
    AsyncStorage.getItem(SIZE_KEY)
      .then((v) => { const n = Number(v); if (TEXT_SIZES.includes(n)) setSize(n); })
      .catch(() => {});
  }, []);
  const set = useCallback((n: number) => {
    setSize(n);
    AsyncStorage.setItem(SIZE_KEY, String(n)).catch(() => {});
  }, []);
  return [size, set];
}
