// A quiet folding row above a reading: what is not the text waits here until asked for.
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Icon } from '@/art/Icon';
import { MIN_TOUCH, typo, useTheme } from '@/ui';

export function Fold({ label, startOpen = false, style, children }: { label: string; startOpen?: boolean; style?: StyleProp<ViewStyle>; children: React.ReactNode }) {
  const t = useTheme();
  const [chosen, setOpen] = useState<boolean | null>(null);
  const open = chosen ?? startOpen; // follows a saved choice that loads late, until the person taps
  return (
    <View style={[{ borderTopWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: t.line, marginBottom: 12 }, style]}>
      <Pressable
        onPress={() => setOpen(!open)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }} aria-expanded={open}
        style={({ pressed }) => ({ minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: 8, opacity: pressed ? 0.6 : 1 })}
      >
        <Text style={[typo('label', label), { color: t.ink, flex: 1 }]}>{label}</Text>
        <Icon name={open ? 'chevron-up' : 'chevron-down'} size={18} color={t.icon} />
      </Pressable>
      {open ? <View style={{ paddingTop: 8 }}>{children}</View> : null}
    </View>
  );
}
