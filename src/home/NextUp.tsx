// Home card: the next Sikh occasion with a countdown ("in 12 days"). Opens the calendar.
import React, { useCallback, useState } from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { Card, type, useTheme } from '@/ui';
import { useContent } from '@/content';
import { CategoryDot, VerifyNote } from '@/calendar/EventDetail';
import { useEventReminderSync, useEvents } from '@/calendar/hooks';
import { countdown, formatDate, upcoming } from '@/calendar/logic';

export default function NextUp() {
  const t = useTheme();
  const { on } = useContent();
  const events = useEvents();
  // Home is always mounted, so this keeps event reminders in step with each content refresh.
  useEventReminderSync();
  // Re-read the date when Home comes back into view, so the countdown turns over after midnight.
  const [now, setNow] = useState(() => new Date());
  useFocusEffect(useCallback(() => { setNow(new Date()); }, []));
  const next = upcoming(events, now, 1)[0];
  if (!on('calendar') || !next) return null;
  const { event: e, date, days } = next;
  const when = countdown(days);
  return (
    <Card tone="mint" accessibilityLabel={`Next up: ${e.title}, ${e.category}, ${formatDate(date)}, ${when}${e.checked ? '' : ', date to be verified'}`} onPress={() => router.push('/calendar')}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Ionicons name="calendar-outline" size={16} color={t.icon} />
        <Text style={[type.overline, { color: t.ink }]}>NEXT UP</Text>
      </View>
      <Text style={[type.title, { color: t.ink, marginTop: 10 }]}>{e.title}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}>
        <CategoryDot event={e} />
        <Text style={[type.small, { color: t.sub }]}>{e.category} · {formatDate(date)}</Text>
      </View>
      {!e.checked ? <View style={{ marginTop: 6 }}><VerifyNote compact /></View> : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12 }}>
        <Ionicons name="time-outline" size={16} color={t.icon} />
        <Text style={[type.bodyStrong, { color: t.ink, flex: 1 }]}>{when}</Text>
        <Text style={[type.label, { color: t.ink }]}>Calendar</Text>
        <Ionicons name="chevron-forward" size={16} color={t.icon} />
      </View>
    </Card>
  );
}
