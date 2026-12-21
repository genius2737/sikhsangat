import React, { useCallback, useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Button, GText, Pill, SectionTitle, type, useTheme } from '@/ui';
import { API_URL, useContent } from '@/content';
import { NITNEM } from '@/data/nitnem';
import { useEvents } from '@/calendar/hooks';
import { countdown, formatDate, upcoming } from '@/calendar/logic';
import { loadCurrent } from '@/dailyhukamnama/current';
import { dayLabel, isStale } from '@/dailyhukamnama/logic';
import { dateLocale, useChrome, useChromeLang } from '@/chrome/useChrome';
import { HomeRow } from './HomeRow';
import { amritvelaOrder, firstLine, gurpurabOnly } from './today';

// Home (feat_home_today, off by default): the next Gurpurab, the first line of today's Hukamnama, and a start button
// for the morning banis in order. The date and the Nanakshahi month are already in the picture above (src/review/sangrand.ts).
export default function TodayBlock() {
  const t = useTheme();
  const ct = useChrome();
  const { on } = useContent();
  const events = useEvents();
  const [now, setNow] = useState(() => new Date());
  useFocusEffect(useCallback(() => { setNow(new Date()); }, []));
  const gurpurab = on('calendar') ? upcoming(gurpurabOnly(events), now, 1)[0] : undefined;

  const serverOn = on('daily_hukamnama');
  const words = useChromeLang();
  // `date` is the Hukamnama's own day: an earlier day (today's not here yet, or offline) is named by its date, never as today's.
  const [line, setLine] = useState<{ text: string; ang: number | null; date: string } | 'loading' | 'none'>('loading');
  useEffect(() => {
    if (!on('hukamnama')) return;
    let live = true;
    setLine('loading');
    loadCurrent(serverOn)
      .then((c) => { const text = firstLine(c.day.lines); if (live) setLine(text ? { text, ang: c.day.ang, date: c.day.date } : 'none'); })
      .catch(() => { if (live) setLine('none'); });
    return () => { live = false; };
  }, [serverOn, on('hukamnama')]);

  const morning = amritvelaOrder(NITNEM);
  const open = (b: (typeof NITNEM)[number]) => router.push({ pathname: '/bani/[id]', params: { id: String(b.id), title: b.title } });
  const openHukamnama = () => router.push(serverOn && API_URL ? '/daily-hukamnama' : '/hukamnama');
  const hukamTitle = typeof line === 'object' && isStale(line.date) ? ct('Hukamnama of {date}', { date: dayLabel(line.date, dateLocale(words)) }) : ct("Today's Hukamnama");
  return (
    <View style={{ marginTop: 24 }}>
      {gurpurab ? (
        <HomeRow icon="calendar-outline" onPress={() => router.push('/calendar')}
          accessibilityLabel={`${ct('Next Gurpurab')}: ${gurpurab.event.title}, ${formatDate(gurpurab.date)}, ${countdown(gurpurab.days)}`}>
          <Text style={[type.small, { color: t.sub }]}>{ct('Next Gurpurab')}, {countdown(gurpurab.days)}</Text>
          <Text style={[type.heading, { color: t.ink }]}>{gurpurab.event.title}</Text>
          <Text style={[type.small, { color: t.sub }]}>{formatDate(gurpurab.date)}</Text>
        </HomeRow>
      ) : null}
      {on('hukamnama') ? (
        <HomeRow icon="book" onPress={openHukamnama}
          accessibilityLabel={typeof line === 'object' ? `${hukamTitle}: ${line.text}` : hukamTitle}>
          <Text style={[type.small, { color: t.sub }]}>{hukamTitle}{typeof line === 'object' && line.ang ? `, Ang ${line.ang}` : ''}</Text>
          {typeof line === 'object' ? <GText size={20}>{line.text}</GText>
            : <Text style={[type.body, { color: t.sub }]}>{line === 'loading' ? ct('Loading') : ct('Open to read it')}</Text>}
        </HomeRow>
      ) : null}
      {on('nitnem') && morning.length ? (
        <View style={{ marginTop: 12 }}>
          <SectionTitle title={ct('Amritvela')} />
          <Button title={ct('Start Amritvela')} tone="accent" icon="sunny" onPress={() => open(morning[0])} accessibilityLabel={`${ct('Start Amritvela')}: ${morning.map((b) => b.title).join(', ')}`} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
            {morning.map((b, i) => <Pill key={b.id} label={`${i + 1}. ${b.title}`} onPress={() => open(b)} />)}
          </View>
        </View>
      ) : null}
    </View>
  );
}
