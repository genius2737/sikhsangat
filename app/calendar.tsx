import React from 'react';
import { Text } from 'react-native';
import { Card, H, P, Screen, type, useTheme } from '@/ui';
import { useContent } from '@/content';

// Dates are "MM-DD" (repeat yearly) or "YYYY-MM-DD" (one-off).
function nextOccurrence(d: string, now: Date): Date | null {
  const p = d.split('-').map(Number);
  if (p.length === 3) return new Date(p[0], p[1] - 1, p[2]);
  if (p.length !== 2 || p.some(isNaN)) return null;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let x = new Date(now.getFullYear(), p[0] - 1, p[1]);
  if (x < today) x = new Date(now.getFullYear() + 1, p[0] - 1, p[1]);
  return x;
}

export default function CalendarScreen() {
  const t = useTheme();
  const { content } = useContent();
  const now = new Date();
  const list = content.events
    .map((e) => ({ ...e, when: nextOccurrence(e.date, now) }))
    .filter((e) => e.when && e.when >= new Date(now.getFullYear(), now.getMonth(), now.getDate()))
    .sort((a, b) => a.when!.getTime() - b.when!.getTime());
  return (
    <Screen>
      <H>Upcoming</H>
      {list.length === 0 ? <P muted>No upcoming events.</P> : null}
      {list.map((e) => (
        <Card key={e.id}>
          <Text style={[type.heading, { color: t.ink }]}>{e.title}</Text>
          <P muted>{e.when!.toDateString()}</P>
          {e.note ? <P>{e.note}</P> : null}
        </Card>
      ))}
    </Screen>
  );
}
