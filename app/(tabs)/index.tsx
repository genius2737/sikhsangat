import React from 'react';
import { Text } from 'react-native';
import { router } from 'expo-router';
import { Button, Card, H, P, Row, Screen, Tile, useTheme } from '@/ui';
import { useContent } from '@/content';
import { useApp, todayKey } from '@/store';

export default function Home() {
  const t = useTheme();
  const { content, on } = useContent();
  const { state } = useApp();
  const c = content.config;
  const done = state.simran[todayKey()] || 0;
  const notes = content.announcements.filter((a) => a.active !== 'no');
  return (
    <Screen>
      <Text style={{ color: t.ink, fontSize: 28, fontWeight: '800' }}>{c.appName}</Text>
      <P muted style={{ marginBottom: 14 }}>{c.tagline}</P>
      {c.maintenance ? <Card style={{ backgroundColor: t.accent }}><Text style={{ color: '#000', fontWeight: '700' }}>{c.maintenance}</Text></Card> : null}
      {notes.map((a) => (<Card key={a.id}><Text style={{ color: t.ink, fontWeight: '700' }}>{a.title}</Text><P muted>{a.body}</P></Card>))}
      {on('hukamnama') ? (
        <Card>
          <H>Today's Hukamnama</H>
          <P muted style={{ marginBottom: 10 }}>Begin the day with the daily message.</P>
          <Button title="Read now" onPress={() => router.push('/hukamnama')} />
        </Card>
      ) : null}
      {on('simran') ? <Card onPress={() => router.push('/simran')}><H>Simran today</H><P>{done} of {state.settings.simranGoal}</P></Card> : null}
      <H>Explore</H>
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
