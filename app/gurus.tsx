import React from 'react';
import { Text } from 'react-native';
import { Card, H, P, Screen, type, useTheme } from '@/ui';
import { useContent } from '@/content';

export default function Gurus() {
  const t = useTheme();
  const { content } = useContent();
  return (
    <Screen>
      <H>The Ten Gurus</H>
      {content.gurus.map((g) => (
        <Card key={g.id}>
          <Text style={[type.heading, { color: t.ink }]}>{g.name}</Text>
          <P muted style={{ marginBottom: 6 }}>{g.years}</P>
          <P>{g.essence}</P>
        </Card>
      ))}
    </Screen>
  );
}
