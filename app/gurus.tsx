import React from 'react';
import { Text } from 'react-native';
import { Card, H, P, Screen } from '@/ui';
import { useContent } from '@/content';

export default function Gurus() {
  const { content } = useContent();
  return (
    <Screen>
      <H>The Ten Gurus</H>
      {content.gurus.map((g) => (
        <Card key={g.id}>
          <Text style={{ fontSize: 17, fontWeight: '700' }}>{g.name}</Text>
          <P muted>{g.years}</P>
          <P>{g.essence}</P>
        </Card>
      ))}
    </Screen>
  );
}
