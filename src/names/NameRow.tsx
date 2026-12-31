import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Icon } from '@/art/Icon';
import { GText, MIN_TOUCH, radius, type, typo, useTheme } from '@/ui';
import { useApp } from '@/store';
import { type BabyName, favKey, genderLabel, meaningOf } from './logic';
import { pressedState } from '@/a11y';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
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
// onRemoved: said after a name is taken out, for a list that offers it back.
export function NameRow({ n, onOpen, onRemoved }: { n: BabyName; onOpen: () => void; onRemoved?: () => void }) {
  const t = useTheme();
  const lines = useLines();
  const { isFav, toggleFav } = useApp();
  const ct = useChrome();
  const saved = isFav(favKey(n.id));
  const lang = useChromeLang();
  const meaning = meaningOf(n, lang);
  const own = lang === 'pa' && !!n.gurmukhi; // a Punjabi reader reads the Gurmukhi first
  const gender = ct(genderLabel(n.gender));
  const detail = gender + (meaning ? ` · ${meaning}` : '');
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <Pressable
        onPress={onOpen}
        accessibilityRole="button"
        accessibilityLabel={`${own ? `${n.gurmukhi}, ` : ''}${n.name}, ${gender}${meaning ? ', ' + meaning : ''}`}
        accessibilityHint={ct('Shows the meaning and how to say it')}
        style={({ pressed }) => [{ flex: 1, minHeight: 64, paddingVertical: 10, paddingLeft: 4, borderRadius: radius.chip, justifyContent: 'center' }, pressed && { backgroundColor: t.sand }]}
      >
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
          {own ? <GText size={20}>{n.gurmukhi}</GText> : <Text style={[typo('heading', n.name), { color: t.ink }]}>{n.name}</Text>}
          {own ? <Text style={[type.body, { color: t.sub }]}>{n.name}</Text> : n.gurmukhi ? <GText size={15} muted>{n.gurmukhi}</GText> : null}
        </View>
        <Text numberOfLines={lines(2)} style={[typo('small', detail), { color: t.sub }]}>
          {detail}
        </Text>
      </Pressable>
      <Pressable
        onPress={() => { toggleFav(favKey(n.id)); if (saved) onRemoved?.(); }}
        accessibilityRole="button"
        accessibilityState={{ selected: saved }} {...pressedState(saved)}
        accessibilityLabel={saved ? ct('Take {name} out of Saved names', { name: n.name }) : ct('Save {name}', { name: n.name })}
        style={({ pressed }) => [{ width: MIN_TOUCH + 8, minHeight: MIN_TOUCH + 20, alignItems: 'center', justifyContent: 'center' }, pressed && { opacity: 0.6 }]}
      >
        <Icon name={saved ? 'heart' : 'heart-outline'} size={22} color={t.icon} />
      </Pressable>
    </View>
  );
}
