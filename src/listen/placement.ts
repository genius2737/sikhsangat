// Where the mini player sits, and how much room it takes. No '@/ui' import here, so src/ui.tsx (Screen)
// can use useMiniPlayerSpace() without an import cycle.
import { useSegments } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useListen } from './PlayerProvider';

export const MINI_PLAYER_HEIGHT = 64;
export const MINI_PLAYER_GAP = 8;
// Mirrors the tab bar height in app/(tabs)/_layout.tsx.
const tabBarHeight = (bottomInset: number) => 64 + Math.max(bottomInset, 20);

export function useMiniPlayerPlacement() {
  const { item } = useListen();
  const segments = useSegments() as string[];
  const insets = useSafeAreaInsets();
  const inTabs = segments[0] === '(tabs)';
  // Hidden where the full player is shown: the Listen tab, and the Library screens while a library track is loaded.
  const visible = !!item && !(inTabs && segments[1] === 'listen') && !(segments[0] === 'library' && item.kind === 'library');
  return { visible, bottom: (inTabs ? tabBarHeight(insets.bottom) : insets.bottom) + MINI_PLAYER_GAP };
}

// Extra bottom space a scrolling screen needs so the mini player doesn't cover its last row.
export function useMiniPlayerSpace() {
  return useMiniPlayerPlacement().visible ? MINI_PLAYER_HEIGHT + MINI_PLAYER_GAP * 2 : 0;
}
