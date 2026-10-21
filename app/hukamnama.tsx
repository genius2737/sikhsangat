import React, { useCallback, useState } from 'react';
import { Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Reader } from '@/Reader';
import { getHukamnamaWithMeta, localDate, type HukamnamaMeta } from '@/api/banidb';
import { useTheme } from '@/ui';

export default function Hukamnama() {
  const t = useTheme();
  const [meta, setMeta] = useState<HukamnamaMeta | null>(null);
  const load = useCallback(() => getHukamnamaWithMeta().then((m) => { setMeta(m); return m.verses; }), []);
  // An older saved copy means the download failed (offline) and we are showing the last one we have.
  const stale = !!meta?.fromCache && !!meta.date && meta.date < localDate();
  const info = meta ? [meta.date, meta.ang ? 'Ang ' + meta.ang : null].filter(Boolean).join(' · ') : '';
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Stack.Screen options={{ title: 'Hukamnama' }} />
      {info || stale ? (
        <View style={{ paddingHorizontal: 16, paddingTop: 8 }}>
          {info ? <Text style={{ color: t.sub, fontSize: 13 }}>{info}</Text> : null}
          {stale ? <Text style={{ color: t.sub, fontSize: 13 }}>Offline: showing the last saved Hukamnama.</Text> : null}
        </View>
      ) : null}
      <Reader id={'hukamnama:' + localDate()} load={load} />
    </View>
  );
}
