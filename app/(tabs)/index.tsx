import React from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Button, Card, fonts, IconChip, P, ProgressBar, Row, Screen, SectionTitle, Tile, type, useTheme } from '@/ui';
import { useContent } from '@/content';
import { useApp, todayKey } from '@/store';
import { NITNEM } from '@/data/nitnem';

const greeting = (h: number) => (h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening');

export default function Home() {
  const t = useTheme();
  const { content, on } = useContent();
  const { state } = useApp();
  const c = content.config;
  const done = state.simran[todayKey()] || 0;
  const goal = state.settings.simranGoal;
  const notes = content.announcements.filter((a) => a.active !== 'no');
  const today = new Date();

  // Continue reading: the latest Nitnem bani with saved progress (store has no timestamps, so insertion order).
  const lastBani = Object.keys(state.progress).filter((k) => k.startsWith('bani:')).pop();
  const bani = NITNEM.find((b) => 'bani:' + b.id === lastBani) ?? NITNEM[0];
  const openBani = () => router.push({ pathname: '/bani/[id]', params: { id: String(bani.id), title: bani.title } });
  const showSimran = on('simran');
  const showContinue = on('nitnem') && !!bani;

  return (
    <Screen top>
      <Text style={[type.title, { fontFamily: fonts.serifItalic, color: t.sub }]}>{greeting(today.getHours())}</Text>
      <Text accessibilityRole="header" style={[type.display, { color: t.ink, marginTop: 2 }]}>{c.appName}</Text>
      <P muted style={{ marginBottom: 18 }}>{c.tagline}</P>

      {c.maintenance ? (
        <Card tone="sand" style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Ionicons name="construct-outline" size={20} color={t.icon} />
          <P style={{ flex: 1, fontFamily: fonts.bold }}>{c.maintenance}</P>
        </Card>
      ) : null}
      {notes.map((a) => (
        <Card key={a.id} tone="mint" style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 12 }}>
          <Ionicons name="megaphone-outline" size={20} color={t.icon} style={{ marginTop: 2 }} />
          <View style={{ flex: 1 }}>
            <Text style={[type.bodyStrong, { color: t.ink }]}>{a.title}</Text>
            {a.body ? <P muted>{a.body}</P> : null}
          </View>
        </Card>
      ))}

      {on('hukamnama') ? (
        <Card tone="navy" style={{ padding: 20 }}>
          <Text style={[type.overline, { color: t.accent }]}>TODAY'S HUKAMNAMA</Text>
          <Text style={[type.title, { color: t.onNavy, marginTop: 8 }]}>Begin the day with the daily message</Text>
          <P muted style={{ marginTop: 6, marginBottom: 16 }}>
            {today.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}
          </P>
          <Button title="Read now" tone="accent" icon="arrow-forward" style={{ alignSelf: 'flex-start' }} onPress={() => router.push('/hukamnama')} />
        </Card>
      ) : null}

      {showSimran || showContinue ? (
        <View style={{ flexDirection: 'row', gap: 12 }}>
          {showSimran ? (
            <Card style={{ flex: 1 }} onPress={() => router.push('/simran')} accessibilityLabel={`Simran today, ${done} of ${goal}`}>
              <IconChip icon="radio-button-on" tone="mint" size={36} />
              <Text style={[type.label, { color: t.sub, marginTop: 10 }]}>Simran today</Text>
              <Text style={[type.heading, { color: t.ink, marginVertical: 4 }]}>{done} <Text style={[type.small, { color: t.sub }]}>of {goal}</Text></Text>
              <ProgressBar value={done / goal} />
            </Card>
          ) : null}
          {showContinue ? (
            <Card style={{ flex: 1 }} onPress={openBani} accessibilityLabel={`Continue reading ${bani.title}`}>
              <IconChip icon="bookmark" size={36} />
              <Text style={[type.label, { color: t.sub, marginTop: 10 }]}>{lastBani ? 'Continue reading' : 'Start reading'}</Text>
              <Text numberOfLines={2} style={[type.heading, { color: t.ink, marginTop: 4 }]}>{bani.title}</Text>
            </Card>
          ) : null}
        </View>
      ) : null}

      <SectionTitle title="Explore" />
      <Row>
        {on('sggs') ? <Tile icon="library" label="Guru Granth Sahib" href="/sggs" /> : null}
        {on('sakhis') ? <Tile icon="chatbubbles" label="Sakhis" href="/sakhis" /> : null}
        {on('gurus') ? <Tile icon="people" label="The Gurus" href="/gurus" /> : null}
        {on('calendar') ? <Tile icon="calendar" label="Calendar" href="/calendar" /> : null}
        {on('gurdwaras') ? <Tile icon="location" label="Gurdwaras" href="/gurdwaras" /> : null}
        {on('gurmukhi') ? <Tile icon="text" label="Learn Gurmukhi" href="/gurmukhi" /> : null}
      </Row>
    </Screen>
  );
}
