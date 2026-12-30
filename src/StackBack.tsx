// The back arrow of every stack screen: the library's own arrow is 30 x 30 px, this one keeps the look in a 48 x 48 box
// (MIN_TOUCH, docs/DESIGN-RULES.md). Shown only when there is a screen to go back to.
import React from 'react';
import { Pressable } from 'react-native';
import { router } from 'expo-router';
import { Icon } from '@/art/Icon';
import { useAppLang } from '@/onboarding/store';
import { MIN_TOUCH, useTheme } from '@/ui';

// Punjabi and Hindi: native reader check pending (job 109).
export const BACK = { en: 'Back', pa: 'ਪਿੱਛੇ', hi: 'वापस' };

// `color`: for a header in colours of its own (the affirmations player: dark or navy while the app is light).
export function StackBack({ onPress, color }: { onPress?: () => void; color?: string }) {
  const t = useTheme();
  const lang = useAppLang();
  return (
    <Pressable onPress={onPress ?? (() => router.back())} accessibilityRole="button" accessibilityLabel={BACK[lang] ?? BACK.en}
      style={({ pressed }) => ({ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center', borderRadius: MIN_TOUCH / 2, marginLeft: 4, backgroundColor: pressed ? t.sand : 'transparent' })}>
      <Icon name="chevron-back" size={24} color={color ?? t.ink} />
    </Pressable>
  );
}
