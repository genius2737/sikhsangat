// The settings button at the top of every page (owner, 31 December 2026): text size, language and reminders, one press away. More
// keeps its Settings tile. Only Settings itself and the first-opening pages (the tour, Welcome) are without it. A page with a top bar
// of its own puts it there: PageButtons, or SearchButton (src/search) where the page has Search; `npm run test:settings-button` looks.
import React from 'react';
import { Pressable, View, type ColorValue } from 'react-native';
import { router } from 'expo-router';
import { Icon } from '@/art/Icon';
import { MIN_TOUCH, useTheme } from '@/ui';
import { HowButton } from '@/howto/Button';
import { useChrome } from './useChrome';

/** `before`: what the page has to stop first (a running game). */
export function SettingsButton({ color, style, before }: { color?: ColorValue; style?: object; before?: () => void }) {
  const t = useTheme();
  const ct = useChrome();
  return (
    <Pressable
      onPress={() => { before?.(); router.push('/settings'); }}
      accessibilityRole="button"
      accessibilityLabel={ct('Settings')}
      hitSlop={4}
      style={({ pressed }) => [{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 }, style]}
    >
      <Icon name="settings" size={22} color={(color ?? t.ink) as string} />
    </Pressable>
  );
}

/** The top bar of a page without Search: the question mark of "How this works" where the page has slides, the page's own buttons, Settings. */
export function PageButtons({ color, children }: { color?: ColorValue; children?: React.ReactNode }) {
  return <View style={{ flexDirection: 'row', alignItems: 'center' }}><HowButton color={color} />{children}<SettingsButton color={color} /></View>;
}
