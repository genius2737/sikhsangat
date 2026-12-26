import React, { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, Stack, useFocusEffect } from 'expo-router';
import { Card, fonts, GURMUKHI_LINE, ListGroup, P, radius, Screen, SectionTitle, type, typo, useA11yPass, useTheme } from '@/ui';
import { decorative, gurmukhiLang, pressedState } from '@/a11y';
import { Icon } from '@/art/Icon';
import { EmptyListen, OnboardListen } from '@/art';
import { Credit, Opener, PlayMark } from '@/listen/page';
import { StateNote } from '@/page/parts';
import { useContent } from '@/content';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { trCredit, trDetail, trSpoken } from '@/listen/say';
import { RADIO_GROUP, SCREEN_HREF } from '@/amritvela/logic';
import { aboutStation, creditText, FAV_PREFIX, favouriteRows, KINDS, loadedQuality, pickedQuality, recentRows, REGION_TEXT, regionGroups, rowAction, stationFavKey, stationGroups, stationIds, stationItem, TEXT, WORLDWIDE, type AmritvelaParts, type RadioKind, type RadioRow } from '@/radio/logic';
import { useRecentStations } from '@/radio/hooks';
import { LiveKirtan } from '@/radio/LiveKirtan';
import { QualityChoice } from '@/radio/QualityChoice';
import { useQualities } from '@/radio/quality';
import { useApp } from '@/store';
import { FavButton, useFavFolders } from '@/favourites/FavSheet';
import { useListen } from '@/listen/PlayerProvider';
import { useRowPlay, useStopForInPage, useStopForPlayer } from '@/inpage/hooks';
import { InPageMark } from '@/inpage/Mark';
import { closeInPage } from '@/inpage/store';
import { useRadioRows } from '@/listen/hooks';
import { useAnswering, useUnavailable } from '@/listen/useUnavailable';
import { UNAVAILABLE_TEXT, isHidden } from '@/listen/unavailable';
import NowPlaying from '@/listen/NowPlaying';
import EmbedCard, { type EmbedStation } from '@/listen/EmbedCard';
import { isDarbarSahib, phaseLabel } from '@/listen/logic';
import { VolumeButton, VolumePanel } from '@/listen/VolumeControl';
import { ScopedBox, useScoped } from '@/search/Scoped';
import { TEXT_OF } from '@/search/scopes';
import { HomeButton } from '@/page/WayOn';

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
  const ct = useChrome();
  const lang = useChromeLang(); // a Hindi reader does not get the station's name in Gurmukhi under the English one
  const { on, content } = useContent();
  const radioRows = useRadioRows();
  const [embedFor, setEmbedFor] = useState<EmbedStation | null>(null);
  const { item: current, phase, play, toggle, pause } = useListen();
  const [showVolume, setShowVolume] = useState(false);
  const folders = useFavFolders();
  const regionsOn = content.config.feat_radio_regions === 'on'; // off by default
  const { state, toggleFav } = useApp();
  const recent = useRecentStations(regionsOn);
  const [kind, setKind] = useState<RadioKind | 'all'>('all');
  const qualities = useQualities(); // a station's name -> the sound quality chosen for it
  // feat_inpage_play: one player at a time, the card above the list or the one at the bottom.
  const rowPlayOf = useRowPlay();
  const inPage = useStopForInPage(() => setEmbedFor(null));
  useStopForPlayer(() => setEmbedFor(null));
  // Leaving the screen closes the station's player, so it never plays on behind another page (critique M18).
  useFocusEffect(useCallback(() => () => setEmbedFor(null), []));
  const unavailable = useUnavailable();
  const answering = useAnswering(radioRows, embedFor?.id);
  const all = stationGroups(answering, AMRITVELA, on('amritvela'))
    .map((g) => ({ ...g, rows: g.rows.filter((r) => r.id === embedFor?.id || !isHidden(unavailable('radio', r.id))) })).filter((g) => g.rows.length);
  const find = useScoped('radio', all.flatMap((g) => g.rows), TEXT_OF.radio);
  const volumeOn = content.config.feat_radio_volume === 'on'; // off by default (on() treats a missing switch as on)
  if (!on('radio')) return <Screen grid><Stack.Screen options={{ title: ct(TEXT.title) }} /><StateNote art={EmptyListen} body={ct(TEXT.off)}><HomeButton /></StateNote></Screen>;


  const favIds = state.favorites.filter((k) => k.startsWith(FAV_PREFIX)).map((k) => k.slice(FAV_PREFIX.length));
  // The quality that plays: the one playing, else the one chosen before, else the best.
  const chosenOf = (st: RadioRow, playingQ?: string) => pickedQuality(st, playingQ ?? qualities[st.label]);
  const qualityOf = (st: RadioRow, row: RadioRow, stationPlaying: boolean) => (st.qualities ? (
    <QualityChoice title={st.label} ids={st.qualities.map((q) => q.id)} value={row.id} onPick={(id) => {
      // Playing now: carry on in the chosen quality straight away.
      const next = stationItem(pickedQuality(st, id));
      if (stationPlaying && next && next.key !== current?.key) play(next);
    }} />
  ) : null);
  // Live kirtan from Sri Harmandir Sahib: the first card while nothing plays.
  const darbar = !current && !embedFor ? all.flatMap((g) => g.rows).find((r) => isDarbarSahib(r, r.label) && !unavailable('radio', r.id)) : undefined;
  const playDarbar = () => { const it = darbar && stationItem(chosenOf(darbar)); if (it) { if (regionsOn) recent.add(darbar.id); setEmbedFor(null); play(it); } };
  // One row per station; a station with several sound qualities plays the chosen one (the best until one is chosen).
  const station = (st: RadioRow) => {
    // Until one is chosen here, a quality already playing (chosen on the Listen tab) is the one shown.
    const playingQ = loadedQuality(st, current?.key);
    // Any quality of this station is playing now (not paused): a new quality chosen carries on straight away.
    const stationPlaying = !!playingQ && phase !== 'paused' && phase !== 'error';
    let row = chosenOf(st, playingQ);
    const it = stationItem(row);
    const isCurrent = !!it && current?.key === it.key;
    const active = isCurrent && phase !== 'paused' && phase !== 'error';
    const state = isCurrent ? (phase === 'error' ? ct("Couldn't play · tap to retry") : ct(phaseLabel[phase])) : unavailable('radio', row.id) ? ct(UNAVAILABLE_TEXT) : '';
    const icon = row.embed ? 'radio-outline' : row.target === 'amritvela' ? 'chevron-forward' : 'open-outline';
    const savedIds = stationIds(st).filter((id) => favIds.includes(id));
    const faved = savedIds.length > 0;
    // With favourite folders on, their heart button saves the same 'radio:<id>' favourite, so no second button.
    const star = regionsOn && !folders && row.target !== 'amritvela';
    const here = rowPlayOf && !it && row.target !== 'amritvela' ? rowPlayOf(row.embed || row.url || '', row.label) : null;
    row = { ...row, accessibilityLabel: here ? here.name : trSpoken(row.accessibilityLabel, ct) };
    const stName = row.target === 'amritvela' ? ct(st.label) : st.label; // only the ready-made Amritvela row; a station's name stays as written
    // What it is and where from; a channel's name said in Punjabi or Hindi where there is one. The play mark says the rest.
    const detailShown = [ct(st.label) !== st.label && stName === st.label ? ct(st.label) : '', trDetail(aboutStation(row.detail), ct)].filter(Boolean).join(' · ');
    const detailText = [state, detailShown, !state && here && !here.play ? here.words : ''].filter(Boolean).join(' · ');
    return (
    <View key={st.id}>
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
    <Pressable
      onPress={() => {
        const act = rowAction(row, AMRITVELA);
        if (regionsOn && row.target !== 'amritvela') recent.add(st.id);
        if ('screen' in act) router.push(act.screen as never);
        else if ('play' in act) { setEmbedFor(null); if (current?.key === act.play.key) toggle(); else play(act.play); }
        // The station's own player in a frame: the player bar pauses, so two sounds never play at once.
        else if ('embed' in act) { pause(); closeInPage(); setEmbedFor({ list: 'radio', id: row.id, title: row.label, credit: row.credit || '', embed: act.embed, url: row.url || '' }); }
      }}
      accessibilityRole="button"
      accessibilityLabel={row.accessibilityLabel}
      accessibilityHint={it ? ct(active ? 'Pauses the station' : 'Plays the station in this app') : trDetail(row.detail, ct)}
      style={({ pressed }) => ({ flex: 1, minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 6, paddingVertical: 12, backgroundColor: pressed ? t.sand : 'transparent' })}
    >
      <View style={{ flex: 1 }}>
        <Text style={[typo('bodyStrong', stName), { color: t.ink }]}>{stName}</Text>
        {row.gurmukhi && lang !== 'hi' ? <Text {...(gurmukhiLang(a11y) as object)} style={{ fontFamily: fonts.gurmukhi, fontSize: 15, lineHeight: GURMUKHI_LINE(15), color: t.ink }}>{row.gurmukhi}</Text> : null}
        {detailText ? <Text style={[typo('small', detailText), { color: t.sub }]}>{detailText}</Text> : null}
      </View>
      {here?.play ? <InPageMark current={inPage?.url === (row.embed || row.url)} /> : it ? <PlayMark playing={active} current={isCurrent} /> : <View style={{ width: 40, alignItems: 'center' }}><Icon name={icon} size={20} color={t.sub} /></View>}
    </Pressable>
    <FavButton item={{ key: stationFavKey(st, favIds), title: st.label }} />
    {star ? (
      <Pressable
        onPress={() => (faved ? savedIds.forEach((id) => toggleFav(FAV_PREFIX + id)) : toggleFav(FAV_PREFIX + st.id))}
        accessibilityRole="button"
        accessibilityLabel={`${ct(faved ? REGION_TEXT.unstar : REGION_TEXT.star)}: ${st.label}`}
        accessibilityState={{ selected: faved }}
        {...pressedState(faved)}
        hitSlop={4}
        style={{ minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' }}
      >
        <View {...decorative(a11y)}><Icon name={faved ? 'heart' : 'heart-outline'} size={24} color={t.icon} /></View>
      </Pressable>
    ) : null}
    </View>
    {st.qualities ? <View style={{ paddingHorizontal: 6 }}>{qualityOf(st, row, stationPlaying)}</View> : null}
    </View>
    );
  };

  const groups = find.active ? all.map((g) => ({ ...g, rows: g.rows.filter((r) => find.shown.includes(r)) })).filter((g) => g.rows.length) : all;
  const shown = regionsOn ? regionGroups(groups, favIds, kind) : groups;
  const favRows = regionsOn ? favouriteRows(groups, favIds) : [];
  const recentList = regionsOn ? recentRows(groups, recent.ids) : [];
  return (
    <Screen grid>
      <Stack.Screen options={{ title: ct(TEXT.title) }} />
      {current?.report ? <NowPlaying /> : null}
      {/* The player card above has its own Volume. */}
      {volumeOn && current?.kind === 'radio' && !current.report && !embedFor ? (
        <Card tone="navy" style={{ marginBottom: 20 }}>
          <View testID="radio-stream-volume" style={{ gap: 8 }}>
            <Text style={[typo('small', current.title), { color: t.onNavySub }]} numberOfLines={1}>{current.title}</Text>
            <View style={{ flexDirection: 'row' }}><VolumeButton open={showVolume} onPress={() => setShowVolume(!showVolume)} /></View>
            {showVolume ? <VolumePanel /> : null}
          </View>
        </Card>
      ) : null}
      {embedFor ? <EmbedCard key={embedFor.id} station={embedFor} volumeOn={volumeOn} onClose={() => setEmbedFor(null)} /> : null}
      {darbar ? <LiveKirtan onPlay={playDarbar} /> : current || embedFor ? null : <Opener art={OnboardListen} width={220}>{ct(TEXT.intro)}</Opener>}
      {find.on ? <ScopedBox scope="radio" query={find.query} setQuery={find.setQuery} count={find.active ? find.shown.length : null} /> : null}
      {regionsOn ? (
        <View accessibilityRole="radiogroup" accessibilityLabel={ct(REGION_TEXT.kindLabel)} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 }}>
          {[{ id: 'all' as const, label: ct(REGION_TEXT.all) }, ...KINDS].map((k) => (
            <Pressable
              key={k.id}
              onPress={() => setKind(k.id)}
              accessibilityRole="radio"
              accessibilityLabel={ct(k.label)}
              accessibilityState={{ selected: kind === k.id }}
              aria-checked={kind === k.id}
              style={{ minHeight: 48, minWidth: 48, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center', borderRadius: radius.chip, borderWidth: 1, borderColor: kind === k.id ? t.primary : t.line, backgroundColor: kind === k.id ? t.primary : 'transparent' }}
            >
              <Text style={[typo('label', ct(k.label)), { color: kind === k.id ? t.onPrimary : t.ink }]}>{ct(k.label)}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
      {favRows.length ? <View><SectionTitle title={ct(REGION_TEXT.favourites)} /><ListGroup>{favRows.map(station)}</ListGroup></View> : null}
      {recentList.length ? <View><SectionTitle title={ct(REGION_TEXT.recent)} /><ListGroup>{recentList.map(station)}</ListGroup></View> : null}
      {regionsOn && shown.length === 0 ? <Card><P muted>{ct(REGION_TEXT.empty)}</P></Card> : null}
      {shown.map((g) => (
        <View key={g.id}>
          <SectionTitle title={ct(g.title === WORLDWIDE && !shown.some((x) => x.id.startsWith('region-') && x.title !== WORLDWIDE) ? 'Radio stations' : g.title)} />
          <ListGroup>{g.rows.map(station)}</ListGroup>
        </View>
      ))}
      <Credit>{trCredit(creditText(groups), ct)}</Credit>
    </Screen>
  );
}
