import React, { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { GText, ListGroup, MIN_TOUCH, P, Pill, Screen, SectionTitle, type, useTheme } from '@/ui';
import { CategoryDot, EventDetail, ReminderSwitch, ReviewNote, VerifyNote } from '@/calendar/EventDetail';
import { useEventReminderSync, useEvents } from '@/calendar/hooks';
import { addMonths, type CalEvent, CATEGORIES, CATEGORY_COLOR, countdown, eventsInMonth, FILTERS, type FilterKey, filterEvents, formatDate, monthGrid, monthTitle, NEXT_COUNT, nextEvents } from '@/calendar/logic';
import { pressedState } from '@/a11y';

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function MonthButton({ icon, label, onPress }: { icon: 'chevron-back' | 'chevron-forward'; label: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={4}
      style={({ pressed }) => [{ width: MIN_TOUCH, height: MIN_TOUCH, borderRadius: MIN_TOUCH / 2, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: t.line, backgroundColor: t.card }, pressed && { opacity: 0.7 }]}>
      <Ionicons name={icon} size={20} color={t.ink} />
    </Pressable>
  );
}

// One row: dot, title, date and countdown; tap opens the detail sheet, the switch sets a reminder.
function EventRow({ event, date, days, onOpen, onMessage }: { event: CalEvent; date: Date; days?: number; onOpen: () => void; onMessage: (m: string) => void }) {
  const t = useTheme();
  const when = formatDate(date) + (days === undefined ? '' : ` · ${countdown(days)}`);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingRight: 12 }}>
      <Pressable onPress={onOpen} accessibilityRole="button" accessibilityLabel={`${event.title}, ${event.category}, ${when}${event.needsReview ? ', day to be confirmed with your Gurdwara' : event.checked ? '' : ', date to be verified'}`}
        style={({ pressed }) => [{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingLeft: 16, minHeight: 60 }, pressed && { backgroundColor: t.bg }]}>
        <CategoryDot event={event} size={10} />
        <View style={{ flex: 1 }}>
          <Text style={[type.label, { color: t.ink, fontSize: 16 }]}>{event.title}</Text>
          {event.gurmukhi ? <GText size={15} muted>{event.gurmukhi}</GText> : null}
          <Text style={[type.small, { color: t.sub }]}>{when}</Text>
          {event.needsReview ? <ReviewNote compact /> : !event.checked ? <VerifyNote compact /> : null}
        </View>
      </Pressable>
      <ReminderSwitch event={event} onMessage={onMessage} />
    </View>
  );
}

// Type filter: one row of chips that scrolls sideways.
function TypeFilter({ value, onChange }: { value: FilterKey; onChange: (k: FilterKey) => void }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} accessibilityLabel="Show events of type"
      style={{ marginHorizontal: -20, marginBottom: 12 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}>
      {FILTERS.map((f) => <Pill key={f.key} label={f.label} active={value === f.key} onPress={() => onChange(f.key)} accessibilityLabel={`${f.label} events`} />)}
    </ScrollView>
  );
}

export default function CalendarScreen() {
  const t = useTheme();
  const all = useEvents();
  const [filter, setFilter] = useState<FilterKey>('all');
  const events = useMemo(() => filterEvents(all, filter), [all, filter]);
  useEventReminderSync();
  const [now, setNow] = useState(() => new Date());
  useFocusEffect(useCallback(() => { setNow(new Date()); }, []));
  const [view, setView] = useState(() => ({ year: now.getFullYear(), month: now.getMonth() + 1 }));
  const [selected, setSelected] = useState<number | null>(null);
  const [open, setOpen] = useState<CalEvent | null>(null);
  const [message, setMessage] = useState('');

  const byDay = useMemo(() => eventsInMonth(events, view.year, view.month), [events, view]);
  const cells = useMemo(() => monthGrid(view.year, view.month), [view]);
  const list = useMemo(() => nextEvents(events, now), [events, now]);
  const shownCats = useMemo(() => CATEGORIES.filter((c) => [...byDay.values()].some((evs) => evs.some((e) => e.category === c))), [byDay]);
  const isThisMonth = view.year === now.getFullYear() && view.month === now.getMonth() + 1;
  const go = (delta: number) => { setView((v) => addMonths(v.year, v.month, delta)); setSelected(null); };
  const dayEvents = selected ? byDay.get(selected) ?? [] : [];
  const weeks = Array.from({ length: cells.slice(35).some(Boolean) ? 6 : 5 }, (_, w) => cells.slice(w * 7, w * 7 + 7));

  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <MonthButton icon="chevron-back" label="Previous month" onPress={() => go(-1)} />
        <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={[type.title, { color: t.ink, flex: 1, textAlign: 'center' }]}>{monthTitle(view.year, view.month)}</Text>
        <MonthButton icon="chevron-forward" label="Next month" onPress={() => go(1)} />
      </View>
      {!isThisMonth ? (
        <View style={{ alignItems: 'center', marginBottom: 8 }}>
          <Pill label="Today" icon="today-outline" onPress={() => { setView({ year: now.getFullYear(), month: now.getMonth() + 1 }); setSelected(null); }} />
        </View>
      ) : null}

      <TypeFilter value={filter} onChange={(k) => { setFilter(k); setSelected(null); }} />

      <View style={{ backgroundColor: t.card, borderColor: t.line, borderWidth: 1, borderRadius: 20, padding: 8, marginBottom: 12 }}>
        <View style={{ flexDirection: 'row' }}>
          {WEEKDAYS.map((d, i) => (
            <Text key={i} accessibilityLabel={WEEKDAY_NAMES[i]} style={[type.overline, { flex: 1, textAlign: 'center', color: t.sub, paddingVertical: 6 }]}>{d}</Text>
          ))}
        </View>
        {weeks.map((week, w) => (
          <View key={w} style={{ flexDirection: 'row' }}>
            {week.map((day, i) => {
              if (!day) return <View key={i} style={{ flex: 1, height: 48 }} />;
              const evs = byDay.get(day) ?? [];
              const today = isThisMonth && day === now.getDate();
              const sel = selected === day;
              const date = new Date(view.year, view.month - 1, day);
              const label = `${formatDate(date, { weekday: 'long', day: 'numeric', month: 'long' })}${today ? ', today' : ''}${evs.length ? `, ${evs.map((e) => e.title).join(', ')}` : ', no events'}`;
              return (
                <Pressable key={i} onPress={() => setSelected(sel ? null : day)} disabled={!evs.length} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: sel, disabled: !evs.length }} {...pressedState(sel)}
                  style={{ flex: 1, height: 48, alignItems: 'center', justifyContent: 'center' }}>
                  <View style={{ width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: sel ? t.primary : 'transparent', borderWidth: today && !sel ? 2 : 0, borderColor: t.accent }}>
                    <Text style={[evs.length ? type.bodyStrong : type.body, { color: sel ? t.onPrimary : t.ink }]}>{day}</Text>
                  </View>
                  <View style={{ flexDirection: 'row', gap: 2, height: 6, marginTop: 1 }}>
                    {evs.slice(0, 3).map((e) => <CategoryDot key={e.id} event={e} size={5} />)}
                  </View>
                </Pressable>
              );
            })}
          </View>
        ))}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 16, rowGap: 4, paddingTop: 8 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {shownCats.map((c) => (
            <View key={c} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: CATEGORY_COLOR[c] }} />
              <Text style={[type.small, { color: t.sub }]}>{c}</Text>
            </View>
          ))}
        </View>
      </View>

      {message ? <Text accessibilityLiveRegion="polite" style={[type.small, { color: t.sub, marginBottom: 8 }]}>{message}</Text> : null}

      {selected && dayEvents.length ? (
        <>
          <SectionTitle title={formatDate(new Date(view.year, view.month - 1, selected), { weekday: 'long', day: 'numeric', month: 'long' })} action="Clear" onAction={() => setSelected(null)} />
          <ListGroup>
            {dayEvents.map((e) => <EventRow key={e.id} event={e} date={new Date(view.year, view.month - 1, selected)} onOpen={() => setOpen(e)} onMessage={setMessage} />)}
          </ListGroup>
        </>
      ) : null}

      <SectionTitle title={`Next ${NEXT_COUNT}`} />
      {list.length === 0 ? <P muted>{filter === 'all' ? 'No upcoming events.' : 'No upcoming events of this type.'}</P> : (
        <ListGroup>
          {list.map((o) => <EventRow key={o.event.id} event={o.event} date={o.date} days={o.days} onOpen={() => setOpen(o.event)} onMessage={setMessage} />)}
        </ListGroup>
      )}
      <P muted style={{ marginTop: 12 }}>
        Dates are the day in India. Gurpurabs follow the 2003 Nanakshahi calendar; Puranmashi, Masya, Panchami and other lunar days are worked out by the app from the sun and moon. Where calendars differ, the event says so and gives the other date: please confirm with your local Gurdwara. The switch reminds you at 8 AM the day before.
      </P>

      <EventDetail event={open} onClose={() => setOpen(null)} />
    </Screen>
  );
}
