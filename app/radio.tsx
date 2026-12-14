import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { Card, fonts, GURMUKHI_LINE, ListGroup, Screen, SectionTitle, type, useA11yPass, useTheme } from '@/ui';
import { gurmukhiLang } from '@/a11y';
import { Icon } from '@/art/Icon';
import { EmptyListen, OnboardListen } from '@/art';
import { Credit, Opener, PlayMark } from '@/listen/page';
import { StateNote } from '@/page/parts';
import { useContent } from '@/content';
import { RADIO_GROUP, SCREEN_HREF } from '@/amritvela/logic';
import { creditText, rowAction, stationGroups, stationItem, TEXT, type AmritvelaParts, type RadioRow } from '@/radio/logic';
import { FavButton } from '@/favourites/FavSheet';
import { useListen } from '@/listen/PlayerProvider';
import { useRowPlay, useStopForInPage } from '@/inpage/hooks';
import { InPageMark } from '@/inpage/Mark';
import { closeInPage } from '@/inpage/store';
import { useRadioRows } from '@/listen/hooks';
import NowPlaying from '@/listen/NowPlaying';
import EmbedCard, { type EmbedStation } from '@/listen/EmbedCard';
import { phaseLabel } from '@/listen/logic';
import { VolumeButton, VolumePanel } from '@/listen/VolumeControl';
import { ScopedBox, useScoped } from '@/search/Scoped';
import { TEXT_OF } from '@/search/scopes';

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
  // feat_inpage_play: one player at a time, the card above the list or the one at the bottom.
  const rowPlayOf = useRowPlay();
  const inPage = useStopForInPage(() => setEmbedFor(null));
  const all = stationGroups(radioRows, AMRITVELA, on('amritvela'));
  const find = useScoped('radio', all.flatMap((g) => g.rows), TEXT_OF.radio);
  const volumeOn = content.config.feat_radio_volume === 'on'; // off by default (on() treats a missing switch as on)
  if (!on('radio')) return <Screen><Stack.Screen options={{ title: TEXT.title }} /><StateNote art={EmptyListen} body={TEXT.off} /></Screen>;


  const station = (row: RadioRow) => {
    const it = stationItem(row);
    const isCurrent = !!it && current?.key === it.key;
    const active = isCurrent && phase !== 'paused' && phase !== 'error';
    const state = isCurrent ? (phase === 'error' ? "Couldn't play · tap to retry" : phaseLabel[phase]) : '';
    const icon = row.embed ? 'radio-outline' : row.target === 'amritvela' ? 'chevron-forward' : 'open-outline';
    const here = rowPlayOf && !it && row.target !== 'amritvela' ? rowPlayOf(row.embed || row.url || '', row.label) : null;
    if (here) row = { ...row, accessibilityLabel: here.name };
    return (
    <View key={row.id} style={{ flexDirection: 'row', alignItems: 'center' }}>
    <Pressable
      onPress={() => {
        const act = rowAction(row, AMRITVELA);
        if ('screen' in act) router.push(act.screen as never);
        else if ('play' in act) { setEmbedFor(null); if (current?.key === act.play.key) toggle(); else play(act.play); }
        // The station's own player in a frame: the player bar pauses, so two sounds never play at once.
        else if ('embed' in act) { pause(); closeInPage(); setEmbedFor({ list: 'radio', id: row.id, title: row.label, credit: row.credit || '', embed: act.embed, url: row.url || '' }); }
      }}
      accessibilityRole="button"
      accessibilityLabel={row.accessibilityLabel}
      accessibilityHint={it ? (active ? 'Pauses the station' : 'Plays the station in this app') : row.detail}
      style={({ pressed }) => ({ flex: 1, minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 6, paddingVertical: 12, backgroundColor: pressed ? t.sand : 'transparent' })}
    >
      <View style={{ flex: 1 }}>
        <Text style={[type.bodyStrong, { color: t.ink }]}>{row.label}</Text>
        {row.gurmukhi ? <Text {...(gurmukhiLang(a11y) as object)} style={{ fontFamily: fonts.gurmukhi, fontSize: 15, lineHeight: GURMUKHI_LINE(15), color: t.ink }}>{row.gurmukhi}</Text> : null}
        <Text style={[type.small, { color: t.sub }]}>{state ? `${state} · ${row.detail}` : here && !here.play ? `${row.detail} · ${here.words}` : row.detail}</Text>
      </View>
      {here?.play ? <InPageMark current={inPage?.url === (row.embed || row.url)} /> : it ? <PlayMark playing={active} current={isCurrent} /> : <View style={{ width: 40, alignItems: 'center' }}><Icon name={icon} size={20} color={t.sub} /></View>}
    </Pressable>
    <FavButton item={{ key: `radio:${row.id}`, title: row.label }} />
    </View>
    );
  };

  const groups = find.active ? all.map((g) => ({ ...g, rows: g.rows.filter((r) => find.shown.includes(r)) })).filter((g) => g.rows.length) : all;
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
      {current || embedFor ? null : <Opener art={OnboardListen} width={220}>{TEXT.intro}</Opener>}
      {find.on ? <ScopedBox scope="radio" query={find.query} setQuery={find.setQuery} count={find.active ? find.shown.length : null} /> : null}
      {groups.map((g) => (
        <View key={g.id}>
          <SectionTitle title={g.title} />
          <ListGroup>{g.rows.map(station)}</ListGroup>
        </View>
      ))}
      <Credit>{creditText(groups)}</Credit>
    </Screen>
  );
}
