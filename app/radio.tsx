import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Card, fonts, IconChip, ListGroup, P, Screen, SectionTitle, type, useA11yPass, useTheme } from '@/ui';
import { decorative, gurmukhiLang } from '@/a11y';
import { useContent } from '@/content';
import { RADIO_GROUP, SCREEN_HREF } from '@/amritvela/logic';
import { creditText, rowAction, stationGroups, stationItem, TEXT, type AmritvelaParts, type RadioRow } from '@/radio/logic';
import { useListen } from '@/listen/PlayerProvider';
import { useRadioRows } from '@/listen/hooks';
import NowPlaying from '@/listen/NowPlaying';
import EmbedCard, { type EmbedStation } from '@/listen/EmbedCard';
import { phaseLabel } from '@/listen/logic';
import { VolumeButton, VolumePanel } from '@/listen/VolumeControl';

// The Amritvela row reuses the group and screen address from src/amritvela/logic.ts.
const AMRITVELA: AmritvelaParts = { group: RADIO_GROUP, href: SCREEN_HREF };

// Radio: plain station names from the dashboard. Only stations that play inside the app are listed (owner, 30 Nov
// 2026): one with an official https stream plays in the app's shared player bar (it keeps playing on other screens);
// one with an official embed player (a station's own, or YouTube's for a channel's live stream) shows that player. The
// Amritvela tap opens the in-app Amritvela screen. Nothing opens a website or another app, nothing plays until the
// person taps, and nothing is downloaded or stored here. docs/RADIO.md lists what plays and what does not.
export default function Radio() {
  const t = useTheme();
  const a11y = useA11yPass();
  const { on, content } = useContent();
  const radioRows = useRadioRows();
  const [embedFor, setEmbedFor] = useState<EmbedStation | null>(null);
  const { item: current, phase, play, toggle, pause } = useListen();
  const [showVolume, setShowVolume] = useState(false);
  const volumeOn = content.config.feat_radio_volume === 'on'; // off by default (on() treats a missing switch as on)
  if (!on('radio')) return <Screen><Stack.Screen options={{ title: TEXT.title }} /><Card><P>{TEXT.off}</P></Card></Screen>;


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
        const act = rowAction(row, AMRITVELA);
        if ('screen' in act) router.push(act.screen as never);
        else if ('play' in act) { setEmbedFor(null); if (current?.key === act.play.key) toggle(); else play(act.play); }
        // The station's own player in a frame: the player bar pauses, so two sounds never play at once.
        else if ('embed' in act) { pause(); setEmbedFor({ list: 'radio', id: row.id, title: row.label, credit: row.credit || '', embed: act.embed, url: row.url || '' }); }
      }}
      accessibilityRole="button"
      accessibilityLabel={row.accessibilityLabel}
      accessibilityHint={it ? (active ? 'Pauses the station' : 'Plays the station in this app') : row.detail}
      style={({ pressed }) => ({ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: t.line, backgroundColor: pressed ? t.bg : 'transparent' })}
    >
      <IconChip icon={row.target === 'amritvela' ? 'play-outline' : 'radio-outline'} size={36} />
      <View style={{ flex: 1 }}>
        <Text style={[type.label, { color: t.ink, fontSize: 16 }]}>{row.label}</Text>
        {row.gurmukhi ? <Text {...(gurmukhiLang(a11y) as object)} style={{ fontFamily: fonts.gurmukhi, fontSize: 15, color: t.ink }}>{row.gurmukhi}</Text> : null}
        <Text style={[type.small, { color: t.sub }]}>{state ? `${state} · ${row.detail}` : row.detail}</Text>
      </View>
      <Ionicons name={icon} size={it ? 30 : 18} color={isCurrent ? t.icon : t.sub} {...decorative(a11y)} />
    </Pressable>
    );
  };

  const groups = stationGroups(radioRows, AMRITVELA, on('amritvela'));
  return (
    <Screen>
      <Stack.Screen options={{ title: TEXT.title }} />
      {current?.report ? <NowPlaying /> : null}
      {volumeOn && current?.kind === 'radio' && !embedFor ? (
        <Card tone="navy" style={{ marginBottom: 20 }}>
          <View testID="radio-stream-volume" style={{ gap: 8 }}>
            <Text style={[type.small, { color: t.onNavySub }]} numberOfLines={1}>{current.title}</Text>
            <View style={{ flexDirection: 'row' }}><VolumeButton open={showVolume} onPress={() => setShowVolume(!showVolume)} /></View>
            {showVolume ? <VolumePanel /> : null}
          </View>
        </Card>
      ) : null}
      {embedFor ? <EmbedCard key={embedFor.id} station={embedFor} volumeOn={volumeOn} onClose={() => setEmbedFor(null)} /> : null}
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <IconChip icon="radio" />
          <P style={{ flex: 1 }}>{TEXT.intro}</P>
        </View>
      </Card>
      {groups.map((g) => (
        <View key={g.id}>
          <SectionTitle title={g.title} />
          <ListGroup>{g.rows.map(station)}</ListGroup>
        </View>
      ))}
      <Card tone="mint" style={{ marginTop: 16 }}>
        <P muted>{creditText(groups)}</P>
      </Card>
    </Screen>
  );
}
