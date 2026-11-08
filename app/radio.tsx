import React, { useState } from 'react';
import { Linking, Modal, Platform, Pressable, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, IconChip, ListGroup, P, Screen, SectionTitle, type, useTheme } from '@/ui';
import { useContent } from '@/content';
import { openAmritvela, RADIO_GROUP, TEXT as AMRITVELA_TEXT } from '@/amritvela/logic';
import { failedText, openRow, TEXT, visibleGroups, type AmritvelaParts, type RadioRow } from '@/radio/logic';

// The Amritvela row reuses the link helper and group from src/amritvela/logic.ts.
const AMRITVELA: AmritvelaParts = { group: RADIO_GROUP, open: openAmritvela, failed: AMRITVELA_TEXT.failed };

// Radio: plain station names. A tap shows a short note, then opens the station's own home
// (the SikhNet radio website, or the Amritvela app). Nothing is streamed, embedded or stored here.
export default function Radio() {
  const t = useTheme();
  const { on } = useContent();
  const [asking, setAsking] = useState<RadioRow | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  if (!on('radio')) return <Screen><Stack.Screen options={{ title: TEXT.title }} /><Card><P>{TEXT.off}</P></Card></Screen>;

  const go = async () => {
    const row = asking;
    setAsking(null);
    if (!row) return;
    setFailed(null);
    const opened = await openRow(row, AMRITVELA, Platform.OS, (url) => Linking.openURL(url));
    if (!opened) setFailed(failedText(row.target, AMRITVELA));
  };

  const station = (row: RadioRow) => (
    <Pressable
      key={row.id}
      onPress={() => { setFailed(null); setAsking(row); }}
      accessibilityRole="button"
      accessibilityLabel={row.accessibilityLabel}
      accessibilityHint={row.detail}
      style={({ pressed }) => ({ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: t.line, backgroundColor: pressed ? t.bg : 'transparent' })}
    >
      <IconChip icon={row.target === 'amritvela' ? 'open-outline' : 'radio-outline'} size={36} />
      <View style={{ flex: 1 }}>
        <Text style={[type.label, { color: t.ink, fontSize: 16 }]}>{row.label}</Text>
        <Text style={[type.small, { color: t.sub }]}>{row.detail}</Text>
      </View>
      <Ionicons name="open-outline" size={18} color={t.sub} />
    </Pressable>
  );

  return (
    <Screen>
      <Stack.Screen options={{ title: TEXT.title }} />
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <IconChip icon="radio" />
          <P style={{ flex: 1 }}>{TEXT.intro}</P>
        </View>
      </Card>
      {failed ? (
        <Card tone="sand" style={{ marginTop: 12 }}>
          <Text accessibilityLiveRegion="polite" style={[type.body, { color: t.ink }]}>{failed}</Text>
        </Card>
      ) : null}
      {visibleGroups(AMRITVELA, on('amritvela')).map((g) => (
        <View key={g.id}>
          <SectionTitle title={g.title} />
          <ListGroup>{g.rows.map(station)}</ListGroup>
        </View>
      ))}
      <Card tone="mint" style={{ marginTop: 16 }}>
        <P muted>{TEXT.credit}</P>
      </Card>
      <Modal visible={!!asking} transparent animationType="fade" onRequestClose={() => setAsking(null)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(12,23,24,0.55)', justifyContent: 'center', padding: 20 }}>
          <View accessibilityViewIsModal style={{ backgroundColor: t.card, borderRadius: 24, padding: 22, gap: 14 }}>
            <Text accessibilityRole="header" style={[type.heading, { color: t.ink }]}>{asking?.label}</Text>
            <Text style={[type.body, { color: t.ink }]}>{asking?.note}</Text>
            <Button title={TEXT.continue} icon="open-outline" onPress={go} accessibilityLabel={`${TEXT.continue}. ${asking?.note ?? ''}`} style={{ minHeight: 56 }} />
            <Button title={TEXT.cancel} tone="ghost" onPress={() => setAsking(null)} />
          </View>
        </View>
      </Modal>
    </Screen>
  );
}
