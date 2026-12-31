// Floating player shown above the tab bar (or the bottom edge on stack screens) while something is loaded.
// Rendered once in app/_layout.tsx so it stays across tabs. Hidden on the Listen tab, which has the full player.
import React from 'react';
import { ActivityIndicator, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { MIN_TOUCH, typo, useTheme, radius, edge } from '@/ui';
import { useListen } from './PlayerProvider';
import { PLAY_TEXT, phaseLabel, stationTitle, subtitle } from './logic';
import { openPlayer } from './home';
import { useContent } from '@/content';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { useTitles } from '@/titles/useTitles';
import { MINI_PLAYER_HEIGHT, useMiniPlayerPlacement } from './placement';
import { BoundedVolumePanel, VolumeButton } from './VolumeControl';
import { GRID_WIDE } from '@/layout';
import { useTextScale } from '@/display/lines';
import { openLink } from '@/links/open';
import { PlayingSave } from '@/favourites/PlayingSave';
import SeekTen from './SeekTen';
import { isDeadHere } from '@/links/useWebDead';

export default function MiniPlayer() {
  const t = useTheme();
  const ct = useChrome(), lang = useChromeLang();
  const { item, phase, toggle, stop, retry } = useListen();
  const { visible, bottom } = useMiniPlayerPlacement();
  const { on: featureOn } = useContent();
  const { tt, flag } = useTitles();
  // The one-line bar has no room for the "not yet checked" line, so a title that is only a machine suggestion shows as it
  // came here; the full player shows the suggestion with its line.
  const shown = item ? (item.kind === 'library' && !flag('track', item.id, item.title) ? tt('track', item.id, item.title) : stationTitle(item, lang, ct)) : '';
  const [showVolume, setShowVolume] = React.useState(false);
  const { height, width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const scale = useTextScale();
  if (!visible || !item) return null;
  // The same raised card as every box (job 70): a thin line and a gold 3 px bottom edge, on the theme's navy.
  const bar = { backgroundColor: t.navy, borderRadius: radius.card, borderWidth: edge.line, borderColor: t.navy, borderBottomWidth: edge.width, borderBottomColor: t.accent };
  const busy = phase === 'loading' || phase === 'buffering';
  const on = phase === 'playing' || busy;
  // An official station stream (feat_radio): its Source credit, and Open on site beside Play.
  const station = !!item.report && !!item.page;
  // The station's own site: not offered on the website when it cannot show that page (owner, 20 Dec 2026).
  const siteLink = station && !isDeadHere(item.page);
  const line = phase === 'error' ? ct("Couldn't play · tap to retry") : phase === 'paused' ? subtitle(item, ct) : ct(phaseLabel[phase]);
  // On a phone the name and four plain buttons (Pause, Save, Volume, Close) are all there is room to read and press, so the
  // ornament goes, the 10-second pair is in the full player only, and while it plays (the pause sign says so) the name takes both lines.
  const narrow = width < 480 || scale > 1.3;
  const nameOnly = narrow && phase === 'playing';
  const home = openPlayer(item, { listen: featureOn('listen'), library: featureOn('library') }); // each kind goes back to its own page (src/listen/home.ts)
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 12, right: 12, bottom }}>
      {/* The volume panel opens above the bar, on the same navy, and stays until Volume is tapped again. */}
      {showVolume ? (
        // On a short screen (a phone on its side) it scrolls inside the room above the bar instead of running off the top.
        <View style={[bar, { marginBottom: 8, maxWidth: 520, width: '100%', alignSelf: 'center' }]}>
          <View style={{ paddingHorizontal: 4 }}>
            <BoundedVolumePanel room={Math.max(160, height - bottom - MINI_PLAYER_HEIGHT - 24 - insets.top)} />
          </View>
        </View>
      ) : null}
      {/* At least this tall: a Gurmukhi title or large app text makes it grow instead of being cut. */}
      <View style={[bar, { width: '100%', maxWidth: GRID_WIDE, alignSelf: 'center', minHeight: MINI_PLAYER_HEIGHT, paddingVertical: 4, flexDirection: 'row', alignItems: 'center', paddingLeft: 12, paddingRight: 4, gap: 4 }]}>
        <Pressable
          onPress={phase === 'error' ? retry : () => router.navigate(home as never)}
          accessibilityRole="button"
          accessibilityLabel={phase === 'error' ? `${shown}, ${ct("couldn't play, retry")}` : ct('{title}, {state}. Open player', { title: shown, state: ct(phaseLabel[phase] || 'paused') })}
          style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: MIN_TOUCH }}
        >
          {narrow ? null : <View style={{ width: 40, height: 40, borderRadius: radius.chip, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name={item.kind === 'radio' ? 'radio' : 'musical-notes'} size={20} color={t.onAccent} />
          </View>}
          <View style={{ flex: 1 }}>
            {/* A Gurmukhi title or credit gets the 1.9 line height (typo), so its vowel signs are not cut by numberOfLines. */}
            <Text numberOfLines={nameOnly ? 2 : 1} style={[typo('label', shown), { color: t.onNavy }]}>{shown}</Text>
            {nameOnly ? null : <Text numberOfLines={1} style={[typo('small', line), { color: phase === 'error' ? t.accent : t.onNavySub }]}>{line}</Text>}
          </View>
        </Pressable>
        <Pressable
          onPress={toggle}
          accessibilityRole="button"
          accessibilityLabel={ct(phase === 'error' ? 'Try again' : on ? 'Pause' : 'Play')}
          hitSlop={4}
          style={{ width: MIN_TOUCH, height: MIN_TOUCH, borderRadius: radius.round, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center' }}
        >
          {busy ? <ActivityIndicator color={t.onAccent} /> : <Ionicons name={phase === 'error' ? 'refresh' : on ? 'pause' : 'play'} size={26} color={t.onAccent} />}
        </Pressable>
        {station || narrow ? null : <SeekTen />}
        <PlayingSave item={item} />
        <VolumeButton compact open={showVolume} onPress={() => setShowVolume(!showVolume)} />
        {siteLink && !narrow ? (
          <Pressable onPress={() => openLink(item.page!, { title: item.title })} accessibilityRole="link" accessibilityLabel={`${ct(PLAY_TEXT.openOnSite)}: ${item.title}`} hitSlop={4} style={{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="open-outline" size={20} color={t.onNavySub} />
          </Pressable>
        ) : null}
        <Pressable onPress={stop} accessibilityRole="button" accessibilityLabel={ct('Stop and close player')} hitSlop={4} style={{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="close" size={24} color={t.onNavy} />
        </Pressable>
      </View>
    </View>
  );
}
