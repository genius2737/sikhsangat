// The Rehat Maryada texts BaniDB serves (GET /v2/rehats): chapters in BaniDB's order, each read as plain paragraphs.
// Names are BaniDB's own, unchanged.
import React from 'react';
import { ScrollView, Text } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { ListGroup, ListItem, type, typo, useTheme, column } from '@/ui';
import { StateNote } from '@/page/parts';
import { EmptySaved } from '@/art';
import { useContent } from '@/content';
import { getChapter, getChapters, getMaryadas, setLast } from '@/sources/api';
import { Loading, useLoad, useStrings } from '@/sources/components';
import { BadLink } from '@/sources/BadLink';
import { HomeButton } from '@/page/WayOn';

const num = (v?: string) => (/^\d+$/.test(v ?? '') ? Number(v) : null);

export default function Rehat() {
  const t = useTheme();
  const { on } = useContent();
  const { L } = useStrings();
  const p = useLocalSearchParams<{ id?: string; ch?: string }>();
  const id = num(p.id), ch = num(p.ch);
  const names = useLoad(() => getMaryadas(), []);
  const list = useLoad(() => (id ? getChapters(id) : Promise.resolve(null)), [id]);
  const text = useLoad(() => (id && ch ? getChapter(id, ch) : Promise.resolve(null)), [id, ch]);
  if (!on('sources') || !id) return <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={[column, { padding: 20 }]}>{on('sources') ? <BadLink /> : <StateNote art={EmptySaved} body={L.notOn}><HomeButton /></StateNote>}</ScrollView>;
  const name = names.data?.value.find((m) => m.id === id)?.name ?? L.maryadas;
  const chName = list.data?.value.find((c) => c.id === ch)?.name;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.reader }} contentContainerStyle={[column, { padding: 24, paddingBottom: 56 }]}>
      <Stack.Screen options={{ title: chName ?? name }} />
      <Text accessibilityRole="header" style={[typo('heading', name), { color: t.ink, marginBottom: 12 }]}>{name}</Text>
      {ch ? (
        !text.data ? <Loading err={text.err} retry={text.retry} /> : (
          <>
            {text.data.fromCache ? <Text style={[typo('small', L.offlineCopy), { color: t.sub, marginBottom: 10 }]}>{L.offlineCopy}</Text> : null}
            {text.data.value.map((para, i) => (
              <Text key={i} style={[typo('reading', para), { color: t.ink, marginBottom: 16 }]}>{para}</Text>
            ))}
          </>
        )
      ) : !list.data ? <Loading err={list.err} retry={list.retry} /> : (
        <ListGroup>
          {list.data.value.map((c, i) => (
            <ListItem key={c.id} label={`${i + 1}. ${c.name}`} onPress={() => { setLast('R', c.name); router.push({ pathname: '/granths/rehat', params: { id: String(id), ch: String(c.id) } }); }} />
          ))}
        </ListGroup>
      )}
      <Text style={[typo('small', L.credit), { color: t.sub, marginTop: 24 }]}>{L.credit}</Text>
    </ScrollView>
  );
}
