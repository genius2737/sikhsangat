// Says which theme the web page is in, so a browser's forced dark mode leaves it alone. Without this a light page was
// repainted dark brown, with white words on marigold buttons (job 217). Phones need nothing: the app paints itself.
import { useEffect } from 'react';
import { Platform } from 'react-native';
import { useDark } from './store';

export function useColourScheme() {
  const dark = useDark();
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    document.documentElement.style.colorScheme = dark ? 'dark' : 'only light';
  }, [dark]);
}
