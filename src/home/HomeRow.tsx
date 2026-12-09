// One line of Home's "today" list: a drawn icon, the words, and what sits at the end. Rows on the page between
// hairlines (DESIGN.md), not a box each.
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useA11yPass, useTheme } from '@/ui';
import { decorative } from '@/a11y';
import { Icon, IconName } from '@/art/Icon';

export function HomeRow({ icon, onPress, accessibilityLabel, right, children }: {
  icon: IconName; onPress: () => void; accessibilityLabel: string; right?: React.ReactNode; children: React.ReactNode;
}) {
  const t = useTheme();
  const a11y = useA11yPass();
  return (
    // `right` sits beside the pressable, not inside it: a button inside a button cannot be reached on the web.
    <View style={[styles.row, { borderTopColor: t.line }]}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        style={({ pressed }) => [styles.press, pressed && { backgroundColor: t.sand }]}
      >
        <View {...decorative(a11y)} style={styles.icon}><Icon name={icon} size={24} color={t.icon} /></View>
        <View style={{ flex: 1 }}>{children}</View>
        {right ? null : <View {...decorative(a11y)}><Icon name="chevron-forward" size={18} color={t.sub} /></View>}
      </Pressable>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', borderTopWidth: StyleSheet.hairlineWidth },
  press: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 16, minHeight: 72, paddingVertical: 12 },
  icon: { width: 28, alignItems: 'center' },
});
