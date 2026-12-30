import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Card, GText, ListGroup, MIN_TOUCH, P, Pill, Screen, SectionTitle, showOn, type, typo, useTheme, radius } from '@/ui';
import { dateLocale, useChrome, useChromeLang } from '@/chrome/useChrome';
import { DateTile, NextHero } from '@/calendar/Layout';
import { useTextScale } from '@/display/lines';
import { useAcross } from '@/display/across';
import { LARGE_TEXT } from '@/display/logic';
import { localDate } from '@/chrome/dates';
import { Icon } from '@/art/Icon';
import { EventDetail, ReminderSwitch } from '@/calendar/EventDetail';
import { CategoryDot, ReviewNote, VerifyNote } from '@/calendar/notes';
import { useEventReminderSync, useEvents, useNow } from '@/calendar/hooks';
import { DueReminders, RemindersPanel } from '@/calendar/RemindersPanel';
import { useContent } from '@/content';
import { nanakshahiSpan } from '@/calendar/nanakshahi';
import { calendarLine, monthsLine } from '@/review/sangrand';
import { addMonths, linkedDay, type CalEvent, CATEGORIES, countdown, dateCaution, dotColor, eventsInMonth, eventTitle, FILTERS, type FilterKey, filterEvents, formatDate, monthGrid, monthTitle, nextDay, nextEvents, otherDay, upcoming, yearAdded } from '@/calendar/logic';
import { pressedState } from '@/a11y';
import { ScrollRow } from '@/ScrollRow';
import { ScopedBox, useScoped } from '@/search/Scoped';
import { TEXT_OF } from '@/search/scopes';
import { FeatureGate } from '@/page/WayOn';
import { Dropdown } from '@/dropdown/Dropdown';
import { needsDropdown } from '@/dropdown/logic';

const FIRST_NEXT = 5;
const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
// In Punjabi or Hindi the grid heads show the short day names (one Latin letter is no help there).
const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function MonthButton({ icon, label, onPress }: { icon: 'chevron-back' | 'chevron-forward'; label: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={4}
      style={({ pressed }) => [{ width: MIN_TOUCH, height: MIN_TOUCH, borderRadius: radius.round, alignItems: 'center', justifyContent: 'center' }, pressed && { opacity: 0.7 }]}>
      <Icon name={icon} size={22} color={t.icon} />
    </Pressable>
  );
}

// One row: dot, title, date and countdown; tap opens the detail sheet, the switch sets a reminder.
// `tile` (feat_calendar_layout): a date tile leads the row and the small dot moves beside the calendar line.
function EventRow({ event, date, days, onOpen, onMessage, tile }: { event: CalEvent; date: Date; days?: number; onOpen: () => void; onMessage: (m: string) => void; tile?: boolean }) {
  const t = useTheme();
  const ct = useChrome();
  const lang = useChromeLang();
  const title = eventTitle(event, lang);
  const when = formatDate(date, undefined, lang) + (days === undefined ? '' : ` · ${countdown(days, ct)}`);
  const shortWhen = formatDate(date, { weekday: 'long' }, lang) + (days === undefined ? '' : ` · ${countdown(days, ct)}`);
  const cat = ct(event.category);
  const other = otherDay(event.note, lang), otherLine = other ? ct('By the SGPC calendar: {date}', { date: other }) : '';
  const caution = dateCaution(event) ? ct(dateCaution(event)) : '';
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingRight: 12 }}>
      <Pressable onPress={onOpen} accessibilityRole="button" accessibilityLabel={[title, ct(event.category), when, otherLine, caution].filter(Boolean).join(', ')}
        style={({ pressed }) => [{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingLeft: 4, minHeight: 60, borderRadius: radius.chip }, pressed && { backgroundColor: t.sand }]}>
        {tile ? <DateTile date={date} /> : <CategoryDot event={event} size={10} />}
        <View style={{ flex: 1 }}>
          <Text style={[typo('label', title, 16), { color: t.ink }]}>{title}</Text>
          {event.gurmukhi && title !== event.gurmukhi ? <GText size={15} muted>{event.gurmukhi}</GText> : null}
          {/* What kind of day it is, and when; which calendar set the date is in its details. */}
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {tile ? <View style={{ height: typo('small', cat).lineHeight, justifyContent: 'center' }}><CategoryDot event={event} size={8} /></View> : null}
            <Text style={[typo('small', when), { color: t.sub, flexShrink: 1 }]}>{`${cat} · ${tile ? shortWhen : when}`}</Text>
          </View>
          {otherLine ? <Text style={[typo('small', otherLine), { color: t.sub }]}>{otherLine}</Text> : null}
          {event.needsReview ? <ReviewNote compact /> : !event.checked ? <VerifyNote compact /> : null}
        </View>
      </Pressable>
      <ReminderSwitch event={event} onMessage={onMessage} />
    </View>
  );
}

// A quiet line that shows or hides more.
function Fold({ open, label, onPress }: { open: boolean; label: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ expanded: open }} aria-expanded={open}
      style={({ pressed }) => ({ minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: 6, opacity: pressed ? 0.7 : 1 })}>
      <Text style={[typo('label', label), { color: t.ink, flexShrink: 1 }]}>{label}</Text>
      <Icon name={open ? 'chevron-up' : 'chevron-down'} size={18} color={t.icon} />
    </Pressable>
  );
}

// Type filter: one row of chips that scrolls sideways.
function TypeFilter({ value, onChange }: { value: FilterKey; onChange: (k: FilterKey) => void }) {
  const ct = useChrome();
  if (needsDropdown(FILTERS.length)) {
    return (
      <View style={{ marginBottom: 12 }}>
        <Dropdown label={ct('Show events of type')} value={value} choices={FILTERS.map((f) => ({ value: f.key as FilterKey, label: ct(f.label) }))} onChange={onChange} />
      </View>
    );
  }
  return (
    <ScrollRow accessibilityLabel={ct('Show events of type')}
      style={{ marginHorizontal: -20, marginBottom: 12 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}>
      {FILTERS.map((f) => <Pill key={f.key} label={ct(f.label)} active={value === f.key} onPress={() => onChange(f.key)} accessibilityLabel={ct('{label} events', { label: ct(f.label) })} />)}
    </ScrollRow>
  );
}

// Behind feat_calendar, like its tiles: an address, a saved item or a reminder cannot open it while it is off.
export default function CalendarScreenGated() {
  return <FeatureGate flag="calendar" title="Calendar"><CalendarScreen /></FeatureGate>;
}

function CalendarScreen() {
  const t = useTheme();
  const ct = useChrome();
  const lang = useChromeLang();
  const k = useTextScale(), big = k >= LARGE_TEXT, seat = Math.max(34, Math.round(25 * k)); // the round seat of a day grows with its number
  const all = useEvents();
  const { on } = useContent();
  const nsOn = on('calendar_nanakshahi'); // feat_calendar_nanakshahi
  const remindersFix = on('reminders_fix'); // feat_reminders_fix
  const across = useAcross();
  const lay = on('calendar_layout'); // feat_calendar_layout: next-event hero, grid on a card, date tiles (src/calendar/Layout.tsx)
  // ?date=YYYY-MM-DD (from a Guru's page): that month opens with the day chosen, so its events show under the grid.
  const { date: dateParam } = useLocalSearchParams<{ date?: string }>();
  const linked = linkedDay(dateParam);
  const [filter, setFilter] = useState<FilterKey>('all');
  const events = useMemo(() => filterEvents(all, filter), [all, filter]);
  useEventReminderSync();
  const now = useNow();
  const [view, setView] = useState(() => (linked ? { year: linked.year, month: linked.month } : { year: now.getFullYear(), month: now.getMonth() + 1 }));
  const [selected, setSelected] = useState<number | null>(linked ? linked.day : null);
  useEffect(() => {
    const d = linkedDay(dateParam);
    if (!d) return;
    setFilter('all'); setView({ year: d.year, month: d.month }); setSelected(d.day);
  }, [dateParam]);
  const [open, setOpen] = useState<CalEvent | null>(null);
  const [message, setMessage] = useState('');
  const [earlier, setEarlier] = useState(false);
  const [more, setMore] = useState(false); // all of the next ten, not only the first five
  const [how, setHow] = useState(false); // "About these dates"
  // feat_search_scopes: every event of the chosen type, each at its next date.
  const find = useScoped('calendar', events, TEXT_OF.event);
  // A day named in the link shows the month, not the words typed here before (M55).
  useEffect(() => { if (linkedDay(dateParam)) find.setQuery(''); }, [dateParam]); // eslint-disable-line react-hooks/exhaustive-deps
  const found = useMemo(() => (find.active ? upcoming(find.shown, now, find.shown.length) : []), [find.active, find.shown, now]);

  const byDay = useMemo(() => eventsInMonth(events, view.year, view.month), [events, view]);
  const cells = useMemo(() => monthGrid(view.year, view.month), [view]);
  const next = useMemo(() => nextEvents(events, now), [events, now]);
  const hero = useMemo(() => (lay ? nextDay(events, now) : undefined), [lay, events, now]);
  const shownCats = useMemo(() => CATEGORIES.filter((c) => [...byDay.values()].some((evs) => evs.some((e) => e.category === c))), [byDay]);
  const isThisMonth = view.year === now.getFullYear() && view.month === now.getMonth() + 1;
  const go = (delta: number) => { setView((v) => addMonths(v.year, v.month, delta)); setSelected(null); };
  const dayEvents = selected ? byDay.get(selected) ?? [] : [];
  const selLine = selected ? calendarLine(new Date(view.year, view.month - 1, selected), ct, lang) : '';
  const selMonths = selected ? monthsLine(new Date(view.year, view.month - 1, selected), ct, lang) : '';
  const span = nsOn ? nanakshahiSpan(view.year, view.month) : null;
  const spanText = span ? (lang === 'pa' ? span.pa : lang === 'hi' ? span.hi : span.latin) : '';
  const monthList = useMemo(() => [...byDay].sort(([a], [b]) => a - b).flatMap(([day, evs]) => evs.map((event) => ({ event, date: new Date(view.year, view.month - 1, day) }))), [byDay, view]);
  const today = ct('Today: {date}', { date: formatDate(now, { weekday: 'long', day: 'numeric', month: 'long' }, lang) }), todayLine = calendarLine(now, ct, lang);
  // The days of this month that have passed wait behind one row, so the list begins with what is still to come.
  const past = isThisMonth ? monthList.filter((o) => o.date.getDate() < now.getDate()).length : 0;
  const monthShown = earlier ? monthList : monthList.slice(past);
  // A day of this month stands in the month's own list, so it is not told a second time under Coming up.
  const list = nsOn && isThisMonth ? next.filter((o) => !monthList.some((m) => m.event.id === o.event.id && m.date.getTime() === o.date.getTime())) : next;
  const noYear = all.length > 0 && !yearAdded(all, view.year); // L9: said in words, not an empty grid
  const weeks = Array.from({ length: cells.slice(35).some(Boolean) ? 6 : 5 }, (_, w) => cells.slice(w * 7, w * 7 + 7));

  // feat_calendar_layout: the grid sits on a paper card, so its dots and today ring are measured against the card.
  const surface = lay ? t.card : t.bg;
  const todayRing = lay ? showOn(t.accent, [t.card]) : t.accent;

  const header = (<>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <MonthButton icon="chevron-back" label={ct('Previous month')} onPress={() => go(-1)} />
        <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={[typo(lay ? 'heading' : 'title', monthTitle(view.year, view.month, lang)), { color: t.ink, flex: 1, textAlign: 'center' }]}>{monthTitle(view.year, view.month, lang)}</Text>
        <MonthButton icon="chevron-forward" label={ct('Next month')} onPress={() => go(1)} />
      </View>
      {span ? (
        <View style={{ alignItems: 'center', marginBottom: 8 }}>
          <Text style={[typo('small', ct('Nanakshahi: {date}', { date: spanText })), { color: t.sub }]}>{ct('Nanakshahi: {date}', { date: spanText })}</Text>
          {lang === 'pa' ? null : <GText size={16} muted>{span.gurmukhi}</GText>}
        </View>
      ) : null}
      {!isThisMonth ? (
        <View style={{ alignItems: 'center', marginBottom: 8 }}>
          <Pill label={ct('Today')} icon="today-outline" onPress={() => { setView({ year: now.getFullYear(), month: now.getMonth() + 1 }); setSelected(null); }} />
        </View>
      ) : null}
  </>);

  const grid = (<>
        <View style={{ flexDirection: 'row' }}>
          {WEEKDAYS.map((d, i) => {
            // At large text seven short names do not fit beside each other (61 px in a 47 px column): the first letter, as in English.
            const head = lang === 'en' ? d : big ? localDate(new Date(2026, 1, 1 + i), dateLocale(lang), { weekday: 'narrow' }) : ct(WEEKDAY_SHORT[i]);
            return <Text key={i} accessibilityLabel={ct(WEEKDAY_NAMES[i])} numberOfLines={1} style={[typo('label', head), { flex: 1, textAlign: 'center', color: t.sub, paddingVertical: 6 }]}>{head}</Text>;
          })}
        </View>
        {weeks.map((week, w) => (
          <View key={w} style={{ flexDirection: 'row' }}>
            {week.map((day, i) => {
              if (!day) return <View key={i} style={{ flex: 1, minHeight: 48 }} />;
              const evs = byDay.get(day) ?? [];
              const today = isThisMonth && day === now.getDate();
              const sel = selected === day;
              const date = new Date(view.year, view.month - 1, day);
              const label = [formatDate(date, { weekday: 'long', day: 'numeric', month: 'long' }, lang), today ? ct('Today') : '', ...(evs.length ? evs.map((e) => eventTitle(e, lang)) : [ct('No events')])].filter(Boolean).join(', ');
              return (
                <Pressable key={i} onPress={() => setSelected(sel ? null : day)} disabled={!evs.length} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: sel, disabled: !evs.length }} {...pressedState(sel)}
                  style={{ flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center' }}>
                  <View style={{ width: '100%', maxWidth: seat, height: seat, borderRadius: radius.round, alignItems: 'center', justifyContent: 'center', backgroundColor: sel ? t.primary : 'transparent', borderWidth: today && !sel ? 2 : 0, borderColor: todayRing }}>
                    <Text style={[evs.length ? type.bodyStrong : type.body, { color: sel ? t.onPrimary : t.ink }]}>{day}</Text>
                  </View>
                  <View style={{ flexDirection: 'row', gap: 2, height: 6, marginTop: 1 }}>
                    {evs.slice(0, 3).map((e) => <CategoryDot key={e.id} event={e} size={7} on={lay ? 'card' : 'page'} />)}
                  </View>
                </Pressable>
              );
            })}
          </View>
        ))}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 16, rowGap: 4, paddingTop: 8 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {shownCats.map((c) => (
            <View key={c} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <View style={{ width: 8, height: 8, borderRadius: radius.round, backgroundColor: dotColor(c, [surface]) }} />
              <Text style={[typo('small', ct(c)), { color: t.sub }]}>{ct(c)}</Text>
            </View>
          ))}
        </View>
  </>);

  return (
    <Screen grid>
      {remindersFix ? <DueReminders /> : null}
      <Text accessibilityRole="header" style={[typo('heading', today), { color: t.ink }]}>{today}</Text>
      <Text style={[typo('small', todayLine), { color: t.sub, marginBottom: 12 }]}>{todayLine}</Text>
      {lay && hero && !find.active ? <NextHero occ={hero} onOpen={() => setOpen(hero.event)} /> : null}
      {lay ? null : header}

      {/* The month first, then the type of day and the search, which go with the lists. The box keeps its place in the page while
          words are typed: only the month above it goes away. */}
      <View style={across && { flexDirection: 'row', alignItems: 'flex-start', gap: 24 }}>
      {find.active ? null : <View style={across && { flex: 1 }}>
      {lay ? (
        <Card style={{ paddingHorizontal: 8, paddingTop: 8 }}>
          {header}
          {grid}
        </Card>
      ) : (
        <View style={{ borderColor: t.line, borderBottomWidth: 1, paddingBottom: 12, marginBottom: 12 }}>
          {grid}
        </View>
      )}
      </View>}
      {/* A computer window: the days of the month beside the month, not far under it. */}
      <View key="lists" style={across && { flex: 1 }}>
      {selected && dayEvents.length && !find.active ? (
        <>
          <SectionTitle title={formatDate(new Date(view.year, view.month - 1, selected), { weekday: 'long', day: 'numeric', month: 'long' }, lang)} action={ct('Clear')} onAction={() => setSelected(null)} />
          <Text style={[typo('small', selLine), { color: t.sub }]}>{selLine}</Text>
          <Text style={[typo('small', selMonths), { color: t.sub, marginBottom: 8 }]}>{selMonths}</Text>
          <ListGroup>
            {dayEvents.map((e) => <EventRow key={e.id} event={e} date={new Date(view.year, view.month - 1, selected)} onOpen={() => setOpen(e)} onMessage={setMessage} tile={lay} />)}
          </ListGroup>
          <View style={{ height: 16 }} />
        </>
      ) : null}
      <TypeFilter value={filter} onChange={(k) => { setFilter(k); setSelected(null); }} />
      {find.on ? <ScopedBox scope="calendar" query={find.query} setQuery={find.setQuery} count={find.active ? found.length : null} /> : null}

      {message ? <Text accessibilityLiveRegion="polite" style={[typo('small', ct(message)), { color: t.sub, marginBottom: 8 }]}>{ct(message)}</Text> : null}
      {noYear ? <View accessibilityLiveRegion="polite"><P muted>{ct('Dates for this year are not added yet.')}</P></View> : null}

      {find.active ? (found.length ? (
        <ListGroup>
          {found.map((o) => <EventRow key={o.event.id} event={o.event} date={o.date} days={o.days} onOpen={() => setOpen(o.event)} onMessage={setMessage} tile={lay} />)}
        </ListGroup>
      ) : null) : (<>
      {nsOn ? (
        <>
          <SectionTitle title={ct('Events in {month}', { month: monthTitle(view.year, view.month, lang) })} />
          {monthList.length === 0 ? noYear ? null : <P muted>{filter === 'all' ? ct('No events this month.') : ct('No events of this type this month.')}</P> : (<>
            {past ? <Fold open={earlier} onPress={() => setEarlier(!earlier)} label={earlier ? ct('Hide the days that have passed') : ct('Show the days that have passed ({n})', { n: past })} /> : null}
            {monthShown.length ? <ListGroup>
              {monthShown.map((o) => <EventRow key={o.event.id} event={o.event} date={o.date} days={isThisMonth && o.date.getDate() >= now.getDate() ? o.date.getDate() - now.getDate() : undefined} onOpen={() => setOpen(o.event)} onMessage={setMessage} tile={lay} />)}
            </ListGroup> : <P muted>{ct('Nothing more this month.')}</P>}
          </>)}
        </>
      ) : null}

      {list.length || !next.length ? <SectionTitle title={ct('Coming up')} /> : null}
      {next.length === 0 ? <P muted>{filter === 'all' ? ct('No upcoming events.') : ct('No upcoming events of this type.')}</P> : list.length ? (
        <ListGroup>
          {(more ? list : list.slice(0, FIRST_NEXT)).map((o) => <EventRow key={o.event.id} event={o.event} date={o.date} days={o.days} onOpen={() => setOpen(o.event)} onMessage={setMessage} tile={lay} />)}
        </ListGroup>
      ) : null}
      {!more && list.length > FIRST_NEXT ? <Fold open={false} onPress={() => setMore(true)} label={ct('Show more')} /> : null}
      </>)}
      </View>
      </View>
      {remindersFix ? <RemindersPanel events={all} /> : null}
      <Fold open={how} onPress={() => setHow(!how)} label={ct('About these dates')} />
      {how ? <P muted>{ct('Today in each calendar: {months}', { months: monthsLine(now, ct, lang) })}</P> : null}
      {how ? <P muted style={{ marginTop: 8 }}>
        {ct('Dates are the day in India. Main calendar: Nanakshahi (2003), with the Bikrami date given beside it. Gurpurabs follow the 2003 Nanakshahi calendar; Puranmashi, Masya, Panchami and other lunar days are worked out by the app from the sun and moon. Where calendars differ, the event says so and gives the other date: please confirm with your local Gurdwara.') + (remindersFix ? '' : ' ' + ct('The switch reminds you at 8 AM the day before.'))}
      </P> : null}

      <EventDetail event={open} onClose={() => setOpen(null)} />
    </Screen>
  );
}
