// The language a page can be drawn in now. `want` is the one chosen; its words are read in first (src/words/words.ts), and
// only then does the page turn, so nobody sees half a page of English. While they are on their way the language shown
// before stays; when they do not come (the website, no internet) a first page opens in English, and they are asked for
// again until they are here.
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import type { Lang } from '@/onboarding/logic';
import { hasWords, reachWords } from './words';

/** `lang`: null until the first page may be drawn. `late`: the words did not come yet and are asked for again. */
export function useShownLang(want: Lang, ready: boolean): { lang: Lang | null; late: boolean } {
  const [shown, setShown] = useState<Lang | null>(null);
  const [late, setLate] = useState(false);
  useEffect(() => {
    if (!ready) return;
    setLate(false);
    if (hasWords(want)) { setShown(want); return; }
    const words = reachWords(want, {
      show: () => { setLate(false); setShown(want); },
      without: () => { setShown((s) => s ?? 'en'); setLate(true); },
    });
    if (Platform.OS !== 'web' || typeof window === 'undefined') return words.stop;
    window.addEventListener('online', words.ask); // back on the internet: at once, not after the pause
    return () => { window.removeEventListener('online', words.ask); words.stop(); };
  }, [want, ready]);
  return { lang: ready && hasWords(want) ? want : shown, late };
}
