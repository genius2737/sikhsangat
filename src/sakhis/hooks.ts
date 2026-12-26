import { useCallback, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useContent } from '@/content';
import { useChromeLang } from '@/chrome/useChrome';
import { FLAG, sakhiIn } from '@/review/logic';
import { DEFAULT_TEXT_SIZE, TEXT_SIZES, toSakhis, type Sakhi } from './logic';

// Stories from the admin-managed content (or the bundled seed), cleaned once per content change.
export function useSakhis() {
  const { content } = useContent();
  return useMemo(() => toSakhis(content.sakhis), [content.sakhis]);
}

// A story's name and summary in the app language, for a link to it: Punjabi and Hindi only where the server sends them
// (feat_sakhis_more), as on the Sakhis pages; else the English.
export function useSakhiIn() {
  const { on } = useContent();
  const lang = useChromeLang();
  const more = on(FLAG.sakhisMore);
  return useCallback((s: Sakhi) => sakhiIn({ ...s, ...s.extra }, more ? lang : 'en'), [more, lang]);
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
