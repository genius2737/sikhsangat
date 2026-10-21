import React, { useEffect, useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card, MIN_TOUCH, P, type, useTheme } from '@/ui';
import { useEventReminders } from './hooks';
import { type CalEvent, CATEGORY_COLOR, countdown, daysUntil, formatDate, nextOccurrence, REMINDER_HOUR, repeatLabel } from './logic';

export function CategoryDot({ event, size = 8 }: { event: CalEvent; size?: number }) {
  return <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: CATEGORY_COLOR[event.category] }} />;
}

// Shown on starter dates the admin hasn't confirmed, so they are never presented as authoritative.
export function VerifyNote({ compact }: { compact?: boolean }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
      <Ionicons name="alert-circle-outline" size={14} color={t.icon} />
      <Text style={[type.small, { color: t.sub }]}>{compact ? 'Date to be verified' : 'Starter date, not yet verified. Please check it with your Gurdwara.'}</Text>
    </View>
  );
}

// Switch for the day-before reminder. Shows why if it could not be turned on.
export function ReminderSwitch({ event, onMessage }: { event: CalEvent; onMessage: (m: string) => void }) {
  const t = useTheme();
  const { isOn, toggle } = useEventReminders();
  const [busy, setBusy] = useState(false);
  const on = isOn(event.id);
  const change = async (want: boolean) => {
    setBusy(true);
    const r = await toggle(event, want).catch(() => ({ on: false, message: 'The reminder could not be set. Please try again.' }));
    setBusy(false);
    onMessage(r.message ?? '');
  };
  return (
    <Switch
      value={on}
      disabled={busy}
      onValueChange={change}
      trackColor={{ false: t.line, true: t.accent }}
      thumbColor={on ? t.onAccent : t.sub}
      ios_backgroundColor={t.line}
      accessibilityLabel={`Remind me the day before ${event.title}, at ${REMINDER_HOUR} AM`}
      style={{ minHeight: MIN_TOUCH }}
    />
  );
}

// Sheet with one event's date, countdown and note. `event` null closes it.
export function EventDetail({ event, onClose }: { event: CalEvent | null; onClose: () => void }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  // Keep the last event on screen while the sheet slides away.
  const [shown, setShown] = useState(event);
  const [message, setMessage] = useState('');
  useEffect(() => { if (event) { setShown(event); setMessage(''); } }, [event]);
  const e = event ?? shown;
  const now = new Date();
  const when = e ? nextOccurrence(e, now) : null;
  const top = Platform.OS === 'ios' ? 8 : insets.top + 8;
  return (
    <Modal visible={!!event} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      {e ? (
        <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}>
          <View style={{ backgroundColor: t.navy, paddingHorizontal: 20, paddingTop: top, paddingBottom: 28, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 }}>
            <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close" hitSlop={4}
              style={{ alignSelf: 'flex-end', width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="close" size={26} color={t.onNavy} />
            </Pressable>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <CategoryDot event={e} size={10} />
              <Text style={[type.overline, { color: t.accent }]}>{e.category.toUpperCase()}</Text>
            </View>
            <Text accessibilityRole="header" style={[type.display, { color: t.onNavy, marginTop: 6 }]}>{e.title}</Text>
            <Text style={[type.body, { color: t.onNavySub, marginTop: 6 }]}>
              {when ? `${formatDate(when, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} · ${countdown(daysUntil(when, now))}` : 'This date has passed'}
            </Text>
            <Text style={[type.small, { color: t.onNavySub, marginTop: 2 }]}>{repeatLabel(e)}</Text>
          </View>
          <View style={{ padding: 20, gap: 4 }}>
            {!e.checked ? <Card tone="sand"><VerifyNote /></Card> : null}
            <Card>
              <Text style={[type.overline, { color: t.sub }]}>ABOUT</Text>
              <P style={{ marginTop: 6, fontSize: 17, lineHeight: 26 }}>{e.note || 'No note added yet.'}</P>
            </Card>
            {when ? (
              <Card>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <Ionicons name="notifications-outline" size={22} color={t.icon} />
                  <View style={{ flex: 1 }}>
                    <Text style={[type.label, { color: t.ink, fontSize: 16 }]}>Remind me</Text>
                    <Text style={[type.small, { color: t.sub }]}>The day before, at {REMINDER_HOUR} AM</Text>
                  </View>
                  <ReminderSwitch event={e} onMessage={setMessage} />
                </View>
                {message ? <Text accessibilityLiveRegion="polite" style={[type.small, { color: t.sub, marginTop: 8 }]}>{message}</Text> : null}
              </Card>
            ) : null}
          </View>
        </ScrollView>
      ) : null}
    </Modal>
  );
}
