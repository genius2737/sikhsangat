import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Icon } from '@/art/Icon';
import { GText, MIN_TOUCH, radius, type, typo, useTheme } from '@/ui';
import { useApp } from '@/store';
import { type BabyName, favKey, genderLabel } from './logic';
import { pressedState } from '@/a11y';
import { useChrome } from '@/chrome/useChrome';
import { useLines } from '@/display/lines';

// A group of name rows between hairlines (one A to Z section, or the shortlist).
export function NameGroup({ children }: { children: React.ReactNode }) {
  const t = useTheme();
  const items = React.Children.toArray(children).filter(Boolean);
  return (
    <View style={{ borderColor: t.line, borderTopWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth }}>
      {items.map((c, i) => (
        <View key={i} style={i > 0 ? { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: t.line } : undefined}>{c}</View>
      ))}
    </View>
  );
}

// One name: tap the row for details, tap the heart to add it to or remove it from the shortlist.
export function NameRow({ n, onOpen }: { n: BabyName; onOpen: () => void }) {
  const t = useTheme();
  const lines = useLines();
  const { isFav, toggleFav } = useApp();
  const ct = useChrome();
  const saved = isFav(favKey(n.id));
  const gender = ct(genderLabel(n.gender));
  const detail = gender + (n.meaning ? ` · ${n.meaning}` : '');
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <Pressable
        onPress={onOpen}
        accessibilityRole="button"
        accessibilityLabel={`${n.name}, ${gender}${n.meaning ? ', ' + n.meaning : ''}`}
        accessibilityHint={ct('Shows the meaning and how to say it')}
        style={({ pressed }) => [{ flex: 1, minHeight: 64, paddingVertical: 10, paddingLeft: 4, borderRadius: radius.chip, justifyContent: 'center' }, pressed && { backgroundColor: t.sand }]}
      >
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
          <Text style={[typo('heading', n.name), { color: t.ink }]}>{n.name}</Text>
          {n.gurmukhi ? <GText size={15} muted>{n.gurmukhi}</GText> : null}
        </View>
        <Text numberOfLines={lines(1)} style={[typo('small', detail), { color: t.sub }]}>
          {detail}
        </Text>
      </Pressable>
      <Pressable
        onPress={() => toggleFav(favKey(n.id))}
        accessibilityRole="button"
        accessibilityState={{ selected: saved }} {...pressedState(saved)}
        accessibilityLabel={saved ? ct('Remove {name} from shortlist', { name: n.name }) : ct('Add {name} to shortlist', { name: n.name })}
        style={({ pressed }) => [{ width: MIN_TOUCH + 8, minHeight: MIN_TOUCH + 20, alignItems: 'center', justifyContent: 'center' }, pressed && { opacity: 0.6 }]}
      >
        <Icon name={saved ? 'heart' : 'heart-outline'} size={22} color={t.icon} />
      </Pressable>
    </View>
  );
}
