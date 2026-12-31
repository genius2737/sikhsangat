// The search button in the top bar of the main screens (feat_search, off by default: it renders nothing while off), and before
// it the question mark of "How this works" on a page that has slides (src/howto). After it stands Settings, one press away on every
// page that has this bar (owner, 31 December 2026); More keeps its Settings tile.
import React from 'react';
import { Pressable, View, type ColorValue } from 'react-native';
import { HowButton } from '@/howto/Button';
import { SettingsButton } from '@/chrome/SettingsButton';
import { Icon } from '@/art/Icon';
import { router, usePathname } from 'expo-router';
import { useContent } from '@/content';
import { MIN_TOUCH, useTheme } from '@/ui';
import { S, t as tr } from './logic';
import { useSearchHistory } from './hooks';
import { SCOPES_FLAG, scopeOfPath } from './scopes';

export function SearchButton({ color, style }: { color?: ColorValue; style?: object }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center' }, style]}><HowButton color={color} /><Search color={color} /><SettingsButton color={color} /></View>;
}
function Search({ color }: { color?: ColorValue }) {
  const th = useTheme();
  const { on } = useContent();
  const { lang } = useSearchHistory();
  const path = usePathname();
  // feat_search_scopes: from a section, the Search screen starts in that section.
  const scope = on(SCOPES_FLAG) ? scopeOfPath(path) : null;
  if (!on('search')) return null;
  return (
    <Pressable
      onPress={() => router.push(scope ? { pathname: '/search', params: { scope } } : '/search')}
      accessibilityRole="button"
      accessibilityLabel={tr(S.open, lang)}
      hitSlop={4}
      style={({ pressed }) => ({ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}
    >
      <Icon name="search" size={22} color={(color ?? th.ink) as string} />
    </Pressable>
  );
}
