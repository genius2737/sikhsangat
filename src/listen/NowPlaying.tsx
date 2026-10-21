// Full player card at the top of the Listen tab: state, errors with retry, seek (kirtan) and the sleep timer.
import React from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, MIN_TOUCH, Pill, ProgressBar, Row, type, useTheme } from '@/ui';
import { useListen, SEEK_SECONDS } from './PlayerProvider';
import { useNow } from './hooks';
import { SLEEP_MINUTES, formatRemaining, friendlyError, phaseLabel, subtitle } from './logic';

const clock = (s: number) => formatRemaining(Math.max(0, s) * 1000);

export default function NowPlaying() {
  const t = useTheme();
  const { item, phase, error, stalled, currentTime, duration, sleepEndsAt, sleepMinutes, sleptAt, toggle, stop, retry, seekBy, setSleep } = useListen();
  const now = useNow(sleepEndsAt != null);
  if (!item) return null;
  const busy = phase === 'loading' || phase === 'buffering';
  const on = phase === 'playing' || busy;
  const kirtan = item.kind === 'kirtan';
  const sleepLeft = sleepEndsAt != null ? sleepEndsAt - now : 0;

  const round = (icon: React.ComponentProps<typeof Ionicons>['name'], label: string, onPress: () => void, big?: boolean) => (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [{ width: big ? 64 : MIN_TOUCH + 4, height: big ? 64 : MIN_TOUCH + 4, borderRadius: 999, alignItems: 'center', justifyContent: 'center', backgroundColor: big ? t.accent : 'transparent', borderWidth: big ? 0 : 1, borderColor: t.onNavySub }, pressed && { opacity: 0.85 }]}
    >
      {big && busy ? <ActivityIndicator color={t.onAccent} /> : <Ionicons name={icon} size={big ? 30 : 22} color={big ? t.onAccent : t.onNavy} />}
    </Pressable>
  );

  return (
    <Card tone="navy" style={{ marginBottom: 20 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Ionicons name={kirtan ? 'musical-notes' : 'radio'} size={16} color={t.accent} />
        <Text style={[type.overline, { color: t.onNavySub, flex: 1 }]}>{kirtan ? 'KIRTAN' : 'LIVE RADIO'}</Text>
        <Pressable onPress={stop} accessibilityRole="button" accessibilityLabel="Stop and close player" hitSlop={8} style={{ minWidth: MIN_TOUCH, minHeight: MIN_TOUCH, alignItems: 'flex-end', justifyContent: 'center' }}>
          <Ionicons name="close" size={22} color={t.onNavySub} />
        </Pressable>
      </View>
      <Text style={[type.title, { color: t.onNavy }]} numberOfLines={2}>{item.title}</Text>
      <Text style={[type.small, { color: t.onNavySub, marginTop: 2 }]} numberOfLines={1}>{subtitle(item)}</Text>

      <View accessibilityLiveRegion="polite" style={{ marginTop: 12 }}>
        {phase === 'error' ? (
          <View style={{ gap: 6 }}>
            <Text style={[type.bodyStrong, { color: t.accent }]}>{phaseLabel.error}</Text>
            <Text style={[type.body, { color: t.onNavy }]}>{friendlyError(error, item.kind)}</Text>
            {error && error !== 'timeout' ? <Text style={[type.small, { color: t.onNavySub }]} numberOfLines={2}>Details: {error}</Text> : null}
          </View>
        ) : (
          <Text style={[type.label, { color: t.onNavySub }]}>
            {sleptAt ? 'Paused by the sleep timer' : phaseLabel[phase]}
            {stalled ? ' · this is taking a while. A slow connection or a busy stream.' : ''}
          </Text>
        )}
      </View>

      {kirtan && duration > 0 ? (
        <View style={{ marginTop: 12 }}>
          <ProgressBar value={currentTime / duration} track={t.onNavySub} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
            <Text style={[type.small, { color: t.onNavySub }]}>{clock(currentTime)}</Text>
            <Text style={[type.small, { color: t.onNavySub }]}>{clock(duration)}</Text>
          </View>
        </View>
      ) : null}

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 20, marginTop: 16 }}>
        {kirtan ? round('play-back', `Back ${SEEK_SECONDS} seconds`, () => seekBy(-SEEK_SECONDS)) : null}
        {round(phase === 'error' ? 'refresh' : on ? 'pause' : 'play', phase === 'error' ? 'Retry' : on ? 'Pause' : 'Play', toggle, true)}
        {kirtan ? round('play-forward', `Forward ${SEEK_SECONDS} seconds`, () => seekBy(SEEK_SECONDS)) : null}
      </View>
      {phase === 'error' || stalled ? <Button title="Try again" tone="ghost" icon="refresh" onPress={retry} style={{ marginTop: 16 }} /> : null}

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
