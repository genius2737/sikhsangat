import React, { useState } from 'react';
import { Text, TextInput } from 'react-native';
import { Card, H, P, Pill, Row, Screen, useTheme } from '@/ui';
import { useContent } from '@/content';

export default function Names() {
  const t = useTheme();
  const { content } = useContent();
  const [g, setG] = useState<'all' | 'M' | 'F'>('all');
  const [q, setQ] = useState('');
  const list = content.names.filter((n) => (g === 'all' || n.gender === g || n.gender === 'U') && n.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <Screen>
      <H>Baby names</H>
      <TextInput placeholder="Search" placeholderTextColor={t.sub} value={q} onChangeText={setQ}
        style={{ borderWidth: 1, borderColor: t.line, color: t.ink, borderRadius: 10, padding: 10, marginBottom: 10 }} />
      <Row>
        <Pill label="All" active={g === 'all'} onPress={() => setG('all')} />
        <Pill label="Boys" active={g === 'M'} onPress={() => setG('M')} />
        <Pill label="Girls" active={g === 'F'} onPress={() => setG('F')} />
      </Row>
      <P style={{ height: 10 }}>{''}</P>
      {list.map((n) => (<Card key={n.id}><Text style={{ fontWeight: '700', fontSize: 17 }}>{n.name}</Text><P muted>{n.meaning}</P></Card>))}
    </Screen>
  );
}
