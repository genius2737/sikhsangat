// A month of days; a small lamp marks each day a paath or mala was done. A day without one is just a day: nothing marks
// it as missed.
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Icon } from '@/art/Icon';
import { MIN_TOUCH, radius, type, typo, useTheme } from '@/ui';
import { localDate } from '@/chrome/dates';
import { dateLocale, useChromeLang } from '@/chrome/useChrome';
import { useTextScale } from '@/display/lines';
import { LARGE_TEXT } from '@/display/logic';
import type { Words } from './strings';

const pad = (n: number) => String(n).padStart(2, '0');

export function Calendar({ days, today, words: w }: { days: string[]; today: string; words: Words }) {
  const t = useTheme();
  const lang = useChromeLang();
  const big = useTextScale() >= LARGE_TEXT; // seven short names no longer fit across: their first letter
  const [back, setBack] = useState(0); // months before this one
  const done = new Set(days);
  const first = new Date(Date.UTC(+today.slice(0, 4), +today.slice(5, 7) - 1 - back, 1));
  const y = first.getUTCFullYear(), m = first.getUTCMonth();
  const length = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const cells: (number | null)[] = [...Array((first.getUTCDay() + 6) % 7).fill(null), ...Array.from({ length }, (_, i) => i + 1)];
  // Back as far as the earliest day done.
  const canBack = !!days.length && days[0] < `${y}-${pad(m + 1)}-01`;
  const title = `${w.months[m]} ${y}`;
  const cell = { width: `${100 / 7}%` as const };
  const arrow = (label: string, icon: 'chevron-back' | 'chevron-forward', disabled: boolean, go: () => void) => (
    <Pressable onPress={go} disabled={disabled} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }}
      style={{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.35 : 1 }}>
      <Icon name={icon} size={20} color={t.icon} />
    </Pressable>
  );
  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        {arrow(w.prevMonth, 'chevron-back', !canBack, () => setBack(back + 1))}
        <Text accessibilityLiveRegion="polite" style={[typo('heading', title), { flex: 1, textAlign: 'center', color: t.ink }]}>{title}</Text>
        {arrow(w.nextMonth, 'chevron-forward', back === 0, () => setBack(back - 1))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {w.weekdays.map((d, i) => {
          const head = big ? localDate(new Date(2026, 1, 2 + i), dateLocale(lang), { weekday: 'narrow' }) : d;
          return <Text key={d} accessibilityLabel={d} style={[typo('small', head), cell, { textAlign: 'center', color: t.sub }]}>{head}</Text>;
        })}
        {cells.map((n, i) => {
          if (n === null) return <View key={`x${i}`} style={cell} />;
          const key = `${y}-${pad(m + 1)}-${pad(n)}`, lit = done.has(key);
          return (
            <View key={key} style={[cell, { padding: 2 }]} accessible accessibilityLabel={`${n} ${w.months[m]}${lit ? `, ${w.done}` : ''}`}>
              <View style={{ minHeight: 46, alignItems: 'center', justifyContent: 'center', borderRadius: radius.chip, backgroundColor: lit ? t.sand : 'transparent', borderWidth: 1, borderColor: key === today ? t.gold : 'transparent' }}>
                <Text style={[type.small, { color: key > today ? t.sub : t.ink }]}>{n}</Text>
                <View style={{ height: 14 }}>{lit ? <Icon name="diya" size={14} color={t.icon} /> : null}</View>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}
