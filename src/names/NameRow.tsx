import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GText, MIN_TOUCH, radius, type, useTheme } from '@/ui';
import { useApp } from '@/store';
import { type BabyName, favKey, genderLabel } from './logic';
import { pressedState } from '@/a11y';

// A card holding a group of name rows (one A to Z section, or the shortlist).
export function NameGroup({ children }: { children: React.ReactNode }) {
  const t = useTheme();
  const items = React.Children.toArray(children).filter(Boolean);
  return (
    <View style={{ backgroundColor: t.card, borderColor: t.line, borderWidth: 1, borderRadius: radius.card, overflow: 'hidden' }}>
      {items.map((c, i) => (
        <View key={i} style={i > 0 ? { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: t.line } : undefined}>{c}</View>
      ))}
    </View>
  );
}

// One name: tap the row for details, tap the heart to add it to or remove it from the shortlist.
export function NameRow({ n, onOpen }: { n: BabyName; onOpen: () => void }) {
  const t = useTheme();
  const { isFav, toggleFav } = useApp();
  const saved = isFav(favKey(n.id));
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <Pressable
        onPress={onOpen}
        accessibilityRole="button"
        accessibilityLabel={`${n.name}, ${genderLabel(n.gender)}${n.meaning ? ', ' + n.meaning : ''}`}
        accessibilityHint="Shows the meaning and how to say it"
        style={({ pressed }) => [{ flex: 1, minHeight: 64, paddingVertical: 10, paddingLeft: 16, justifyContent: 'center' }, pressed && { backgroundColor: t.bg }]}
      >
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
          <Text style={[type.heading, { color: t.ink }]}>{n.name}</Text>
          {n.gurmukhi ? <GText size={15} muted>{n.gurmukhi}</GText> : null}
        </View>
        <Text numberOfLines={1} style={[type.small, { color: t.sub }]}>
          {genderLabel(n.gender)}{n.meaning ? ` · ${n.meaning}` : ''}
        </Text>
      </Pressable>
      <Pressable
        onPress={() => toggleFav(favKey(n.id))}
        accessibilityRole="button"
        accessibilityState={{ selected: saved }} {...pressedState(saved)}
        accessibilityLabel={saved ? `Remove ${n.name} from shortlist` : `Add ${n.name} to shortlist`}
        style={({ pressed }) => [{ width: MIN_TOUCH + 8, minHeight: MIN_TOUCH + 20, alignItems: 'center', justifyContent: 'center' }, pressed && { opacity: 0.6 }]}
      >
        <Ionicons name={saved ? 'heart' : 'heart-outline'} size={22} color={saved ? t.accent : t.icon} />
      </Pressable>
    </View>
  );
}
