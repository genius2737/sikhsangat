// The settings button at the top of Home: text size, language and reminders, one press away. More has its Settings tile.
import React from 'react';
import { Pressable, type ColorValue } from 'react-native';
import { router } from 'expo-router';
import { Icon } from '@/art/Icon';
import { MIN_TOUCH, useTheme } from '@/ui';
import { useChrome } from './useChrome';

export function SettingsButton({ color, style }: { color?: ColorValue; style?: object }) {
  const t = useTheme();
  const ct = useChrome();
  return (
    <Pressable
      onPress={() => router.push('/settings')}
      accessibilityRole="button"
      accessibilityLabel={ct('Settings')}
      hitSlop={4}
      style={({ pressed }) => [{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 }, style]}
    >
      <Icon name="settings" size={22} color={(color ?? t.ink) as string} />
    </Pressable>
  );
}
