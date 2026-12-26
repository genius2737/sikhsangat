import React from 'react';
import { Text, View } from 'react-native';
import { type, typo, useTheme, radius } from '@/ui';
import { dateLocale, useChrome, useChromeLang } from '@/chrome/useChrome';
import { localDate } from '@/chrome/dates';
import { HistoryDay, parseDayKey } from './logic';

const BAR_H = 64;

// Seven small bars, oldest on the left. A bar is full height at the day's goal; deep gold when the goal was met.
export function WeekBars({ days, today }: { days: HistoryDay[]; today: string }) {
  const t = useTheme();
  const ct = useChrome();
  const locale = dateLocale(useChromeLang());
  const summary = days.map((d) => `${ct('{day} {count} of {goal}', { day: label(d.day, 'long', locale), count: d.count, goal: d.goal })}${d.met ? ', ' + ct('goal reached') : ''}`).join('; ');
  return (
    <View accessible accessibilityLabel={ct('Last 7 days: {summary}', { summary })} style={{ flexDirection: 'row', justifyContent: 'space-between', width: '100%' }}>
      {days.map((d) => {
        const pct = d.goal > 0 ? Math.min(1, d.count / d.goal) : 0;
        const isToday = d.day === today;
        return (
          <View key={d.day} style={{ alignItems: 'center', flex: 1 }}>
            <Text style={[type.small, { color: t.sub, marginBottom: 4 }]} numberOfLines={1}>{d.count || '\u00a0'}</Text>
            <View style={{ width: 14, height: BAR_H, borderRadius: radius.round, backgroundColor: t.track, justifyContent: 'flex-end', overflow: 'hidden' }}>
              <View style={{ height: d.count > 0 ? Math.max(4, Math.round(BAR_H * pct)) : 0, borderRadius: radius.round, backgroundColor: d.met ? t.icon : t.gold }} />
            </View>
            <Text style={[typo('label', label(d.day, 'short', locale)), { color: isToday ? t.ink : t.sub, marginTop: 6 }]}>{label(d.day, 'short', locale)}</Text>
          </View>
        );
      })}
    </View>
  );
}

function label(day: string, style: 'short' | 'long', locale?: string) {
  const d = parseDayKey(day);
  if (!d) return day;
  return style === 'short'
    ? localDate(d, locale, { weekday: 'narrow' })
    : localDate(d, locale, { weekday: 'long', day: 'numeric', month: 'short' });
}
