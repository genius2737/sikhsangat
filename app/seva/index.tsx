// Seva and streak (feat_points, off by default): today's diya, the points with every part explained, the days done and
// the way to the sangat leaderboard. For encouragement only: nothing here scolds a missed day.
import React, { useCallback, useState } from 'react';
import { Text, View } from 'react-native';
import { router, Stack, useFocusEffect } from 'expo-router';
import { Button, Card, column, ListGroup, ListItem, Pill, Row, Screen, SectionTitle, typo, useTheme } from '@/ui';
import { Diya, EmptySaved } from '@/art/objects';
import { StateNote } from '@/page/parts';
import { API_URL, useContent } from '@/content';
import { usePaathPrefs } from '@/paath/hooks';
import { PageLanguage } from '@/listen/PageLanguage';
import { keepGuestEvents, moveGuestEvents, sync, usePoints } from '@/points/store';
import { Calendar } from '@/points/Calendar';
import { WORDS } from '@/points/strings';
import { diaryIn } from '@/points/diary';
import { HomeButton } from '@/page/WayOn';

const PERIODS = ['week', 'month', 'all'] as const;
const clock = (min: number) => `${Math.floor(min / 60) % 12 || 12}:${String(min % 60).padStart(2, '0')} ${min % 1440 < 720 ? 'AM' : 'PM'}`;

export default function Seva() {
  const t = useTheme();
  const { on } = useContent();
  const { lang, setLang } = usePaathPrefs();
  const w = WORDS[lang];
  const DIARY = diaryIn(lang);
  const p = usePoints();
  const [period, setPeriod] = useState<(typeof PERIODS)[number]>('week');
  const live = on('points');
  const diary = on('seva_private_diary'); // no points or leaderboard; the days stay private
  useFocusEffect(useCallback(() => { if (live) sync(); }, [live]));
  const title = <Stack.Screen options={{ title: w.title }} />;
  if (!live) return <Screen style={column}>{title}<StateNote art={EmptySaved} body={w.off}><HomeButton /></StateNote></Screen>;
  if (!p.ready) return <Screen style={column}>{title}<StateNote kind="loading" body={w.loading} /></Screen>;

  const { overview: o, config: c } = p;
  const lit = o.today.paath + o.today.mala > 0;
  const n = o.streak.current;
  const head = lit ? w.lit(n) : n ? w.waiting(n) : w.fresh;
  const b = o.breakdown[period];
  const parts: [string, string, number][] = [
    [w.paath, w.paathHow(c.x), b.paath],
    [w.mala, w.malaHow(c.z), b.mala],
    [w.streak, w.streakHow(c.y, c.streak.bonusCapDays), b.streak],
  ];
  if (c.amritvela.on) parts.push([w.amritvela, w.amritvelaHow(clock(c.amritvela.startMinute), clock(c.amritvela.endMinute)), b.amritvela]);
  const say = (text: string, variant: 'small' | 'body' = 'small') => <Text style={[typo(variant, text), { color: t.sub, textAlign: 'center', marginTop: 6 }]}>{text}</Text>;
  const figure = (value: number, variant: 'heading' | 'title' = 'heading') => <Text style={[typo(variant), { color: t.ink }]}>{value}</Text>;

  return (
    <Screen style={column}>
      {title}
      <View style={{ alignItems: 'center' }}>
        <Diya lit={lit} style={{ width: 88 }} />
        <Text accessibilityRole="header" style={[typo('title', head), { color: t.ink, textAlign: 'center', marginTop: 8 }]}>{head}</Text>
        {say(w.what, 'body')}
        {!lit && !n ? say(w.freshDetail, 'body') : null}
        {o.streak.longest > 0 ? say(w.longest(o.streak.longest)) : null}
        {say(diary ? DIARY.heart : w.heart)}
      </View>

      {p.offer ? (
        <Card tone="sand" style={{ marginTop: 20 }}>
          <Text style={[typo('body', w.offer(p.offer)), { color: t.ink, marginBottom: 12 }]}>{w.offer(p.offer)}</Text>
          <Row>
            <Button title={w.move} onPress={() => moveGuestEvents(p.username)} />
            <Button title={w.keep} tone="ghost" onPress={() => keepGuestEvents(p.username)} />
          </Row>
        </Card>
      ) : null}
      {p.offline && API_URL ? (
        <View style={{ alignItems: 'center', marginTop: 16, gap: 8 }} accessibilityLiveRegion="polite">
          {say(w.offline)}
          {p.waiting && !p.offer ? say(w.willSend(p.waiting)) : null}
          <Pill label={w.retry} icon="refresh" onPress={() => sync()} />
        </View>
      ) : null}

      <SectionTitle title={w.today} />
      <Card>
        {diary ? null : <Text style={[typo('heading', w.points(o.today.points)), { color: t.ink }]}>{w.points(o.today.points)}</Text>}
        <Text style={[typo(diary ? 'heading' : 'body', (diary ? DIARY.today : w.todayDone)(o.today.paath, o.today.mala)), { color: diary ? t.ink : t.sub, marginBottom: 12 }]}>{(diary ? DIARY.today : w.todayDone)(o.today.paath, o.today.mala)}</Text>
        <Row>
          <Button title={w.nitnem} tone="ghost" icon="book-outline" onPress={() => router.push('/nitnem')} />
          <Button title={w.simran} tone="ghost" icon="mala" onPress={() => router.push('/simran')} />
        </Row>
      </Card>

      {diary ? null : <>
      <SectionTitle title={w.yours} />
      <Row style={{ marginBottom: 12 }}>
        {PERIODS.map((k) => <Pill key={k} label={w[k]} active={period === k} onPress={() => setPeriod(k)} />)}
      </Row>
      <ListGroup>
        {parts.map(([label, how, value]) => <ListItem key={label} label={label} detail={how} right={figure(value)} />)}
        <ListItem label={w.total} right={figure(b.total, 'title')} />
      </ListGroup>
      <Text style={[typo('small', w.total), { color: t.sub }]}>{w.rules(c.caps.paathPerBani, c.caps.malasPerDay)}</Text>
      </>}

      <SectionTitle title={diary ? DIARY.days : w.calendar} />
      <Card>
        <Calendar days={o.days} today={o.day} words={w} />
      </Card>
      <Text style={[typo('small', w.calendarHint), { color: t.sub, marginBottom: 12 }]}>{w.calendarHint}</Text>

      {API_URL && !diary ? (
        <ListGroup>
          <ListItem icon="people" label={w.board} detail={w.boardDetail} href="/seva/board" />
        </ListGroup>
      ) : null}
      {!p.username ? (
        <View style={{ alignItems: 'center', marginTop: 8, gap: 8 }}>
          {say(diary ? w.daysOnPhone : w.onPhone)}
          {on('accounts') && API_URL ? <Button title={w.makeAccount} tone="ghost" icon="cloud-upload" onPress={() => router.push('/account')} /> : null}
        </View>
      ) : null}
      <PageLanguage lang={lang} setLang={setLang} />
    </Screen>
  );
}
