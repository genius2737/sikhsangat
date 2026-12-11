// The search button in the top bar of the main screens (feat_search, off by default: it renders nothing while off).
import React from 'react';
import { Pressable, type ColorValue } from 'react-native';
import { Icon } from '@/art/Icon';
import { router, usePathname } from 'expo-router';
import { useContent } from '@/content';
import { MIN_TOUCH, useTheme } from '@/ui';
import { S, t as tr } from './logic';
import { useSearchHistory } from './hooks';
import { SCOPES_FLAG, scopeOfPath } from './scopes';

export function SearchButton({ color, style }: { color?: ColorValue; style?: object }) {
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
      style={({ pressed }) => [{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 }, style]}
    >
      <Icon name="search" size={22} color={(color ?? th.ink) as string} />
    </Pressable>
  );
}
