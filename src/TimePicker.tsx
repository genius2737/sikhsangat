import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { MIN_TOUCH, type, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';

// Hour and minute, each with up/down buttons. Minutes move in 5s.
export function TimePicker({ label, hour, minute, onChange }: { label: string; hour: number; minute: number; onChange: (h: number, m: number) => void }) {
  const t = useTheme();
  const hourBy = (d: number) => onChange((hour + d + 24) % 24, minute);
  const minuteBy = (d: number) => onChange(hour, d > 0 ? (Math.floor(minute / 5) * 5 + 5) % 60 : minute % 5 ? Math.floor(minute / 5) * 5 : (minute + 55) % 60);
  const twelve = `${hour % 12 || 12}:${String(minute).padStart(2, '0')} ${hour < 12 ? 'am' : 'pm'}`;
  const column = (name: string, value: number, by: (d: number) => void) => (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={`${label} ${name}`}
      accessibilityValue={{ text: String(value) }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => by(e.nativeEvent.actionName === 'increment' ? 1 : -1)}
      style={{ alignItems: 'center' }}
    >
      <Pressable onPress={() => by(1)} accessibilityRole="button" accessibilityLabel={`${label} ${name}, later`} hitSlop={4} style={{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="chevron-up" size={22} color={t.icon} />
      </Pressable>
      <Text style={[type.title, { color: t.ink, fontSize: 30, lineHeight: 38 }]}>{String(value).padStart(2, '0')}</Text>
      <Pressable onPress={() => by(-1)} accessibilityRole="button" accessibilityLabel={`${label} ${name}, earlier`} hitSlop={4} style={{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="chevron-down" size={22} color={t.icon} />
      </Pressable>
    </View>
  );
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 }}>
      {column('hour', hour, hourBy)}
      <Text style={[type.title, { color: t.ink, fontSize: 30, lineHeight: 38 }]}>:</Text>
      {column('minute', minute, minuteBy)}
      <Text style={[type.body, { color: t.sub, marginLeft: 8 }]}>{twelve}</Text>
    </View>
  );
}
