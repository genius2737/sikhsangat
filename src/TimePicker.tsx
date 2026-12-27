import React from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import { MIN_TOUCH, type, typo, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { useChrome } from '@/chrome/useChrome';
import { keyStep, stepHour, stepMinute, type Time } from '@/timeStep';

// "4:00 am", the way a clock is read aloud.
export const twelveHour = (ct: (en: string, values?: Record<string, string>) => string, hour: number, minute: number) =>
  ct(hour < 12 ? '{time} am' : '{time} pm', { time: `${hour % 12 || 12}:${String(minute).padStart(2, '0')}` });

// Hour and minute, each with up/down buttons. Minutes move in 5s and take the hour with them (src/timeStep.ts).
export function TimePicker({ label, hour, minute, onChange }: { label: string; hour: number; minute: number; onChange: (h: number, m: number) => void }) {
  const t = useTheme();
  const ct = useChrome();
  const now: Time = { hour, minute };
  const put = (n: Time) => onChange(n.hour, n.minute);
  const twelve = twelveHour(ct, hour, minute);
  const column = (dial: 'hour' | 'minute') => {
    const value = now[dial];
    const by = (d: 1 | -1) => put(dial === 'hour' ? stepHour(now, d) : stepMinute(now, d));
    const name = ct(dial === 'hour' ? '{label} hour' : '{label} minute', { label });
    // On the website the dial is a spin button of its own: Tab reaches it, the arrow keys move it, and a screen reader hears
    // the whole time after each step (critique M56; a phone's screen reader uses the adjustable role below).
    const web = Platform.OS === 'web' ? {
      role: 'spinbutton', tabIndex: 0, 'aria-label': name, 'aria-valuemin': 0, 'aria-valuemax': dial === 'hour' ? 23 : 59, 'aria-valuenow': value, 'aria-valuetext': twelve,
      onKeyDown: (e: { key?: string; nativeEvent?: { key?: string }; preventDefault?: () => void }) => {
        const next = keyStep(e.nativeEvent?.key ?? e.key, dial, now);
        if (next) { e.preventDefault?.(); put(next); }
      },
    } : { accessibilityRole: 'adjustable', accessibilityValue: { text: twelve } };
    const arrow = (d: 1 | -1) => (
      <Pressable onPress={() => by(d)} accessibilityRole="button" accessibilityLabel={ct(d > 0 ? '{name}, later' : '{name}, earlier', { name })} hitSlop={4} style={{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={d > 0 ? 'chevron-up' : 'chevron-down'} size={22} color={t.icon} />
      </Pressable>
    );
    return (
      <View
        accessible
        accessibilityLabel={name}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) => by(e.nativeEvent.actionName === 'increment' ? 1 : -1)}
        style={{ alignItems: 'center' }}
        {...(web as object)}
      >
        {arrow(1)}
        <Text style={[type.title, { color: t.ink, fontSize: 30, lineHeight: 38 }]}>{String(value).padStart(2, '0')}</Text>
        {arrow(-1)}
      </View>
    );
  };
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginTop: 4 }}>
      {column('hour')}
      <Text style={[type.title, { color: t.ink, fontSize: 30, lineHeight: 38 }]}>:</Text>
      {column('minute')}
      <Text style={[typo('body', twelve), { color: t.sub, marginLeft: 8 }]}>{twelve}</Text>
    </View>
  );
}
