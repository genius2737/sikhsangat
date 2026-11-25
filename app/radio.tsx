import React, { useState } from 'react';
import { Linking, Modal, Pressable, Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, fonts, IconChip, ListGroup, P, Screen, SectionTitle, type, useTheme } from '@/ui';
import { useContent } from '@/content';
import { RADIO_GROUP, SCREEN_HREF } from '@/amritvela/logic';
import { creditText, failedText, openRow, rowAction, stationGroups, stationItem, TEXT, type AmritvelaParts, type RadioRow } from '@/radio/logic';
import { useListen } from '@/listen/PlayerProvider';
import { useRadioRows } from '@/listen/hooks';
import NowPlaying from '@/listen/NowPlaying';
import EmbedCard, { type EmbedStation } from '@/listen/EmbedCard';
import { phaseLabel } from '@/listen/logic';

// The Amritvela row reuses the group and screen address from src/amritvela/logic.ts.
const AMRITVELA: AmritvelaParts = { group: RADIO_GROUP, href: SCREEN_HREF };

// Radio: plain station names from the dashboard (built-in names while it has none). A station with an official https
// stream plays in the app's shared player bar (it keeps playing on other screens); one with an official embed player
// shows that player; any other tap shows a short note, then opens the station's own page. The Amritvela tap opens the
// in-app Amritvela screen. Nothing plays until the person taps, and nothing is downloaded or stored here.
export default function Radio() {
  const t = useTheme();
  const { on } = useContent();
  const radioRows = useRadioRows();
  const [asking, setAsking] = useState<RadioRow | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [embedFor, setEmbedFor] = useState<EmbedStation | null>(null);
  const { item: current, phase, play, toggle, pause } = useListen();
  if (!on('radio')) return <Screen><Stack.Screen options={{ title: TEXT.title }} /><Card><P>{TEXT.off}</P></Card></Screen>;

  const go = async () => {
    const row = asking;
    setAsking(null);
    if (!row) return;
    setFailed(null);
    const opened = await openRow(row, (url) => Linking.openURL(url));
    if (!opened) setFailed(failedText(row));
  };

  const station = (row: RadioRow) => {
    const it = stationItem(row);
    const isCurrent = !!it && current?.key === it.key;
    const active = isCurrent && phase !== 'paused' && phase !== 'error';
    const state = isCurrent ? (phase === 'error' ? "Couldn't play" : phaseLabel[phase]) : '';
    const icon = it ? (active ? 'pause-circle' : 'play-circle') : row.embed ? 'radio-outline' : row.target === 'amritvela' ? 'chevron-forward' : 'open-outline';
    return (
    <Pressable
      key={row.id}
      onPress={() => {
        setFailed(null);
        const act = rowAction(row, AMRITVELA);
        if ('screen' in act) router.push(act.screen as never);
        else if ('play' in act) { setEmbedFor(null); if (current?.key === act.play.key) toggle(); else play(act.play); }
        // The station's own player in a frame: the player bar pauses, so two sounds never play at once.
        else if ('embed' in act) { pause(); setEmbedFor({ list: 'radio', id: row.id, title: row.label, credit: row.credit || '', embed: act.embed, url: row.url || '' }); }
        else setAsking(row);
      }}
      accessibilityRole="button"
      accessibilityLabel={row.accessibilityLabel}
      accessibilityHint={it ? (active ? 'Pauses the station' : 'Plays the station in this app') : row.detail}
      style={({ pressed }) => ({ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: t.line, backgroundColor: pressed ? t.bg : 'transparent' })}
    >
      <IconChip icon={row.target === 'amritvela' ? 'play-outline' : 'radio-outline'} size={36} />
      <View style={{ flex: 1 }}>
        <Text style={[type.label, { color: t.ink, fontSize: 16 }]}>{row.label}</Text>
        {row.gurmukhi ? <Text style={{ fontFamily: fonts.gurmukhi, fontSize: 15, color: t.ink }}>{row.gurmukhi}</Text> : null}
        <Text style={[type.small, { color: t.sub }]}>{state ? `${state} · ${row.detail}` : row.detail}</Text>
      </View>
      <Ionicons name={icon} size={it ? 30 : 18} color={isCurrent ? t.icon : t.sub} />
    </Pressable>
    );
  };

  const groups = stationGroups(radioRows, AMRITVELA, on('amritvela'));
  return (
    <Screen>
      <Stack.Screen options={{ title: TEXT.title }} />
      {current?.report ? <NowPlaying /> : null}
      {embedFor ? <EmbedCard key={embedFor.id} station={embedFor} onClose={() => setEmbedFor(null)} /> : null}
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
