// Where the mini player sits, and how much room it takes. No '@/ui' import here, so src/ui.tsx (Screen)
// can use useMiniPlayerSpace() without an import cycle.
import { useCallback, useSyncExternalStore } from 'react';
import { useFocusEffect, useSegments } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useListen } from './PlayerProvider';
import { useDisplay } from '@/display/context';
import { linesIdOf } from '@/library/kirtansync';
import { miniPlayerBottom } from '@/layout';

export const MINI_PLAYER_HEIGHT = 64;
export const MINI_PLAYER_GAP = 8;

// A screen with its own controls for the loaded item (the Bani reader's audio bar) registers its key, and the
// floating player stays out of its way while that screen is in front and that item is loaded.
let inlineKey: string | null = null;
const inlineSubs = new Set<() => void>();
const setInline = (k: string | null) => { inlineKey = k; inlineSubs.forEach((l) => l()); };
const subscribeInline = (l: () => void) => { inlineSubs.add(l); return () => { inlineSubs.delete(l); }; };
export function useInlinePlayer(key: string | null) {
  useFocusEffect(useCallback(() => {
    if (!key) return;
    setInline(key);
    return () => { if (inlineKey === key) setInline(null); };
  }, [key]));
}

export function useMiniPlayerPlacement() {
  const { item } = useListen();
  const inline = useSyncExternalStore(subscribeInline, () => inlineKey, () => inlineKey);
  const segments = useSegments() as string[];
  const insets = useSafeAreaInsets();
  const side = !!useDisplay().side; // the side menu (feat_desktop_menu) hides the tab bar
  const inTabs = segments[0] === '(tabs)';
  // Hidden where the player card is shown: its own page, the Listen tab, and the karaoke screens.
  // Also on the harmonium's playing screens, where the keyboard sits along the bottom edge (they pause Listen anyway).
  const harmoniumKeys = segments[0] === 'harmonium' && (segments[1] === 'play' || segments[1] === 'instrument');
  // The Vyakhya screens show the full player for a katha recording, so the small player stays away there.
  const visible = !!item && !(inTabs && segments[1] === 'listen') && segments[0] !== 'player' && segments[0] !== 'kirtan-karaoke' && !(segments[0] === 'library' && segments[1] === 'karaoke' && !!linesIdOf(item)) && !(segments[0] === 'vyakhya' && item.kind === 'vyakhya') && !(segments[0] === 'sehaj-paath' && item.kind === 'sehaj') && !(segments[0] === 'amritvela' && item.kind === 'amritvela') && item.key !== inline && !harmoniumKeys
    // The Radio screen shows the full player for a station it started.
    && !(segments[0] === 'radio' && !!item.report);
  return { visible, bottom: miniPlayerBottom({ inTabs, side, bottomInset: insets.bottom, gap: MINI_PLAYER_GAP }) };
}

// Extra bottom space a scrolling screen needs so the mini player doesn't cover its last row.
export function useMiniPlayerSpace() {
  return useMiniPlayerPlacement().visible ? MINI_PLAYER_HEIGHT + MINI_PLAYER_GAP * 2 : 0;
}
