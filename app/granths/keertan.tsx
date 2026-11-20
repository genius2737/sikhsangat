// Amrit Keertan: BaniDB's headings in its own order, then the shabads under one heading. Each shabad opens in the reader
// and names its own source.
import React from 'react';
import { ScrollView, Text } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { GText, ListGroup, ListItem, type, useTheme } from '@/ui';
import { useContent } from '@/content';
import { getKeertanHeaders, getKeertanIndex } from '@/sources/api';
import { Loading, openTarget, useLoad, useStrings } from '@/sources/components';

export default function Keertan() {
  const t = useTheme();
  const { on } = useContent();
  const { L } = useStrings();
  const p = useLocalSearchParams<{ h?: string }>();
  const header = /^\d+$/.test(p.h ?? '') ? Number(p.h) : null;
  const heads = useLoad(() => getKeertanHeaders(), []);
  const index = useLoad(() => (header ? getKeertanIndex(header) : Promise.resolve(null)), [header]);
  if (!on('sources')) return <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ padding: 20 }}><Text style={[type.body, { color: t.ink }]}>{L.notOn}</Text></ScrollView>;
  const title = header ? heads.data?.value.find((h) => h.id === header)?.gurmukhi : null;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ padding: 20, paddingBottom: 48 }}>
      <Stack.Screen options={{ title: L.keertan }} />
      <GText size={22} bold style={{ lineHeight: 36 }}>{title || 'ਅੰਮ੍ਰਿਤ ਕੀਰਤਨ'}</GText>
      <Text style={[type.small, { color: t.sub, marginBottom: 14 }]}>{L.keertanNote}</Text>
      {header ? (
        !index.data ? <Loading err={index.err} retry={index.retry} /> : (
          <ListGroup>
            {index.data.value.map((x, i) => (
              <ListItem key={`${x.shabadId}:${i}`} label={x.gurmukhi || `${x.shabadId}`} onPress={() => openTarget({ kind: 'keertan', n: x.shabadId })} />
            ))}
          </ListGroup>
        )
      ) : !heads.data ? <Loading err={heads.err} retry={heads.retry} /> : (
        <ListGroup>
          {heads.data.value.map((h, i) => (
            <ListItem key={h.id} label={`${i + 1}. ${h.gurmukhi}`} detail={h.translit} onPress={() => router.push({ pathname: '/granths/keertan', params: { h: String(h.id) } })} />
          ))}
        </ListGroup>
      )}
      <Text style={[type.small, { color: t.sub, marginTop: 24 }]}>{L.credit}</Text>
    </ScrollView>
  );
}
