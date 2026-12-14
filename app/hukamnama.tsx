import React, { useCallback, useState } from 'react';
import { Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Reader } from '@/Reader';
import { getHukamnamaWithMeta, localDate, type HukamnamaMeta } from '@/api/banidb';
import { ListGroup, ListItem, type, useTheme } from '@/ui';
import { ArchCrown } from '@/art/ornament';
import { FeedbackLink } from '@/feedback/FeedbackLink';
import { router } from 'expo-router';
import { useContent } from '@/content';
import { FLAG } from '@/review/logic';
import { sangrandNow } from '@/review/sangrand';

// "Wednesday, 21 October · Ang 646" from BaniDB's 'YYYY-MM-DD' (read as a local date, not UTC).
const longDate = (d: string) => {
  const [y, m, day] = d.split('-').map(Number);
  return new Date(y, m - 1, day).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
};

export default function Hukamnama() {
  const t = useTheme();
  const { on } = useContent();
  // Sangrand (feat_sangrand, waiting for review: backend/review.js): the month's pauri of Barah Maha, on its own screen.
  const month = on(FLAG.sangrand) ? sangrandNow() : null;
  const sangrand = month ? (
    <ListGroup>
      <ListItem label={month.isToday ? `Today is the Sangrand of ${month.name}` : `Sangrand of ${month.name}`} detail="The month's pauri of Barah Maha Majh" onPress={() => router.push('/sangrand' as never)} />
    </ListGroup>
  ) : null;
  const [meta, setMeta] = useState<HukamnamaMeta | null>(null);
  const load = useCallback(() => getHukamnamaWithMeta().then((m) => { setMeta(m); return m.verses; }), []);
  // An older saved copy means the download failed (offline) and we are showing the last one we have.
  const stale = !!meta?.fromCache && !!meta.date && meta.date < localDate();
  const info = meta ? [meta.date ? longDate(meta.date) : null, meta.ang ? 'Ang ' + meta.ang : null].filter(Boolean).join(' · ') : '';
  // The date and Ang crown the page, as a heading would at the top of a manuscript leaf.
  const header = info || stale ? (
    <View style={{ marginBottom: 24, alignItems: 'center' }}>
      <ArchCrown style={{ maxWidth: 320 }} />
      {info ? <Text style={[type.label, { color: t.sub, textAlign: 'center' }]}>{info}</Text> : null}
      {stale ? <Text style={[type.small, { color: t.sub, marginTop: 8, textAlign: 'center' }]} accessibilityLiveRegion="polite">Offline: showing the last saved Hukamnama.</Text> : null}
    </View>
  ) : null;
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Stack.Screen options={{ title: 'Hukamnama' }} />
      {/* Send feedback (feat_feedback, off by default): the link renders nothing while it is off. */}
      <Reader id={'hukamnama:' + localDate()} load={load} header={<>{header}{sangrand}</>} footer={<FeedbackLink screen="hukamnama" />} />
    </View>
  );
}
