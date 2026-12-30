import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Button, GText, Pill, SectionTitle, typo, useTheme } from '@/ui';
import { useContent } from '@/content';
import { NITNEM } from '@/data/nitnem';
import { loadCurrent } from '@/dailyhukamnama/current';
import { dayLabel, isStale, type HukamDay } from '@/dailyhukamnama/logic';
import { usePangtiRule } from '@/dailyquote/useRule';
import { newestOnly } from '@/offline/load';
import { dateLocale, useChrome, useChromeLang } from '@/chrome/useChrome';
import { HomeRow, HomeRows } from './HomeRow';
import NextUp from './NextUp';
import { amritvelaOrder, hukamDue, lineForHome, nextHukamLook } from './today';
import { baniIn } from '@/nitnem/baniIn';

// Home (feat_home_today, on since 21 Dec 2026): the next day of the Calendar (Gurpurab, Sangrand, Puranmashi and the
// rest; src/home/NextUp.tsx), the first line of today's Hukamnama, and the morning banis. The date and the Nanakshahi
// month are in the picture above (src/review/sangrand.ts). With the Amritvela routine on (feat_amritvela_routine), its card
// takes the place of the plain list of morning banis here (Home shows it in the morning hours, src/amritvela/RoutineCard.tsx).
// `hukamnamaAbove`: Home's own Today's Hukamnama button stands above, so the row here shows only when it has a line to read.
// `coming`: false while the person has hidden Listening and coming days (Settings, Home page sections).
export default function TodayBlock({ hukamnamaAbove = false, coming = true }: { hukamnamaAbove?: boolean; coming?: boolean }) {
  const t = useTheme();
  const ct = useChrome();
  const { on } = useContent();

  const serverOn = on('daily_hukamnama');
  const hukamOn = on('hukamnama');
  const words = useChromeLang();
  const rule = usePangtiRule();
  // `day.date` is the Hukamnama's own day: an earlier day (today's not here yet, or offline) is named by its date, never as today's.
  const [day, setDay] = useState<HukamDay | null>(null);
  const [failed, setFailed] = useState(false);
  // A shared link has Home hidden under it: ask for the Hukamnama only once Home has been looked at.
  const [seen, setSeen] = useState(false);
  // H10: the date is read again when Home or the app comes back into view and, while Home is in view, when the day in India
  // turns over; the line is then asked for again (hukamDue, nextHukamLook in today.ts). The old one stays, under its date.
  const [now, setNow] = useState(() => new Date());
  const look = useCallback(() => setNow(new Date()), []);
  useFocusEffect(useCallback(() => { setSeen(true); look(); }, [look]));
  useEffect(() => {
    const sub = AppState.addEventListener('change', (a) => { if (a === 'active') look(); });
    return () => sub.remove();
  }, [look]);
  const shownDate = day?.date ?? null;
  useFocusEffect(useCallback(() => {
    const h = setTimeout(look, nextHukamLook(shownDate, now));
    return () => clearTimeout(h);
  }, [look, shownDate, now]));
  const shownRef = useRef<string | null>(null);
  const askedOf = useRef<boolean | null>(null); // the switch the last ask was made with
  const asks = useRef(newestOnly()).current;
  useEffect(() => {
    if (!seen || !hukamOn) return;
    if (!hukamDue(shownRef.current, now) && askedOf.current === serverOn) return;
    askedOf.current = serverOn;
    const me = asks.ask();
    const show = (c: Awaited<ReturnType<typeof loadCurrent>>) => {
      if (!asks.isLatest(me)) return;
      shownRef.current = c.day.date;
      setDay(c.day);
      setFailed(false);
    };
    loadCurrent(serverOn, show).then(show).catch(() => { if (asks.isLatest(me)) setFailed(true); });
  }, [seen, serverOn, hukamOn, now, asks]);
  const line = day ? lineForHome(day.lines, rule) : null;

  const morning = amritvelaOrder(NITNEM);
  const open = (b: (typeof NITNEM)[number]) => router.push({ pathname: '/bani/[id]', params: { id: String(b.id), title: b.title } });
  const openHukamnama = () => router.push('/hukamnama');
  const old = !!day && isStale(day.date, now);
  const hukamTitle = day && old ? ct('Hukamnama of {date}', { date: dayLabel(day.date, dateLocale(words)) }) : ct("Today's Hukamnama");
  // No line to show: still loading, not reachable, or its first line is not one to read without its shabad.
  const waitLine = !day && !failed ? ct('Loading') : day && !old ? ct("Read today's Hukamnama") : ct('Open to read it');
  return (
    <View style={{ marginTop: 24 }}>
      <HomeRows>
      {coming ? <NextUp always /> : null}
      {on('hukamnama') && (line || !hukamnamaAbove) ? (
        <HomeRow icon="book" onPress={openHukamnama}
          accessibilityLabel={line ? `${hukamTitle}: ${line}` : hukamTitle}>
          <Text style={[typo('small', hukamTitle), { color: t.sub }]}>{hukamTitle}{day?.ang ? ', ' + ct('Ang {n}', { n: day.ang }) : ''}</Text>
          {line ? <GText size={20}>{line}</GText>
            : <Text style={[typo('heading', waitLine), { color: t.ink }]}>{waitLine}</Text>}
        </HomeRow>
      ) : null}
      </HomeRows>
      {on('nitnem') && morning.length && !on('amritvela_routine') ? (
        <View style={{ marginTop: 12 }}>
          <SectionTitle title={ct('Amritvela')} />
          <Button title={ct('Start Amritvela')} tone="accent" icon="sunny" onPress={() => open(morning[0])} accessibilityLabel={`${ct('Start Amritvela')}: ${morning.map((b) => baniIn(words, b.id, b.title)).join(', ')}`} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
            {morning.map((b, i) => <Pill key={b.id} label={`${i + 1}. ${baniIn(words, b.id, b.title)}`} onPress={() => open(b)} />)}
          </View>
        </View>
      ) : null}
    </View>
  );
}
