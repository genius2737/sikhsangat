// The buttons of a harmonium step, kept in one place while the words above them scroll: hear it on the left, and on the
// right the one thing to do next. On a step with keys they stand just above the keyboard (PlayingScreen in ./screens.tsx);
// on the other steps at the bottom of the page, above the player when one is there.
import React from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { column, useTheme } from '@/ui';
import type { IconName } from '@/art/Icon';
import { useMiniPlayerSpace } from '@/listen/placement';
import { GameButton } from '@/learn/components';
import type { Experience } from '@/learn/logic';

export type BarButton = { title: string; icon?: IconName; onPress: () => void; disabled?: boolean };

export function StepBar({ x, left, right }: { x: Experience; left?: BarButton | null; right?: BarButton | null }) {
  return (
    <View style={[column, { flexDirection: 'row', gap: 10 }]}>
      {left ? <View style={{ flex: right ? 2 : 1 }}><GameButton title={left.title} icon={left.icon} onPress={left.onPress} disabled={left.disabled} x={x} /></View> : null}
      {right ? <View style={{ flex: left ? 3 : 1 }}><GameButton title={right.title} icon={right.icon} tone="accent" onPress={right.onPress} disabled={right.disabled} x={x} /></View> : null}
    </View>
  );
}

/** The bar at the foot of a page with no keyboard. */
export function PageBar({ children }: { children: React.ReactNode }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const player = useMiniPlayerSpace();
  return (
    <View style={{ backgroundColor: t.bg, borderTopWidth: 1, borderTopColor: t.line, paddingTop: 10, paddingBottom: 10 + insets.bottom + player, paddingLeft: 16 + insets.left, paddingRight: 16 + insets.right }}>
      {children}
    </View>
  );
}
