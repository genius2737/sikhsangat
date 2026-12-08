// Pieces shared by the Kirtan Pothi screens.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MIN_TOUCH, Button, accentPalette, dark, fonts, type, useTheme, type IconName, type Palette } from '@/ui';
import { useContent } from '@/content';
import { KEYBOARD_ROWS, type ShabadRef } from './logic';
import { S } from './strings';

// Night mode darkens the reading screen only, whatever the app's own theme is.
export function useReadingTheme(night: boolean): Palette {
  const day = useTheme();
  const accent = useContent().content.config.accent;
  return night ? accentPalette(dark, true, accent) : day;
}

export function PothiOff() {
  const t = useTheme();
  return <View style={{ padding: 20 }}><Text style={[type.body, { color: t.ink }]}>{S.notOn}</Text></View>;
}

// The Gurmukhi letter keyboard for first-letter search. Letters are big enough to tap (44 px or more).
export function LetterKeyboard({ onKey, onBack, onClear }: { onKey: (k: string) => void; onBack: () => void; onClear: () => void }) {
  const t = useTheme();
  const key = (label: React.ReactNode, onPress: () => void, a11y: string, wide = false) => (
    <Pressable
      key={a11y}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={a11y}
      style={({ pressed }) => ({ flex: wide ? 2 : 1, minHeight: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: pressed ? t.sand : t.card, borderWidth: 1, borderColor: t.line })}
    >
      {typeof label === 'string' ? <Text style={{ fontFamily: fonts.gurmukhiBold, fontSize: 22, color: t.ink }}>{label}</Text> : label}
    </Pressable>
  );
  return (
    <View style={{ gap: 6 }} accessibilityLabel="Gurmukhi letters">
      {KEYBOARD_ROWS.map((row, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: 6 }}>{row.map((k) => key(k, () => onKey(k), k))}</View>
      ))}
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {key(<Text style={[type.label, { color: t.ink }]}>{S.space}</Text>, onClear, S.space, true)}
        {key(<Ionicons name="backspace-outline" size={22} color={t.icon} />, onBack, S.backspace, true)}
      </View>
    </View>
  );
}

// One Shabad in a list: its first line in Gurmukhi, the roman under it, and where it is.
export function ShabadRow({ r, onPress, line, right }: { r: ShabadRef; onPress: () => void; line?: string; right?: React.ReactNode }) {
  const t = useTheme();
  const where = [r.ang ? S.ang(r.ang) : '', r.raag].filter(Boolean).join(' · ');
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: t.line }}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${line || r.first}. ${where}`}
        style={({ pressed }) => ({ flex: 1, minHeight: MIN_TOUCH, paddingVertical: 12, opacity: pressed ? 0.7 : 1 })}
      >
        <Text style={{ fontFamily: fonts.gurmukhiBold, fontSize: 18, lineHeight: 30, color: t.ink }}>{line || r.first}</Text>
        {r.roman && !line ? <Text style={[type.small, { color: t.sub }]} numberOfLines={1}>{r.roman}</Text> : null}
        {where ? <Text style={[type.small, { color: t.sub }]}>{where}</Text> : null}
      </Pressable>
      {right}
    </View>
  );
}

// A row of choices, one selected (find by letters / words / Ang / raag).
export function Tabs<K extends string>({ value, options, onChange }: { value: K; options: [K, string][]; onChange: (k: K) => void }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', backgroundColor: t.card, borderRadius: 999, borderWidth: 1, borderColor: t.line, padding: 4 }} accessibilityRole="tablist">
      {options.map(([k, label]) => {
        const sel = k === value;
        return (
          <Pressable
            key={k}
            onPress={() => onChange(k)}
            accessibilityRole="tab"
            accessibilityState={{ selected: sel }} aria-selected={sel}
            style={{ flex: 1, minWidth: 0, minHeight: MIN_TOUCH, paddingHorizontal: 4, borderRadius: 999, alignItems: 'center', justifyContent: 'center', backgroundColor: sel ? t.navy : 'transparent' }}
          >
            <Text style={[type.label, { color: sel ? t.onNavy : t.ink }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// A small round icon button (44 px) used for move up / move down / remove.
export function IconButton({ icon, label, onPress, disabled, color }: { icon: IconName; label: string; onPress: () => void; disabled?: boolean; color?: string }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      hitSlop={4}
      style={({ pressed }) => ({ width: MIN_TOUCH, height: MIN_TOUCH, borderRadius: 999, alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.3 : pressed ? 0.6 : 1 })}
    >
      <Ionicons name={icon} size={22} color={color ?? t.icon} />
    </Pressable>
  );
}

export function Message({ text, retry }: { text: string; retry?: () => void }) {
  const t = useTheme();
  return (
    <View style={{ paddingVertical: 16, gap: 10 }}>
      <Text style={[type.body, { color: t.sub }]} accessibilityLiveRegion="polite">{text}</Text>
      {retry ? <Button title={S.retry} tone="ghost" onPress={retry} /> : null}
    </View>
  );
}
