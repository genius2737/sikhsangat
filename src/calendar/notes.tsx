// The small marks beside an occasion: its category's dot, and the two notes on a date still to be confirmed. Home and the Gurus
// use them too, without the event sheet and the reminder form (./EventDetail.tsx), which load with the Calendar.
import React from 'react';
import { Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { typo, useTheme } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { type CalEvent, dotColor } from './logic';

// `on` is what the dot sits on, so its colour is picked to show there: the page, a card (with its pressed gold wash)
// or the navy header of the detail sheet.
export function CategoryDot({ event, size = 8, on = 'card' }: { event: CalEvent; size?: number; on?: 'page' | 'card' | 'navy' }) {
  const t = useTheme();
  const surfaces = on === 'page' ? [t.bg] : on === 'navy' ? [t.navy] : [t.card, t.sand];
  return <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: dotColor(event.category, surfaces) }} />;
}

// Shown on starter dates the admin hasn't confirmed, so they are never presented as authoritative.
export function VerifyNote({ compact }: { compact?: boolean }) {
  const t = useTheme();
  const ct = useChrome();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
      <Ionicons name="alert-circle-outline" size={14} color={t.icon} />
      <Text style={[typo('small', ct(compact ? 'Date to be confirmed' : 'Starter date, not yet verified. Please check it with your Gurdwara.')), { color: t.sub }]}>{ct(compact ? 'Date to be confirmed' : 'Starter date, not yet verified. Please check it with your Gurdwara.')}</Text>
    </View>
  );
}

// Shown when calendars may give a different day for an event (they disagree, or the day is a close call);
// the note says why and names the other date when there is one.
export function ReviewNote({ compact }: { compact?: boolean }) {
  const t = useTheme();
  const ct = useChrome();
  const text = ct(compact ? 'Day to be confirmed with your Gurdwara' : 'Calendars may give a different day for this; the note below says why. Please ask your Gurdwara or a granthi which day your sangat keeps.');
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
      <Ionicons name="git-compare-outline" size={14} color={t.icon} />
      <Text style={[typo('small', text), { color: t.sub, flexShrink: 1 }]}>{text}</Text>
    </View>
  );
}
