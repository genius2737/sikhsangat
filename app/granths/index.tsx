// Granths and Banis (feat_sources, off by default): one place for every text BaniDB serves, each under its own
// labelled entry, and one search across all of them with the source named on every result.
import React from 'react';
import { ScrollView, Text } from 'react-native';
import { router, Stack } from 'expo-router';
import { ListGroup, ListItem, SectionTitle, type, useTheme } from '@/ui';
import { useContent } from '@/content';
import { API_BANI_COUNT, CHANDI_DI_VAAR } from '@/sources/logic';
import { LangPicker, SourceSearch, openTarget, useStrings } from '@/sources/components';

export default function Granths() {
  const t = useTheme();
  const { on } = useContent();
  const { L, state } = useStrings();
  const last = (k: string) => (state.last[k] ? L.continueAt(state.last[k].label) : undefined);
  if (!on('sources')) {
    return (
      <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ padding: 20 }}>
        <Stack.Screen options={{ title: L.title }} />
        <Text style={[type.body, { color: t.ink }]}>{L.notOn}</Text>
      </ScrollView>
    );
  }
  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ padding: 20, paddingBottom: 48 }} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: L.title }} />
      <LangPicker />
      <Text style={[type.body, { color: t.sub, marginBottom: 16 }]}>{L.intro}</Text>

      <ListGroup>
        <ListItem icon="library" label={L.sggs} detail={last('G') ?? L.sggsDetail} onPress={() => router.push('/sggs')} />
        <ListItem icon="book" label={L.dasam} detail={last('D') ?? L.dasamDetail} onPress={() => router.push({ pathname: '/granths/source', params: { src: 'D' } })} />
        <ListItem icon="book-outline" label={L.chandi} detail={L.chandiDetail} onPress={() => openTarget({ kind: 'bani', n: CHANDI_DI_VAAR, len: 's' })} />
        <ListItem icon="folder-open" label={L.banis} detail={last('banis') ?? L.banisDetail(API_BANI_COUNT)} onPress={() => router.push('/granths/banis')} />
        <ListItem icon="reader" label={L.bhaiGurdas} detail={last('B') ?? L.bhaiGurdasDetail} onPress={() => router.push({ pathname: '/granths/source', params: { src: 'B' } })} />
        <ListItem icon="reader-outline" label={L.bhaiGurdasSingh} detail={last('S') ?? L.bhaiGurdasSinghDetail} onPress={() => router.push({ pathname: '/granths/source', params: { src: 'S' } })} />
        <ListItem icon="reader" label={L.nandLal} detail={last('N')} onPress={() => router.push({ pathname: '/granths/source', params: { src: 'N' } })} />
        <ListItem icon="musical-notes" label={L.keertan} detail={last('A')} onPress={() => router.push('/granths/keertan')} />
        <ListItem icon="document-text" label={L.rehit} detail={last('R') ?? L.rehitDetail} onPress={() => router.push({ pathname: '/granths/source', params: { src: 'R' } })} />
      </ListGroup>

      <SectionTitle title={L.search} />
      <SourceSearch />

      <Text style={[type.small, { color: t.sub, marginTop: 28 }]}>{L.creditNote}</Text>
      <Text style={[type.small, { color: t.sub, marginTop: 6 }]}>{L.credit}</Text>
    </ScrollView>
  );
}
