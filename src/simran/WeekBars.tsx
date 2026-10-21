import React from 'react';
import { Text, View } from 'react-native';
import { type, useTheme } from '@/ui';
import { HistoryDay, parseDayKey } from './logic';

const BAR_H = 64;

// Seven small bars, oldest on the left. A bar is full height at the day's goal; marigold when the goal was met.
export function WeekBars({ days, today }: { days: HistoryDay[]; today: string }) {
  const t = useTheme();
  const summary = days.map((d) => `${label(d.day, 'long')} ${d.count} of ${d.goal}${d.met ? ', goal reached' : ''}`).join('; ');
  return (
    <View accessible accessibilityLabel={`Last 7 days: ${summary}`} style={{ flexDirection: 'row', justifyContent: 'space-between', width: '100%' }}>
      {days.map((d) => {
        const pct = d.goal > 0 ? Math.min(1, d.count / d.goal) : 0;
        const isToday = d.day === today;
        return (
          <View key={d.day} style={{ alignItems: 'center', flex: 1 }}>
            <Text style={[type.small, { color: t.onNavySub, fontSize: 11, marginBottom: 4 }]} numberOfLines={1}>{d.count || ''}</Text>
            <View style={{ width: 18, height: BAR_H, borderRadius: 9, backgroundColor: 'rgba(245,239,228,0.12)', justifyContent: 'flex-end', overflow: 'hidden' }}>
              <View style={{ height: d.count > 0 ? Math.max(4, Math.round(BAR_H * pct)) : 0, borderRadius: 9, backgroundColor: d.met ? t.accent : 'rgba(242,177,52,0.45)' }} />
            </View>
            <Text style={[type.label, { color: isToday ? t.accent : t.onNavySub, fontSize: 12, marginTop: 6 }]}>{label(d.day, 'short')}</Text>
          </View>
        );
      })}
    </View>
  );
}

function label(day: string, style: 'short' | 'long') {
  const d = parseDayKey(day);
  if (!d) return day;
  return style === 'short'
    ? d.toLocaleDateString(undefined, { weekday: 'narrow' })
    : d.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' });
}
