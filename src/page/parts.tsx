// Pieces the More, Settings, history and knowledge screens share (DESIGN.md): a search box, an empty state with one of
// our drawings, and a titled group of hairline rows. Colours and type come from '@/ui' only.
import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleProp, Text, TextInputProps, View, ViewStyle } from 'react-native';
import { Icon, type IconName } from '@/art/Icon';
import type { ArtProps } from '@/art';
import { TextBox } from '@/keyboard/Keyboard';
import { useChrome } from '@/chrome/useChrome';
import { NO_OUTLINE, frame } from '@/focusRing';
import { ArchGrid, Button, ListGroup, MIN_TOUCH, radius, SectionTitle, Skeleton, type, typo, usePolish, useTheme } from '@/ui';

export function SearchField({ value, onChangeText, style, onFocus, onBlur, ...rest }: Omit<TextInputProps, 'style' | 'value' | 'onChangeText'> & { value: string; onChangeText: (v: string) => void; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  const ct = useChrome();
  const [focused, setFocused] = useState(false); // shown once, on the frame of the whole field (src/focusRing.ts)
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: MIN_TOUCH + 4, borderRadius: radius.field, backgroundColor: t.sunk, ...frame(t, focused) }, style]}>
      <Icon name="search" size={18} color={t.icon} />
      <TextBox
        value={value}
        onChangeText={onChangeText}
        placeholderTextColor={t.sub}
        returnKeyType="search"
        autoCorrect={false}
        {...rest}
        onFocus={(e) => { setFocused(true); onFocus?.(e); }}
        onBlur={(e) => { setFocused(false); onBlur?.(e); }}
        style={[type.body, { flex: 1, minWidth: 0, color: t.ink, paddingVertical: 10, minHeight: MIN_TOUCH }, NO_OUTLINE]}
      />
      {value ? (
        <Pressable onPress={() => onChangeText('')} accessibilityRole="button" accessibilityLabel={ct('Clear search')} style={{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="close-circle" size={20} color={t.sub} />
        </Pressable>
      ) : null}
    </View>
  );
}

// The one part for every quiet state (job 71): nothing here, off, offline, failed or still loading. A drawing, a plain
// heading and sentence, and when there is one the way on (a button) or `children`. A loading state shows a spinner and
// its sentence; an error says what happened and offers the retry. Every screen uses this, none draws its own.
export function StateNote({ art: Art, title, body, kind = 'empty', action, onAction, children, style }: {
  art?: React.ComponentType<ArtProps>; title?: string; body?: string; kind?: 'empty' | 'loading' | 'error' | 'offline'; action?: string; onAction?: () => void;
  children?: React.ReactNode; style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const ct = useChrome();
  const polish = usePolish();
  return (
    <View accessibilityLiveRegion="polite" style={[{ alignItems: 'center', paddingVertical: 24, paddingHorizontal: 8, gap: 12 }, style]}>
      {kind === 'loading' && polish ? <Skeleton lines={5} label={body ?? title ?? ct('Loading')} style={{ alignSelf: 'stretch', maxWidth: 420 }} /> : kind === 'loading' ? <ActivityIndicator color={t.icon} accessibilityLabel={body ?? title ?? ct('Loading')} /> : Art ? <View style={{ width: '100%', maxWidth: 180 }}><Art /></View> : null}
      {title ? <Text accessibilityRole="header" style={[typo('heading', title), { color: t.ink, textAlign: 'center' }]}>{title}</Text> : null}
      {body ? <Text style={[typo('body', body), { color: t.sub, textAlign: 'center', maxWidth: 360 }]}>{body}</Text> : null}
      {action && onAction ? <Button title={action} tone="ghost" onPress={onAction} /> : null}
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
