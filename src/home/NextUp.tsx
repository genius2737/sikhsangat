// Home row: the next Sikh occasion with a countdown ("in 12 days"), or, for a main day no granthi has confirmed yet, "date
// to be confirmed" in its place (H11, src/home/today.ts homeNextUp). Opens the calendar.
import React from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { useTheme, typo } from '@/ui';
import { useContent } from '@/content';
import { CategoryDot, ReviewNote } from '@/calendar/notes';
import { useEventReminderSync, useEvents, useNow } from '@/calendar/hooks';
import { calendarOf, countdown, eventTitle, formatDate } from '@/calendar/logic';
import { localDate } from '@/chrome/dates';
import { HomeRow } from './HomeRow';
import { homeNextUp } from './today';
import { dateLocale, useChrome, useChromeLang } from '@/chrome/useChrome';

// `always` (the Today block, feat_home_today): shown even while the Calendar is off, because a day is either checked
// (the published SGPC jantri gives the same day) or said to be waiting. Then it is plain information: the Calendar screen is not offered.
export default function NextUp({ always = false }: { always?: boolean }) {
  const t = useTheme();
  const ct = useChrome();
  const lang = useChromeLang();
  const { on } = useContent();
  const events = useEvents();
  // Home is always mounted, so this keeps event reminders in step with each content refresh.
  useEventReminderSync();
  // Re-read the date when Home comes back into view or the app comes back to the front, so the countdown turns over
  // after midnight (src/calendar/hooks.ts useNow).
  const now = useNow();
  const next = homeNextUp(events, now);
  const calendar = on('calendar');
  if ((!calendar && !always) || !next) return null;
  const { event: e, date, days, confirmed } = next;
  const when = !confirmed ? ct('date to be confirmed') : lang === 'en' ? countdown(days) : days === 0 ? ct('Today') : days === 1 ? ct('Tomorrow') : ct(days < 0 ? '{n} days ago' : 'in {n} days', { n: Math.abs(days) });
  // In Punjabi the event is named by its own Gurmukhi title, in Hindi by the draft of src/chrome/pageStrings.ts, where there is one.
  const title = eventTitle(e, lang);
  // The note below the day already says that it is to be confirmed: once is enough.
  const head = e.needsReview ? ct('Coming up') : ct('Next up, {when}', { when });
  // `date` is the day itself (a Date at local midnight), so it is formatted as it is in every language.
  const day = lang === 'en' ? formatDate(date) : localDate(date, dateLocale(lang), { day: 'numeric', month: 'long' });
  const category = ct(e.category);
  const which = `${category} · ${day} · ${calendarOf(e.note, ct, lang)}`;
  // Read aloud after the date; English (also a word still waiting for its draft) stays lower case after the comma, as before.
  const caution = e.needsReview ? ct('Day to be confirmed with your Gurdwara') : '';
  const spokenCaution = caution ? ', ' + (/^[\x20-\x7E]+$/.test(caution) ? caution.charAt(0).toLowerCase() + caution.slice(1) : caution) : '';
  return (
    <HomeRow icon="calendar-outline" accessibilityLabel={`${head}: ${title}, ${category}, ${day}${spokenCaution}`} onPress={calendar ? () => router.push('/calendar') : undefined}>
      <Text style={[typo('small', head), { color: t.sub }]}>{head}</Text>
      <Text style={[typo('heading', title), { color: t.ink }]}>{title}</Text>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        <View style={{ height: typo('small', which).lineHeight, justifyContent: 'center' }}><CategoryDot event={e} /></View>
        <Text style={[typo('small', which), { color: t.sub, flex: 1 }]}>{which}</Text>
      </View>
      {e.needsReview ? <View style={{ marginTop: 4 }}><ReviewNote compact /></View> : null}
    </HomeRow>
  );
}
