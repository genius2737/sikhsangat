import React, { useCallback, useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Button, GText, Pill, SectionTitle, typo, useTheme } from '@/ui';
import { API_URL, useContent } from '@/content';
import { NITNEM } from '@/data/nitnem';
import { loadCurrent } from '@/dailyhukamnama/current';
import { dayLabel, isStale } from '@/dailyhukamnama/logic';
import { dateLocale, useChrome, useChromeLang } from '@/chrome/useChrome';
import { HomeRow } from './HomeRow';
import NextUp from './NextUp';
import { amritvelaOrder, firstLine } from './today';

// Home (feat_home_today, on since 21 Dec 2026): the next checked day of the Calendar (Gurpurab, Sangrand, Puranmashi and
// the rest; src/home/NextUp.tsx), the first line of today's Hukamnama, and the morning banis. The date and the Nanakshahi
// month are in the picture above (src/review/sangrand.ts). With the Amritvela routine on (feat_amritvela_routine), its card
// takes the place of the plain list of morning banis here (Home shows it in the morning hours, src/amritvela/RoutineCard.tsx).
export default function TodayBlock() {
  const t = useTheme();
  const ct = useChrome();
  const { on } = useContent();

  const serverOn = on('daily_hukamnama');
  const words = useChromeLang();
  // `date` is the Hukamnama's own day: an earlier day (today's not here yet, or offline) is named by its date, never as today's.
  const [line, setLine] = useState<{ text: string; ang: number | null; date: string } | 'loading' | 'none'>('loading');
  // A shared link has Home hidden under it: ask for the Hukamnama only once Home has been looked at.
  const [seen, setSeen] = useState(false);
  useFocusEffect(useCallback(() => { setSeen(true); }, []));
  useEffect(() => {
    if (!seen || !on('hukamnama')) return;
    let live = true;
    setLine('loading');
    const show = (c: Awaited<ReturnType<typeof loadCurrent>>) => { const text = firstLine(c.day.lines); if (live) setLine(text ? { text, ang: c.day.ang, date: c.day.date } : 'none'); };
    loadCurrent(serverOn, show)
      .then(show)
      .catch(() => { if (live) setLine('none'); });
    return () => { live = false; };
  }, [seen, serverOn, on('hukamnama')]);

  const morning = amritvelaOrder(NITNEM);
  const open = (b: (typeof NITNEM)[number]) => router.push({ pathname: '/bani/[id]', params: { id: String(b.id), title: b.title } });
  const openHukamnama = () => router.push(serverOn && API_URL ? '/daily-hukamnama' : '/hukamnama');
  const hukamTitle = typeof line === 'object' && isStale(line.date) ? ct('Hukamnama of {date}', { date: dayLabel(line.date, dateLocale(words)) }) : ct("Today's Hukamnama");
  const waitLine = line === 'loading' ? ct('Loading') : ct('Open to read it');
  return (
    <View style={{ marginTop: 24 }}>
      <NextUp always />
      {on('hukamnama') ? (
        <HomeRow icon="book" onPress={openHukamnama}
          accessibilityLabel={typeof line === 'object' ? `${hukamTitle}: ${line.text}` : hukamTitle}>
          <Text style={[typo('small', hukamTitle), { color: t.sub }]}>{hukamTitle}{typeof line === 'object' && line.ang ? ', ' + ct('Ang {n}', { n: line.ang }) : ''}</Text>
          {typeof line === 'object' ? <GText size={20}>{line.text}</GText>
            : <Text style={[typo('body', waitLine), { color: t.sub }]}>{waitLine}</Text>}
        </HomeRow>
      ) : null}
      {on('nitnem') && morning.length && !on('amritvela_routine') ? (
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
