import React, { useCallback, useState } from 'react';
import { Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Reader } from '@/Reader';
import { getHukamnamaWithMeta, localDate, type HukamnamaMeta } from '@/api/banidb';
import { type, useTheme } from '@/ui';
import { FeedbackLink } from '@/feedback/FeedbackLink';

// "Wednesday, 21 October · Ang 646" from BaniDB's 'YYYY-MM-DD' (read as a local date, not UTC).
const longDate = (d: string) => {
  const [y, m, day] = d.split('-').map(Number);
  return new Date(y, m - 1, day).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
};

export default function Hukamnama() {
  const t = useTheme();
  const [meta, setMeta] = useState<HukamnamaMeta | null>(null);
  const load = useCallback(() => getHukamnamaWithMeta().then((m) => { setMeta(m); return m.verses; }), []);
  // An older saved copy means the download failed (offline) and we are showing the last one we have.
  const stale = !!meta?.fromCache && !!meta.date && meta.date < localDate();
  const info = meta ? [meta.date ? longDate(meta.date) : null, meta.ang ? 'Ang ' + meta.ang : null].filter(Boolean).join(' · ') : '';
  const header = info || stale ? (
    <View style={{ marginBottom: 20 }}>
      {info ? <Text style={[type.overline, { color: t.sub }]}>{info.toUpperCase()}</Text> : null}
      {stale ? <Text style={[type.small, { color: t.sub, marginTop: 6 }]}>Offline: showing the last saved Hukamnama.</Text> : null}
    </View>
  ) : null;
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Stack.Screen options={{ title: 'Hukamnama' }} />
      {/* Send feedback (feat_feedback, off by default): the link renders nothing while it is off. */}
      <Reader id={'hukamnama:' + localDate()} load={load} header={<>{header}<FeedbackLink screen="hukamnama" style={{ marginTop: 0, marginBottom: 16 }} /></>} />
    </View>
  );
}
