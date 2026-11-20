import React, { useState } from 'react';
import { Linking, Modal, Pressable, Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, fonts, IconChip, ListGroup, P, Screen, SectionTitle, type, useTheme } from '@/ui';
import { useContent } from '@/content';
import { RADIO_GROUP, SCREEN_HREF } from '@/amritvela/logic';
import { creditText, failedText, openRow, rowAction, stationGroups, TEXT, type AmritvelaParts, type RadioRow } from '@/radio/logic';

// The Amritvela row reuses the group and screen address from src/amritvela/logic.ts.
const AMRITVELA: AmritvelaParts = { group: RADIO_GROUP, href: SCREEN_HREF };

// Radio: plain station names from the dashboard (built-in names while it has none). A SikhNet, Gurdwara
// or SGPC tap shows a short note, then opens the station's own page. The Amritvela tap opens the in-app
// Amritvela screen. Nothing is streamed, embedded or stored on this screen.
export default function Radio() {
  const t = useTheme();
  const { on, content } = useContent();
  const [asking, setAsking] = useState<RadioRow | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  if (!on('radio')) return <Screen><Stack.Screen options={{ title: TEXT.title }} /><Card><P>{TEXT.off}</P></Card></Screen>;

  const go = async () => {
    const row = asking;
    setAsking(null);
    if (!row) return;
    setFailed(null);
    const opened = await openRow(row, (url) => Linking.openURL(url));
    if (!opened) setFailed(failedText(row));
  };

  const station = (row: RadioRow) => (
    <Pressable
      key={row.id}
      onPress={() => {
        setFailed(null);
        const act = rowAction(row, AMRITVELA);
        if ('screen' in act) router.push(act.screen as never); else setAsking(row);
      }}
      accessibilityRole="button"
      accessibilityLabel={row.accessibilityLabel}
      accessibilityHint={row.detail}
      style={({ pressed }) => ({ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: t.line, backgroundColor: pressed ? t.bg : 'transparent' })}
    >
      <IconChip icon={row.target === 'amritvela' ? 'play-outline' : 'radio-outline'} size={36} />
      <View style={{ flex: 1 }}>
        <Text style={[type.label, { color: t.ink, fontSize: 16 }]}>{row.label}</Text>
        {row.gurmukhi ? <Text style={{ fontFamily: fonts.gurmukhi, fontSize: 15, color: t.ink }}>{row.gurmukhi}</Text> : null}
        <Text style={[type.small, { color: t.sub }]}>{row.detail}</Text>
      </View>
      <Ionicons name={row.target === 'amritvela' ? 'chevron-forward' : 'open-outline'} size={18} color={t.sub} />
    </Pressable>
  );

  const groups = stationGroups(content.radio, AMRITVELA, on('amritvela'));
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
      {groups.map((g) => (
        <View key={g.id}>
          <SectionTitle title={g.title} />
          <ListGroup>{g.rows.map(station)}</ListGroup>
        </View>
      ))}
      <Card tone="mint" style={{ marginTop: 16 }}>
        <P muted>{creditText(groups)}</P>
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
