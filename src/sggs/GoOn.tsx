// The one thing to do now, first on the page: go on where you were (Guru Granth Sahib by Ang, Sehaj Paath).
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Icon, type IconName } from '@/art/Icon';
import { radius, typo, useTheme } from '@/ui';

export function GoOn({ title, detail, icon = 'arrow-forward', onPress }: { title: string; detail?: string; icon?: IconName; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={detail ? `${title}. ${detail}` : title}
      style={({ pressed }) => ({ minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 8, marginBottom: 12, borderRadius: radius.card, backgroundColor: t.sand, opacity: pressed ? 0.8 : 1 })}
    >
      <View style={{ flex: 1 }}>
        <Text style={[typo('title', title), { color: t.ink }]}>{title}</Text>
        {detail ? <Text style={[typo('small', detail), { color: t.ink }]}>{detail}</Text> : null}
      </View>
      <Icon name={icon} size={24} color={t.ink} />
    </Pressable>
  );
}
