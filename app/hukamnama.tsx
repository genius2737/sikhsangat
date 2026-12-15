import React, { useCallback, useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Reader } from '@/Reader';
import { getHukamnamaOn, getHukamnamaWithMeta, localDate, type HukamnamaMeta } from '@/api/banidb';
import { dateOfKey, hukamKey, keepSaved, loadSaved } from '@/favourites/savedHukam';
import { useApp } from '@/store';
import { ListGroup, ListItem, type, useTheme } from '@/ui';
import { ArchCrown } from '@/art/ornament';
import { FeedbackLink } from '@/feedback/FeedbackLink';
import { router } from 'expo-router';
import { useContent } from '@/content';
import { FLAG } from '@/review/logic';
import { sangrandNow } from '@/review/sangrand';

// "Wednesday, 21 October · Ang 646" from BaniDB's 'YYYY-MM-DD' (read as a local date, not UTC).
const longDate = (d: string, year?: boolean) => {
  const [y, m, day] = d.split('-').map(Number);
  return new Date(y, m - 1, day).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', ...(year ? { year: 'numeric' } : {}) });
};

export default function Hukamnama() {
  const t = useTheme();
  const { on } = useContent();
  const { isFav } = useApp();
  // ?date=YYYY-MM-DD opens the saved Hukamnama of that day; without it, today's.
  const { date } = useLocalSearchParams<{ date?: string }>();
  const savedDate = typeof date === 'string' ? dateOfKey(hukamKey(date)) : null;
  // Sangrand (feat_sangrand, waiting for review: backend/review.js): the month's pauri of Barah Maha, on its own screen.
  const month = on(FLAG.sangrand) && !savedDate ? sangrandNow() : null;
  const sangrand = month ? (
    <ListGroup>
      <ListItem label={month.isToday ? `Today is the Sangrand of ${month.name}` : `Sangrand of ${month.name}`} detail="The month's pauri of Barah Maha Majh" onPress={() => router.push('/sangrand' as never)} />
    </ListGroup>
  ) : null;
  const [meta, setMeta] = useState<HukamnamaMeta | null>(null);
  const [recovered, setRecovered] = useState(false);
  const load = useCallback(async () => {
    if (!savedDate) { const m = await getHukamnamaWithMeta(); setMeta(m); return m.verses; }
    const s = await loadSaved(AsyncStorage, savedDate, getHukamnamaOn);
    setRecovered(!!s.recovered);
    setMeta({ verses: s.verses, date: s.date, ang: s.ang, fromCache: false, shabadIds: [], fetchedAt: '' });
    return s.verses;
  }, [savedDate]);
  // Saving keeps the shabad itself, under BaniDB's own date for it.
  const saveKey = hukamKey(savedDate ?? meta?.date ?? localDate());
  const isSaved = isFav(saveKey);
  useEffect(() => {
    if (isSaved && meta) keepSaved(AsyncStorage, { date: meta.date ?? localDate(), ang: meta.ang, verses: meta.verses }).catch(() => {});
  }, [isSaved, meta]);
  // An older saved copy means the download failed (offline) and we are showing the last one we have.
  const stale = !savedDate && !!meta?.fromCache && !!meta.date && meta.date < localDate();
  const info = meta ? [meta.date ? longDate(meta.date, !!savedDate) : null, meta.ang ? 'Ang ' + meta.ang : null].filter(Boolean).join(' · ') : '';
  // The date and Ang crown the page, as a heading would at the top of a manuscript leaf.
  const header = info || stale ? (
    <View style={{ marginBottom: 24, alignItems: 'center' }}>
      <ArchCrown style={{ maxWidth: 320 }} />
      {info ? <Text style={[type.label, { color: t.sub, textAlign: 'center' }]}>{info}</Text> : null}
      {savedDate ? <Text style={[type.small, { color: t.sub, marginTop: 8, textAlign: 'center' }]}>{recovered ? 'Saved Hukamnama: BaniDB’s text for the date you saved.' : 'Saved Hukamnama'}</Text> : null}
      {stale ? <Text style={[type.small, { color: t.sub, marginTop: 8, textAlign: 'center' }]} accessibilityLiveRegion="polite">Offline: showing the last saved Hukamnama.</Text> : null}
    </View>
  ) : null;
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Stack.Screen options={{ title: 'Hukamnama' }} />
      {/* Send feedback (feat_feedback, off by default): the link renders nothing while it is off. */}
      <Reader key={savedDate ?? 'today'} id={hukamKey(savedDate ?? localDate())} saveKey={saveKey} load={load} header={<>{header}{sangrand}</>} footer={<FeedbackLink screen="hukamnama" />} />
    </View>
  );
}
