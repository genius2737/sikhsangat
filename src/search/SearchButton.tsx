// The search button in the top bar of the main screens (feat_search, off by default: it renders nothing while off).
import React from 'react';
import { Pressable, type ColorValue } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useContent } from '@/content';
import { MIN_TOUCH, useTheme } from '@/ui';
import { S, t as tr } from './logic';
import { useSearchHistory } from './hooks';

export function SearchButton({ color, style }: { color?: ColorValue; style?: object }) {
  const th = useTheme();
  const { on } = useContent();
  const { lang } = useSearchHistory();
  if (!on('search')) return null;
  return (
    <Pressable
      onPress={() => router.push('/search')}
      accessibilityRole="button"
      accessibilityLabel={tr(S.open, lang)}
      hitSlop={4}
      style={({ pressed }) => [{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 }, style]}
    >
      <Ionicons name="search" size={22} color={color ?? th.ink} />
    </Pressable>
  );
}
