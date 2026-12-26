// "More" in the reader's bar: the controls that are not needed every day, each on a row that says what it does. A guide
// that has started (Follow along, Read aloud) stands in the bar itself, so it can be stopped in one press.
import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Icon, type IconName } from '@/art/Icon';
import { column, MIN_TOUCH, typo, useA11yPass, useTheme } from '@/ui';
import { decorative } from '@/a11y';

export type MoreRow = { icon: IconName; label: string; detail?: string; onPress: () => void };

export function MorePanel({ rows, notes, max }: { rows: MoreRow[]; notes: string[]; max: number }) {
  const t = useTheme();
  const a11y = useA11yPass();
  return (
    <ScrollView style={{ flex: 1, maxHeight: max }} contentContainerStyle={[column, { paddingHorizontal: 16, paddingVertical: 4 }]}>
      {rows.map((r) => (
        <Pressable key={r.label} onPress={r.onPress} accessibilityRole="button" accessibilityLabel={r.detail ? `${r.label}. ${r.detail}` : r.label}
          style={({ pressed }) => ({ minHeight: MIN_TOUCH + 8, flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: t.line, opacity: pressed ? 0.6 : 1 })}>
          <View {...decorative(a11y)}><Icon name={r.icon} size={22} color={t.icon} /></View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={[typo('bodyStrong', r.label), { color: t.ink }]}>{r.label}</Text>
            {r.detail ? <Text style={[typo('small', r.detail), { color: t.sub }]}>{r.detail}</Text> : null}
          </View>
        </Pressable>
      ))}
      {notes.map((n) => <Text key={n} style={[typo('small', n), { color: t.sub, paddingVertical: 8 }]}>{n}</Text>)}
    </ScrollView>
  );
}
