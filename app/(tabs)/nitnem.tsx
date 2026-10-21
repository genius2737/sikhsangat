import React from 'react';
import { Text } from 'react-native';
import { router } from 'expo-router';
import { Card, H, P, Screen } from '@/ui';
import { NITNEM } from '@/data/nitnem';

export default function Nitnem() {
  return (
    <Screen>
      <H>Nitnem</H>
      {NITNEM.map((b) => (
        <Card key={b.id} onPress={() => router.push({ pathname: '/bani/[id]', params: { id: String(b.id), title: b.title } })}>
          <Text style={{ fontSize: 18, fontWeight: '700' }}>{b.title}</Text>
          <P muted>{b.when}</P>
        </Card>
      ))}
    </Screen>
  );
}
