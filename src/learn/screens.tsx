import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card, MIN_TOUCH, P, radius, Screen, type } from '@/ui';
import { useContent } from '@/content';
import { AGE_GROUPS, AgeGroup, Experience } from './logic';
import { useLook } from './hooks';

// Shown instead of a Learn Gurmukhi / Punjabi screen while the feature is switched off (e.g. an old link).
export function GamesGate({ children }: { children: React.ReactNode }) {
  const { on } = useContent();
  if (on('games')) return <>{children}</>;
  return (
    <Screen>
      <Card><P>Learn Gurmukhi / Punjabi is not switched on yet.</P></Card>
    </Screen>
  );
}

// Asked on first open and changeable later. Stored on this phone only.
export function AgePicker({ value, onPick, x }: { value: AgeGroup | null; onPick: (a: AgeGroup) => void; x: Experience }) {
  const look = useLook(x);
  const { t } = look;
  return (
    <View accessibilityRole="radiogroup" style={{ gap: 10 }}>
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
              flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: MIN_TOUCH + 20, padding: 14, borderRadius: radius.card,
              borderWidth: on ? 2 : look.border, borderColor: on ? t.ink : look.line, backgroundColor: on ? t.sand : t.card, opacity: pressed ? 0.85 : 1,
            })}
          >
            <Ionicons name={on ? 'radio-button-on' : 'radio-button-off'} size={22} color={on ? t.ink : t.sub} />
            <View style={{ flex: 1 }}>
              <Text style={[type.bodyStrong, { color: t.ink, fontSize: g.id === 'seniors' ? 18 : 16 }]}>{g.label} <Text style={[type.body, { color: look.sub }]}>{g.range}</Text></Text>
              <Text style={[type.small, { color: look.sub, fontSize: g.id === 'seniors' ? 16 : 13, lineHeight: g.id === 'seniors' ? 22 : 18 }]}>{g.blurb}</Text>
            </View>
          </Pressable>
        );
      })}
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
        {detail ? <Text style={[type.small, { color: look.sub, fontSize: 13 * x.textScale, lineHeight: 18 * x.textScale }]}>{detail}</Text> : null}
      </View>
      <View style={{ width: 52, height: 30, borderRadius: 15, padding: 3, backgroundColor: value ? t.primary : t.track, alignItems: value ? 'flex-end' : 'flex-start', borderWidth: x.highContrast ? 2 : 0, borderColor: t.ink }}>
        <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: value ? t.onPrimary : t.card }} />
      </View>
    </Pressable>
  );
}
