import React, { useCallback, useState } from 'react';
import { Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Reader } from '@/Reader';
import type { Verse } from '@/api/banidb';
import { loadCurrent, type Current } from '@/dailyhukamnama/current';
import { dayLabel, indiaDate, isStale, tr } from '@/dailyhukamnama/logic';
import { useAppLang } from '@/onboarding/store';
import { ListGroup, ListItem, type, useTheme } from '@/ui';
import { ArchCrown } from '@/art/ornament';
import { FeedbackLink } from '@/feedback/FeedbackLink';
import { router } from 'expo-router';
import { useContent } from '@/content';
import { FLAG } from '@/review/logic';
import { calendarLine, sangrandDates, sangrandNow } from '@/review/sangrand';
import { dateLocale, useChrome, useChromeLang } from '@/chrome/useChrome';

export default function Hukamnama() {
  const t = useTheme();
  const ct = useChrome();
  const words = useChromeLang();
  const { on } = useContent();
  // Sangrand (feat_sangrand, waiting for review: backend/review.js): the month's pauri of Barah Maha, on its own screen.
  const month = on(FLAG.sangrand) ? sangrandNow() : null;
  const sangrand = month ? (
    <ListGroup>
      <ListItem label={ct(month.isToday ? 'Today is the Sangrand of {name}' : 'Sangrand of {name}', { name: words === 'pa' ? month.gurmukhi : month.name })} detail={ct("The month's pauri of Barah Maha Majh. {dates}", { dates: sangrandDates(month, ct, dateLocale(words)) })} onPress={() => router.push('/sangrand' as never)} />
    </ListGroup>
  ) : null;
  const lang = useAppLang();
  const serverOn = on('daily_hukamnama');
  const [now, setNow] = useState<Current | null>(null);
  // The same resolver as Today's Hukamnama, so both screens show the same shabad, date and time.
  const load = useCallback(() => loadCurrent(serverOn).then((c): Verse[] => {
    setNow(c);
    return c.verses ?? c.day.lines.map((l) => ({ id: String(l.id), gurmukhi: l.gurmukhi, english: l.english, translit: l.translit, punjabi: l.punjabi, hindi: l.hindi, hindiTranslit: l.translitHi, ang: l.ang ?? undefined }));
  }), [serverOn]);
  const day = now?.day;
  const centred = { color: t.sub, textAlign: 'center', marginTop: 4 } as const;
  // The date, Ang, time of issue and source crown the page, as a heading would at the top of a manuscript leaf.
  const header = day ? (
    <View style={{ marginBottom: 24, alignItems: 'center' }}>
      <ArchCrown style={{ maxWidth: 320 }} />
      <Text style={[type.label, { color: t.ink, textAlign: 'center' }]}>{[dayLabel(day.date), day.ang ? `${tr('ang', lang)} ${day.ang}` : null, day.time ? `${day.time} IST` : null].filter(Boolean).join(' · ')}</Text>
      <Text style={[type.small, centred]}>{calendarLine(new Date(day.date + 'T12:00:00'), ct, words)}</Text>
      <Text style={[type.small, centred]}>{tr('place', lang)}</Text>
      {isStale(day.date) ? <Text style={[type.small, centred]} accessibilityLiveRegion="polite">{tr(now?.fromCache ? 'offline' : 'older', lang)}</Text> : null}
    </View>
  ) : null;
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Stack.Screen options={{ title: ct('Hukamnama') }} />
      {/* Send feedback (feat_feedback, off by default): the link renders nothing while it is off. */}
      <Reader key={String(serverOn)} id={'hukamnama:' + (day?.date ?? indiaDate())} load={load} header={<>{header}{sangrand}</>} footer={<FeedbackLink screen="hukamnama" />} />
    </View>
  );
}
