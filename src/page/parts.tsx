// Pieces the More, Settings, history and knowledge screens share (DESIGN.md): a search box, an empty state with one of
// our drawings, and a titled group of hairline rows. Colours and type come from '@/ui' only.
import React from 'react';
import { Pressable, StyleProp, Text, TextInputProps, View, ViewStyle } from 'react-native';
import { Icon, type IconName } from '@/art/Icon';
import type { ArtProps } from '@/art';
import { TextBox } from '@/keyboard/Keyboard';
import { ArchGrid, ListGroup, MIN_TOUCH, radius, SectionTitle, type, useTheme } from '@/ui';

export function SearchField({ value, onChangeText, style, ...rest }: Omit<TextInputProps, 'style' | 'value' | 'onChangeText'> & { value: string; onChangeText: (v: string) => void; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: MIN_TOUCH + 4, paddingLeft: 16, borderRadius: radius.field, backgroundColor: t.sunk, borderWidth: 1, borderColor: t.line }, style]}>
      <Icon name="search" size={18} color={t.icon} />
      <TextBox
        value={value}
        onChangeText={onChangeText}
        placeholderTextColor={t.sub}
        returnKeyType="search"
        autoCorrect={false}
        {...rest}
        style={[type.body, { flex: 1, minWidth: 0, color: t.ink, paddingVertical: 10 }]}
      />
      {value ? (
        <Pressable onPress={() => onChangeText('')} accessibilityRole="button" accessibilityLabel="Clear search" style={{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="close-circle" size={20} color={t.sub} />
        </Pressable>
      ) : null}
    </View>
  );
}

// Nothing to show: a drawing, one plain sentence, and what to do next.
export function EmptyState({ art: Art, text, children }: { art: React.ComponentType<ArtProps>; text: string; children?: React.ReactNode }) {
  const t = useTheme();
  return (
    <View style={{ alignItems: 'center', paddingVertical: 28, gap: 16 }}>
      <View style={{ width: '100%', maxWidth: 220 }}><Art /></View>
      <Text accessibilityLiveRegion="polite" style={[type.body, { color: t.sub, textAlign: 'center', maxWidth: 340 }]}>{text}</Text>
      {children}
    </View>
  );
}

// A heading over hairline rows. Draws nothing when every row is switched off.
export function Group({ title, children }: { title: string; children: React.ReactNode }) {
  if (!React.Children.toArray(children).length) return null;
  return (
    <>
      <SectionTitle title={title} />
      <ListGroup>{children}</ListGroup>
    </>
  );
}

// A heading over a grid of arch tiles (ArchTile in '@/ui'): the one way a page offers its entries. Draws nothing when
// every tile is switched off.
export function TileGroup({ title, children }: { title: string; children: React.ReactNode }) {
  if (!React.Children.toArray(children).length) return null;
  return (
    <>
      <SectionTitle title={title} />
      <ArchGrid>{children}</ArchGrid>
    </>
  );
}

// One entry in a long list: its words on the page over a hairline, with an arrow (or `mark`) at the end.
export function EntryRow({ label, onPress, children, mark = 'chevron-forward', expanded }: { label: string; onPress: () => void; children: React.ReactNode; mark?: IconName; expanded?: boolean }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ expanded }} aria-expanded={expanded}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, paddingVertical: 14, paddingHorizontal: 4, borderRadius: radius.chip, borderBottomWidth: 1, borderBottomColor: t.line, backgroundColor: pressed ? t.sand : 'transparent' })}>
      <View style={{ flex: 1 }}>{children}</View>
      <Icon name={mark} size={18} color={t.sub} />
    </Pressable>
  );
}
