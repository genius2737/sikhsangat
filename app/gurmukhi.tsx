import React from 'react';
import { Text, View } from 'react-native';
import { H, P, Screen, Card, useTheme } from '@/ui';
import { LETTERS, VOWELS } from '@/data/gurmukhi';

export default function Gurmukhi() {
  const t = useTheme();
  return (
    <Screen>
      <H>Letters</H>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {LETTERS.map(([l, n], i) => (
          <Card key={i} style={{ width: '31%', alignItems: 'center', marginBottom: 0, padding: 10 }}>
            <Text style={{ color: t.ink, fontSize: 34 }}>{l}</Text>
            <P muted>{n}</P>
          </Card>
        ))}
      </View>
      <H>Vowel signs</H>
      {VOWELS.map(([s, n, snd], i) => (
        <Card key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <Text style={{ color: t.ink, fontSize: 34 }}>ਕ{s}</Text>
          <P>{n} · sounds like "{snd}"</P>
        </Card>
      ))}
    </Screen>
  );
}
