// Pieces of the Baby names layout (feat_names_layout, off by default). Colours, type, corners and edges all come from
// @/ui (DESIGN.md): raised paper cards with no shadow, 48 px targets, Gurmukhi at its full line height.
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Icon } from '@/art/Icon';
import { useListColumns, GText, MIN_TOUCH, radius, raised, space, type, typo, useA11yPass, useTheme } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { decorative } from '@/a11y';
import type { ActiveFilter } from './logic';

// A small label over one part of the filter card ("Gender", "First letter").
export function FilterLabel({ children }: { children: string }) {
  const t = useTheme();
  return <Text accessibilityRole="header" style={[typo('overline', children), { color: t.sub, textTransform: 'uppercase', marginBottom: space.sm }]}>{children}</Text>;
}

// A thin line between the parts of the filter card.
export function CardRule() {
  const t = useTheme();
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: t.line, marginVertical: space.lg }} />;
}

// The heading of one A to Z part of the list: the letter in a round sand seat, as the screen reader's header.
export function LetterHead({ letter }: { letter: string }) {
  const t = useTheme();
  const ct = useChrome();
  return (
    <View accessible accessibilityRole="header" accessibilityLabel={letter === '#' ? ct('Other names') : ct('Names starting with {letter}', { letter })}
      style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, marginTop: space.xl, marginBottom: space.sm }}>
      <View style={{ width: 40, height: 40, borderRadius: radius.round, backgroundColor: t.sand, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={[typo('heading', letter), { color: t.ink }]}>{letter}</Text>
      </View>
      <View style={{ flex: 1, height: StyleSheet.hairlineWidth, backgroundColor: t.line }} />
    </View>
  );
}

// Name rows in one raised paper card, kept apart by thin dividers.
export function NameCard({ children }: { children: React.ReactNode }) {
  const t = useTheme();
  const items = React.Children.toArray(children).filter(Boolean);
  const { cols, onLayout } = useListColumns(items.length);
  return (
    <View onLayout={onLayout} style={[raised(t), { overflow: 'hidden' }, cols > 1 && { flexDirection: 'row', flexWrap: 'wrap' }]}>
      {items.map((c, i) => (
        <View key={i} style={[{ paddingLeft: space.md, borderColor: t.line }, cols > 1 && { width: `${100 / cols}%` }, i >= cols && { borderTopWidth: StyleSheet.hairlineWidth }, i % cols > 0 && { borderLeftWidth: StyleSheet.hairlineWidth }]}>{c}</View>
      ))}
    </View>
  );
}

// The filters in force as chips over the list. A tap takes one away; Clear all shows when there are two or more.
export function FilterChips({ filters, onRemove, onClear }: { filters: ActiveFilter[]; onRemove: (key: ActiveFilter['key']) => void; onClear: () => void }) {
  const ct = useChrome();
  if (!filters.length) return null;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginBottom: space.sm }}>
      {filters.map((f) => <Chip key={f.key} f={f} onPress={() => onRemove(f.key)} />)}
      {filters.length > 1 ? <Chip f={{ key: 'query', label: ct('Clear all'), gurmukhi: false, a11y: ct('Clear all filters') }} plain onPress={onClear} /> : null}
    </View>
  );
}

function Chip({ f, onPress, plain }: { f: ActiveFilter; onPress: () => void; plain?: boolean }) {
  const t = useTheme();
  const a11y = useA11yPass();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={f.a11y}
      style={({ pressed }) => [{ minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, borderRadius: radius.chip, borderWidth: 1,
        borderColor: plain ? t.line : t.sand, backgroundColor: plain ? 'transparent' : t.sand }, pressed && { opacity: 0.7 }]}>
      {f.gurmukhi ? <GText size={18}>{f.label}</GText> : <Text style={[typo('label', f.label), { color: t.ink }]}>{f.label}</Text>}
      {plain ? null : <View {...decorative(a11y)}><Icon name="close" size={16} color={t.icon} /></View>}
    </Pressable>
  );
}

// One fact about a name in the sheet (its gender, its first letter): a quiet sand chip, read as one line.
export function FactChip({ label, gurmukhi, a11y }: { label: string; gurmukhi?: string; a11y: string }) {
  const t = useTheme();
  return (
    <View accessible accessibilityLabel={a11y} style={{ minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, borderRadius: radius.chip, backgroundColor: t.sand }}>
      <Text style={[typo('label', label), { color: t.ink }]}>{label}</Text>
      {gurmukhi ? <GText size={18}>{gurmukhi}</GText> : null}
    </View>
  );
}
