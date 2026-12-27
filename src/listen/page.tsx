// The shared shapes of the Listen, Library, Learn and News pages (job 69d, DESIGN.md): a picture that opens a page,
// underline tabs, the round play mark of a recording row and the credit line.
// Colours, faces and pictures come from the theme and src/art only.
import React from 'react';
import { Pressable, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { TEXT_MAX, MIN_TOUCH, type, typo, useA11yPass, useReveal, useTheme, radius } from '@/ui';
import { decorative, pressedState } from '@/a11y';
import { Icon, type IconName } from '@/art/Icon';
import type { ArtProps } from '@/art/kit';
import { ScrollRow } from '@/ScrollRow';

type Picture = React.ComponentType<ArtProps>;

// A picture and what the page is, in plain words. Instead of an icon in a box. With words, the picture is small beside
// them, so what the person came for (the search, the list) is on the first screen.
export function Opener({ art: Art, width = 300, children }: { art?: Picture; width?: number; children?: React.ReactNode }) {
  const t = useTheme();
  if (Art && children) return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 16 }}>
      <Art style={{ width: Math.min(width, 96), flexShrink: 0 }} />
      <Text style={[typo('body', children), { color: t.sub, flex: 1 }]}>{children}</Text>
    </View>
  );
  return (
    <View style={{ alignItems: 'center', marginBottom: 20 }}>
      {Art ? <Art style={{ maxWidth: width, marginBottom: 0 }} /> : null}
      {children ? <Text style={[typo('body', children), { color: t.sub, textAlign: 'left', maxWidth: TEXT_MAX }]}>{children}</Text> : null}
    </View>
  );
}

export type Tab<K extends string> = { key: K; label: string; icon?: IconName; a11y?: string };

function TabButton<K extends string>({ x, sel, onPress, role, fill }: { x: Tab<K>; sel: boolean; onPress: () => void; role: 'tab' | 'button'; fill?: boolean }) {
  const t = useTheme();
  const a11y = useA11yPass();
  const onLayout = useReveal(sel);
  return (
    <Pressable
      onLayout={onLayout}
      onPress={onPress}
      accessibilityRole={role}
      accessibilityLabel={x.a11y}
      accessibilityState={{ selected: sel }}
      {...(role === 'tab' ? { 'aria-selected': sel } : pressedState(sel))}
      style={({ pressed }) => ({ flexGrow: fill ? 1 : 0, minHeight: MIN_TOUCH, minWidth: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderBottomWidth: 3, borderBottomColor: sel ? t.accent : 'transparent', opacity: pressed ? 0.7 : 1 })}
    >
      {x.icon ? <View {...decorative(a11y)}><Icon name={x.icon} size={18} color={sel ? t.icon : t.sub} /></View> : null}
      <Text style={[typo('label', x.label), { color: sel ? t.ink : t.sub }]}>{x.label}</Text>
    </Pressable>
  );
}

// Words on the page with a gold rule under the chosen one: a choice of view, not a row of boxes. One row that scrolls
// sideways when the words do not fit (never a second line of tabs); `fill` shares the width equally instead.
export function Tabs<K extends string>({ items, value, onChange, role = 'tab', fill, style }: {
  items: Tab<K>[]; value: K; onChange: (k: K) => void; role?: 'tab' | 'button'; fill?: boolean; style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const row = <>{items.map((x) => <TabButton key={x.key} x={x} sel={x.key === value} onPress={() => onChange(x.key)} role={role} fill={fill} />)}</>;
  const frame = [{ borderBottomWidth: 1, borderBottomColor: t.line }, style];
  if (fill) return <View accessibilityRole={role === 'tab' ? 'tablist' : undefined} style={[{ flexDirection: 'row' }, ...frame]}>{row}</View>;
  return (
    <View accessibilityRole={role === 'tab' ? 'tablist' : undefined} style={frame}>
      <ScrollRow contentContainerStyle={{ columnGap: 20 }}>{row}</ScrollRow>
    </View>
  );
}

// The mark at the end of a recording row: a gold ring to play, filled gold while it is the one in the player.
// Drawing only: the row (or the button around it) carries the name.
export function PlayMark({ playing, current, icon }: { playing?: boolean; current?: boolean; icon?: IconName }) {
  const t = useTheme();
  const a11y = useA11yPass();
  return (
    <View {...decorative(a11y)} style={{ width: 40, height: 40, borderRadius: radius.round, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: current ? t.accent : t.gold, backgroundColor: current ? t.accent : 'transparent' }}>
      <Icon name={icon ?? (playing ? 'pause' : 'play')} size={18} color={current ? t.onAccent : t.icon} />
    </View>
  );
}

// Who the audio or words belong to: small, at the foot of the page, under a hairline.
export function Credit({ children }: { children: React.ReactNode }) {
  const t = useTheme();
  return <Text style={[typo('small', children), { color: t.sub, borderTopWidth: 1, borderTopColor: t.line, paddingTop: 12, marginTop: 20 }]}>{children}</Text>;
}
