// Home row: the next Sikh occasion with a countdown ("in 12 days"). Opens the calendar.
import React, { useCallback, useState } from 'react';
import { Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { type, useTheme } from '@/ui';
import { useContent } from '@/content';
import { CategoryDot, VerifyNote } from '@/calendar/EventDetail';
import { useEventReminderSync, useEvents } from '@/calendar/hooks';
import { calendarOf, countdown, formatDate, nextUp } from '@/calendar/logic';
import { HomeRow } from './HomeRow';

export default function NextUp() {
  const t = useTheme();
  const { on } = useContent();
  const events = useEvents();
  // Home is always mounted, so this keeps event reminders in step with each content refresh.
  useEventReminderSync();
  // Re-read the date when Home comes back into view, so the countdown turns over after midnight.
  const [now, setNow] = useState(() => new Date());
  useFocusEffect(useCallback(() => { setNow(new Date()); }, []));
  const next = nextUp(events, now);
  if (!on('calendar') || !next) return null;
  const { event: e, date, days } = next;
  const when = countdown(days);
  return (
    <HomeRow icon="calendar-outline" accessibilityLabel={`Next up: ${e.title}, ${e.category}, ${formatDate(date)}, ${when}${e.checked ? '' : ', date to be verified'}`} onPress={() => router.push('/calendar')}>
      <Text style={[type.small, { color: t.sub }]}>Next up, {when}</Text>
      <Text style={[type.heading, { color: t.ink }]}>{e.title}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <CategoryDot event={e} />
        <Text style={[type.small, { color: t.sub, flex: 1 }]}>{e.category} · {formatDate(date)} · {calendarOf(e.note)}</Text>
      </View>
      {!e.checked ? <View style={{ marginTop: 4 }}><VerifyNote compact /></View> : null}
    </HomeRow>
  );
}
