// Calendar layout (feat_calendar_layout, off by default). Same events, dates and reminders as before; only how they sit:
// one navy hero with the next event and its countdown (one that is not confirmed says so) (tap opens its details), the month grid on a raised
// paper card with its own header, and each listed event led by a date tile (day and short month) instead of a bare dot.
// Colours, type, corners and space all come from @/ui; no shadow, no gradient.
import React from 'react';
import { Text, View } from 'react-native';
import { Icon } from '@/art/Icon';
import { Card, GText, radius, space, type, typo, useTheme } from '@/ui';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { countdown, dateCaution, eventTitle, formatDate, type Occurrence } from '@/calendar/logic';

// The next event, as the one navy block on the screen. The whole card is the button that opens its details.
export function NextHero({ occ, onOpen }: { occ: Occurrence; onOpen: () => void }) {
  const t = useTheme();
  const ct = useChrome();
  const { event, date, days } = occ;
  const lang = useChromeLang();
  const title = eventTitle(event, lang);
  const when = formatDate(date, { weekday: 'long', day: 'numeric', month: 'long' }, lang);
  const left = countdown(days, ct);
  const category = ct(event.category);
  const caution = dateCaution(event) ? ct(dateCaution(event)) : ''; // H11: said, never left out
  const overline = `${ct('Next').toUpperCase()} · ${category.toUpperCase()}`;
  const details = ct('Details');
  return (
    <Card tone="navy" onPress={onOpen}
      accessibilityLabel={`${ct('Next event: {title}', { title })}, ${category}, ${when}, ${left}${caution ? ', ' + caution : ''}. ${ct('Open details')}`}
      style={{ gap: space.xs }}>
      <Text style={[typo('overline', overline), { color: t.onNavySub }]}>{overline}</Text>
      <Text style={[typo('title', title), { color: t.onNavy }]}>{title}</Text>
      {event.gurmukhi && title !== event.gurmukhi ? <GText size={18}>{event.gurmukhi}</GText> : null}
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: space.md, marginTop: space.sm }}>
        <View style={{ flex: 1 }}>
          <Text style={[typo('heading', left), { color: t.accent }]}>{left}</Text>
          <Text style={[typo('small', when), { color: t.onNavySub }]}>{when}</Text>
          {caution ? <Text style={[typo('small', caution), { color: t.onNavySub }]}>{caution}</Text> : null}
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.xs, minHeight: 48 }}>
          <Text style={[typo('label', details), { color: t.accent }]}>{details}</Text>
          <Icon name="chevron-forward" size={18} color={t.accent} />
        </View>
      </View>
    </Card>
  );
}

// Day number over the short month, on a sand seat. Decorative for screen readers: the row's label already says the date.
export function DateTile({ date }: { date: Date }) {
  const t = useTheme();
  const month = formatDate(date, { month: 'short' }, useChromeLang()).toUpperCase();
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
      style={{ minWidth: 52, paddingVertical: space.xs, paddingHorizontal: 2, borderRadius: radius.chip, backgroundColor: t.sand, alignItems: 'center' }}>
      <Text style={[type.heading, { color: t.ink }]}>{date.getDate()}</Text>
      <Text style={[typo('overline', month), { color: t.sub }]}>{month}</Text>
    </View>
  );
}
