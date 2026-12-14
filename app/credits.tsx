import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { column, MIN_TOUCH, P, raised, Screen, SectionTitle, type, useTheme } from '@/ui';
import { allRecords } from '@/credits/records';
import { openLink } from '@/links/open';

// Credits (job 121): every picture in the app with its author, licence and source, and the text and font sources.
export default function Credits() {
  const t = useTheme();
  const records = allRecords();
  return (
    <Screen style={column}>
      <Stack.Screen options={{ title: 'Credits' }} />
      <SectionTitle title="Pictures" />
      {records.length === 0 ? <P muted>No licensed pictures are shown yet.</P> : null}
      {records.map((r) => (
        <View key={r.id} style={[raised(t), { padding: 16, marginBottom: 12 }]}>
          <Text style={[type.heading, { color: t.ink }]}>{r.title}</Text>
          <Text style={[type.body, { color: t.sub }]}>By {r.author}</Text>
          <Text style={[type.body, { color: t.sub }]}>Licence: {r.licence}. Checked {r.checked}.</Text>
          <Text style={[type.small, { color: t.sub, marginTop: 4 }]}>{r.note}</Text>
          <Pressable
            accessibilityRole="link"
            accessibilityLabel={`Open the source page for ${r.title}`}
            onPress={() => openLink(r.source)}
            style={{ minHeight: MIN_TOUCH, justifyContent: 'center' }}
          >
            <Text style={[type.label, { color: t.ink, textDecorationLine: 'underline' }]}>Source and licence</Text>
          </Pressable>
        </View>
      ))}
      <SectionTitle title="Drawings" />
      <P muted>The Khanda, the Ik Onkar sign and all other drawings in the app were drawn for Sangat Saathi.</P>
      <SectionTitle title="Gurbani" />
      <P muted>Gurbani text courtesy of BaniDB (banidb.com), shown as given.</P>
    </Screen>
  );
}
