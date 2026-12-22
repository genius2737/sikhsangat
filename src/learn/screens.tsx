import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { MIN_TOUCH, raised, Screen, SwitchKnob, type } from '@/ui';
import { Icon } from '@/art/Icon';
import { LearnPhatti } from '@/art';
import { StateNote } from '@/page/parts';
import { useContent } from '@/content';
import { AGE_GROUPS, AgeGroup, Experience } from './logic';
import { useLook } from './hooks';
import { HomeButton } from '@/page/WayOn';

// Shown instead of a Learn Gurmukhi / Punjabi screen while the feature is switched off (e.g. an old link).
export function GamesGate({ children }: { children: React.ReactNode }) {
  const { on } = useContent();
  if (on('games')) return <>{children}</>;
  return (
    <Screen>
      <StateNote art={LearnPhatti} body="Learn Gurmukhi / Punjabi is not switched on yet."><HomeButton /></StateNote>
    </Screen>
  );
}

// Asked on first open and changeable later. Stored on this phone only.
export function AgePicker({ value, onPick, x }: { value: AgeGroup | null; onPick: (a: AgeGroup) => void; x: Experience }) {
  const look = useLook(x);
  const { t } = look;
  return (
    <View accessibilityRole="radiogroup" style={[raised(t), { overflow: 'hidden' }]}>
      <View style={{ marginBottom: -look.border }}>
      {AGE_GROUPS.map((g) => {
        const on = value === g.id;
        return (
          <Pressable
            key={g.id}
            onPress={() => onPick(g.id)}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }} aria-checked={on}
            accessibilityLabel={`${g.label}, ${g.range}. ${g.blurb}`}
            style={({ pressed }) => ({
              flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: MIN_TOUCH + 20, paddingVertical: 12, paddingHorizontal: 8,
              borderBottomWidth: look.border, borderBottomColor: look.line, backgroundColor: on || pressed ? t.sand : 'transparent',
            })}
          >
            <Icon name={on ? 'radio-button-on' : 'radio-button-off'} size={22} color={on ? t.ink : t.sub} />
            <View style={{ flex: 1 }}>
              <Text style={[type.bodyStrong, { color: t.ink, fontSize: g.id === 'seniors' ? 18 : 16 }]}>{g.label} <Text style={[type.body, { color: look.sub }]}>{g.range}</Text></Text>
              <Text style={[type.small, { color: look.sub, fontSize: g.id === 'seniors' ? 16 : 14, lineHeight: g.id === 'seniors' ? 22 : 20 }]}>{g.blurb}</Text>
            </View>
          </Pressable>
        );
      })}
      </View>
    </View>
  );
}

// An on/off row for the Learn Gurmukhi / Punjabi settings.
export function SwitchRow({ label, detail, value, onChange, x }: { label: string; detail?: string; value: boolean; onChange: (v: boolean) => void; x: Experience }) {
  const look = useLook(x);
  const { t } = look;
  return (
    <Pressable
      onPress={() => onChange(!value)}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }} aria-checked={value}
      accessibilityLabel={label}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingVertical: 8, opacity: pressed ? 0.85 : 1 })}
    >
      <View style={{ flex: 1 }}>
        <Text style={[type.bodyStrong, { color: t.ink, fontSize: 15 * x.textScale }]}>{label}</Text>
        {detail ? <Text style={[type.small, { color: look.sub, fontSize: 14 * x.textScale, lineHeight: 20 * x.textScale }]}>{detail}</Text> : null}
      </View>
      <SwitchKnob value={value} />
    </Pressable>
  );
}
