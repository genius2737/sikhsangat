// The shared shapes of the Listen, Library, Learn and News pages (job 69d, DESIGN.md): a picture that opens a page, a
// quiet state (nothing here, off, offline), underline tabs, the round play mark of a recording row and the credit line.
// Colours, faces and pictures come from the theme and src/art only.
import React from 'react';
import { Pressable, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Button, MIN_TOUCH, type, typo, useA11yPass, useTheme, radius } from '@/ui';
import { decorative, pressedState } from '@/a11y';
import { Icon, type IconName } from '@/art/Icon';
import type { ArtProps } from '@/art/kit';

type Picture = React.ComponentType<ArtProps>;

// A picture, then what the page is, in plain words. Instead of an icon in a box.
export function Opener({ art: Art, width = 300, children }: { art?: Picture; width?: number; children?: React.ReactNode }) {
  const t = useTheme();
  return (
    <View style={{ alignItems: 'center', marginBottom: 20 }}>
      {Art ? <Art style={{ maxWidth: width, marginBottom: children ? 14 : 0 }} /> : null}
      {children ? <Text style={[typo('body', children), { color: t.sub, textAlign: 'center', maxWidth: 520 }]}>{children}</Text> : null}
    </View>
  );
}

// Nothing here, switched off, offline or failed: a small picture, what happened and, when there is one, the way on.
export function StateNote({ art: Art, title, body, action, onAction, style }: {
  art?: Picture; title?: string; body?: string; action?: string; onAction?: () => void; style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  return (
    <View accessibilityLiveRegion="polite" style={[{ alignItems: 'center', paddingVertical: 24, paddingHorizontal: 8, gap: 8 }, style]}>
      {Art ? <Art style={{ maxWidth: 150, marginBottom: 8 }} /> : null}
      {title ? <Text accessibilityRole="header" style={[typo('heading', title), { color: t.ink, textAlign: 'center' }]}>{title}</Text> : null}
      {body ? <Text style={[typo('body', body), { color: t.sub, textAlign: 'center', maxWidth: 440 }]}>{body}</Text> : null}
      {action && onAction ? <Button title={action} tone="ghost" onPress={onAction} style={{ marginTop: 8 }} /> : null}
    </View>
  );
}

export type Tab<K extends string> = { key: K; label: string; icon?: IconName; a11y?: string };

// Words on the page with a gold rule under the chosen one: a choice of view, not a row of boxes.
export function Tabs<K extends string>({ items, value, onChange, role = 'tab', fill, style }: {
  items: Tab<K>[]; value: K; onChange: (k: K) => void; role?: 'tab' | 'button'; fill?: boolean; style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const a11y = useA11yPass();
  return (
    <View accessibilityRole={role === 'tab' ? 'tablist' : undefined} style={[{ flexDirection: 'row', flexWrap: 'wrap', columnGap: fill ? 0 : 20, borderBottomWidth: 1, borderBottomColor: t.line }, style]}>
      {items.map((x) => {
        const sel = x.key === value;
        return (
          <Pressable
            key={x.key}
            onPress={() => onChange(x.key)}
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
      })}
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
  return <Text style={[type.small, { color: t.sub, borderTopWidth: 1, borderTopColor: t.line, paddingTop: 12, marginTop: 20 }]}>{children}</Text>;
}
