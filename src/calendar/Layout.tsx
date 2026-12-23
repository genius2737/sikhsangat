// Calendar layout (feat_calendar_layout, off by default). Same events, dates and reminders as before; only how they sit:
// one navy hero with the next confirmed event and its countdown (tap opens its details), the month grid on a raised
// paper card with its own header, and each listed event led by a date tile (day and short month) instead of a bare dot.
// Colours, type, corners and space all come from @/ui; no shadow, no gradient.
import React from 'react';
import { Text, View } from 'react-native';
import { Icon } from '@/art/Icon';
import { Card, GText, radius, space, type, useTheme } from '@/ui';
import { countdown, formatDate, type Occurrence } from '@/calendar/logic';

// The next confirmed event, as the one navy block on the screen. The whole card is the button that opens its details.
export function NextHero({ occ, onOpen }: { occ: Occurrence; onOpen: () => void }) {
  const t = useTheme();
  const { event, date, days } = occ;
  const when = formatDate(date, { weekday: 'long', day: 'numeric', month: 'long' });
  const left = countdown(days);
  return (
    <Card tone="navy" onPress={onOpen}
      accessibilityLabel={`Next event: ${event.title}, ${event.category}, ${when}, ${left}${event.needsReview ? ', day to be confirmed with your Gurdwara' : ''}. Open details`}
      style={{ gap: space.xs }}>
      <Text style={[type.overline, { color: t.onNavySub }]}>{`NEXT · ${event.category.toUpperCase()}`}</Text>
      <Text style={[type.title, { color: t.onNavy }]}>{event.title}</Text>
      {event.gurmukhi ? <GText size={18}>{event.gurmukhi}</GText> : null}
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: space.md, marginTop: space.sm }}>
        <View style={{ flex: 1 }}>
          <Text style={[type.heading, { color: t.accent }]}>{left}</Text>
          <Text style={[type.small, { color: t.onNavySub }]}>{when}</Text>
          {event.needsReview ? <Text style={[type.small, { color: t.onNavySub }]}>Day to be confirmed with your Gurdwara</Text> : null}
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.xs, minHeight: 48 }}>
          <Text style={[type.label, { color: t.accent }]}>Details</Text>
          <Icon name="chevron-forward" size={18} color={t.accent} />
        </View>
      </View>
    </Card>
  );
}

// Day number over the short month, on a sand seat. Decorative for screen readers: the row's label already says the date.
export function DateTile({ date }: { date: Date }) {
  const t = useTheme();
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
      style={{ width: 52, paddingVertical: space.xs, borderRadius: radius.chip, backgroundColor: t.sand, alignItems: 'center' }}>
      <Text style={[type.heading, { color: t.ink }]}>{date.getDate()}</Text>
      <Text style={[type.overline, { color: t.sub }]}>{formatDate(date, { month: 'short' }).toUpperCase()}</Text>
    </View>
  );
}
