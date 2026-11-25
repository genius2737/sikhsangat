// Full player card at the top of the Listen tab and the Library screens: state, errors with retry, seek bar (recordings),
// next/previous (library albums), the Gurbani text lit word by word (library tracks with timings) and the sleep timer.
import React from 'react';
import { ActivityIndicator, Linking, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, MIN_TOUCH, Pill, Row, fonts, type, useTheme } from '@/ui';
import { useListen, SEEK_SECONDS } from './PlayerProvider';
import { useNow } from './hooks';
import SeekBar from './SeekBar';
import SyncedText from '@/library/SyncedText';
import KirtanLines from '@/library/KirtanLines';
import { PLAY_TEXT, SLEEP_MINUTES, formatRemaining, friendlyError, isRecording, phaseLabel, subtitle } from './logic';


export default function NowPlaying() {
  const t = useTheme();
  const { item, phase, error, stalled, currentTime, duration, sleepEndsAt, sleepMinutes, sleptAt, toggle, stop, retry, seekBy, seekTo, setSleep, hasNext, hasPrev, next, prev } = useListen();
  const now = useNow(sleepEndsAt != null);
  if (!item) return null;
  const busy = phase === 'loading' || phase === 'buffering';
  const on = phase === 'playing' || busy;
  const kirtan = isRecording(item.kind);
  const sleepLeft = sleepEndsAt != null ? sleepEndsAt - now : 0;
  const queued = hasNext || hasPrev;
  const small = queued ? MIN_TOUCH : MIN_TOUCH + 4;
  // A station's official stream (Radio stations, Kirtan library rows on feat_radio): credit line and Open on site.
  const station = !!item.report && !!item.page;

  const round = (icon: React.ComponentProps<typeof Ionicons>['name'], label: string, onPress: () => void, big?: boolean, disabled?: boolean) => (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [{ opacity: disabled ? 0.4 : 1, width: big ? 64 : small, height: big ? 64 : small, borderRadius: 999, alignItems: 'center', justifyContent: 'center', backgroundColor: big ? t.accent : 'transparent', borderWidth: big ? 0 : 1, borderColor: t.onNavySub }, pressed && { opacity: 0.85 }]}
    >
      {big && busy ? <ActivityIndicator color={t.onAccent} /> : <Ionicons name={icon} size={big ? 30 : 22} color={big ? t.onAccent : t.onNavy} />}
    </Pressable>
  );

  return (
    <Card tone="navy" style={{ marginBottom: 20 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Ionicons name={kirtan ? 'musical-notes' : 'radio'} size={16} color={t.accent} />
        <Text style={[type.overline, { color: t.onNavySub, flex: 1 }]}>{item.kind === 'library' ? 'LIBRARY' : item.kind === 'vyakhya' ? 'VYAKHYA' : kirtan ? 'KIRTAN' : 'LIVE RADIO'}</Text>
        <Pressable onPress={stop} accessibilityRole="button" accessibilityLabel="Stop and close player" hitSlop={8} style={{ minWidth: MIN_TOUCH, minHeight: MIN_TOUCH, alignItems: 'flex-end', justifyContent: 'center' }}>
          <Ionicons name="close" size={22} color={t.onNavySub} />
        </Pressable>
      </View>
      <Text style={[type.title, { color: t.onNavy }]} numberOfLines={2}>{item.title}</Text>
      <Text style={[type.small, { color: t.onNavySub, marginTop: 2 }]} numberOfLines={1}>{subtitle(item)}</Text>
      {item.kind === 'library' && (item.artistGurmukhi || item.author) ? (
        <Text style={[type.small, { color: t.onNavySub, marginTop: 2 }]} numberOfLines={1}>
          {item.artist && item.artistGurmukhi ? <Text style={{ fontFamily: fonts.gurmukhi }}>{item.artistGurmukhi}</Text> : null}
          {item.artist && item.artistGurmukhi && item.author ? ' · ' : ''}
          {item.author ? `Bani: ${item.author}` : ''}
        </Text>
      ) : null}

      <View accessibilityLiveRegion="polite" style={{ marginTop: 12 }}>
        {phase === 'error' ? (
          <View style={{ gap: 6 }}>
            <Text style={[type.bodyStrong, { color: t.accent }]}>{phaseLabel.error}</Text>
            <Text style={[type.body, { color: t.onNavy }]}>{station ? PLAY_TEXT.failed : friendlyError(error, item.kind)}</Text>
            {error && error !== 'timeout' ? <Text style={[type.small, { color: t.onNavySub }]} numberOfLines={2}>Details: {error}</Text> : null}
          </View>
        ) : (
          <Text style={[type.label, { color: t.onNavySub }]}>
            {sleptAt ? 'Paused by the sleep timer' : phaseLabel[phase]}
            {stalled ? ' · this is taking a while. A slow connection or a busy stream.' : ''}
          </Text>
        )}
      </View>

      {kirtan && duration > 0 ? <SeekBar currentTime={currentTime} duration={duration} onSeek={seekTo} /> : null}

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: queued ? 8 : 20, marginTop: 16 }}>
        {queued ? round('play-skip-back', 'Previous track', prev) : null}
        {kirtan ? round('play-back', `Back ${SEEK_SECONDS} seconds`, () => seekBy(-SEEK_SECONDS)) : null}
        {round(phase === 'error' ? 'refresh' : on ? 'pause' : 'play', phase === 'error' ? 'Retry' : on ? 'Pause' : 'Play', toggle, true)}
        {kirtan ? round('play-forward', `Forward ${SEEK_SECONDS} seconds`, () => seekBy(SEEK_SECONDS)) : null}
        {queued ? round('play-skip-forward', 'Next track', next, false, !hasNext) : null}
      </View>
      {phase === 'error' || stalled ? <Button title="Try again" tone="ghost" icon="refresh" onPress={retry} style={{ marginTop: 16 }} /> : null}
      {phase === 'error' && item.page && !station ? <Button title="Open original page" tone="ghost" icon="open-outline" onPress={() => Linking.openURL(item.page!).catch(() => {})} style={{ marginTop: 8 }} /> : null}
      {(item.kind === 'library' || item.kind === 'vyakhya') && item.credit ? <Text style={[type.small, { color: t.onNavySub, marginTop: 12 }]}>{item.credit}</Text> : null}
      {station ? (
        // An official station stream: the credit, and the station's own site (always offered, small, beside the credit).
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 }}>
          <Text style={[type.small, { color: t.onNavySub, flex: 1 }]}>{item.credit}</Text>
          <Pressable onPress={() => Linking.openURL(item.page!).catch(() => {})} accessibilityRole="link" accessibilityLabel={`${PLAY_TEXT.openOnSite}: ${item.title}`}
            style={{ minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, borderRadius: 999, borderWidth: 1, borderColor: t.onNavySub }}>
            <Ionicons name="open-outline" size={16} color={t.onNavy} />
            <Text style={[type.label, { color: t.onNavy }]}>{PLAY_TEXT.openOnSite}</Text>
          </Pressable>
        </View>
      ) : null}
      {item.kind === 'library' ? <SyncedText /> : null}
      {item.kind === 'library' ? <KirtanLines /> : null}

      <View style={{ marginTop: 18, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.12)', paddingTop: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 }}>
          <Ionicons name="moon-outline" size={16} color={t.accent} />
          <Text style={[type.label, { color: t.onNavy, flex: 1 }]}>Sleep timer</Text>
          {sleepEndsAt != null ? <Text style={[type.label, { color: t.onNavySub }]} accessibilityLabel={`Stops in ${Math.ceil(sleepLeft / 60000)} minutes`}>Stops in {formatRemaining(sleepLeft)}</Text> : null}
        </View>
        <Row gap={8}>
          <Pill label="Off" active={sleepEndsAt == null} onPress={() => setSleep(null)} accessibilityLabel="Sleep timer off" />
          {SLEEP_MINUTES.map((m) => (
            <Pill key={m} label={`${m} min`} active={sleepMinutes === m} onPress={() => setSleep(m)} accessibilityLabel={`Stop playing after ${m} minutes`} />
          ))}
        </Row>
      </View>
    </Card>
  );
}
