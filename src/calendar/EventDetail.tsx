import React, { useEffect, useState } from 'react';
import { Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { Modal } from '@/page/Modal';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card, GText, MIN_TOUCH, P, SwitchKnob, column, type, useTheme, radius, typo } from '@/ui';
import { useContent } from '@/content';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { useEventReminders } from './hooks';
import { RemindMeButton } from './RemindersPanel';
import { CategoryDot, ReviewNote, VerifyNote } from './notes';
import { noteIn } from './noteIn';
import { calendarOf, type CalEvent, countdown, daysUntil, eventTitle, formatDate, nextOccurrence, noteParts, publicNote, REMINDER_HOUR, repeatLabel } from './logic';

// Switch for the day-before reminder. Shows why if it could not be turned on.
export function ReminderSwitch({ event, onMessage }: { event: CalEvent; onMessage: (m: string) => void }) {
  const { isOn, toggle } = useEventReminders();
  const { on: featureOn } = useContent();
  const ct = useChrome();
  const lang = useChromeLang();
  // Every hook before the early return: the switch can change while this row is on screen (the server's config arrives).
  const [busy, setBusy] = useState(false);
  if (featureOn('reminders_fix')) return null; // feat_reminders_fix: reminders are made with the Remind me button and listed under My reminders
  const on = isOn(event.id);
  const change = async (want: boolean) => {
    setBusy(true);
    const r = await toggle(event, want).catch(() => ({ on: false, message: ct('The reminder could not be set. Please try again.') }));
    setBusy(false);
    onMessage(r.message ? ct(r.message) : '');
  };
  // A 56 x 56 target around the drawn switch (audit M10).
  return (
    <Pressable onPress={() => change(!on)} disabled={busy} accessibilityRole="switch" accessibilityState={{ checked: on, disabled: busy }} aria-checked={on}
      accessibilityLabel={ct('Remind me the day before {title}, at {hour} AM', { title: eventTitle(event, lang), hour: REMINDER_HOUR })} hitSlop={4}
      style={({ pressed }) => ({ minWidth: 56, minHeight: 56, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8, opacity: pressed ? 0.8 : 1 })}>
      <SwitchKnob value={on} disabled={busy} />
    </Pressable>
  );
}

// Sheet with one event's date, countdown and note. `event` null closes it.
export function EventDetail({ event, onClose }: { event: CalEvent | null; onClose: () => void }) {
  const t = useTheme();
  const ct = useChrome();
  const { on: featureOn } = useContent();
  const insets = useSafeAreaInsets();
  // Keep the last event on screen while the sheet slides away.
  const [shown, setShown] = useState(event);
  const [message, setMessage] = useState('');
  useEffect(() => { if (event) { setShown(event); setMessage(''); setHow(false); } }, [event]);
  const e = event ?? shown;
  const lang = useChromeLang();
  const title = e ? eventTitle(e, lang) : '';
  const now = new Date();
  const when = e ? nextOccurrence(e, now) : null;
  const top = Platform.OS === 'ios' ? 8 : insets.top + 8;
  const dateLine = when ? `${formatDate(when, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }, lang)} · ${countdown(daysUntil(when, now), ct)}` : ct('This date has passed');
  const calLine = e ? calendarOf(e.note, ct, lang) : '';
  const [about, rule] = noteParts(e ? publicNote(e.note) : '').map((x) => noteIn(x, lang, ct));
  const noteText = about || ct('No note added yet.');
  const [how, setHow] = useState(false); // "How this date is worked out"

  return (
    <Modal visible={!!event} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      {e ? (
        <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}>
          <View style={{ backgroundColor: t.navy, paddingTop: top, paddingBottom: 28, borderBottomLeftRadius: radius.sheet, borderBottomRightRadius: radius.sheet }}>
            {/* The navy band is as wide as the page; its words stand over the reading column below. */}
            <View style={[column, { paddingHorizontal: 20 }]}>
            <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={ct('Close')} hitSlop={4}
              style={{ alignSelf: 'flex-end', width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="close" size={26} color={t.onNavy} />
            </Pressable>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <CategoryDot event={e} size={10} on="navy" />
              <Text style={[typo('overline', ct(e.category)), { color: t.accent }]}>{ct(e.category).toUpperCase()}</Text>
            </View>
            <Text accessibilityRole="header" style={[typo('display', title), { color: t.onNavy, marginTop: 6 }]}>{title}</Text>
            {e.gurmukhi && title !== e.gurmukhi ? <GText size={20} style={{ color: t.onNavySub, marginTop: 4 }}>{e.gurmukhi}</GText> : null}
            <Text style={[typo('body', dateLine), { color: t.onNavySub, marginTop: 6 }]}>{dateLine}</Text>
            {e.year === null ? <Text style={[typo('small', ct(repeatLabel(e))), { color: t.onNavySub, marginTop: 2 }]}>{repeatLabel(e, ct)}</Text> : null}
            <Text style={[typo('small', calLine), { color: t.onNavySub, marginTop: 2 }]}>{calLine}</Text>
            </View>
          </View>
          <View style={[column, { padding: 20, gap: 4 }]}>
            {e.needsReview ? <Card tone="sand"><ReviewNote /></Card> : !e.checked ? <Card tone="sand"><VerifyNote /></Card> : null}
            {when && featureOn('reminders_fix') ? <RemindMeButton event={e} /> : null}
            <Card>
              <Text style={[typo('overline', ct('About')), { color: t.sub }]}>{ct('About').toUpperCase()}</Text>
              <P style={[{ marginTop: 6 }, typo('body', noteText, 17, 26)]}>{noteText}</P>
              {rule ? (
                <Pressable onPress={() => setHow(!how)} accessibilityRole="button" accessibilityState={{ expanded: how }} aria-expanded={how} style={{ minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}>
                  <Text style={[typo('label', ct('How this date is worked out')), { color: t.ink, flexShrink: 1 }]}>{ct('How this date is worked out')}</Text>
                  <Ionicons name={how ? 'chevron-up' : 'chevron-down'} size={18} color={t.icon} />
                </Pressable>
              ) : null}
              {rule && how ? <P muted style={typo('body', rule)}>{rule}</P> : null}
            </Card>
            {when && !featureOn('reminders_fix') ? (
              <Card>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <Ionicons name="notifications-outline" size={22} color={t.icon} />
                  <View style={{ flex: 1 }}>
                    <Text style={[typo('label', ct('Remind me'), 16), { color: t.ink }]}>{ct('Remind me')}</Text>
                    <Text style={[typo('small', ct('Remind me')), { color: t.sub }]}>{ct('The day before, at {hour} AM', { hour: REMINDER_HOUR })}</Text>
                  </View>
                  <ReminderSwitch event={e} onMessage={setMessage} />
                </View>
                {message ? <Text accessibilityLiveRegion="polite" style={[typo('small', ct(message)), { color: t.sub, marginTop: 8 }]}>{ct(message)}</Text> : null}
              </Card>
            ) : null}
          </View>
        </ScrollView>
      ) : null}
    </Modal>
  );
}
