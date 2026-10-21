import React from 'react';
import { Text } from 'react-native';
import { router } from 'expo-router';
import { Card, H, P, Screen } from '@/ui';
import { useContent } from '@/content';

export default function Sakhis() {
  const { content } = useContent();
  return (
    <Screen>
      <H>Sakhis</H>
      {content.sakhis.map((s) => (
        <Card key={s.id} onPress={() => router.push({ pathname: '/sakhi/[id]', params: { id: s.id } })}>
          <Text style={{ fontSize: 17, fontWeight: '700' }}>{s.title}</Text>
          <P muted>{s.guru}</P>
          <P>{s.summary}</P>
        </Card>
      ))}
    </Screen>
  );
}
