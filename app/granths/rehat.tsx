// The Rehat Maryada texts BaniDB serves (GET /v2/rehats): chapters in BaniDB's order, each read as plain paragraphs.
// Names are BaniDB's own, unchanged.
import React, { useEffect, useRef } from 'react';
import { ScrollView, Text } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useMiniPlayerSpace } from '@/listen/placement';
import { Button, ListGroup, ListItem, typo, useTheme, column } from '@/ui';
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
  const extra = useMiniPlayerSpace();
  const { on } = useContent();
  const { L } = useStrings();
  const p = useLocalSearchParams<{ id?: string; ch?: string }>();
  const id = num(p.id), ch = num(p.ch);
  const scroll = useRef<ScrollView>(null);
  const names = useLoad(() => getMaryadas(), []);
  const list = useLoad(() => (id ? getChapters(id) : Promise.resolve(null)), [id]);
  const text = useLoad(() => (id && ch ? getChapter(id, ch) : Promise.resolve(null)), [id, ch]);
  const chapters = list.data?.value ?? [];
  const at = chapters.findIndex((c) => c.id === ch);
  const chName = chapters[at]?.name;
  const after = at >= 0 ? chapters[at + 1] : undefined;
  // Kept once the chapter is really open, so the Rehitnamas page offers to go on from it.
  useEffect(() => { if (id && ch && chName && text.data) setLast('R', chName, { rehat: id, ch }); }, [id, ch, chName, text.data]);
  if (!on('sources') || !id) return <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={[column, { padding: 20 }]}>{on('sources') ? <BadLink /> : <StateNote art={EmptySaved} body={L.notOn}><HomeButton /></StateNote>}</ScrollView>;
  const name = names.data?.value.find((m) => m.id === id)?.name ?? L.maryadas;
  return (
    <ScrollView ref={scroll} style={{ flex: 1, backgroundColor: t.reader }} contentContainerStyle={[column, { padding: 24, paddingBottom: 56 + extra }]}>
      <Stack.Screen options={{ title: chName ?? name }} />
      <Text accessibilityRole="header" style={[typo('heading', name), { color: t.ink, marginBottom: 12 }]}>{name}</Text>
      {ch ? (
        !text.data ? <Loading err={text.err} retry={text.retry} /> : (
          <>
            {text.data.fromCache ? <Text style={[typo('small', L.offlineCopy), { color: t.sub, marginBottom: 10 }]}>{L.offlineCopy}</Text> : null}
            {text.data.value.map((para, i) => (
              <Text key={i} accessibilityRole={para.head ? 'header' : undefined} style={[typo(para.head ? 'heading' : 'reading', para.text), { color: t.ink, marginTop: para.head && i ? 8 : 0, marginBottom: para.head ? 8 : 16 }]}>{para.text}</Text>
            ))}
            {after ? <Button title={`${L.next}: ${at + 2}. ${after.name}`} tone="accent" icon="arrow-forward" style={{ marginTop: 8 }} onPress={() => { scroll.current?.scrollTo({ y: 0, animated: false }); router.setParams({ ch: String(after.id) }); }} /> : null}
          </>
        )
      ) : !list.data ? <Loading err={list.err} retry={list.retry} /> : (
        <ListGroup>
          {list.data.value.map((c, i) => (
            <ListItem key={c.id} label={`${i + 1}. ${c.name}`} onPress={() => router.push({ pathname: '/granths/rehat', params: { id: String(id), ch: String(c.id) } })} />
          ))}
        </ListGroup>
      )}
    </ScrollView>
  );
}
